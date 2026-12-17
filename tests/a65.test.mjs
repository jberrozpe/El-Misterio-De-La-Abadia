import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { findGridPath, nextStair } from '../src/game/pathfinding.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
const gameplay = readData('gameplay');
const route = readData('rutas_a62');
const clues = readData('pistas');
const floors = new Map(c3.floors.map((floor) => [floor.id, floor]));
const pb = floors.get(3);
const aula = floors.get(4);
const obs = floors.get(5);
const blocked = new Set('WAKBDHTLQMUVXZcnjsbmro fpqlut'.replace(' ', '').split(''));
const passable = (floorId, x, y) => {
  const floor = floors.get(floorId);
  if (!floor || x < 0 || y < 0 || x >= floor.width || y >= floor.height) return false;
  const fc = floor.floorRows[y][x];
  const sc = floor.structureRows[y][x];
  if (fc === '.' || fc === 'W') return false;
  if (floor.doors.some((door) => door.gx === x && door.gy === y && door.allowedMonkIds?.includes(route.monkId))) return true;
  return !blocked.has(sc);
};
const bfs = (floorId, start, isOpen) => {
  const floor = floors.get(floorId);
  const seen = new Set([`${start[0]},${start[1]}`]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (seen.has(k) || nx < 0 || ny < 0 || nx >= floor.width || ny >= floor.height) continue;
      if (!isOpen(nx, ny)) continue;
      seen.add(k); queue.push([nx, ny]);
    }
  }
  return seen;
};

