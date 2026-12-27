"""Cut the approved Sushi Kim sheets into one sprite atlas for the game.

  python tools/art/sushi_kim_pack.py

Reads assets/candidates/sushi-kim/<sheet>/<sheet>.png, writes
prototypes/sushi-kim/art.js: the atlas itself as a data URI (a page opened from
disk may not read back a separate picture) and where each frame sits in it.
Frames of one character are lined up on the head, so a face never jumps
between expressions. Sizes are in buffer pixels (2 per game unit).
"""
import base64, io, json, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'assets', 'candidates', 'sushi-kim')
OUT = os.path.join(ROOT, 'prototypes', 'sushi-kim')
GUEST = ['idle', 'happy', 'wow', 'bad', 'sweat', 'eat']
CHEF = ['idle', 'happy', 'sneeze']
WAIT = ['idle', 'walk1', 'walk2', 'wow']
# id: sheet, columns, rows, row used (None = the whole sheet), frame names, heights of the idle figure per size
CAST = {
    'kim': ('kim-poses', 3, 2, None, ['idle', 'blink', 'happy', 'walk1', 'walk2', 'point'], {'s': 84, 'm': 116}),
    'nhu': ('waiters', 4, 2, 0, WAIT, {'s': 78}),
    'kien': ('waiters', 4, 2, 1, WAIT, {'s': 78}),
    'tomo': ('chefs', 3, 3, 0, CHEF, {'s': 82, 'l': 200}),
    'hau': ('chefs', 3, 3, 1, CHEF, {'s': 82}),
    'tam': ('chefs', 3, 3, 2, CHEF, {'s': 82}),
    'batu': ('guest-batu', 3, 2, None, GUEST, {'s': 86, 'm': 122, 'l': 250}),
    'anhta': ('guest-anhta', 3, 2, None, GUEST, {'t': 58, 's': 78, 'm': 112, 'l': 235}),
    'laplanh': ('guest-laplanh', 3, 2, None, GUEST, {'t': 58, 's': 78, 'm': 112, 'l': 235}),
    'ongba': ('guest-ongba', 3, 2, None, GUEST, {'s': 78, 'm': 112, 'l': 235}),
    'bong': ('guest-bong', 3, 2, None, GUEST, {'t': 58, 's': 78, 'm': 112, 'l': 235}),
    'critic': ('guest-critic', 3, 2, None, GUEST, {'s': 78, 'm': 112, 'l': 235}),
}
PAD = 60


def shapes(m):
    """Connected shapes of a mask: labels, how many, their sizes and middles (runs joined row by row)."""
    par, runs, prev = [], [], []
    def root(i):
        while par[i] != i:
            par[i] = par[par[i]]
            i = par[i]
        return i
    for y in range(m.shape[0]):
        d = np.flatnonzero(np.diff(np.concatenate([[0], m[y].astype(np.int8), [0]])))
        cur = []
        for a, b in zip(d[::2], d[1::2]):
            i = len(par)
            par.append(i)
            for a2, b2, j in prev:
                if a2 <= b and b2 >= a:
                    par[root(j)] = root(i)
            cur.append((a, b, i))
            runs.append((y, a, b, i))
        prev = cur
    ids, lab = {}, np.zeros(m.shape, np.int32)
    tot = []
    for y, a, b, i in runs:
        k = ids.setdefault(root(i), len(ids) + 1)
        if k > len(tot):
            tot.append([0, 0, 0])
        t = tot[k - 1]
        t[0] += b - a
        t[1] += (b - a) * y
        t[2] += (b - a) * (a + b) / 2
        lab[y, a:b] = k
    return lab, len(tot), [t[0] for t in tot], [(t[1] / t[0], t[2] / t[0]) for t in tot]


