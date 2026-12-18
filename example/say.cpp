// Portable, no sound device needed. Compile together with cpp/KotoneNano.cpp.
#include "../cpp/KotoneLong.h"
#include <stdio.h>
static bool putLE(FILE* f,unsigned value,int bytes){
  for(int i=0;i<bytes;i++) if(fputc((value>>(8*i))&255,f)==EOF) return false;
  return true;
}
static bool header(FILE* f,unsigned data){
  return fseek(f,0,SEEK_SET)==0 && fwrite("RIFF",1,4,f)==4 && putLE(f,36+data,4)
   && fwrite("WAVEfmt ",1,8,f)==8 && putLE(f,16,4) && putLE(f,1,2) && putLE(f,1,2)
   && putLE(f,16000,4) && putLE(f,32000,4) && putLE(f,2,2) && putLE(f,16,2)
   && fwrite("data",1,4,f)==4 && putLE(f,data,4);
}
int main(){
  if(!voice(KOTONE_VOICE))return 1;
  seed(KOTONE_SEED);
  constexpr char16_t words[]=u"おかえり。きょうも、おつかれさま！";
  FILE* f=fopen("sample.wav","wb");
  if(!f)return 2;
  unsigned bytes=0;
  bool ok=header(f,0)&&kotone::speak(words,sizeof(words)/sizeof(*words)-1,
    [&](const short* pcm,int n){
      for(int i=0;i<n;i++)if(!putLE(f,static_cast<unsigned short>(pcm[i]),2))return false;
      bytes+=n*2;
      return true;
    })&&header(f,bytes);
  return fclose(f)==0 && ok ? 0:3;
}
