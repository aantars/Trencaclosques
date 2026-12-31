# Trencaclosques

Juego de puzzles 2D para iPad y cualquier navegador: mueve los objetos para abrir camino y lleva a tu personaje hasta la puerta.
5 mundos, 50 niveles, 3 dificultades (150 puzzles), jefes, mapa con islas, varios jugadores y uso sin internet.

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
- `npm run build` genera `docs/`. No borres los archivos antiguos de `docs/assets`: los necesitan los dispositivos que aún no se han actualizado
- `node scripts/demos.mjs` prueba las animaciones de los objetos y `node scripts/extras.mjs` el nivel manual y la copia de seguridad
- `node scripts/update.mjs <docs anterior> <docs nueva> [docs siguiente]` prueba que actualizar no deja el juego en blanco ni pierde avances
- `npm test` comprueba los 150 puzzles (solución, movimientos ideales y orden en que se estrenan los objetos)
- `node scripts/e2e.mjs 0 4` juega un cuarto de los puzzles en un navegador; `node scripts/flow.mjs` prueba mapa, ayudas, jefes y uso sin conexión (necesitan Playwright; la dirección va en `URL`)
- `node scripts/gen.mjs <mundo 0-4> ["10,drastico"]` y `node scripts/pack.mjs` generan puzzles nuevos

## Dónde está cada cosa
- `src/worlds.js` mundos, nombres y nivel en que se estrena cada objeto · `levels/` puzzles
- `src/logic.js` reglas y solucionador · `src/game.js` partida y jefes · `src/overworld.js` mapa
- `src/toons.js` personajes · `src/art.js` y `src/art-mundos.js` dibujos · `src/store.js` perfiles y puntos

## Copia automática (pendiente de activar)
Necesita una base de datos en tiempo real de Firebase con las reglas de `firebase-reglas.json`. Se activa compilando con su dirección: escribe `VITE_NUBE=<dirección>` en un archivo `.env.production` y ejecuta `npm run build`. Sin esa dirección, el juego solo ofrece la copia en un archivo. `scripts/nube.mjs` la prueba contra una base de datos simulada.
