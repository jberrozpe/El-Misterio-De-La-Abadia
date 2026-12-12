import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { firstBlockingFraction, hasInteractionReach } from '../src/game/interactionReach.ts';
import { findGridPath } from '../src/game/pathfinding.ts';
import { MysteryManager } from '../src/game/MysteryManager.ts';
import { getJournalHistory, getJournalObjective } from '../src/game/InvestigationJournal.ts';
import { readSaveSlot, writeSaveSlot } from '../src/game/SaveManager.ts';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const clues = readData('pistas');
const dialogues = readData('dialogos');
const objectives = readData('objetivos');
const point = (gx, gy) => ({ gx, gy });

test('el historial parte del progreso guardado y la orientación aprovecha hallazgos anticipados', () => {
  const first = new MysteryManager(clues, dialogues);
  const objective = (mystery) => getJournalObjective(objectives, mystery);
  assert.equal(objective(first).id, 'leer_encargo');
  for (const id of ['folio_iglesia', 'mapa_biblioteca', 'tratado_prohibido']) first.discoverClue(id);
  assert.equal(objective(first).phase, 'intruso');
  assert.deepEqual(getJournalHistory(objectives, first), []);
  first.discoverClue('nota_celda');
  assert.equal(objective(first).id, 'investigar_intrusion');
  first.discoverClue('ded_culpable_copista');
  assert.equal(objective(first).id, 'presentar_intrusion');
  first.resolveCase('Celador', 'cel_acusar');
  const restored = new MysteryManager(clues, dialogues);
  restored.importState(first.exportState());
  assert.equal(objective(restored).id, 'contrastar_folio');
  const history = getJournalHistory(objectives, restored);
  assert.match(history.join(' '), /Recuperaste la hoja/);
  assert.match(history.join(' '), /Aclaraste quién entró/);
});

test('el alcance respeta muros, puertas, muebles y esquinas', () => {
  const at = point(0.5, 0.5);
  const target = point(2.2, 0.5);
  const reaches = (from, to, wallX, wallY, surface = false) =>
    hasInteractionReach(from, to, 1.9, (x, y) => x === wallX && y === wallY, surface);
  assert(reaches(at, target, 4, 0));
  assert(!reaches(at, target, 1, 0));
  assert(!reaches(at, target, 2, 0));
  assert(reaches(at, target, 2, 0, true));
  assert(!reaches(at, target, 1, 0, true));
  assert(!reaches(at, point(1.5, 1.5), 1, 0));
  assert(!reaches(at, point(1.5, 1.5), 0, 1));
});

test('una ruta a un mueble termina en el suelo transitable', () => {
  const walkable = (x, y) => x !== 3 || y !== 2;
  const path = findGridPath(point(0.5, 0.5), point(3.5, 2.5), 5, 5, walkable);
  assert(path.length > 0);
  assert(path.every(({ gx, gy }) => walkable(Math.floor(gx), Math.floor(gy))));
});

test('el rayo compartido encuentra la cara del muro y bloquea un roce de esquina', () => {
  const wall = (x, y) => x === 1 && y === 0;
  assert.equal(firstBlockingFraction(point(0.5, 0.5), point(2.5, 0.5), wall), 0.25);
  assert.equal(firstBlockingFraction(point(0.5, 0.5), point(1.5, 1.5), wall), 0.5);
  assert.equal(firstBlockingFraction(point(0.5, 0.5), point(1.5, 0.5), wall, true), null);
});

