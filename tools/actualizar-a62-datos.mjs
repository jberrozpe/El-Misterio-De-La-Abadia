import { readFileSync, writeFileSync } from 'node:fs';

const c3Path = new URL('../data/abbey_c3.json', import.meta.url);
const schedulesPath = new URL('../data/horarios.json', import.meta.url);
const c3 = JSON.parse(readFileSync(c3Path, 'utf8'));
const schedules = JSON.parse(readFileSync(schedulesPath, 'utf8'));
const base = c3.floors.find((floor) => floor.id === 0);
const rows = (width, height) => Array.from({ length: height }, () => Array(width).fill('.'));
const set = (floor, x, y, structure, pavement) => {
  if (Array.isArray(floor.structureRows[y])) {
    floor.structureRows[y][x] = structure;
    floor.floorRows[y][x] = pavement;
    return;
  }
  const replace = (row, value) => row.slice(0, x) + value + row.slice(x + 1);
  floor.structureRows[y] = replace(floor.structureRows[y], structure);
  floor.floorRows[y] = replace(floor.floorRows[y], pavement);
};

// La reserva de A.6.1 pasa a alojar sólo la galería de enlace en la planta baja.
// La Torre se reparte en dos plantas propias (ids 3 y 4), con coordenadas locales 0..17.
for (let y = 10; y <= 30; y++) for (let x = 71; x <= 72; x++) set(base, x, y, '.', 'S');
for (const x of [71, 72]) for (const y of [9, 31]) set(base, x, y, 'W', 'S');
for (let y = 10; y <= 28; y++) set(base, 70, y, 'W', 'S');
for (let y = 9; y <= 31; y++) set(base, 73, y, y === 10 ? '.' : 'W', 'S');
set(base, 74, 10, 'W', 'S');

const galleryZone = {
  id: 'galeria_enlace', label: 'Galería de enlace', minGx: 71, maxGx: 72.999,
  minGy: 10, maxGy: 30.999, labelGx: 72.1, labelGy: 20.5
};
base.zones = base.zones.filter((zone) => zone.id !== 'galeria_enlace');
base.zones.push(galleryZone);
base.zones = base.zones.filter((zone) => zone.id !== 'galeria_enlace_umbral');
base.zones.push({
  id: 'galeria_enlace_umbral', label: 'Umbral', minGx: 73, maxGx: 73.999,
  minGy: 10, maxGy: 10.999, labelGx: 73.2, labelGy: 10.6
});

const boundary = c3.floors.find((floor) => floor.id === 1);
const coro = c3.floors.find((floor) => floor.id === 2);
Object.assign(base, { buildingId: 'abadia', buildingName: 'Abadía', elevation: 0, shortName: 'Abadía · Baja', style: 'abbey' });
Object.assign(boundary, { buildingId: 'abadia', buildingName: 'Abadía', elevation: 1, shortName: 'Abadía · 1ª', style: 'abbey' });
Object.assign(coro, { buildingId: 'abadia', buildingName: 'Abadía', elevation: 2, shortName: 'Abadía · Coro', style: 'abbey' });
c3.buildings = [{ id: 'abadia', name: 'Abadía' }, { id: 'torre', name: 'Torre de la Biblioteca' }];

