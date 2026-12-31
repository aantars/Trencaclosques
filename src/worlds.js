// Mundos, nombres de niveles y en qué nivel se estrena cada objeto (n = número global de nivel, desde 0)
export const PACES = ['suave', 'medio', 'drastico', 'extremo'];
export const WORLDS = [
  { id: 'bosque', name: 'Bosque Pringoso', boss: 'Don Babas', levels: ['Primer lío', 'Cajas y cuestas', 'La seta boing', 'Rebote doble', 'Gira que te gira', 'El tronco loco', 'Viaje en liana', 'Pringue hasta arriba', 'Todo se mueve', 'Castillo de Don Babas'] },
  { id: 'chuches', name: 'Fábrica de Chuches', boss: 'Doña Caries', levels: ['El portero gruñón', 'Botón, botoncito', 'Turno de merienda', 'Barquillo flojo', 'No mires atrás', 'Cadena de montaje', 'Subidón de azúcar', 'Chocolate espeso', 'Empacho total', 'Castillo de Doña Caries'] },
  { id: 'cloaca', name: 'Cloaca Apestosa', boss: 'Rata Gafotas', levels: ['Por el tubo', 'Atasco', 'Salida de emergencia', 'Agua turbia', 'La balanza', 'Sube y baja', 'Desagüe', 'Olor a pies', 'Tubería infinita', 'Castillo de Rata Gafotas'] },
  { id: 'cementerio', name: 'Cementerio Marchoso', boss: 'Conde Calabaza', levels: ['Ahora me ves', 'Ahora no me ves', 'Fiesta de huesos', 'Baile de tumbas', 'La llave perdida', 'Cerrado por defunción', 'Medianoche', 'Susto o susto', 'El último baile', 'Castillo del Conde Calabaza'] },
  { id: 'planeta', name: 'Planeta Moco', boss: 'Moco Supremo', levels: ['Hombre bala', 'Despegue', 'Cráter pegajoso', 'Baja gravedad', 'Taxi espacial', 'Ruta ovni', 'Lluvia de meteoros', 'Abducción', 'Agujero verde', 'Castillo del Moco Supremo'] },
  { id: 'volcan', name: 'Volcán Picante', boss: 'Don Guindillo', levels: ['Nube de vapor', 'Flota que flota', 'Sudor frío', 'Lengua de fuego', 'Sin manos', 'Humo de colores', 'Guindilla bomba', '¡Patapum!', 'Piedra a piedra', 'Salsa brava', 'Rocas con mal genio', 'Pasillo ardiente', 'Eructo de lava', 'Doble mecha', 'Sopa de volcán', 'Aliento de dragón', 'Pica y repica', 'Lava hasta las cejas', 'Todo por los aires', 'Castillo de Don Guindillo'] },
  { id: 'nevera', name: 'Nevera Olvidada', boss: 'Queso Podrido', levels: ['Pista de hielo', 'Patinazo', 'Pies fríos', 'Carrerilla', 'Escarcha en la nariz', 'Resbalón real', 'Cubito pegajoso', 'Solo una vez', 'Piénsalo dos veces', 'Sobras del martes', 'Yogur caducado', 'Se apaga la luz', 'Guisante a la fuga', 'Congelador sin fondo', 'Moho con ojos', 'Lechuga zombi', 'Bajo cero', 'Tráfico de cubitos', 'Última balda', 'Castillo de Queso Podrido'] },
];
// Los cinco primeros mundos tienen 10 niveles y los nuevos, 20. BASE: número global del primer nivel de cada mundo
export const BASE = WORLDS.reduce((a, w) => [...a, a[a.length - 1] + w.levels.length], [0]), TOTAL = BASE[WORLDS.length];
export const worldOf = n => { let w = 0; while (w < WORLDS.length - 1 && n >= BASE[w + 1]) w++; return w; };
export const INTRO = { plat: 0, crate: 0, shroom: 2, bar: 4, slideh: 6, boss: 9, gate: 10, crumble: 13, pipe: 20, twin: 24, ghost: 30, key: 34, canon: 40, ufo: 44, cloud: 50, bomb: 56, ice: 70, cube: 76 };
