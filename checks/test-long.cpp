// Host-only regression test. From the unpacked development kit:
// g++ -std=c++17 -O2 -ffp-contract=off checks/test-long.cpp cpp/KotoneNano.cpp -o test-long
// Use the standard six-voice header. No sound device or audio files needed.
#include "../cpp/KotoneLong.h"
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>

using Text = std::u16string;
using Audio = std::vector<short>;
constexpr int blockSize = 128;

void require(bool ok, int line) {
    if (!ok) {
        std::fprintf(stderr, "test-long.cpp: failed at line %d\n", line);
        std::exit(1);
    }
}
#define CHECK(expr) require(bool(expr), __LINE__)

std::vector<int> boundaries(const Text& s) {
    std::vector<int> v;
    const int n = int(s.size());
    for (int p = 0; p < n;) {
        int k = kotone::nextChunk(s.data() + p, n - p);
        CHECK(k > 0 && k <= 96 && k <= n - p);
        v.push_back(k);
        p += k;
    }
    return v;
}

// Reference: synthesize each whole chunk separately, concatenate using
// Studio's offline silence rules, and compare every PCM sample to the stream.
Audio whole(const char16_t* text, int length) {
    auto u = sentence();
    std::copy_n(text, length, u);
    int frames = prepare(length);
    CHECK(frames > 0);
    Audio a;
    for (int i = 0; i < frames; ++i) {
        const auto b = feed();
        CHECK(b);
        a.insert(a.end(), b, b + blockSize);
    }
    CHECK(!feed());
    return a;
}

bool silent(const short* b, int n) {
    return std::all_of(b, b + n, [](short x){ return !x; });
}

void checkJoins(const Text& s) {
    const auto lengths = boundaries(s);
    CHECK(lengths.size() > 1);
    Audio expected;
    int p = 0;
    for (int length : lengths) {
        Audio chunk = whole(s.data() + p, length);
        int first = 0, end = int(chunk.size());
        if (p && !kotone::mark(s[p - 1]) && end >= 8 * blockSize &&
            silent(chunk.data(), 8 * blockSize)) first = 8 * blockSize;
        p += length;
        if (p < int(s.size())) {
            char16_t c = s[p - 1];
            int maxRemove = kotone::stop(c) ? 5 : c == u'、' ? 22 : c == u' ' ? 30 : 32;
            while (maxRemove-- && end > first && silent(chunk.data() + end - blockSize, blockSize))
                end -= blockSize;
        }
        expected.insert(expected.end(), chunk.begin() + first, chunk.begin() + end);
    }
    size_t offset = 0;
    CHECK(kotone::speak(s.data(), int(s.size()), [&](const short* b, int n) {
        CHECK(n == blockSize && offset + n <= expected.size());
        CHECK(std::equal(b, b + n, expected.data() + offset));
        offset += n;
        return true;
    }));
    CHECK(offset == expected.size());
    CHECK(offset >= 32 * blockSize && silent(expected.data() + offset - 32 * blockSize, 32 * blockSize));
    CHECK(!silent(expected.data(), int(offset)));
}

int main() {
    CHECK(voice(0));
    seed(4609);
    const Text clause = u"やまのてっぺんにあるちいさなじんじゃでみんなのことをみまもっています"
                        u"いそがしいまいにちでもちいさなしあわせわすぐそばにあるんだよ";
    CHECK(boundaries(clause) == std::vector<int>({34, 30}));
    CHECK(boundaries(Text(113, u'あ')) == std::vector<int>({57, 56}));
    CHECK(boundaries(Text(36, u'ほ') + u"です" + Text(60, u'ほ')) == std::vector<int>({38, 60}));
    CHECK(boundaries(Text(90, u'あ') + u"きょ" + Text(90, u'あ')) == std::vector<int>({61, 61, 60}));
    CHECK(boundaries(Text(12, u'あ') + u"、" + Text(45, u'い') + u"、" + Text(59, u'う')).front() == 13);
    CHECK(boundaries(Text(32, u'あ') + u"、" + Text(4, u'い') + u"。おかえり").size() == 1);
    CHECK(kotone::nextChunk(nullptr, 12) == 0);
    CHECK(kotone::nextChunk(u"あ", 0) == 0);
    CHECK(kotone::nextChunk(u"あ", 2001) == 0);

    // Late input failures must emit no prefix, even after a valid first chunk.
    int calls = 0;
    auto count = [&](const short*, int n) { ++calls; return n == blockSize; };
    CHECK(!kotone::speak(nullptr, 1, count));
    CHECK(!kotone::speak(u"", 0, count));
    CHECK(!kotone::speak(u"あ", -1, count));
    CHECK(!kotone::speak(u"あ", 2001, count));
    CHECK(!kotone::speak(u"っ。ッ！", 4, count));
    CHECK(!kotone::speak(u"ッー", 2, count));
    CHECK(!kotone::speak(u"お\0は", 3, count));
    Text longText(2000, u'あ');
    longText.back() = u'未';
    CHECK(!kotone::speak(longText.data(), int(longText.size()), count));
    CHECK(calls == 0);

    // Cancellation stops exactly at the requested block. A new call recovers.
    CHECK(!kotone::speak(clause.data(), int(clause.size()), [&](const short*, int){ return ++calls < 7; }));
    CHECK(calls == 7);
    for (unsigned v = 0; v < 6; ++v) {
        CHECK(voice(v));
        seed(v == 0 ? 1 : v == 5 ? 9999 : 4609);
        checkJoins(clause);
    }
    seed(4609);
    const Text sentenceA = u"おはちわ。きょうもいいてんきだね。";
    const Text sentenceB = u"あしたわどこにいこうか。";
    checkJoins(sentenceA + sentenceB + sentenceA + sentenceB);
    checkJoins(Text(27, u'あ') + u"、" + Text(31, u'い') + u"。");
    checkJoins(Text(27, u'あ') + u" " + Text(31, u'い') + u"。");
    checkJoins(Text(113, u'は'));
    longText.back() = u'あ';
    CHECK(voice(3));
    seed(132);
    calls = 0;
    CHECK(kotone::speak(longText.data(), 2000, count));
    CHECK(calls * blockSize == 4063232);
    std::printf("PASS: 6 voices, joins and tails, invalid input, cancel/restart, 113 and 2000 kana (%d samples).\n",
                calls * blockSize);
}
