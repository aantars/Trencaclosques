// Animación en bucle que explica un objeto: un mini-nivel de verdad que juega una mano dibujada
import { Game } from './game.js'; import { V, withView, raster } from './stage.js'; import { K, X } from './logic.js'; import { INTRO } from './worlds.js'; import { wrap, p, ln } from './toons.js';
const ground = (H, t, c = []) => Array.from({ length: H }, (_, y) => t.map((g, x) => c.some(q => q[0] === x && q[1] === y) ? c.find(q => q[0] === x && q[1] === y)[2] || 'c' : g !== null && y >= g ? '#' : '.').join('')), _ = null;
const mk = (H, t, start, goal, objects, extra = {}, c) => ({ map: ground(H, t, c), start, goal, objects, par: 1, ...extra }), crate = (x, y, z) => ({ type: 'box', skin: 'crate', at: [x, y], zone: [z] });
// pasos: ['drag', objeto, posición, mitad] · ['tap', objeto] · ['go', x, y] · ['goo', objeto] · ['end'] camina a la puerta
export const DEMO = {
  plat: () => [mk(5, [4, 4, _, 2, 2, 2, 2], [0, 3], [6, 1], [{ type: 'slide', skin: 'plat', w: 1, path: [[2, 2], [2, 4]], init: 2 }]), [['go', 2, 3], ['drag', 0, 0], ['end']]],
  crate: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [0, 3], [6, 1], [crate(1, 3, [0, 0, 3])]), [['drag', 0, K(3, 3)], ['end']]],
  shroom: () => [mk(6, [5, 5, 5, 5, 2, 2, 2], [0, 4], [6, 1], [{ type: 'box', skin: 'shroom', bounce: true, at: [1, 4], zone: [[0, 0, 3]] }]), [['drag', 0, K(3, 4)], ['end']]],
  bar: () => [mk(5, [3, 3, _, _, _, 3, 3], [0, 2], [6, 2], [{ type: 'rot', skin: 'bar', arm: 1, at: [3, 3], init: 1 }]), [['tap', 0], ['end']]],
  slideh: () => [mk(5, [3, 3, _, _, _, _, 3, 3], [0, 2], [7, 2], [{ type: 'slide', skin: 'plat', kind: 'slideh', w: 1, path: [[2, 3], [5, 3]], init: 3 }]), [['drag', 0, 0], ['go', 2, 2], ['drag', 0, 3], ['end']]],
  gate: () => [mk(5, [4, 4, 4, 4, 4, 4, 4, 4], [0, 3], [7, 3], [crate(1, 3, [0, 0, 4])], { plates: [[3, 3]], gates: [[5, 1, 3]] }), [['drag', 0, K(3, 3)], ['wait', .5], ['end']]],
  crumble: () => [mk(5, [3, 3, _, _, _, 3, 3], [0, 2], [6, 2], [], {}, [[2, 3], [3, 3], [4, 3]]), [['end']]],
  pipe: () => [mk(5, [3, 3, 3, _, _, _, 3, 3, 3], [0, 2], [8, 2], [{ type: 'box', skin: 'pipe', at: [1, 2], zone: [[0, 0, 2]], pair: 1 }, { type: 'box', skin: 'pipe', at: [2, 2], zone: [[0, 0, 2], [6, 0, 8]], pair: 0 }]), [['drag', 1, K(6, 2)], ['end']]],
  twin: () => [mk(6, [5, 5, _, _, 2, 2, _, _], [0, 4], [5, 1], [{ type: 'twin', skin: 'twin', w: 2, ax: 2, bx: 6, top: 2, n: 4, init: 3 }]), [['go', 3, 4], ['drag', 0, 0, 1], ['end']]],
  ghost: () => [mk(5, [3, _, _, 3, _, _, 3, 3], [0, 2], [7, 2], [{ type: 'ghost', skin: 'ghost', a: [[1, 3], [2, 3]], b: [[4, 3], [5, 3]], init: 1 }]), [['tap', 0], ['go', 3, 2], ['tap', 0], ['end']]],
  key: () => [mk(5, [4, 4, 4, 4, 4, 4, 4, 4], [0, 3], [7, 3], [], { key: [3, 3], locks: [[5, 1, 3]] }), [['go', 3, 3], ['wait', .7], ['end']]],
  canon: () => [mk(5, [4, 4, 4, _, _, _, 4, 4], [0, 3], [7, 3], [{ type: 'box', skin: 'canon', canon: true, at: [1, 3], zone: [[0, 0, 2]] }]), [['drag', 0, K(2, 3)], ['end']]],
  ufo: () => [mk(5, [4, 4, _, _, _, _, 2, 2], [0, 3], [7, 1], [{ type: 'slide', skin: 'ufo', w: 1, path: [[2, 4], [5, 4], [5, 2]], init: 5 }]), [['drag', 0, 0], ['go', 2, 3], ['drag', 0, 5], ['end']]],
  cloud: () => [mk(5, [4, 4, _, _, _, 4, 4], [0, 3], [6, 3], [{ type: 'box', skin: 'cloud', float: true, at: [2, 1], zone: [[2, 1, 4, 4]] }]), [['drag', 0, K(3, 4)], ['end']]],
  bomb: () => [mk(5, [4, 4, 4, 4, 4, 4, 4, 4], [0, 3], [7, 3], [{ type: 'box', skin: 'bomb', boom: true, at: [2, 3], zone: [[0, 0, 4]] }], { rocks: [[5, 1, 3]] }), [['drag', 0, K(4, 3)], ['wait', .5], ['end']]],
  ice: () => [mk(5, [4, 4, 4, 4, 4, _, _, 4, 4], [1, 3], [8, 3], [crate(3, 3, [0, 0, 4])], {}, [[2, 4, 'i'], [3, 4, 'i'], [4, 4, 'i']]), [['drag', 0, K(0, 3)], ['wait', .2], ['end']]],
  cube: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [0, 3], [6, 1], [{ type: 'box', skin: 'cube', once: true, at: [1, 3], zone: [[0, 0, 3]] }]), [['drag', 0, K(3, 3)], ['wiggle', 0], ['end']]],
  hanger: () => [mk(6, [4, 4, _, _, _, 2, 2], [0, 3], [6, 1], [{ type: 'slide', skin: 'hanger', w: 1, path: [[2, 4], [4, 2]], init: 2 }]), [['drag', 0, 0], ['go', 2, 3], ['drag', 0, 2], ['end']]],
  sock: () => [mk(5, [3, 3, _, _, _, 3, 3], [0, 2], [6, 2], [{ type: 'grow', skin: 'sock', dir: 1, at: [2, 3], n: 3, init: 0 }]), [['drag', 0, 2], ['end']]],
  board: () => [mk(5, [3, 3, 3, 3, 4, _, 3, 3], [0, 2], [7, 2], [{ type: 'box', skin: 'board', sh: [[0, 0], [1, 0]], at: [1, 2], zone: [[1, 0, 5]] }]), [['drag', 0, K(4, 3)], ['end']]],
  elastic: () => [mk(6, [5, 5, 5, _, _, 2, 2], [0, 4], [6, 1], [{ type: 'box', skin: 'elastic', sling: true, at: [1, 4], zone: [[0, 0, 2]] }]), [['drag', 0, K(2, 4)], ['end']]],
  tire: () => [mk(5, [4, 4, 4, 4, 4, 2, 2], [0, 3], [6, 1], [{ type: 'box', skin: 'tire', roll: 1, at: [1, 3], zone: [[1, 0, 4]] }]), [['drag', 0, K(2, 3)], ['wait', .4], ['end']]],
  chair: () => [mk(6, [5, 5, 5, 5, 5, 2, 2], [0, 4], [6, 1], [{ type: 'box', skin: 'chair', sh: [[0, 0], [1, 0], [1, -1]], at: [1, 4], zone: [[1, 0, 3]] }]), [['drag', 0, K(3, 4)], ['end']]],
  crane: () => [mk(5, [3, 3, _, _, _, 3, 3], [0, 2], [6, 2], [{ type: 'arm', skin: 'crane', arm: 2, cw: 1, at: [2, 3], init: 3 }]), [['tap', 0], ['end']]],
  press: () => [mk(5, [3, 3, _, _, _, _, _, 3, 3], [0, 2], [8, 2], [{ type: 'twin', skin: 'press', h: true, w: 1, ax: 2, bx: 6, top: 3, n: 2, init: 0 }]), [['drag', 0, 1, 0], ['end']]],
  tomato: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [0, 3], [6, 1], [{ type: 'box', skin: 'tomato', frail: true, at: [1, 3], zone: [[0, 0, 3]] }]), [['drag', 0, K(3, 3)], ['end']]],
  worm: () => [mk(6, [4, 4, 5, 2, 2, 2], [0, 3], [5, 1], [{ type: 'grow', skin: 'worm', dir: 0, at: [2, 4], n: 3, init: 0 }]), [['go', 2, 3], ['drag', 0, 2], ['end']]],
  fly: () => [mk(6, [4, 4, _, _, _, 4, 4], [0, 3], [6, 3], [{ type: 'box', skin: 'fly', float: true, at: [2, 4], zone: [[2, 4, 4, 4]] }]), [['drag', 0, K(3, 4)], ['end']]],
  pine: () => [mk(6, [5, 5, 5, 5, 2, 2], [0, 4], [5, 1], [{ type: 'box', skin: 'pine', sh: [[0, 0], [0, -1]], at: [1, 4], zone: [[1, 0, 3]] }, crate(2, 4, [1, 0, 3])]), [['drag', 0, K(3, 4)], ['end']]],
  sticky: () => [mk(6, [4, 4, _, _, 3, 3, 3], [0, 3], [6, 2], [{ type: 'box', skin: 'sticky', float: true, stick: true, at: [2, 4], zone: [[1, 1, 4, 4]] }]), [['drag', 0, K(3, 4)], ['end']]],
  swap: () => [mk(5, [4, 4, _, _, _, 4, 4], [1, 3], [6, 3], [{ type: 'box', skin: 'swap', swap: true, at: [5, 3], zone: [[0, 0, 6]] }]), [['tap', 0], ['end']]],
  mutant: () => [mk(5, [3, 3, _, _, _, _, 3, 3], [0, 2], [7, 2], [{ type: 'cycle', skin: 'mutant', sets: [[[4, 1], [5, 1]], [[2, 3], [3, 3]], [[3, 3], [4, 3]]], init: 0 }]), [['tap', 0], ['go', 3, 2], ['tap', 0], ['end']]],
  copy: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [1, 3], [6, 1], [{ type: 'box', skin: 'copy', tail: 1, at: [2, 3], zone: [[0, 0, 3]] }, { type: 'box', skin: 'copyb', kind: 'copy', fixed: true, at: [0, 3], zone: [[0, 0, 3]] }]), [['drag', 0, K(3, 3)], ['wait', .5], ['end']]],
  hopper: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [0, 3], [6, 1], [{ type: 'box', skin: 'hopper', hop: 2, at: [1, 3], zone: [[0, 0, 3]] }]), [['drag', 0, K(3, 3)], ['end']]],
  duo: () => [mk(5, [4, 4, 4, 4, 4, 2, 2], [0, 3], [6, 1], [{ type: 'box', skin: 'duo', mate: 1, at: [1, 3], zone: [[0, 0, 4]] }, { type: 'box', skin: 'duo', mate: 0, at: [3, 3], zone: [[0, 0, 4]] }]), [['drag', 0, K(2, 3)], ['end']]],
  swing: () => [mk(5, [3, 3, _, _, _, _, 3, 3], [0, 2], [7, 2], [{ type: 'slide', skin: 'swing', w: 1, path: [[2, 3], [3, 4], [4, 4], [5, 3]], init: 3 }]), [['drag', 0, 0], ['go', 2, 2], ['drag', 0, 3], ['end']]],
  puff: () => [mk(6, [5, 5, 5, 2, 2, 2], [0, 4], [5, 1], [{ type: 'box', skin: 'puff', puff: true, at: [1, 4], zone: [[0, 0, 2]] }]), [['drag', 0, K(2, 4)], ['go', 2, 3], ['tap', 0], ['end']]],
  boss: () => [mk(5, [4, 4, 4, 4, 2, 2, 2], [0, 3], [6, 1], [crate(2, 3, [0, 0, 3])]), [['goo', 0], ['clean', 0], ['drag', 0, K(3, 3)], ['end']]],
};
const HAND = p('M44 116Q30 96 14 78Q6 66 16 60Q26 58 38 72V20Q38 8 49 8Q60 8 60 20V52Q62 46 70 47Q79 48 79 58Q82 52 90 54Q98 56 98 66Q102 62 108 66Q114 70 112 80Q112 104 100 118Z', '#fff') + ln('M60 52V68M79 58V70M98 66V76', 4); let hand = null;
const mute = new Proxy({}, { get: () => () => { } }), ease = t => t * t * (3 - 2 * t);
export class Demo {
  constructor(canvas, kind, level, char) { this.c = canvas; this.x = canvas.getContext('2d', { alpha: false }); this.kind = kind; this.wins = 0; this.f = { x: 0, y: 0, a: 0, z: 1 }; this.w = []; this.boot(level, char).catch(() => { this.dead = true; }); }
  async boot(l, char) {
    const [def, steps] = DEMO[this.kind](), W = def.map[0].length, H = def.map.length, w = this.c.clientWidth, h = this.c.clientHeight, s = Math.min(w / (W + .7), h / (H + .1)); this.steps = steps; this.c.width = Math.round(w * V.d); this.c.height = Math.round(h * V.d); this.v = { w, h, d: V.d, s, W, ox: (w - W * s) / 2, oy: h - (H - .05) * s };
    const world = { demo: def, world: l.world, n: INTRO[this.kind] ?? 9, i: 0, castle: this.kind === 'boss', boss: l.boss }; const G = await this.in(() => Game.create(world, 'demo', char, { change() { }, say() { }, win: () => { this.wins++; } })); hand ??= await raster(wrap(HAND, [0, 0, 122, 126], 244, 252), 244, 252); if (this.dead) return G.dispose(); G.sfx = mute; if (G.boss) { G.boss.off = true; G.boss.x = 1.3; G.boss.y = 1.25; } this.G = G; G.start(); this.play();
  }
  in(f) { return withView(this.x, this.v, f); }
  until(f) { return new Promise(r => this.w.push([f, r])); }
  wait(d, f) { let t = 0; return this.until(dt => { t += dt; f?.(ease(Math.min(1, t / d))); return t >= d; }); }
  idle() { const G = this.G; return this.until(() => !G.walking && !G.stepping && !G.anim && !G.falling); }
  async hand(x, y, d = .55) { const f = this.f, a = { x: f.x, y: f.y }; if (f.a < .1) { a.x = x + 60; a.y = y + 50; } await this.wait(d, t => { f.x = a.x + (x - a.x) * t; f.y = a.y + (y - a.y) * t; f.a = Math.max(f.a, t); }); }
  async play() {
    const G = this.G, f = this.f, pt = (i, p, h) => this.in(() => G.scr(...G.mid(i, p, h))); while (!this.dead) {
      await this.wait(.6); for (const [k, a, b, h] of this.steps) { if (this.dead) return; if (k === 'wait') { await this.wait(a); continue; }
        if (k === 'wiggle') { const q = pt(a, undefined, h); await this.hand(...q, .3); f.z = .82; await this.wait(.15); this.in(() => G.wiggle(a)); await this.wait(.5); f.z = 1; continue; } if (k === 'goo') { G.throwAt(a); await this.wait(1.5); continue; } if (k === 'go') { G.go(K(a, b)); await this.wait(.1); await this.idle(); await this.wait(.25); continue; } if (k === 'end') { this.wait(.4, t => { f.a = 1 - t; }); const n = this.wins; G.go(G.L.goal); let t = 0; await this.until(dt => (t += dt) > 9 || this.wins > n); continue; }
        const q = pt(a, undefined, h); await this.hand(...q); if (k === 'clean') { for (let i = 0; i < 3; i++) { f.z = .8; await this.wait(.13); this.in(() => { G.down(...q); G.up(...q); }); f.z = 1; await this.wait(.3); } continue; }
        f.z = .82; await this.wait(.18); if (k === 'tap') { this.in(() => { G.down(...q); G.up(...q); }); f.z = 1; await this.wait(.6); await this.idle(); continue; }
        const e = pt(a, b, h), L = G.L.objects[a], via = L.pts && L.path.length > 2 ? pt(a, 3) : null, lift = L.type === 'box' ? this.v.s * .5 : 0; this.in(() => G.down(...q)); const slide = async (m, n, d) => this.wait(d, t => { f.x = m[0] + (n[0] - m[0]) * t; f.y = m[1] + (n[1] - m[1]) * t - Math.sin(t * Math.PI) * lift; this.in(() => G.moveTo(f.x, f.y)); }); if (via) { await slide(q, via, .7); await slide(via, e, .6); } else await slide(q, e, 1); await this.wait(.15); this.in(() => G.up(...e)); f.z = 1; await this.wait(.5); await this.idle(); }
      await this.wait(1); if (this.dead) return; if (G.boss) G.boss.out = 0; G.open = false; G.live = true; G.restart(); await this.wait(.1); await this.idle(); }
  }
  tick(dt) { if (!this.G || this.dead) return; this.w = this.w.filter(([f, r]) => { if (f(dt)) { r(); return false; } return true; }); this.in(() => { this.G.update(dt); this.G.draw(); const f = this.f, z = this.v.s * .95 * f.z, x = this.x; if (f.a > .02) { x.globalAlpha = f.a; if (f.z < .9) { x.beginPath(); x.arc(f.x, f.y, this.v.s * .42, 0, 7); x.fillStyle = '#ffffff88'; x.fill(); } x.drawImage(hand, f.x - z * .4, f.y - z * .08, z, z * 1.03); x.globalAlpha = 1; } }); }
  dispose() { this.dead = true; this.G?.dispose(); }
}
