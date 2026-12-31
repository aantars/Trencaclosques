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
    return r;
  });
  const col = g => (g || []).map(([x, y, h]) => Array.from({ length: h }, (_, i) => K(x, y + i)));
  return { def, W, H, solid, base, crumble, ice, rocks: col(def.rocks), objects, plates: (def.plates || []).map(p => K(...p)), gates: col(def.gates), locks: col(def.locks), key: def.key ? K(...def.key) : null, start: K(...def.start), goal: K(...def.goal) };
}
export const initial = L => ({ pos: L.objects.map(o => o.init), ch: L.start, broken: [], key: 0 });
// Partes de un objeto: cada parte es [x, y, ancho]. twin (balanza) tiene dos; ghost, un conjunto por estado
export function parts(o, p) {
  if (o.type === 'box') return [[X(p), Y(p), 1]];
  if (o.type === 'slide') return [[...o.pts[p], o.w]];
  if (o.type === 'twin') return [[o.ax, o.top + p, o.w], [o.bx, o.top + o.n - 1 - p, o.w]];
  if (o.type === 'ghost') return (p ? o.b : o.a).map(c => [...c, 1]);
  const out = []; for (let i = -o.arm; i <= o.arm; i++) out.push(p % 2 ? [o.at[0], o.at[1] + i, 1] : [o.at[0] + i, o.at[1], 1]); return out; // rot
}
export const gone = p => p < 20; // guindilla ya explotada: su posición pasa a ser 1 + número de la roca que reventó
export const rockOpen = (L, s, j) => L.objects.some((o, i) => o.boom && s.pos[i] === j + 1);
export const cells = (o, p) => { if (o.type === 'box') return gone(p) ? [] : [p]; const out = []; for (const [x, y, w] of parts(o, p)) for (let i = 0; i < w; i++) out.push(K(x + i, y)); return out; };
export const pressed = (L, s, p) => s.ch === p || L.objects.some((o, i) => o.type === 'box' && i !== s.held && s.pos[i] === p);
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
    if (ob?.canon) for (let n = 1; n <= 5; n++) { const c = at + n * d; if (!free(c) || !free(c - D)) break; if (n >= 3) { if (ok(c)) out.push({ to: c, how: 'shoot' }); else if (ok(c + D)) out.push({ to: c + D, how: 'shoot' }); } }
  }
  if (ob?.pair !== undefined) { const t = s.pos[ob.pair] - D; if (ob.pair !== s.held && ok(t)) out.push({ to: t, how: 'pipe' }); }
  return out;
}
export const afterStep = (L, s, to) => ({ ...s, ch: to, key: s.key || (to === L.key ? 1 : 0), broken: L.crumble.has(s.ch + D) && !s.broken.includes(s.ch + D) ? [...s.broken, s.ch + D].sort((a, b) => a - b) : s.broken });
export function route(L, s, target) {
  const prev = new Map([[s.ch, null]]), q = [s.ch]; while (q.length) { const c = q.shift(); if (c === target) break; for (const t of steps(L, s, c)) if (!prev.has(t.to)) { prev.set(t.to, { from: c, ...t }); q.push(t.to); } }
  const trace = k => { const r = []; while (prev.get(k)) { r.unshift(prev.get(k)); k = prev.get(k).from; } return r; }; if (prev.has(target)) return { ok: true, path: trace(target) };
  let best = s.ch, bd = 1e9; for (const k of prev.keys()) { const d = Math.hypot(X(k) - X(target), (Y(k) - Y(target)) * 1.2); if (d < bd) { bd = d; best = k; } } return { ok: false, path: trace(best) };
}
export const boxSpots = (L, s, i) => { // columnas donde puede caer un objeto suelto
  const o = L.objects[i], out = []; if (gone(s.pos[i]) || (o.once && s.pos[i] !== o.init)) return out; const m = solids(L, s, i); m.set(s.ch, -3); const up = m.get(s.pos[i] - D); if (up === -3 || up >= 0) return out;
  if (o.float) { for (const [x0, y0, x1, y1] of o.zone) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = K(x, y); if (!m.has(k) && k !== L.goal && k !== L.key) out.push(k); } return out; } // la nube se queda flotando donde se suelta
  for (const [x0, y0, x1] of o.zone) for (let x = x0; x <= x1; x++) { let k = K(x, y0); if (m.has(k)) continue; while (!m.has(k + D) && Y(k) < L.H) k += D; if (Y(k) >= L.H || m.get(k + D) === -3 || k === L.goal || k === L.key || L.crumble.has(k + D)) continue; const q = m.get(k + D), b = L.objects[q]; if (q >= 0 && (b.type !== 'box' || (b.skin !== 'crate' && b.skin !== 'cube'))) continue; if (q === -2 || q === -4 || q === -5) continue; out.push(k); }
  return [...new Set(out)];
};
export function move(L, s, i, p) {
  const o = L.objects[i], cur = s.pos[i]; if (p === cur) return null; const set = () => { const pos = s.pos.slice(); pos[i] = p; return pos; };
  if (o.type === 'box') { if (!boxSpots(L, s, i).includes(p)) return null; const j = o.boom ? L.rocks.findIndex((g, n) => !rockOpen(L, s, n) && (g.includes(p + 1) || g.includes(p - 1))) : -1; if (j >= 0) p = j + 1; return { ...s, pos: set() }; }
  const m = solids(L, s, i), c0 = cells(o, cur), ride = c0.includes(s.ch + D);
  if (o.type === 'rot' || o.type === 'ghost') { const n = cells(o, p); if ((ride && !n.includes(s.ch + D)) || (ride && o.type === 'rot') || n.some(k => m.has(k) || k === s.ch)) return null; if (c0.some(k => m.get(k - D) >= 0)) return null; return { ...s, pos: set() }; }
  if (p < 0 || p >= o.n) return null; const d = Math.sign(p - cur); let ch = s.ch; const which = ride ? parts(o, cur).findIndex(([x, y, w]) => Y(ch) + 1 === y && X(ch) >= x && X(ch) < x + w) : -1;
  for (let q = cur; q !== p; q += d) { const A = parts(o, q), B = parts(o, q + d), c = cells(o, q + d); if (ride) { ch += (B[which][0] - A[which][0]) + (B[which][1] - A[which][1]) * D; if (m.has(ch) || X(ch) < 0 || X(ch) >= L.W) return null; } if (c.some(k => m.has(k) || k === ch)) return null; }
  return { ...s, pos: set(), ch, key: s.key || (ch === L.key ? 1 : 0) };
}
export const options = (L, s, i) => { const o = L.objects[i]; return o.type === 'box' ? boxSpots(L, s, i).filter(k => k !== s.pos[i]) : o.type === 'rot' || o.type === 'ghost' ? [1 - s.pos[i]] : Array.from({ length: o.n }, (_, p) => p); };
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
