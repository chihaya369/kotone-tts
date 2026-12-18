#pragma once
#include "KotoneVoice.h"
// Six. Voice IDs 0 to 5 or only 0 for a header exported by Studio.
static_assert(KOTONE_OVERRIDE==0 || KOTONE_OVERRIDE==1);
static_assert(sizeof(short)==2 && sizeof(float)==4,"Requires 16-bit short and 32-bit float");
extern "C" {
int voice(unsigned index); // 0..5, returns 1 on success. Invalid IDs leave selection intact.
void seed(unsigned number); // 1..9999, applied at next prepare()
unsigned short* sentence(); // Write 1..120 UTF-16 kana code units before prepare()
int prepare(int length); // Returns number of 128-sample buffers, or zero on invalid input.
short* feed(); // Read until nullptr. Copy each buffer before calling again.
}
