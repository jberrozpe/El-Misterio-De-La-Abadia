import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { findGridPath, nextStair } from '../src/game/pathfinding.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
const gameplay = readData('gameplay');
const route = readData('rutas_a62');
const floors = new Map(c3.floors.map((floor) => [floor.id, floor]));
const pilotId = route.monkId;
const blocked = new Set('WAKBDHTLQMUVXZcnjsbmro fpqlut'.replace(' ', '').split(''));
const passable = (floorId, x, y) => {
  const floor = floors.get(floorId);
  if (!floor || x < 0 || y < 0 || x >= floor.width || y >= floor.height) return false;
  const fc = floor.floorRows[y][x];
  const sc = floor.structureRows[y][x];
  if (fc === '.' || fc === 'W') return false;
  if (floor.doors.some((door) => door.gx === x && door.gy === y && door.allowedMonkIds?.includes(pilotId))) return true;
  return !blocked.has(sc);
};

test('A.6.5 · la Torre ocupa tres alturas de 18×18 sobre rasante y abre el Archivo reservado de 7×8 en el nordeste', () => {
  assert.equal(c3.floors.length, 6);
  for (const id of [3, 4, 5]) {
    const floor = floors.get(id);
    assert.equal(floor.width, 18);
    assert.equal(floor.height, 18);
    assert.equal(floor.buildingId, 'torre');
    assert.equal(floor.originGx, 73);
    assert.equal(floor.originGy, 1);
    assert(floor.originGx + floor.width - 1 < c3.reserve.maxGx);
    assert(floor.originGy + floor.height - 1 <= 34);
    for (let i = 0; i < 18; i++) {
      for (const [x, y] of [[i, 0], [i, 17], [0, i], [17, i]]) {
        if (id === 3 && x === 0 && y === 9) assert.equal(floor.structureRows[y][x], '.');
        else assert.equal(floor.structureRows[y][x], 'W');
      }
    }
  }
  const pb = floors.get(3);
  const vestibulo = pb.zones.find((zone) => zone.id === 'torre_vestibulo');
  assert.equal(Math.floor(vestibulo.maxGx) - vestibulo.minGx + 1, 8);
  assert.equal(Math.floor(vestibulo.maxGy) - vestibulo.minGy + 1, 16);
  const aula = floors.get(4).zones.find((zone) => zone.id === 'aula_lectura');
  assert.equal(Math.floor(aula.maxGx) - aula.minGx + 1, 16);
  assert.equal(Math.floor(aula.maxGy) - aula.minGy + 1, 16);
  const archivo = pb.zones.find((zone) => zone.id === 'torre_archivo');
  assert.equal(archivo?.label, 'Archivo reservado');
  // Recinto de 7 × 8: muro oeste x=10..16 / y=1..8, con el interior x=11..16.
  assert.equal(16 - 10 + 1, 7);
  assert.equal(8 - 1 + 1, 8);
  for (let y = 1; y <= 8; y++) {
    for (let x = 10; x <= 16; x++) {
      assert.notEqual(pb.floorRows[y][x], '.');
      if (x === 10 && y !== 5) assert.equal(pb.structureRows[y][x], 'W');
      if (x >= 11) assert.notEqual(pb.structureRows[y][x], 'W');
    }
  }
  assert.equal(pb.floorRows[0][10], 'S');
  for (let y = 1; y <= 8; y++) for (let x = 11; x <= 16; x++) {
    assert.equal(pb.structureRows[y][x] === 'W', false);
  }
  assert.equal(pb.structureRows[1][11], 'H');
  assert.equal(pb.structureRows[3][12], 'L');
  assert.equal(pb.structureRows[8][13], 'L');
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert.equal(door?.lockGroupId, 'archivo_reservado');
  assert.equal(door?.gx, 10);
  assert.equal(door?.gy, 5);
  assert.equal(door?.requiredKeyId, 'llave_biblioteca');
  assert.deepEqual(door?.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.deepEqual(door?.deductionAccess.requiredAnyClueIds, ['ded_acceso_saboteado', 'ded_culpable_copista']);
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(pb.readables.map((item) => item.id), [
    'atril_oeste_alto', 'atril_este_alto', 'atril_oeste_bajo', 'atril_este_bajo'
  ]);
  for (const item of pb.readables) assert.equal(pb.structureRows[Math.floor(item.gy)][Math.floor(item.gx)], 'L');
  assert.equal(c3.anchors.mapa_biblioteca.floor, 3);
  assert.equal(c3.anchors.mapa_biblioteca.gx, 3.5);
  assert.equal(c3.anchors.mapa_biblioteca.gy, 8.5);
  assert.equal(c3.anchors.tratado_prohibido.floor, 3);
  assert.equal(c3.anchors.tratado_prohibido.gx, 13.5);
  assert.equal(c3.anchors.tratado_prohibido.gy, 8.5);
  assert.equal(c3.teleports.biblioteca, undefined);
  assert.equal(c3.teleports.biblioteca_galeria, undefined);
  assert.equal(c3.teleports.biblioteca_prohibida, undefined);
  assert.equal(c3.teleports.torre_archivo.floor, 3);
  assert.equal(c3.floors[0].doors.find((item) => item.lockGroupId === 'biblioteca')?.legacySealed, true);
  assert(c3.floors[0].doors.filter((item) => item.lockGroupId === 'sala_secreta').every((item) => item.legacySealed));
  // La calle de consulta enlaza el umbral con la aproximación al atril del sur.
  const openCorridor = (x, y) => {
    const cell = floors.get(3).structureRows[y]?.[x];
    return cell !== undefined && cell !== 'W' && !blocked.has(cell) && cell !== 'H' && 'BL'.includes(cell) === false;
  };
  const archiveWay = pb.wayfinding.route;
  assert.deepEqual(archiveWay[0], [11, 5]);
  assert.deepEqual(archiveWay.at(-1), [14, 8]);
  for (let i = 0; i < archiveWay.length; i++) {
    const [x, y] = archiveWay[i];
    assert(openCorridor(x, y), `${x},${y}`);
    if (i) assert.equal(Math.abs(x - archiveWay[i - 1][0]) + Math.abs(y - archiveWay[i - 1][1]), 1);
  }
  assert.equal(pb.structureRows[8][13], 'L');
});

test('A.6.2 · puerta de edificio y escalera mayor son conexiones recíprocas y la Torre no sustituye el coro', () => {
  assert.equal(c3.stairs.length, 12);
  const byId = new Map(c3.stairs.map((link) => [link.id, link]));
  const entrance = byId.get('galeria_torre_entrada');
  assert.deepEqual({ kind: entrance.kind, direction: entrance.direction }, { kind: 'doorway', direction: 'level' });
  assert.equal(entrance.fromFloor, 0);
  assert.equal(entrance.toFloor, 3);
  const reverse = c3.stairs.find((link) => link.fromFloor === entrance.toFloor && link.toFloor === entrance.fromFloor &&
    link.fromGx === entrance.toGx && link.fromGy === entrance.toGy && link.toGx === entrance.fromGx && link.toGy === entrance.fromGy);
  assert(reverse);
  assert.equal(byId.get('torre_escalera_subir').direction, 'up');
  assert.equal(byId.get('torre_escalera_bajar').direction, 'down');
  for (const link of c3.stairs) {
    assert(passable(link.fromFloor, Math.floor(link.fromGx), Math.floor(link.fromGy)), link.id);
    assert(passable(link.toFloor, Math.floor(link.toGx), Math.floor(link.toGy)), link.id);
  }
  assert.equal(nextStair(c3.stairs, 0, 2).toFloor, 1);
  assert.equal(nextStair(c3.stairs, 2, 0).toFloor, 1);
  assert.equal(nextStair(c3.stairs, 0, 4).id, 'galeria_torre_entrada');
  assert.equal(nextStair(c3.stairs, 4, 0).id, 'torre_escalera_bajar');
  assert.equal(nextStair(c3.stairs, 3, 4).id, 'torre_escalera_subir');
});

test('A.6.2 · la ruta técnica cruza Scriptorium, Galería, Vestíbulo y Aula sin atajos', () => {
  assert.equal(route.technical, true);
  assert.equal(route.waypoints.length, 35);
  assert.deepEqual([...new Set(route.waypoints.map((point) => point.floor))].sort(), [0, 3, 4]);
  for (const point of route.waypoints) {
    assert(passable(point.floor, Math.floor(point.gx), Math.floor(point.gy)), `${point.floor}:${point.gx},${point.gy}`);
  }
  const transitions = [];
  for (let i = 0; i < route.waypoints.length; i++) {
    const from = route.waypoints[i];
    const to = route.waypoints[(i + 1) % route.waypoints.length];
    if (from.floor === to.floor) {
      const floor = floors.get(from.floor);
      const path = findGridPath(from, to, floor.width, floor.height,
        (x, y) => passable(from.floor, x, y));
      assert(path.length > 0, `Tramo sin ruta ${i}: ${from.floor} (${from.gx},${from.gy}) → (${to.gx},${to.gy})`);
    } else {
      const link = nextStair(c3.stairs, from.floor, to.floor);
      assert(link, `Sin conexión ${from.floor} → ${to.floor}`);
      transitions.push(link.id);
    }
  }
  assert.deepEqual(transitions, [
    'galeria_torre_entrada', 'torre_escalera_subir', 'torre_escalera_bajar', 'galeria_torre_salida'
  ]);
  const archiveStops = route.waypoints.filter((point) => point.floor === 3 &&
    point.gx >= 10 && point.gx < 17 && point.gy >= 1 && point.gy < 9);
  assert(archiveStops.some((point) => point.gx === 14.5 && point.gy === 8.5), 'La ruta técnica no llega al atril del sur');
  assert(archiveStops.some((point) => point.gx === 11.5 && point.gy === 5.5), 'La ruta técnica no cruza el arco del Archivo');
  const groundDoor = floors.get(0).doors.find((door) => door.id === 'paso_0_33');
  assert(groundDoor.allowedMonkIds.includes(pilotId));
  assert.deepEqual(groundDoor.allowedMonkIds.slice(0, 4), ['copista', 'bibliotecario', 'iluminador', 'prior']);
});

test('A.6.2 · las agendas narrativas y los accesos anteriores quedan separados de la ruta de prueba', () => {
  assert.equal(schedules.monks.length, 14);
  assert(!schedules.monks.some((monk) => monk.id === pilotId));
  assert.equal(schedules.monks.reduce((total, monk) => total + monk.schedule.sexta.waypoints.length, 0) > 0, true);
  for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
    for (const zone of ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_archivo', 'torre_escalera', 'torre_rellano', 'aula_lectura']) {
      assert.equal(access[zone], ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open', `${slotId}:${zone}`);
    }
    assert.equal(access.scriptorium, ['laudes', 'visperas', 'completas', 'maitines'].includes(slotId) ? 'restricted' : 'open');
  }
  const bib = schedules.monks.find((monk) => monk.id === 'bibliotecario');
  assert(bib);
  for (const slot of Object.keys(bib.schedule)) assert(Array.isArray(bib.schedule[slot].waypoints) && bib.schedule[slot].waypoints.length > 0, slot);
  assert.deepEqual(schedules.c3.bibliotecario.sexta.posts, [[72, 29, 6, 0], [4, 9, 0, 3], [15, 5, 0, 3], [14, 7, 2, 3]]);
  for (const slot of ['sexta', 'visperas', 'completas', 'maitines']) assert.equal(schedules.c3.bibliotecario[slot].room, 'torre_archivo');
  assert.equal(bib.schedule.sexta.room, 'biblioteca');
  assert.equal(schedules.c3Sleep.bibliotecario.room, 'torre_archivo');
  assert.equal(schedules.c3Sleep.bibliotecario.floor, 3);
  assert.equal(schedules.c3Sleep.bibliotecario.gx, 12.5);
  assert.equal(schedules.c3Sleep.bibliotecario.gy, 7.5);
});
