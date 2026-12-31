// Comprueba el nivel de comienzo manual y la copia de seguridad (guardar, perderlo todo y recuperar). SHOTS=<carpeta> guarda capturas
import { createRequire } from 'module';
import fs from 'fs';
import { LEVELS, BASE } from '../src/levels.js';
const { chromium } = createRequire('/')('playwright');
const url = process.env.URL || 'http://localhost:5201/', D = process.env.SHOTS, b = await chromium.launch(), KEY = 'pasito2d.v1';
let bad = 0;
const is = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'OK' : 'MAL', n, x); };
const best = n => Object.fromEntries(LEVELS.slice(0, n).map(l => [l.id, { score: 1500, stars: 2 }]));
const player = (id, name, n) => ({ id, name, char: 'paca', pace: 'medio', seen: n + 1, at: n, best: best(n) });
async function open(profiles, size = { width: 1180, height: 820 }) {
  const c = await b.newContext({ viewport: size, acceptDownloads: true }), p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
  await p.addInitScript(([k, d]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, d); }, [KEY, JSON.stringify({ v: 2, last: profiles[0]?.id || null, sound: false, profiles })]);
  await p.goto(url);
  await p.waitForFunction(() => document.body.dataset.screen);
  return p;
}
const data = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
const idle = p => p.waitForFunction(() => { const o = window.__pasito.over; return document.body.dataset.screen === 'map' && o.hero && !o.busy && !o.goal; }, null, { timeout: 20000 });
const snap = (p, n) => D ? p.screenshot({ path: `${D}/x_${n}.png` }) : null;

async function manual() {
  const p = await open([player('t', 'Leo', 3)]);
  await idle(p);
  await p.click('#me'); await p.click('[data-e]'); await p.waitForTimeout(400); await snap(p, 'editar');
  await p.click('#beg'); await p.click('[data-w="1"]'); await p.click('[data-n="4"]'); await snap(p, 'elegir');
  await p.click('.pick #yes');
  is('muestra el nivel elegido', /2-5/.test(await p.innerText('#bw')));
  is('sin guardar no cambia nada', Object.keys((await data(p)).profiles[0].best).length === 3);
  await p.click('#ok'); await idle(p);
  let q = (await data(p)).profiles[0];
  is('empieza en 2-5', q.at === 14 && q.seen === 15 && await p.evaluate(() => window.__pasito.over.seen) === 15, `${q.at} ${q.seen}`);
  is('conserva lo ya jugado', q.best['w1-1'].score === 1500 && q.best['w1-4'].skip === true && !q.best['w2-5']);
  await p.waitForTimeout(600); await snap(p, 'mapa');
  await p.click('#node'); await p.waitForFunction(() => window.__pasito.game?.live);
  is('entra en 2-5', /2-5/.test(await p.innerText('.ttl')));
  await p.click('#back'); await idle(p);
  await p.click('#me'); await p.click('[data-e]'); await p.click('#beg'); await p.click('[data-w="0"]'); await p.click('[data-n="1"]'); await p.click('.pick #yes'); await p.click('#ok'); await idle(p);
  q = (await data(p)).profiles[0];
  is('volver atrás no borra niveles jugados', ['w1-1', 'w1-2', 'w1-3'].every(k => q.best[k]?.score === 1500) && !q.best['w1-4'] && q.at === 1, JSON.stringify([q.at, q.seen]));
}

