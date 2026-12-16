import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { firstBlockingFraction, hasInteractionReach } from '../src/game/interactionReach.ts';
import { findGridPath, nextStair } from '../src/game/pathfinding.ts';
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
  proveIntrusion(first);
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

function proveIntrusion(mystery) {
  mystery.discoverClue('registro_prestamos');
  mystery.discoverClue('pigmento_atril');
  assert(mystery.combineEntries('registro_prestamos', 'pigmento_atril').deduction.isFinalProof);
}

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
  assert(!mystery.resolveCase('Celador', 'cel_acusar'));
  proveIntrusion(mystery);
  assert(mystery.resolveCase('Celador', 'cel_acusar'));
  assert(mystery.combineEntries('folio_iglesia', 'lacre_botica').ok);
  assert(!priorOptions().includes('pri_resolver_final'));
  add('borrador_iluminador');
  assert(mystery.combineEntries('lacre_botica', 'borrador_iluminador').ok);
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
    for (const id of ['mapa_biblioteca', 'tratado_prohibido', 'folio_iglesia', a, b]) mystery.discoverClue(id);
    proveIntrusion(mystery);
    mystery.resolveCase('Bibliotecario', 'bib_acusar');
    assert(final.requiresClues.includes('folio_iglesia'));
    assert.equal(mystery.combineEntries(a, b).deduction.id, final.id, b);
    assert(mystery.getAvailableDialogueOptions('prior', 'sexta', 0).some(o => o.resolvesCase));
  }
});

