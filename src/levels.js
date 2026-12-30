// Une nombres (worlds.js) y puzzles generados (levels-data.js). Los id no deben cambiar nunca: el progreso guardado depende de ellos.
import DATA from './levels-data.js'; import { WORLDS, INTRO } from './worlds.js'; export { WORLDS, PACES, INTRO } from './worlds.js';
export const LEVELS = WORLDS.flatMap((w, wi) => w.levels.map((name, i) => ({ n: wi * 10 + i, id: `w${wi + 1}-${i + 1}`, tag: `${wi + 1}-${i + 1}`, world: w.id, wi, i, castle: i === 9, name, boss: w.boss, ...DATA[wi * 10 + i] })));
export const kindOf = o => o.kind || o.skin;
export const hasBoss = (l, pace) => l.castle && pace !== 'suave';
export function kinds(l, pace) { const d = l[pace], s = new Set(d.objects.map(kindOf)); if (d.gates) s.add('gate'); if (d.key) s.add('key'); if (d.map.join('').includes('c')) s.add('crumble'); return [...s]; }
export const news = (l, pace) => [...kinds(l, pace).filter(k => INTRO[k] === l.n), ...(hasBoss(l, pace) ? ['boss'] : [])];
export const target = (l, pace) => 25 + l[pace].par * { suave: 14, medio: 16, drastico: 18 }[pace];
const N = { plat: ['hoja flotante', 'galleta', 'bañera', 'ataúd', 'roca flotante'], crate: ['caja gruñona', 'gelatina', 'bidón', 'calabaza', 'cápsula'], shroom: ['seta'] };
export const infoText = (k, l) => ({
  plat: ['Plataforma', 'Arrástrala por su raíl. Si tu personaje va encima, viaja con ella.'], crate: ['Caja gruñona', 'Arrástrala y suéltala: cae hasta el suelo. Sirve de escalón y se puede apilar.'], shroom: ['Seta boing', 'Arrástrala donde quieras. Desde encima, tu personaje sale disparado muy alto.'],
  bar: ['Tronco giratorio', 'Tócalo para girarlo. Tumbado sirve de puente.'], slideh: ['Hoja viajera', 'Va de lado a lado. Súbete y arrástrala: te lleva.'], gate: ['Portero y botones', 'El portero no deja pasar. Deja un peso sobre cada botón y se apartará.'], crumble: ['Suelo flojo', 'Aguanta una sola pisada. Cuando lo cruzas, se rompe.'],
  pipe: ['Tuberías gemelas', 'Se entra por una y se sale por la otra. Arrástralas para elegir de dónde a dónde.'], twin: ['Balanza', 'Cuando una bandeja sube, la otra baja. Arrastra cualquiera de las dos.'], ghost: ['Fantasmas tímidos', 'Tócalos para que cambien de sitio. Solo puedes pisar los que se ven enteros.'],
  key: ['Llave y candado', 'Pasa por la llave para cogerla y el candado se abrirá.'], canon: ['Cañón', 'Súbete y sales volando en horizontal, lejos. Arrástralo para apuntar.'], ufo: ['Ovni taxi', 'Avanza y también sube. Súbete y arrástralo por su ruta.'],
  boss: [l.boss, 'Lanza pringue a los objetos: no se mueven hasta que lo limpias con 3 toques. ¡Y a veces los cambia de sitio!'],
})[k];
