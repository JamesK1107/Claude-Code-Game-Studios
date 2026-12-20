# PROTOTYPE - NOT FOR PRODUCTION
# Builds song-map.js for Trống Trận from an MP3: the beat of every bar, and a chart where each
# note is one drum hit the player makes on one enemy. Hit every note and every enemy falls, and
# the player's drums line up with the song's own.
#
# Needs ffmpeg on PATH and Python with numpy.
#   python -I tools/make_map.py assets/song.mp3 song-map.js tools/plan.json
# plan.json names the song's sections (start time in seconds, name, which notes, how dense).
import json
import subprocess
import sys

import numpy as np

SR, N, HOP = 22050, 1024, 128


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def bands(x):
    nfr = 1 + (len(x) - N) // HOP
    idx = np.arange(N)[None, :] + HOP * np.arange(nfr)[:, None]
    S = np.log1p(100 * np.abs(np.fft.rfft(x[idx] * np.hanning(N).astype(np.float32), axis=1)))
    f = np.fft.rfftfreq(N, 1 / SR)
    fps = SR / HOP

    def flux(lo, hi):
        m = (f >= lo) & (f < hi)
        e = np.maximum(0, np.diff(S[:, m], axis=0, prepend=S[:1, m])).sum(1)
        k = int(fps)
        e = np.maximum(0, e - np.convolve(e, np.ones(k) / k, mode="same"))
        return e / (np.percentile(e, 99) + 1e-9)

    return fps, flux(30, 150), flux(150, 2500), flux(5000, 11000)


def tempo(env, fps):
    e = env - env.mean()
    ac = np.correlate(e, e, mode="full")[len(e) - 1:]
    lags = range(int(fps * 60 / 180), int(fps * 60 / 70))
    best = max(lags, key=lambda g: ac[g] + 0.5 * ac[2 * g])
    a, b, c = ac[best - 1], ac[best], ac[best + 1]
    d = 0.5 * (a - c) / (a - 2 * b + c) if a - 2 * b + c else 0
    return (best + d) / fps


def peak(e, fps, t, w):
    a, b = max(int((t - w) * fps), 0), min(int((t + w) * fps) + 1, len(e))
    if b <= a:
        return 0.0, t
    i = a + int(np.argmax(e[a:b]))
    return float(e[i]), i / fps


