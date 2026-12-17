import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { hasInteractionReach } from '../src/game/interactionReach.ts';
import { findGridPath } from '../src/game/pathfinding.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
const gameplay = readData('gameplay');
const route = readData('rutas_a62');
const clues = readData('pistas');
const pb = c3.floors.find((floor) => floor.id === 3);
const planSource = readFileSync(new URL('../src/ui/PlanUso.ts', import.meta.url), 'utf8');
const key = (x, y) => `${x},${y}`;
const at = (x, y) => pb.structureRows[y]?.[x];
const isWalkable = (x, y) => (x >= 11 && x <= 16 && y >= 1 && y <= 8 && at(x, y) === '.') ||
  pb.doors.some((door) => door.gx === x && door.gy === y);
const neighbors = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]]
  .map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => isWalkable(nx, ny));

function bfs(start, blocked = new Set()) {
  const dist = new Map([[key(...start), 0]]);
  const prev = new Map();
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    for (const n of neighbors(x, y)) {
      const k = key(...n);
      if (blocked.has(k) || dist.has(k)) continue;
      dist.set(k, dist.get(key(x, y)) + 1);
      prev.set(k, key(x, y));
      queue.push(n);
    }
  }
  return { dist, prev };
}

const mainPath = (() => {
  const { prev } = bfs([10, 5]);
  const path = [];
  let current = '14,8';
  while (current) {
    path.unshift(current.split(',').map(Number));
    if (current === '10,5') break;
    current = prev.get(current);
  }
  return path;
})();

test('A.6.4 · el Archivo conserva 7 × 8 y ofrece una calle principal con dos desvíos reversibles', () => {
  assert.deepEqual(pb.structureRows.slice(1, 9).map((row) => row.slice(11, 17)), [
    'HHHHHH', '.....H', '.LHL.H', '.HHH.H', '..HH..', 'L.HH.L', 'B.H..H', 'HHL.HH',
  ]);
  assert.equal(pb.structureRows[5][10], '.');
  assert.equal(pb.structureRows[8][13], 'L');
  for (let y = 1; y <= 8; y++) for (let x = 11; x <= 16; x++) assert.notEqual(at(x, y), 'W');
  const archive = pb.zones.find((zone) => zone.id === 'torre_archivo');
  assert.deepEqual([archive.minGx, Math.floor(archive.maxGx), archive.minGy, Math.floor(archive.maxGy)], [11, 16, 1, 8]);
  const floor = pb.structureRows.slice(1, 9).map((row) => row.slice(11, 17)).join('');
  assert.deepEqual(['H', 'L', 'B', '.'].map((ch) => [...floor].filter((item) => item === ch).length), [23, 5, 1, 19]);
  const { dist } = bfs([10, 5]);
  assert.equal(dist.size, 20);
  assert.deepEqual(mainPath, [[10, 5], ...pb.wayfinding.route]);
  assert.equal(dist.get('14,8'), 15);

  const wf = pb.wayfinding;
  assert.equal(wf.zoneId, 'torre_archivo');
  assert.equal(wf.route.length, 15);
  assert.equal(wf.branches.length, 2);
  const routeKeys = new Set(wf.route.map(([x, y]) => key(x, y)));
  for (const branch of wf.branches) {
    assert(!branch.cells.some(([x, y]) => routeKeys.has(key(x, y))));
    for (const [x, y] of branch.cells) assert.equal(at(x, y), '.');
    const end = branch.cells.at(-1);
    assert.equal(neighbors(...end).length, 1, `${branch.id} no termina en fondo de saco`);
    assert(neighbors(...branch.cells[0]).some(([x, y]) => x === 11 && y === 5 || x === 15 && y === 5));
    assert(clues.inspectables.length === 14 && pb.readables.some((item) => item.id === branch.lecternId));
  }
  const branchKeys = new Set(wf.branches.flatMap((branch) => branch.cells.map(([x, y]) => key(x, y))));
  assert.equal(bfs([10, 5], branchKeys).dist.get('14,8'), 15, 'Los desvíos no forman parte de la calle principal');
});

