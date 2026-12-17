import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

// A.6.3 · El Archivo reservado sustituye al anexo oriental como destino de M2.
// El mapa histórico (abbey_map.json) no se toca. Las ranuras C3 son las mismas.
const c3Path = new URL('../data/abbey_c3.json', import.meta.url);
const schedulesPath = new URL('../data/horarios.json', import.meta.url);
const c3 = JSON.parse(readFileSync(c3Path, 'utf8'));
const schedules = JSON.parse(readFileSync(schedulesPath, 'utf8'));
const floor = c3.floors.find((item) => item.id === 3);
const base = c3.floors.find((item) => item.id === 0);
assert(floor, 'Falta Torre · Planta baja');
assert(base, 'Falta la planta baja de la abadía');

const replaceAt = (row, x, value) => row.slice(0, x) + value + row.slice(x + 1);
const row = (text) => {
  assert.equal(text.length, 18, text);
  return text;
};

// Recinto nordeste de 7 × 8: muro oeste en x=10 (con hueco en y=5), interior
// x=11..16 / y=1..8. El pasillo central queda entre x=13..14 y baja hasta el sur.
const structure = [
  row('W.........WHHHHHHW'), // 1 · estantes al norte
  row('W.........WH....HW'), // 2
  row('W.........WHL..LHW'), // 3 · dos atriles corrientes
  row('W.........WH....HW'), // 4
  row('W................W'), // 5 · arco bajo en (10,5)
  row('W.........WHL..LHW'), // 6 · otros dos atriles corrientes
  row('W.........WB....HW'), // 7 · lecho discreto del Bibliotecario
  row('W.........WHHL.HHW'), // 8 · atril del sur (13,8), flanqueado por estantes
];
const floors = [
  row('SSSSSSSSSSSSSSSSSS'),
  row('SSSSSSSSSSSSSSSSSS'), row('SSSSSSSSSSSSSSSSSS'), row('SSSSSSSSSSSSSSSSSS'),
  row('SSSSSSSSSSSSSSSSSS'), row('SSSSSSSSSSSSSSSSSS'), row('SSSSSSSSSSSSSSSSSS'),
  row('SSSSSSSSSSSSSSSSSS'), row('SSSSSSSSSSSSSSSSSS'),
];
for (let y = 1; y <= 8; y++) {
  floor.structureRows[y] = structure[y - 1];
  floor.floorRows[y] = floors[y - 1];
}
// Atril del plano en el Vestíbulo, a dos pasos del umbral oeste y antes del arco.
floor.structureRows[8] = replaceAt(floor.structureRows[8], 3, 'L');

// Anexo oriental: queda en C3 como geometría heredada, pero sin acceso jugable,
// sin teleportadores de F1, sin rutinas y sin atriles o pistas activas.
for (const [x, y] of [[78, 36], [81, 47], [86, 57], [81, 58]]) {
  if (base.structureRows[y]?.[x] === 'L') base.structureRows[y] = replaceAt(base.structureRows[y], x, 'H');
}
for (const door of base.doors) {
  if (door.lockGroupId === 'biblioteca') {
    door.legacySealed = true;
    delete door.deductionAccess;
  }
  if (door.lockGroupId === 'sala_secreta') {
    door.legacySealed = true;
    if (door.label) door.label = 'Puerta clausurada del anexo (inerte)';
  }
}

const oldArchiveDoor = base.doors.find((door) => door.lockGroupId === 'biblioteca');
assert(oldArchiveDoor, 'Falta la puerta antigua de la Biblioteca');
const deductionAccess = {
  requiredAnyClueIds: ['ded_acceso_saboteado', 'ded_culpable_copista'],
  lockedLabel: 'Puerta cerrada del Archivo reservado',
  lockedMessage:
    'El plano no abre la cerradura. Puedes usar la llave de la Biblioteca, descubrir el mecanismo con «Acceso saboteado en Vísperas» o «El Copista entró en Completas», o seguir a fray Sancho en Sexta.',
  unlockedMessage:
    'Has descubierto el mecanismo ordinario de la puerta: el Archivo reservado queda abierto.',
};
floor.doors = floor.doors.filter((door) => door.id !== 'paso_3_archivo');
floor.doors.push({
  id: 'paso_3_archivo',
  gx: 10,
  gy: 5,
  zoneA: 'torre_paso',
  zoneB: 'torre_archivo',
  lockGroupId: 'archivo_reservado',
  masterGroup: 'archivo_reservado',
  requiredKeyId: 'llave_biblioteca',
  allowedMonkIds: ['bibliotecario', 'prior'],
  startsLocked: true,
  label: 'Puerta del Archivo reservado',
  deductionAccess,
});

const archiveZone = {
  id: 'torre_archivo',
  label: 'Archivo reservado',
  minGx: 11,
  maxGx: 16.999,
  minGy: 1,
  maxGy: 8.999,
  labelGx: 14,
  labelGy: 4.5,
};
floor.zones = floor.zones.filter((zone) => zone.id !== 'torre_archivo');
const pasoIndex = floor.zones.findIndex((zone) => zone.id === 'torre_paso');
floor.zones.splice(pasoIndex + 1, 0, archiveZone);

