import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const evidenceDir = new URL('../referencias/A.6.3/', import.meta.url);
mkdirSync(evidenceDir, { recursive: true });
const shot = (name) => fileURLToPath(new URL(name, evidenceDir));
const checks = [];
const check = (name, condition, detail = '') => {
  checks.push({ name, ok: Boolean(condition), detail });
  if (!condition) throw new Error(`FALLO: ${name}${detail ? ' · ' + JSON.stringify(detail) : ''}`);
};
const close = (a, b, epsilon = 0.25) => Math.abs(a - b) <= epsilon;
const FORBIDDEN = /Sala Secreta|alfombra carmesí|sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu;
const PLAN_PHRASE = 'Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur';

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false },
  logLevel: 'error'
});
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH
  ? { executablePath: process.env.ABBEY_BROWSER_PATH }
  : { channel: 'chrome' });

async function openContext(path = '/', viewport = { width: 1366, height: 768 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.setDefaultTimeout(12000);
  await page.route('**/src/main.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()) + '\nwindow.abbey = abbeyScene;' });
  });
  await page.goto(baseUrl + path, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
    document.getElementById('title-screen')?.classList.contains('hidden'));
  await page.evaluate(() => abbey.audio.setMuted(true));
  return { context, page, errors };
}

async function continueAfterReload(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
    document.getElementById('title-screen')?.classList.contains('hidden'));
  await page.evaluate(() => abbey.setShowLabels(false));
}

async function holdUntil(page, key, predicate, arg, timeout = 20000) {
  await page.keyboard.down(key);
  try {
    await page.waitForFunction(predicate, arg, { timeout });
  } finally {
    await page.keyboard.up(key);
  }
}

async function walkFor(page, key, ms) {
  await page.keyboard.down(key);
  try { await page.waitForTimeout(ms); } finally { await page.keyboard.up(key); }
}

async function waitFooting(page) {
  await page.waitForFunction(() => !abbey.stairTransitionActive, null, { timeout: 8000 });
  await page.waitForTimeout(350);
}

async function combineViaUi(page, labels, expected = 'ok') {
  await page.keyboard.press('Tab');
  await page.locator('#notebook-modal:not(.hidden)').waitFor();
  await page.locator('#tab-deductions').click();
  for (const label of labels) {
    await page.locator('#deduction-pick-list .notebook-entry-title').filter({ hasText: label }).click();
  }
  await page.locator('#btn-combine').click();
  await page.locator(`#combine-feedback.${expected}`).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#notebook-modal.hidden').waitFor({ state: 'attached' });
  await page.waitForTimeout(120);
}

async function snapFromPage(page) {
  return page.evaluate(() => {
    const s = abbey;
    const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
    return {
      floor: s.currentFloor,
      gx: +s.playerGx.toFixed(3),
      gy: +s.playerGy.toFixed(3),
      zone: s.currentZoneId,
      clues: [...s.mystery.exportState().discoveredIds].sort(),
      asked: [...s.mystery.exportState().askedOptionIds].sort(),
      resolved: [...s.mystery.exportState().resolvedOptionIds].sort(),
      keys: [...s.playerKeys].sort(),
      suspicion: s.globalSuspicion,
      rest: s.playerRest,
      lantern: s.lanternOn,
      slotIndex: s.slotIndex,
      slotElapsed: +s.slotElapsed.toFixed(3),
      objective: s.getInvestigationJournal().objective?.id ?? null,
      archiveOpen: archive?.isOpen ?? null,
      archiveTimer: archive?.autoCloseTimer ?? null
    };
  });
}

const startedAt = new Date().toISOString();
let currentGroup = '';
const routeTrace = [];
const saveEvidence = {};
let preparedEvidence = {};
let compatEvidence = {};
let routineEvidence = {};

