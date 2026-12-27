# PROTOTYPE - NOT FOR PRODUCTION
"""Dựng mọi tiếng và nhạc của game vào assets/audio, ghi art.json và provenance.yaml.
Chạy: python tools/lam-tieng.py <thư mục nguồn>  (có sw/, bt/, cn/, goc/imperial.mp3; nguồn ghi trong SRC)."""
import json, os, subprocess, sys, tempfile, wave
import numpy as np
R = 44100
SRC = {
    'swish': ('Swishes Sound Pack, artisticdude, OpenGameArt', 'CC0', 'https://opengameart.org/content/swishes-sound-pack'),
    'battle': ('Battle sound effects, OgreBane, OpenGameArt', 'CC0', 'https://opengameart.org/content/battle-sound-effects'),
    'cn': ('Chinese Game Music, BiteMe Games, itch.io', 'CC0', 'https://bitemegames.itch.io/chinese-game-music'),
    'im': ('Imperial China Cinematic by Shane Ivers - https://www.silvermansound.com', 'CC BY 4.0, phải ghi tên tác giả', 'https://www.silvermansound.com/free-music/imperial-china-cinematic'),
}
src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'assets', 'audio')
rng = np.random.default_rng(20261227)
made = {}


def read(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(R), '-'], capture_output=True, check=True).stdout, 'f4').astype(float)
def n(sec): return int(sec * R)
def time(sec): return np.arange(n(sec)) / R
def noise(sec): return rng.uniform(-1, 1, n(sec))
def decay(sec, fall, rise=0.002): t = time(sec); return np.minimum(1, t / rise) * np.exp(-t / fall)
def hump(sec, at, wide): t = time(sec); return np.exp(-((t - at) / wide) ** 2)
def sweep(sec, a, b, curve=1.0): return a * (b / a) ** (np.linspace(0, 1, n(sec)) ** curve)
def osc(freq, shape='sin'):
    p = np.cumsum(freq) / R
    return np.sin(2 * np.pi * p) if shape == 'sin' else 2 * (p % 1) - 1
def filt(x, freq, q=0.8, kind='band'):
    """Bộ lọc trượt tần số."""
    f = np.broadcast_to(np.asarray(freq, float), x.shape); g = np.tan(np.pi * np.minimum(f, R * 0.45) / R); k = 1 / q
    y = np.empty_like(x); s1 = s2 = 0.0
    for i in range(len(x)):
        a = g[i]; hp = (x[i] - (k + a) * s1 - s2) / (1 + a * (a + k)); bp = a * hp + s1; s1 = a * hp + bp; lp = a * bp + s2; s2 = a * bp + lp
        y[i] = lp if kind == 'low' else hp if kind == 'high' else bp * k
    return y
def pitch(x, rate): return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def mix(*parts):
    """Mỗi phần: (âm, to, trễ giây)."""
    size = max(len(x) + n(d) for x, _, d in parts); y = np.zeros(size)
    for x, g, d in parts: y[n(d):n(d) + len(x)] += x * g
    return y
def norm(x): return x / (np.abs(x).max() + 1e-9)
def room(x, sec=0.7, wet=0.25, dark=3500):
    tail = filt(noise(sec), dark, 0.7, 'low') * decay(sec, sec / 4, 0.01)
    size = len(x) + len(tail); w = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(tail, size), size)
    y = np.zeros(size); y[:len(x)] = norm(x); return y + norm(w) * wet
def dirt(x, k): return np.tanh(x * k) / np.tanh(k)
def peak_at(x, sec):
    """Cắt đầu để chỗ to nhất nằm ở `sec`."""
    e = np.convolve(np.abs(x), np.ones(300) / 300, 'same'); k = max(0, int(e.argmax()) - n(sec)); y = x[k:].copy(); r = min(len(y), n(0.008)); y[:r] *= np.linspace(0, 1, r); return y
