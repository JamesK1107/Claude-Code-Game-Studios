# PROTOTYPE - NOT FOR PRODUCTION
# Gắn hình đã được mỹ thuật duyệt vào game: cắt, nén webp, ghi art.json và provenance.yaml.
#   python tools/gan-hinh.py kieu-phong_chan-dung-buon cuop-dao_s-nga ...
#   python tools/gan-hinh.py --thu <thư mục assets khác> <tên>     gắn thử vào bản sao, không đụng game
import datetime, json, os, sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../../..'); GAME = os.path.join(HERE, '..')


def blobs(alpha, g=4):
    """Các mảng hình rời nhau: (cỡ, tâm y, tâm x, ô)."""
    h, w = alpha.shape; H, W = -(-h // g), -(-w // g)
    q = np.zeros((H * g, W * g), bool); q[:h, :w] = alpha > 40; q = q.reshape(H, g, W, g)
    m = q.any((1, 3)); n = q.sum((1, 3)); seen = ~m; out = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        stack = [(y, x)]; seen[y, x] = True; cells = []
        while stack:
            v, u = stack.pop(); cells.append((v, u))
            for V in (v - 1, v, v + 1):
                for U in (u - 1, u, u + 1):
                    if 0 <= V < H and 0 <= U < W and not seen[V, U]: seen[V, U] = True; stack.append((V, U))
        c = np.array(cells); z = n[c[:, 0], c[:, 1]]
        out.append((int(z.sum()), (c[:, 0] * z).sum() / z.sum() * g, (c[:, 1] * z).sum() / z.sum() * g, c))
    return out, g


def frames(path, cols, rows):
    a = np.array(Image.open(path).convert('RGBA')); al = a[..., 3]
    if np.median(al[:8]) > 60:  # nền chưa trong hẳn: phần kém đục là nền, kéo dốc để viền vẫn mềm
        base = float(np.percentile(al, 60)) + 14; al[:] = np.clip((al - base) * 255.0 / max(1.0, 250 - base), 0, 255)
    al[al < 24] = 0; h, w = al.shape
    bs, g = blobs(al); big = max(b[0] for b in bs); masks = [np.zeros((-(-h // g), -(-w // g)), bool) for _ in range(cols * rows)]
    count = [0] * (cols * rows); main = []
    for z, y, x, c in bs:
        if z > big * .25:
            k = min(rows - 1, int(y // (h / rows))) * cols + min(cols - 1, int(x // (w / cols)))
            masks[k][c[:, 0], c[:, 1]] = 1; count[k] += 1; main.append((y, x, k))
    for z, y, x, c in bs:
        if big * .25 >= z > 60: masks[min(main, key=lambda m: (m[0] - y) ** 2 + (m[1] - x) ** 2)[2]][c[:, 0], c[:, 1]] = 1
    if 0 in count or max(count) > 1: raise SystemExit(f'{os.path.basename(path)}: tấm hình không tách đủ {cols * rows} khung, số người mỗi ô là {count}. Cần vẽ lại.')
    out = []
    for k, m in enumerate(masks):
        b = a.copy(); b[~np.repeat(np.repeat(m, g, 0), g, 1)[:h, :w]] = 0; ys, xs = np.nonzero(b[..., 3] > 60)
        up = ys < ys.min() + (ys.max() - ys.min()) * .55; ox = (k % cols) * w / cols
        out.append(dict(img=b, box=(xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), cx=xs[up].mean(), ox=ox))
    return out


def sheet(path, cols, rows, loops, save):
    """Xếp lại các khung cho cùng một điểm chân; `loops`: hàng chạy tại chỗ, neo theo thân từng khung."""
    fr = frames(path, cols, rows); med = [np.median([f['cx'] - f['ox'] for f in fr[r * cols:(r + 1) * cols]]) for r in range(rows)]
    for k, f in enumerate(fr): f['ax'] = f['cx'] if k // cols in loops else f['ox'] + med[k // cols]
    L = max(f['ax'] - f['box'][0] for f in fr); R = max(f['box'][2] - f['ax'] for f in fr); T = max(f['box'][3] - f['box'][1] for f in fr); p = 6
    W, H = int(L + R + 2 * p) + 1, int(T + 2 * p) + 1; at = Image.new('RGBA', (W * cols, H * rows))
    for k, f in enumerate(fr):
        x0, y0, x1, y1 = f['box']
        at.paste(Image.fromarray(f['img'][y0:y1, x0:x1]), (k % cols * W + int(p + L - (f['ax'] - x0)), k // cols * H + H - p - (y1 - y0)))
    rgb = ImageEnhance.Brightness(at.convert('RGB')).enhance(1.12); rgb.putalpha(at.split()[3]); rgb.save(save, quality=90, method=4, exact=True)
    return rgb, (W, H), [round((p + L) / W, 4), round((H - p) / H, 4)], [int(f['box'][3] - f['box'][1]) for f in fr]


def trimmed(path, key=False):
    im = Image.open(path).convert('RGBA'); px = np.array(im)
    if key:  # khe hở bị tô trắng: đục trong, viền mờ dần
        low = px[..., :3].min(2).astype(np.float32); px[..., 3] = np.minimum(px[..., 3], np.clip((236 - low) * 255 / 26, 0, 255)).astype(np.uint8); im = Image.fromarray(px)
    a = px[..., 3]; ys, xs = np.nonzero(a > 24)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def install(o, assets):
    f = os.path.join(assets, 'art.json'); art = json.load(open(f, encoding='utf-8')); src = os.path.join(ROOT, o['out']); id_, name = o['name'].rsplit('_', 1)
    if not os.path.exists(src): raise SystemExit(f"{o['name']}: chưa có hình {o['out']}")
    made = []
    def put(folder, file): made.append(f'assets/{folder}/{file}.webp'); os.makedirs(os.path.join(assets, folder), exist_ok=True); return os.path.join(assets, folder, file + '.webp')
    if o['kind'] == 'portrait':
        im = Image.open(src).convert('RGBA'); im.thumbnail((560, 560)); im.save(put('characters', o['name']), quality=90)
        art['characters'][id_]['poses'][name] = dict(src=made[0], foot=[0.5, 1], scale=1)
        art['characters'][id_]['ready'] = True
    elif o['kind'] == 'pose':  # một dáng tĩnh, thu về cùng tỉ lệ điểm ảnh với tờ s-bo đã gắn
        who = art['characters'][id_]; im = trimmed(src); h = round(o['height'] * who['pxPerMetre']); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        im.save(put('characters', o['name']), quality=90, exact=True); who['poses'][name] = dict(src=made[0], foot=[0.5, 0.98], scale=1)
    elif o['kind'] == 'illustration':
        im = Image.open(src).convert('RGB'); im.thumbnail((1536, 1536)); im.save(put('illustrations', id_), quality=88)
        art['illustrations'][id_] = dict(src=made[0], ready=True)
    elif o['kind'] == 'object':
        im = trimmed(src, o.get('keyWhite')); im.thumbnail((1024, 1024)); im.save(put('objects', id_), quality=90, exact=True)
        art['objects'][id_] = dict(src=made[0], ready=True, width=o['width'], foot=[0.5, 1])
    elif o['kind'] == 'fx':  # dải hiệu ứng nền đen: dìm nốt phần xám cho sạch
        im = Image.open(src).convert('RGB'); a = np.array(im).astype(np.float32); cut = max(8, float(np.percentile(a.max(2), 30)) + 6)
        a = np.clip((a - cut) * 255 / (255 - cut), 0, 255); cols, rows = o['grid']
        im = Image.fromarray(a.astype('uint8')).resize((1536, 1024), Image.LANCZOS); im.save(put('effects', id_), quality=88, method=4)
        art['effects'][id_] = dict(src=made[0], ready=True, cols=cols, rows=rows, count=cols * rows)
    elif o['kind'] == 'icons':  # một tờ nhiều biểu tượng: cắt từng ô, canh giữa khung vuông
        im = Image.open(src).convert('RGBA'); cols, rows = o['grid']; w, h = im.width / cols, im.height / rows
        px = np.array(im); small = px[::4, ::4, 3] > 40; mark = np.full(small.shape, -1)  # chia từng mảng liền về ô chứa tâm nó, vì hình hay lấn sang ô bên
        for y0, x0 in zip(*np.nonzero(small)):
            if mark[y0, x0] >= 0: continue
            todo, seen = [(y0, x0)], []; mark[y0, x0] = 999
            while todo:
                y, x = todo.pop(); seen.append((y, x))
                for q in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= q[0] < small.shape[0] and 0 <= q[1] < small.shape[1] and small[q] and mark[q] < 0: mark[q] = 999; todo.append(q)
            ys, xs = np.array(seen).T; cell = min(rows - 1, int(ys.mean() * 4 / h)) * cols + min(cols - 1, int(xs.mean() * 4 / w))
            mark[ys, xs] = cell if len(seen) > 6 else -1
        for k, icon in enumerate(o['cells']):
            near = Image.fromarray(((mark == k) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).resize(im.size, Image.NEAREST)
            own = px.copy(); own[..., 3] = np.where(np.array(near) > 0, own[..., 3], 0); c = Image.fromarray(own); ys, xs = np.nonzero(own[..., 3] > 40); c = c.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            n = round(max(c.size) * 1.06); box = Image.new('RGBA', (n, n)); box.paste(c, ((n - c.width) // 2, (n - c.height) // 2))
            b = np.array(box).astype(np.float32); gy, gx = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; soft = np.clip((1.02 - np.hypot(gx, gy)) / 0.35, 0, 1)  # quầng mờ tan dần theo hình tròn, khỏi hiện mép vuông
            b[..., 3] *= np.where(b[..., 3] < 235, soft, 1); box = Image.fromarray(b.astype('uint8')); box.resize((160, 160), Image.LANCZOS).save(put('icons', icon), quality=90, exact=True)
    else:
        cols, rows = o['grid']; key = f"{id_}_{name[2:]}"; loops = (0, 1) if name == 's-bo' else ()
        at, (W, H), foot, tall = sheet(src, cols, rows, loops, put('anim', key))
        who = art['characters'].setdefault(id_, dict(height=o.get('height', 2), poses={}, clips={}))
        ppm = round((max(tall[:8]) if name == 's-bo' else max(tall[:4])) / (who['height'] * .94), 1)
        clip = lambda a, n, hit=None: dict(src=made[0], cols=cols, rows=rows, **{'from': a}, count=n, foot=foot, pxPerMetre=ppm, **({'hit': hit} if hit else {}))
        if name == 's-bo':
            who['clips'].update(chay=clip(0, 8), danh=clip(8, 4, 2), dung=clip(11, 1))
            q = 11; still = at.crop((q % cols * W, q // cols * H, q % cols * W + W, q // cols * H + H)); still.save(put('characters', f'{id_}_dung'), quality=90, exact=True)
            who['pxPerMetre'] = ppm; who['poses']['dung'] = dict(src=made[1], foot=foot, scale=1)
        else:
            tail = name[5:]  # người chơi có hai tấm: s-nga-dao, s-nga-quyen. Gắn xong chạy lại tools/tach-mau.py
            who['clips'].update({f'trung{tail}': clip(0, 4), f'nga{tail}': clip(4, 4), f'day{tail}': clip(8, 4)})
        print(f"{o['name']}: ô {W}x{H}, cao {tall}")
    json.dump(art, open(f, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    p = os.path.join(assets, 'provenance.yaml'); old = open(p, encoding='utf-8').read()
    with open(p, 'a', encoding='utf-8', newline='\n') as out:
        for m in made:
            if f'path: {m}\n' not in old: out.write(f"- path: {m}\n  origin: ai\n  tool: \"Codex image_gen, {'cut into frames' if o['kind'] == 'sheet' else 'trimmed'} by script\"\n  prompt: {o['prompt']}\n  date: {datetime.date.today()}\n  ships: false\n")
    print('đã gắn', *made)


if __name__ == '__main__':
    a = sys.argv[1:]; assets = os.path.join(GAME, 'assets')
    if a[:1] == ['--thu']: assets = a[1]; a = a[2:]
    queue = {o['name']: o for o in json.load(open(os.path.join(HERE, 'hang-doi-hinh.json'), encoding='utf-8'))}
    if not a: raise SystemExit('Ghi tên hình cần gắn: ' + ', '.join(queue))
    for n in a: install(queue[n], assets)