async function worlds() { // mundos de 20 niveles, y quien ya había terminado los 90 primeros
  const p = await open([{ ...player('t', 'Leo', 90), seen: 90, at: 89 }]);
  await p.waitForFunction(() => { const o = window.__pasito.over; return o.hero && !o.busy && o.seen === 91; }, null, { timeout: 20000 }); await p.waitForTimeout(900); await snap(p, 'mundo8');
  is('quien terminó los 90 niveles ve abierto el mundo 8', /8-1/.test(await p.innerText('#node')), await p.innerText('#node'));
  await p.click('#me'); await p.click('[data-e]'); is('hay cuatro dificultades', (await p.$$('.pace')).length === 4); await p.click('[data-p="extremo"]'); await p.waitForTimeout(300); await snap(p, 'extremo');
  await p.click('#beg'); is('hay doce mundos', (await p.$$('[data-w]')).length === 12); await p.click('[data-w="11"]'); is('el mundo 12 tiene 20 niveles', (await p.$$('[data-n]')).length === 20); await p.click('[data-n="19"]'); await snap(p, 'elegir12');
  is('al pasar a un mundo corto se queda dentro', await (async () => { await p.click('[data-w="0"]'); const a = await p.innerText('.pk'); await p.click('[data-w="11"]'); await p.click('[data-n="19"]'); return /1-10/.test(a); })());
  await p.click('.pick #yes'); await p.click('#ok'); await idle(p); await p.waitForTimeout(900); await snap(p, 'castillo12'); const q = (await data(p)).profiles[0]; is('empieza en 12-20 en Extremo', q.at === 189 && q.pace === 'extremo' && Object.keys(q.best).length === 189);
  await p.click('#node'); await p.waitForFunction(() => window.__pasito.game?.live, null, { timeout: 30000 }); await p.evaluate(() => { const g = window.__pasito.game; g.boss && (g.boss.off = true); g.win(); }); await p.waitForFunction(() => document.body.dataset.screen === 'win', null, { timeout: 20000 }); await p.waitForTimeout(900); await snap(p, 'final'); is('mensaje final', /12 mundos/.test(await p.innerText('body')));
}

async function fresh() {
  const p = await open([]);
  if (await p.$('#new')) await p.click('#new');
  await p.waitForSelector('#nm'); await p.fill('#nm', 'Mia');
  await p.click('#beg'); await p.click('[data-w="4"]'); await p.click('[data-n="9"]'); await p.click('.pick #yes'); await p.click('#ok'); await idle(p);
  const q = (await data(p)).profiles[0];
  is('jugador nuevo puede empezar en 5-10', q.at === 49 && Object.keys(q.best).length === 49);
}

async function copy() {
  const p = await open([player('a', 'Leo', 14), player('c', 'Mia', 4)]);
  await idle(p);
  is('se llama Trencaclosques', await p.title() === 'Trencaclosques');
  await p.click('#me'); await p.waitForTimeout(400); await snap(p, 'inicio');
  await p.click('#bak'); await snap(p, 'copia');
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('#sv')]), path = await f.path(), text = fs.readFileSync(path, 'utf8');
  is('crea el archivo', /^trencaclosques-copia-.*\.json$/.test(f.suggestedFilename()) && JSON.parse(text).profiles.length === 2, f.suggestedFilename());
  const file = s => ({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(s) });
  const n = await open([], { width: 820, height: 1180 });
  if (!await n.$('#bak')) await n.click('#back');
  await n.click('#bak');
  for (const [w, s] of [['texto', 'hola'], ['otro json', '{"a":1}'], ['nulo', 'null']]) {
    await n.setInputFiles('#fl', file(s)); await n.waitForTimeout(150);
    is(`rechaza un archivo que no es copia (${w})`, /no es una copia/.test(await n.innerText('#bm')) && !(await data(n)).profiles.length);
  }
  await n.setInputFiles('#fl', file(text)); await n.waitForFunction(() => /recuperados/.test(document.querySelector('#bm').textContent)); await snap(n, 'recuperada');
  const d = await data(n), leo = d.profiles.find(x => x.name === 'Leo');
  is('dispositivo vacío: recupera a los dos con sus puntos', d.profiles.length === 2 && leo.at === 14 && leo.seen === 15 && leo.best['w2-4'].score === 1500);
  const m = await open([{ ...player('a', 'Leo', 16), best: { ...best(16), 'w1-1': { score: 900, stars: 1 }, 'w1-2': { score: 3000, stars: 3 } } }]);
  await idle(m); await m.click('#me'); await m.click('#bak'); await m.setInputFiles('#fl', file(text)); await m.waitForFunction(() => /recuperados/.test(document.querySelector('#bm').textContent));
  const x = (await data(m)).profiles.find(y => y.id === 'a');
  is('copia antigua: se queda el mejor resultado y no se retrocede', x.best['w1-1'].score === 1500 && x.best['w1-2'].score === 3000 && x.seen === 17, JSON.stringify([x.seen]));
  await m.click('.veil #no'); await m.click('.person'); await idle(m);
  is('se puede jugar después', true);
}

await Promise.all([manual, fresh, worlds, copy].filter(f => !process.env.ONLY || process.env.ONLY === f.name).map(f => f().catch(e => { bad++; console.log('MAL', f.name, e.message.split('\n').slice(0, 3).join(' ')); })));
await b.close();
console.log(bad ? bad + ' fallos' : 'todo bien');
process.exit(bad ? 1 : 0);
