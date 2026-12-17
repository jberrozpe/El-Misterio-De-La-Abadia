import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

// A.6.5 · Segunda altura de la Torre: Observatorio austero.
// No toca data/abbey_map.json, rutas_a62.json, pistas, diálogos, objetivos ni
// los textos del plano de uso. Las cuatro conexiones de A.6.2 permanecen
// literalmente iguales; se añade el segundo tramo de la escalera mayor.
const c3Path = new URL('../data/abbey_c3.json', import.meta.url);
const schedulesPath = new URL('../data/horarios.json', import.meta.url);
const c3 = JSON.parse(readFileSync(c3Path, 'utf8'));
const schedules = JSON.parse(readFileSync(schedulesPath, 'utf8'));

const floor4 = c3.floors.find((floor) => floor.id === 4);
assert(floor4, 'Falta Torre · Aula de lectura');
const pb = c3.floors.find((floor) => floor.id === 3);
assert(pb, 'Falta Torre · Planta baja');

// A.6.5 · El atril del plano recupera su casilla de mueble en (3,8). En A.6.4
// la fila perdió la «L» y el atril sólo quedaba sugerido por su luz y su
// rótulo; el acabado definitivo vuelve a dibujarlo como pieza de castaño.
// No cambia el ancla (3.5 · 8.5), ni la pista, ni la interacción.
assert(['W.........WHHL.HHW', 'W..L......WHHL.HHW'].includes(pb.structureRows[8]));
pb.structureRows[8] = 'W..L......WHHL.HHW';
assert.equal(pb.structureRows[8].length, 18);

// Segundo tramo dentro de la misma caja sudeste de 7 × 7. El '<' de la
// bajada al Vestíbulo sigue en (12,12); el '>' nuevo queda en (15,12).
const row12 = 'W' + '.'.repeat(11) + '<' + '..' + '>' + '.' + 'W';
assert.equal(row12.length, 18);
assert.equal(row12[12], '<');
assert.equal(row12[15], '>');
assert.equal(floor4.structureRows[12].length, 18);
const withoutUp = floor4.structureRows[12].replace('>', '.');
assert.equal(withoutUp, 'W...........<....W', 'El Aula cambió fuera de la casilla del segundo tramo');
floor4.structureRows[12] = row12;
// El rellano de la 1.ª altura incluye también la franja x9 que hay ante la
// boca de la caja: desde ella se ven las mesas y la bajada. Esa franja sigue
// siendo Aula a efectos de recorrido; solo cambia el rótulo de zona al pisarla.
const rellano4 = floor4.zones.find((zone) => zone.id === 'torre_rellano');
assert(rellano4, 'Falta el rellano del Aula');
rellano4.minGx = 9;
// Una mesa breve de castaño en el tramo sur, visible desde el rellano y sin
// cerrar el paso entre la boca de la escalera y las mesas largas del norte.
assert(['W.........W......W', 'W...TTT...W......W'].includes(floor4.structureRows[14]));
floor4.structureRows[14] = 'W...TTT...W......W';
assert.equal(floor4.structureRows[14].length, 18);
for (const stop of [[7.5, 12.5], [4.5, 9.5], [12.5, 12.5]]) {
  assert.notEqual(floor4.structureRows[Math.floor(stop[1])][Math.floor(stop[0])], 'T');
}

