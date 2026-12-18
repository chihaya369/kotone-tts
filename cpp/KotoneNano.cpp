// Kotone Nano Engine - one streaming instance. C++17, signed mono 16 kHz.
#include "KotoneNano.h"
namespace nn3 {
constexpr int H= 80 , L= 30 ;
constexpr char alphabet[]="_aiueoNkstnhmrywgzdbpSJCTfHQIU";
struct Kana {unsigned short a,b;char ph[4];}; constexpr Kana table[]={
{12365,12419,"kya"},
{12365,12421,"kyu"},
{12365,12423,"kyo"},
{12365,12359,"kye"},
{12375,12419,"Sa"},
{12375,12421,"Su"},
{12375,12423,"So"},
{12375,12359,"Se"},
{12385,12419,"Ca"},
{12385,12421,"Cu"},
{12385,12423,"Co"},
{12385,12359,"Ce"},
{12395,12419,"nya"},
{12395,12421,"nyu"},
{12395,12423,"nyo"},
{12395,12359,"nye"},
{12402,12419,"Hya"},
{12402,12421,"Hyu"},
{12402,12423,"Hyo"},
{12402,12359,"Hye"},
{12415,12419,"mya"},
{12415,12421,"myu"},
{12415,12423,"myo"},
{12415,12359,"mye"},
{12426,12419,"rya"},
{12426,12421,"ryu"},
{12426,12423,"ryo"},
{12426,12359,"rye"},
{12366,12419,"gya"},
{12366,12421,"gyu"},
{12366,12423,"gyo"},
{12366,12359,"gye"},
{12376,12419,"Ja"},
{12376,12421,"Ju"},
{12376,12423,"Jo"},
{12376,12359,"Je"},
{12386,12419,"Ja"},
{12386,12421,"Ju"},
{12386,12423,"Jo"},
{12386,12359,"Je"},
{12403,12419,"bya"},
{12403,12421,"byu"},
{12403,12423,"byo"},
{12403,12359,"bye"},
{12404,12419,"pya"},
{12404,12421,"pyu"},
{12404,12423,"pyo"},
{12404,12359,"pye"},
{12405,12353,"fa"},
{12405,12355,"fi"},
{12405,12359,"fe"},
{12405,12361,"fo"},
{12436,12353,"ba"},
{12436,12355,"bi"},
{12436,12359,"be"},
{12436,12361,"bo"},
{12358,12353,"wa"},
{12358,12355,"wi"},
{12358,12359,"we"},
{12358,12361,"wo"},
{12388,12353,"Ta"},
{12388,12355,"Ti"},
{12388,12359,"Te"},
{12388,12361,"To"},
{12390,12355,"ti"},
{12391,12355,"di"},
{12392,12357,"tu"},
{12393,12357,"du"},
{12390,12421,"tyu"},
{12391,12421,"dyu"},
{12356,12359,"ye"},
{12367,12353,"kwa"},
{12367,12355,"kwi"},
{12367,12359,"kwe"},
{12367,12361,"kwo"},
{12368,12353,"gwa"},
{12405,12421,"fyu"},
{12354,0,"a"},
{12356,0,"i"},
{12358,0,"u"},
{12360,0,"e"},
{12362,0,"o"},
{12363,0,"ka"},
{12365,0,"ki"},
{12367,0,"ku"},
{12369,0,"ke"},
{12371,0,"ko"},
{12373,0,"sa"},
{12375,0,"Si"},
{12377,0,"su"},
{12379,0,"se"},
{12381,0,"so"},
{12383,0,"ta"},
{12385,0,"Ci"},
{12388,0,"Tu"},
{12390,0,"te"},
{12392,0,"to"},
{12394,0,"na"},
{12395,0,"ni"},
{12396,0,"nu"},
{12397,0,"ne"},
{12398,0,"no"},
{12399,0,"ha"},
{12402,0,"Hi"},
{12405,0,"fu"},
{12408,0,"he"},
{12411,0,"ho"},
{12414,0,"ma"},
{12415,0,"mi"},
{12416,0,"mu"},
{12417,0,"me"},
{12418,0,"mo"},
{12425,0,"ra"},
{12426,0,"ri"},
{12427,0,"ru"},
{12428,0,"re"},
{12429,0,"ro"},
{12364,0,"ga"},
{12366,0,"gi"},
{12368,0,"gu"},
{12370,0,"ge"},
{12372,0,"go"},
{12374,0,"za"},
{12376,0,"Ji"},
{12378,0,"zu"},
{12380,0,"ze"},
{12382,0,"zo"},
{12384,0,"da"},
{12386,0,"Ji"},
{12389,0,"zu"},
{12391,0,"de"},
{12393,0,"do"},
{12400,0,"ba"},
{12403,0,"bi"},
{12406,0,"bu"},
{12409,0,"be"},
{12412,0,"bo"},
{12401,0,"pa"},
{12404,0,"pi"},
{12407,0,"pu"},
{12410,0,"pe"},
{12413,0,"po"},
{12420,0,"ya"},
{12422,0,"yu"},
{12424,0,"yo"},
{12435,0,"N"},
{12387,0,"Q"},
{12434,0,"o"},
{12431,0,"wa"},
{12436,0,"bu"},
{12432,0,"i"},
{12433,0,"e"},
{12353,0,"a"},
{12355,0,"i"},
{12357,0,"u"},
{12359,0,"e"},
{12361,0,"o"},
{12419,0,"ya"},
{12421,0,"yu"},
{12423,0,"yo"},
};

#include "KotoneShared.inc"
struct Speaker {
 float b0[H],b1[H],b2[H],b3[H],s0[H],s1[H],s2[H],s3[H];
 float hz, movement, duration, gain;
 unsigned char contour[6*13],timing[30];
 float formant, brightness, curveMix;
};
static_assert(sizeof(Speaker)==2696);
static constexpr Speaker speakers[]={
#if KOTONE_OVERRIDE
 kotoneCustomVoice<Speaker>()
#else
#include "KotoneVoices.inc"
#endif
};
constexpr unsigned countVoices=sizeof(speakers)/sizeof(Speaker);
}
// Kotone Nano, 16 kHz streaming vocoder. C++17, 128 samples per call.
// Call reset() before a new utterance, never in the middle of a phrase.
// End with two zero-feature blocks to drain both interpolation and noise.
class Vocoder {
    static_assert(sizeof(unsigned)==4 && sizeof(float)==4, "32-bit words required");
    static constexpr int N=128, K=96;
    unsigned phase, rng;
    float lastHz, prev[K], overlap[N], re[2*N], im[2*N];

