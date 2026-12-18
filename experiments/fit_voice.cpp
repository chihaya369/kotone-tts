// SPDX-License-Identifier: MIT
// A host experiment. Compile this file alone. The included engine gives us
// access to its exact input features, quantized hidden layers and profiles.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <random>
#include "../cpp/KotoneNano.cpp"

namespace {
using nn3::H;
using nn3::Speaker;
static_assert(nn3::countVoices == 6, "Use the original six-voice kit");
static_assert(H == 80);

struct Frame {
    char current, previous, next;
    float hz;
    int duration, index;
};

Frame generate(std::mt19937& gen) {
    auto symbol = [&]() { return nn3::alphabet[gen() % nn3::L]; };
    int length = 5 + int(gen() % 22);
    return {symbol(), symbol(), symbol(), float(185 + gen() % 315),
            length, int(gen() % length)};
}

// predict() leaves the pre-output layer (ReLU, Q11) in y[].
// Recompute the same integer dot product as the final mat() operation.
double raw(const su3::Talk& net, int channel) {
    int sum = 0;
    for (int j = 0; j < H; ++j)
        sum += net.y[j] * nn3::w3[channel * H + j];
    return sum / 2048.0;
}

void predict(su3::Talk& net, const Speaker& speaker, const Frame& f) {
    net.speaker = &speaker;
    net.t = f.index;
    net.predict(f.current, f.previous, f.next, f.hz, f.duration);
}

struct Stats {
    double w = 0, x = 0, y = 0, xx = 0, xy = 0;

    void add(double a, double b) {
        const double weight = 0.31 + std::max(0.0, b);
        w += weight;
        x += weight * a;
        y += weight * b;
        xx += weight * a * a;
        xy += weight * a * b;
    }

    void solve(float& scale, float& bias) const {
        const double variance = xx - x*x/w;
        if (variance < 1e-10) return;
        const double slope = (xy - x*y/w) / variance;
        scale = float(slope);
        bias = float((y - x*slope) / w);
    }
};

bool fit(const Speaker& base, const Speaker& other, double mix, Speaker& model) {
    Stats stats[H]{};
    su3::Talk left{}, right{}, adapted{};
    std::mt19937 gen(369);
    // The validation frames are drawn after fitting. No validation data
    // participate in solving for the coefficients.
    for (int pass = 0; pass < 2; ++pass) {
        double before = 0, after = 0;
        const int frames = pass ? 1024 : 4096;
        for (int i = 0; i < frames; ++i) {
            const Frame f = generate(gen);
            predict(left, base, f);
            predict(right, other, f);
            if (pass) predict(adapted, model, f);
            for (int k = 0; k < H; ++k) {
                const double target = (1-mix)*left.vec[k] + mix*right.vec[k];
                if (!pass) stats[k].add(raw(left,k), target);
                else {
                    const double a = left.vec[k] - target;
                    const double b = adapted.vec[k] - target;
                    before += a*a;
                    after += b*b;
                }
            }
        }
        if (!pass) {
            for (int k = 0; k < H; ++k)
                stats[k].solve(model.s3[k], model.b3[k]);
        } else {
            std::printf("Held-out acoustic RMSE (%d frames)  %.8f -> %.8f\n",
                        frames, std::sqrt(before/(frames*H)), std::sqrt(after/(frames*H)));
            if (!std::isfinite(after)) return false;
        }
    }
    return true;
}

// Match the Speaker aggregate layout in KotoneNano.cpp. Preserve every
// unrelated field so the result can replace a Studio single-voice header.
bool write_header(const char* path, const Speaker& v) {
    FILE* file = std::fopen(path, "wbx");
    if (!file) { std::perror("Cannot create new header"); return false; }
    std::fputs(
        "#pragma once\n" R"MIT(// SPDX-License-Identifier: MIT
/*
MIT License

Copyright (c) 2026 chihaya369 and Kotone-TTS contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
)MIT"
        "#define KOTONE_OVERRIDE 1\n"
        "constexpr unsigned KOTONE_SEED=4609u;\n"
        "constexpr unsigned KOTONE_VOICE=0u;\n"
        "template<class Speaker> constexpr Speaker kotoneCustomVoice(){\n"
        " return Speaker{\n", file);
    auto number = [&](float x) { std::fprintf(file, "%.9ef,", double(x)); };
    auto bytes = [&](const auto& array) {
        std::fputs("{", file);
        for (auto x : array) std::fprintf(file, "%u,", unsigned(x));
        std::fputs("},\n", file);
    };
    for (const float* row : {v.b0,v.b1,v.b2,v.b3,v.s0,v.s1,v.s2,v.s3}) {
        std::fputs("{", file);
        for (int i = 0; i < H; ++i) {
            number(row[i]);
            if (i % 8 == 7) std::fputc('\n', file);
        }
        std::fputs("},\n", file);
    }
    number(v.hz); number(v.movement); number(v.duration); number(v.gain);
    bytes(v.contour); bytes(v.timing);
    number(v.formant); number(v.brightness); number(v.curveMix);
    std::fputs("\n };\n}\n", file);
    const bool ok = !std::ferror(file);
    return std::fclose(file) == 0 && ok;
}

int integer(const char* s) {
    int n = 0;
    if (!*s) return -1;
    while (*s) {
        if (*s < '0' || *s > '9' || n > 10) return -1;
        n = n*10 + (*s++ - '0');
    }
    return n;
}
} // namespace

int main(int argc, char** argv) {
    const int a = argc == 5 ? integer(argv[1]) : -1;
    const int b = argc == 5 ? integer(argv[2]) : -1;
    const int percent = argc == 5 ? integer(argv[3]) : -1;
    if (a < 0 || a > 5 || b < 0 || b > 5 || percent < 0 || percent > 100) {
        std::fprintf(stderr, "Usage: fit_voice BASE_ID OTHER_ID PERCENT NEW_HEADER\n"
                             "IDs: 0..5. PERCENT: 0..100.\n");
        return 1;
    }
    const auto& base = nn3::speakers[a];
    Speaker result = base;
    if (!fit(base, nn3::speakers[b], percent / 100., result)) return 2;
    // Keep the exact original coefficients for either identity case.
    if (!percent || a == b) result = base;
    if (!write_header(argv[4], result)) return 3;
    return 0;
}
