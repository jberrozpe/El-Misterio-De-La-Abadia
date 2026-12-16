import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { findGridPath, nextStair } from '../src/game/pathfinding.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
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

test('A.6.2 · la Torre ocupa dos plantas de 18×18 dentro de la reserva y el Archivo sigue sin construir', () => {
  assert.equal(c3.floors.length, 5);
  for (const id of [3, 4]) {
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
  for (let y = 1; y <= 8; y++) for (let x = 11; x <= 16; x++) {
    assert.equal(pb.structureRows[y][x], '.');
    assert.equal(pb.floorRows[y][x], '.');
    assert.equal(passable(3, x, y), false);
  }
  for (const id of [3, 4]) for (const zone of floors.get(id).zones) {
    assert(!/archivo|plano|observatorio|camara|sotano/i.test(zone.id + zone.label));
  }
  for (const [anchor, point] of Object.entries(c3.anchors)) {
    assert(![3, 4].includes(point.floor ?? 0), `El ancla ${anchor} no debe adelantar contenido de la Torre`);
  }
});

test('A.6.2 · puerta de edificio y escalera mayor son conexiones recíprocas y la Torre no sustituye el coro', () => {
  assert.equal(c3.stairs.length, 10);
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
  assert.equal(route.waypoints.length, 20);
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
  const groundDoor = floors.get(0).doors.find((door) => door.id === 'paso_0_33');
  assert(groundDoor.allowedMonkIds.includes(pilotId));
  assert.deepEqual(groundDoor.allowedMonkIds.slice(0, 4), ['copista', 'bibliotecario', 'iluminador', 'prior']);
});

test('A.6.2 · las agendas narrativas y los accesos anteriores quedan separados de la ruta de prueba', () => {
  assert.equal(schedules.monks.length, 14);
  assert(!schedules.monks.some((monk) => monk.id === pilotId));
  assert.equal(schedules.monks.reduce((total, monk) => total + monk.schedule.sexta.waypoints.length, 0) > 0, true);
  for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
    for (const zone of ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_escalera', 'torre_rellano', 'aula_lectura']) {
      assert.equal(access[zone], ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open', `${slotId}:${zone}`);
    }
    assert.equal(access.scriptorium, ['laudes', 'visperas', 'completas', 'maitines'].includes(slotId) ? 'restricted' : 'open');
  }
});
