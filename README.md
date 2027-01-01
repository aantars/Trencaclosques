# Trencaclosques

Juego de puzzles 2D para iPad y cualquier navegador: mueve los objetos para abrir camino y lleva a tu personaje hasta la puerta.
12 mundos, 190 niveles, 4 dificultades (760 puzzles), jefes, mapa con islas, varios jugadores y uso sin internet.

## Publicación (GitHub Pages)
La web lista para publicar está en `docs/`. En GitHub: **Settings > Pages > Deploy from a branch > `main` y `/docs`**.
Quedará en https://aantars.github.io/Trencaclosques/

Para jugar sin internet en el iPad: abre la dirección en Safari, pulsa «Jugadores» y espera a ver «Listo para jugar sin internet». Después, Compartir > Añadir a pantalla de inicio, y abre siempre el juego desde ese icono.

## Progreso de los jugadores
Se guarda en cada dispositivo (localStorage, clave `pasito2d.v1`). Para que una versión nueva no lo borre:
- publica siempre en la misma dirección;
- no cambies los identificadores de nivel (`w1-1` ... `w5-10`) ni la clave;
- si cambia el formato, añade una migración en `src/store.js`, como la de la versión 2.

## Desarrollo
- `npm install`, `npm run dev`
- La versión que se ve en el juego (arriba a la izquierda) es la de `package.json`. Súbela en cada publicación: 1.0.1, 1.0.2…; `npm run build` avisa si se te olvida
- `npm run build` genera `docs/`. No borres los archivos antiguos de `docs/assets`: los necesitan los dispositivos que aún no se han actualizado
- `node scripts/demos.mjs` prueba las animaciones de los objetos y `node scripts/extras.mjs` el nivel manual y la copia de seguridad
- `node scripts/update.mjs <docs anterior> <docs nueva> [docs siguiente]` prueba que actualizar no deja el juego en blanco ni pierde avances
- `node scripts/nuevos.mjs` (con `npm run dev -- --port 5210`) prueba los casos raros de los objetos de los mundos 8 a 12
- `npm test` comprueba los 760 puzzles (solución, movimientos ideales y orden en que se estrenan los objetos)
- `node scripts/e2e.mjs 0 4` juega un cuarto de los puzzles en un navegador; `node scripts/flow.mjs` prueba mapa, ayudas, jefes y uso sin conexión (necesitan Playwright; la dirección va en `URL`)
- `node scripts/dura.mjs "1 2 10" 60 3` y `node scripts/pack.mjs` buscan extremos «de pensar» para el mundo 1 (necesita `g++`)
- `node scripts/gen.mjs <mundo 0-11> ["10,drastico"]` y `node scripts/pack.mjs` generan puzzles nuevos

## Dónde está cada cosa
- `src/worlds.js` mundos, nombres y nivel en que se estrena cada objeto · `levels/` puzzles
- `src/logic.js` reglas y solucionador · `src/game.js` partida y jefes · `src/overworld.js` mapa
- `src/toons.js` personajes · `src/art*.js` dibujos · `src/overworld.js` y `src/map-temas.js` mapa · `src/store.js` perfiles y puntos
