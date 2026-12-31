// Reglas del puzzle visto de lado (sin gráficos). x hacia la derecha, y hacia abajo, en casillas.
export const K = (x, y) => (y + 8) * 100 + x + 20, X = k => k % 100 - 20, Y = k => Math.floor(k / 100) - 8;
const D = 100, SIZE = 2400; // filas -8 a 15
class Grid { constructor(a) { this.a = a || new Int8Array(SIZE); } has(k) { return this.a[k] !== 0; } get(k) { const v = this.a[k]; return v ? v - 10 : undefined; } set(k, v) { this.a[k] = v + 10; } delete(k) { this.a[k] = 0; } copy() { return new Grid(this.a.slice()); } keys() { const o = []; for (let i = 0; i < SIZE; i++) if (this.a[i]) o.push(i); return o; } }
export function compile(def) {
  const solid = new Set(), crumble = new Set(), ice = new Set(), base = new Grid(), W = def.map[0].length, H = def.map.length;
  def.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'i') ice.add(K(x, y)); if (c === '#' || c === 'c' || c === 'i') { solid.add(K(x, y)); base.set(K(x, y), -1); } if (c === 'c') crumble.add(K(x, y)); }));
  const objects = def.objects.map((o, id) => {
    const r = { w: 1, ...o, id }; if (o.type === 'box') r.init = K(...o.at);
    if (o.type === 'slide') { r.pts = [o.path[0]]; for (const q of o.path.slice(1)) { let c = r.pts[r.pts.length - 1]; while (c[0] !== q[0] || c[1] !== q[1]) { c = [c[0] + Math.sign(q[0] - c[0]), c[1] + Math.sign(q[1] - c[1])]; r.pts.push(c); } } r.n = r.pts.length; }
    if (o.type === 'grow') r.w = 1; return r;
  });
  const col = g => (g || []).map(([x, y, h]) => Array.from({ length: h }, (_, i) => K(x, y + i)));
  return { def, W, H, frail: objects.some(o => o.frail), solid, base, crumble, ice, rocks: col(def.rocks), objects, plates: (def.plates || []).map(p => K(...p)), gates: col(def.gates), locks: col(def.locks), key: def.key ? K(...def.key) : null, start: K(...def.start), goal: K(...def.goal) };
}
// ---------- objetos con regla propia ----------
export const BIG = 5000, at = p => p >= BIG ? p - BIG : p; // piojo chupón hinchado: su casilla + BIG
export const LOST = 15; // tomate ya aplastado
const STACK = new Set(['crate', 'cube', 'board', 'chair', 'pine', 'copy', 'copyb']); // sobre qué se puede apilar
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // brazo de la grúa: derecha, abajo, izquierda, arriba
export const states = o => o.type === 'arm' ? 4 : o.type === 'cycle' ? o.sets.length : o.type === 'rot' || o.type === 'ghost' ? 2 : o.n;
export const taps = o => o.type === 'rot' || o.type === 'ghost' || o.type === 'arm' || o.type === 'cycle'; // se tocan, no se arrastran
export const turn = (o, p) => o.type === 'cycle' ? (p + 1) % o.sets.length : 1 - p;
export const plain = o => o.type === 'box' && !(o.sh || o.roll || o.swap || o.tail !== undefined || o.mate !== undefined || o.puff || o.fixed); // el sitio donde cae no depende de nadie más
export const initial = L => ({ pos: L.objects.map(o => o.init), ch: L.start, broken: [], key: 0 });
// Partes de un objeto: cada parte es [x, y, ancho]. twin (balanza) tiene dos; ghost, un conjunto por estado
export function parts(o, p) {
  if (o.type === 'box') return cells(o, p).map(k => [X(k), Y(k), 1]);
  if (o.type === 'arm') return Array.from({ length: o.arm + 1 }, (_, i) => [o.at[0] + DIR[p][0] * i, o.at[1] + DIR[p][1] * i, 1]);
  if (o.type === 'cycle') return o.sets[p].map(c => [...c, 1]);
  if (o.type === 'grow') return o.dir ? [[o.dir > 0 ? o.at[0] : o.at[0] - p, o.at[1], p + 1]] : Array.from({ length: p + 1 }, (_, i) => [o.at[0], o.at[1] - p + i, 1]);
  if (o.type === 'twin' && o.h) return [[o.ax + p, o.top, o.w], [o.bx - p, o.top, o.w]];
  if (o.type === 'slide') return [[...o.pts[p], o.w]];
  if (o.type === 'twin') return [[o.ax, o.top + p, o.w], [o.bx, o.top + o.n - 1 - p, o.w]];
  if (o.type === 'ghost') return (p ? o.b : o.a).map(c => [...c, 1]);
  const out = []; for (let i = -o.arm; i <= o.arm; i++) out.push(p % 2 ? [o.at[0], o.at[1] + i, 1] : [o.at[0] + i, o.at[1], 1]); return out; // rot
}
export const gone = p => p < 20; // guindilla ya explotada: su posición pasa a ser 1 + número de la roca que reventó
export const rockOpen = (L, s, j) => L.objects.some((o, i) => o.boom && s.pos[i] === j + 1);
export const cells = (o, p) => { if (o.type === 'box') { if (gone(p)) return []; if (o.sh) return o.sh.map(([x, y]) => p + x + y * D); return p >= BIG ? [p - BIG, p - BIG - D] : [p]; } const out = []; for (const [x, y, w] of parts(o, p)) for (let i = 0; i < w; i++) out.push(K(x + i, y)); return out; };
export const pressed = (L, s, p) => s.ch === p || L.objects.some((o, i) => o.type === 'box' && i !== s.held && (s.pos[i] === p || (!plain(o) && cells(o, s.pos[i]).includes(p))));
export const gateOpen = (L, s) => L.plates.every(p => pressed(L, s, p));
function objGrid(L, s, skip) { const m = L.base.copy(); for (const k of s.broken) m.delete(k); if (!s.key) for (const g of L.locks) for (const k of g) m.set(k, -4); L.rocks.forEach((g, j) => { if (!rockOpen(L, s, j)) for (const k of g) m.set(k, -5); }); L.objects.forEach((o, i) => { if (i !== skip) for (const k of cells(o, s.pos[i])) m.set(k, i); }); return m; }
export function solids(L, s, skip = s.held) { // casilla -> objeto (-1 terreno, -2 portero, -4 cerradura, -5 roca)
  const m = objGrid(L, s, skip); if (L.gates.length && !gateOpen(L, s)) for (const g of L.gates) for (const k of g) if (k !== s.ch) m.set(k, -2); return m;
}
// Hielo: quien entra andando no puede parar. Se desliza hasta chocar o hasta el borde; con carrerilla salta un hueco de 2
function glide(L, m, a, d) {
  const free = k => !m.has(k), ok = k => free(k) && m.has(k + D) && X(k) >= 0 && X(k) < L.W; let c = a; while (L.ice.has(c + D) && ok(c + d)) c += d;
  if (c !== a && L.ice.has(c + D) && [1, 2].every(n => free(c + n * d) && free(c + n * d - D)) && !ok(c + d) && !ok(c + 2 * d)) { const f = c + 3 * d; if (ok(f) && free(f - D)) return { to: f, via: c, how: 'ice' }; if (free(f) && free(f - D) && ok(f + D)) return { to: f + D, via: c, how: 'ice' }; }
  return { to: c, via: c, how: 'ice' };
}
export function steps(L, s, at = s.ch, m = solids(L, { ...s, ch: at })) {
  const out = [], free = k => !m.has(k), ok = k => free(k) && m.has(k + D) && X(k) >= 0 && X(k) < L.W, g = m.get(at + D), ob = g >= 0 ? L.objects[g] : null;
  for (const d of [1, -1]) {
    const a = at + d;
    if (free(a)) {
      if (m.has(a + D)) { if (ok(a)) out.push(L.ice.has(a + D) ? glide(L, m, a, d) : { to: a, how: 'walk' }); }
      else { for (let n = 1; n <= 4; n++) if (ok(a + n * D)) { out.push({ to: a + n * D, how: n === 1 ? 'hop' : 'drop' }); break; } else if (!free(a + n * D)) break;
        const b = a + d; if (free(at - D) && free(a - D)) { if (ok(b)) out.push({ to: b, how: 'jump' }); else if (free(b) && ok(b + D)) out.push({ to: b + D, how: 'jump' }); } }
    } else if (free(at - D) && ok(a - D)) out.push({ to: a - D, how: 'hop' });
    if (ob?.bounce) { let c = 0; while (c < 4 && free(at - (c + 1) * D)) c++; for (let n = 2; n <= c; n++) { if (ok(a - n * D)) out.push({ to: a - n * D, how: 'bounce' }); else if (free(a - n * D) && ok(a + d - n * D)) out.push({ to: a + d - n * D, how: 'bounce' }); } }
    if (ob?.sling && [at - D, at - 2 * D, at + d - 2 * D, at + 2 * d - 2 * D].every(free)) { const c = at + 3 * d - 2 * D; if (ok(c)) out.push({ to: c, how: 'sling' }); else if (free(c) && ok(c + D)) out.push({ to: c + D, how: 'sling' }); }
    if (ob?.canon) for (let n = 1; n <= 5; n++) { const c = at + n * d; if (!free(c) || !free(c - D)) break; if (n >= 3) { if (ok(c)) out.push({ to: c, how: 'shoot' }); else if (ok(c + D)) out.push({ to: c + D, how: 'shoot' }); } }
  }
  if (ob?.pair !== undefined) { const t = s.pos[ob.pair] - D; if (ob.pair !== s.held && ok(t)) out.push({ to: t, how: 'pipe' }); }
  return out;
}
const squash = (L, s, to) => { const i = L.objects.findIndex((o, j) => o.frail && s.pos[j] === s.ch + D); if (i < 0 || to === s.ch) return s.pos; const pos = s.pos.slice(); pos[i] = LOST; return pos; }; // el tomate aguanta una pisada
export const afterStep = (L, s, to) => ({ ...s, pos: L.frail ? squash(L, s, to) : s.pos, ch: to, key: s.key || (to === L.key ? 1 : 0), broken: L.crumble.has(s.ch + D) && !s.broken.includes(s.ch + D) ? [...s.broken, s.ch + D].sort((a, b) => a - b) : s.broken });
export function route(L, s, target) {
  const prev = new Map([[s.ch, null]]), q = [s.ch]; while (q.length) { const c = q.shift(); if (c === target) break; for (const t of steps(L, s, c)) if (!prev.has(t.to)) { prev.set(t.to, { from: c, ...t }); q.push(t.to); } }
  const trace = k => { const r = []; while (prev.get(k)) { r.unshift(prev.get(k)); k = prev.get(k).from; } return r; }; if (prev.has(target)) return { ok: true, path: trace(target) };
  let best = s.ch, bd = 1e9; for (const k of prev.keys()) { const d = Math.hypot(X(k) - X(target), (Y(k) - Y(target)) * 1.2); if (d < bd) { bd = d; best = k; } } return { ok: false, path: trace(best) };
}
const base = (m, L, k) => { const q = m.get(k + D), b = L.objects[q]; return q === undefined || q === -1 || (q >= 0 && b.type === 'box' && STACK.has(b.skin)); }; // sobre qué puede quedarse un objeto suelto (undefined: aire)
function fall(L, m, o, k, trace) { // deja caer desde k un objeto de una o más casillas; null si no cabe o acaba en el pringue
  const C = o.sh ? o.sh.map(([x, y]) => x + y * D) : [0]; if (C.some(c => m.has(k + c) || X(k + c) < 0 || X(k + c) >= L.W)) return null; const down = () => { while (!C.some(c => m.has(k + c + D))) { k += D; trace?.push(k); if (Y(k) >= L.H) return false; } return true; };
  if (!down()) return null; if (o.roll) for (let n = 0; n < 60; n++) { if (m.has(k + o.roll)) break; k += o.roll; trace?.push(k); if (X(k) < 0 || X(k) >= L.W || !down()) return null; }
  return C.some(c => k + c === L.goal || k + c === L.key || L.crumble.has(k + c + D) || !base(m, L, k + c)) ? null : k;
}
export function drops(L, s, i) { // objeto que rueda: [columna donde se suelta, dónde acaba, camino]
  const o = L.objects[i], m = solids(L, s, i); m.set(s.ch, -3); return o.zone.flatMap(([x0, y0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, j) => { const t = [K(x0 + j, y0)]; return [x0 + j, fall(L, m, o, t[0], t), t]; }).filter(q => q[1] !== null));
}
export function revive(L, s, flat = {}) { // tomates aplastados: vuelven donde estaban o, si ya no cabe, al primer sitio libre
  if (!L.frail) return s; const n = { ...s, pos: s.pos.slice() }; L.objects.forEach((o, i) => { if (!o.frail || n.pos[i] !== LOST) return; const m = solids(L, n, i); m.set(n.ch, -3); const k = [flat[i], o.init].find(q => q && !m.has(q) && base(m, L, q) && m.has(q + D)); n.pos[i] = k ?? o.zone.flatMap(([a, y, b]) => Array.from({ length: b - a + 1 }, (_, j) => fall(L, m, o, K(a + j, y)))).find(q => q !== null) ?? LOST; }); return n;
}
const topped = (m, o, p) => { const c = cells(o, p); return c.some(k => !c.includes(k - D) && (m.get(k - D) === -3 || m.get(k - D) >= 0)); }; // lleva algo encima
function oddSpots(L, s, i) { // objetos con regla propia: rodar, ocupar varias casillas, cambiarse, copiarse, ir en pareja o hincharse
  const o = L.objects[i], cur = s.pos[i], out = []; if (o.fixed) return out; const m = solids(L, s, i); m.set(s.ch, -3); if (topped(m, o, cur)) return out;
  if (o.swap) { const k = s.ch, q = m.get(k + D); return base(m, L, k) && q !== undefined && !L.crumble.has(k + D) && k !== L.goal && k !== cur + D && !L.gates.flat().includes(k) ? [k] : out; }
  if (o.puff && cur >= BIG) return out; const j = o.tail ?? o.mate, t = j === undefined ? null : L.objects[j], pj = t && s.pos[j]; if (t) { if (topped(m, t, pj) || cur + D === pj) return out; if (o.mate !== undefined) for (const k of cells(t, pj)) m.delete(k); }
  for (const [x0, y0, x1] of o.zone) for (let x = x0; x <= x1; x++) { const k = fall(L, m, o, K(x, y0)); if (k === null) continue; if (o.tail !== undefined && k + D === pj) continue; if (o.mate !== undefined) { const p = pal(L, m, s, o, k, cur); if (p === null) continue; } out.push(k); } return [...new Set(out)];
}
function pal(L, m, s, o, k, cur) { // siameses: el otro se mueve lo mismo hacia el mismo lado
  const t = L.objects[o.mate], x = X(s.pos[o.mate]) + X(k) - X(cur); if (!t.zone.some(z => x >= z[0] && x <= z[2])) return null; const old = m.get(k); m.set(k, o.id); const p = fall(L, m, t, K(x, t.zone[0][1])); if (old === undefined) m.delete(k); return p === k + D || (p !== null && p === k - D) ? null : p;
}
export const boxSpots = (L, s, i) => { // columnas donde puede caer un objeto suelto
  const o = L.objects[i], out = []; if (!gone(s.pos[i]) && !plain(o)) return oddSpots(L, s, i); if (gone(s.pos[i]) || (o.once && s.pos[i] !== o.init)) return out; const m = solids(L, s, i); m.set(s.ch, -3); const up = m.get(s.pos[i] - D); if (up === -3 || up >= 0) return out;
  if (o.float) { for (const [x0, y0, x1, y1] of o.zone) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = K(x, y); if (!m.has(k) && k !== L.goal && k !== L.key && (!o.stick || [1, -1, D, -D].some(d => L.base.get(k + d) === -1))) out.push(k); } return out; } // la nube se queda flotando donde se suelta
  for (const [x0, y0, x1] of o.zone) for (let x = x0; x <= x1; x++) { let k = K(x, y0); if (m.has(k) || (o.hop && Math.abs(x - X(s.pos[i])) !== o.hop)) continue; while (!m.has(k + D) && Y(k) < L.H) k += D; if (Y(k) >= L.H || m.get(k + D) === -3 || k === L.goal || k === L.key || L.crumble.has(k + D)) continue; const q = m.get(k + D), b = L.objects[q]; if (q >= 0 && (b.type !== 'box' || !STACK.has(b.skin))) continue; if (q === -2 || q === -4 || q === -5) continue; out.push(k); }
  return [...new Set(out)];
};
function swing(L, s, i) { // grúa: siguiente posición en la que cabe el brazo, saltándose las que no; null si no hay ninguna
  const o = L.objects[i], cur = s.pos[i], m = solids(L, s, i), c0 = cells(o, cur), ride = c0.includes(s.ch + D); if (c0.some(k => m.get(k - D) >= 0)) return null;
  for (let n = 1; n < 4; n++) { const p = (cur + n * (o.cw || 1) + 4) % 4, c = cells(o, p); if ((!ride || c.includes(s.ch + D)) && !c.some(k => m.has(k) || k === s.ch)) return p; } return null;
}
export function move(L, s, i, p) {
  const o = L.objects[i], cur = s.pos[i]; if (p === cur) return null; const set = () => { const pos = s.pos.slice(); pos[i] = p; return pos; };
  if (o.puff && p === (cur >= BIG ? cur - BIG : cur + BIG)) { // se hincha o se deshincha, con el personaje encima si hace falta
    const m = solids(L, s, i), k = at(cur), big = p >= BIG, top = big ? k - D : k - 2 * D, ride = s.ch === top; if (m.get(top) >= 0) return null; if (big && (m.has(top) || top === L.goal || top === L.key || (ride && m.has(top - D)))) return null;
    const ch = ride ? s.ch + (big ? -D : D) : s.ch; return { ...s, pos: set(), ch, key: s.key || (ch === L.key ? 1 : 0) };
  }
  if (o.type === 'box' && !plain(o)) { if (!boxSpots(L, s, i).includes(p)) return null; const pos = set(); if (o.swap) return { ...s, pos, ch: cur, key: s.key || (cur === L.key ? 1 : 0) }; if (o.tail !== undefined) pos[o.tail] = cur; if (o.mate !== undefined) { const m = solids(L, s, i); m.set(s.ch, -3); for (const k of cells(L.objects[o.mate], s.pos[o.mate])) m.delete(k); pos[o.mate] = pal(L, m, s, o, p, cur); } return { ...s, pos }; }
  if (o.type === 'box') { if (!boxSpots(L, s, i).includes(p)) return null; const j = o.boom ? L.rocks.findIndex((g, n) => !rockOpen(L, s, n) && (g.includes(p + 1) || g.includes(p - 1))) : -1; if (j >= 0) p = j + 1; return { ...s, pos: set() }; }
  const m = solids(L, s, i), c0 = cells(o, cur), ride = c0.includes(s.ch + D);
  if (o.type === 'arm') return p === swing(L, s, i) ? { ...s, pos: set() } : null;
  if (o.type === 'cycle') { if (p !== turn(o, cur)) return null; const n = cells(o, p); if ((ride && !n.includes(s.ch + D)) || n.some(k => m.has(k) || k === s.ch) || c0.some(k => m.get(k - D) >= 0)) return null; return { ...s, pos: set() }; }
  if (o.type === 'grow') { // horizontal: quien está encima no se mueve; vertical: sube y baja con la punta
    if (p < 0 || p >= o.n) return null; const d = Math.sign(p - cur); let ch = s.ch; for (let q = cur; q !== p; q += d) { const a = cells(o, q), b = cells(o, q + d), gone_ = a.filter(k => !b.includes(k)); if (o.dir) { if (gone_.some(k => k - D === ch || m.get(k - D) >= 0)) return null; } else { const up = K(o.at[0], o.at[1] - q) - D; if (m.get(up) >= 0) return null; if (ch === up) { ch += d > 0 ? -D : D; if (m.has(ch)) return null; } } if (b.some(k => !a.includes(k) && (m.has(k) || k === ch || k === L.goal || (k === L.key && !s.key)))) return null; }
    return { ...s, pos: set(), ch, key: s.key || (ch === L.key ? 1 : 0) };
  }
  if (o.type === 'rot' || o.type === 'ghost') { const n = cells(o, p); if ((ride && !n.includes(s.ch + D)) || (ride && o.type === 'rot') || n.some(k => m.has(k) || k === s.ch)) return null; if (c0.some(k => m.get(k - D) >= 0)) return null; return { ...s, pos: set() }; }
  if (p < 0 || p >= o.n) return null; const d = Math.sign(p - cur); let ch = s.ch; const which = ride ? parts(o, cur).findIndex(([x, y, w]) => Y(ch) + 1 === y && X(ch) >= x && X(ch) < x + w) : -1;
  for (let q = cur; q !== p; q += d) { const A = parts(o, q), B = parts(o, q + d), c = cells(o, q + d); if (ride) { ch += (B[which][0] - A[which][0]) + (B[which][1] - A[which][1]) * D; if (m.has(ch) || X(ch) < 0 || X(ch) >= L.W) return null; } if (c.some(k => m.has(k) || k === ch)) return null; }
  return { ...s, pos: set(), ch, key: s.key || (ch === L.key ? 1 : 0) };
}
export const options = (L, s, i) => { const o = L.objects[i]; return o.type === 'box' ? [...boxSpots(L, s, i).filter(k => k !== s.pos[i]), ...(o.puff ? [s.pos[i] >= BIG ? s.pos[i] - BIG : s.pos[i] + BIG] : [])] : o.type === 'arm' ? [swing(L, s, i)].filter(p => p !== null) : taps(o) ? [turn(o, s.pos[i])] : Array.from({ length: o.n }, (_, p) => p); };
// Búsqueda por capas: andar es gratis, mover un objeto cuesta 1. ban: objeto que no se puede tocar
export function solve(L, s0 = initial(L), limit = 60000, ban = -1) {
  const id = s => s.pos.join() + '|' + s.ch + '|' + s.key + '|' + s.broken.join(), seen = new Map([[id(s0), null]]); let layer = [s0], cost = 0, count = 0;
  while (layer.length) {
    const all = [], st = layer; while (st.length) { const s = st.pop(); all.push(s); if (++count > limit) return { fail: 'limit', count }; if (s.ch === L.goal) { const acts = []; let c = id(s); while (seen.get(c)) { const p = seen.get(c); if (p.act) acts.unshift([...p.act, +p.from.split('|')[1], +p.from.split('|')[2]]); c = p.from; } return { par: cost, acts, count }; }
      for (const t of steps(L, s)) { const n = afterStep(L, s, t.to), k = id(n); if (!seen.has(k)) { seen.set(k, { from: id(s) }); st.push(n); } } }
    layer = []; for (const s of all) for (let i = 0; i < L.objects.length; i++) { if (i === ban) continue; for (const p of options(L, s, i)) { const n = move(L, s, i, p); if (!n) continue; const k = id(n); if (!seen.has(k)) { seen.set(k, { from: id(s), act: [i, p] }); layer.push(n); } } } cost++;
  }
  return { fail: 'none', count };
}
