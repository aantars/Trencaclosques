// Mundos, nombres de niveles y en qué nivel se estrena cada objeto (n = número global de nivel, desde 0)
export const PACES = ['suave', 'medio', 'drastico'];
export const WORLDS = [
  { id: 'bosque', name: 'Bosque Pringoso', boss: 'Don Babas', levels: ['Primer lío', 'Cajas y cuestas', 'La seta boing', 'Rebote doble', 'Gira que te gira', 'El tronco loco', 'Viaje en liana', 'Pringue hasta arriba', 'Todo se mueve', 'Castillo de Don Babas'] },
  { id: 'chuches', name: 'Fábrica de Chuches', boss: 'Doña Caries', levels: ['El portero gruñón', 'Botón, botoncito', 'Turno de merienda', 'Barquillo flojo', 'No mires atrás', 'Cadena de montaje', 'Subidón de azúcar', 'Chocolate espeso', 'Empacho total', 'Castillo de Doña Caries'] },
  { id: 'cloaca', name: 'Cloaca Apestosa', boss: 'Rata Gafotas', levels: ['Por el tubo', 'Atasco', 'Salida de emergencia', 'Agua turbia', 'La balanza', 'Sube y baja', 'Desagüe', 'Olor a pies', 'Tubería infinita', 'Castillo de Rata Gafotas'] },
  { id: 'cementerio', name: 'Cementerio Marchoso', boss: 'Conde Calabaza', levels: ['Ahora me ves', 'Ahora no me ves', 'Fiesta de huesos', 'Baile de tumbas', 'La llave perdida', 'Cerrado por defunción', 'Medianoche', 'Susto o susto', 'El último baile', 'Castillo del Conde Calabaza'] },
  { id: 'planeta', name: 'Planeta Moco', boss: 'Moco Supremo', levels: ['Hombre bala', 'Despegue', 'Cráter pegajoso', 'Baja gravedad', 'Taxi espacial', 'Ruta ovni', 'Lluvia de meteoros', 'Abducción', 'Agujero verde', 'Castillo del Moco Supremo'] },
];
export const INTRO = { plat: 0, crate: 0, shroom: 2, bar: 4, slideh: 6, boss: 9, gate: 10, crumble: 13, pipe: 20, twin: 24, ghost: 30, key: 34, canon: 40, ufo: 44 };