for (const zone of base.zones) {
  if (zone.id === 'biblioteca_galeria') zone.label = 'Anexo oriental · galería (inerte)';
  if (zone.id === 'biblioteca') zone.label = 'Anexo oriental · biblioteca (inerte)';
  if (zone.id === 'biblioteca_prohibida') zone.label = 'Anexo oriental · reserva (inerte)';
}

const planLight = floor.lights.find((light) => light.id === 'luz_torre_vestibulo_oeste');
assert(planLight, 'Falta la luz del Vestíbulo');
Object.assign(planLight, { gx: 3.5, gy: 8.5, radius: 138 });
for (const id of ['luz_torre_archivo_oeste', 'luz_torre_archivo_sur']) {
  floor.lights = floor.lights.filter((light) => light.id !== id);
}
floor.lights.push(
  { id: 'luz_torre_archivo_oeste', kind: 'candle', gx: 12.5, gy: 3.5, radius: 118, color: '#ffb45c' },
  { id: 'luz_torre_archivo_sur', kind: 'candle', gx: 13.5, gy: 8.5, radius: 132, color: '#ffb45c' },
);

floor.readables = [
  {
    id: 'atril_oeste_alto',
    label: 'Atril oeste alto',
    title: 'Salmos glosados',
    detail: 'Un salmo comentado con letra del siglo anterior. El lomo está entero y no guarda sello ni hojas sueltas.',
    gx: 12.5,
    gy: 3.5,
  },
  {
    id: 'atril_este_alto',
    label: 'Atril este alto',
    title: 'Crónica de los abades',
    detail: 'Un cartulario corriente del scriptorium. Sus cuadernillos están cosidos y completos.',
    gx: 15.5,
    gy: 3.5,
  },
  {
    id: 'atril_oeste_bajo',
    label: 'Atril oeste bajo',
    title: 'Arte de contar las horas',
    detail: 'Un tratado de cómputo eclesiástico. La encuadernación es nueva y el lacre sigue intacto.',
    gx: 12.5,
    gy: 6.5,
  },
  {
    id: 'atril_este_bajo',
    label: 'Atril este bajo',
    title: 'Vidas de los Padres',
    detail: 'Un volumen de lectura diaria. No le falta ninguna hoja ni tiene señales de fuerza en el cosido.',
    gx: 15.5,
    gy: 6.5,
  },
];

Object.assign(c3.anchors.mapa_biblioteca, { floor: 3, gx: 3.5, gy: 8.5, room: 'torre_vestibulo' });
Object.assign(c3.anchors.tratado_prohibido, { floor: 3, gx: 13.5, gy: 8.5, room: 'torre_archivo' });
delete c3.teleports.biblioteca_galeria;
delete c3.teleports.biblioteca;
delete c3.teleports.biblioteca_prohibida;
c3.teleports.torre_archivo = { floor: 3, gx: 14.5, gy: 5.5, label: 'Archivo reservado' };

for (const visit of c3.accessVisits) {
  if (visit.monk !== 'bibliotecario' || visit.slot !== 'sexta') continue;
  if (visit.index === 1) Object.assign(visit, { floor: 3, gx: 4.5, gy: 9.5 });
  if (visit.index === 2) Object.assign(visit, { floor: 3, gx: 14.5, gy: 5.5 });
  if (visit.index === 3) Object.assign(visit, { floor: 3, gx: 14.5, gy: 7.5 });
}

// Horarios C3: sólo cambian las cuatro franjas de Sancho que transitaban el anexo.
// Se conservan sus 14 monjes, las seis franjas y el número de paradas de cada una.
schedules.c3.bibliotecario = {
  sexta: {
    room: 'torre_archivo',
    activity: 'Revisando el Archivo reservado y sus anaqueles',
    pinFacing: false,
    posts: [[72, 29, 6, 0], [4, 9, 0, 3], [14, 5, 0, 3], [14, 7, 2, 3]],
  },
  visperas: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[4, 9, 0], [14, 5, 0], [14, 7, 2]],
  },
  completas: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[4, 10, 0], [14, 5, 0], [14, 7, 2], [14, 3, 6]],
  },
  maitines: {
    room: 'torre_archivo',
    activity: 'Vigilando el Vestíbulo y el Archivo reservado',
    pinFacing: false,
    posts: [[14, 5, 2], [4, 9, 4]],
  },
};
schedules.c3Sleep = {
  bibliotecario: {
    floor: 3,
    gx: 12.5,
    gy: 7.5,
    room: 'torre_archivo',
    facing: 4,
  },
};
for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
  access.torre_archivo = ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open';
}

writeFileSync(c3Path, JSON.stringify(c3, null, 2) + '\n');
writeFileSync(schedulesPath, JSON.stringify(schedules, null, 2) + '\n');
console.log('A.6.3 · datos actualizados: Archivo reservado, anexo inerte y rutas del Bibliotecario.');
