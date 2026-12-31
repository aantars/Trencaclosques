// Versión rápida del solucionador para generar niveles: agrupa todas las casillas a las que se puede llegar andando. Devuelve el ideal y, en used, los objetos que mueve una solución ideal (un bit por objeto)
import { initial, solids, steps, afterStep, move, options, cells, X, Y, gone, plain, states } from '../src/logic.js';
const D = 100, OUT = 19; // casilla fuera del mapa: nadie la ocupa
export function fastPar(L, limit = 30000) {
  const cfgs = new Map(), special = new Set([...L.plates, ...L.gates.flat()]); let count = 0;
  const get = s => { const id = s.pos.join() + '|' + s.key + '|' + s.broken.join(); let c = cfgs.get(id); if (!c) { c = { s: { pos: s.pos, key: s.key, broken: s.broken, ch: OUT }, seen: new Map(), fresh: [], m: null }; cfgs.set(id, c); } return c; };
  const s0 = initial(L); let layer = [[get(s0), s0.ch]]; layer[0][0].seen.set(s0.ch, 0);
  for (let cost = 0; layer.length; cost++) {
    const touched = new Set(), st = layer;
    while (st.length) {
      const [c, ch] = st.pop(); if (ch === L.goal) return { par: cost, count, used: c.seen.get(ch) }; if (++count > limit) return { fail: 'limit', count }; touched.add(c); c.fresh.push(ch);
      const s = { ...c.s, ch }, m = special.has(ch) ? solids(L, s) : (c.m ??= solids(L, c.s));
      for (const t of steps(L, s, ch, m)) { const n = afterStep(L, s, t.to), q = n.key === s.key && n.broken === s.broken && n.pos === s.pos ? c : get(n); if (!q.seen.has(t.to)) { q.seen.set(t.to, c.seen.get(ch)); st.push([q, t.to]); } }
    }
    const next = []; let c, bit; const add = (n, chs, from) => { const q = get(n); for (const ch of chs) if (!q.seen.has(ch)) { q.seen.set(ch, c.seen.get(from ?? ch) | bit); next.push([q, ch]); } };
    for (c of touched) {
      const all = c.fresh; c.fresh = []; c.m = null; const spec = all.filter(ch => special.has(ch)), norm = spec.length ? all.filter(ch => !special.has(ch)) : all;
      L.objects.forEach((o, i) => {
        bit = 1 << i; const cur = c.s.pos[i], one = chs => { for (const ch of chs) { const s = { ...c.s, ch }; for (const p of options(L, s, i)) { const n = move(L, s, i, p); if (n) add(n, [n.ch], ch); } } }; one(spec); if (!norm.length) return;
        if (o.type === 'box' && !plain(o)) return one(norm); if (o.type === 'box') { if (gone(cur)) return; const s = c.s, free = norm.filter(ch => ch !== cur - D); if (!free.length) return; for (const p of options(L, s, i)) { const ok = free.filter(ch => o.float ? ch !== p : !(X(ch) === X(p) && Y(ch) <= Y(p))); if (ok.length) { if (o.boom) { const n = move(L, s, i, p); if (n) add(n, ok); } else { const pos = s.pos.slice(); pos[i] = p; add({ ...s, pos }, ok); } } } return; }
        const near = new Set(cells(o, cur).map(k => k - D)); for (const p of Array.from({ length: states(o) }, (_, q) => q)) for (const k of cells(o, p)) near.add(k); one(norm.filter(ch => near.has(ch)));
        const far = norm.filter(ch => !near.has(ch)); if (far.length) for (const p of options(L, c.s, i)) { const n = move(L, c.s, i, p); if (n) add(n, far); }
      });
    }
    layer = next;
  }
  return { fail: 'none', count };
}