    static inline float clip(float x, float lo, float hi) {
        return x>lo ? (x<hi ? x : hi) : lo;
    }
    inline unsigned next() {
        rng^=rng<<13; rng^=rng>>17; rng^=rng<<5;
        return rng;
    }

    // 32 noise bands of 250 Hz. A random-phase, Hermitian 256-point
    // inverse FFT with a sine window and 50% overlap gives 8 ms per hop.
    void noise(const float *bands, float *out) {
        re[0]=im[0]=re[N]=im[N]=0;
        for (int i=1;i<N;++i) {
            const float x=clip(bands[i>>2],0.f,1.9f);
            const float a=.02525381f*(x*x);
            const unsigned j=next()>>21;
            re[i]=re[256-i]=a*lookup((j+512)&2047);
            im[i]=a*lookup(j); im[256-i]=-im[i];
        }
        for (int i=1,j=0;i<256;++i) {
            int s=N;
            while(j&s) {j^=s; s>>=1;}
            j^=s;
            if(i<j) {
                const float r=re[i], q=im[i];
                re[i]=re[j]; re[j]=r;
                im[i]=im[j]; im[j]=q;
            }
        }
        for(int span=1,stride=1024;span<256;span*=2,stride>>=1) {
            for (int j=0;j<span;++j) {
                const int t=j*stride;
                const float c=lookup(t+512), s=lookup(t);
                for(int i=j;i<256;i+=span*2) {
                    const int k=i+span;
                    const float r=re[k]*c-im[k]*s, q=re[k]*s+im[k]*c;
                    re[k]=re[i]-r; im[k]=im[i]-q;
                    re[i]+=r; im[i]+=q;
                }
            }
        }
        for (int i=0;i<N;++i) {
            out[i]=overlap[i]+re[i]*lookup(i*4);
            overlap[i]=re[i+N]*lookup(i*4+512);
        }
    }

public:
    void reset(unsigned seed=377) {
        phase=0; rng=seed ? seed : 377u; lastHz=0.f;
        for (int i=0;i<N;++i) overlap[i]=0.f;
        for (int i=0;i<K;++i) prev[i]=0.f;
    }

    // v[0..47] = sqrt(4 * amplitude) on a fixed 160..7680 Hz grid.
    // v[48..79] = sqrt(14 * band RMS). Raw out[128] has no limiting.
    void step(float hz,const float *v,float *out) {
        noise(v+48,out);
        hz=clip(hz,80.f,750.f);
        if (lastHz==0.f) lastHz=hz;
        unsigned dp=unsigned(lastHz*(4294967296.f/16000));
        const int delta=int((hz-lastHz)*(4294967296.f/16000/N));
        unsigned arg[N];
        for(int i=0;i<N;++i) {
            phase+=dp; dp+=unsigned(delta); arg[i]=phase;
        }
        lastHz=hz;
        for(int h=0;h<K;++h) {
            const float freq=hz*float(h+1);
            float b=0.f;
            if(freq<7680.f) {
                const float pos=clip(freq*(1.f/160.f)-1.f,0.f,47.f);
                const int lo=int(pos), hi=lo<47 ? lo+1 : 47;
                const float x=clip(v[lo]+(pos-lo)*(v[hi]-v[lo]),0.f,1.65f);
                b=.25f*(x*x)*(1.18f/(1.f+freq*.00022f));
                if (freq>7550.f) b*=(7680.f-freq)*(1.f/130.f);
            }
            float g=prev[h];
            prev[h]=b;
            if(g+b<.00038f) continue;
            const float slope=(b-g)*(1.f/N);
            const unsigned offset=unsigned(h*(h+1))*22334173u;
            for (int i=0;i<N;++i) {
                g+=slope;
                out[i]+=g*lookup((arg[i]*unsigned(h+1)+offset)>>21);
            }
        }
    }


