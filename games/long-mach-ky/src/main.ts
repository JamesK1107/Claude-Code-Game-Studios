import '@fontsource/be-vietnam-pro/latin-400.css'; import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-700.css'; import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-900.css'; import '@fontsource/be-vietnam-pro/vietnamese-900.css';
import './style.css';
import { art } from './presentation/art';
import { audio } from './presentation/audio';
import { stage } from './presentation/stage';
import { loadSettings } from './platform/storage';
import { app, applySettings } from './ui/app';
import { applySkin } from './ui/skin';
import { showTitle } from './ui/title';

const fail = (t: string): void => { const e = document.getElementById('fatal')!; e.hidden = false; e.querySelector('p')!.textContent = t; };
async function boot(): Promise<void> {
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('art')) { await Promise.all([art.init(), document.fonts.ready]); document.getElementById('loading')?.remove(); (await import('./ui/artview')).showArt(); return; }
  const story = import.meta.env.DEV && new URLSearchParams(location.search).has('story');
  loadSettings(); applySettings(); const cv = document.getElementById('game') as HTMLCanvasElement;
  try { stage.init(cv); } catch { fail('Thiết bị hoặc trình duyệt này không bật được WebGL 2.'); return; }
  cv.addEventListener('webglcontextlost', () => fail('Card đồ họa vừa bị ngắt. Tiến trình đã được lưu, hãy tải lại trang.')); cv.addEventListener('webglcontextrestored', () => location.reload());
  for (const e of ['pointerup', 'keydown']) window.addEventListener(e, () => audio.unlock());
  await Promise.all([art.init(), document.fonts.ready]); document.getElementById('loading')?.remove(); applySkin(); if (story) { (await import('./ui/storyview')).showScenes(); return; } showTitle();
  if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) void navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}
Object.assign(window, { __lmk: { app, art, stage } });
void boot();