function towerFloor(id, name, elevation, withArchive) {
  const n = 18;
  const structure = rows(n, n);
  const floor = rows(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const edge = x === 0 || x === n - 1 || y === 0 || y === n - 1;
    set({ structureRows: structure, floorRows: floor }, x, y, edge ? 'W' : '.', 'S');
  }
  // Boca oeste del Vestíbulo en PB; el Aula no tiene salida directa al exterior.
  if (withArchive) set({ structureRows: structure, floorRows: floor }, 0, 9, '.', 'S');
  else set({ structureRows: structure, floorRows: floor }, 0, 9, 'W', 'S');

  if (withArchive) {
    // El Archivo reservado no se construye: recinto tapiado, sin suelo, muebles ni interacción.
    for (let y = 1; y <= 9; y++) set({ structureRows: structure, floorRows: floor }, 10, y, 'W', 'S');
    for (let x = 10; x <= 16; x++) set({ structureRows: structure, floorRows: floor }, x, 9, 'W', 'S');
    for (let y = 1; y <= 8; y++) for (let x = 11; x <= 16; x++) set({ structureRows: structure, floorRows: floor }, x, y, '.', '.');
  }

  // Caja de escalera mayor al sudeste. El hueco al oeste está en la fila 12.
  for (let y = 10; y <= 16; y++) set({ structureRows: structure, floorRows: floor }, 10, y, y === 12 ? '.' : 'W', 'S');
  for (let x = 10; x <= 16; x++) set({ structureRows: structure, floorRows: floor }, x, 9, 'W', 'S');

  if (withArchive) {
    set({ structureRows: structure, floorRows: floor }, 12, 12, '>', 'S');
  } else {
    set({ structureRows: structure, floorRows: floor }, 12, 12, '<', 'S');
    // Mesas de lectura provisionales del Aula, lejos del eje de la escalera.
    for (const y of [5, 8]) for (let x = 4; x <= 7; x++) set({ structureRows: structure, floorRows: floor }, x, y, 'T', 'S');
  }

  const zones = withArchive ? [
    { id: 'torre_vestibulo', label: 'Vestíbulo', minGx: 1, maxGx: 8.999, minGy: 1, maxGy: 16.999, labelGx: 4.5, labelGy: 8.5 },
    { id: 'torre_paso', label: 'Paso de la escalera', minGx: 9, maxGx: 9.999, minGy: 1, maxGy: 16.999, labelGx: 9.5, labelGy: 11.5 },
    { id: 'torre_escalera', label: 'Escalera mayor', minGx: 11, maxGx: 16.999, minGy: 10, maxGy: 16.999, labelGx: 12.5, labelGy: 15.5 },
    { id: 'torre_umbral_oeste', label: 'Umbral de la Galería', minGx: 0, maxGx: 0.999, minGy: 9, maxGy: 9.999, labelGx: 0.5, labelGy: 9.5 },
    { id: 'torre_escalera_umbral', label: 'Acceso a la escalera', minGx: 10, maxGx: 10.999, minGy: 12, maxGy: 12.999, labelGx: 10.5, labelGy: 12.5 }
  ] : [
    { id: 'aula_lectura', label: 'Aula de lectura', minGx: 1, maxGx: 16.999, minGy: 1, maxGy: 16.999, labelGx: 6.5, labelGy: 6.5 },
    { id: 'torre_rellano', label: 'Rellano de la escalera mayor', minGx: 11, maxGx: 16.999, minGy: 10, maxGy: 16.999, labelGx: 12.5, labelGy: 15.5 }
  ];
  const lights = withArchive ? [
    { id: 'luz_torre_vestibulo_oeste', kind: 'candle', gx: 3.5, gy: 4.5, radius: 125, color: '#ffb45c' },
    { id: 'luz_torre_vestibulo_sur', kind: 'candle', gx: 3.5, gy: 13.5, radius: 125, color: '#ffb45c' },
    { id: 'luz_torre_escalera', kind: 'candle', gx: 14.5, gy: 15.5, radius: 110, color: '#ffad55' }
  ] : [
    { id: 'luz_aula_norte', kind: 'torch', gx: 3.5, gy: 1.5, radius: 135, color: '#ffb45c' },
    { id: 'luz_aula_sur', kind: 'torch', gx: 3.5, gy: 15.5, radius: 135, color: '#ffb45c' },
    { id: 'luz_torre_rellano', kind: 'candle', gx: 14.5, gy: 15.5, radius: 110, color: '#ffad55' }
  ];
  return {
    id, name, shortName: name, buildingId: 'torre', buildingName: 'Torre de la Biblioteca', elevation, style: 'tower',
    originGx: 73, originGy: 1,
    debugEntry: withArchive ? 'torre_vestibulo' : 'aula_lectura',
    accessLike: withArchive ? { torre_paso: 'torre_vestibulo' } : {},
    width: n, height: n, floorRows: floor.map((row) => row.join('')), structureRows: structure.map((row) => row.join('')),
    lights, zones, doors: []
  };
}