def save(name, x, level, note, cut=None):
    x = np.concatenate([norm(x) * level, np.zeros(n(0.01))])
    f = min(len(x), n(0.03)); x[-f:] *= np.linspace(1, 0, f)
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav')
        with wave.open(w, 'wb') as h: h.setnchannels(1); h.setsampwidth(2); h.setframerate(R); h.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libvorbis', '-q:a', '5', os.path.join(out, name + '.ogg')], check=True)
    made[name] = note
    e = np.abs(x); S = np.abs(np.fft.rfft(x)) ** 2; fr = np.fft.rfftfreq(len(x), 1 / R)
    print(f'{name:22s} {len(x) / R:.2f}s đỉnh {e.argmax() / R:.2f}s  dưới 250Hz {100 * S[fr < 250].sum() / S.sum():3.0f}%  trên 2kHz {100 * S[fr > 2000].sum() / S.sum():3.0f}%')


sw = {i: norm(read(f'{src}/sw/' + next(os.path.relpath(os.path.join(p, f), f'{src}/sw') for p, _, fs in os.walk(f'{src}/sw') if 'MACOSX' not in p for f in fs if f == f'swish-{i}.wav'))) for i in range(1, 14)}
bt = {}
for p, _, fs in os.walk(f'{src}/bt'):
    for f in fs:
        if 'MACOSX' not in p and f.endswith('.wav') and not f.startswith('._'): bt[f[:-4]] = norm(read(os.path.join(p, f)))
SW, BT, OWN = 'swish', 'battle', None


def steel(sec, base, fall):  # tiếng thép ngân, các bậc âm lệch nhau
    t = time(sec); return sum(np.sin(2 * np.pi * base * k * t + rng.uniform(0, 6)) * np.exp(-t / (fall / (1 + i * 0.5))) / (1 + i) for i, k in enumerate((1, 2.76, 5.4, 8.93))) * np.minimum(1, t / 0.001)
def hiss(sec, a, b, at, wide): return filt(noise(sec), sweep(sec, a, b), 1.6) * hump(sec, at, wide)
def thud(sec, a, b, fall, kick=0.5):  # thêm tầng 300-900 Hz: loa máy tính nhỏ không phát nổi dưới 200 Hz
    e = decay(sec, fall); f = sweep(sec, a, b, 0.35)
    return dirt(osc(f) * e, 1.6) + 0.55 * dirt(osc(f * 2.6) * e, 3) + kick * 1.6 * filt(noise(sec), sweep(sec, 1700, 380, 0.4), 0.7) * decay(sec, fall * 0.5)
def flesh(sec, fall): return filt(noise(sec), sweep(sec, 2600, 420, 0.5), 0.8) * decay(sec, fall)

# --- Đao: xoẹt khi vung, phập khi trúng ---
for i, (k, r) in enumerate([(3, 1.25), (4, 1.3), (6, 1.2), (8, 1.35)], 1):
    x = peak_at(filt(pitch(sw[k], r), 900, 0.7, 'high'), 0.06)
    save(f'dao-vung-{i}', mix((norm(x), 0.8, 0), (norm(hiss(0.2, 2600, 7800, 0.065, 0.035)), 0.75, 0), (steel(0.25, 1900 + 170 * i, 0.05), 0.05, 0.05)), 0.62, SW)
for i, (k, r) in enumerate([(7, 1.0), (9, 1.05)], 1):
    x = peak_at(filt(pitch(sw[k], r), 600, 0.7, 'high'), 0.07)
    save(f'dao-vung-manh-{i}', mix((norm(x), 0.9, 0), (norm(hiss(0.32, 1700, 6500, 0.08, 0.055)), 0.8, 0), (steel(0.45, 1500 + 130 * i, 0.1), 0.08, 0.06)), 0.75, SW)