def cells(sheet, cols, rows, row):
    """Each drawing on its own, by connected shapes: whatever sits nearest a cell's middle belongs to it."""
    im = np.asarray(Image.open(os.path.join(SRC, sheet, sheet + '.png')).convert('RGBA')).astype(np.uint8)
    h, w = im.shape[:2]
    lab, n, size, mid = shapes(im[..., 3] > 127)
    out = []
    for r in range(rows):
        for c in range(cols):
            if row is not None and r != row:
                continue
            keep = [i + 1 for i in range(n) if size[i] > 30 and int(mid[i][0] * rows / h) == r and int(mid[i][1] * cols / w) == c]
            m = np.isin(lab, keep)
            f = np.zeros((h // rows + 2 * PAD, w // cols + 2 * PAD, 4), np.uint8)
            y0, x0 = r * h // rows - PAD, c * w // cols - PAD
            ys, xs = np.nonzero(m)
            ok = (ys - y0 >= 0) & (ys - y0 < f.shape[0]) & (xs - x0 >= 0) & (xs - x0 < f.shape[1])
            f[ys[ok] - y0, xs[ok] - x0, :3] = im[ys[ok], xs[ok], :3]
            f[ys[ok] - y0, xs[ok] - x0, 3] = 255
            out.append(f)
    return out


def box(f):
    ys, xs = np.nonzero(f[..., 3])
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def shift(f, dx, dy):
    g = np.zeros_like(f)
    h, w = f.shape[:2]
    g[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = f[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
    return g


def align(frames):
    """Line every frame up on the top of the first one's head."""
    x0, y0, x1, y1 = box(frames[0])
    hh = int((y1 - y0) * 0.38)
    t = frames[0][y0:y0 + hh, x0:x1].astype(float).mean(2)
    out = [frames[0]]
    for f in frames[1:]:
        g = f.astype(float).mean(2)
        bx, by = box(f)[:2]
        best = None
        for step, rng in ((4, 40), (1, 4)):
            cy, cx = (by, bx) if best is None else (best[1], best[2])
            for dy in range(-rng, rng + 1, step):
                for dx in range(-rng, rng + 1, step):
                    y, x = cy + dy, cx + dx
                    if y < 0 or x < 0 or y + hh > g.shape[0] or x + t.shape[1] > g.shape[1]:
                        continue
                    e = np.abs(g[y:y + hh:3, x:x + t.shape[1]:3] - t[::3, ::3]).mean()
                    if best is None or e < best[0]:
                        best = (e, y, x)
        out.append(shift(f, x0 - best[2], y0 - best[1]))
    return out


def reduce(f, x0, y0, p, w, h):
    """w x h art pixels of p source pixels each: the commonest colour of each square."""
    out = np.zeros((h, w, 4), np.uint8)
    err = 0.0
    H, W = f.shape[:2]
    for y in range(h):
        a, b = y0 + (y + .14) * p, y0 + (y + .86) * p
        r = np.unique(np.clip(np.arange(np.floor(a), max(np.floor(a) + 1, np.ceil(b))), 0, H - 1).astype(int))
        for x in range(w):
            a, b = x0 + (x + .14) * p, x0 + (x + .86) * p
            c = np.unique(np.clip(np.arange(np.floor(a), max(np.floor(a) + 1, np.ceil(b))), 0, W - 1).astype(int))
            q = f[np.ix_(r, c)].reshape(-1, 4)
            s = q[q[:, 3] > 0]
            if len(s) * 2 < len(q):
                continue
            k = (s[:, 0] >> 5).astype(int) << 6 | (s[:, 1] >> 5).astype(int) << 3 | (s[:, 2] >> 5)
            v, n = np.unique(k, return_counts=True)
            m = s[k == v[n.argmax()]].mean(0)
            out[y, x] = (*m[:3].round(), 255)
            err += 1 - n.max() / len(s)
    return out, err


def tidy(ims, colours=40):
    """One shared palette for all frames of a character: flat, clean tones."""
    px = np.concatenate([i[i[..., 3] > 0][:, :3] for i in ims])
    pal = Image.fromarray(px[None].astype(np.uint8), 'RGB').quantize(colours, method=Image.Quantize.MAXCOVERAGE, kmeans=3)
    for i in ims:
        m = i[..., 3] > 0
        i[m, :3] = np.asarray(Image.fromarray(i[..., :3], 'RGB').quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB'))[m]
    return ims


def moustache(frames):
    """Tomo's sheet dropped his moustache in two frames: put the first frame's one back, above the mouth."""
    f = frames[0]
    x0, y0, x1, y1 = box(f)
    yy, xx = np.mgrid[:f.shape[0], :f.shape[1]]
    dark = (f[..., 3] > 0) & (f[..., :3].max(2) < 70)
    cx, cy = PAD + 367, PAD + 191  # its middle on the sheet
    m = dark & (np.abs(xx - cx) < 44) & (np.abs(yy - cy) < 16)
    for g, dy in ((frames[1], -17), (frames[2], -16)):
        ys, xs = np.nonzero(m)
        g[ys + dy, xs] = f[ys, xs]
    return frames


def cut(who):
    """All frames of one character, in every size it is used at."""
    sheet, cols, rows, row, names, sizes = CAST[who]
    frames = align(cells(sheet, cols, rows, row))
    if who == 'tomo':
        frames = moustache(frames)
    b = [box(f) for f in frames]
    ix0, iy0, ix1, iy1 = b[0]
    L, T, R, B = min(v[0] for v in b), min(v[1] for v in b), max(v[2] for v in b), max(v[3] for v in b)
    out = {}
    for size, tall in sizes.items():
        best = None
        if size == 's':  # the small size: look for the scale and offset that cut the squares cleanest
            for h in (tall - 2, tall - 1, tall, tall + 1, tall + 2):
                p = (iy1 - iy0) / h
                for ph in (0, .33, .67):
                    e = reduce(frames[0], ix0 - ph * p, iy0, p, int((ix1 - ix0) / p) + 2, h // 2)[1]
                    if best is None or e < best[0]:
                        best = (e, p, ph)
            p, ph = best[1:]
        else:
            p, ph = (iy1 - iy0) / tall, 0
        left, top = int(np.ceil((ix0 - L) / p)) + 1, int(np.ceil((iy0 - T) / p))
        ox, oy = ix0 - (ph + left) * p, iy0 - top * p
        w, h = int(np.ceil((R - ox) / p)) + 1, int(np.ceil((B - oy) / p))
        ims = tidy([reduce(f, ox, oy, p, w, h)[0] for f in frames], 40 if size != 'l' else 56)
        # foot: the bottom of the idle figure; mid: the middle of the idle figure
        info = {'tall': int(round((iy1 - iy0) / p)), 'mid': round(float((ix0 + ix1) / 2 - ox) / p, 1), 'foot': int(round((iy1 - oy) / p)), 'at': {}}
        out[size] = info
        info['ims'] = list(zip(names, ims))
    return who, out


def main(only):
    todo = [w for w in CAST if (not only or w in only) and os.path.exists(os.path.join(SRC, CAST[w][0], CAST[w][0] + '.png'))]
    sprites, meta = [], {}
    with ProcessPoolExecutor(4) as pool:
        for who, sizes in pool.map(cut, todo):
            meta[who] = sizes
            for info in sizes.values():
                sprites += [(im, info['at'], name) for name, im in info.pop('ims')]
            print(who, {s: (v['mid'], v['foot']) for s, v in sizes.items()})
    W, x, y, tall = 2048, 0, 0, 0
    order = sorted(sprites, key=lambda s: -s[0].shape[0])
    for im, at, name in order:
        h, w = im.shape[:2]
        if x + w > W:
            x, y, tall = 0, y + tall + 1, 0
        at[name] = [x, y, w, h]
        x, tall = x + w + 1, max(tall, h)
    sheet = np.zeros((y + tall, W, 4), np.uint8)
    for im, at, name in order:
        a, b, w, h = at[name]
        sheet[b:b + h, a:a + w] = im
    png = io.BytesIO()
    Image.fromarray(sheet, 'RGBA').save(png, 'PNG', optimize=True)
    write(meta, png.getvalue())
    print('atlas', sheet.shape[1], sheet.shape[0], len(png.getvalue()) // 1024, 'KB')


def write(meta, png):
    with open(os.path.join(OUT, 'art.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('// PROTOTYPE - NOT FOR PRODUCTION\n// Written by tools/art/sushi_kim_pack.py: the painted people, and where each drawing sits, in pixels.\n')
        f.write('window.ART = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
        f.write("window.ART_PNG = 'data:image/png;base64," + base64.b64encode(png).decode() + "';\n")


if __name__ == '__main__':
    main(sys.argv[1:])
