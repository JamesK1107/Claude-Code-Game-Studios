import { art } from '../presentation/art';
/** Swaps the plain CSS panels and buttons for delivered nine-slice art. Margins come from the manifest, or a quarter of the image without one. */
export function applySkin(): void {
  const rules: string[] = [], put = (key: string, sel: string, width: string): void => { const e = art.index[key]; if (!e) return; const [l, t, r, b] = e.nine ?? [e.w / 4, e.h / 4, e.w / 4, e.h / 4]; rules.push(`${sel}{background:none;box-shadow:none;border:${width} solid transparent;border-image:url("${art.base}${e.u}") ${t} ${r} ${b} ${l} fill / ${width} stretch}`); };
  put('ui/panel_main', '.panel,.box:not(.on),.card:not(.on)', '.8rem'); put('ui/panel_dark', '.cash,.me,.btitle,.fire', '.5rem'); put('ui/button_primary', '.btn:not(.ghost):not(.off):not(.on):not(.danger)', '.6rem'); put('ui/button_secondary', '.btn.ghost:not(.on)', '.6rem');
  if (rules.length) { const s = document.createElement('style'); s.id = 'skin'; s.textContent = rules.join('\n'); document.head.append(s); }
}
