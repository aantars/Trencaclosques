// Perfiles, progreso y puntuaciones. Todo queda guardado en el propio dispositivo.
const KEY = 'pasito2d.v1'; let data = { profiles: [], last: null, sound: true };
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* sin almacenamiento: se juega en memoria */ }
// v2: los niveles superados en la primera versión (3 niveles) pasan a ser los primeros del mapa, con sus puntos y estrellas
if (!(data.v >= 2)) { for (const p of data.profiles) { const o = ['l1', 'l2', 'l3'].filter(k => p.best?.[k]); p.old = p.best; p.best = {}; o.forEach((k, i) => { p.best[`w1-${i + 1}`] = p.old[k]; }); p.seen = o.length + 1; p.at = o.length; } data.v = 2; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
save(); // deja escrita la migración
const fix = (p, ids) => { let n = 0; while (n < ids.length && p.best[ids[n]]) n++; p.seen = Math.min(ids.length, n + 1); };
const changed = () => { save(); store.onChange(); };
export const store = {
  onChange() { }, // la copia automática se engancha aquí: avisa cuando hay avances o jugadores nuevos que guardar
  get cloud() { return data.cloud || {}; }, setCloud(o) { data.cloud = { ...data.cloud, ...o }; save(); },
  get profiles() { return data.profiles; }, get sound() { return data.sound; }, set sound(v) { data.sound = v; save(); },
  get current() { return data.profiles.find(p => p.id === data.last) || null; },
  select(id) { data.last = id; save(); },
  add({ name, char, pace }) { const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, char, pace, best: {}, seen: 1, at: 0 }; data.profiles.push(p); data.last = p.id; changed(); return p; },
  update(id, patch) { Object.assign(data.profiles.find(p => p.id === id), patch); if ('name' in patch) changed(); else save(); },
  remove(id) { data.gone = [...(data.gone || []), id].slice(-50); data.profiles = data.profiles.filter(p => p.id !== id); if (data.last === id) data.last = null; changed(); },
  record(p, level, r) { const o = p.best[level]; const rec = !o || r.score > o.score, real = !!o && !o.skip; p.best[level] = { score: Math.max(r.score, o?.score || 0), stars: Math.max(r.stars, o?.stars || 0), moves: Math.min(r.moves, o?.moves ?? 1e9), pace: rec ? r.pace : o.pace }; changed(); return rec && real; },
  // Punto de comienzo manual: los niveles anteriores quedan abiertos, sin puntos. Nunca borra un nivel jugado de verdad.
  setStart(p, n, ids) { const last = ids.findLastIndex(k => p.best[k] && !p.best[k].skip); ids.forEach((k, i) => { if (i < n && !p.best[k]) p.best[k] = { score: 0, stars: 0, skip: true }; else if (i >= n && i > last && p.best[k]?.skip) delete p.best[k]; }); fix(p, ids); p.at = n; changed(); },
  get backup() { return data.backup || 0; },
  persist() { navigator.storage?.persist?.().catch(() => { }); }, // pide al navegador que no borre los datos por falta de espacio
  dump() { return JSON.stringify({ app: 'trencaclosques', v: 2, date: new Date().toISOString(), profiles: data.profiles }); }, backedUp() { data.backup = Date.now(); save(); },
  // Une una copia con lo que ya hay: en cada nivel se queda el mejor resultado. En silencio (copia automática) no mueve al personaje ni devuelve jugadores borrados aquí
  restore(text, { ids, chars, paces }, quiet) {
    const d = JSON.parse(text); if (d?.app !== 'trencaclosques' || !Array.isArray(d.profiles)) throw Error('formato'); const num = (v, m) => Math.max(0, Math.min(m, Math.round(+v) || 0)); let n = 0;
    for (const q of d.profiles.slice(0, 50)) { if (!q || !/^\w{1,40}$/.test(q.id) || (quiet && data.gone?.includes(q.id))) continue; let more = !quiet, p = data.profiles.find(x => x.id === q.id); if (!p) { p = { id: q.id, name: String(q.name || 'Jugador').slice(0, 12), char: chars.includes(q.char) ? q.char : chars[0], pace: paces.includes(q.pace) ? q.pace : paces[0], best: {}, seen: 1, at: 0 }; data.profiles.push(p); more = true; } if (data.gone) data.gone = data.gone.filter(x => x !== q.id); n++; for (const k of ids) { const b = q.best?.[k], o = p.best[k]; if (!b) continue; if (!o) more = true; if (b.skip) { if (!o) p.best[k] = { score: 0, stars: 0, skip: true }; continue; } const r = { score: num(b.score, 9999), stars: num(b.stars, 3), moves: num(b.moves, 9999), pace: paces.includes(b.pace) ? b.pace : 'suave' }; if (!o || o.skip || r.score > o.score) p.best[k] = { ...r, stars: Math.max(r.stars, o?.stars || 0) }; } if (more) fix(p, ids); if (!quiet) p.at = p.seen - 1; }
    if (quiet) save(); else changed(); return n;
  },
  total: p => Object.values(p.best).reduce((a, b) => a + b.score, 0), stars: p => Object.values(p.best).reduce((a, b) => a + b.stars, 0),
};
// Llegar da 1000. Suman la economía de movimientos, la rapidez y acertar a la primera. Medio multiplica x1,25 y drástico x1,5.
export const MULT = { suave: 1, medio: 1.25, drastico: 1.5 };
export function score({ moves, par, time, target, tries, pace }) {
  const m = Math.max(0, 500 - 100 * Math.max(0, moves - par)), t = Math.round(Math.max(0, Math.min(1, 2 - time / target)) * 300), a = tries <= 1 ? 300 : tries === 2 ? 150 : 0;
  const mult = MULT[pace] || 1;
  return { base: 1000, m, t, a, mult, moves, pace, score: Math.round((1000 + m + t + a) * mult), stars: 1 + (moves <= par ? 1 : 0) + (tries <= 1 ? 1 : 0) };
}
