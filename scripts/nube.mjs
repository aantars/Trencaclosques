// Comprueba la copia automática contra una base de datos simulada. Antes: VITE_NUBE=https://nube.test npx vite build --outDir <carpeta>. Uso: node scripts/nube.mjs <carpeta>
import { createRequire } from 'module';
import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/')('playwright');
const dir = process.argv[2], D = process.env.SHOTS, KEY = 'pasito2d.v1', T = { html: 'text/html', js: 'text/javascript', css: 'text/css' }, db = {};
let bad = 0;
const is = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'OK' : 'MAL', n, x); };
const srv = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0].slice(1) || 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise(r => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
const best = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [`w${Math.floor(i / 10) + 1}-${i % 10 + 1}`, { score: 1500, stars: 2, moves: 3, pace: 'suave' }]));
const player = (id, name, n) => ({ id, name, char: 'paca', pace: 'suave', seen: n + 1, at: n, best: best(n) });
async function open(profiles) {
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' }), p = await c.newPage();
  p.net = true;
  p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
  await p.route('https://nube.test/**', async r => { // imita Firebase con las reglas de firebase-reglas.json
    if (!p.net) return r.abort();
    const q = r.request(), k = /^\/copias\/([A-Z0-9]{12})\.json$/.exec(new URL(q.url()).pathname)?.[1], h = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,PUT,DELETE' };
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: h });
    if (!k) return r.fulfill({ status: 401, headers: h, body: '{"error":"Permission denied"}' });
    if (q.method() === 'PUT') { const v = JSON.parse(q.postData()); if (typeof v !== 'string' || v.length >= 200000) return r.fulfill({ status: 401, headers: h, body: '{}' }); db[k] = v; }
    if (q.method() === 'DELETE') delete db[k];
    return r.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify(db[k] ?? null) });
  });
  await p.addInitScript(([k, d]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, d); }, [KEY, JSON.stringify({ v: 2, last: profiles[0]?.id || null, sound: false, profiles })]);
  await p.goto(url); await p.waitForFunction(() => document.body.dataset.screen);
  return p;
}
const data = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
const idle = p => p.waitForFunction(() => { const o = window.__pasito.over; return document.body.dataset.screen === 'map' && o.hero && !o.busy && !o.goal; }, null, { timeout: 25000 });
const until = async (f, t = 9000) => { const e = Date.now() + t; while (Date.now() < e) { if (await f()) return true; await new Promise(r => setTimeout(r, 150)); } return false; };
const cloud = c => { const d = JSON.parse(db[c]); return Object.fromEntries(d.profiles.map(p => [p.name, Object.values(p.best).filter(x => !x.skip).length])); };
const snap = (p, n) => D ? p.screenshot({ path: `${D}/n_${n}.png` }) : null;
const win = async p => { await idle(p); await p.click('#node'); await p.waitForFunction(() => window.__pasito.game?.live, null, { timeout: 15000 }); if (await p.$('#info')) await p.click('#info'); await p.evaluate(() => { const g = window.__pasito.game; g.live = false; g.hooks.win(); }); await p.waitForFunction(() => document.body.dataset.screen === 'win'); };

try {
  const p = await open([player('a', 'Leo', 3), player('c', 'Mia', 1)]);
  await idle(p); await p.click('#me'); await p.click('#bak'); await snap(p, 'activar');
  is('sin activar no se envía nada', !Object.keys(db).length);
  await p.click('#act'); await p.waitForSelector('.code'); await snap(p, 'codigo');
  const shown = await p.innerText('.code'), code = shown.replace(/-/g, '');
  is('da un código y guarda la primera copia', /^(\w{4}-){2}\w{4}$/.test(shown) && cloud(code).Leo === 3 && cloud(code).Mia === 1);
  await p.click('.veil #no'); await p.click('.person'); await win(p);
  is('al superar un nivel se guarda sola', await until(() => cloud(code).Leo === 4)); await snap(p, 'nivel');
  p.net = false; await p.click('#map'); await win(p); await p.waitForTimeout(2500);
  is('sin internet no molesta y queda pendiente', cloud(code).Leo === 4 && !!(await data(p)).cloud.dirty && Object.keys((await data(p)).profiles[0].best).length === 5);
  p.net = true; await p.reload(); is('al volver internet se guarda', await until(() => cloud(code).Leo === 5) && await until(async () => !(await data(p)).cloud.dirty));

  const n = await open([]); // iPad recién reinstalado
  if (!await n.$('#bak')) await n.click('#back');
  await n.click('#bak'); await snap(n, 'recuperar');
  await n.fill('#cd', 'ABC'); await n.click('#join'); is('avisa de un código mal escrito', await until(async () => /12 letras/.test(await n.innerText('#bm'))));
  await n.fill('#cd', 'AAAA-BBBB-CCCC'); await n.click('#join'); is('avisa de un código sin copia', await until(async () => /No hay ninguna copia/.test(await n.innerText('#bm'))));
  await n.fill('#cd', shown.toLowerCase()); await n.click('#join'); await n.waitForSelector('.code');
  const d = await data(n), leo = d.profiles.find(x => x.name === 'Leo');
  is('tras reinstalar vuelve todo con el código', d.profiles.length === 2 && leo.at === 5 && leo.seen === 6 && leo.best['w1-1'].score === 1500);
  await n.click('.veil #no'); await n.click('.person'); await win(n); is('y sigue guardando en la misma copia', await until(() => cloud(code).Leo === 6));
  await n.click('#map'); await idle(n); is('el tramo nuevo del mapa sigue funcionando', await n.evaluate(() => window.__pasito.over.seen) === 7);

  await idle(p); await p.click('#me'); await p.click('[data-e="c"]'); await p.click('#del'); await p.click('.veil #yes');
  is('borrar un jugador lo quita también de la copia', await until(() => !('Mia' in cloud(code))));
  is('dos dispositivos se unen sin perder niveles', cloud(code).Leo === 6 && Object.keys((await data(p)).profiles[0].best).length === 6);
  await p.waitForTimeout(400); if (!await p.$('#bak')) await p.click('#me');
  await p.click('#bak'); await p.click('#off'); await p.locator('.veil #yes').click(); await p.waitForSelector('#act');
  is('desactivar borra la copia y conserva los avances', !(code in db) && Object.keys((await data(p)).profiles[0].best).length === 6);
} catch (e) { bad++; console.log('MAL', e.message.split('\n').slice(0, 4).join(' ')); }
await b.close(); srv.close();
console.log(bad ? bad + ' fallos' : 'todo bien');
process.exit(bad ? 1 : 0);