// Segunda altura · 18 × 18, misma envolvente y mismo origen C3 que el Aula.
// Caja de escalera sudeste intacta (x10–16 / y10–16, hueco oeste en la fila 12).
// Mesa de las horas: dos losas de piedra (8,9) y (9,9) bajo el óculo cenital.
// Machón de sillería (5–6, 14–16) adosado al muro sur; el estante sur (4,16)
// queda a su poniente, en el rincón, fuera del eje de llegada. El muro sur
// (y17) sigue alto mientras se está en el rellano y lo oculta desde allí.
const observatoryInterior = [
  'WWWWWWWWWWWWWWWWWW', // 0 · muro norte
  'W................W', // 1
  'W................W', // 2
  'W................W', // 3
  'W................W', // 4
  'W................W', // 5
  'W................W', // 6
  'W................W', // 7
  'W................W', // 8
  'W.......TTWWWWWWWW', // 9 · mesa (8,9) y (9,9); muro norte de la caja
  'W.........W......W', // 10
  'W.........W......W', // 11
  'W' + '.'.repeat(14) + '<' + '.' + 'W', // 12 · hueco oeste de la caja y '<' del segundo tramo en x15
  'W.........W......W', // 13
  'W....WW...W......W', // 14 · machón
  'W....WW...W......W', // 15 · machón
  'W..H.WW...W......W', // 16 · estante sur (3,16) junto al machón; muro sur en y17
  'WWWWWWWWWWWWWWWWWW', // 17 · muro sur
];
assert.equal(observatoryInterior.length, 18);
const observatoryRows = observatoryInterior.map((row) => {
  assert.equal(row.length, 18, row);
  return row;
});
assert.equal(observatoryRows[12][15], '<');
assert.equal(observatoryRows[12][10], '.');
assert.equal(observatoryRows[9][8], 'T');
assert.equal(observatoryRows[9][9], 'T');
assert.equal(observatoryRows[16][3], 'H');
const floor5 = {
  id: 5,
  name: 'Torre · Observatorio',
  shortName: 'Observatorio',
  buildingId: 'torre',
  buildingName: 'Torre de la Biblioteca',
  elevation: 2,
  style: 'tower',
  originGx: 73,
  originGy: 1,
  debugEntry: 'torre_observatorio',
  accessLike: {},
  width: 18,
  height: 18,
  floorRows: Array.from({ length: 18 }, () => 'S'.repeat(18)),
  structureRows: observatoryRows,
  lights: [
    { id: 'luz_observatorio_mesa', kind: 'candle', gx: 8.5, gy: 9.5, radius: 118, color: '#ffb45c' },
    { id: 'luz_observatorio_rellano', kind: 'candle', gx: 14.5, gy: 15.5, radius: 108, color: '#ffb45c' },
  ],
  zones: [
    { id: 'torre_observatorio', label: 'Observatorio', minGx: 1, maxGx: 16.999, minGy: 1, maxGy: 16.999, labelGx: 8.5, labelGy: 5.5 },
    // El rellano alto incluye la franja x9 (el umbral de salida de la caja):
    // desde ella ya se ve el óculo con la nave abierta, sin llegar a la nave.
    { id: 'torre_rellano_alto', label: 'Rellano del Observatorio', minGx: 9, maxGx: 16.999, minGy: 10, maxGy: 16.999, labelGx: 12.5, labelGy: 15.5 },
  ],
  doors: [],
};

const existing = c3.floors.findIndex((floor) => floor.id === 5);
if (existing >= 0) c3.floors[existing] = floor5;
else c3.floors.push(floor5);
assert.equal(c3.floors.length, 6);
assert.deepEqual(c3.floors.map((floor) => floor.id), [0, 1, 2, 3, 4, 5]);

// Los cuatro enlaces de A.6.2 no se tocan: solo se añaden los dos del segundo tramo.
const stairsBefore = c3.stairs.filter((link) => !link.id.startsWith('torre_escalera_alta_'));
assert.equal(stairsBefore.length, 10);
const alta = [
  {
    id: 'torre_escalera_alta_subir',
    label: 'Subir la escalera mayor al Observatorio',
    fromFloor: 4, fromGx: 15.5, fromGy: 12.5,
    toFloor: 5, toGx: 15.5, toGy: 12.5,
    kind: 'stairs', direction: 'up',
  },
  {
    id: 'torre_escalera_alta_bajar',
    label: 'Bajar la escalera mayor al Aula de lectura',
    fromFloor: 5, fromGx: 15.5, fromGy: 12.5,
    toFloor: 4, toGx: 15.5, toGy: 12.5,
    kind: 'stairs', direction: 'down',
  },
];
// El enlace de bajada de A.6.2 sigue antes que el nuevo en la lista: nextStair
// desempata por orden declarado y desde la 1.ª altura sigue eligiendo bajar.
const oldBajarIndex = c3.stairs.findIndex((link) => link.id === 'torre_escalera_bajar');
assert(oldBajarIndex >= 0);
c3.stairs = [...stairsBefore, ...alta];
assert(c3.stairs.findIndex((link) => link.id === 'torre_escalera_bajar') <
  c3.stairs.findIndex((link) => link.id === 'torre_escalera_alta_subir'));

// Punto de entrada de F1 para la planta nueva. Los existentes no se cambian.
c3.teleports.torre_observatorio = { floor: 5, gx: 8.5, gy: 12.5, label: 'Observatorio' };

// Accesos: las dos zonas nuevas se rigen por la misma regla que la Torre.
for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
  for (const zone of ['torre_observatorio', 'torre_rellano_alto']) {
    access[zone] = ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open';
  }
}

const write = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
write(c3Path, c3);
write(schedulesPath, schedules);
console.log('A.6.5 · C3 con seis plantas; Observatorio 18×18 en (73,1), elevación 2;');
console.log('  enlaces nuevos torre_escalera_alta_subir / torre_escalera_alta_bajar en (15.5·12.5).');
