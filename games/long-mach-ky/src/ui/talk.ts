import * as THREE from 'three';
import type { Talk } from '../core/config';
import type { FightCtx } from '../core/game';
import { heroDef, HEROES } from '../core/content';
import { speaker, talksOf } from '../core/story';
import { stage } from '../presentation/stage';
import type { BattleScene } from '../scenes/battleScene';
import { app } from './app';
import { h } from './dom';
import { storyText } from './story';

const HOLD = 2;
/** Small bubbles next to whoever speaks in a fight. They come one after another and never hold the fight up. */
export class BattleTalk {
  private list: Talk[]; private queue: Talk[] = []; private busy = false; private said = new Set<string>(); private el: HTMLElement | null = null; private uid: number | null = null; private side = 'enemy';
  /** `find` gives the unit a speaker is, if they stand in this fight. */
  constructor(f: FightCtx, private field: HTMLElement, private scene: BattleScene, private find: (who: string) => { uid: number; side: string } | undefined) { this.list = talksOf(f); }
  /** Says the lines of a moment, once per fight. Heroes who are not in the team stay silent. */
  cue(on: Talk['on'], by?: string): void {
    const l = this.list.filter((t) => t.on === on && (!t.by || t.by === by)), k = `${on}:${by ?? ''}`; if (!l.length || this.said.has(k)) return; this.said.add(k);
    this.queue.push(...l.filter((t) => this.find(t.who) || !HEROES.some((x) => x.id === t.who))); if (!this.busy) void this.run();
  }
  private async run(): Promise<void> {
    this.busy = true;
    for (let t = this.queue.shift(); t; t = this.queue.shift()) {
      const u = this.find(t.who); this.uid = u?.uid ?? null; this.side = u?.side ?? 'enemy'; const name = HEROES.some((x) => x.id === t.who) ? heroDef(t.who).name : speaker(t, app.s);
      this.el = h('div', { class: `talk ${this.side}` }, h('b', {}, name), h('span', {}, storyText(t.text))); this.field.append(this.el); this.place(); await stage.wait(HOLD); this.el.remove(); this.el = null;
    }
    this.busy = false;
  }
  /** Keeps the bubble beside its speaker, inside the screen. Called every frame. */
  place(): void {
    if (!this.el) return; const W = this.field.clientWidth, H = this.field.clientHeight, v = this.uid === null ? undefined : this.scene.units.get(this.uid), p = v ? this.scene.project(v.group.position.clone().add(new THREE.Vector3(0, v.height * 0.9, 0)), W, H) : { x: W * 0.75, y: H * 0.3 }, w = this.el.offsetWidth, hh = this.el.offsetHeight, ally = this.side === 'ally';
    this.el.style.transform = `translate(${Math.max(8, Math.min(W - w - 8, ally ? p.x + 26 : p.x - w - 26)).toFixed(1)}px,${Math.max(H * 0.14, p.y - hh * 0.5).toFixed(1)}px)`;
  }
}
