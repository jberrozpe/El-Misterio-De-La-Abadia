import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findGridPath, nextStair } from '../src/game/pathfinding.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
const gameplay = readData('gameplay');
const route = readData('rutas_a62');
const clues = readData('pistas');
const floors = new Map(c3.floors.map((floor) => [floor.id, floor]));
const camara = floors.get(6);
const pb = floors.get(3);
const obs = floors.get(5);
const blocked = new Set('WAKBDHTLQMUVXZcnjsbmro fpqlut'.replace(' ', '').split(''));
const passable = (x, y) => camara.floorRows[y]?.[x] !== '.' && camara.floorRows[y]?.[x] !== 'W' &&
  !blocked.has(camara.structureRows[y]?.[x]);
const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const gitFile = (rel) => execFileSync('git', ['show', `HEAD:${rel}`], {
  cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8',
}).replace(/\r\n/g, '\n');

test('A.6.6 · la Cámara de Seshat es la séptima planta: 16×16, origen (74,2), elevación −1', () => {
  assert.equal(c3.floors.length, 7);
  assert.deepEqual(c3.floors.map((floor) => floor.id), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(camara.name, 'Torre · Cámara de Seshat');
  assert.equal(camara.shortName, 'Cámara de Seshat');
  assert.equal(camara.buildingId, 'torre');
  assert.equal(camara.style, 'tower');
  assert.equal(camara.elevation, -1);
  assert.equal(camara.width, 16);
  assert.equal(camara.height, 16);
  assert.equal(camara.originGx, 74);
  assert.equal(camara.originGy, 2);
  assert.equal(camara.debugEntry, 'torre_camara_seshat');
  assert(camara.originGx >= 73 && camara.originGx + camara.width - 1 <= 90);
  assert(camara.originGy >= 1 && camara.originGy + camara.height - 1 <= 18);
  assert.equal(camara.floorRows.length, 16);
  assert(camara.floorRows.every((row) => row === 'S'.repeat(16)));
  // Anillo exterior cerrado; todo el interior x1–14 / y1–14 tiene suelo.
  for (let i = 0; i < 16; i++) {
    for (const [x, y] of [[i, 0], [i, 15], [0, i], [15, i]]) assert.equal(camara.structureRows[y][x], 'W');
  }
  for (let y = 1; y <= 14; y++) for (let x = 1; x <= 14; x++) assert.equal(camara.floorRows[y][x], 'S');
  assert.equal(camara.doors.length, 0);
  assert.equal(camara.readables, undefined);
});

test('A.6.6 · zonas, soportes, plinto vacío y caja de la escalera sellada', () => {
  const chamber = camara.zones.find((zone) => zone.id === 'torre_camara_seshat');
  const stairs = camara.zones.find((zone) => zone.id === 'torre_escalera_secreta');
  assert.equal(chamber?.label, 'Cámara de Seshat');
  assert.equal(stairs?.label, 'Escalera secreta');
  assert.deepEqual([chamber.minGx, chamber.maxGx, chamber.minGy, chamber.maxGy], [1, 14.999, 1, 14.999]);
  assert.deepEqual([stairs.minGx, stairs.maxGx, stairs.minGy, stairs.maxGy], [1, 4.999, 11, 14.999]);
  // Cuatro soportes y un plinto central de 2×2, todos vacíos y sin interacción.
  for (const [x, y] of [[4, 2], [11, 2], [4, 9], [11, 9], [7, 5], [8, 5], [7, 6], [8, 6]]) {
    assert.equal(camara.structureRows[y][x], 'V');
  }
  assert.equal(camara.structureRows[5][8], 'V');
  assert.equal(camara.structureRows[7][7], '.');
  // Caja suroeste (1–4, 11–14), abierta al norte por (3,10). El muro x5
  // separa el hueco de la nave y sólo se cruza por el arco de la fila 10.
  assert.equal(camara.structureRows[10][3], '.');
  for (const x of [1, 2, 4, 5]) assert.equal(camara.structureRows[10][x], 'W');
  for (let y = 11; y <= 14; y++) assert.equal(camara.structureRows[y][5], 'W');
  for (let y = 11; y <= 14; y++) for (let x = 1; x <= 4; x++) assert.equal(passable(x, y), true);
  // 14×14 interiores menos 8 losas de muro interior y 8 de soportes/plinto.
  let count = 0;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (passable(x, y)) count++;
  assert.equal(count, 180);
});

test('A.6.6 · enlaces del acceso fuera de stairs; en A.6.7 pasan a gobernados por el mecanismo', () => {
  assert.equal(c3.stairs.length, 12);
  assert(!c3.stairs.some((link) => link.fromFloor === 6 || link.toFloor === 6));
  const down = c3.gatedLinks.find((link) => link.id === 'torre_escalera_secreta_bajar');
  const up = c3.gatedLinks.find((link) => link.id === 'torre_escalera_secreta_subir');
  assert.deepEqual({ ...down, label: undefined }, {
    id: 'torre_escalera_secreta_bajar', label: undefined,
    fromFloor: 5, fromGx: 3.5, fromGy: 16.5, toFloor: 6, toGx: 2.5, toGy: 13.5,
    kind: 'stairs', direction: 'down', state: 'gated', requires: 'mecanismo_estante_sur',
  });
  assert.deepEqual({ ...up, label: undefined }, {
    id: 'torre_escalera_secreta_subir', label: undefined,
    fromFloor: 6, fromGx: 2.5, fromGy: 13.5, toFloor: 5, toGx: 3.5, toGy: 16.5,
    kind: 'stairs', direction: 'up', state: 'gated', requires: 'mecanismo_estante_sur',
  });
  assert.equal(c3.gatedLinks.filter((link) => link.state === 'gated').length, 2);
  assert.equal(c3.sealedLinks, undefined);
  assert.equal(nextStair(c3.stairs, 5, 6), undefined);
  assert.equal(nextStair(c3.stairs, 6, 5), undefined);
  assert.equal(nextStair(c3.stairs, 5, 4)?.id, 'torre_escalera_alta_bajar');
  assert.equal(nextStair(c3.stairs, 4, 5)?.id, 'torre_escalera_alta_subir');
  assert.equal(c3.teleports.torre_camara_seshat?.floor, 6);
  assert.deepEqual([c3.teleports.torre_camara_seshat.gx, c3.teleports.torre_camara_seshat.gy], [8.5, 8.5]);
  assert.equal(camara.structureRows[8][8], '.');
  assert.equal(c3.teleports.torre_escalera_secreta, undefined);
  // El estante sur y su casilla no cambian de sitio ni ganan interacción.
  assert.equal(obs.structureRows[16][3], 'H');
  assert.equal(obs.structureRows[16][4], '.');
  assert.equal(obs.readables, undefined);
  assert.equal(obs.doors.length, 0);
  assert.equal(Object.values(c3.anchors).some((anchor) => anchor.floor === 6), false);
  assert.equal(clues.inspectables.some((item) => item.floor === 6), false);
});

test('A.6.6 · la Cámara se recorre en pruebas desde (8.5,8.5) hasta la escalera y el arco', () => {
  const walk = (gx, gy) => passable(Math.floor(gx), Math.floor(gy));
  const toStairs = findGridPath({ gx: 8.5, gy: 8.5 }, { gx: 2.5, gy: 13.5 }, 16, 16, walk);
  assert(toStairs.length > 0);
  assert.deepEqual(toStairs.at(-1), { gx: 2.5, gy: 13.5 });
  const back = findGridPath({ gx: 2.5, gy: 13.5 }, { gx: 8.5, gy: 8.5 }, 16, 16, walk);
  assert(back.length > 0 && back.some((point) => Math.floor(point.gx) === 3 && Math.floor(point.gy) === 10));
  // El arco (3,10) es el único acceso a la caja: sus laterales no se cruzan.
  const noArch = (gx, gy) => walk(gx, gy) && !(Math.floor(gx) === 3 && Math.floor(gy) === 10);
  assert.equal(findGridPath({ gx: 8.5, gy: 8.5 }, { gx: 2.5, gy: 13.5 }, 16, 16, noArch).length, 0);
  // Los soportes y el plinto son obstáculos reales.
  for (const [x, y] of [[4, 2], [11, 2], [4, 9], [11, 9], [7, 5], [8, 5], [7, 6], [8, 6]]) {
    assert.equal(walk(x + 0.5, y + 0.5), false);
  }
});

test('A.6.6 · luces propias sólo en la planta 6 y accesos coherentes con la Torre', () => {
  assert.deepEqual(camara.lights.map((light) => light.id), [
    'luz_camara_seshat_umbral', 'luz_camara_seshat_centro', 'luz_camara_seshat_norte',
  ]);
  assert(camara.lights.every((light) => light.kind === 'candle' && light.color === '#ffb45c'));
  for (const light of camara.lights) assert.equal(passable(Math.floor(light.gx), Math.floor(light.gy)), true);
  assert.deepEqual(floors.get(4).lights.map((light) => light.id), ['luz_aula_norte', 'luz_aula_sur', 'luz_torre_rellano']);
  assert.deepEqual(obs.lights.map((light) => light.id), ['luz_observatorio_mesa', 'luz_observatorio_rellano']);
  assert.deepEqual(pb.lights.map((light) => light.id), [
    'luz_torre_vestibulo_oeste', 'luz_torre_vestibulo_sur', 'luz_torre_escalera',
    'luz_torre_archivo_oeste', 'luz_torre_archivo_sur',
  ]);
  for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
    for (const zone of ['torre_camara_seshat', 'torre_escalera_secreta']) {
      assert.equal(access[zone], ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open');
    }
  }
});

test('A.6.6 · M2, reparto, rutas, mapa original y guardado siguen intactos', () => {
  assert.equal(schedules.monks.length, 14);
  assert.equal(schedules.monks.reduce((n, monk) => n + Object.keys(monk.schedule).length, 0), 84);
  assert.equal(schedules.monks.reduce((n, monk) => n + Object.values(monk.schedule)
    .reduce((sum, routine) => sum + routine.waypoints.length, 0), 0), 165);
  assert.equal(route.waypoints.length, 35);
  assert.deepEqual([...new Set(route.waypoints.map((point) => point.floor))].sort(), [0, 3, 4]);
  assert.equal(JSON.stringify(schedules.zoneAccessBySlot).match(/torre_camara_seshat/g)?.length, 6);
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert.equal(door.requiredKeyId, 'llave_biblioteca');
  assert.deepEqual(door.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.deepEqual(door.deductionAccess.requiredAnyClueIds, ['ded_acceso_saboteado', 'ded_culpable_copista']);
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(clues.inspectables.filter((item) => c3.anchors[item.id]?.floor === 3).map((item) => item.id).sort(),
    ['mapa_biblioteca', 'tratado_prohibido']);
  assert.deepEqual(c3.anchors.mapa_biblioteca, { floor: 3, gx: 3.5, gy: 8.5, room: 'torre_vestibulo' });
  assert.deepEqual(c3.anchors.tratado_prohibido, { floor: 3, gx: 13.5, gy: 8.5, room: 'torre_archivo' });
  assert.equal(sha(readFileSync(new URL('../data/abbey_map.json', import.meta.url), 'utf8')), sha(gitFile('data/abbey_map.json')));
  assert.equal(sha(readFileSync(new URL('../data/rutas_a62.json', import.meta.url), 'utf8')), sha(gitFile('data/rutas_a62.json')));
  const save = readFileSync(new URL('../src/game/SaveManager.ts', import.meta.url), 'utf8');
  assert(save.includes("revision?: 'a64-v1' | 'a65-v1'"));
  assert(save.includes("data.revision === 'a64-v1' || data.revision === 'a65-v1'"));
  assert(save.includes("data.layout === 'c3-v1' && data.version === 2"));
});

test('A.6.6 · el arte de la Cámara usa paleta subterránea, piezas propias y recorte de primer plano', () => {
  const tower = readFileSync(new URL('../src/game/TowerArt.ts', import.meta.url), 'utf8');
  const art = readFileSync(new URL('../src/game/C3Art.ts', import.meta.url), 'utf8');
  const cut = readFileSync(new URL('../src/game/ForegroundCutaway.ts', import.meta.url), 'utf8');
  const plan = readFileSync(new URL('../src/ui/PlanUso.ts', import.meta.url), 'utf8');
  assert(tower.includes("'crypt'") && tower.includes('export function cryptVault') &&
    tower.includes('export function cryptPier') && tower.includes('export function cryptDais') &&
    tower.includes('export function cryptLowArch') && tower.includes('export function cryptStairs') &&
    tower.includes('export function cryptGate') && tower.includes('export function cryptLatch'));
  assert(art.includes('private decorateCrypt') && art.includes("'camara_boveda'") &&
    art.includes("'camara_plinto'") && art.includes("'camara_peldanos'") && art.includes("'camara_cancela'") &&
    art.includes("'camara_pestillo'"));
  assert(cut.includes("startsWith('c3_camara_')"));
  assert(!/sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu.test(plan));
});