def track(env, fps, dur, anchor, spb0):
    """Phase-locked beat tracker run out from an anchor beat both ways."""
    def run(sign):
        out, t, p = [], anchor, spb0
        while 0 < t < dur:
            s, tp = peak(env, fps, t, 0.04)
            if s > 0.35:
                err = tp - t
                t += 0.35 * err
                p = min(max(p + sign * 0.04 * err, spb0 * 0.92), spb0 * 1.08)
            out.append(t)
            t += sign * p
        return out
    return sorted(set(run(-1)[1:] + run(1)))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    mp3, out, plan_path = sys.argv[1], sys.argv[2], sys.argv[3]
    plan = json.load(open(plan_path, encoding="utf-8"))
    x = load(mp3)
    dur = len(x) / SR
    fps, low, mid, high = bands(x)
    env = low + mid + 0.5 * high
    spb0 = plan.get("spb") or tempo(env, fps)
    anchor = plan.get("anchor")
    if anchor is None:  # the strongest hit in the middle third
        a, b = int(len(env) / 3), int(2 * len(env) / 3)
        anchor = (a + int(np.argmax(env[a:b]))) / fps
    beats = track(env, fps, dur, anchor, spb0)
    # The bar's first beat: where the kick is strongest on average.
    kick = np.array([peak(low, fps, t, 0.035)[0] for t in beats])
    snare = np.array([peak(mid, fps, t, 0.035)[0] for t in beats])
    bar0 = plan.get("bar_offset")
    if bar0 is None:
        bar0 = int(np.argmax([kick[k::4].mean() for k in range(4)]))

    secs = plan["sections"]
    starts = [s["t"] for s in secs] + [dur + 1]
    beat_of = lambda t: int(np.argmin(np.abs(np.array(beats) - t)))
    notes = []  # (beat index, action)
    for si, s in enumerate(secs):
        b0, b1 = beat_of(starts[si]), beat_of(starts[si + 1])
        gap = s.get("gap", 0)
        if not gap:
            continue
        for i in range(b0, b1):
            pos = (i - bar0) % 4
            if gap == 2 and pos % 2:
                continue
            if gap == 4 and pos:
                continue
            if i >= len(beats) - 1:
                continue
            strong = max(kick[i], snare[i])
            if strong < s.get("min", 0.3):
                continue
            act = "J"
            if "K" in s["acts"] and snare[i] > kick[i] + s.get("k_bias", 0.1):
                act = "K"
            if "L" in s["acts"] and pos == 0 and ((i - bar0) // 4) % s.get("l_every_bars", 2) == 0 and i > b0 + 3:
                act = "L"
            if act not in s["acts"]:
                act = "J"
            notes.append({"b": i, "a": act, "s": si})
    # The last section ends on one big crash.
    if plan.get("final_crash"):
        fb = beat_of(plan["final_crash"])
        notes = [n for n in notes if n["b"] < fb] + [{"b": fb, "a": "L", "s": max(i for i, s in enumerate(secs) if s.get("boss"))}]

    # Enemies: notes of one kind share an enemy, a few at a time, taking turns.
    enemies, open_e = [], {}
    for n in notes:
        s = secs[n["s"]]
        if s.get("boss") and n["a"] in ("J", "L"):
            key = ("boss", n["s"])
            kind, cap = "boss", 999
        elif n["a"] == "K":
            key, kind, cap = None, "spider", s.get("spider_notes", 2)
        elif n["a"] == "L":
            key, kind, cap = None, "boss", 1
        else:
            kind = s.get("j_kind", "bat")
            key, cap = None, s.get(kind + "_notes", 2 if kind == "bat" else 3)
        if key is None:
            # take turns: up to `crowd` open enemies of this kind, each fills in order
            crowd = s.get("crowd", 2)
            lst = open_e.setdefault((kind, n["s"]), [])
            lst[:] = [e for e in lst if len(e["notes"]) < cap]
            if len(lst) < crowd and (not lst or len(lst[-1]["notes"]) >= 1):
                e = {"kind": kind, "notes": []}
                enemies.append(e)
                lst.append(e)
            e = min(lst, key=lambda e: (len(e["notes"]) and e["notes"][-1]["b"]) or -1)
        else:
            e = open_e.get(key)
            if e is None:
                e = {"kind": kind, "notes": []}
                enemies.append(e)
                open_e[key] = e
        e["notes"].append(n)

    lead = plan.get("spawn_lead_beats", 4)
    out_enemies = []
    for i, e in enumerate(enemies):
        first = e["notes"][0]["b"]
        out_enemies.append({
            "id": i + 1, "kind": e["kind"], "section": e["notes"][0]["s"],
            "spawn": round(beats[max(0, first - lead - (4 if e["kind"] == "boss" else 0))], 3),
            "notes": [[round(beats[n["b"]], 3), n["a"]] for n in e["notes"]],
        })
    data = {
        "title": plan.get("title", ""), "audio": plan.get("audio", "assets/song.mp3"),
        "duration": round(dur, 3), "bar_offset": bar0, "beats": [round(b, 4) for b in beats],
        "sections": [{"t": round(beats[beat_of(s["t"])], 3) if s["t"] > 0 else 0, "name": s["name"],
                      "heal": s.get("heal", 0)} for s in secs],
        "enemies": out_enemies,
    }
    with open(out, "w", encoding="utf-8") as f:
        f.write("// PROTOTYPE - NOT FOR PRODUCTION\n// Made by tools/make_map.py from the song and tools/plan.json: edit the plan, then run it again.\n")
        f.write("window.SONGMAP = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    ib = np.diff(beats)
    counts = {a: sum(1 for n in notes if n["a"] == a) for a in "JKL"}
    print(f"duration {dur:.1f}s  bpm {60 / np.median(ib):.2f}  beats {len(beats)}  bar_offset {bar0}")
    print(f"notes {len(notes)} {counts}  enemies {len(out_enemies)}")
    for si, s in enumerate(secs):
        ns = [n for n in notes if n["s"] == si]
        es = [e for e in out_enemies if e["section"] == si]
        print(f"  {s['t']:6.1f}s {s['name']:<14} notes {len(ns):3d}  enemies {len(es):2d}  "
              + " ".join(f"{k}:{sum(1 for e in es if e['kind'] == k)}" for k in ("bat", "beetle", "spider", "boss")))


if __name__ == "__main__":
    main()