test('las ranuras conservan sus llaves y las partidas antiguas parten de un inventario vacío', () => {
  const storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) }
  });
  const fresh = new MysteryManager(clues, dialogues);
  const data = {
    version: 1, savedAt: Date.now(), slotLabel: 'Ranura I',
    meta: { hourName: 'Laudes', formattedTime: '06:00', floorName: 'Alta', zoneLabel: 'Celda',
      cluesCount: 0, deductionsFound: 0, deductionsTotal: clues.deductions.length },
    player: { floor: 1, ...point(3, 3), dir: 2, lanternOn: false, rest: 100, keys: ['llave_maestra'] },
    world: { slotIndex: 0, slotElapsed: 0, autoAdvance: true, globalSuspicion: 0, debugLibraryUnlocked: false },
    mystery: fresh.exportState()
  };
  assert(writeSaveSlot('slot1', data));
  data.player.keys = ['llave_botica'];
  assert(writeSaveSlot('slot2', data));
  delete data.player.keys;
  assert(writeSaveSlot('slot3', data));
  assert.deepEqual(readSaveSlot('slot1').player.keys, ['llave_maestra']);
  assert.deepEqual(readSaveSlot('slot2').player.keys, ['llave_botica']);
  assert.deepEqual(readSaveSlot('slot3').player.keys, []);
  data.mystery.discoveredIds = {};
  assert(writeSaveSlot('auto', data));
  assert.equal(readSaveSlot('auto'), null);
  storage.set('misterio_abadia_save_v1_auto', '{');
  assert.equal(readSaveSlot('auto'), null);
  globalThis.localStorage.setItem = () => { throw new Error('Cuota'); };
  assert.equal(writeSaveSlot('auto', data), false);
});

test('el lacre genera una hipótesis y las pruebas anticipadas sirven después de M1', () => {
  const mystery = new MysteryManager(clues, dialogues);
  const add = (...ids) => ids.forEach((id) => mystery.discoverClue(id));
  const priorOptions = () => mystery.getAvailableDialogueOptions('prior', 'laudes', 0).map((opt) => opt.id);
  add('mapa_biblioteca', 'tratado_prohibido', 'lacre_botica');
  assert(mystery.combineEntries('mapa_biblioteca', 'tratado_prohibido').ok);
  assert.equal(mystery.combineEntries('ded_secreto_biblioteca', 'lacre_botica').deduction.id, 'ded_sello_disuelto');
  assert(!mystery.combineEntries('folio_iglesia', 'lacre_botica').ok);
  add('folio_iglesia');
  assert(!mystery.combineEntries('folio_iglesia', 'lacre_botica').ok);
  assert(!priorOptions().includes('pri_resolver_final'));
  add('pigmento_atril', 'frasco_botica');
  assert(mystery.combineEntries('pigmento_atril', 'frasco_botica').ok);
  mystery.resolveCase('Celador', 'cel_acusar');
  assert(mystery.combineEntries('folio_iglesia', 'lacre_botica').ok);
  assert(priorOptions().includes('pri_resolver_final'));
  mystery.resolveCase('Prior', 'pri_resolver_final');
  const restored = new MysteryManager(clues, dialogues);
  restored.importState(mystery.exportState());
  assert(restored.isFirstPartSolved());
  assert(restored.isGrandMysterySolved());
});

test('se conservan todas las rutas de prueba que incluyen el folio', () => {
  const final = clues.deductions.find((entry) => entry.id === 'ded_culpable_iluminador');
  for (const [a, b] of final.pairs) {
    const mystery = new MysteryManager(clues, dialogues);
    for (const id of ['mapa_biblioteca', 'tratado_prohibido', a, b]) mystery.discoverClue(id);
    mystery.resolveCase('Bibliotecario', 'bib_acusar');
    assert([a, b].includes('folio_iglesia'));
    assert(mystery.combineEntries(a, b).ok, b);
  }
});

test('el Prior exige el folio incluso con M1 resuelta y una deducción antigua anotada', () => {
  const mystery = new MysteryManager(clues, dialogues);
  mystery.resolveCase('Celador', 'cel_acusar');
  mystery.discoverClue('ded_culpable_iluminador');
  const findAccusation = () => mystery.getAvailableDialogueOptions('prior', 'laudes', 0)
    .find((option) => option.id === 'pri_resolver_final');
  assert.equal(findAccusation(), undefined);
  mystery.discoverClue('folio_iglesia');
  assert(findAccusation());
});

test('un cierre inválido antiguo se reabre y conserva las pistas recogidas', () => {
  const mystery = new MysteryManager(clues, dialogues);
  mystery.importState({
    discoveredIds: ['lacre_botica', 'ded_culpable_iluminador'], askedOptionIds: [],
    resolvedOptionIds: ['pri_resolver_final'], caseSolved: true, solvedBySpeaker: 'Prior'
  });
  assert(mystery.isDiscovered('lacre_botica'));
  assert(!mystery.isDiscovered('ded_culpable_iluminador'));
  assert(!mystery.isGrandMysterySolved());
  assert(!mystery.isCaseSolved());
});
