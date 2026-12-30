// Perfiles, progreso y puntuaciones. Todo queda guardado en el propio dispositivo.
const KEY = 'pasito2d.v1'; let data = { profiles: [], last: null, sound: true };
try { data = { ...data, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* sin almacenamiento: se juega en memoria */ }
// v2: los niveles superados en la primera versión (3 niveles) pasan a ser los primeros del mapa, con sus puntos y estrellas
if (!(data.v >= 2)) { for (const p of data.profiles) { const o = ['l1', 'l2', 'l3'].filter(k => p.best?.[k]); p.old = p.best; p.best = {}; o.forEach((k, i) => { p.best[`w1-${i + 1}`] = p.old[k]; }); p.seen = o.length + 1; p.at = o.length; } data.v = 2; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
save(); // deja escrita la migración
try { navigator.storage?.persist?.(); } catch { /* opcional */ }
export const store = {
  get profiles() { return data.profiles; }, get sound() { return data.sound; }, set sound(v) { data.sound = v; save(); },
  get current() { return data.profiles.find(p => p.id === data.last) || null; },
  select(id) { data.last = id; save(); },
  add({ name, char, pace }) { const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, char, pace, best: {}, seen: 1, at: 0 }; data.profiles.push(p); data.last = p.id; save(); return p; },
  update(id, patch) { Object.assign(data.profiles.find(p => p.id === id), patch); save(); },
  remove(id) { data.profiles = data.profiles.filter(p => p.id !== id); if (data.last === id) data.last = null; save(); },
  record(p, level, r) { const o = p.best[level]; const rec = !o || r.score > o.score; p.best[level] = { score: Math.max(r.score, o?.score || 0), stars: Math.max(r.stars, o?.stars || 0), moves: Math.min(r.moves, o?.moves ?? 1e9), pace: rec ? r.pace : o.pace }; save(); return rec && !!o; },
  total: p => Object.values(p.best).reduce((a, b) => a + b.score, 0), stars: p => Object.values(p.best).reduce((a, b) => a + b.stars, 0),
};
// Llegar da 1000. Suman la economía de movimientos, la rapidez y acertar a la primera. Medio multiplica x1,25 y drástico x1,5.
export const MULT = { suave: 1, medio: 1.25, drastico: 1.5 };
export function score({ moves, par, time, target, tries, pace }) {
  const m = Math.max(0, 500 - 100 * Math.max(0, moves - par)), t = Math.round(Math.max(0, Math.min(1, 2 - time / target)) * 300), a = tries <= 1 ? 300 : tries === 2 ? 150 : 0;
  const mult = MULT[pace] || 1;
  return { base: 1000, m, t, a, mult, moves, pace, score: Math.round((1000 + m + t + a) * mult), stars: 1 + (moves <= par ? 1 : 0) + (tries <= 1 ? 1 : 0) };
}