const torreBaja = towerFloor(3, 'Torre · Planta baja', 0, true);
const torreAula = towerFloor(4, 'Torre · Aula de lectura', 1, false);
c3.floors = c3.floors.filter((floor) => ![3, 4].includes(floor.id));
c3.floors.push(torreBaja, torreAula);

const oldStairs = c3.stairs.filter((link) => link.fromFloor < 3 && link.toFloor < 3);
c3.stairs = [
  ...oldStairs,
  { id: 'galeria_torre_entrada', label: 'Entrar al Vestíbulo de la Torre', fromFloor: 0, fromGx: 72.5, fromGy: 10.5,
    toFloor: 3, toGx: 1.5, toGy: 9.5, kind: 'doorway', direction: 'level' },
  { id: 'galeria_torre_salida', label: 'Salir a la Galería de enlace', fromFloor: 3, fromGx: 1.5, fromGy: 9.5,
    toFloor: 0, toGx: 72.5, toGy: 10.5, kind: 'doorway', direction: 'level' },
  { id: 'torre_escalera_subir', label: 'Subir la escalera mayor al Aula de lectura', fromFloor: 3, fromGx: 12.5, fromGy: 12.5,
    toFloor: 4, toGx: 12.5, toGy: 12.5, kind: 'stairs', direction: 'up' },
  { id: 'torre_escalera_bajar', label: 'Bajar la escalera mayor al Vestíbulo', fromFloor: 4, fromGx: 12.5, fromGy: 12.5,
    toFloor: 3, toGx: 12.5, toGy: 12.5, kind: 'stairs', direction: 'down' }
];
c3.teleports.torre_vestibulo = { floor: 3, gx: 4.5, gy: 9.5, label: 'Vestíbulo de la Torre' };
c3.teleports.aula_lectura = { floor: 4, gx: 8.5, gy: 12.5, label: 'Aula de lectura' };
c3.teleports.galeria_enlace = { floor: 0, gx: 72.5, gy: 20.5, label: 'Galería de enlace' };

const scriptDoor = base.doors.find((door) => door.id === 'paso_0_33');
if (scriptDoor && !scriptDoor.allowedMonkIds.includes('monje_prueba_a62')) scriptDoor.allowedMonkIds.push('monje_prueba_a62');

writeFileSync(c3Path, JSON.stringify(c3, null, 2) + '\n');
// Añadir los accesos de la Torre sin reformatear el resto del calendario.
let scheduleText = readFileSync(schedulesPath, 'utf8');
for (const slotId of Object.keys(schedules.zoneAccessBySlot)) {
  const zoneStart = scheduleText.indexOf('  "zoneAccessBySlot": {');
  const zoneEnd = scheduleText.indexOf('\n  "monks"', zoneStart);
  const marker = `    "${slotId}": {`;
  const start = scheduleText.indexOf(marker, zoneStart);
  if (start < 0 || start > zoneEnd) continue;
  let cursor = start + marker.length;
  let depth = 1;
  while (cursor < scheduleText.length && depth > 0) {
    if (scheduleText[cursor] === '{') depth++;
    else if (scheduleText[cursor] === '}') depth--;
    cursor++;
  }
  if (depth !== 0) continue;
  const end = cursor - 1;
  const closed = ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open';
  const additions = ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_escalera', 'torre_rellano', 'aula_lectura']
    .map((id) => `      "${id}": "${closed}"`);
  let block = scheduleText.slice(start, end);
  for (const id of ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_escalera', 'torre_rellano', 'aula_lectura']) {
    block = block.replace(new RegExp(`\\n      "${id}": "(?:open|restricted)",?`), '');
  }
  block = block.replace(/\s*$/, '');
  if (block.endsWith(',')) block = block.slice(0, -1);
  const rebuilt = block + ',\n' + additions.join(',\n') + '\n    }';
  scheduleText = scheduleText.slice(0, start) + rebuilt + scheduleText.slice(cursor);
}
writeFileSync(schedulesPath, scheduleText);
console.log('C3 actualizado: ' + c3.floors.map((floor) => `${floor.id}:${floor.shortName}`).join(', '));
