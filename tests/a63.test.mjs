import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const c3Source = readFileSync(new URL('../data/abbey_c3.json', import.meta.url), 'utf8');
const clues = readData('pistas');
const dialogues = readData('dialogos');
const objectives = readData('objetivos');
const rules = readData('reglas');
const schedules = readData('horarios');
const gameplay = readData('gameplay');
const base = c3.floors.find((floor) => floor.id === 0);
const pb = c3.floors.find((floor) => floor.id === 3);
const planSource = readFileSync(new URL('../src/ui/PlanUso.ts', import.meta.url), 'utf8');

const oldRooms = ['biblioteca', 'biblioteca_galeria', 'biblioteca_prohibida'];
const forbidden = /Sala Secreta|alfombra carmesí|sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu;

test('A.6.3 · M2 tiene una sola fuente activa en el Archivo y el anexo oriental queda inerte', () => {
  assert.equal(clues.inspectables.filter((item) => item.id === 'mapa_biblioteca').length, 1);
  assert.equal(clues.inspectables.filter((item) => item.id === 'tratado_prohibido').length, 1);
  assert.deepEqual(
    [c3.anchors.mapa_biblioteca.floor, c3.anchors.mapa_biblioteca.gx, c3.anchors.mapa_biblioteca.gy, c3.anchors.mapa_biblioteca.room],
    [3, 3.5, 8.5, 'torre_vestibulo']
  );
  assert.deepEqual(
    [c3.anchors.tratado_prohibido.floor, c3.anchors.tratado_prohibido.gx, c3.anchors.tratado_prohibido.gy, c3.anchors.tratado_prohibido.room],
    [3, 13.5, 8.5, 'torre_archivo']
  );
  for (const room of oldRooms) {
    assert.equal(Object.values(c3.teleports).some((point) => point.label?.includes(room)), false);
    assert.equal(Object.keys(c3.teleports).includes(room), false);
  }
  assert.equal(Object.keys(c3.teleports).filter((key) => key.includes('biblioteca')).length, 0);
  assert.equal(pb.readables.length, 4);
  assert(base.doors.filter((door) => oldRooms.includes(door.lockGroupId)).every((door) => door.legacySealed));
  assert.equal(base.doors.some((door) => door.lockGroupId === 'biblioteca' && door.deductionAccess), false);
  // Los antiguos atriles ya no están dibujados como L en la zona heredada.
  for (let y = 35; y <= 62; y++) for (let x = 70; x <= 91; x++) assert.notEqual(base.structureRows[y]?.[x], 'L');
  for (const zone of base.zones.filter((item) => oldRooms.includes(item.id))) assert.match(zone.label, /inerte/);
});

