// PROTOTYPE - NOT FOR PRODUCTION
// Tiếng tạm, tổng hợp bằng WebAudio. Có file khai báo trong art.json thì dùng file, theo cùng tên.
export function createAudio(cfg) {
  let ctx;
  let out;
  let noise;

  function burst({ type = 'bandpass', from, to, q = 1, time, gain, delay = 0 }) {
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + time);
    envelope(src.connect(f), t, time, gain);
    src.start(t, Math.random());
    src.stop(t + time);
  }
  function tone({ type = 'sine', from, to, time, gain, delay = 0 }) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    envelope(o, t, time, gain);
    o.start(t);
    o.stop(t + time);
  }
  function envelope(node, t, time, gain) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + time);
    node.connect(g).connect(out);
  }

  const sounds = {
    swing: () => burst({ from: 900, to: 3200, q: 1.4, time: 0.12, gain: 0.22 }),
    hit: () => { burst({ type: 'lowpass', from: 4200, to: 300, time: 0.11, gain: 0.75 }); tone({ from: 190, to: 55, time: 0.13, gain: 0.8 }); },
    heavy: () => { burst({ type: 'lowpass', from: 5200, to: 180, time: 0.2, gain: 0.95 }); tone({ from: 150, to: 36, time: 0.26, gain: 1 }); },
    counter: () => { sounds.heavy(); for (const f of [1180, 1770, 2610]) tone({ type: 'triangle', from: f, to: f * 0.985, time: 0.55, gain: 0.16 }); },
    dodge: () => { tone({ type: 'triangle', from: 880, to: 1760, time: 0.2, gain: 0.3 }); tone({ type: 'triangle', from: 1320, to: 2640, time: 0.28, gain: 0.2, delay: 0.05 }); },
    dash: () => burst({ from: 2200, to: 380, q: 0.8, time: 0.19, gain: 0.3 }),
    arrow: () => { tone({ type: 'sawtooth', from: 330, to: 110, time: 0.1, gain: 0.16 }); burst({ from: 3600, to: 1500, q: 2, time: 0.16, gain: 0.2 }); },
    chop: () => burst({ from: 600, to: 1900, q: 1.1, time: 0.13, gain: 0.18 }),
    hurt: () => { tone({ type: 'square', from: 130, to: 48, time: 0.2, gain: 0.35 }); burst({ type: 'lowpass', from: 1500, to: 200, time: 0.17, gain: 0.7 }); },
    palmStart: () => { burst({ from: 200, to: 1500, q: 2.5, time: 0.27, gain: 0.45 }); tone({ type: 'sawtooth', from: 60, to: 190, time: 0.26, gain: 0.2 }); },
    palm: () => {
      burst({ type: 'lowpass', from: 6000, to: 110, time: 0.75, gain: 1.1 });
      tone({ from: 125, to: 27, time: 0.75, gain: 1.2 });
      tone({ type: 'sawtooth', from: 340, to: 85, time: 0.65, gain: 0.26 }); // tiếng rồng gầm
      tone({ type: 'sawtooth', from: 353, to: 91, time: 0.65, gain: 0.26 });
    },
    slam: () => { burst({ type: 'lowpass', from: 1900, to: 90, time: 0.24, gain: 0.8 }); tone({ from: 95, to: 32, time: 0.24, gain: 0.8 }); },
    empty: () => { tone({ type: 'square', from: 220, to: 196, time: 0.09, gain: 0.16 }); tone({ type: 'square', from: 165, to: 147, time: 0.13, gain: 0.16, delay: 0.1 }); },
    dot: () => { for (const [i, f] of [660, 990].entries()) tone({ type: 'triangle', from: f, to: f, time: 0.3, gain: 0.26, delay: i * 0.07 }); },
    talk: () => { for (const [i, f] of [294, 392].entries()) tone({ type: 'triangle', from: f, to: f, time: 0.6, gain: 0.26, delay: i * 0.15 }); },
    tell: () => { tone({ type: 'triangle', from: 520, to: 780, time: 0.16, gain: 0.3 }); tone({ type: 'triangle', from: 526, to: 790, time: 0.16, gain: 0.2 }); },
    blade: () => { for (const f of [940, 1410]) tone({ type: 'triangle', from: f, to: f * 1.25, time: 0.6, gain: 0.16 }); burst({ from: 1400, to: 3600, q: 3, time: 0.5, gain: 0.25 }); },
    quake: () => { burst({ type: 'lowpass', from: 2600, to: 90, time: 0.32, gain: 0.9 }); tone({ from: 110, to: 30, time: 0.34, gain: 0.95 }); },
    gong: () => { for (const [f, g] of [[98, 0.7], [147, 0.4], [233, 0.25], [311, 0.14]]) tone({ from: f, to: f * 0.985, time: 1.8, gain: g }); burst({ type: 'lowpass', from: 3200, to: 200, time: 0.5, gain: 0.4 }); },
    lose: () => { for (const [i, f] of [220, 165, 110].entries()) tone({ from: f, to: f * 0.97, time: 0.9, gain: 0.4, delay: i * 0.22 }); },
    win: () => { for (const [i, f] of [392, 523, 659].entries()) tone({ type: 'triangle', from: f, to: f, time: 0.7, gain: 0.35, delay: i * 0.13 }); },
  };

  // Mở bộ tiếng ngay lúc tải để vào trận không bị giật.
  ctx = new AudioContext();
  out = ctx.createGain();
  out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  const files = {}; // tên -> danh sách biến thể: 'x-1', 'x-2' gộp thành 'x'
  const recent = {};
  const OLD = { 'dao-vung': 'swing', 'dao-vung-manh': 'swing', 'quyen-vung': 'swing', 'dao-trung': 'hit', 'quyen-trung': 'hit', 'dao-trung-manh': 'heavy', 'quyen-trung-manh': 'heavy', 'chop-dao': 'chop', 'chop-kiem': 'chop', 'chop-gay': 'chop' }; // thiếu file thì kêu tiếng tạm
  const songs = {};
  let song = null;
  let muted = false;
  let hush = 0; // nhạc nhỏ lại nhường chiêu lớn, còn mấy giây
  try { muted = localStorage.getItem('ghvd.mute') === '1'; } catch { /* trình duyệt chặn lưu */ }
  return {
    /** paths: { tên tiếng: đường dẫn }. File hỏng thì giữ tiếng tạm. */
    async load(paths) {
      await Promise.all(Object.entries(paths).map(async ([name, path]) => {
        for (let i = 0; i < 3; i++) {
          try {
            const reply = await fetch(path);
            if (!reply.ok) continue;
            const sound = await ctx.decodeAudioData(await reply.arrayBuffer());
            (files[name.replace(/-\d+$/, '')] ??= []).push(sound);
            break;
          } catch { /* thử lại, hỏng hẳn thì giữ tiếng tạm */ }
        }
      }));
    },
    /** paths: { tên bài: đường dẫn }, phát lặp. */
    songs(paths) { for (const [name, path] of Object.entries(paths)) { songs[name]?.pause(); const a = new Audio(path); a.loop = true; a.volume = 0; a.preload = 'auto'; songs[name] = a; } },
    /** Có bài riêng tên này không. */
    has: (name) => !!songs[name],
    /** Bài nào đang tới lượt; đổi bài thì nhạc cũ nhỏ dần, nhạc mới to dần. Gọi mỗi khung hình. */
    music(name, dt) {
      song = name;
      hush = Math.max(0, hush - dt);
      const full = muted ? 0 : cfg.audio.music.value * (hush > 0 ? cfg.audio.duck.value : 1);
      for (const [n, a] of Object.entries(songs)) {
        const step = (dt * cfg.audio.music.value) / (hush > 0 ? cfg.audio.duckTime.value : cfg.audio.crossfade.value);
        const to = n === song ? full : 0;
        a.volume = Math.min(1, Math.max(0, a.volume + Math.max(-step, Math.min(step, to - a.volume))));
        if (a.volume > 0 || (to > 0 && ctx.state === 'running')) { if (a.paused) a.play().catch(() => {}); } else if (!a.paused) a.pause();
      }
    },
    get muted() { return muted; },
    mute() { muted = !muted; try { localStorage.setItem('ghvd.mute', muted ? '1' : '0'); } catch { /* như trên */ } return muted; },
    /** Trình duyệt chỉ cho phát tiếng sau khi người chơi bấm. */
    unlock() { if (ctx.state === 'suspended') ctx.resume(); },
    /** `delay` giây; `pan` từ -1 (trái) tới 1 (phải); `gain` nhân độ to. Mỗi lần lấy một biến thể khác lần trước và lệch cao độ một chút. */
    play(name, { delay = 0, pan = 0, gain = 1 } = {}) {
      if (ctx.state !== 'running' || cfg.audio.volume.value <= 0 || muted) return;
      out.gain.value = cfg.audio.volume.value;
      const list = files[name];
      if (!list) { (sounds[name] ?? sounds[OLD[name]] ?? sounds[name.endsWith('-tu') ? 'palmStart' : name.endsWith('-ra') ? 'slam' : 'none'])?.(); return; }
      let k = Math.floor(Math.random() * list.length);
      if (list.length > 1 && k === recent[name]) k = (k + 1) % list.length;
      recent[name] = k;
      const src = ctx.createBufferSource();
      src.buffer = list[k];
      src.playbackRate.value = 1 + (Math.random() * 2 - 1) * cfg.audio.vary.value;
      const g = ctx.createGain();
      g.gain.value = gain;
      const side = ctx.createStereoPanner();
      side.pan.value = Math.max(-1, Math.min(1, pan)) * cfg.audio.wide.value;
      src.connect(g).connect(side).connect(out);
      src.start(ctx.currentTime + delay);
    },
    /** Nhạc nhỏ lại trong `seconds` giây. */
    duck(seconds) { hush = Math.max(hush, seconds); },
  };
}
