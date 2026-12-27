# PROTOTYPE - NOT FOR PRODUCTION
"""Tách tấm màu cho hoạt hình người chơi: đỏ = áo, lục = khăn và đai, lam = lưỡi đao hoặc tay.
Game dùng tấm này để đổi ngoại hình theo đồ đang mặc. Chạy lại sau khi thay hình: python tools/tach-mau.py"""
import json, pathlib, re
import numpy as np
from PIL import Image, ImageFilter
ROOT = pathlib.Path(__file__).resolve().parent.parent
ART = ROOT / 'assets/art.json'
PROV = ROOT / 'assets/provenance.yaml'
ss = lambda x, lo, hi: np.clip((x - lo) / (hi - lo), 0, 1)

def parts(mask, least):
    """Các mảng liền nhau có từ `least` điểm ảnh."""
    from collections import deque
    seen = np.zeros(mask.shape, bool); out = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = True; got = []
        while q:
            i, j = q.popleft(); got.append((i, j))
            for a, b in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)):
                if 0 <= a < mask.shape[0] and 0 <= b < mask.shape[1] and mask[a, b] and not seen[a, b]: seen[a, b] = True; q.append((a, b))
        if len(got) >= least: out.append(np.array(got))
    return out

def cell_mask(c, sword):
    r, g, b, al = (c[..., i] for i in range(4))
    L = .3 * r + .59 * g + .11 * b
    solid = al > .5
    cloth = ss(g - r, 0, .035) * ss(b - r, -.03, .01) * (1 - ss(L, .42, .55)) * solid
    scarf = ss(g - r, -.03, .0) * ss(g - b, .02, .05) * ss(L, .34, .46) * solid
    ys = np.nonzero(solid.any(1))[0]; h = ys[-1] - ys[0] + 1
    scarf[ys[0] + int(h * .74):] = 0  # xà cạp ở chân cùng tông với khăn
    skin = (r - g > .1) & (r - b > .13) & (L > .42) & solid
    hands = np.zeros(L.shape)
    found = parts(skin, 30)
    hat = np.nonzero((r - b > .2) & (r - g < .13) & (r - g > .03) & (L > .6) & solid)
    if found and len(hat[0]):
        top = hat[0] < np.percentile(hat[0], 60) + h * .06
        hx, low = np.median(hat[1][top]), np.percentile(hat[0][top], 90)
        for p in found:  # bỏ nón và mặt
            if not (p[:, 0].mean() < low + h * .13 and abs(p[:, 1].mean() - hx) < h * .17): hands[p[:, 0], p[:, 1]] = 1
    if not sword: return cloth, scarf, hands
    steel = (np.abs(r - b) < .05) & (np.abs(r - g) < .05) & (L > .28) & solid & (cloth < .3)
    steel[ys[0] + int(h * .9):] = 0  # giày
    blade = np.zeros(L.shape)
    best = None
    for p in parts(steel, 60):
        size = p.max(0) - p.min(0)
        dy, dx = p[:, 0] - p[:, 0].mean(), p[:, 1] - p[:, 1].mean()
        ev = np.linalg.eigvalsh(np.cov(np.stack([dy, dx])))
        score = np.sqrt(max(ev[1], 1e-6)) * min(4, np.sqrt(ev[1] / max(ev[0], .3)))  # dài và mảnh
        if best is None or score > best[0]: best = (score, p)
    if best:  # nét mực có khi cắt lưỡi đao làm nhiều mảnh: gom mọi mảnh nằm trên cùng một đường
        p = best[1]; mid = p.mean(0); ev, vec = np.linalg.eigh(np.cov((p - mid).T)); axis, side = vec[:, 1], vec[:, 0]
        long, wide = max(np.abs((p - mid) @ axis)), max(3, np.sqrt(ev[0]) * 2.4)
        for q in parts(steel, 12):
            d = q.mean(0) - mid
            if q is p or (abs(d @ side) < wide and abs(d @ axis) < long * 1.6 and len(q) < len(p) * 1.2): blade[q[:, 0], q[:, 1]] = 1
        blade[p[:, 0], p[:, 1]] = 1
    return cloth, scarf, blade

def main():
    art = json.loads(ART.read_text(encoding='utf-8'))
    clips = art['characters']['nguoi-choi']['clips']
    prov = PROV.read_text(encoding='utf-8')
    done = {}
    for name, c in clips.items():
        src = c['src']; out = src.replace('.webp', '_mau.webp')
        if src not in done:
            im = np.asarray(Image.open(ROOT / src).convert('RGBA')).astype(np.float32) / 255
            done[src] = (im, np.zeros(im.shape[:2] + (3,), np.float32), c)
        im, m, _ = done[src]
        ch, cw = im.shape[0] / c['rows'], im.shape[1] / c['cols']
        for k in range(c['count']):
            i = c.get('from', 0) + k; y, x = int(i // c['cols'] * ch), int(i % c['cols'] * cw)
            box = np.s_[y:int(y + ch), x:int(x + cw)]
            m[box] = np.stack(cell_mask(im[box], name.split('-')[1] == 'dao'), -1)
        c['mask'] = out
        if out not in prov: prov = prov.rstrip('\n') + f'\n- path: {out}\n  origin: original\n  tool: "tools/tach-mau.py, derived from {src}"\n  date: 2026-12-27\n  ships: false\n'
    for src, (im, m, _) in done.items():
        pic = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
        pic.resize((pic.width // 2, pic.height // 2), Image.LANCZOS).save(ROOT / src.replace('.webp', '_mau.webp'), quality=88, method=6)
    ART.write_text(json.dumps(art, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    PROV.write_text(prov, encoding='utf-8', newline='\n')
main()
