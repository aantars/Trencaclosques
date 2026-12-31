// Comprueba que la animación de cada objeto nuevo completa su bucle dos veces sin caerse. SHOTS=<carpeta> guarda fotogramas
import { createRequire } from 'module'; import { INTRO, LEVELS } from '../src/levels.js';
const { chromium } = createRequire('/')('playwright');
const url = process.env.URL || 'http://localhost:5201/', D = process.env.SHOTS, b = await chromium.launch();
const N = { ...INTRO, boss: 9 }; if (process.env.ONLY) for (const k in N) if (!process.env.ONLY.split(',').includes(k)) delete N[k];
const seen = {};
let bad = 0;

async function job(n) {
  const c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true }), p = await c.newPage(), errs = [], max = {};
  p.on('pageerror', e => errs.push(e.message));
  const best = Object.fromEntries(LEVELS.slice(0, n).map(l => [l.id, { score: 1500, stars: 2 }]));
  await p.addInitScript(d => localStorage.setItem('pasito2d.v1', d), JSON.stringify({ v: 2, last: 't', sound: false, profiles: [{ id: 't', name: 'Leo', char: 'paca', pace: 'medio', seen: n + 1, at: n, best }] }));
  await p.goto(url);
  await p.waitForFunction(() => window.__pasito?.over.hero);
  await p.evaluate(i => { window.__pasito.play(i); }, n);
  await p.waitForSelector('#info canvas');
  const t0 = Date.now();
  for (let k = 0; Date.now() - t0 < 45000; k++) {
    await p.waitForTimeout(700);
    const s = await p.evaluate(() => window.__pasito.demos.map(d => ({ k: d.kind, w: d.wins, dead: !!d.dead, tries: d.G?.tries || 1, inside: (() => { const a = d.c.getBoundingClientRect(), i = document.getElementById('info').getBoundingClientRect(); return a.width > 100 && a.top >= i.top && a.bottom <= i.bottom && a.left >= i.left && a.right <= i.right && [...document.querySelectorAll('#info canvas')].every(o => o === d.c || o.getBoundingClientRect().top >= a.bottom || o.getBoundingClientRect().bottom <= a.top); })() })));
    for (const q of s) { const m = max[q.k] ??= { w: 0, fall: 0 }; m.w = q.w; m.dead = q.dead; m.fall = Math.max(m.fall, q.tries - q.w - 1); if (!q.inside) m.out = 1; }
    if (D && k < 14) for (const h of await p.$$('#info canvas')) await h.screenshot({ path: `${D}/d_${await h.getAttribute('data-k')}_${String(k).padStart(2, '0')}.png` });
    if (D && k === 3) await p.screenshot({ path: `${D}/i_${n}.png` });
    if (s.length && s.every(q => q.w >= 2)) break;
  }
  for (const [q, m] of Object.entries(max)) {
    seen[q] = 1;
    const ok = m.w >= 2 && !m.dead && !m.fall && !m.out && !errs.length;
    if (!ok) bad++;
    console.log(ok ? 'OK' : 'MAL', q, `nivel ${n}`, `bucles ${m.w}`, m.fall ? `caídas ${m.fall}` : '', m.dead ? 'no arranca' : '', m.out ? 'fuera de la tarjeta' : '', errs[0] || '');
  }
  await p.tap('#info');
  if (await p.evaluate(() => window.__pasito.demos.length)) { bad++; console.log('MAL sigue activa al cerrar', n); }
  await c.close();
}

const queue = [...new Set(Object.values(N))];
await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await job(queue.shift()); }));
for (const k in N) if (!seen[k]) { bad++; console.log('MAL no aparece', k); }
await b.close();
console.log(bad ? bad + ' fallos' : 'todo bien');
process.exit(bad ? 1 : 0);
