import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

// A.6.6 · Sótano y Cámara de Seshat. La planta 6 nace sellada: no se añade
// ninguna escalera ni puerta a `stairs`, `doors` o `anchors`. Los dos enlaces
// reservados para A.6.7 quedan documentados aparte, en `sealedLinks`.
const c3Path = new URL('../data/abbey_c3.json', import.meta.url);
const schedulesPath = new URL('../data/horarios.json', import.meta.url);
const c3 = JSON.parse(readFileSync(c3Path, 'utf8'));
const schedules = JSON.parse(readFileSync(schedulesPath, 'utf8'));

// 16 × 16 exteriores; interior x1–14 / y1–14. La caja suroeste ocupa
// (1–4, 11–14), abre al norte por la losa (3,10) y se separa de la nave por
// el muro x5 / y10. Los cuatro soportes son V en (4,2), (11,2), (4,9) y
// (11,9); el plinto central vacío ocupa las cuatro losas (7–8, 5–6).
const rows = [
  'WWWWWWWWWWWWWWWW',
  'W..............W',
  'W...V......V...W',
  'W..............W',
  'W..............W',
  'W......VV......W',
  'W......VV......W',
  'W..............W',
  'W..............W',
  'W...V......V...W',
  'WWW.WW.........W',
  'W....W.........W',
  'W....W.........W',
  'W....W.........W',
  'W....W.........W',
  'WWWWWWWWWWWWWWWW',
];
assert.equal(rows.length, 16);
for (const [i, row] of rows.entries()) {
  assert.equal(row.length, 16, `Fila ${i}: ${row}`);
}
assert.equal(rows[3 - 1][4], 'V');
assert.equal(rows[10][3], '.');
assert.equal(rows[11][5], 'W');

const floor6 = {
  id: 6,
  name: 'Torre · Cámara de Seshat',
  shortName: 'Cámara de Seshat',
  buildingId: 'torre',
  buildingName: 'Torre de la Biblioteca',
  elevation: -1,
  style: 'tower',
  originGx: 74,
  originGy: 2,
  debugEntry: 'torre_camara_seshat',
  accessLike: {},
  width: 16,
  height: 16,
  floorRows: Array.from({ length: 16 }, () => 'S'.repeat(16)),
  structureRows: rows,
  lights: [
    { id: 'luz_camara_seshat_umbral', kind: 'candle', gx: 2.5, gy: 12.5, radius: 96, color: '#ffb45c' },
    { id: 'luz_camara_seshat_centro', kind: 'candle', gx: 8.5, gy: 7.5, radius: 122, color: '#ffb45c' },
    { id: 'luz_camara_seshat_norte', kind: 'candle', gx: 12.5, gy: 2.5, radius: 108, color: '#ffb45c' },
  ],
  zones: [
    {
      id: 'torre_camara_seshat',
      label: 'Cámara de Seshat',
      minGx: 1,
      maxGx: 14.999,
      minGy: 1,
      maxGy: 14.999,
      labelGx: 8,
      labelGy: 3.5,
    },
    {
      id: 'torre_escalera_secreta',
      label: 'Escalera secreta',
      minGx: 1,
      maxGx: 4.999,
      minGy: 11,
      maxGy: 14.999,
      labelGx: 3,
      labelGy: 12.5,
    },
  ],
  doors: [],
};

const existing = c3.floors.findIndex((floor) => floor.id === 6);
if (existing >= 0) c3.floors[existing] = floor6;
else c3.floors.push(floor6);
assert.deepEqual(c3.floors.map((floor) => floor.id), [0, 1, 2, 3, 4, 5, 6]);

// Los enlaces reservados no son aristas activas: viven fuera de `stairs`.
c3.sealedLinks = [
  {
    id: 'torre_escalera_secreta_bajar',
    label: 'Descender a la Cámara de Seshat',
    fromFloor: 5,
    fromGx: 3.5,
    fromGy: 16.5,
    toFloor: 6,
    toGx: 2.5,
    toGy: 13.5,
    kind: 'stairs',
    direction: 'down',
    state: 'sealed',
  },
  {
    id: 'torre_escalera_secreta_subir',
    label: 'Volver al Observatorio',
    fromFloor: 6,
    fromGx: 2.5,
    fromGy: 13.5,
    toFloor: 5,
    toGx: 3.5,
    toGy: 16.5,
    kind: 'stairs',
    direction: 'up',
    state: 'sealed',
  },
];
assert.equal(c3.stairs.length, 12);
assert(!c3.stairs.some((link) => link.fromFloor === 6 || link.toFloor === 6));

// F1 usa el punto de entrada de pruebas. No existe una entrada de juego.
c3.teleports.torre_camara_seshat = {
  floor: 6,
  gx: 8.5,
  gy: 8.5,
  label: 'Cámara de Seshat',
};

// Mismo criterio que el resto de zonas de la Torre; ninguna zona previa cambia.
for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
  for (const zone of ['torre_camara_seshat', 'torre_escalera_secreta']) {
    access[zone] = ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open';
  }
}

const write = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
write(c3Path, c3);
write(schedulesPath, schedules);
console.log('A.6.6 · C3 con siete plantas; Cámara de Seshat 16×16 en (74,2), elevación −1.');
console.log('  Enlaces secretos reservados fuera de stairs, estado sealed: torre_escalera_secreta_bajar / torre_escalera_secreta_subir.');