test('A.6.3 · la puerta del Archivo es barrera real: llave de la Biblioteca, deducción o monje autorizado', () => {
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert(door);
  assert.equal(door.lockGroupId, 'archivo_reservado');
  assert.equal(door.requiredKeyId, 'llave_biblioteca');
  assert.equal(door.startsLocked, true);
  assert.equal(door.masterGroup, 'archivo_reservado');
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(door.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.deepEqual(door.deductionAccess.requiredAnyClueIds, ['ded_acceso_saboteado', 'ded_culpable_copista']);
  assert.equal(door.deductionAccess.requiredAnyClueIds.includes('mapa_biblioteca'), false);
  assert.equal(door.deductionAccess.requiredAnyClueIds.includes('tratado_prohibido'), false);
  assert.equal(base.doors.some((item) => item.masterGroup === 'archivo_reservado' || item.lockGroupId === 'archivo_reservado'), false);
});

test('A.6.3 · los textos de M2 nombran Vestíbulo, plano de uso, Archivo y atril del sur sin restos antiguos', () => {
  const inspectables = clues.inspectables.map((item) => [item.id, item.title, item.shortLabel, item.summary, item.detail].join(' '));
  const testimonies = clues.testimonies.map((item) => `${item.id} ${item.title} ${item.summary}`);
  const deductions = clues.deductions.map((item) => `${item.id} ${item.title} ${item.summary}`);
  const spoken = Object.values(dialogues.monks).flatMap((monk) => [
    monk.greetings.default,
    ...monk.options.flatMap((option) => [option.label, option.response])
  ]);
  const guides = objectives.steps.flatMap((step) => [step.title, step.guidance ?? '']);
  const histories = objectives.history.map((item) => item.title);
  const ruleText = rules.articles.map((article) => `${article.title} ${article.summary}`);
  const everything = [...inspectables, ...testimonies, ...deductions, ...spoken, ...guides, ...histories, ...ruleText];
  for (const text of everything) assert.equal(forbidden.test(text), false, text);
  assert.equal(/Sala Secreta/i.test(c3Source), false, 'C3 ya no conserva ese rótulo en sus datos');
  const plan = clues.inspectables.find((item) => item.id === 'mapa_biblioteca');
  const treatise = clues.inspectables.find((item) => item.id === 'tratado_prohibido');
  const opening = objectives.history.find((item) => item.id === 'plano');
  const lope = clues.testimonies.find((item) => item.id === 'testimonio_cop_biblioteca');
  assert.match(plan.title, /Plano de uso de la Torre/);
  assert.match(plan.detail, /Archivo reservado/);
  assert.match(treatise.detail, /atril del sur/);
  assert.match(opening.title, /plano de uso de la Torre/);
  assert.match(lope.summary, /Archivo reservado/);
  assert.equal(forbidden.test(JSON.stringify({ plan, treatise, opening, lope })), false);
  assert(clues.deductions.some((item) => item.id === 'ded_culpable_iluminador' && item.requiresClues.includes('mapa_biblioteca') && item.requiresClues.includes('tratado_prohibido')));
});

test('A.6.3 · el plano dibuja las tres alturas sobre rasante, el macizo y una única indicación de uso', () => {
  const exact = 'Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur';
  assert(planSource.includes(exact), 'Falta la indicación literal en el plano');
  const plan = clues.inspectables.find((item) => item.id === 'mapa_biblioteca');
  assert(plan.detail.includes(exact));
  const planVisibleText = plan.detail + ' ' + planSource;
  for (const word of ['tres alturas sobre rasante', 'Observatorio', 'Aula de lectura', 'macizo continuo', 'planta baja', 'muro sur']) {
    assert.match(planVisibleText, new RegExp(word, 'i'), word);
  }
  assert.equal(forbidden.test(planVisibleText), false);
  assert.match(planSource, /VESTÍBULO/);
  assert.match(planSource, /ARCHIVO/);
  assert.match(planSource, /RESERVADO/);
  assert.match(planSource, /ATRIL DEL SUR|Atril del sur/);
});

test('A.6.3 · solo el atril del sur entrega el tratado; los otros cuatro son volúmenes corrientes', () => {
  assert.deepEqual(pb.readables.map((item) => [item.id, item.gx, item.gy]), [
    ['atril_oeste_alto', 12.5, 3.5],
    ['atril_este_alto', 14.5, 3.5],
    ['atril_oeste_bajo', 11.5, 6.5],
    ['atril_este_bajo', 16.5, 6.5],
  ]);
  for (const item of pb.readables) {
    assert.equal(pb.structureRows[Math.floor(item.gy)][Math.floor(item.gx)], 'L');
    assert.notEqual(item.gx, c3.anchors.tratado_prohibido.gx);
    assert.equal(forbidden.test(item.title + item.detail), false);
    assert.match(item.detail, /entero|complet|intacto|cosid|hoja|señales/);
  }
  assert.equal(pb.structureRows[8][13], 'L');
  assert.equal(pb.structureRows[8][14], '.');
  assert.equal(pb.structureRows[8][12], 'H');
  assert.equal(pb.structureRows[8][15], 'H');
  assert.equal(pb.zones.find((zone) => zone.id === 'torre_archivo').label, 'Archivo reservado');
});

test('A.6.3 · las 14 jornadas se conservan y Sancho recorre Galería, Vestíbulo y Archivo por su puerta', () => {
  assert.equal(schedules.monks.length, 14);
  assert.equal(schedules.monks.reduce((total, monk) => total + Object.keys(monk.schedule).length, 0), 84);
  const usesOld = schedules.monks.filter((monk) =>
    Object.values(monk.schedule).some((routine) => oldRooms.includes(routine.room)) ||
    oldRooms.includes(monk.sleepWindow?.room)
  );
  assert.deepEqual(usesOld.map((monk) => monk.id), ['bibliotecario']);
  const bib = usesOld[0];
  for (const slot of ['sexta', 'visperas', 'completas', 'maitines']) {
    const original = bib.schedule[slot];
    const override = schedules.c3.bibliotecario[slot];
    assert.equal(original.room === 'biblioteca', true);
    assert.equal(override.room, 'torre_archivo');
    assert.equal(override.posts.length, original.waypoints.length);
    assert.equal(override.activity.length > 0, true);
    assert(override.posts.every(([x, y, , floor]) => floor === undefined || floor === 0 || floor === 3));
  }
  assert.deepEqual(schedules.c3.bibliotecario.sexta.posts, [[72, 29, 6, 0], [4, 9, 0, 3], [15, 5, 0, 3], [14, 7, 2, 3]]);
  assert.deepEqual(schedules.c3Sleep.bibliotecario, { floor: 3, gx: 12.5, gy: 7.5, room: 'torre_archivo', facing: 4 });
  for (const [slotId, access] of Object.entries(schedules.zoneAccessBySlot)) {
    assert.equal(access.torre_archivo, ['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open');
  }
  assert.equal(schedules.zoneAccessBySlot.sexta.torre_vestibulo, 'open');
  assert.equal(schedules.zoneAccessBySlot.completas.torre_vestibulo, 'restricted');
});
