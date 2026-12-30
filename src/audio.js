// Efectos sintetizados: no hacen falta archivos de sonido
import { store } from './store.js';
let ac, out;
export function unlock() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .5; out.connect(g).connect(ac.destination); } if (ac.state !== 'running') ac.resume().catch(() => {}); }
function tone(f, d = .15, { type = 'sine', to = f, v = .3, at = 0 } = {}) {
  if (!ac || !store.sound) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02);
}
function noise(d, f, v = .2) {
  if (!ac || !store.sound) return; const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 2;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start();
}
export const sfx = {
  step: () => noise(.06, 900 + Math.random() * 500, .16), jump: () => tone(300, .2, { to: 620, v: .2 }), land: () => { noise(.12, 500, .4); tone(130, .1, { to: 70, v: .25 }); },
  bounce: () => { tone(180, .4, { to: 900, v: .28, type: 'triangle' }); tone(90, .2, { to: 260, v: .2 }); }, grab: () => tone(520, .07, { v: .18, type: 'triangle' }), tick: () => tone(760, .04, { v: .1, type: 'triangle' }),
  drop: () => { noise(.14, 700, .4); tone(200, .12, { to: 110, v: .25, type: 'triangle' }); }, turn: () => { noise(.3, 420, .3); tone(170, .3, { to: 250, v: .13, type: 'triangle' }); },
  gate: () => { noise(.7, 260, .7); tone(392, .5, { v: .13, at: .1 }); tone(587, .6, { v: .13, at: .25 }); }, crumble: () => noise(.5, 600, .5), fall: () => tone(700, .8, { to: 120, v: .16 }), no: () => { tone(250, .13, { to: 210, v: .18, type: 'triangle' }); tone(200, .2, { to: 160, v: .18, type: 'triangle', at: .15 }); },
  ui: () => tone(620, .08, { to: 760, v: .14, type: 'triangle' }), star: i => [0, 4, 7].forEach((n, k) => tone(523 * 2 ** ((n + i * 4) / 12), .35, { v: .13, at: k * .05, type: 'triangle' })), win: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(523 * 2 ** (n / 12), .5, { v: .17, at: i * .09, type: 'triangle' })),
};
