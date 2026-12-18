#include "../cpp/KotoneLong.h"
extern bool audioWrite(const short*,int);
bool say(const char16_t *s,int n){return kotone::speak(s,n,audioWrite);}
