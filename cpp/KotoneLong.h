#pragma once
#include "KotoneNano.h"

// Optional UTF-16 kana streamer. No heap, a single global speaker stream.
// The output callback must consume or copy 128 int16 samples before returning.
// A return value of false cancels synthesis. Do not call from the callback.
namespace kotone {
inline bool stop(char16_t c){
  return c==u'。'||c==u'！'||c==u'？'||c==u'.'||c==u'!'||c==u'?';
}
inline bool comma(char16_t c){
  return c==u'、'||c==u','||c==u' '||c==0x3000||c==10||c==9||c==13;
}
inline bool mark(char16_t c){ return stop(c)||comma(c); }
inline char16_t hira(char16_t c){return (c>=0x30a1&&c<=0x30f6)?c-96:c;}
inline bool continuation(char16_t c){
  switch(hira(c)){
   case u'ぁ': case u'ぃ': case u'ぅ': case u'ぇ': case u'ぉ':
   case u'ゃ': case u'ゅ': case u'ょ': case u'ゎ': case u'っ':
   case u'ー': case u'ん': return true;
   default: return false;
  }
}
inline int absInt(int a){return a<0?-a:a;}
inline bool spoken(char16_t c){
  c=hira(c);
  return c>=u'ぁ'&&c<=u'ゖ'&&c!=u'っ';
}
// Match the same optional clause breaks as Studio's splitReading().
inline bool clauseEnd(const char16_t* end){
  // Called only after at least 12 code units have been consumed.
  static constexpr char16_t endings[]=
      u"ました\0でしょう\0ですから\0だけど\0けれども\0けれど\0だから\0そして\0"
      u"ながら\0なので\0たら\0それでも\0でした\0います\0ください\0ます\0です\0";
  for(const auto* p=endings;*p;){
    const auto* start=p;
    while(*p)++p;
    const auto* q=p++;
    const auto* t=end;
    while(q>start&&q[-1]==t[-1]){--q;--t;}
    if(q==start)return true;
  }
  return false;
}
inline int nextChunk(const char16_t* s,int left){
  if(!s||left<1||left>2000)return 0;
  const int lim=left<96?left:96;
  int best=0,cost=100000;bool voiced=false;
  const int groups=(left+83)/84, aim=(left+groups/2)/groups;
  int last=left;
  while(last&&!spoken(s[last-1]))--last;
  for(int k=1;k<=lim;k++){
    const auto prev=s[k-1];
    if(spoken(prev))voiced=true;
    if(!voiced)continue;
    if(k<left&&(k>=last||mark(s[k])||continuation(s[k])||hira(prev)==u'っ'))continue;
    // Score in twentieths so comma / clause ties use the first candidate.
    int c=0;
    if(k==left&&k<=48)c=-20;
    else if(stop(prev))c=10*absInt(k-36)+(k<10?100:0)+(k>48?160:0);
    else if(comma(prev)&&k>=12)c=280+12*absInt(k-36);
    else if(k==left)c=720;
    else if(k>=12&&clauseEnd(s+k))c=540+11*absInt(k-40);
    else c=1120+20*absInt(k-aim);
    if(k<left&&left-k<10)c+=240;
    if(c<cost){cost=c;best=k;}
  }
  return best;
}
// Input is an already normalized reading. Punctuation is included in n.
// The caller must keep the reading, voice and seed stable for both passes.
// Reject the entire input before emitting PCM if a late chunk is invalid.
template<class Write>
bool speak(const char16_t *s,int n,Write output){
  if(!s||n<1||n>2000)return false;
  for(int pass=0;pass<2;pass++){
    for(int pos=0;pos<n;){
      int length=nextChunk(s+pos,n-pos);
      if(!length)return false;
      auto *u=sentence();
      for(int j=0;j<length;++j)u[j]=s[pos+j];
      int frames=prepare(length);
      if(frames<=0||frames>12000)return false;
      bool trimFront=pos && !mark(s[pos-1]);
      pos+=length;
      if(!pass)continue;
      char16_t last=s[pos-1];
      int skip=pos==n?0:stop(last)?5:(last==u'、'||last==u',')?22:comma(last)?30:32;
      int pending=0;
      for(int t=0;t<frames;t++){
        auto *pcm=feed(); if(!pcm)return false;
        // Drop only a completely silent eight-block lead or a contiguous
        // silent tail. Replay withheld silence if even one voiced sample
        // occurs inside the protected window. The final tail is never cut.
        if(t>=frames-skip||(trimFront&&t<8)){
          int j=0;while(j<128 && !pcm[j])++j;
          if(j==128){
            if(trimFront&&t==7)pending=0;
            else ++pending;
            continue;
          }
          if(t<8)trimFront=false;
        }
        while(pending>0){
          static constexpr short zero[128]={};
          if(!output(zero,128))return false;
          --pending;
        }
        if(!output(static_cast<const short*>(pcm),128))return false;
      }
      if(feed())return false;
    }
  }
  return true;
}
} // namespace kotone
