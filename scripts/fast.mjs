// Versión rápida del solucionador para generar niveles: agrupa todas las casillas a las que se puede llegar andando. Devuelve el ideal y, en used, los objetos que mueve una solución ideal (un bit por objeto)
import { initial, solids, steps, afterStep, move, options, cells, X, Y, gone, plain, states } from '../src/logic.js';
const D = 100, OUT = 19; // casilla fuera del mapa: nadie la ocupa
export function fastPar(L, limit = 30000, trail = false) { // trail: devuelve también acts, [objeto, posición, casilla del personaje]
  const twin = L.objects.map((o, i) => o.type === 'box' && plain(o) ? L.objects.findIndex(q => q.type === 'box' && q.skin === o.skin && JSON.stringify(q.zone) === JSON.stringify(o.zone) && plain(q)) : i), same = twin.some((t, i) => t !== i), key = pos => { if (!same) return pos.join(); const q = pos.slice(); for (let i = 1; i < q.length; i++) for (let j = i; j > 0; j--) { if (twin[j] === j) break; let k = j - 1; while (k >= 0 && twin[k] !== twin[j]) k--; if (k < 0 || q[k] <= q[j]) break; [q[k], q[j]] = [q[j], q[k]]; j = k + 1; } return q.join(); }; // las cajas iguales son intercambiables
  const cfgs = new Map(), special = new Set([...L.plates, ...L.gates.flat()]); let count = 0;
  const get = s => { const id = key(s.pos) + '|' + s.key + '|' + s.broken.join(); let c = cfgs.get(id); if (!c) { c = { s: { pos: s.pos, key: s.key, broken: s.broken, ch: OUT }, seen: new Map(), fresh: [], m: null }; cfgs.set(id, c); } return c; };
  const par = new Map(), link = (q, ch, from) => { let m = par.get(q); if (!m) par.set(q, m = new Map()); m.set(ch, from); }; const s0 = initial(L); let layer = [[get(s0), s0.ch]]; layer[0][0].seen.set(s0.ch, 0);
  for (let cost = 0; layer.length; cost++) {
    const touched = new Set(), st = layer;
    while (st.length) {
      const [c, ch] = st.pop(); if (ch === L.goal) { const acts = []; for (let q = trail && par.get(c)?.get(ch); q; q = par.get(q[0])?.get(q[1])) if (q[2]) acts.unshift([q[2][0], q[2][1], q[1]]); return { par: cost, count, used: c.seen.get(ch), acts }; } if (++count > limit) return { fail: 'limit', count }; touched.add(c); c.fresh.push(ch);
      const s = { ...c.s, ch }, m = special.has(ch) ? solids(L, s) : (c.m ??= solids(L, c.s));
      for (const t of steps(L, s, ch, m)) { const n = afterStep(L, s, t.to), q = n.key === s.key && n.broken === s.broken && n.pos === s.pos ? c : get(n); if (!q.seen.has(t.to)) { q.seen.set(t.to, c.seen.get(ch)); if (trail) link(q, t.to, [c, ch]); st.push([q, t.to]); } }
    }
    const next = []; let c, bit, act; const add = (n, chs, from) => { const q = get(n); for (const ch of chs) if (!q.seen.has(ch)) { q.seen.set(ch, c.seen.get(from ?? ch) | bit); if (trail) link(q, ch, [c, from ?? ch, [act, n.pos[act]]]); next.push([q, ch]); } };
    for (c of touched) {
      const all = c.fresh; c.fresh = []; c.m = null; const spec = all.filter(ch => special.has(ch)), norm = spec.length ? all.filter(ch => !special.has(ch)) : all;
      L.objects.forEach((o, i) => {
        bit = 1 << i; act = i; const cur = c.s.pos[i], one = chs => { for (const ch of chs) { const s = { ...c.s, ch }; for (const p of options(L, s, i)) { const n = move(L, s, i, p); if (n) add(n, [n.ch], ch); } } }; one(spec); if (!norm.length) return;
        if (o.type === 'box' && !plain(o)) return one(norm); if (o.type === 'box') { if (gone(cur)) return; const s = c.s, free = norm.filter(ch => ch !== cur - D); if (!free.length) return; for (const p of options(L, s, i)) { const ok = free.filter(ch => o.float ? ch !== p : !(X(ch) === X(p) && Y(ch) <= Y(p))); if (ok.length) { if (o.boom) { const n = move(L, s, i, p); if (n) add(n, ok); } else { const pos = s.pos.slice(); pos[i] = p; add({ ...s, pos }, ok); } } } return; }
        const near = new Set(cells(o, cur).map(k => k - D)); for (const p of Array.from({ length: states(o) }, (_, q) => q)) for (const k of cells(o, p)) near.add(k); one(norm.filter(ch => near.has(ch)));
        const far = norm.filter(ch => !near.has(ch)); if (far.length) for (const p of options(L, c.s, i)) { const n = move(L, c.s, i, p); if (n) add(n, far); }
      });
    }
    layer = next;
  }
  return { fail: 'none', count };
}
