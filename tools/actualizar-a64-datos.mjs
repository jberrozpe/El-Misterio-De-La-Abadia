import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

// A.6.4 · Laberinto de consulta y marcas de orientación del Archivo.
// No toca data/abbey_map.json. La huella, la puerta, el ancla del tratado,
// el lecho, los horarios, el sigilo y las dos luminarias se conservan.
const c3Path = new URL('../data/abbey_c3.json', import.meta.url);
const schedulesPath = new URL('../data/horarios.json', import.meta.url);
const routePath = new URL('../data/rutas_a62.json', import.meta.url);
const c3 = JSON.parse(readFileSync(c3Path, 'utf8'));
const schedules = JSON.parse(readFileSync(schedulesPath, 'utf8'));
const route = JSON.parse(readFileSync(routePath, 'utf8'));
const pb = c3.floors.find((floor) => floor.id === 3);
assert(pb, 'Falta Torre · Planta baja');

// Interior x11–16 / y1–8 del recinto de 7 × 8. La fila 5 en x10 sigue siendo el arco.
const archiveInterior = [
  'HHHHHH', // 1 · armarios del muro norte
  '.....H', // 2 · calle de consulta al norte; atril corriente en (11,2)
  '.LHL.H', // 3 · bloque central; atril oriental alto en (14,3), sin tapar el giro
  '.HHH.H', // 4 · espina de armarios; calle oeste (x11) y este (x15)
  '..HH..', // 5 · umbral (11,5); el bloque obliga a decidir el giro
  'L.HH.L', // 6 · rincón de consulta oeste y bahía ciega oriental
  'B.H..H', // 7 · lecho discreto y giro al oeste
  'HHL.HH', // 8 · atril del sur en (13,8), llegada desde (14,8)
];
for (let y = 1; y <= 8; y++) {
  const full = (y === 5 ? 'W..........' : 'W.........W') + archiveInterior[y - 1] + 'W';
  assert.equal(full.length, 18, `Fila ${y}`);
  pb.structureRows[y] = full;
  assert.equal((pb.floorRows[y].match(/\./g) ?? []).length, 0);
}

// Cuatro atriles corrientes: conservan identificadores, títulos y textos.
const positions = new Map([
  ['atril_oeste_alto', [12.5, 3.5]],
  ['atril_este_alto', [14.5, 3.5]],
  ['atril_oeste_bajo', [11.5, 6.5]],
  ['atril_este_bajo', [16.5, 6.5]],
]);
assert.equal(pb.readables.length, 4);
for (const readable of pb.readables) {
  const [gx, gy] = positions.get(readable.id) ?? [];
  assert(gx !== undefined, readable.id);
  Object.assign(readable, { gx, gy });
  assert.equal(pb.structureRows[Math.floor(gy)][Math.floor(gx)], 'L', readable.id);
}

// Metadatos de arte y pruebas: la ruta que se pisa y las variaciones del sol.
// Las ramas no son recorridos alternativos: terminan en un atril corriente o el lecho.
pb.wayfinding = {
  zoneId: 'torre_archivo',
  route: [
    [11, 5], [11, 4], [11, 3], [11, 2],
    [12, 2], [13, 2], [14, 2], [15, 2],
    [15, 3], [15, 4], [15, 5], [15, 6], [15, 7],
    [14, 7], [14, 8],
  ],
  sunStations: [
    { name: 'umbral', gx: 11, gy: 5, rays: 4 },
    { name: 'mediodia', gx: 15, gy: 2, rays: 8 },
    { name: 'vesperas', gx: 15, gy: 7, rays: 12 },
    { name: 'sur', gx: 14, gy: 8, rays: 16 },
  ],
  branches: [
    { id: 'rincon_oeste', cells: [[12, 5], [12, 6], [12, 7]], lecternId: 'atril_oeste_bajo' },
    { id: 'bahia_este', cells: [[16, 5]], lecternId: 'atril_este_bajo' },
  ],
};

// El monje técnico es el único agente añadido al permiso de paso del arco.
// Los otros dos autorizados siguen siendo el Bibliotecario y el Prior.
const archiveDoor = pb.doors.find((door) => door.id === 'paso_3_archivo');
assert(archiveDoor, 'Falta la puerta del Archivo');
archiveDoor.allowedMonkIds = ['bibliotecario', 'prior', 'monje_prueba_a62'];

