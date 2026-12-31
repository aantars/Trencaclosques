// El jefe busca un objeto que mover sin dejar nunca el puzzle sin solución
import { compile, solve, move, options } from './logic.js';
let L, id; onmessage = ({ data: { key, def, s } }) => {
  if (key !== id) { L = compile(def); id = key; } const a = solve(L, s, 25000); let out = null;
  if (a.par !== undefined) { const c = L.objects.flatMap((o, i) => o.type === 'ghost' || o.type === 'cycle' || o.boom || o.once ? [] : options(L, s, i).map(p => [i, p])).sort(() => Math.random() - .5); for (const [i, p] of c.slice(0, 8)) { const n = move(L, s, i, p); if (!n || n.ch !== s.ch) continue; const r = solve(L, n, 25000); if (r.par > 0) { out = { i, p, extra: Math.max(0, r.par - a.par) }; break; } } }
  postMessage({ s: JSON.stringify(s), out });
};
