// Une nombres (worlds.js) y puzzles generados (levels-data.js). Los id no deben cambiar nunca: el progreso guardado depende de ellos.
import DATA from './levels-data.js'; import { WORLDS, INTRO, BASE } from './worlds.js'; export { WORLDS, PACES, INTRO, BASE, TOTAL, worldOf } from './worlds.js';
export const LEVELS = WORLDS.flatMap((w, wi) => w.levels.map((name, i) => ({ n: BASE[wi] + i, id: `w${wi + 1}-${i + 1}`, tag: `${wi + 1}-${i + 1}`, world: w.id, wi, i, castle: i === w.levels.length - 1, name, boss: w.boss, ...DATA[BASE[wi] + i] })));
export const kindOf = o => o.kind || o.skin;
export const hasBoss = (l, pace) => l.castle && pace !== 'suave';
export function kinds(l, pace) { const d = l[pace], s = new Set(d.objects.map(kindOf)); if (d.gates) s.add('gate'); if (d.key) s.add('key'); if (d.map.join('').includes('c')) s.add('crumble'); if (d.map.join('').includes('i')) s.add('ice'); return [...s]; }
export const news = (l, pace) => [...kinds(l, pace).filter(k => INTRO[k] === l.n), ...(hasBoss(l, pace) ? ['boss'] : [])];
export const target = (l, pace) => 25 + l[pace].par * { suave: 14, medio: 16, drastico: 18, extremo: l.wi ? 20 : 40 }[pace]; // los extremos del mundo 1 son más de pensar
export const infoText = (k, l) => ({
  plat: ['Plataforma', 'Arrástrala por su raíl. Si tu personaje va encima, viaja con ella.'], crate: ['Caja gruñona', 'Arrástrala y suéltala: cae hasta el suelo. Sirve de escalón y se puede apilar.'], shroom: ['Seta boing', 'Arrástrala donde quieras. Desde encima, tu personaje sale disparado muy alto.'],
  bar: ['Tronco giratorio', 'Tócalo para girarlo. Tumbado sirve de puente.'], slideh: ['Hoja viajera', 'Va de lado a lado. Súbete y arrástrala: te lleva.'], gate: ['Portero y botones', 'El portero no deja pasar. Deja un peso sobre cada botón y se apartará.'], crumble: ['Suelo flojo', 'Aguanta una sola pisada. Cuando lo cruzas, se rompe.'],
  pipe: ['Tuberías gemelas', 'Se entra por una y se sale por la otra. Arrástralas para elegir de dónde a dónde.'], twin: ['Balanza', 'Cuando una bandeja sube, la otra baja. Arrastra cualquiera de las dos.'], ghost: ['Fantasmas tímidos', 'Tócalos para que cambien de sitio. Solo puedes pisar los que se ven enteros.'],
  key: ['Llave y candado', 'Pasa por la llave para cogerla y el candado se abrirá.'], canon: ['Cañón', 'Súbete y sales volando en horizontal, lejos. Arrástralo para apuntar.'], ufo: ['Ovni taxi', 'Avanza y también sube. Súbete y arrástralo por su ruta.'],
  cloud: ['Nube de vapor', 'Suéltala en el aire y ahí se queda flotando. Sirve de escalón.'], bomb: ['Guindilla bomba', 'Suéltala pegada a una roca y la hará saltar en pedazos. Solo explota una vez.'],
  ice: ['Pista de hielo', 'Tu personaje patina sin parar y, con la carrerilla, salta más lejos. Quita lo que estorbe.'], cube: ['Cubito pegajoso', 'Piénsalo bien: donde lo sueltes se queda pegado para siempre. Si te equivocas, reinicia.'],
  hanger: ['Percha tirolina', 'Se desliza en diagonal por la cuerda de tender. Súbete y arrástrala: te lleva.'],
  sock: ['Calcetín elástico', 'Tira de la punta para estirarlo o encogerlo. Estirado sirve de puente.'],
  board: ['Tabla de planchar', 'Es larga: ocupa dos casillas. Aguanta aunque solo se apoye por un lado.'],
  elastic: ['Goma de calzoncillo', 'Arrástrala donde quieras. Desde encima sales disparado hacia arriba y muy lejos.'],
  tire: ['Neumático', 'Al soltarlo, rueda en la dirección de la flecha hasta que choca con algo.'],
  chair: ['Butaca rota', 'El asiento y el respaldo hacen de escalera. Fíjate hacia qué lado mira.'],
  crane: ['Grúa', 'Tócala y su brazo gira hasta el siguiente hueco libre. Puedes esperar subido en el centro.'],
  press: ['Prensa', 'Sus dos mitades se juntan o se separan a la vez. Arrastra cualquiera de las dos.'],
  tomato: ['Tomate blandurrio', 'Aguanta una sola pisada y se aplasta. Colócalo bien antes de subirte.'],
  worm: ['Gusano estirón', 'Tira de él hacia arriba y crece. Si estás encima, te sube.'],
  fly: ['Mosca', 'Vuela siempre a la misma altura. Suéltala en el aire y sirve de escalón.'],
  pine: ['Piña', 'Es el doble de alta que una caja. Para subirte necesitas otro escalón.'],
  sticky: ['Virus lapa', 'Se queda pegado a suelos, paredes y techos. Sirve de escalón.'],
  swap: ['Virus cambiazo', 'Tócalo y os cambiáis de sitio: tú apareces donde estaba él, y él donde estabas tú.'],
  mutant: ['Virus mutante', 'Cada toque lo cambia de sitio. Tiene tres formas y siempre van en el mismo orden.'],
  copy: ['Virus copión', 'Cuando lo mueves, su copia salta al hueco que ha dejado.'],
  hopper: ['Piojo saltarín', 'Solo sabe saltar de dos en dos casillas. Cuenta bien antes de moverlo.'],
  duo: ['Piojos siameses', 'Si mueves uno, el otro se mueve lo mismo y hacia el mismo lado.'],
  swing: ['Trenza columpio', 'Súbete y arrástrala: baja, cruza y vuelve a subir.'],
  puff: ['Piojo chupón', 'Arrástralo para colocarlo. Si lo tocas se hincha, y si estás encima te sube.'],
  boss: [l.boss, 'Lanza pringue a los objetos: no se mueven hasta que lo limpias con 3 toques. ¡Y a veces los cambia de sitio!'],
})[k];