// F1 no debe llevar a Álvar sobre el nuevo bloque de estanterías.
Object.assign(c3.teleports.torre_archivo, { floor: 3, gx: 15.5, gy: 5.5 });

// El Bibliotecario usa la calle principal y sus dos hitos de descenso.
// Conserva el número de paradas de cada franja y los índices de guardado.
schedules.c3.bibliotecario = {
  sexta: {
    room: 'torre_archivo',
    activity: 'Revisando el Archivo reservado y sus anaqueles',
    pinFacing: false,
    posts: [[72, 29, 6, 0], [4, 9, 0, 3], [15, 5, 0, 3], [14, 7, 2, 3]],
  },
  visperas: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[4, 9, 0], [15, 5, 0], [14, 7, 2]],
  },
  completas: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[4, 10, 0], [15, 5, 0], [14, 7, 2], [11, 3, 6]],
  },
  maitines: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[15, 5, 2], [4, 9, 4]],
  },
};

// En Sexta las visitas que abren accesos coinciden con las paradas efectivas.
for (const visit of c3.accessVisits) {
  if (visit.monk !== 'bibliotecario' || visit.slot !== 'sexta') continue;
  if (visit.index === 1) Object.assign(visit, { floor: 3, gx: 4.5, gy: 9.5 });
  if (visit.index === 2) Object.assign(visit, { floor: 3, gx: 15.5, gy: 5.5 });
  if (visit.index === 3) Object.assign(visit, { floor: 3, gx: 14.5, gy: 7.5 });
}

// El monje técnico recorre la calle principal y vuelve por ella antes de subir al Aula.
// Insertamos su desvío después del Vestíbulo: los índices antiguos 0–4 no cambian y
// los antiguos 5–19 se desplazan quince posiciones (la migración los reasigna).
if (route.waypoints.length === 20) {
  const detour = [
    { floor: 3, gx: 9.5, gy: 5.5, waitSeconds: 1, facing: 0 },
    { floor: 3, gx: 11.5, gy: 5.5, waitSeconds: 2, facing: 2 },
    { floor: 3, gx: 11.5, gy: 2.5, waitSeconds: 2, facing: 0 },
    { floor: 3, gx: 15.5, gy: 2.5, waitSeconds: 2, facing: 2 },
    { floor: 3, gx: 15.5, gy: 5.5, waitSeconds: 2, facing: 2 },
    { floor: 3, gx: 15.5, gy: 7.5, waitSeconds: 2, facing: 0 },
    { floor: 3, gx: 14.5, gy: 8.5, waitSeconds: 3, facing: 6 },
    { floor: 3, gx: 14.5, gy: 7.5, waitSeconds: 1, facing: 0 },
    { floor: 3, gx: 15.5, gy: 7.5, waitSeconds: 1, facing: 6 },
    { floor: 3, gx: 15.5, gy: 5.5, waitSeconds: 1, facing: 6 },
    { floor: 3, gx: 15.5, gy: 2.5, waitSeconds: 1, facing: 0 },
    { floor: 3, gx: 11.5, gy: 2.5, waitSeconds: 1, facing: 4 },
    { floor: 3, gx: 11.5, gy: 5.5, waitSeconds: 1, facing: 4 },
    { floor: 3, gx: 9.5, gy: 5.5, waitSeconds: 1, facing: 4 },
    { floor: 3, gx: 4.5, gy: 9.5, waitSeconds: 2, facing: 6 },
  ];
  route.waypoints = [...route.waypoints.slice(0, 5), ...detour, ...route.waypoints.slice(5)];
}
assert.equal(route.waypoints.length, 35);
route.role = 'Prueba técnica de conexiones, Archivo y Aula; sin agenda narrativa';
route.notice =
  'Ruta de prueba A.6.2–A.6.4: Scriptorium → Galería → Vestíbulo → Archivo reservado → Aula de lectura → vuelta. Trayecto técnico, no narrativo.';

writeFileSync(c3Path, JSON.stringify(c3, null, 2) + '\n');
writeFileSync(schedulesPath, JSON.stringify(schedules, null, 2) + '\n');
writeFileSync(routePath, JSON.stringify(route, null, 2) + '\n');
console.log('A.6.4 · datos actualizados: laberinto del Archivo, marcas, rutas y ronda de Sancho.');
