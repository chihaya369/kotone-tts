# SPDX-License-Identifier: MIT
"""Train Kotone's acoustic core on a user-supplied feature archive. CPU only."""
import argparse
import math
from pathlib import Path
import tempfile

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

H = 80
ALPHABET = "_aiueoNkstnhmrywgzdbpSJCTfHQIU"


class Net(nn.Module):
    def __init__(self, speakers):
        super().__init__()
        self.ws = nn.ParameterList([
            nn.Parameter(nn.init.kaiming_uniform_(torch.empty(H, width)))
            for width in (98, H, H, H)
        ])
        self.mods = nn.Parameter(torch.zeros(speakers, 4, 2, H))
        self.base = nn.Parameter(torch.zeros(4, H))

    def forward(self, x, speaker):
        m = self.mods.index_select(0, speaker)
        for i, w in enumerate(self.ws):
            x = F.linear(x, w) * (1 + m[:, i, 0]) + self.base[i] + m[:, i, 1]
            if i < 3:
                x = x.relu()
        return x

    @torch.no_grad()
    def export(self, dest):
        arrays = {}
        mods = self.mods.numpy()
        for i, w in enumerate(self.ws):
            a = w.numpy()
            scale = np.maximum(np.max(np.abs(a), axis=1) / 127, 1e-8)
            arrays[f"w{i}"] = np.rint(a / scale[:, None]).clip(-127, 127).astype(np.int8)
            arrays[f"s{i}"] = (1 + mods[:, i, 0]) * scale
            arrays[f"b{i}"] = mods[:, i, 1] + self.base.numpy()[i]
        with dest.open("xb") as stream:
            np.savez(stream, **arrays)


def load(path):
    with np.load(path, allow_pickle=False) as archive:
        raw = [archive[key] for key in ("X", "Y", "W", "S")]
    if any(a.dtype.kind not in "iuf" for a in raw) or raw[3].dtype.kind not in "iu":
        raise ValueError("Expected numeric features and integer S")
    x, y, w = (a.astype(np.float32) for a in raw[:3])
    s = raw[3].astype(np.int64)
    n = s.size
    if not n or (x.shape, y.shape, w.shape, s.shape) != ((n, 98), (n, 80), (n,), (n,)):
        raise ValueError("Expected nonempty X[N,98], Y[N,80], W[N], S[N]")
    if not all(np.isfinite(a).all() for a in (x, y, w)) or y.min() < 0 or w.min() <= 0:
        raise ValueError("Expected finite features, Y >= 0 and W > 0")
    ids = np.unique(s)
    if not np.array_equal(ids, np.arange(len(ids))):
        raise ValueError("S must use contiguous speaker IDs starting at zero")
    x[:, 95] = x[:, 95].clip(-2.35, .96)
    # Multiply input weights for selected phonemes as in the six-voice project.
    w[np.isin(x[:, :30].argmax(1), [9, 10, 11, 18, 20, 21, 23, 24, 25, 26])] *= 1.27
    return tuple(torch.from_numpy(a) for a in (x, y, w, s))


def train(src, dest, steps, batch, seed):
    if dest.exists():
        raise FileExistsError(dest)
    x, y, wt, speaker = load(src)
    torch.manual_seed(seed)
    net = Net(int(speaker.max()) + 1)
    opt = torch.optim.AdamW([
        {"params": net.ws, "lr": .0027},
        {"params": [net.mods], "lr": .00255},
        {"params": [net.base], "lr": .002},
    ], weight_decay=.003)
    rates = [g["lr"] for g in opt.param_groups]
    primary = torch.where(speaker == 0)[0]
    rest = torch.where(speaker != 0)[0]
    n0 = int(batch * .32) if len(rest) else batch
    for step in range(steps):
        if step % 25 == 0:
            phase = max(0., step / steps - .28) / .72
            factor = .06 + .94 * (.5 + .5 * math.cos(math.pi * phase))
            for g, rate in zip(opt.param_groups, rates):
                g["lr"] = rate * factor
        # Uniform random frames within each pool. Other speakers are not
        # reweighted to compensate for differences in recording length.
        rows = primary[torch.randint(len(primary), (n0,))]
        if len(rest):
            rows = torch.cat((rows, rest[torch.randint(len(rest), (batch - n0,))]))
        xb = x.index_select(0, rows)
        mask = (torch.rand(batch, 2, 1) > .185).expand(-1, -1, 30)
        xb[:, 30:90] *= mask.reshape(batch, 60)
        xb[:, 95] += torch.randn(batch) * .07
        xb[:, 94] += torch.randn(batch) * .052
        yy = y[rows]
        prediction = net(xb, speaker[rows])
        loss = (((prediction - yy).square() * (.31 + yy)).mean(1) * wt[rows]).mean()
        loss = loss + .0013 * (net.mods[:, :, 0].square().mean()
                              + 3.5 * net.mods[:, :, 1].square().mean())
        if not torch.isfinite(loss):
            raise ValueError("Non-finite training loss")
        opt.zero_grad(set_to_none=True)
        loss.backward()
        opt.step()
        if step == 0 or (step + 1) % 500 == 0 or step + 1 == steps:
            print(f"step {step+1}/{steps}  batch loss {loss.item():.7f}")
    net.export(dest)


def smoke():
    # Invented features for integration tests. These are not speech data.
    rng = np.random.default_rng(369)
    x = np.zeros((128, 98), np.float32)
    for j, gain in enumerate((1.7, .54, .61)):
        x[np.arange(128), 30*j + rng.integers(0, len(ALPHABET), 128)] = gain
    x[:, 90:] = rng.uniform(-.5, .5, (128, 8))
    with tempfile.TemporaryDirectory() as directory:
        src, dest = (Path(directory) / name for name in ("features.npz", "model.npz"))
        np.savez(src, X=x, Y=rng.uniform(0, .2, (128, H)), W=np.ones(128), S=np.arange(128) % 2)
        train(src, dest, steps=4, batch=32, seed=369)
        z = x[:8]
        with np.load(dest, allow_pickle=False) as model:
            for i, width in enumerate((98, H, H, H)):
                w, s, b = (model[f"{key}{i}"] for key in "wsb")
                assert w.dtype == np.int8 and w.shape == (H, width)
                assert s.shape == b.shape == (2, H)
                assert s.dtype == b.dtype == np.float32
                assert np.isfinite(s).all() and np.isfinite(b).all()
                z = (z @ w.T) * s[0] + b[0]
                if i < 3:
                    z = np.maximum(z, 0)
            assert np.isfinite(z).all() and z.shape == (8, H)
    print("PASS: CPU training, quantization, archive reload and float forward check")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("features", nargs="?", type=Path)
    parser.add_argument("output", nargs="?", type=Path)
    parser.add_argument("--steps", type=int, default=7100)
    parser.add_argument("--batch", type=int, default=640)
    parser.add_argument("--seed", type=int, default=369)
    parser.add_argument("--smoke", action="store_true")
    args = parser.parse_args()
    torch.set_num_threads(3)
    if args.smoke:
        if args.features or args.output:
            parser.error("--smoke takes no file arguments")
        smoke()
    else:
        if not args.features or not args.output or args.batch < 4 or args.steps < 1:
            parser.error("Expected FEATURES OUTPUT, --batch >= 4 and --steps >= 1")
        train(args.features, args.output, args.steps, args.batch, args.seed)


if __name__ == "__main__":
    main()