    // A quadrant of the 2048-step cycle in unsigned 16-bit fixed point.
    static inline float lookup(unsigned k) {
        unsigned i=k&511u;
        const unsigned a=((k&512u)?512u-i:i);
        const float v=(a&1u) ? (quarter[a>>1]+quarter[1+(a>>1)])*(.5f/65535.f) : quarter[a>>1]*(1.f/65535.f);
        return (k&1024u)?-v:v;
    }
    alignas(4) static constexpr unsigned short quarter[]={
0,402,804,1206,1608,2010,2412,2814,3216,3617,4019,4420,4821,5222,5623,6023,
6424,6824,7223,7623,8022,8421,8820,9218,9616,10014,10411,10808,11204,11600,11996,12391,
12785,13179,13573,13966,14359,14751,15142,15533,15924,16313,16703,17091,17479,17866,18253,18639,
19024,19408,19792,20175,20557,20939,21319,21699,22078,22456,22834,23210,23586,23960,24334,24707,
25079,25450,25820,26189,26557,26925,27291,27656,28020,28383,28745,29106,29465,29824,30181,30538,
30893,31247,31600,31952,32302,32651,32999,33346,33692,34036,34379,34721,35061,35400,35738,36074,
36409,36743,37075,37406,37736,38064,38390,38715,39039,39361,39682,40001,40319,40635,40950,41263,
41575,41885,42194,42500,42806,43109,43411,43712,44011,44308,44603,44897,45189,45479,45768,46055,
46340,46624,46905,47185,47464,47740,48014,48287,48558,48827,49095,49360,49624,49885,50145,50403,
50659,50913,51166,51416,51664,51911,52155,52398,52638,52877,53113,53348,53580,53811,54039,54266,
54490,54713,54933,55151,55367,55582,55794,56003,56211,56417,56620,56822,57021,57218,57413,57606,
57797,57985,58171,58356,58537,58717,58895,59070,59243,59414,59582,59749,59913,60075,60234,60391,
60546,60699,60850,60998,61144,61287,61429,61567,61704,61838,61970,62100,62227,62352,62475,62595,
62713,62829,62942,63053,63161,63267,63371,63472,63571,63668,63762,63853,63943,64030,64114,64196,
64276,64353,64428,64500,64570,64638,64703,64765,64826,64883,64939,64992,65042,65090,65136,65179,
65219,65258,65293,65327,65357,65386,65412,65435,65456,65475,65491,65504,65515,65524,65530,65534,
65535,
};
};
namespace su3 {
// Eight-bit pitch contours measured from Komachi, at thirteen normalized times.
static constexpr unsigned char curves[][13]={
 {83,76,95,120,136,142,144,150,145,152,168,171,136},
 {92,71,121,170,186,178,181,175,203,226,210,179,141},
 {105,100,98,88,126,141,162,156,138,141,153,158,158},
 {106,100,85,78,78,85,97,115,134,150,157,154,154},
 {84,82,78,110,143,158,148,152,159,158,186,200,200},
 {118,92,72,100,133,169,212,189,191,187,204,170,171},
 {89,89,93,126,156,192,160,110,74,68,103,159,167},
 {103,140,175,183,138,89,76,85,102,111,125,141,202},
 {106,156,167,144,94,71,65,71,121,150,175,184,185},
 {105,123,168,227,148,96,84,74,76,92,128,197,146},
 {78,120,178,158,75,119,149,167,110,85,144,224,229},
 {80,75,120,145,149,172,149,129,100,74,117,174,200},
 {117,118,105,116,143,163,174,185,186,155,134,110,84},
 {80,84,93,130,145,140,135,141,139,149,154,112,85},
 {90,90,79,106,150,187,197,186,138,111,88,67,58},
 {122,129,149,172,183,178,166,160,128,114,108,101,95},
 {79,74,83,150,164,154,156,186,163,89,104,112,71},
 {82,82,82,144,154,156,131,82,109,157,162,184,158},
 {122,129,149,172,183,178,166,160,128,114,108,101,95},
 {168,168,159,157,162,163,142,133,124,115,110,108,108},
 {89,91,81,75,81,95,103,118,127,142,160,177,140},
 {77,74,79,73,71,81,112,143,147,147,147,147,147},
 {94,94,94,97,106,118,132,151,174,194,204,206,206},
 {114,118,132,155,177,193,213,180,126,125,125,125,125},
 {92,71,121,170,186,178,181,175,203,226,210,179,141},
 {105,100,98,88,126,141,162,156,138,141,153,158,158},
 {118,92,72,100,133,169,212,189,191,187,204,170,171},
 {166,156,152,141,125,110,109,137,165,189,196,179,141},
 {114,118,132,155,177,193,213,180,126,125,125,125,125},
 {186,186,180,175,166,179,161,149,143,134,125,119,117},
 {74,100,144,154,139,129,76,99,160,148,150,171,133},
 {92,92,157,171,161,185,135,83,77,118,178,143,73},
 {80,73,111,152,156,143,162,178,123,102,69,135,136},
 {80,75,120,145,149,172,149,129,100,74,117,174,200},
 {98,77,101,131,146,146,121,162,128,70,97,165,133},
 {141,157,166,124,84,95,141,151,95,77,73,125,230},
};

static inline float maxf(float a,float b){return a>b?a:b;}
static inline float clamp(float a,float l,float h){return a<l?l:a>h?h:a;}
static inline int id(char c){ for(int i=0;i<nn3::L;i++)if(nn3::alphabet[i]==c)return i;return 0;}
static inline bool has(char c,const char* p){while(*p)if(c==*p++)return true;return false;}
struct Token {char text[4];char mark;};
struct Ph {char c;unsigned char n;};
static inline short q(float v){return short(clamp(v,-12,12)*2048+(v<0?-.5f:.5f));}
struct Talk {
 const nn3::Speaker* speaker=nn3::speakers;
 Vocoder voc;
 Ph ph[400];
 short x[3*nn3::L+8],y[nn3::H],pcm[128];
 float vec[80],sym[128];
 float history[48]={};
 int count=0,part=0,t=0;
 unsigned key=4609, rng=1;
 struct Phrase { unsigned short start, end, frames; unsigned char shape, mark; float strength, shift, bend, focus; };
 Phrase groups[124]; int nGroups=0,atGroup=0,frame=0;
 float pauseScale,rate,swing,registerHz,flavor;
 float var(){ rng^=rng<<13;rng^=rng>>17;rng^=rng<<5;return float(rng>>8)*(1.f/8388608)-1.f; }
 void setup(){
   rng=key*2246822519u+3266489917u;if(!rng)rng=1;var();var();
   pauseScale=1.0f+var()*.29f;
   rate=(1.015f+var()*.121f)*speaker->duration;
   swing=1.02f+var()*.20f;
   registerHz=var()*29.f;
   flavor=var();
   atGroup=frame=0;
 }
 void compose(int a,int b,int mark,int n,bool follow,int len){
   int family=n<=3?3:mark==4?1:mark==5?4:mark==2||mark==0?2:len>8?5:follow?0:2;
   int shape=int((1.f+var())*3.f);if(shape>=6)shape=5;
   if(mark==4&&n==3&&var()<.55f)shape=2;
   if(mark==2&&n<=3&&shape>1)shape=flavor<0?0:1;
   if(mark==4&&n<=3&&shape==0)shape=5;
   if(mark==3&&follow&&n<=5&&shape==1)shape=4;
   if(mark==5&&shape==5&&n>4)shape=0;
   if(len>=9 && mark==4 && shape==3)shape=4;
   Phrase &g=groups[nGroups++];
   g.start=a;g.end=b;g.frames=0;g.shape=6*family+shape;g.mark=mark;
   g.strength=clamp(swing+.075f*var(),.78f,1.26f);
   g.shift=registerHz+var()*19.f;
   g.bend=var()*.13f;
   g.focus=.41f+var()*.27f;
   float speed=rate*(1+.055f*var());
   if(n>=9)speed*=.913f;
   if(n<=5&&n>=3&&follow&&mark>=3)speed*=1.145f;
   if(n==2&&mark==2)speed*=.942f;
   if(n<=3&&mark==4)g.strength*=.86f;
   if(mark==4&&n>4)g.bend=clamp(g.bend-.051f,-.129f,.084f);
   if(mark==2&&n<=3){g.strength*=.85f;g.shift-=30.f;}
   if(mark==3&&follow&&n<=5)g.bend*=.4f;
   if(n<=3&&mark==4)speed*=1.13f;
   float stretch=1.10f+.19f*var()+(mark==4?.10f:0);
   if(n<=5 && n>=3 && follow&&mark>=3)stretch+=.119f;
   for(int j=a;j<b;j++){
    Ph &el=ph[j];char c=el.c;
    float d=(j+.5f-a)/(b-a)-g.focus;
    bool v=has(c,"aiueoN");
    float adjust=1.f+(v?.28f:.12f)*(maxf(0,1-6.f*maxf(d,-d))-.26f);
    if(j+1==b && v)adjust*=stretch;
    else if(v && j+1<b && ph[j+1].c==c)adjust*=1.08f;
    if(j>a&&j+1<b&&c=='r')adjust*=.90f;
    if(c=='Q')adjust*=.96f;
    el.n=(unsigned char)clamp(el.n*speed*adjust+.5f,3,58);
    if(j+1==b&&v&&follow&&n<=5&&mark>=3)el.n+=4;
    g.frames+=el.n;
   }
 }
 static float sample(const unsigned char* r,float p){
    float x=clamp(p,0.f,.99999f)*12; int i=int(x);float d=x-i;
    float a=i?r[i-1]:r[0],b=r[i],c=r[i+1],e=i<11?r[i+2]:r[12];
    return 3*(b+.5f*d*(c-a+d*(2*a-5*b+4*c-e+d*(3*(b-c)+e-a))));
 }