test('A.6.5 · el Observatorio es la sexta planta: 18 × 18, origen (73,1), torre y elevación 2', () => {
  assert.equal(c3.floors.length, 7);
  assert.deepEqual(c3.floors.map((floor) => floor.id), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(obs.name, 'Torre · Observatorio');
  assert.equal(obs.buildingId, 'torre');
  assert.equal(obs.style, 'tower');
  assert.equal(obs.elevation, 2);
  assert.equal(obs.originGx, 73);
  assert.equal(obs.originGy, 1);
  assert.equal(obs.width, 18);
  assert.equal(obs.height, 18);
  assert.equal(obs.shortName, 'Observatorio');
  assert.equal(obs.debugEntry, 'torre_observatorio');
  assert.equal(obs.floorRows.length, 18);
  assert(obs.floorRows.every((row) => row === 'S'.repeat(18)));
  assert.equal(obs.zones.find((zone) => zone.id === 'torre_observatorio')?.label, 'Observatorio');
  assert.deepEqual(
    [obs.zones.find((zone) => zone.id === 'torre_rellano_alto')?.minGx, obs.zones.find((zone) => zone.id === 'torre_rellano_alto')?.minGy],
    [9, 10],
  );
  // Envolvente exterior cerrada salvo el hueco del rellano al oeste de la caja.
  for (let i = 0; i < 18; i++) {
    for (const [x, y] of [[i, 0], [i, 17], [0, i], [17, i]]) assert.equal(obs.structureRows[y][x], 'W');
  }
  assert.equal(obs.doors.length, 0);
  // Mesa de las horas bajo el óculo: dos losas (8,9) y (9,9).
  assert.equal(obs.structureRows[9][8], 'T');
  assert.equal(obs.structureRows[9][9], 'T');
  // Estante sur en (3,16) junto al muro sur y el machón (5–6, 14–16).
  assert.equal(obs.structureRows[16][3], 'H');
  for (let y = 14; y <= 16; y++) for (let x = 5; x <= 6; x++) assert.equal(obs.structureRows[y][x], 'W');
  assert.equal(obs.structureRows[16][17], 'W');
  // La caja sudeste sigue siendo de 7 × 7 (x10–16 / y10–16) con hueco en (10..11,12):
  // muro norte en y9, muro oeste en x10 y los paños exteriores en x17 e y17.
  for (let x = 10; x <= 17; x++) assert.equal(obs.structureRows[9][x], 'W');
  for (let y = 10; y <= 16; y++) {
    if (y === 12) assert.equal(obs.structureRows[y][10], '.');
    else assert.equal(obs.structureRows[y][10], 'W');
    for (let x = 11; x <= 16; x++) {
      assert.notEqual(obs.structureRows[y][x], 'W');
      assert.equal(obs.structureRows[y][17], 'W');
    }
  }
  for (let x = 0; x <= 17; x++) assert.equal(obs.structureRows[17][x], 'W');
  assert.equal(obs.structureRows[12][15], '<');
});

test('A.6.5 · segundo tramo de la escalera mayor: enlaces recíprocos nuevos en (15.5,12.5)', () => {
  assert.equal(c3.stairs.length, 12);
  const byId = new Map(c3.stairs.map((link) => [link.id, link]));
  assert.deepEqual(Object.keys(Object.fromEntries(c3.stairs.map((link) => [link.id, link]))).slice(0, 10), [
    'tramo_0_0', 'tramo_0_1', 'tramo_1_1', 'tramo_1_2', 'tramo_2_0', 'tramo_2_1',
    'galeria_torre_entrada', 'galeria_torre_salida', 'torre_escalera_subir', 'torre_escalera_bajar',
  ]);
  // Los cuatro enlaces de A.6.2 no cambian.
  assert.deepEqual(byId.get('galeria_torre_entrada'), {
    id: 'galeria_torre_entrada', label: 'Entrar al Vestíbulo de la Torre', fromFloor: 0, fromGx: 72.5, fromGy: 10.5,
    toFloor: 3, toGx: 1.5, toGy: 9.5, kind: 'doorway', direction: 'level',
  });
  assert.deepEqual(byId.get('torre_escalera_subir'), {
    id: 'torre_escalera_subir', label: 'Subir la escalera mayor al Aula de lectura', fromFloor: 3, fromGx: 12.5, fromGy: 12.5,
    toFloor: 4, toGx: 12.5, toGy: 12.5, kind: 'stairs', direction: 'up',
  });
  assert.deepEqual(byId.get('torre_escalera_bajar'), {
    id: 'torre_escalera_bajar', label: 'Bajar la escalera mayor al Vestíbulo', fromFloor: 4, fromGx: 12.5, fromGy: 12.5,
    toFloor: 3, toGx: 12.5, toGy: 12.5, kind: 'stairs', direction: 'down',
  });
  const up = byId.get('torre_escalera_alta_subir');
  const down = byId.get('torre_escalera_alta_bajar');
  assert.deepEqual({ ...up, label: undefined }, {
    id: 'torre_escalera_alta_subir', label: undefined, fromFloor: 4, fromGx: 15.5, fromGy: 12.5,
    toFloor: 5, toGx: 15.5, toGy: 12.5, kind: 'stairs', direction: 'up',
  });
  assert.deepEqual({ ...down, label: undefined }, {
    id: 'torre_escalera_alta_bajar', label: undefined, fromFloor: 5, fromGx: 15.5, fromGy: 12.5,
    toFloor: 4, toGx: 15.5, toGy: 12.5, kind: 'stairs', direction: 'down',
  });
  assert.equal(up.label, 'Subir la escalera mayor al Observatorio');
  assert.equal(down.label, 'Bajar la escalera mayor al Aula de lectura');
  assert.equal(aula.structureRows[12][15], '>');
  assert.equal(aula.structureRows[12][12], '<');
  // nextStair no confunde la bajada al Vestíbulo con el tramo nuevo.
  assert.equal(nextStair(c3.stairs, 3, 4).id, 'torre_escalera_subir');
  assert.equal(nextStair(c3.stairs, 3, 5).id, 'torre_escalera_subir');
  assert.equal(nextStair(c3.stairs, 4, 3).id, 'torre_escalera_bajar');
  assert.equal(nextStair(c3.stairs, 4, 5).id, 'torre_escalera_alta_subir');
  assert.equal(nextStair(c3.stairs, 5, 4).id, 'torre_escalera_alta_bajar');
  assert.equal(nextStair(c3.stairs, 5, 0).id, 'torre_escalera_alta_bajar');
  assert.equal(nextStair(c3.stairs, 0, 5).id, 'galeria_torre_entrada');
  for (const link of c3.stairs) {
    assert(passable(link.fromFloor, Math.floor(link.fromGx), Math.floor(link.fromGy)), link.id);
    assert(passable(link.toFloor, Math.floor(link.toGx), Math.floor(link.toGy)), link.id);
  }
});

test('A.6.5 · se sube y se baja por el mismo tramo; el estante sur no abre camino al sótano', () => {
  // Sólo hay una arista de planta sobre rasante: 3↔4 y 4↔5, y la nueva es recíproca.
  const towerLinks = c3.stairs.filter((link) => link.fromFloor >= 3 || link.toFloor >= 3);
  assert.equal(towerLinks.length, 6);
  const fromObs = c3.stairs.filter((link) => link.fromFloor === 5);
  assert.deepEqual(fromObs.map((link) => link.id), ['torre_escalera_alta_bajar']);
  // Sin puertas ni escaleras en la planta 5: sólo el rellano comunica con la nave.
  const reach = bfs(5, [15, 12], (x, y) => obs.structureRows[y][x] === '.');
  assert(reach.has('9,12') && reach.has('8,12') && reach.has('8,13') && reach.has('9,10') && reach.has('16,16'));
  assert(!reach.has('5,14') && !reach.has('3,16') && !reach.has('8,9'));
  // El estante sur no tiene interacción ni pista: los únicos inspectables de la Torre siguen en planta 3.
  assert.equal(obs.readables, undefined);
  assert.equal(Object.values(c3.anchors).some((anchor) => anchor.floor === 5), false);
  assert.equal(clues.inspectables.some((item) => /estante_sur|mesa_horas|horas/.test(item.id)), false);
  assert.equal(obs.doors.length, 0);
  assert.deepEqual(c3.anchors.mapa_biblioteca, { floor: 3, gx: 3.5, gy: 8.5, room: 'torre_vestibulo' });
  assert.deepEqual(c3.anchors.tratado_prohibido, { floor: 3, gx: 13.5, gy: 8.5, room: 'torre_archivo' });
  assert.equal(JSON.stringify(obs).match(/seshat|sótano|cámara|m6|escalera secreta/iu), null);
});

test('A.6.5 · las luces nuevas viven sólo en la planta 5 y no cambian las condiciones de M2', () => {
  assert.deepEqual(obs.lights, [
    { id: 'luz_observatorio_mesa', kind: 'candle', gx: 8.5, gy: 9.5, radius: 118, color: '#ffb45c' },
    { id: 'luz_observatorio_rellano', kind: 'candle', gx: 14.5, gy: 15.5, radius: 108, color: '#ffb45c' },
  ]);
  assert.deepEqual(pb.lights.map(({ id, kind, gx, gy, radius, color }) => ({ id, kind, gx, gy, radius, color })), [
    { id: 'luz_torre_vestibulo_oeste', kind: 'candle', gx: 3.5, gy: 8.5, radius: 138, color: '#ffb45c' },
    { id: 'luz_torre_vestibulo_sur', kind: 'candle', gx: 3.5, gy: 13.5, radius: 125, color: '#ffb45c' },
    { id: 'luz_torre_escalera', kind: 'candle', gx: 14.5, gy: 15.5, radius: 110, color: '#ffad55' },
    { id: 'luz_torre_archivo_oeste', kind: 'candle', gx: 12.5, gy: 3.5, radius: 118, color: '#ffb45c' },
    { id: 'luz_torre_archivo_sur', kind: 'candle', gx: 13.5, gy: 8.5, radius: 132, color: '#ffb45c' },
  ]);
  assert.deepEqual(aula.lights.map(({ id, kind, gx, gy, radius, color }) => ({ id, kind, gx, gy, radius, color })), [
    { id: 'luz_aula_norte', kind: 'torch', gx: 3.5, gy: 1.5, radius: 135, color: '#ffb45c' },
    { id: 'luz_aula_sur', kind: 'torch', gx: 3.5, gy: 15.5, radius: 135, color: '#ffb45c' },
    { id: 'luz_torre_rellano', kind: 'candle', gx: 14.5, gy: 15.5, radius: 110, color: '#ffad55' },
  ]);
  // Accesos: mismas condiciones que la Torre en las dos zonas nuevas.
  for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
    for (const zone of ['torre_observatorio', 'torre_rellano_alto']) {
      assert.equal(access[zone], ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open', `${slotId}:${zone}`);
    }
  }
  // Ninguna otra zona cambia de acceso.
  for (const zone of ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_archivo', 'torre_escalera', 'torre_rellano', 'aula_lectura']) {
    assert.equal(schedules.zoneAccessBySlot.sexta[zone], 'open');
    assert.equal(schedules.zoneAccessBySlot.maitines[zone], 'restricted');
  }
  // El punto de entrada de F1 es transitable y los seis paneles tienen entrada.
  assert.equal(c3.teleports.torre_observatorio.floor, 5);
  assert.equal(obs.structureRows[Math.floor(c3.teleports.torre_observatorio.gy)][Math.floor(c3.teleports.torre_observatorio.gx)], '.');
  for (const floor of c3.floors) {
    assert(floor.debugEntry || floor.zones.some((zone) => c3.teleports[zone.id]), `F1 sin entrada en ${floor.id}`);
  }
});

test('A.6.5 · se conservan rutas, reparto, barrera y plan original; el Aula gana una mesa sin romper el trayecto', () => {
  assert.equal(route.waypoints.length, 35);
  assert.equal(schedules.monks.length, 14);
  assert.equal(schedules.monks.reduce((total, monk) => total + Object.keys(monk.schedule).length, 0), 84);
  assert.equal(schedules.monks.reduce((total, monk) => total + Object.values(monk.schedule)
    .reduce((sum, routine) => sum + routine.waypoints.length, 0), 0), 165);
  assert.deepEqual([...new Set(route.waypoints.map((point) => point.floor))].sort(), [0, 3, 4]);
  // El trayecto técnico pasa igual por las 35 paradas y por los mismos enlaces.
  const transitions = [];
  for (let i = 0; i < route.waypoints.length; i++) {
    const from = route.waypoints[i];
    const to = route.waypoints[(i + 1) % route.waypoints.length];
    if (from.floor === to.floor) {
      const floor = floors.get(from.floor);
      assert(findGridPath(from, to, floor.width, floor.height, (x, y) => passable(from.floor, x, y)).length > 0,
        `Tramo sin ruta ${i}`);
    } else transitions.push(nextStair(c3.stairs, from.floor, to.floor).id);
  }
  assert.deepEqual(transitions, ['galeria_torre_entrada', 'torre_escalera_subir', 'torre_escalera_bajar', 'galeria_torre_salida']);
  // La mesa meridional del Aula no tapa las paradas técnicas ni la bajada.
  for (const [x, y] of [[4, 14], [5, 14], [6, 14]]) assert.equal(aula.structureRows[y][x], 'T');
  for (const stop of [[12.5, 12.5], [7.5, 12.5], [4.5, 9.5], [15.5, 12.5]]) {
    assert(['.', '<', '>'].includes(aula.structureRows[Math.floor(stop[1])][Math.floor(stop[0])]));
  }
  const aulaFree = bfs(4, [10, 12], (x, y) => ['.', '<', '>'].includes(aula.structureRows[y][x]));
  for (const [x, y] of [[12, 12], [15, 12], [7, 12], [4, 9], [8, 14], [9, 16]]) assert(aulaFree.has(`${x},${y}`), `${x},${y}`);
  // La barrera del Archivo y las dos únicas fuentes de pista de la Torre siguen intactas.
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert.deepEqual(door.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.equal(door.requiredKeyId, 'llave_biblioteca');
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(clues.inspectables.filter((item) => c3.anchors[item.id]?.floor === 3).map((item) => item.id).sort(),
    ['mapa_biblioteca', 'tratado_prohibido']);
  assert.equal(pb.readables.some((item) => item.id === 'tratado_prohibido' || item.id === 'mapa_biblioteca'), false);
});

test('A.6.5 · la revisión de guardado a65-v1 no reaplica la migración técnica de A.6.4', () => {
  const source = readFileSync(new URL('../src/game/SaveManager.ts', import.meta.url), 'utf8');
  // A.6.7 amplía la unión y la lista de revisiones ya migradas; a65-v1 sigue sin reaplicar nada.
  assert(source.includes("'a64-v1'") && source.includes("'a65-v1'") && source.includes("'a67-v1'"));
  assert(source.includes("data.revision === 'a64-v1' || data.revision === 'a65-v1' || data.revision === 'a67-v1'"));
  assert(source.includes("data.layout === 'c3-v1' && data.version === 2"));
  assert.equal((readFileSync(new URL('../src/game/AbbeyScene.ts', import.meta.url), 'utf8').match(/revision: useC3 \?/g) ?? []).length, 1);
  assert(readFileSync(new URL('../src/game/AbbeyScene.ts', import.meta.url), 'utf8').includes("revision: useC3 ? 'a67-v1' : undefined"));
});
