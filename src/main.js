import '@fontsource-variable/baloo-2/wght.css'; import './style.css';
import { WORLDS, LEVELS, news, infoText, target } from './levels.js'; import { Overworld } from './overworld.js'; import { SPR } from './art.js'; import { BOSS } from './art-mundos.js';
import { store, score, MULT } from './store.js'; import { sfx, unlock } from './audio.js'; import { Game } from './game.js';
import { canvas, V, measure } from './stage.js'; import { TOONS, frame, wrap } from './toons.js';
const CHARS = Object.keys(TOONS), BG = { nyac: '#ffd6e8', mogu: '#ffe48a', paca: '#a8e6df', siesta: '#ffc9a8', cuac: '#a9d4ff', nico: '#c9efb0', bip: '#ffd0c2', luna: '#d9ccff' };
const $ = (s, r = document) => r.querySelector(s), ui = $('#ui'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const NAMES = TOONS;
const PACE = { suave: ['Suave', 'Crece poco a poco y los castillos no tienen jefe.'], medio: ['Medio', 'Más piezas y jefes en los castillos. Puntos ×1,25.'], drastico: ['Drástico', 'Piezas falsas, huecos enormes y jefes sin piedad. Puntos ×1,5.'] };
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = { back: svg('<path d="M15 5l-7 7 7 7"/>'), redo: svg('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5"/>'), aid: svg('<path d="M12 3v18M3 12h18M9 5.500L12 2.500l3 3M9 18.500l3 3 3-3M5.500 9L2.500 12l3 3M18.500 9l3 3-3 3"/>'), info: svg('<circle cx="12" cy="12" r="9.500"/><path d="M12 11v6M12 7.200v.1"/>'), play: svg('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'), on: svg('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'), off: svg('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'), cup: svg('<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.3 4.6 3.6 5M16 6h3.500c0 3-1.300 4.600-3.600 5M12 14v4M8.500 20h7"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), gear: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), lock: svg('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), swap: svg('<path d="M7 4L3.500 7.500 7 11M4 7.500h14M17 13l3.500 3.500L17 20M20 16.500H6"/>') };
const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.300.9-4.600 4.400 1.100 6.300L12 17.200l-5.600 3 1.100-6.300L2.900 9.500l6.300-.9z"/></svg>`, stars = n => `<span class="stars" role="img" aria-label="${n} de 3 estrellas">${[0, 1, 2].map(i => star(i < n)).join('')}</span>`;
let game = null, screen_ = '', offline = false, token = 0;
const fmt = n => n.toLocaleString('es-ES'), clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const show = (name, html) => { screen_ = name; document.body.dataset.screen = name; ui.innerHTML = html; };
const on = (sel, f) => ui.querySelectorAll(sel).forEach(e => e.addEventListener('click', () => { sfx.ui(); f(e.dataset, e); }));
const say = t => { let e = $('#say'); if (!e) { e = document.createElement('div'); e.id = 'say'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 4600); };
const hush = () => $('#say')?.classList.remove('on');

async function load(def, pace, char) { const t = ++token; const g = await Game.create(def, pace, char, { change: hud, win: finish, say }); if (t !== token) { g.dispose(); return null; } game?.dispose(); game = g; return g; }
// Menú: el personaje elegido, en grande, delante del mundo por el que vas
const hero = { name: null, t: 0, clip: 'idle', at: 0 }, over = new Overworld();
function wear(char) { if (hero.name !== char) { hero.name = char; hero.clip = 'win'; hero.t = 0; } }
const thumbs = {}, face = (c, s = '') => `<span class="face ${s}" style="background:${BG[c]}"><img alt="${NAMES[c]}" src="${thumbs[c] ??= 'data:image/svg+xml,' + encodeURIComponent(wrap(frame(c, 'idle', .1), [10, -22, 224, 224], 224, 224))}"></span>`;
const off = () => `<p class="offline ${offline ? 'ok' : ''}">${offline ? 'Listo para jugar sin internet' : 'Todo se guarda en este dispositivo'}</p>`;

function home() {
  const ps = store.profiles; hush(); show('home', `<section class="side"><h1>Pasito</h1><p class="lead">${ps.length ? 'Cada jugador tiene su propio mapa, sus estrellas y sus puntos.' : 'Mueve los trastos, abre camino y no te caigas al pringue.'}</p>${ps.length ? `<h2>¿Quién juega?</h2><div class="who">${ps.map(p => `<div class="prow ${p.id === store.current?.id ? 'now' : ''}"><button class="person" data-id="${p.id}">${face(p.char)}<span><b>${esc(p.name)}</b><small>${passed(p)} niveles · ${store.stars(p)} estrellas · ${PACE[p.pace][0]}</small></span><u>${I.play}Jugar</u></button><button class="ico" data-e="${p.id}" aria-label="Editar a ${esc(p.name)}">${I.gear}</button></div>`).join('')}</div>` : ''}<div class="row"><button class="${ps.length ? 'soft' : 'main'}" id="new">${I.plus}Nuevo jugador</button>${ps.length ? `<button class="soft" id="cup">${I.cup}Clasificación</button>` : ''}</div>${off()}</section>`);
  on('.person', d => { store.select(d.id); map(); }); on('[data-e]', d => edit(store.profiles.find(p => p.id === d.e))); on('#new', () => edit()); on('#cup', () => board(home)); away(store.current?.char || ps[0]?.char || 'nyac');
}
function edit(p) {
  let char = p?.char || CHARS.find(c => !store.profiles.some(q => q.char === c)) || 'nyac', pace = p?.pace || 'suave', name = p?.name || '';
  show('edit', `<section class="side form"><header><button class="ico" id="back" aria-label="Volver">${I.back}</button><h2>${p ? 'Tu jugador' : 'Nuevo jugador'}</h2></header><label for="nm">Nombre</label><input id="nm" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Escribe tu nombre" value="${esc(name)}"><h3>Personaje</h3><div class="chars">${CHARS.map(c => `<button class="char" data-c="${c}" aria-pressed="${c === char}">${face(c, 'big')}<b>${NAMES[c]}</b></button>`).join('')}</div><h3>¿Cómo sube la dificultad?</h3><div class="paces">${Object.entries(PACE).map(([k, v]) => `<button class="pace" data-p="${k}" aria-pressed="${k === pace}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div><div class="row foot">${p ? '<button class="warn" id="del">Borrar</button>' : ''}<button class="main" id="ok">${p ? 'Guardar' : 'Empezar'}</button></div></section>`);
  const press = (s, k, v) => ui.querySelectorAll(s).forEach(e => e.setAttribute('aria-pressed', e.dataset[k] === v));
  on('.char', d => { char = d.c; press('.char', 'c', char); wear(char); }); on('.pace', d => { pace = d.p; press('.pace', 'p', pace); }); on('#back', home);
  $('#nm').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  on('#ok', () => { name = $('#nm').value.trim() || NAMES[char]; if (p) store.update(p.id, { name, char, pace }); else store.add({ name, char, pace }); p && p.id !== store.current?.id ? home() : map(); });
  on('#del', () => ask(`¿Borrar a ${esc(p.name)}?`, 'Se perderán sus estrellas y puntuaciones.', 'Borrar', () => { store.remove(p.id); home(); })); away(char);
}
function ask(t, s, yes, f) { const d = document.createElement('div'); d.className = 'veil'; d.innerHTML = `<div class="card ask" role="dialog" aria-modal="true"><h2>${t}</h2><p>${s}</p><div class="row"><button class="soft" id="no">Cancelar</button><button class="warn" id="yes">${yes}</button></div></div>`; ui.append(d); $('#no', d).onclick = () => { sfx.ui(); d.remove(); }; $('#yes', d).onclick = () => { sfx.ui(); d.remove(); f(); }; $('#no', d).focus(); }
function away(char) { dropGame(); over.close(); wear(char); } // pantallas de menú: el mapa queda desenfocado detrás
function dropGame() { token++; game?.dispose(); game = null; }
const passed = p => { let n = 0; while (n < LEVELS.length && p.best[LEVELS[n].id]) n++; return n; }, starsIn = (p, w) => LEVELS.filter(l => l.wi === w).reduce((a, l) => a + (p.best[l.id]?.stars || 0), 0);
function map() {
  const p = store.current; if (!p) return home(); hush(); dropGame(); measure(); const done = passed(p); over.stars = n => p.best[LEVELS[n].id]?.stars || 0;
  show('map', `<div class="top"><button class="grp me" id="me" aria-label="Cambiar de jugador">${face(p.char)}<span><b>${esc(p.name)}</b><small>${fmt(store.total(p))} puntos · ${PACE[p.pace][0]}</small></span><u>${I.swap}Jugadores</u></button><div class="grp ban" id="ban"></div><div class="grp"><button class="ico" id="cup" aria-label="Clasificación">${I.cup}</button><button class="ico" id="snd" aria-label="Sonido">${store.sound ? I.on : I.off}</button></div></div><button class="node" id="node" hidden></button>`);
  on('#me', home); on('#cup', () => board(map)); on('#snd', (_, e) => { store.sound = !store.sound; e.innerHTML = store.sound ? I.on : I.off; });
  let sel = null; $('#node').onclick = () => { if (sel !== null && !over.busy) enter(sel); };
  over.open(p, done, { reveal: true, onSeen: (seen, at) => store.update(p.id, { seen, at }), onWorld: w => { const b = $('#ban'); if (b) b.innerHTML = `<small>Mundo ${w + 1}</small><b>${WORLDS[w].name}</b><em>${star(true)}${starsIn(p, w)} de 30</em>`; },
    onNode: n => { sel = n; const e = $('#node'); if (!e) return; e.hidden = n === null; if (n === null) return; const l = LEVELS[n], r = p.best[l.id]; e.innerHTML = `<i>${l.tag}</i><span><b>${l.name}</b>${r ? `${stars(r.stars)}<small>${fmt(r.score)} puntos</small>` : `<small>${l.castle ? 'Castillo del mundo' : 'Sin superar'}</small>`}</span><u>${I.play}Jugar</u>`; } });
}
async function tapMap(x, y) { const n = over.up(x, y); if (n === null) return; if (n >= over.seen) { sfx.no(); return say(`Primero supera el nivel ${LEVELS[over.seen - 1].tag}.`); } sfx.ui(); if (await over.go(n) !== null && screen_ === 'map') enter(n); }
const iris = $('#iris'); let entering = false;
async function enter(n) { if (entering) return; entering = true; store.update(store.current.id, { at: n }); const [x, y] = over.node(n); iris.style.left = x + 'px'; iris.style.top = y + 'px'; iris.className = 'shut'; sfx.gate(); await new Promise(r => setTimeout(r, 480)); await play(n); iris.style.left = iris.style.top = '50%'; iris.className = ''; entering = false; }
function board(back) {
  const ps = [...store.profiles].sort((a, b) => store.total(b) - store.total(a));
  show('board', `<section class="side"><header><button class="ico" id="back" aria-label="Volver">${I.back}</button><h2>Clasificación</h2></header><ol class="rank">${ps.map((p, i) => `<li><em>${i + 1}</em>${face(p.char)}<span><b>${esc(p.name)}</b><small>${passed(p) ? `${passed(p)} de ${LEVELS.length} niveles · ${store.stars(p)} estrellas` : 'Aún sin puntos'}</small></span><strong>${fmt(store.total(p))}</strong></li>`).join('')}</ol></section>`); on('#back', back); away(store.current?.char || ps[0]?.char || 'nyac');
}
let cur = 0;
async function play(i) {
  over.close(); cur = i; const p = store.current, l = LEVELS[i], pace = p.pace; show('load', '<div class="spin" role="status">Cargando nivel</div>'); measure(l[pace].map[0].length); let g; try { g = await load(l, pace, p.char); } catch (e) { console.error(e); say('No se pudo cargar el nivel.'); return map(); } if (!g) return; const nw = news(l, pace);
  show('play', `<div class="top"><div class="grp"><button class="ico" id="back" aria-label="Salir al mapa">${I.back}</button><div class="ttl"><b>${l.name}</b><small>${l.tag} · ${PACE[pace][0]}</small></div></div><div class="stat"><span><b id="mv">0</b><small>movimientos (ideal <i id="pr">${g.par}</i>)</small></span><span><b id="tm">0:00</b><small>tiempo</small></span><span><b id="tr">1</b><small>intento</small></span></div><div class="grp"><button class="ico sun" id="aid" aria-label="Mostrar todas las ayudas 5 segundos, una sola vez">${I.aid}</button><button class="ico" id="inf" aria-label="Información de los objetos nuevos">${I.info}</button><button class="ico" id="redo" aria-label="Reiniciar nivel">${I.redo}</button><button class="ico" id="snd" aria-label="Sonido">${store.sound ? I.on : I.off}</button></div></div>`);
  on('#back', map); on('#redo', () => { game.restart(); }); on('#snd', (_, e) => { store.sound = !store.sound; e.innerHTML = store.sound ? I.on : I.off; });
  on('#aid', (_, e) => { if (game.aid()) { e.classList.add('go'); e.disabled = true; } }); on('#inf', () => $('#info') ? closeInfo() : nw.length ? info(l, nw) : say('En este nivel no hay objetos nuevos.'));
  g.start(); if (nw.length) info(l, nw);
}
const PIC = { plat: t => [SPR.plat(1, t, 0), -12, -20, 124, 110], slideh: t => [SPR.plat(1, t, 0), -12, -20, 124, 110], bar: t => [SPR.bar(3, t), -10, -20, 320, 140], gate: t => [SPR.gate(2, t, 0), -30, -12, 160, 220], crumble: t => [SPR.crumble(t), -8, -20, 116, 100], twin: t => [SPR.twin(2, t, 0), -10, -30, 220, 130], ghost: () => [SPR.ghost(0, 0), -10, -14, 120, 110], key: () => [SPR.key(), -10, -8, 120, 114], boss: t => [BOSS[t](0), -10, -20, 270, 262] };
function info(l, ks) { // se queda hasta que se toca; mientras, el reloj y el jefe esperan
  hush(); closeInfo(); game.paused = true; const d = document.createElement('button'); d.id = 'info'; d.innerHTML = `<h2>${ks.length > 1 ? 'Objetos nuevos' : ks[0] === 'boss' ? '¡Cuidado con el jefe!' : 'Objeto nuevo'}</h2>${ks.map(k => { const [b, ...v] = PIC[k]?.(l.world) || [SPR[k](1, l.world, 0), -10, -24, 120, 134], [t, x] = infoText(k, l); return `<div><img alt="" src="data:image/svg+xml,${encodeURIComponent(wrap(b, v, v[2], v[3]))}"><span><b>${t}</b>${x}</span></div>`; }).join('')}<small>Toca aquí para cerrar</small>`; d.onclick = () => { sfx.ui(); closeInfo(); }; ui.append(d);
}
function closeInfo() { $('#info')?.remove(); if (game) game.paused = false; }
function hud() { if (screen_ !== 'play' || !game) return; $('#mv').textContent = game.moves; $('#pr').textContent = game.par; $('#tr').textContent = game.tries; }
function finish() {
  hero.name = null; wear(store.current.char);
  const p = store.current, l = LEVELS[cur], r = score({ moves: game.moves, par: game.par, time: game.time, target: target(l, p.pace), tries: game.tries, pace: p.pace }), rec = store.record(p, l.id, r), last = cur === LEVELS.length - 1; hush();
  const ln = (a, b, c) => `<li><span>${a}</span><small>${b}</small><b>${c}</b></li>`, first = passed(p) === cur + 1 && (p.seen || 1) < cur + 2; closeInfo();
  show('win', `<section class="card win" role="dialog" aria-label="Nivel superado"><h2>${last ? '¡Has salvado los 5 mundos!' : l.castle ? '¡Castillo conquistado!' : '¡Conseguido!'}</h2><div class="big">${stars(0)}</div><ul>${ln('Llegar a la puerta', '', r.base)}${ln('Movimientos', `${r.moves}, ideal ${game.par}`, '+' + r.m)}${ln('Tiempo', clock(game.time), '+' + r.t)}${ln('Intentos', game.tries, '+' + r.a)}${r.mult > 1 ? ln('Dificultad ' + PACE[p.pace][0].toLowerCase(), '', '×' + fmt(r.mult)) : ''}</ul><p class="sum"><b>${fmt(r.score)}</b> puntos${rec ? '<mark>Nuevo récord</mark>' : ''}</p>${first && l.castle && !last ? `<p class="new">Nuevo mundo: ${WORLDS[l.wi + 1].name}</p>` : ''}<div class="row"><button class="soft" id="again">${I.redo}Repetir</button><button class="main" id="map">Continuar</button></div></section>`);
  ui.querySelectorAll('.big .star').forEach((e, i) => { if (i < r.stars) setTimeout(() => { e.classList.add('on'); sfx.star(i); }, 350 + i * 330); }); on('#again', () => play(cur)); on('#map', map);
}

// ---------- táctil ----------
let pid = null;
canvas.addEventListener('pointerdown', e => { unlock(); if (!(screen_ === 'map' || (screen_ === 'play' && game)) || pid !== null) return; e.preventDefault(); pid = e.pointerId; try { canvas.setPointerCapture(pid); } catch { /* */ } if (screen_ === 'map') over.down(e.clientX, e.clientY); else game.down(e.clientX, e.clientY); });
canvas.addEventListener('pointermove', e => { if (e.pointerId === pid) (screen_ === 'map' ? over : game)?.moveTo(e.clientX, e.clientY); });
canvas.addEventListener('pointerup', e => { if (e.pointerId !== pid) return; pid = null; if (screen_ === 'map') tapMap(e.clientX, e.clientY); else game?.up(e.clientX, e.clientY); });
canvas.addEventListener('pointercancel', e => { if (e.pointerId !== pid) return; pid = null; over.press = null; game?.cancel(); });
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.target === canvas) e.preventDefault(); }, { passive: false }); document.addEventListener('pointerdown', unlock);
let rz; const resized = () => { if (innerWidth === V.w && innerHeight === V.h) return; measure(game ? game.L.W : 16); over.measure(); clearTimeout(rz); rz = setTimeout(() => game?.redraw(), 200); }; addEventListener('resize', resized);