for i in range(1, 5):
    rip = norm(filt(noise(0.16), sweep(0.16, 7000 - 500 * i, 1300, 0.6), 1.3) * decay(0.16, 0.035, 0.001))
    save(f'dao-trung-{i}', mix((rip, 0.95, 0), (norm(flesh(0.16, 0.04)), 0.6, 0.008), (norm(thud(0.16, 170, 75, 0.04)), 0.3, 0.004), (steel(0.18, 2300 + 210 * i, 0.03), 0.05, 0)), 0.8, OWN)
for i in (1, 2):
    rip = norm(filt(noise(0.3), sweep(0.3, 7600, 900, 0.55), 1.1) * decay(0.3, 0.075, 0.001))
    save(f'dao-trung-manh-{i}', room(mix((rip, 0.95, 0), (norm(flesh(0.25, 0.07)), 0.7, 0.012), (norm(thud(0.3, 150, 60, 0.07)), 0.42, 0.004), (steel(0.4, 1700 + 200 * i, 0.09), 0.09, 0)), 0.3, 0.12), 0.95, OWN)
# --- Quyền: gió ngắn, thịch trầm khi trúng ---
for i, (k, r) in enumerate([('swish_2', 0.85), ('swish_3', 0.95), ('swish_4', 0.8), ('swish_2', 0.7)], 1):
    x = peak_at(filt(pitch(bt[k], r), 1500, 0.7, 'low'), 0.05)[:n(0.2)]
    save(f'quyen-vung-{i}', x * decay(len(x) / R + 1e-6, 0.12, 0.004)[:len(x)], 0.5, BT)
for i, k in enumerate(('swish_3', 'swish_4'), 1):
    save(f'quyen-vung-manh-{i}', mix((peak_at(filt(pitch(bt[k], 0.7), 1300, 0.7, 'low'), 0.06), 1, 0), (norm(hiss(0.25, 350, 1500, 0.07, 0.05)), 0.5, 0)), 0.65, BT)
for i in range(1, 5):
    save(f'quyen-trung-{i}', mix((norm(thud(0.24, 165 - 9 * i, 48, 0.06)), 1, 0), (norm(filt(noise(0.07), 850 + 90 * i, 0.9) * decay(0.07, 0.014, 0.0008)), 1, 0), (norm(filt(noise(0.18), 330, 0.8, 'low') * decay(0.18, 0.05)), 0.4, 0.01)), 0.9, OWN)
for i in (1, 2):
    save(f'quyen-trung-manh-{i}', room(mix((norm(thud(0.45, 140 - 12 * i, 34, 0.13, 0.8)), 1, 0), (norm(filt(noise(0.1), 700, 0.8) * decay(0.1, 0.02, 0.0008)), 0.7, 0), (norm(filt(noise(0.3), 260, 0.8, 'low') * decay(0.3, 0.09)), 0.6, 0.015)), 0.35, 0.14, 1800), 1, OWN)

# --- Chiêu: tụ lực, tung ra, trúng ---
def gather(sec, a, b, q=1.4): t = time(sec); return norm(filt(noise(sec), sweep(sec, a, b), q) * (t / sec) ** 1.8)
def roar(sec):  # rồng gầm: nhiều dây thanh lệch nhau, rung khàn, qua hai khoang miệng
    t = time(sec); f = 62 + 70 * np.sin(np.pi * (t / sec) ** 0.55) ** 1.3; f = f * (1 + 0.05 * np.sin(2 * np.pi * 27 * t) + 0.02 * np.sin(2 * np.pi * 6.3 * t))
    v = sum(osc(f * k, 'saw') for k in (1, 1.008, 0.5, 1.51)) + 0.7 * noise(sec) * (0.5 + 0.5 * np.sin(2 * np.pi * 27 * t))
    v = dirt(norm(v) * (0.75 + 0.25 * np.sin(2 * np.pi * 27 * t)), 2.5); m = np.sin(np.pi * (t / sec) ** 0.6)
    return norm((filt(v, 300 + 520 * m, 2.2) + 0.7 * filt(v, 900 + 900 * m, 2.5) + 0.5 * filt(v, 160, 0.8, 'low')) * np.minimum(1, t / 0.05) * (1 - (t / sec) ** 3))
