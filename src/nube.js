// Copia automática por internet (opcional). Cada familia tiene un código secreto; sin él no se puede leer ni escribir su copia.
// Guarda en una base de datos en tiempo real de Firebase, por HTTP y sin librerías. Las reglas están en firebase-reglas.json.
import { store } from './store.js';
const BASE = (import.meta.env.VITE_NUBE || '').replace(/\/$/, ''); // dirección de la base de datos; vacía = función oculta
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let opts = null, timer = 0, running = null, told = () => { };
const at = c => `${BASE}/copias/${c}.json`;
async function call(c, method = 'GET', body) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
  try { const r = await fetch(at(c), { method, body, signal: stop.signal, cache: 'no-store' }); if (!r.ok) throw Error('http ' + r.status); return await r.json(); } finally { clearTimeout(t); }
}
async function push() { // une lo que haya en internet con lo de aquí y guarda el resultado; si no hay conexión, queda pendiente
  const code = store.cloud.code; if (!code) return false;
  const old = await call(code); if (store.cloud.code !== code) return false;
  if (typeof old === 'string') store.restore(old, opts, true);
  const stamp = store.cloud.dirty; await call(code, 'PUT', JSON.stringify(store.dump()));
  if (store.cloud.code === code) store.setCloud({ last: Date.now(), dirty: store.cloud.dirty === stamp ? 0 : store.cloud.dirty });
  return true;
}
export const nube = {
  ready: !!BASE, pretty: c => c.match(/.{1,4}/g).join('-'),
  clean: s => s.toUpperCase().replace(/[^A-Z0-9]/g, ''),
  init(o) {
    if (!BASE) return; opts = o; const go = () => { if (store.cloud.dirty) this.sync(); };
    store.onChange = () => { if (!store.cloud.code) return; store.setCloud({ dirty: Math.max(Date.now(), (store.cloud.dirty || 0) + 1) }); clearTimeout(timer); timer = setTimeout(go, 1200); };
    addEventListener('online', go); document.addEventListener('visibilitychange', go); setInterval(go, 60000); go();
  },
  onSync(f) { told = f; },
  async sync() {
    if (running) return running; clearTimeout(timer);
    running = push().catch(() => false); const ok = await running; running = null; told(ok); return ok;
  },
  async start() { // activar en este dispositivo
    const code = [...crypto.getRandomValues(new Uint32Array(12))].map(n => ABC[n % ABC.length]).join('');
    await call(code, 'PUT', JSON.stringify(store.dump())); store.setCloud({ code, last: Date.now(), dirty: 0 }); return code;
  },
  async join(text) { // recuperar con el código y seguir guardando en la misma copia
    const code = this.clean(text); if (code.length !== 12 || [...code].some(c => !ABC.includes(c))) throw Error('codigo');
    const old = await call(code); if (typeof old !== 'string') throw Error('vacio');
    const n = store.restore(old, opts); store.setCloud({ code, last: Date.now(), dirty: Date.now() }); this.sync(); return n;
  },
  async stop() { await running; await call(store.cloud.code, 'DELETE'); store.setCloud({ code: null, last: 0, dirty: 0 }); },
};