const big = $('#hero'); let lt = 0, sec = -1;
function loop(t) {
  requestAnimationFrame(loop); if (document.hidden) { lt = t; return; } const dt = Math.min(.05, (t - lt) / 1000 || .016); lt = t;
  const menu = !['play', 'load', 'map'].includes(screen_); big.hidden = !menu; if (menu && hero.name && t - hero.at > 40) { hero.t += Math.min(.1, (t - hero.at) / 1000); hero.at = t; if (screen_ === 'win') hero.clip = 'win'; else if (hero.clip === 'win' && hero.t > 1.6) { hero.clip = 'idle'; hero.t = 0; } big.innerHTML = wrap(frame(hero.name, hero.clip, (hero.t / (hero.clip === 'win' ? .8 : 2.2)) % 1), [-40, -70, 324, 330], '100%', '100%'); }
  if (!game) { if (screen_ !== 'load') { over.update(dt); over.draw(); } return; } game.update(dt); game.draw(); if (screen_ === 'play' && Math.floor(game.time) !== sec) { sec = Math.floor(game.time); $('#tm').textContent = clock(sec); }
}
async function boot() { measure(); try { await document.fonts?.ready; } catch { /* */ } over.measure(); over.look(true); requestAnimationFrame(loop); store.current ? map() : home(); $('#boot').classList.add('out'); setTimeout(() => $('#boot')?.remove(), 700); }
window.__pasito = { get game() { return game; }, over, play, setPace: v => store.update(store.current.id, { pace: v }) };
// Actualizaciones: la versión nueva se descarga en segundo plano y solo entra al abrir el juego o al volver a él estando en un menú
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  const sw = navigator.serviceWorker; let reg = null, asked = false; const calm = () => ['home', 'map'].includes(screen_) && !entering && !(over.busy && screen_ === 'map'), apply = () => { if (reg?.waiting && calm() && !asked) { asked = true; reg.waiting.postMessage('activar'); } };
  sw.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  sw.register('./sw.js', { updateViaCache: 'none' }).then(r => { reg = r; if (r.waiting) { const t = setInterval(() => { if (calm()) { clearInterval(t); apply(); } }, 300); setTimeout(() => clearInterval(t), 5000); } return sw.ready; }).then(() => { offline = true; const e = $('.offline'); if (e) { e.textContent = 'Listo para jugar sin internet'; e.classList.add('ok'); } }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && reg) { apply(); reg.update().catch(() => { }); } });
}
boot();