def boom(sec, fall): return norm(thud(sec, 120, 28, fall, 1.2) + 0.9 * filt(noise(sec), sweep(sec, 2400, 90, 0.45), 0.7, 'low') * decay(sec, fall * 0.8))
def ice(sec, count, spread):  # nhiều mảnh băng vỡ
    y = np.zeros(n(sec))
    for _ in range(count):
        at = min(sec - 0.13, rng.exponential(spread)); f = rng.uniform(2300, 8200); s = 0.12; t = time(s); i = n(at)
        y[i:i + n(s)] += (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.42 * t)) * np.exp(-t / rng.uniform(0.008, 0.04)) * rng.uniform(0.2, 1)
        y[i:i + n(0.01)] += noise(0.01) * rng.uniform(0.2, 1)
    return norm(filt(y, 1300, 0.7, 'high'))
def fire(sec, fall): t = time(sec); c = filt(noise(sec), sweep(sec, 1500, 380), 0.7) * (0.65 + 0.35 * filt(noise(sec), 14, 0.7, 'low') * 12); return norm(c * decay(sec, fall, 0.04) + 0.5 * filt(noise(sec), 170, 0.8, 'low') * decay(sec, fall, 0.05))
save('khang-long-tu', mix((gather(0.3, 180, 1300), 0.8, 0), (norm(osc(sweep(0.3, 52, 120)) * time(0.3)), 0.7, 0)), 0.75, OWN)
save('khang-long-ra', room(mix((boom(0.9, 0.2), 1, 0), (roar(1.35), 0.95, 0.03), (norm(hiss(0.5, 700, 2600, 0.12, 0.1)), 0.35, 0)), 1.0, 0.3, 2500), 1, OWN)
save('khang-long-trung', room(mix((boom(0.8, 0.22), 1, 0), (norm(filt(noise(0.6), 600, 0.7) * decay(0.6, 0.12)), 0.35, 0.04)), 0.6, 0.2, 1500), 1, OWN)
save('ly-suong-tu', mix((gather(0.32, 900, 4200), 0.6, 0), (ice(0.32, 10, 0.16), 0.35, 0)), 0.55, OWN)
save('ly-suong-ra', room(mix((norm(filt(noise(0.7), sweep(0.7, 6200, 1300), 1.1) * decay(0.7, 0.18, 0.02)), 0.7, 0), (ice(0.8, 46, 0.17), 0.85, 0.02), (norm(thud(0.3, 130, 60, 0.07)), 0.4, 0)), 0.9, 0.3, 7000), 0.85, OWN)
save('ly-suong-trung', room(mix((ice(0.5, 34, 0.06), 1, 0), (norm(thud(0.2, 190, 80, 0.045)), 0.55, 0)), 0.6, 0.25, 7000), 0.85, OWN)
save('cam-long-tu', gather(0.26, 300, 900, 2), 0.55, OWN)
save('cam-long-ra', room(mix((gather(0.42, 240, 2400, 2.2), 0.9, 0), (norm(roar(0.6)), 0.35, 0), (norm(osc(sweep(0.42, 70, 190)) * time(0.42)), 0.5, 0)), 0.5, 0.2, 2500), 0.85, OWN)
save('cam-long-trung', room(mix((norm(thud(0.3, 150, 45, 0.08)), 1, 0), (norm(filt(noise(0.2), 480, 0.9) * decay(0.2, 0.05)), 0.5, 0.01)), 0.4, 0.15, 1800), 0.85, OWN)
save('thai-to-tu', gather(0.15, 260, 1000), 0.45, OWN)
for i in (1, 2, 3):
    save(f'thai-to-ra-{i}', norm(filt(noise(0.16), sweep(0.16, 420 + 60 * i, 1500), 1.1) * hump(0.16, 0.03, 0.028)), 0.55, OWN)
    save(f'thai-to-trung-{i}', mix((norm(thud(0.2, 175 + 14 * i, 55, 0.045)), 1, 0), (norm(filt(noise(0.05), 950, 0.9) * decay(0.05, 0.01, 0.0008)), 0.6, 0)), 0.85, OWN)
