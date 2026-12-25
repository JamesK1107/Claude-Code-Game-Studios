import { fileURLToPath } from 'node:url';
import { build } from './art.mjs';
/** While the dev server runs, dropping or changing an image in assets/art rebuilds it and refreshes the game. */
export function artPlugin() {
  return {
    name: 'long-mach-ky-art',
    configureServer(server) {
      if (process.env.VITEST) return;
      const dir = fileURLToPath(new URL('../assets/art', import.meta.url)); let timer;
      server.watcher.add(dir);
      const on = (f) => { if (!f.startsWith(dir) || f.includes('_source')) return; clearTimeout(timer); timer = setTimeout(async () => { try { const r = await build(); for (const x of r.report) if (x.lv === 'error') console.log(`LỖI ${x.key}: ${x.t}`); server.ws.send({ type: 'full-reload' }); } catch (e) { console.error(e); } }, 400); };
      for (const ev of ['add', 'change', 'unlink']) server.watcher.on(ev, on);
    },
  };
}