test('A.6.4 · todos los atriles y el lecho son alcanzables y solo el del sur aporta el tratado', () => {
  const solid = (x, y) => at(x, y) !== '.' && !(x === 10 && y === 5);
  for (const prop of pb.readables) {
    const reachable = [...bfs([10, 5]).dist.keys()].some((item) => {
      const [x, y] = item.split(',').map(Number);
      return hasInteractionReach({ gx: x + 0.5, gy: y + 0.5 }, prop, 1.9, solid, true);
    });
    assert(reachable, `Atril sin alcance: ${prop.id}`);
    assert.notDeepEqual([prop.gx, prop.gy], [13.5, 8.5]);
    assert.equal(at(Math.floor(prop.gx), Math.floor(prop.gy)), 'L');
  }
  assert.deepEqual(pb.readables.map((prop) => [prop.id, prop.gx, prop.gy]), [
    ['atril_oeste_alto', 12.5, 3.5],
    ['atril_este_alto', 14.5, 3.5],
    ['atril_oeste_bajo', 11.5, 6.5],
    ['atril_este_bajo', 16.5, 6.5],
  ]);
  assert(neighbors(12, 7).some(([x, y]) => x === 12 && y === 6));
  assert.equal(at(11, 7), 'B');
  assert.equal(clues.inspectables.filter((item) => item.id === 'tratado_prohibido').length, 1);
  assert.equal(clues.inspectables.filter((item) => item.id === 'mapa_biblioteca').length, 1);
  assert.equal(pb.readables.some((item) => item.id === 'tratado_prohibido'), false);
});

test('A.6.4 · las marcas son cuatro soles de paso sobre la calle y no cambian luces ni plano', () => {
  const wf = pb.wayfinding;
  assert.deepEqual(wf.sunStations, [
    { name: 'umbral', gx: 11, gy: 5, rays: 4 },
    { name: 'mediodia', gx: 15, gy: 2, rays: 8 },
    { name: 'vesperas', gx: 15, gy: 7, rays: 12 },
    { name: 'sur', gx: 14, gy: 8, rays: 16 },
  ]);
  for (const sun of wf.sunStations) assert(wf.route.some(([x, y]) => x === sun.gx && y === sun.gy));
  assert.deepEqual(pb.lights.map(({ id, kind, gx, gy, radius, color }) => ({ id, kind, gx, gy, radius, color })), [
    { id: 'luz_torre_vestibulo_oeste', kind: 'candle', gx: 3.5, gy: 8.5, radius: 138, color: '#ffb45c' },
    { id: 'luz_torre_vestibulo_sur', kind: 'candle', gx: 3.5, gy: 13.5, radius: 125, color: '#ffb45c' },
    { id: 'luz_torre_escalera', kind: 'candle', gx: 14.5, gy: 15.5, radius: 110, color: '#ffad55' },
    { id: 'luz_torre_archivo_oeste', kind: 'candle', gx: 12.5, gy: 3.5, radius: 118, color: '#ffb45c' },
    { id: 'luz_torre_archivo_sur', kind: 'candle', gx: 13.5, gy: 8.5, radius: 132, color: '#ffb45c' },
  ]);
  const exact = 'Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur';
  assert(planSource.includes(exact));
  assert.doesNotMatch(planSource, /H206|pasillo central/i);
  assert.match(planSource, /muro meridional/);
  assert.doesNotMatch(planSource, /V118H206/);
});