save('ngu-ho-tu', mix((gather(0.24, 700, 3200), 0.6, 0), (steel(0.3, 1500, 0.08), 0.12, 0.05)), 0.5, OWN)
x1, x2 = (norm(peak_at(pitch(sw[k], 1.05), 0.04)) for k in (7, 9))
save('ngu-ho-ra', room(mix((x1, 0.8, 0), (norm(hiss(0.3, 1500, 7000, 0.05, 0.05)), 0.7, 0), (x2, 0.8, 0.07), (norm(hiss(0.3, 1900, 7600, 0.05, 0.05)), 0.7, 0.07), (fire(0.75, 0.2), 0.75, 0.03), (roar(0.55), 0.35, 0.02)), 0.6, 0.18, 3500), 0.95, SW)
save('ngu-ho-trung', room(mix((norm(filt(noise(0.3), sweep(0.3, 7000, 900, 0.55), 1.1) * decay(0.3, 0.07, 0.001)), 0.9, 0), (norm(thud(0.3, 150, 48, 0.08)), 0.8, 0), (fire(0.5, 0.13), 0.55, 0.03)), 0.4, 0.15), 0.95, OWN)

# --- Lướt, né, phản kích, bị đánh, đòn của địch ---
save('dash', filt(peak_at(pitch(sw[9], 0.9), 0.05), 2600, 0.7, 'low'), 0.45, SW)
save('dodge', room(mix((norm(hiss(0.3, 900, 5200, 0.1, 0.06)), 0.6, 0), (steel(0.5, 1320, 0.16), 0.25, 0.04)), 0.5, 0.25, 6000), 0.6, OWN)
save('counter', room(mix((norm(filt(noise(0.35), sweep(0.35, 8000, 900, 0.55), 1) * decay(0.35, 0.08, 0.001)), 0.8, 0), (norm(thud(0.5, 140, 36, 0.13)), 1, 0), (steel(0.9, 880, 0.3), 0.3, 0)), 0.7, 0.25, 5000), 1, OWN)
for i in (1, 2): save(f'hurt-{i}', mix((norm(thud(0.25, 210 - 25 * i, 60, 0.06)), 1, 0), (norm(flesh(0.15, 0.04)), 0.6, 0)), 0.85, OWN)
save('arrow', bt['Bow'], 0.6, BT)
for i, k in enumerate((5, 10), 1): save(f'chop-dao-{i}', mix((norm(peak_at(pitch(sw[k], 0.95), 0.05)), 0.8, 0), (norm(hiss(0.2, 1800, 5200, 0.05, 0.04)), 0.4, 0)), 0.5, SW)
for i, k in enumerate((11, 12), 1): save(f'chop-kiem-{i}', mix((norm(peak_at(pitch(sw[k], 1.5), 0.04)), 0.7, 0), (norm(hiss(0.15, 4200, 8800, 0.04, 0.02)), 0.5, 0), (steel(0.25, 2600, 0.05), 0.07, 0.02)), 0.45, SW)
for i, k in enumerate(('swish_3', 'swish_4'), 1): save(f'chop-gay-{i}', filt(peak_at(pitch(bt[k], 0.65), 0.07), 1100, 0.7, 'low'), 0.55, BT)
save('slam', room(boom(0.4, 0.09), 0.35, 0.12, 1500), 0.85, OWN)
save('quake', room(boom(0.8, 0.2), 0.6, 0.2, 1200), 0.95, OWN)
save('blade', room(mix((fire(0.9, 0.28), 0.9, 0), (norm(hiss(0.5, 1200, 5200, 0.12, 0.09)), 0.6, 0)), 0.5, 0.15, 3000), 0.75, OWN)