 template<int A,int B,bool last=false>
 void mat(const short* src,short* dst,const signed char* w,const float* b,const float* s){
  for(int k=0;k<B;k++){
   int r=0,j=0;
   for(int i=0;i<A;i+=2){r+=src[i]*w[i];j+=src[i+1]*w[i+1];}
   w+=A;
   // Each half sum fits int32 for H<=974. Widen the final addition when needed.
   const float dot = (A<=680) ? float(r+j) : float((long long)r+j);
   float v=dot*(s[k]/2048)+b[k];
   if constexpr(last)vec[k]=v;else dst[k]=v<=0?0:q(v);
  }
 }
 void predict(char c,char prev,char next,float hz,int n){
  using namespace nn3;
  float p=(t+.5f)/n, z=(hz-390)/(hz+390);
  int at=3*L;
  for(int i=0;i<at;i++)x[i]=0;
  x[id(c)]=q(1.7f);x[L+id(prev)]=q(.54f);x[2*L+id(next)]=q(.61f);
  x[at]=q(2*p-1);x[at+1]=q(4*p*(1-p));x[at+2]=q(maxf(0,1-4*p));x[at+3]=q(maxf(0,4*p-3));
  x[at+4]=q(clamp((n-13)*.043f,-.55f,1));x[at+5]=q(clamp(2.88539f*z*(1+z*z*(.333333f+z*z*(.2f+z*z*(.143f+.111f*z*z)))),-2.35f,.96f));
  x[at+6]=q(maxf(0,1-6*(t+.5f)/32));x[at+7]=q(maxf(0,1-6*(n-t-.5f)/32));
  mat<3*L+8,H>(x,y,w0,speaker->b0,speaker->s0);mat<H,H>(y,x,w1,speaker->b1,speaker->s1);mat<H,H>(x,y,w2,speaker->b2,speaker->s2);mat<H,80,true>(y,x,w3,speaker->b3,speaker->s3);
 }
 int plan(const unsigned short* input,int len){
  count=t=part=0;
  setup();
  if(len<=0||len>120)return 0;
  for(float &b:history)b=0;
  Token tok[124];int m=0;bool voiced=false;
  char last='a';
  for(int i=0;i<len;i++){
   unsigned a=input[i],b=i+1<len?input[i+1]:0;
   if(a>=0x30a1&&a<=0x30f6)a-=96;
   if(b>=0x30a1&&b<=0x30f6)b-=96;
   Token e={{0,0,0,0},0};
   if(a==32||a==9||a==10||a==13||a==12288||a==0x3001||a==0x3002||a==0xff1f||a==0xff01||a==33||a==44||a==46||a==63){
    e.mark=a<=32||a==12288?1:a==0x3001||a==44?2:a==0xff1f||a==63?4:a==0xff01||a==33?5:3;
    if(!m)continue;
    if(tok[m-1].mark){if(tok[m-1].mark<e.mark)tok[m-1]=e;continue;}
   }else if(a==0x30fc){if(!m || tok[m-1].mark || tok[m-1].text[0]=='Q')return 0;e.text[0]=last;}
   else{
    for(auto &k:nn3::table)if(k.a==a&&(!k.b||b==k.b)){
     for(int j=0;j<4;j++)e.text[j]=k.ph[j];
     if(k.b)++i;
     break;
    }
    if(!e.text[0])return 0;
    for(int j=0;e.text[j];j++)if(has(e.text[j],"aiueoN"))last=e.text[j];
   }
   // Long vowels such as きょう are continuous in ordinary speech.
   if(m>0&&!tok[m-1].mark && e.text[0]=='u' && !e.text[1]){
    char prev=tok[m-1].text[0]; for(int k=1;tok[m-1].text[k];++k)prev=tok[m-1].text[k];
    if(prev=='o')e.text[0]=last='o';
   }
   if(!e.mark && e.text[0]!='Q')voiced=true;
   tok[m++]=e;
  }
  if(!voiced)return 0;
  if(!tok[m-1].mark)tok[m++]={{0,0,0,0},3};
  ph[count++]={'_',12}; nGroups=0;
  for(int a=0;a<m;){
   int b=a;while(!tok[b].mark)b++;
   int n=b-a,mark=tok[b].mark;
   int first=count;
   for(int i=a;i<b;++i){
    int j=i-a; bool final=(i==b-1);

    char *p=tok[i].text;char foll=final?'_':tok[i+1].text[0];
    for(int h=0;p[h];h++){
     char c=p[h];bool lastph=!p[h+1];
     // Log-duration regression trained on the Komachi speech bank, exponentiated offline.
     static constexpr float tm[]={15.00000f,13.55251f,10.43372f,10.03128f,12.00371f,13.25025f,10.15616f,10.84910f,12.05121f,11.80609f,9.34353f,8.99703f,10.17085f,6.76490f,9.72230f,9.02616f,6.66680f,8.80803f,8.90372f,8.23786f,7.77160f,12.97477f,8.45666f,12.47042f,11.03590f,13.76181f,11.05496f,14.84965f,5.26822f,4.47631f,1.11244f,1.84556f,1.03420f,0.96505f,1.11884f,1.06864f,1.16495f,1.08111f,0.79344f,1.02086f,1.14398f};
     bool vowel=has(c,"aiueoN");
     char left=ph[count-1].c;
     int ci=id(c);float length=tm[ci]*(speaker->timing[ci]*(1.f/128.f));
     if(!j&&!h&&vowel)length*=tm[30];
     if(final&&lastph&&vowel)length*=tm[31];
     if(final&&lastph&&!vowel)length*=tm[32];
     if(n>=7)length*=tm[33];
     if(n<=3)length*=tm[34];
     if(vowel&&has(left,"aiueoN"))length*=tm[35];
     if(vowel&&!final&&has(foll,"aiueoN"))length*=tm[36];
     if(c=='y')length*=tm[37];
     if(left=='Q' && c!='p')length*=.96f;
     if(vowel&&j==1)length*=tm[39];
     if(vowel&&!j)length*=tm[40];
     if(p[h+1]=='y'||(h&&c=='y'))length*=.64f;
     if(c=='r')length*=.84f;
     if(c=='k'||c=='t')length*=.85f;
     if(c=='S')length*=.91f;
     if(c=='N'&&!final)length*=1.12f;
     if(c=='C'&&left=='_') length*=1.13f;
     if(c=='f'||c=='g') length*=1.22f;
     if(c=='u'&&left=='f') length*=1.18f;
     if(c=='p')length*=1.16f;
     if(c=='t'&&left=='_')length*=1.24f;
     if((c=='r'||c=='g')&&left!='_')length*=.91f;
     if(c=='i'&&final&&left=='r')length*=1.22f;
     if((c=='a'||c=='e')&&final&&n>=4&&mark==4)length*=1.13f;
     if(c=='e'&&final&&n==2)length*=.9f;
     if(c=='u'&&final&&mark==4)length*=1.23f;
     if(c=='i'&&left=='C')length*=1.14f;
     if(final&&lastph&&mark==2)length*=.83f;
     if(!final&&j>1&&n>5)length*=.96f;
     int frames=int(length*.924f+.5f);
     if(lastph&&h>0&&has(c,"iu")&&has(p[h-1],"ksthpfSCTH")&&has(foll,"_ksthpfSCTH")){
      if(final&&c=='u'&&p[h-1]=='s'){ph[count-1].n=19;continue;}
      if(!final&&h>0&&p[h-1]=='S'&&foll=='t'){c='I';frames=3;}
      else if(!final)frames=9;
     }
     ph[count++]={c,(unsigned char)frames};
    }
   }
   if(n==2&&count-first>=2&&has(ph[count-1].c,"aiueo")&&ph[count-1].c==ph[count-2].c){
    ph[count-2].n+=ph[count-1].n;--count;
   }
   int start=first;
   for(int k=a;k<b;){
    int rem=b-k, chunk=rem;
    if(rem>12){
     chunk=rem<17?rem/2:8;
     for(int j=4;j<=9&&rem-j>3;j++){
      char c=tok[k+j-1].text[0],d=tok[k+j-1].text[1];
      if((c=='g'&&d=='a')||(c=='w'&&d=='a')||(c=='n'&&d=='o')||(c=='t'&&d=='e')||(c=='o'&&!d)){chunk=j;break;}
     }
    }
    int end=start;
    if(k+chunk==b)end=count;
    else{
     for(int j=0;j<chunk;j++)for(int u=0;tok[k+j].text[u];u++)end++;
     if(end>=count){end=count;chunk=rem;}
    }
    if(end>start)compose(start,end,k+chunk==b?mark:0,chunk,k+chunk==b&&b+1<m,n);
    start=end;k+=chunk;
   }
   int rest=mark==1?8:mark==2?24:mark==4?43:mark==5?48:52;
   if(b+1<m)rest=int(rest*pauseScale*(1.f+.13f*var())+.5f);else rest=34;
   if(mark==2&&n<=2&&b+1<m&&tok[b+1].text[0]=='a')rest=int(rest*.39f);
   if(mark==2&&n<=2&&b+1<m&&tok[b+1].text[0]!='a')rest+=4;
   ph[count++]={'_', (unsigned char)rest};
   a=b+1;
  }
  voc.reset();int total=0;for(int i=0;i<count;i++)total+=ph[i].n;
  return total;
 }
 bool read(){
  if(part>=count)return false;
  auto e=ph[part];char c=e.c;
  auto l=ph[part?part-1:part],r=ph[part+1<count?part+1:part];int n=e.n;
  float p=(t+.5f)/n;
  while(atGroup+1<nGroups&&part>=groups[atGroup].end){++atGroup;frame=0;}
  float hz=300.f,swell=1.f;
  if(nGroups && c!='_'){
   const Phrase &g=groups[atGroup];
   float z=(frame+.5f)/g.frames; ++frame;
   float u=z+4.f*g.bend*z*(1-z);
   const unsigned char* r=curves[g.shape];
   float h=sample(r,u);
   if(speaker->curveMix>0.f){float own=sample(speaker->contour+13*(g.shape/6),u);h+=speaker->curveMix*(own-h);}
   if(g.mark==4&&(g.shape/6==1)) {
    // Delay the fall after the emphasized word, allow a quieter rise on the last vowel.
    float lift=clamp((z-.04f)*4,0.f,1.f)*clamp((.52f-z)*7,0.f,1.f);
    h+=lift*24.f;
   }
   float ease=clamp(z*13,0,1);
   if(atGroup && groups[atGroup-1].end==g.start && ease<1)
     h+=.54f*(1-ease)*(3.f*curves[groups[atGroup-1].shape][12]-h);
   hz=390+(h-390)*g.strength+g.shift;
   float end=clamp((z-.78f)/.22f,0,1);
   if(g.mark==4)hz+=end*end*(33+flavor*24);
   if(g.mark==2&&g.shape/6==3)hz-=end*35;
   hz+=Vocoder::lookup((frame*65+atGroup*681)&2047)*4.4f+Vocoder::lookup((frame*21+51)&2047)*6.5f;
   hz=clamp(hz,183,698);
   float delta=z-g.focus;
   swell=.986f+.142f*maxf(0,1-delta*delta*22)-.026f*z+.00029f*(hz-394.f);
   if(g.mark==4)swell+=end*.068f;
   if(g.mark==2&&g.shape/6==3)swell+=.063f;
   if(g.mark==3&&g.shape/6==0)swell*=1-.075f*clamp((z-.22f)*2.f,0,1);
   if(g.mark==0)swell+=end*.043f;
  }

  hz=clamp(speaker->hz*(1.f+(hz-390.f)*(1.f/390.f)*speaker->movement),80.f,700.f);
  if(c=='_'||c=='Q'){for(float &b:vec)b=0;}
  else{
   predict(c,l.c,r.c,hz,n);
   float power=has(c,"sSTfCHh")?1.34f:has(c,"ktpJz")?1.35f:1.02f;
   if(has(c,"ktpCd")){
    // Plosive closure and brief release energy.
    float level=clamp((p-.48f)*5,0,1);
    if(c=='C')level=clamp((p-.44f)*5.f,0,1);
    float burst=maxf(0,1-maxf(p-.68f,.68f-p)*6);
    if(c=='C')burst=maxf(0,1.f-maxf(p-.40f,.40f-p)*6.7f);
    for(int i=0;i<80;i++){
     vec[i]*=.36f+.64f*level;
     if(i>=48){
      float center=(c=='C'?64:c=='d'?59:c=='t'?69:c=='p'?57:r.c=='i'?62:56);
      vec[i]+=burst*(c=='t'?1.5f:1.f)*(.042f+(c=='C'?.57f:c=='p'?.54f:.312f)*maxf(0,1-maxf(i-center,center-i)*.15f));
     }
    }
   }
   if(c=='z')for(int i=67;i<80;i++)vec[i]+=.15f;
   if(has(c,"s")) for(int i=70;i<80;i++)vec[i]+=.07f;
   // Keep the short release and the unvoiced portions of chi / fu / ha distinct.
   if(c=='C' || c=='f' || c=='h'){
     const float env=clamp((1.f-p)*3.35f,0.f,1.f);
     for(int i=0;i<48;i++)vec[i]*=1.f-(c=='C'?.98f:.52f)*env;
     for(int i=50;i<77;i++){
       float at=c=='C'?65.f:c=='f'?58.f:r.c=='i'?64.f:54.f;
       float rise=p<.2f?p*5.f:1.f;
       float base=c=='C'?.193f:c=='f'?.20f:.118f;
       vec[i]=maxf(vec[i],base*rise*env*maxf(0.f,1.f-maxf(at-i,i-at)*.123f));
     }
   }
   if(has(c,"Cpkt") && p<.30f)for(int i=0;i<80;i++)vec[i]=0;
   if(c=='g'){
     float release=clamp((p-.63f)*5.f,0.f,1.f);
     for(int i=0;i<48;i++)vec[i]*=.105f+.72f*release;
     for(int i=0;i<10;i++)vec[i]=maxf(vec[i],(.54f-.17f*i)*(1.f-p));
     for(int i=51;i<66;i++)vec[i]+=.38f*maxf(0.f,1.f-maxf(.73f-p,p-.73f)*6.f);
   }
   for(int i=48;i<80;i++)vec[i]*=power;
   for(int i=0;i<48;i++){
    if(i>9)vec[i]*=1.036f;
    if(c=='t'&&l.c=='_')vec[i]*=.34f;
    if(c=='N'||c=='n')vec[i]*=1.027f;
    if(c=='r'&&i<8)vec[i]*=.97f;
    if(has(c,"iu"))vec[i]*=1.10f;
    if(c=='i'&&l.c=='C')vec[i]*=1.10f;
    if(c=='d'&&l.c=='_')vec[i]*=.86f;
    if(c=='N')vec[i]*=.94f;
   }
  }
  if(c!='_' && c!='Q'){
   float env=1.0f;
   if(c=='a'&&l.c=='_')env*=.94f;
   if(c=='u'&&l.c=='b')env*=1.07f;
   if(r.c=='_'&&n>14)env*=1.04f;
   if(c=='t'&&l.c=='_')env*=1.1f;
   if(r.c=='_')env*=1.f-.43f*clamp((p-.72f)*3.6f,0,1);
   if(c=='e'||c=='i')env*=.957f;
   if(l.c=='_'&&has(c,"aiueoN"))env*=.84f+.16f*clamp(p*4,0,1);
   for(int i=0;i<80;i++)vec[i]*=env;
  }
  if(c!='_'&&c!='Q'){
   float mixed[48];
   for(int i=0;i<48;i++)mixed[i]=vec[i];
   for(int i=0;i<48;i++){
    if(i>0&&i<47)vec[i]=maxf(0,mixed[i]*1.48f-.24f*(mixed[i-1]+mixed[i+1]));
    if(has(c,"eaiuoN")&&i>1&&i<12)vec[i]*=1.04f;
   }
  }
  if(c!='_'&&c!='Q'){
   float s=clamp(swell,.82f,1.15f);
   for(int i=0;i<80;i++)vec[i]*=s;
   // Gentle carry-over along voiced transitions, no smoothing through a stop or pause.
   if(has(c,"aiueoNnmrywgbd")){
     bool carry=t>0||has(l.c,"aiueoNmnrwgbyd");
     for(int i=0;i<48;i++){
       float carryWeight=t<2?.476f:.217f;
       if(carry)vec[i]+=carryWeight*(history[i]-vec[i]);
       history[i]=vec[i];
     }
   }
  }

  // Apply only to sustained vowels, keep unvoiced articulation and plosives intact.
  // The synthesizer squares these feature values to recover amplitude.
  if(has(c,"aiueo")){
    int tail=n-t-1;
    const float edge=clamp(float(t<tail?t:tail)*.32f,0.f,1.f);
    const float sustain=.10f+.90f*edge;
    // Preserve the first and last 24 ms of fricative-vowel transitions.
    for(int i=0;i<32;i++){
      const float cut=i<5?.232f:i<14?.296f:.37f;
      vec[48+i]*=1.f-sustain*cut;
    }
    // Roll off only the brightest voiced harmonics and lightly soften sharp peaks.
    float previous=vec[0];
    for(int i=1;i<47;++i){
      const float x=vec[i];
      const float tilt=clamp((i-16)*.038f,0.f,1.f);
      const float smoothed=x+(previous+vec[i+1]-2.f*x)*(.035f+.075f*tilt)*sustain;
      vec[i]=smoothed*(1.f-.173f*tilt*sustain);
      previous=x;
    }
    vec[47]*=1.f-.173f*sustain;
  }

  // Warp the spectral envelope independently from the fundamental frequency.
  // Keep the unvoiced consonants intact. Identity values bypass both stages.
  if(has(c,"aiueoNnmrywgbd")&&(speaker->formant!=1.f||speaker->brightness!=0.f)){
    float before[48];
    for(int i=0;i<48;++i)before[i]=vec[i];
    const float step=1.f/clamp(speaker->formant,.88f,1.12f);
    for(int i=0;i<48;++i){
      const float at=clamp((i+1)*step-1.f,0.f,47.f);
      int a=int(at),b=a<47?a+1:a;
      const float envelope=before[a]+(at-a)*(before[b]-before[a]);
      const float tilt=clamp((i-3)*.15f,-.19f,.43f);
      vec[i]=envelope*(1.f+speaker->brightness*tilt);
    }
  }
  voc.step(hz,vec,sym);
  for(int i=0;i<128;i++){
   float v=sym[i]*(32800*speaker->gain);
   float m=(v<0?-v:v)-22500;if(m>0)v=(v<0?-1:1)*(22500+m*8800/(m+8800));
   pcm[i]=short(v);
  }
  if(++t==n){t=0;part++;}
  return true;
 }
};
}

static su3::Talk talk;
static unsigned short input[124];
extern "C" {
int voice(unsigned id){
 if(id>=nn3::countVoices)return 0;
 talk.speaker=nn3::speakers+id;
 return 1;
}
#ifdef __wasm__
const nn3::Speaker* profile(unsigned id){
 return id<nn3::countVoices?nn3::speakers+id:nullptr;
}
nn3::Speaker* draft(){
 static nn3::Speaker work{};
 work=*talk.speaker;
 talk.speaker=&work;
 return &work;
}
#endif
void seed(unsigned x){if(x>=1 && x<=9999)talk.key=x;}
#ifdef __wasm__
int size(){return sizeof(talk);}
#endif
unsigned short* sentence(){return input;}
int prepare(int n){return talk.plan(input,n);}
short* feed(){return talk.read()?talk.pcm:nullptr;}
#ifdef __wasm__
void *memset(void* d,int v,unsigned n){for(unsigned i=0;i<n;i++)((char*)d)[i]=v;return d;}
void *memcpy(void* d,const void* s,unsigned n){for(unsigned i=0;i<n;i++)((char*)d)[i]=((const char*)s)[i];return d;}
#endif
}