test('A.6.4 · la ronda de Sancho usa los pasos nuevos sin perder franjas ni destinos', () => {
  assert.deepEqual(schedules.c3.bibliotecario.sexta.posts, [[72, 29, 6, 0], [4, 9, 0, 3], [15, 5, 0, 3], [14, 7, 2, 3]]);
  assert.deepEqual(schedules.c3.bibliotecario.visperas.posts, [[4, 9, 0], [15, 5, 0], [14, 7, 2]]);
  assert.deepEqual(schedules.c3.bibliotecario.completas.posts, [[4, 10, 0], [15, 5, 0], [14, 7, 2], [11, 3, 6]]);
  assert.deepEqual(schedules.c3.bibliotecario.maitines.posts, [[15, 5, 2], [4, 9, 4]]);
  for (const [slot, routine] of Object.entries(schedules.c3.bibliotecario)) {
    for (const [x, y, , floor] of routine.posts) {
      if (floor === undefined || floor === 3) {
        assert.equal(at(x, y), '.', `${slot}: ${x},${y} no es transitable`);
        if (x >= 11 && x <= 16 && y >= 1 && y <= 8) {
          assert(bfs([10, 5]).dist.has(key(x, y)), `${slot}: ${x},${y} queda huérfano`);
        }
      }
    }
  }
  const sexta = c3.accessVisits.filter((visit) => visit.monk === 'bibliotecario' && visit.slot === 'sexta');
  assert.deepEqual(sexta.map((visit) => [visit.index, visit.floor, visit.gx, visit.gy]), [
    [1, 3, 4.5, 9.5], [2, 3, 15.5, 5.5], [3, 3, 14.5, 7.5],
  ]);
  assert.deepEqual(schedules.c3Sleep.bibliotecario, { floor: 3, gx: 12.5, gy: 7.5, room: 'torre_archivo', facing: 4 });
  assert.equal(schedules.monks.length, 14);
  assert.equal(schedules.monks.reduce((total, monk) => total + Object.keys(monk.schedule).length, 0), 84);
  assert.equal(schedules.monks.reduce((total, monk) => total +
    Object.values(monk.schedule).reduce((sum, routine) => sum + routine.waypoints.length, 0), 0), 165);
});

test('A.6.4 · el monje técnico recorre la calle principal del Archivo y la puerta conserva su barrera', () => {
  assert.equal(route.waypoints.length, 35);
  assert.equal(route.waypoints.filter((point) => point.floor === 3 && point.gx === 11.5 && point.gy === 5.5).length, 2);
  assert(route.waypoints.some((point) => point.floor === 3 && point.gx === 14.5 && point.gy === 8.5));
  const pilotId = route.monkId;
  const blocked = new Set('WAKBDHTLQMUVXZcnjsbmro fpqlut'.replace(' ', '').split(''));
  const passable = (floorId, x, y) => {
    const floor = c3.floors.find((item) => item.id === floorId);
    if (!floor || x < 0 || y < 0 || x >= floor.width || y >= floor.height) return false;
    if (floor.floorRows[y][x] === '.' || floor.floorRows[y][x] === 'W') return false;
    if (floor.doors.some((door) => door.gx === x && door.gy === y && door.allowedMonkIds?.includes(pilotId))) return true;
    return !blocked.has(floor.structureRows[y][x]);
  };
  for (const point of route.waypoints) {
    assert(passable(point.floor, Math.floor(point.gx), Math.floor(point.gy)), `${point.floor}: ${point.gx},${point.gy}`);
  }
  for (let i = 0; i < route.waypoints.length; i++) {
    const from = route.waypoints[i];
    const to = route.waypoints[(i + 1) % route.waypoints.length];
    if (from.floor !== to.floor) continue;
    const floor = c3.floors.find((item) => item.id === from.floor);
    assert(findGridPath(from, to, floor.width, floor.height, (x, y) => passable(from.floor, x, y)).length > 0,
      `Tramo sin ruta: ${i}`);
  }
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert.deepEqual(door.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.equal(door.requiredKeyId, 'llave_biblioteca');
  assert.equal(door.startsLocked, true);
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(door.deductionAccess.requiredAnyClueIds, ['ded_acceso_saboteado', 'ded_culpable_copista']);
});