test('el Prior exige el folio incluso con M1 resuelta y una deducción antigua anotada', () => {
  const mystery = new MysteryManager(clues, dialogues);
  proveIntrusion(mystery);
  mystery.resolveCase('Celador', 'cel_acusar');
  for (const id of ['mapa_biblioteca', 'tratado_prohibido', 'lacre_botica', 'borrador_iluminador']) mystery.discoverClue(id);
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

test('cada ficha corresponde a una única respuesta y solo se recupera si consta la pregunta', () => {
  const options = Object.values(dialogues.monks).flatMap(m => m.options).filter(o => o.grantsClue);
  for (const entry of clues.testimonies) {
    const matches = options.filter(o => o.grantsClue === entry.id);
    assert.equal(matches.length, 1);
    assert(entry.summary.endsWith('«' + matches[0].response + '»'));
  }
  const m = new MysteryManager(clues, dialogues);
  const old = { ...m.exportState(), discoveredIds: ['cirio_iglesia','testimonio_copista','testimonio_prior'],
    askedOptionIds: ['cop_iglesia'] };
  m.importState(old);
  assert.deepEqual(m.getEntries().map(e => e.id), ['cirio_iglesia','testimonio_cop_iglesia']);
  m.importState({ ...old, askedOptionIds: ['cop_iglesia','cop_horarios','cop_biblioteca'] });
  assert.equal(m.getEntries().filter(e => e.kind === 'testimonio').length, 3);
  assert(m.isDiscovered('testimonio_copista'));
});

test('ninguna de las seis parejas antiguas identifica al intruso y la hipótesis se rectifica', () => {
  const pairs = clues.deductions.find(d => d.id === 'ded_indicio_intrusion').pairs;
  assert.equal(pairs.length, 6);
  for (const [a,b] of pairs) {
    const m = new MysteryManager(clues, dialogues);
    for (const id of ['cerradura_scriptorium','cirio_iglesia','testimonio_copista','testimonio_celador',a,b]) {
      if (!id.startsWith('ded_')) m.discoverClue(id);
    }
    m.combineEntries('cerradura_scriptorium','cirio_iglesia');
    m.combineEntries('testimonio_copista','testimonio_celador');
    assert.equal(m.combineEntries(b,a).deduction.id, 'ded_indicio_intrusion');
    for (const who of ['bibliotecario','celador']) {
      assert(!m.getAvailableDialogueOptions(who,'sexta',0).some(o => o.resolvesCase));
    }
    assert.doesNotMatch(JSON.stringify(getJournalObjective(objectives,m)), /Copista/);
    proveIntrusion(m);
    assert.match(m.getEntries().find(e => e.id === 'ded_indicio_intrusion').summary, /descartada/);
  }
});

test('el Prior rechaza una prueba sin corroboración incluso si se conserva el identificador antiguo', () => {
  const m = new MysteryManager(clues, dialogues);
  proveIntrusion(m);
  m.resolveCase('Celador','cel_acusar');
  for (const id of ['folio_iglesia','tratado_prohibido','mapa_biblioteca','testimonio_monaguillo']) m.discoverClue(id);
  assert.equal(m.combineEntries('folio_iglesia','testimonio_monaguillo').deduction.id, 'ded_indicio_folio');
  assert.doesNotMatch(JSON.stringify(getJournalObjective(objectives,m)), /Iluminador/);
  m.discoverClue('ded_culpable_iluminador');
  assert(!m.getAvailableDialogueOptions('prior','sexta',0).some(o => o.resolvesCase));
  assert(!m.resolveCase('Prior','pri_resolver_final'));
  const old = { ...m.exportState(), askedOptionIds: ['mon_misas'], resolvedOptionIds: ['pri_resolver_final','cel_acusar'], solvedBySpeaker: 'Prior' };
  m.importState(old);
  assert(m.isFirstPartSolved());
  assert.equal(m.getSolvedBySpeaker(),'Celador');
  assert(!m.isGrandMysterySolved());
  assert(m.isDiscovered('ded_indicio_folio'));
  m.importState({ ...old, discoveredIds: [...old.discoveredIds.filter(id => id !== 'registro_prestamos'),
    'cirio_iglesia','cerradura_scriptorium','ded_acceso_saboteado','lacre_botica','borrador_iluminador'] });
  assert(!m.isCaseSolved());
  assert(m.isDiscovered('ded_indicio_intrusion'));
  assert(m.isDiscovered('folio_iglesia'));
  assert(!m.isDiscovered('ded_culpable_iluminador'));
});

test('las pistas de autoría del folio siguen siendo revisables y ninguna pareja oculta otra receta', () => {
  const keys = new Set();
  for (const deduction of clues.deductions) {
    for (const pair of deduction.pairs) {
      const key = [...pair].sort().join('+');
      assert(!keys.has(key), key);
      keys.add(key);
    }
  }
  const m = new MysteryManager(clues, dialogues);
  m.unlockAllClues();
  proveIntrusion(m);
  m.resolveCase('Bibliotecario','bib_acusar');
  m.combineEntries('lacre_botica','tratado_prohibido');
  for (const [a,b] of clues.deductions.find(d => d.id === 'ded_indicio_folio').pairs) {
    assert.equal(m.combineEntries(a,b).deduction.id, 'ded_indicio_folio');
    assert(!m.getAvailableDialogueOptions('prior','sexta',0).some(o => o.resolvesCase));
  }
  m.combineEntries('borrador_iluminador','lacre_botica');
  m.importState(m.exportState());
  assert.match(m.getEntries().find(e => e.id === 'ded_indicio_folio').summary, /descartada/);
});

test('la entrega exige cada pieza de contexto incluso si ya consta la conclusión', () => {
  const context = ['folio_iglesia','mapa_biblioteca','tratado_prohibido'];
  for (const missing of context) {
    const m = new MysteryManager(clues, dialogues);
    proveIntrusion(m);
    m.resolveCase('Celador','cel_acusar');
    for (const id of [...context,'borrador_iluminador','lacre_botica','ded_culpable_iluminador']) {
      if (id !== missing) m.discoverClue(id);
    }
    assert(!m.getAvailableDialogueOptions('prior','sexta',0).some(o => o.resolvesCase));
    assert(!m.resolveCase('Prior','pri_resolver_final'));
  }
});

test('A.4.4 · las 14 voces son únicas y cada pregunta restaura exclusivamente su respuesta', () => {
  const monks = readData('horarios').monks;
  assert.equal(monks.length, 14);
  assert.equal(new Set(monks.map(m => m.name.replace(/^(Fray|Novicio) /, '').split(' ')[0])).size, monks.length);
  assert.deepEqual(monks.map(m => m.id).sort(), Object.keys(dialogues.monks).sort());
  const m = new MysteryManager(clues, dialogues);
  const all = clues.testimonies.map(t => t.id);
  for (const { id, name } of monks) {
    const voice = dialogues.monks[id];
    assert(voice.ambient.murmurs.length);
    for (const option of voice.options) {
      m.importState({ ...m.exportState(), discoveredIds: all, askedOptionIds: [option.id] });
      const entries = m.getEntries();
      assert.deepEqual(entries.map(e => e.id), option.grantsClue ? [option.grantsClue] : []);
      if (option.grantsClue) assert.equal(entries[0].summary, name + ' — «' + option.response + '»');
    }
  }
});

test('A.4.4 · la firma y la ronda son independientes y la confesión retira la coartada', () => {
  const m = new MysteryManager(clues, dialogues);
  const available = () => m.getAvailableDialogueOptions('copista','tercia',0).map(o => o.id);
  m.importState({ ...m.exportState(), askedOptionIds: ['cop_horarios','cel_ronda','cop_ronda'] });
  assert.deepEqual(available(), ['cop_cera']);
  assert(m.combineEntries('testimonio_cop_ronda','testimonio_celador').ok);
  assert(m.resolveCase('Celador','cel_acusar'));
  assert(available().includes('cop_biblioteca'));
  assert(!m.isDiscovered('testimonio_cop_biblioteca'));
  m.resetCase();
  for (const id of ['pigmento_atril','registro_prestamos']) m.discoverClue(id);
  const [ink, register] = m.getEntries();
  assert.match(ink.detail, /«Lo…»/);
  assert.match(register.detail, /«…pe de Toro»/);
  assert(m.combineEntries(ink.id,register.id).ok);
  assert(m.resolveCase('Bibliotecario','bib_acusar'));
  assert.deepEqual(available(), ['cop_biblioteca']);
  assert.equal(m.getEntries().filter(e => e.kind === 'testimonio').length, 0);
});

test('A.4.4 · los hallazgos anticipados no revelan el encargo de M2 ni el trasfondo', () => {
  const m = new MysteryManager(clues, dialogues);
  for (const clue of clues.inspectables) m.discoverClue(clue.id);
  assert.deepEqual(m.getAvailableDialogueOptions('prior','tercia',0), []);
  assert(!m.getAvailableDialogueOptions('copista','tercia',0).some(o => o.id === 'cop_biblioteca'));
  assert.doesNotMatch(JSON.stringify([dialogues,clues,objectives,readData('reglas')]),
    /Seshat|Paleta|1278|31 testigos|asesinato|Yago|Co…|…pista|crónica fundacional/i);
});

test('A.5.2 · escalas enteras, tres pasos y amplitud acotada', async () => {
  const { cameraZoom } = await import('../src/game/cameraZoom.ts');
  const { camera } = readData('gameplay');
  for (const [width, height, expected] of [
    [1366, 768, [2, 3, 4]], [1920, 1080, [3, 4, 6]],
    [2560, 1440, [4, 6, 8]], [3840, 2160, [6, 9, 12]]
  ]) {
    assert.deepEqual([0, 1, 2].map(level => cameraZoom(width, height, level, camera)), expected);
  }
  for (const [w, h] of [[3440, 1440], [1024, 600], [1537, 865]]) {
    const [far, normal, close] = [0, 1, 2].map(level => cameraZoom(w, h, level, camera));
    assert(w / far <= camera.maxViewWidth && far < normal && normal < close);
  }
});

test('C3 · enlaces recíprocos, coro intacto y reserva ocupada sólo por el enlace provisional', () => {
  const {stairs, floors, reserve} = readData('abbey_c3');
  assert.equal(stairs.length,10);
  assert.equal(stairs.filter(link => !link.kind).length,6);
  for (const a of stairs) {
    assert(stairs.some(b => b.toFloor===a.fromFloor && b.fromFloor===a.toFloor &&
      b.fromGx===a.toGx && b.fromGy===a.toGy && b.toGx===a.fromGx && b.toGy===a.fromGy));
  }
  for (const [from,to] of [[0,2],[2,0]]) {
    assert.equal(nextStair(stairs,from,to).toFloor,1);
    assert.equal(nextStair(stairs,1,to).toFloor,to);
  }
  assert.equal(nextStair(stairs,0,9),undefined);
  assert.equal(nextStair(stairs,0,4).toFloor,3);
  assert.equal(nextStair(stairs,4,0).toFloor,3);
  assert.equal(nextStair(stairs,3,4).toFloor,4);
  const base = floors.find(f => f.id===reserve.floor);
  for (let y=reserve.minGy; y<=reserve.maxGy; y++)
    for (let x=reserve.minGx; x<=reserve.maxGx; x++)
      if (base.floorRows[y][x] !== '.' || base.structureRows[y][x] !== '.')
        assert(x >= 72 && x <= 74 && y >= 9 && y <= 31);
});