# --- Tiếng báo: dây đàn tranh gảy, mõ, cồng ---
def string(f, sec, bright=0.5):  # dây gảy Karplus-Strong
    p = int(R / f); buf = rng.uniform(-1, 1, p); buf = bright * buf + (1 - bright) * np.convolve(buf, np.ones(5) / 5, 'same'); y = np.empty(n(sec))
    for i in range(0, len(y), p): k = min(p, len(y) - i); y[i:i + k] = buf[:k]; buf = 0.996 * (0.5 * buf + 0.5 * np.roll(buf, 1))
    return norm(y) * np.minimum(1, (len(y) - np.arange(len(y))) / n(0.05))
def notes(list_, gap, sec): return room(mix(*[(string(f, sec), 0.8, i * gap) for i, f in enumerate(list_)]), 0.6, 0.18, 4000)
def wood(f): return norm(osc(sweep(0.12, f * 1.15, f)) * decay(0.12, 0.022, 0.0008) + 0.3 * osc(sweep(0.12, f * 2.7, f * 2.6)) * decay(0.12, 0.01, 0.0008))
save('dot', notes([587, 880], 0.06, 0.5), 0.4, OWN)
save('talk', notes([294, 440], 0.14, 0.8), 0.45, OWN)
save('win', notes([294, 392, 440, 587, 784], 0.09, 1.1), 0.6, OWN)
save('lose', notes([294, 262, 220, 147], 0.26, 1.4), 0.6, OWN)
save('tell', mix((wood(620), 0.9, 0), (wood(820), 0.9, 0.09)), 0.6, OWN)
save('empty', mix((wood(260), 0.8, 0), (wood(210), 0.8, 0.1)), 0.45, OWN)
t = time(3)
save('gong', room(norm(sum(np.sin(2 * np.pi * f * t * (1 - 0.012 * np.exp(-t * 3))) * np.exp(-t / d) * g for f, g, d in ((92, 1, 1.1), (151, 0.7, 0.9), (217, 0.6, 0.7), (331, 0.45, 0.5), (478, 0.35, 0.35), (742, 0.25, 0.22), (1130, 0.15, 0.12))) * np.minimum(1, t / 0.006)), 1.2, 0.2, 2500), 0.8, OWN)

# --- Nhạc ---
for name, f, key, cut in (('nhac-em', 'cn/Lotus Pond - Loop.wav', 'cn', []), ('nhac-danh', 'cn/Dragon Dance - Loop.wav', 'cn', []), ('nhac-trum', 'goc/imperial.mp3', 'im', [])):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{src}/{f}', *cut, '-map', '0:a', '-map_metadata', '-1', '-af', 'loudnorm=I=-18:TP=-2:LRA=11', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '3', os.path.join(out, name + '.ogg')], check=True)
    made[name] = key

# --- Khai báo ---
path = os.path.join(root, 'assets', 'art.json')
data = json.load(open(path, encoding='utf-8'))
data['audio'] = {k: {'src': f'assets/audio/{k}.ogg', 'ready': True} for k in made if not k.startswith('nhac-')}
open(path, 'w', encoding='utf-8', newline='\n').write(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
path = os.path.join(root, 'assets', 'provenance.yaml')
blocks = open(path, encoding='utf-8').read().split('\n- path: ')
blocks = [b for b in blocks if not b.startswith('assets/audio/')]
for k, s in made.items():
    if s: a, lic, url = SRC[s]; body = f'  origin: licensed\n  source: {{product: "{a}", url: "{url}"}}\n  licence: {{id: "{lic}"}}\n  tool: "cut and mixed by tools/lam-tieng.py"'
    else: body = '  origin: original\n  tool: "synthesised by tools/lam-tieng.py (numpy), no samples"'
    blocks.append(f'assets/audio/{k}.ogg\n{body}\n  date: 2026-12-27\n  ships: false')
text = '\n- path: '.join(b.rstrip('\n') for b in blocks) + '\n'
open(path, 'w', encoding='utf-8', newline='\n').write(text)
