// Kotone-TTS: standalone M5StickS3 listener. All speech is rendered locally.
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_timer.h"
#include "esp_attr.h"
#include "KotoneNano.h"
#include "view.inc"
#include "lines.inc"
extern "C" {
 int v_start(); int v_buttons(); void v_brightness(int);
 int v_draw(int,int,const void*); int v_volume(int); int v_play(int16_t*,int);
}
static_assert(sizeof(lines)/sizeof(lines[0])==6);
static_assert(sizeof(starts)/sizeof(starts[0])==25);
static const char version[] __attribute__((used))="KOTONE-TSUKUMO-M5-RC2";
static DMA_ATTR uint8_t block[135*16*2];
static int16_t stereo[256];
// A short mono queue is sufficient: the I2S driver clocks the blocking writes.
// All count variables refer to mono frames (two identical channels on I2S).
static constexpr unsigned frame=128, ahead=4;
static int16_t pcm[ahead][frame];
static_assert(sizeof(pcm)==1024);
static unsigned id=0,level=1,mode=0,passed=0;
static constexpr int gain[]={48,65,78};
static bool screen=true,audio=false,dim=false;
static uint32_t now(){return uint32_t(esp_timer_get_time()/1000);}
static uint32_t touched,report_at;
static void paint(unsigned panel,int y){
 if(!screen)return;
 uint32_t pos=starts[panel],end=starts[panel+1];unsigned used=0;
 while(pos+2<end){
  int count=art[pos++];uint8_t hi=art[pos++],lo=art[pos++];
  while(count--){
   block[used++]=hi;block[used++]=lo;
   if(used==sizeof(block)){
    if(!v_draw(y,16,block)){screen=false;return;}
    y+=16;used=0;
   }
  }
 }
}
struct Test {
 unsigned samples=0,nonzero=0,peak=0,elapsed_us=0,hash=2166136261u,ok=0;
};
static Test stats[6];
static int plan(unsigned i,unsigned m){
 if(!voice(i))return 0;
 seed(4609);
 auto s=m?common:lines[i];
 int n=0;
 while(s[n]){if(n>=120)return 0;sentence()[n]=s[n];++n;}
 int chunks=prepare(n);
 return chunks>0 && chunks==int(expected[m][i]/frame) && !(expected[m][i]%frame) ? chunks : 0;
}
static void test(unsigned i){
 Test &r=stats[i];
 auto start=esp_timer_get_time();
 int chunks=plan(i,0);
 for(int j=0;j<chunks;j++){
  const auto p=feed();
  if(!p)break;
  for(int k=0;k<128;k++){
   int x=p[k];
   r.hash=(r.hash^uint16_t(x))*16777619u;
   if(x)r.nonzero++;
   unsigned mag=x<0?-x:x;
   if(mag>r.peak)r.peak=mag;
  }
  r.samples+=128;
  if((j&63)==63)vTaskDelay(1);
 }
 r.elapsed_us=unsigned(esp_timer_get_time()-start);
 r.ok=r.samples==expected[0][i] && r.nonzero>r.samples/4 && r.peak>100 && r.peak<32767 && !feed();
 passed+=r.ok;
}
static void report(){
 for(unsigned i=0;i<6;i++){
  const Test &r=stats[i];
  printf("@kotone test id=%u samples=%u nonzero=%u peak=%u elapsed_us=%u hash=%08x ok=%u\n",
         i,r.samples,r.nonzero,r.peak,r.elapsed_us,r.hash,r.ok);
 }
 printf("@kotone ready version=RC2 passed=%u audio=%u screen=%u buffer=%u rate=16000 seed=4609\n",
        passed,unsigned(audio),unsigned(screen),unsigned(sizeof(pcm)==1024));
 fflush(stdout);report_at=now();
}
enum Phase { Idle,Render,Play };
static Phase phase=Idle;
static unsigned cursor=0,total=0,generated=0;
static int64_t began,lastWrite;
static unsigned generationUs,firstUs,late;
static void state(unsigned caption){
 paint(id+(phase==Play?6:0),0);
 paint(caption,144);paint(phase==Idle?19:20,176);paint(21+level,208);
}
static void stop(unsigned error=0){
 if(phase!=Idle || error)printf("@kotone stop id=%u stage=%u cursor=%u error=%u\n",id,unsigned(phase),cursor,error);
 phase=Idle;state(error?error:12+mode);report_at=now();
}
static void play(unsigned who,unsigned phrase){
 // Start time is acceptance of the button command, after button debounce.
 int64_t accepted=esp_timer_get_time();
 if(phase!=Idle)
  printf("@kotone stop id=%u stage=%u cursor=%u error=0\n",id,unsigned(phase),cursor);
 phase=Idle;id=who;mode=phrase;
 cursor=generated=generationUs=firstUs=late=0;
 began=accepted;
 if(!audio){stop(16);return;}
 int chunks=plan(id,mode);
 if(!chunks){stop(18);return;}
 total=unsigned(chunks)*frame;
 phase=Render;
 paint(14,144);
}
static bool renderBlock(){
 const int64_t start=esp_timer_get_time();
 auto p=feed();
 if(!p)return false;
 memcpy(pcm[(generated/frame)%ahead],p,frame*sizeof(int16_t));
 generated+=frame;
 // Validate the terminator before submitting the final block.
 if(generated==total && feed())return false;
 generationUs+=unsigned(esp_timer_get_time()-start);
 return true;
}
static void step(){
 // Fill four blocks before starting, then replenish once per successful write.
 // Keep all output including quiet consonants, leading and trailing silence.
 if(generated<total && generated-cursor<ahead*frame){
  if(!renderBlock()){stop(18);return;}
 }
 if(phase==Render){
  if(generated<total && generated<ahead*frame)return;
  phase=Play;
  state(15); // complete the relatively expensive full repaint before submission
 }
 if(generated<=cursor){stop(18);return;}
 const int16_t* src=pcm[(cursor/frame)%ahead];
 for(unsigned k=0;k<frame;k++)stereo[2*k]=stereo[2*k+1]=src[k];
 // Count possible late refills. Never drop/repeat speech to catch up. The I2S
 // descriptors auto-clear on completion, so a true underrun inserts silence.
 if(cursor && esp_timer_get_time()-lastWrite>=24000)++late;
 if(!v_play(stereo,frame)){stop(16);return;}
 lastWrite=esp_timer_get_time();
 if(!cursor)firstUs=unsigned(lastWrite-began);
 cursor+=frame;
 if(cursor==total){
  const unsigned totalUs=unsigned(lastWrite-began);
  printf("@kotone playback id=%u mode=%u samples=%u elapsed_us=%u volume=%d\n",
         id,mode,total,generationUs,gain[level]);
  printf("@kotone stream id=%u mode=%u samples=%u first_us=%u total_us=%u late=%u\n",
         id,mode,total,firstUs,totalUs,late);
  stop();
  fflush(stdout);
 }
}
struct Key {
 bool raw=false,stable=false,held=false;
 uint32_t edge=0,down=0;
 int event(bool on,uint32_t t){
  if(raw!=on){raw=on;edge=t;}
  if(raw!=stable && t-edge>=18){
   stable=raw;
   if(stable){down=t;held=false;}
   else if(!held)return 1;
  }
  if(stable && raw && !held && t-down>=650){held=true;return 2;}
  return 0;
 }
};
static void control(int a,int b){
 if(b){
  play((id+(b==2?5:1))%6,mode);
 }else if(a==2){
  level=(level+1)%3;
  if(!audio||!v_volume(gain[level])){stop(16);return;}
  paint(21+level,208);
 }else if(a==1){
  if(phase!=Idle)stop();else play(id,mode);
 }
}
extern "C" void app_main(){
 puts(version);
 int status=v_start();
 screen=status>=0;
 audio=status==1 && v_volume(gain[level]);
 state(17);v_brightness(61);
 for(unsigned i=0;i<6;i++)test(i);
 stop(!audio?16:(passed!=6?18:0));
 report();
 Key a,b;bool blockKeys=status>=0 && v_buttons()!=0,chord=false;
 uint32_t chord_at=0;
 touched=now();
 for(;;){
  uint32_t t=now();int keys=status>=0?v_buttons():0;
  if(keys||phase!=Idle){
   touched=t;
   if(dim){v_brightness(61);dim=false;}
  }else if(!dim && t-touched>=60000){v_brightness(9);dim=true;}
  if(blockKeys){if(!keys)blockKeys=false;}
  else if(keys==3){
   if(!chord){chord=true;chord_at=t;a=Key{};b=Key{};}
   if(t-chord_at>=650){chord=false;blockKeys=true;play(id,mode^1);}
  }else if(chord){chord=false;blockKeys=keys!=0;}
  else control(a.event(keys&1,t),b.event(keys&2,t));
  if(phase!=Idle)step();
  else{
   if(!keys && now()-report_at>=5000 && now()-touched>400)report();
   vTaskDelay(pdMS_TO_TICKS(7));
  }
 }
}