try {
  currentGroup = '1 · estructura, plano y barrera';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      abbey.sys.pause();
      abbey.setLiturgicalSlot(2, false, true, true, 0);
      abbey.setShowLabels(false);
      abbey.setShowCollisions(false);
      abbey.setShowVisionDebug(false);
    });
    const base = await page.evaluate(() => {
      const s = abbey;
      const pb = s.mapData.floors.find((floor) => floor.id === 3);
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      const oldDoors = s.doorLockGroups.filter((group) => ['biblioteca', 'sala_secreta'].includes(group.id));
      const active = s.mystery.getInspectables().filter((clue) => ['mapa_biblioteca', 'tratado_prohibido'].includes(clue.id));
      return {
        floors: s.mapData.floors.map((floor) => [floor.id, floor.width, floor.height, floor.buildingId]),
        zones: pb.zones.map((zone) => [zone.id, zone.label]),
        archiveDoor: archive && {
          requiredKeyId: archive.requiredKeyId,
          allowed: archive.allowedMonkIds,
          any: archive.deductionAccess?.requiredAnyClueIds,
          master: s.hasDoorKey(archive),
          open: archive.isOpen
        },
        oldDoors: oldDoors.map((group) => [group.id, group.legacySealed, s.hasDoorKey(group), s.hasDeductionAccess(group)]),
        active: active.map((clue) => [clue.id, clue.floor, clue.gx, clue.gy, clue.room]),
        clueMarkers: s.clueMarkers.filter((marker) => ['mapa_biblioteca', 'tratado_prohibido'].includes(marker.data.id)).map((marker) => [marker.data.id, marker.floor]),
        oldTeleports: ['biblioteca', 'biblioteca_galeria', 'biblioteca_prohibida'].map((key) => Boolean(s.mapData.teleports[key])),
        readables: s.getFloorState(3).data.readables?.map((item) => [item.id, item.gx, item.gy]) ?? [],
        oldReadables: s.getFloorState(0).data.readables?.length ?? 0
      };
    });
    check('C3 carga cinco plantas de 18×18; las dos de la Torre mantienen su retícula',
      base.floors.length === 5 && base.floors.filter((item) => item[3] === 'torre').every((item) => item[1] === 18 && item[2] === 18), base.floors);
    check('El Archivo reservado existe en planta baja y el anexo queda inerte',
      base.zones.some(([id, label]) => id === 'torre_archivo' && label === 'Archivo reservado') &&
      base.oldDoors.length === 2 && base.oldDoors.every(([, sealed, key, ded]) => sealed && !key && !ded) &&
      base.oldTeleports.every((value) => !value) && base.oldReadables === 0, base);
    check('La puerta del Archivo es ordinaria y no la abre la llave maestra',
      base.archiveDoor.requiredKeyId === 'llave_biblioteca' &&
      base.archiveDoor.allowed.includes('bibliotecario') && base.archiveDoor.allowed.includes('prior') &&
      JSON.stringify(base.archiveDoor.any) === JSON.stringify(['ded_acceso_saboteado', 'ded_culpable_copista']) &&
      base.archiveDoor.master === false && base.archiveDoor.open === false, base.archiveDoor);
    check('Solo hay una fuente activa de mapa_biblioteca y tratado_prohibido, ambos en planta baja',
      JSON.stringify(base.active) === JSON.stringify([
        ['mapa_biblioteca', 3, 3.5, 8.5, 'torre_vestibulo'],
        ['tratado_prohibido', 3, 13.5, 8.5, 'torre_archivo']
      ]) && base.clueMarkers.length === 2, base.active);
    check('Hay cuatro atriles corrientes además del atril del sur', base.readables.length === 4 && !base.readables.some(([id]) => id === 'atril_sur'), base.readables);

    await page.evaluate(() => abbey.sys.resume());
    await page.keyboard.press('F1');
    await page.waitForSelector('#debug-panel:not(.collapsed)');
    check('F1 se mantiene con cinco plantas y sin teletransporte al anexo',
      await page.locator('#debug-floor-grid [id^="btn-floor-"]').count() === 5 &&
      await page.locator('#btn-tp-archivo').count() === 1, await page.locator('#debug-room option').allTextContents());
    const options = await page.locator('#debug-room option').allTextContents();
    check('F1 ofrece el Archivo reservado y no ofrece la antigua Sala Secreta',
      options.some((text) => text === 'Archivo reservado') && !options.some((text) => FORBIDDEN.test(text)), options);
    await page.keyboard.press('F1');
    check('La estructura y F1 no registran errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '2 · ida y vuelta a pie con pulsaciones reales';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      const s = abbey;
      s.audio.setMuted(true);
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.playerKeys.add('llave_scriptorium');
      // Estado preparado: pruebas materiales ya reunidas, SIN las dos deducciones
      // que abren la puerta ni las dos pistas nuevas de la Torre.
      for (const id of ['cerradura_scriptorium', 'nota_claustro', 'registro_prestamos', 'pigmento_atril',
        'folio_iglesia', 'lacre_botica', 'borrador_iluminador']) s.mystery.discoverClue(id);
      for (const id of ['archivo_reservado', 'biblioteca', 'sala_secreta']) {
        const group = s.doorLockGroups.find((item) => item.id === id);
        if (group) { s.setDoorGroupOpen(group, false, false); group.autoCloseTimer = 0; }
      }
      const pilot = s.pilotMonk;
      pilot.currentRoutine = null; pilot.path = [];
      Object.assign(pilot, { floor: 4, gx: 2.5, gy: 2.5, state: 'RUTINA', alertMeter: 0, isSleeping: false });
      // La traza a pie aparta a los 14 agentes para que ninguno cruce por el eje
      // del recorrido; sus agendas se prueban aparte en el grupo 6.
      for (const monk of s.monks) { monk.currentRoutine = null; monk.path = []; }
      const east = s.doorLockGroups.find((group) => group.id === 'scriptorium_pasaje_oriental');
      s.setDoorGroupOpen(east, false, false); east.autoCloseTimer = 0;
      s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
      s.switchFloor(0, 64.5, 30.5, false);
    });
    await page.waitForTimeout(200);
    const sample = async (label, extra = {}) => {
      const point = await page.evaluate(() => ({
        floor: abbey.currentFloor, gx: +abbey.playerGx.toFixed(2), gy: +abbey.playerGy.toFixed(2),
        zone: abbey.currentZoneId, slot: abbey.slotIndex
      }));
      routeTrace.push({ label, ...point, ...extra });
    };
    preparedEvidence = await page.evaluate(() => ({
      slot: 'Sexta', floor: 0, start: [64.5, 30.5], key: 'llave_scriptorium',
      priorClues: [...abbey.mystery.exportState().discoveredIds].sort(),
      priorResolved: [...abbey.mystery.exportState().resolvedOptionIds].sort(),
      priorKeys: [...abbey.playerKeys].sort(),
      pilotParked: true, narrativeMonksParked: true,
      note: 'La llave del Scriptorium, las pruebas laterales y los agentes apartados parten preparados. La puerta del Archivo, el plano y el tratado NO.'
    }));
    await sample('scriptorium');
    await page.screenshot({ path: shot('01-scriptorium-salida-1366.png') });

    await holdUntil(page, 'd', () => abbey.playerGx >= 65.2);
    await page.keyboard.press('e');
    check('La puerta oriental del Scriptorium se abre con E y su llave',
      await page.evaluate(() => abbey.doorLockGroups.find((group) => group.id === 'scriptorium_pasaje_oriental').isOpen));
    await holdUntil(page, 'd', () => abbey.playerGx >= 69.45);
    await sample('pasaje-norte');
    await holdUntil(page, 'd', () => abbey.playerGx >= 72.45);
    await sample('galeria-enlace');
    await page.screenshot({ path: shot('02-galeria-enlace-1366.png') });
    await holdUntil(page, 'w', () => abbey.playerGy <= 10.55 && abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('vestibulo-entrada');
    await holdUntil(page, 'd', () => abbey.playerGx >= 3.45);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'mapa_biblioteca');
    await sample('atril-del-plano');
    await page.screenshot({ path: shot('03-vestibulo-atril-plano-1366.png') });
    const beforePlan = await page.evaluate(() => ({
      discovered: [...abbey.mystery.exportState().discoveredIds].sort(),
      resolved: [...abbey.mystery.exportState().resolvedOptionIds].sort(),
      first: abbey.mystery.isFirstPartSolved(),
      grand: abbey.mystery.isGrandMysterySolved(),
      door: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      dedAccess: abbey.hasDeductionAccess(abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado')),
      master: abbey.hasMasterKey(),
      keys: [...abbey.playerKeys].sort()
    }));
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    const planView = await page.evaluate(() => {
      const host = document.getElementById('clue-modal-plan');
      const svg = host.querySelector('svg');
      const rect = svg.getBoundingClientRect();
      const text = host.innerText;
      return {
        title: document.getElementById('clue-modal-title')?.textContent,
        detail: document.getElementById('clue-modal-detail')?.textContent,
        text, svg: { width: Math.round(rect.width), height: Math.round(rect.height) },
        exact: text.includes('Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur'),
        levels: ['PLANTA BAJA', '1.ª · AULA DE LECTURA', '2.ª · OBSERVATORIO', 'MACIZO CONTINUO', 'muro sur', 'rasante'].every((word) => text.includes(word))
      };
    });
    check('El atril del Vestíbulo abre el plano de uso con una interacción real y un diagrama legible',
      planView.title === 'Plano de uso de la Torre' && planView.svg.width >= 760 && planView.svg.height >= 340 &&
      planView.exact && planView.levels &&
      !FORBIDDEN.test(planView.text) && !FORBIDDEN.test(planView.detail ?? ''), planView);
    await page.waitForFunction(() => !abbey.saveStatus, null, { timeout: 6000 });
    await page.screenshot({ path: shot('04-plano-uso-interaccion-1366.png') });
    await page.locator('#btn-clue-ok').click();
    await page.waitForTimeout(100);
    const afterPlan = await page.evaluate(() => ({
      discovered: [...abbey.mystery.exportState().discoveredIds].sort(),
      resolved: [...abbey.mystery.exportState().resolvedOptionIds].sort(),
      first: abbey.mystery.isFirstPartSolved(),
      grand: abbey.mystery.isGrandMysterySolved(),
      door: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      dedAccess: abbey.hasDeductionAccess(abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado')),
      master: abbey.hasMasterKey(),
      keys: [...abbey.playerKeys].sort(),
      hasTreatise: abbey.mystery.isDiscovered('tratado_prohibido')
    }));
    const added = afterPlan.discovered.filter((id) => !beforePlan.discovered.includes(id));
    check('Leer el plano entrega solo mapa_biblioteca y no cambia las condiciones de M2',
      JSON.stringify(added) === JSON.stringify(['mapa_biblioteca']) && afterPlan.hasTreatise === false &&
      JSON.stringify(beforePlan.resolved) === JSON.stringify(afterPlan.resolved) &&
      beforePlan.first === afterPlan.first && beforePlan.grand === afterPlan.grand &&
      beforePlan.master === afterPlan.master && JSON.stringify(beforePlan.keys) === JSON.stringify(afterPlan.keys) &&
      beforePlan.door === false && afterPlan.door === false && beforePlan.dedAccess === false && afterPlan.dedAccess === false,
      { beforePlan, afterPlan });
    await page.waitForTimeout(250);
    check('El plano no abre la puerta ni concede trato de acceso',
      await page.evaluate(() => !abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen));

    await holdUntil(page, 'd', () => abbey.playerGx >= 9.45);
    await holdUntil(page, 'w', () => abbey.playerGy <= 5.55);
    await walkFor(page, 'd', 750);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'archivo_reservado');
    await sample('puerta-archivo-sin-credencial');
    await page.screenshot({ path: shot('05-puerta-archivo-cerrada-1366.png') });
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
    let blocked = await page.evaluate(() => ({
      open: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      message: abbey.alertMessage
    }));
    check('Intentar la puerta sin credencial no cede y remite al plano, la llave, la deducción o Sancho',
      blocked.open === false && /plano no abre|llave de la Biblioteca|deducción|Sancho/i.test(blocked.message), blocked);

    await page.keyboard.press('F1');
    await page.waitForSelector('#debug-panel:not(.collapsed)');
    await page.locator('#btn-master-key').click();
    await page.keyboard.press('F1');
    const withMaster = await page.evaluate(() => {
      const group = abbey.doorLockGroups.find((item) => item.id === 'archivo_reservado');
      return { master: abbey.hasMasterKey(), key: abbey.hasDoorKey(group), open: group.isOpen };
    });
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
    const masterAttempt = await page.evaluate(() => ({
      open: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      message: abbey.alertMessage
    }));
    check('La llave maestra no abre el Archivo reservado', withMaster.master && !withMaster.key && !withMaster.open &&
      !masterAttempt.open && /plano no abre|llave de la Biblioteca|deducción|Sancho/i.test(masterAttempt.message), { withMaster, masterAttempt });
    await page.keyboard.press('F1');
    await page.locator('#btn-master-key').click();
    await page.keyboard.press('F1');
    check('El modo de pruebas retira la llave maestra', await page.evaluate(() => !abbey.hasMasterKey()));

    // Desvío real al Aula y rectificación bajando sin gastar llaves.
    await holdUntil(page, 's', () => abbey.playerGy >= 12.45);
    await holdUntil(page, 'd', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('desvio-rellano');
    await holdUntil(page, 'a', () => abbey.playerGx <= 7.55);
    await sample('desvio-aula', { keys: await page.evaluate(() => [...abbey.playerKeys].sort()) });
    await page.screenshot({ path: shot('06-desvio-aula-1366.png') });
    check('El desvío a la escalera mayor lleva al Aula de lectura y no al Archivo',
      routeTrace.find((item) => item.label === 'desvio-aula')?.floor === 4 &&
      routeTrace.find((item) => item.label === 'desvio-aula')?.zone === 'aula_lectura');

    await holdUntil(page, 'd', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await holdUntil(page, 'a', () => abbey.playerGx <= 9.55);
    await holdUntil(page, 'w', () => abbey.playerGy <= 5.55);
    await walkFor(page, 'd', 750);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'archivo_reservado');
    await sample('vuelta-puerta-archivo', { keys: await page.evaluate(() => [...abbey.playerKeys].sort()) });
    const afterDetour = await page.evaluate(() => ({
      floor: abbey.currentFloor, keys: [...abbey.playerKeys].sort(),
      door: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen
    }));
    check('Volver del Aula deja a Álvar en planta baja, sin llaves gastadas y con la puerta aún cerrada',
      afterDetour.floor === 3 && JSON.stringify(afterDetour.keys) === JSON.stringify(['llave_scriptorium']) && afterDetour.door === false, afterDetour);

    // Vía legítima: combinación real de dos notas ya reunidas en el cuaderno.
    await combineViaUi(page, [/Cerradura del Scriptorium/, /Nota arrugada en el claustro/], 'ok');
    await page.waitForFunction(() => abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen);
    const legalOpen = await page.evaluate(() => ({
      ded: abbey.mystery.isDiscovered('ded_acceso_saboteado'),
      open: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      keys: [...abbey.playerKeys].sort(),
      message: abbey.alertMessage
    }));
    check('La deducción de M1 «Acceso saboteado en Vísperas» abre el Archivo sin consumir llave',
      legalOpen.ded && legalOpen.open && JSON.stringify(legalOpen.keys) === JSON.stringify(['llave_scriptorium']), legalOpen);
    await sample('puerta-archivo-abierta-por-deduccion');
    await page.screenshot({ path: shot('07-puerta-archivo-abierta-1366.png') });

    await holdUntil(page, 'd', () => abbey.currentZoneId === 'torre_archivo');
    await sample('archivo-entrada');
    await holdUntil(page, 'd', () => abbey.playerGx >= 14.45);
    await holdUntil(page, 's', () => abbey.playerGy >= 6.45);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'atril_este_bajo');
    await sample('atril-corriente');
    const beforeWrong = await page.evaluate(() => abbey.mystery.isDiscovered('tratado_prohibido'));
    await page.keyboard.press('e');
    await page.waitForTimeout(150);
    const wrong = await page.evaluate(() => ({
      treatise: abbey.mystery.isDiscovered('tratado_prohibido'),
      modalHidden: document.getElementById('clue-modal').classList.contains('hidden'),
      message: abbey.alertMessage,
      near: abbey.nearbyInteraction?.id
    }));
    check('El atril corriente muestra un volumen corriente y no entrega el tratado',
      beforeWrong === false && wrong.treatise === false && wrong.modalHidden === true &&
      /Vidas de los Padres/.test(wrong.message) && /volumen de lectura diaria/.test(wrong.message), wrong);
    await page.screenshot({ path: shot('08-archivo-atril-equivocado-1366.png') });
    check('Tras el atril equivocado se rectifica caminando hacia atrás y al sur por el pasillo',
      await page.evaluate(() => abbey.currentFloor === 3 && abbey.currentZoneId === 'torre_archivo'));
    await holdUntil(page, 'a', () => abbey.playerGx <= 13.55);
    await holdUntil(page, 's', () => abbey.playerGy >= 7.45);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'tratado_prohibido');
    await page.waitForFunction(() => !abbey.alertMessage, null, { timeout: 9000 });
    await sample('atril-del-sur');
    await page.screenshot({ path: shot('09-archivo-atril-del-sur-1366.png') });
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    const treatiseView = await page.evaluate(() => ({
      title: document.getElementById('clue-modal-title')?.textContent,
      detail: document.getElementById('clue-modal-detail')?.textContent,
      planVisible: !document.getElementById('clue-modal-plan')?.hidden,
      treatise: abbey.mystery.isDiscovered('tratado_prohibido'),
      plan: abbey.mystery.isDiscovered('mapa_biblioteca')
    }));
    check('Solo el atril del sur permite examinar el tratado con sello roto; el plano sigue siendo otra pista',
      treatiseView.treatise && treatiseView.plan && treatiseView.title === 'Tratado prohibido con sello roto' &&
      /sello abacial|sello roto|lacre/i.test(treatiseView.detail) && treatiseView.planVisible === false, treatiseView);
    await page.locator('#btn-clue-ok').click();
    await page.waitForTimeout(160);

    // Completar las dos deducciones que faltaban y resolver M1 por estado preparado.
    await combineViaUi(page, [/Registro de préstamos/, /Atril con pigmento/], 'ok');
    const m1 = await page.evaluate(() => {
      const ok = abbey.mystery.resolveCase('Bibliotecario', 'bib_acusar');
      return { ok, first: abbey.mystery.isFirstPartSolved(), proof: abbey.mystery.isDiscovered('ded_culpable_copista') };
    });
    check('La prueba de M1 queda preparada para poder contrastar la entrega de M2',
      m1.ok && m1.first && m1.proof, m1);
    await combineViaUi(page, [/Recibo de aceite/, /Borrador con trazos/], 'ok');
    const proof = await page.evaluate(() => ({
      final: abbey.mystery.isDiscovered('ded_culpable_iluminador'),
      objective: abbey.getInvestigationJournal().objective?.id ?? null
    }));
    check('El cuaderno reconoce la autoría del Iluminador tras obtener el tratado y el folio', proof.final, proof);

    // Regreso por el mismo camino: Archivo → Vestíbulo → Galería → Scriptorium.
    await holdUntil(page, 'w', () => abbey.playerGy <= 5.55);
    await holdUntil(page, 'a', () => abbey.playerGx <= 9.45);
    await sample('archivo-salida');
    await holdUntil(page, 's', () => abbey.playerGy >= 9.45);
    await holdUntil(page, 'a', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('vuelta-galeria');
    await holdUntil(page, 's', () => abbey.playerGy >= 30.45);
    await holdUntil(page, 'a', () => abbey.playerGx <= 69.45);
    await sample('vuelta-pasaje');
    await holdUntil(page, 'a', () => abbey.playerGx <= 64.55);
    await sample('vuelta-scriptorium');
    await page.screenshot({ path: shot('10-vuelta-scriptorium-1366.png') });
    const routeLabels = new Map(routeTrace.map((item) => [item.label, item]));
    check('Ida a pie: Scriptorium → pasaje → Galería → Vestíbulo → atril del plano',
      routeLabels.get('scriptorium')?.floor === 0 &&
      routeLabels.get('pasaje-norte')?.zone === 'pasaje_oriental' &&
      routeLabels.get('galeria-enlace')?.zone === 'galeria_enlace' &&
      routeLabels.get('vestibulo-entrada')?.floor === 3 && routeLabels.get('vestibulo-entrada')?.zone === 'torre_vestibulo' &&
      routeLabels.get('atril-del-plano')?.zone === 'torre_vestibulo');
    check('Desvío y rectificación: Aula a pie y regreso a la puerta del Archivo',
      routeLabels.get('desvio-aula')?.floor === 4 && routeLabels.get('desvio-aula')?.zone === 'aula_lectura' &&
      routeLabels.get('vuelta-puerta-archivo')?.floor === 3 && routeLabels.get('vuelta-puerta-archivo')?.zone === 'torre_paso');
    check('Dentro del Archivo: entrada, atril corriente, atril del sur y salida',
      routeLabels.get('archivo-entrada')?.zone === 'torre_archivo' &&
      routeLabels.get('atril-corriente')?.zone === 'torre_archivo' &&
      routeLabels.get('atril-del-sur')?.zone === 'torre_archivo' &&
      routeLabels.get('archivo-salida')?.zone === 'torre_paso');
    check('Vuelta a pie por el mismo camino: Galería → pasaje → Scriptorium',
      routeLabels.get('vuelta-galeria')?.floor === 0 && routeLabels.get('vuelta-galeria')?.zone === 'galeria_enlace' &&
      routeLabels.get('vuelta-pasaje')?.zone === 'pasaje_oriental' &&
      routeLabels.get('vuelta-scriptorium')?.floor === 0 && routeLabels.get('vuelta-scriptorium')?.zone === 'scriptorium');

    // Entrega de M2 con diálogo y clic reales. La ubicación del Prior y la
    // resolución de M1 son estado preparado; el recorrido de vuelta ya se caminó.
    await page.evaluate(() => {
      const prior = abbey.monks.find((monk) => monk.def.id === 'prior');
      Object.assign(prior, {
        floor: 0, gx: 62.5, gy: 30.5, path: [], currentRoutine: null,
        state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false, facingAngle: 0
      });
      abbey.updateNearbyInteraction();
    });
    await holdUntil(page, 'a', () => abbey.playerGx <= 63.55);
    await page.waitForFunction(() => abbey.nearbyInteraction?.kind === 'monk' && abbey.nearbyInteraction?.id === 'prior');
    await page.keyboard.press('e');
    await page.locator('#dialogue-modal:not(.hidden)').waitFor();
    await page.screenshot({ path: shot('11-prior-entrega-1366.png') });
    await page.getByRole('button', { name: /Entregar el folio y presentar las pruebas contra Íñigo/ }).click();
    await page.getByText(/Has cumplido, Álvar/).waitFor();
    const delivered = await page.evaluate(() => ({
      grand: abbey.mystery.isGrandMysterySolved(),
      first: abbey.mystery.isFirstPartSolved(),
      title: abbey.getInvestigationJournal().title,
      objective: abbey.getInvestigationJournal().objective?.id ?? null,
      finalProof: abbey.mystery.isDiscovered('ded_culpable_iluminador'),
      clues: abbey.mystery.exportState().discoveredIds
    }));
    check('M2 se entrega al Prior mediante la opción real de diálogo y queda resuelta',
      delivered.grand && delivered.first && delivered.finalProof && delivered.title === 'Investigaciones resueltas' &&
      delivered.clues.includes('mapa_biblioteca') && delivered.clues.includes('tratado_prohibido'), delivered);
    await page.screenshot({ path: shot('12-entrega-m2-1366.png') });
    check('El recorrido completo no registra errores de página', errors.length === 0, errors);
    writeFileSync(shot('recorrido-a-pie.json'), JSON.stringify({ preparedEvidence, trace: routeTrace, delivered }, null, 2));
    await context.close();
  }

  currentGroup = '3 · otras vías de acceso y atriles corrientes';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      const s = abbey;
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.playerKeys.clear();
      s.playerKeys.add('llave_biblioteca');
      s.switchFloor(3, 9.5, 5.5, false);
      s.updateNearbyInteraction();
    });
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'archivo_reservado');
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
    const keyRoute = await page.evaluate(() => {
      const s = abbey;
      const door = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      return { open: door.isOpen, keys: [...s.playerKeys].sort(), message: s.alertMessage };
    });
    check('La llave de la Biblioteca abre la puerta del Archivo con E (vía alternativa)', keyRoute.open &&
      keyRoute.keys.join('|') === 'llave_biblioteca' && /Has abierto/.test(keyRoute.message), keyRoute);

    const ownerAccess = await page.evaluate(() => {
      const s = abbey;
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      const bib = s.monks.find((monk) => monk.def.id === 'bibliotecario');
      const door = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      s.setDoorGroupOpen(door, false, false); door.autoCloseTimer = 0;
      Object.assign(bib, { floor: 3, gx: 9.5, gy: 5.5, path: [], currentRoutine: null, state: 'RUTINA', alertMeter: 0, isSleeping: false });
      s.switchFloor(3, 4.5, 9.5, false);
      s.updateDoorLocks(0);
      const openedByMonk = door.isOpen;
      bib.floor = 4; bib.gx = 2.5; bib.gy = 2.5;
      s.updateDoorLocks(0);
      // Al apartar al autorizado, el cierre automático ordinario devuelve la barrera.
      const timer = door.autoCloseTimer;
      s.updateDoorLocks(13);
      return { openedByMonk, timer, closedAfter: !door.isOpen, allowed: door.allowedMonkIds };
    });
    check('Seguir a un monje autorizado abre el Archivo y, al retirarse, la puerta vuelve a cerrarse',
      ownerAccess.openedByMonk && ownerAccess.timer >= 9 && ownerAccess.closedAfter &&
      ownerAccess.allowed.includes('bibliotecario') && ownerAccess.allowed.includes('prior'), ownerAccess);

    const ordinary = await page.evaluate(() => {
      const s = abbey;
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      const spots = {
        atril_oeste_alto: [12.5, 4.5], atril_este_alto: [15.5, 4.5],
        atril_oeste_bajo: [12.5, 7.5], atril_este_bajo: [15.5, 7.5]
      };
      const out = [];
      for (const prop of s.getFloorState(3).data.readables) {
        const [gx, gy] = spots[prop.id];
        s.currentFloor = 3; s.playerGx = gx; s.playerGy = gy; s.currentZoneId = 'torre_archivo';
        s.playerKeys.clear();
        const before = s.mystery.getDiscoveredCount();
        s.readProp(prop.id);
        out.push({ id: prop.id, message: s.alertMessage, gained: s.mystery.getDiscoveredCount() - before });
      }
      return out;
    });
    check('Los cuatro atriles corrientes responden con textos de volúmenes corrientes y no añaden pistas',
      ordinary.length === 4 && ordinary.every((item) => item.gained === 0 && /volumen|cartulario|salmo|tratado de cómputo/i.test(item.message)), ordinary);
    check('Las vías alternativas no registran errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '4 · guardado y recarga en Vestíbulo y Archivo';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
    });
    const saved = await page.evaluate(() => {
      const s = abbey;
      s.sys.pause();
      s.audio.setMuted(true);
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.mystery.discoverClue('folio_iglesia');
      s.mystery.discoverClue('mapa_biblioteca');
      s.playerKeys = new Set(['llave_scriptorium', 'llave_biblioteca']);
      s.globalSuspicion = 25; s.playerRest = 73; s.lanternOn = true; s.lanternBlend = 1;
      s.slotElapsed = 321.25;
      s.switchFloor(3, 4.5, 9.5, false);
      if (!s.saveToSlot('slot1', false)) throw new Error('No se guardó el Vestíbulo');
      const snapshot = () => ({
        floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy, zone: s.currentZoneId,
        clues: [...s.mystery.exportState().discoveredIds].sort(),
        keys: [...s.playerKeys].sort(), suspicion: s.globalSuspicion, rest: s.playerRest,
        lantern: s.lanternOn, slotIndex: s.slotIndex, slotElapsed: s.slotElapsed,
        objective: s.getInvestigationJournal().objective?.id ?? null,
        door: s.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen
      });
      const vestibule = snapshot();
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      s.mystery.discoverClue('tratado_prohibido');
      s.setDoorGroupOpen(archive, true, false); archive.autoCloseTimer = null;
      s.switchFloor(3, 14.5, 5.5, false);
      if (!s.saveToSlot('slot2', false)) throw new Error('No se guardó el Archivo');
      return { vestibule, archiveState: snapshot() };
    });
    await page.evaluate(() => {
      const now = Date.now();
      for (const [slot, offset] of [['slot1', 1000], ['slot2', 2000]]) {
        const key = 'misterio_abadia_c3_v1_' + slot;
        const data = JSON.parse(localStorage.getItem(key));
        data.savedAt = now + offset;
        localStorage.setItem(key, JSON.stringify(data));
      }
    });
    await continueAfterReload(page);
    await page.evaluate(() => abbey.sys.pause());
    const loadedArchive = await snapFromPage(page);
    saveEvidence.archive = { saved: saved.archiveState, loaded: loadedArchive };
    check('Guardar y recargar la página en el Archivo recupera planta, posición, zona, pistas, llaves, reloj, vigor y puerta',
      loadedArchive.floor === 3 && close(loadedArchive.gx, 14.5, 0.1) && close(loadedArchive.gy, 5.5, 0.1) &&
      loadedArchive.zone === 'torre_archivo' && JSON.stringify(loadedArchive.clues) === JSON.stringify(saved.archiveState.clues) &&
      JSON.stringify(loadedArchive.keys) === JSON.stringify(saved.archiveState.keys) &&
      loadedArchive.suspicion === saved.archiveState.suspicion && loadedArchive.rest === saved.archiveState.rest &&
      loadedArchive.lantern === saved.archiveState.lantern && loadedArchive.slotIndex === saved.archiveState.slotIndex &&
      close(loadedArchive.slotElapsed, saved.archiveState.slotElapsed, 0.8) &&
      loadedArchive.objective === saved.archiveState.objective && loadedArchive.archiveOpen === true, saveEvidence.archive);
    await page.screenshot({ path: shot('13-recarga-archivo-1366.png') });

    await page.evaluate(() => {
      const now = Date.now();
      const key = 'misterio_abadia_c3_v1_slot1';
      const data = JSON.parse(localStorage.getItem(key));
      data.savedAt = now + 5000;
      localStorage.setItem(key, JSON.stringify(data));
    });
    await continueAfterReload(page);
    await page.evaluate(() => abbey.sys.pause());
    const loadedVestibule = await snapFromPage(page);
    saveEvidence.vestibule = { saved: saved.vestibule, loaded: loadedVestibule };
    check('Guardar y recargar la página en el Vestíbulo recupera el estado y mantiene la puerta cerrada',
      loadedVestibule.floor === 3 && close(loadedVestibule.gx, 4.5, 0.1) && close(loadedVestibule.gy, 9.5, 0.1) &&
      loadedVestibule.zone === 'torre_vestibulo' && JSON.stringify(loadedVestibule.clues) === JSON.stringify(saved.vestibule.clues) &&
      JSON.stringify(loadedVestibule.keys) === JSON.stringify(saved.vestibule.keys) &&
      loadedVestibule.suspicion === saved.vestibule.suspicion && loadedVestibule.rest === saved.vestibule.rest &&
      loadedVestibule.lantern === saved.vestibule.lantern && loadedVestibule.slotIndex === saved.vestibule.slotIndex &&
      close(loadedVestibule.slotElapsed, saved.vestibule.slotElapsed, 0.8) &&
      loadedVestibule.objective === saved.vestibule.objective && loadedVestibule.archiveOpen === false, saveEvidence.vestibule);
    await page.screenshot({ path: shot('14-recarga-vestibulo-1366.png') });
    check('Las dos recargas reales no registran errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '5 · compatibilidad de partidas C3 v2 anteriores y anexo';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
    });
    const oldSave = await page.evaluate(() => {
      const s = abbey;
      s.sys.pause();
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      for (const id of ['folio_iglesia', 'mapa_biblioteca', 'tratado_prohibido', 'cerradura_scriptorium', 'nota_claustro']) s.mystery.discoverClue(id);
      s.playerKeys = new Set(['llave_scriptorium', 'llave_biblioteca', 'llave_sala_secreta', 'llave_botica']);
      s.globalSuspicion = 45; s.playerRest = 58; s.lanternOn = true; s.lanternBlend = 1; s.slotElapsed = 200;
      const snapshot = s.exportSaveData('slot3');
      // Instantánea equivalente a A.6.2: mismas claves, 54 puertas y sin monje técnico.
      Object.assign(snapshot.player, { floor: 0, gx: 83.5, gy: 58.5 });
      snapshot.simulation.zoneId = 'biblioteca_prohibida';
      snapshot.meta.zoneLabel = 'Sala Secreta';
      snapshot.meta.floorName = 'Abadía · Baja';
      snapshot.simulation.doors = snapshot.simulation.doors.filter((door) => door.id !== 'archivo_reservado');
      delete snapshot.simulation.routeTestMonk;
      const bib = snapshot.simulation.monks.find((monk) => monk.id === 'bibliotecario');
      Object.assign(bib, {
        floor: 0, gx: 83.5, gy: 58.5, path: [], waypointIndex: 2, waitTimer: 1.2,
        state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false
      });
      snapshot.savedAt = Date.now() + 5000;
      const raw = JSON.stringify(snapshot);
      localStorage.setItem('misterio_abadia_c3_v1_slot3', raw);
      return {
        raw,
        version: snapshot.version, layout: snapshot.layout,
        clues: [...snapshot.mystery.discoveredIds].sort(), keys: [...snapshot.player.keys].sort(),
        rest: snapshot.player.rest, lantern: snapshot.player.lanternOn, suspicion: snapshot.world.globalSuspicion,
        slotIndex: snapshot.world.slotIndex, slotElapsed: snapshot.world.slotElapsed,
        doors: snapshot.simulation.doors.length
      };
    });
    check('La instantánea antigua se construye con versión 2, layout c3-v1, 54 puertas y las mismas ranuras',
      oldSave.version === 2 && oldSave.layout === 'c3-v1' && oldSave.doors === 54, oldSave);
    await continueAfterReload(page);
    const loaded = await page.evaluate(() => {
      const s = abbey;
      s.sys.pause();
      const bib = s.monks.find((monk) => monk.def.id === 'bibliotecario');
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      return {
        ok: true, migration: s.lastLoadMigration, floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy,
        zone: s.currentZoneId, clues: [...s.mystery.exportState().discoveredIds].sort(),
        keys: [...s.playerKeys].sort(), rest: s.playerRest, lantern: s.lanternOn,
        suspicion: s.globalSuspicion, slotIndex: s.slotIndex, slotElapsed: +s.slotElapsed.toFixed(3),
        bib: { floor: bib.floor, gx: bib.gx, gy: bib.gy, waypointIndex: bib.waypointIndex, sleeping: bib.isSleeping },
        archiveOpen: archive.isOpen, legacyOpen: s.doorLockGroups.filter((group) => group.legacySealed).map((group) => group.isOpen),
        rawAfter: localStorage.getItem('misterio_abadia_c3_v1_slot3'),
        steps: s.currentRoutine
      };
    }).catch(async (error) => {
      const debug = await page.evaluate(() => ({ body: document.body.innerText.slice(0, 500) }));
      throw new Error('No cargó la partida antigua: ' + error.message + ' / ' + JSON.stringify(debug));
    });
    compatEvidence = { old: oldSave, loaded };
    const rawParsed = JSON.parse(loaded.rawAfter);
    check('La partida C3 v2 antigua con pistas del anexo carga tras recargar y conserva pruebas, llaves, vigor, reloj y sospecha',
      loaded.migration?.legacyAnnex === true && JSON.stringify(loaded.clues) === JSON.stringify(oldSave.clues) &&
      JSON.stringify(loaded.keys) === JSON.stringify(oldSave.keys) && loaded.rest === oldSave.rest &&
      loaded.lantern === oldSave.lantern && loaded.suspicion === oldSave.suspicion &&
      loaded.slotIndex === oldSave.slotIndex && close(loaded.slotElapsed, oldSave.slotElapsed, 0.8) &&
      rawParsed.version === 2 && rawParsed.layout === 'c3-v1', { oldSave, loaded });
    check('Si el personaje estaba en el anexo antiguo, se recoloca en el Vestíbulo sin borrar ni duplicar pruebas',
      loaded.floor === 3 && close(loaded.gx, 4.5, 0.1) && close(loaded.gy, 9.5, 0.1) &&
      loaded.zone === 'torre_vestibulo' && loaded.clues.filter((id) => id === 'mapa_biblioteca').length === 1 &&
      loaded.clues.filter((id) => id === 'tratado_prohibido').length === 1, loaded);
    check('El Bibliotecario guardado en el anexo vuelve a la parada vigente de su agenda C3 y no se duplica',
      loaded.migration?.relocatedMonks.includes('bibliotecario') &&
      loaded.bib.floor === 0 && close(loaded.bib.gx, 72.5, 0.1) && close(loaded.bib.gy, 29.5, 0.1) &&
      loaded.bib.waypointIndex === 0, loaded.bib);
    check('El anexo antiguo queda clausurado al cargar y la puerta nueva se añade cerrada',
      loaded.archiveOpen === false && loaded.legacyOpen.every((open) => open === false) &&
      loaded.rawAfter === oldSave.raw, { archiveOpen: loaded.archiveOpen, legacyOpen: loaded.legacyOpen, rawSame: loaded.rawAfter === oldSave.raw });
    await page.screenshot({ path: shot('15-carga-v2-anexo-recolocado-1366.png') });
    const annexCases = await page.evaluate((raw) => {
      const s = abbey;
      const results = [];
      for (const [gx, gy, label] of [[74.5, 38.5, 'biblioteca'], [75.5, 48.5, 'biblioteca_galeria'], [83.5, 58.5, 'biblioteca_prohibida']]) {
        const old = JSON.parse(raw);
        old.savedAt = Date.now() + 1000 + results.length * 10;
        old.player.floor = 0; old.player.gx = gx; old.player.gy = gy;
        old.simulation.zoneId = label;
        localStorage.setItem('misterio_abadia_c3_v1_slot3', JSON.stringify(old));
        const ok = s.loadFromSlot('slot3');
        results.push({ label, ok, floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy, zone: s.currentZoneId, clues: s.mystery.exportState().discoveredIds.length });
      }
      return results;
    }, oldSave.raw);
    check('Las tres posiciones heredadas del anexo cargan y se recolocan en el Vestíbulo',
      annexCases.every((item) => item.ok && item.floor === 3 && close(item.gx, 4.5, 0.1) && close(item.gy, 9.5, 0.1) &&
        item.zone === 'torre_vestibulo' && item.clues === oldSave.clues.length), annexCases);
    check('La compatibilidad C3 v2 no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '6 · agenda del Bibliotecario y mapa original';
  {
    const { context, page, errors } = await openContext();
    routineEvidence = await page.evaluate(() => {
      const s = abbey;
      s.sys.pause();
      s.audio.setMuted(true);
      s.autoAdvance = false;
      s.setLiturgicalSlot(1, false, true, true, 0); // Tercia: Sancho trabaja en el Scriptorium.
      s.setLiturgicalSlot(2, false, false, true, 0); // Sexta: hereda su posición y estrena ruta C3.
      const monk = s.monks.find((item) => item.def.id === 'bibliotecario');
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      const legacy = s.doorLockGroups.filter((group) => group.legacySealed);
      const dt = 0.05;
      const visited = new Set();
      const floors = [];
      let lastFloor = monk.floor;
      let archiveBuilt = false;
      let legacyOpen = false;
      let ticks = 0;
      for (; ticks < Math.ceil(s.getCurrentSlotDurationSeconds() / dt); ticks++) {
        s.slotElapsed = ticks * dt;
        s.updateDoorLocks(dt);
        s.updateMonks(dt, dt * 1000, ticks * 50);
        if (monk.waitTimer > 0.1) visited.add(monk.waypointIndex);
        if (monk.floor !== lastFloor) {
          floors.push({ floor: monk.floor, gx: +monk.gx.toFixed(1), gy: +monk.gy.toFixed(1), waypoint: monk.waypointIndex });
          lastFloor = monk.floor;
        }
        if (archive.isOpen) archiveBuilt = true;
        if (legacy.some((group) => group.isOpen)) legacyOpen = true;
        if (visited.size === 4 && monk.waypointIndex === 0 && monk.floor === 0 && monk.waitTimer > 0.2) break;
      }
      const all = s.monks.map((item) => ({
        id: item.def.id, slots: Object.keys(item.def.schedule).length,
        waypoints: Object.values(item.def.schedule).reduce((total, routine) => total + routine.waypoints.length, 0)
      }));
      return {
        visited: [...visited].sort(), floors, archiveBuilt, legacyOpen,
        seconds: +(ticks * dt).toFixed(1), final: { floor: monk.floor, gx: monk.gx, gy: monk.gy },
        monks: all.length, slots: all.reduce((total, item) => total + item.slots, 0),
        waypoints: all.reduce((total, item) => total + item.waypoints, 0)
      };
    });
    check('El Bibliotecario recorre Galería, Vestíbulo y Archivo por su puerta en Sexta y vuelve a la Galería',
      JSON.stringify(routineEvidence.visited) === JSON.stringify([0, 1, 2, 3]) && routineEvidence.archiveBuilt &&
      routineEvidence.floors.some((item) => item.floor === 3 && item.waypoint === 1) &&
      routineEvidence.floors.some((item) => item.floor === 0 && item.waypoint === 0 && routineEvidence.floors.indexOf(item) > 0), routineEvidence);
    check('La ruta antigua de la Sala Secreta no se abre y siguen las 14 agendas con sus seis franjas',
      routineEvidence.legacyOpen === false && routineEvidence.monks === 14 && routineEvidence.slots === 84 &&
      routineEvidence.waypoints === 165, routineEvidence);
    check('La simulación de la agenda no registra errores de página', errors.length === 0, errors);
    await context.close();
  }
  {
    const { context, page, errors } = await openContext('/?mapa=original');
    await page.evaluate(() => abbey.setShowLabels(false));
    const original = await page.evaluate(() => ({
      floors: abbey.mapData.floors.length,
      stairs: abbey.mapData.stairs.length,
      pilot: Boolean(abbey.pilotMonk),
      floor: abbey.currentFloor,
      oldAnnexDoor: Boolean(abbey.doorLockGroups.find((group) => group.id === 'sala_secreta')),
      oldSecret: abbey.mapData.floors[0].zones.some((zone) => zone.id === 'biblioteca_prohibida'),
      mapa: abbey.mystery.getInspectables().find((clue) => clue.id === 'mapa_biblioteca')?.floor,
      keys: localStorage.getItem('misterio_abadia_save_v1_auto') !== null,
      c3Keys: localStorage.getItem('misterio_abadia_c3_v1_auto') !== null
    }));
    check('El mapa original conserva dos plantas, sus enlaces, sus pistas y sus ranuras separadas',
      original.floors === 2 && original.stairs === 2 && original.pilot === false && original.floor === 1 &&
      original.oldSecret && original.mapa === 0 && original.keys && !original.c3Keys, original);
    await page.screenshot({ path: shot('16-mapa-original-regresion-1366.png') });
    check('El mapa original no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '7 · revisión visual sin rótulos de depuración';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      const s = abbey;
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
      s.setShowLabels(false);
      s.playerKeys.add('llave_biblioteca');
      s.switchFloor(3, 3.5, 9.5, false);
    });
    await page.waitForTimeout(180);
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    await page.waitForTimeout(180);
    await page.screenshot({ path: shot('17-plano-uso-1366.png') });
    await page.locator('#btn-close-clue').click();
    await page.waitForFunction(() => !abbey.saveStatus, null, { timeout: 6000 });
    await page.keyboard.press('Tab');
    await page.locator('#notebook-modal:not(.hidden)').waitFor();
    await page.locator('#notebook-entries-list button[data-entry="mapa_biblioteca"]').click();
    await page.waitForTimeout(180);
    const notebookPlan = await page.evaluate(() => {
      const detail = document.getElementById('notebook-entry-detail');
      const host = detail.querySelector('.plan-uso');
      return {
        visible: Boolean(host), exact: detail.innerText.includes('Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur'),
        text: detail.innerText, svg: Boolean(host?.querySelector('svg'))
      };
    });
    notebookPlan.forbidden = FORBIDDEN.test(notebookPlan.text);
    check('El plano sigue consultable en el cuaderno, con la misma indicación y sin textos antiguos',
      notebookPlan.visible && notebookPlan.svg && notebookPlan.exact && !notebookPlan.forbidden, notebookPlan);
    await page.screenshot({ path: shot('18-plano-uso-en-cuaderno-1366.png') });
    await page.keyboard.press('Escape');
    await page.locator('#notebook-modal.hidden').waitFor({ state: 'attached' });

    await page.evaluate(() => {
      const s = abbey;
      s.switchFloor(3, 8.5, 5.5, false);
      s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
    });
    while (await page.evaluate(() => abbey.cameraLevel) < 2) await page.keyboard.press('+');
    await page.waitForTimeout(220);
    check('Las capturas de arte no llevan rótulos de depuración activos',
      await page.evaluate(() => !abbey.showLabels && !abbey.showCollisions && !abbey.showVisionDebug &&
        abbey.getFloorState(3).zoneLabels.every((label) => !label.visible)));
    await page.screenshot({ path: shot('19-arco-bajo-zoom4-1366.png') });

    await page.evaluate(() => abbey.switchFloor(3, 9.5, 5.5, false));
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'archivo_reservado');
    await page.keyboard.press('e');
    await page.waitForFunction(() => abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen);
    await page.waitForTimeout(160);
    await page.screenshot({ path: shot('20-arco-abierto-zoom4-1366.png') });

    await page.evaluate(() => {
      const s = abbey;
      s.switchFloor(3, 14.5, 5.5, false);
    });
    while (await page.evaluate(() => abbey.cameraLevel) > 1) await page.keyboard.press('-');
    await page.waitForTimeout(220);
    await page.screenshot({ path: shot('21-archivo-pasillo-1366.png') });
    await page.evaluate(() => abbey.switchFloor(3, 15.5, 4.5, false));
    await page.waitForTimeout(220);
    await page.screenshot({ path: shot('22-archivo-estantes-escala-1366.png') });
    await page.evaluate(() => abbey.switchFloor(3, 13.5, 7.5, false));
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'tratado_prohibido');
    await page.waitForTimeout(180);
    await page.screenshot({ path: shot('23-atril-del-sur-1366.png') });
    while (await page.evaluate(() => abbey.cameraLevel) < 2) await page.keyboard.press('+');
    await page.waitForTimeout(220);
    await page.screenshot({ path: shot('24-atril-del-sur-zoom4-1366.png') });
    check('La captura del atril del sur usa el zoom máximo de 4× con el indicador Cercano',
      await page.evaluate(() => abbey.cameraLevel === 2 && abbey.cameras.main.zoom === 4 &&
        document.getElementById('zoom-level').value === 'Cercano'));
    check('La revisión visual a 1366 × 768 y zoom no registra errores', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '8 · resoluciones adicionales del estándar visual';
  {
    const wide = await openContext('/', { width: 1920, height: 1080 });
    await wide.page.evaluate(() => {
      abbey.autoAdvance = false;
      abbey.setLiturgicalSlot(2, false, true, true, 0);
      abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
      abbey.switchFloor(3, 4.5, 9.5, false);
    });
    await wide.page.waitForTimeout(220);
    await wide.page.screenshot({ path: shot('25-vestibulo-1920x1080.png') });
    await wide.page.evaluate(() => abbey.switchFloor(3, 3.5, 9.5, false));
    await wide.page.waitForFunction(() => abbey.nearbyInteraction?.id === 'mapa_biblioteca');
    await wide.page.keyboard.press('e');
    await wide.page.locator('#clue-modal:not(.hidden)').waitFor();
    await wide.page.waitForTimeout(180);
    await wide.page.screenshot({ path: shot('26-plano-uso-1920x1080.png') });
    check('La revisión a 1920 × 1080 no registra errores', wide.errors.length === 0, wide.errors);
    await wide.context.close();

    const uhd = await openContext('/', { width: 2560, height: 1440 });
    await uhd.page.evaluate(() => {
      const s = abbey;
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
      s.playerKeys.add('llave_biblioteca');
      const group = s.doorLockGroups.find((item) => item.id === 'archivo_reservado');
      s.setDoorGroupOpen(group, true, false); group.autoCloseTimer = null;
      s.switchFloor(3, 13.5, 7.5, false);
    });
    await uhd.page.waitForTimeout(220);
    await uhd.page.screenshot({ path: shot('27-archivo-atril-sur-2560x1440.png') });
    await uhd.page.evaluate(() => abbey.switchFloor(3, 14.5, 5.5, false));
    await uhd.page.waitForTimeout(220);
    await uhd.page.screenshot({ path: shot('28-archivo-pasillo-2560x1440.png') });
    check('La revisión a 2560 × 1440 no registra errores', uhd.errors.length === 0, uhd.errors);
    await uhd.context.close();
  }

  const report = {
    milestone: 'A.6.3', date: startedAt, node: process.version, browser: await browser.version(),
    viewport: '1366x768', baseUrl, total: checks.length, passed: checks.filter((item) => item.ok).length,
    checks
  };
  writeFileSync(shot('resultados.json'), JSON.stringify(report, null, 2));
  writeFileSync(shot('guardado-migracion.json'), JSON.stringify({ saveEvidence, compatEvidence, routineEvidence }, null, 2));
  console.log(`A.6.3 · ${report.passed}/${report.total} comprobaciones de navegador superadas`);
  for (const item of checks) console.log(`  ✓ ${item.name}`);
} catch (error) {
  const report = { milestone: 'A.6.3', date: startedAt, group: currentGroup, checks };
  writeFileSync(shot('resultados-fallo.json'), JSON.stringify(report, null, 2));
  console.error(`FALLÓ en ${currentGroup}\n` + (error.stack || error));
  process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
