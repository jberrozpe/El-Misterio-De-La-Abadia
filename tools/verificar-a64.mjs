import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

// Verificación de cierre de A.6.4. No modifica el juego: prepara estados de
// partida para aislar cada prueba y anota cuáles son preparados.
const evidenceDir = new URL('../referencias/A.6.4/', import.meta.url);
mkdirSync(evidenceDir, { recursive: true });
const shot = (name) => fileURLToPath(new URL(name, evidenceDir));
const checks = [];
let currentGroup = '';
const check = (name, condition, detail = null) => {
  checks.push({ group: currentGroup, name, ok: Boolean(condition), ...(detail !== null ? { detail } : {}) });
  if (!condition) throw new Error(`FALLO: ${name}${detail !== null ? ' · ' + JSON.stringify(detail) : ''}`);
};
const close = (a, b, epsilon = 0.25) => Math.abs(a - b) <= epsilon;
const key = (x, y) => `${x},${y}`;
const FORBIDDEN = /Sala Secreta|alfombra carmesí|sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu;
const PLAN_PHRASE = 'Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur';
const MAIN_ROUTE = [
  [11, 4], [11, 3], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2],
  [15, 3], [15, 4], [15, 5], [15, 6], [15, 7], [14, 7], [14, 8],
];

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH
  ? { executablePath: process.env.ABBEY_BROWSER_PATH } : { channel: 'chrome' });

async function openContext(path = '/', viewport = { width: 1366, height: 768 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.setDefaultTimeout(15000);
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
  await page.evaluate(() => {
    abbey.audio.setMuted(true);
    abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
  });
}

async function holdUntil(page, keyName, predicate, arg = null, timeout = 20000) {
  await page.keyboard.down(keyName);
  try {
    await page.waitForFunction(predicate, arg, { timeout });
  } finally {
    await page.keyboard.up(keyName);
  }
}

async function walkFor(page, keyName, ms) {
  await page.keyboard.down(keyName);
  try { await page.waitForTimeout(ms); } finally { await page.keyboard.up(keyName); }
}

async function prepareSextaC3(page, gx = 4.5, gy = 9.5) {
  await page.evaluate(([gx, gy]) => {
    const s = abbey;
    s.audio.setMuted(true);
    s.autoAdvance = false;
    s.setLiturgicalSlot(2, false, true, true, 0); // Sexta
    s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
    s.playerKeys.add('llave_biblioteca');
    for (const id of ['archivo_reservado', 'biblioteca', 'sala_secreta']) {
      const group = s.doorLockGroups.find((item) => item.id === id);
      if (group) { s.setDoorGroupOpen(group, false, false); group.autoCloseTimer = 0; }
    }
    const pilot = s.pilotMonk;
    if (pilot) {
      pilot.currentRoutine = null; pilot.path = [];
      Object.assign(pilot, { floor: 4, gx: 2.5, gy: 2.5, state: 'RUTINA', alertMeter: 0, isSleeping: false });
    }
    for (const monk of s.monks) { monk.currentRoutine = null; monk.path = []; }
    s.switchFloor(3, gx, gy, false);
  }, [gx, gy]);
  await page.waitForTimeout(220);
}

async function tracePoint(page, label, method = '', extra = {}) {
  const point = await page.evaluate(() => ({
    floor: abbey.currentFloor, gx: +abbey.playerGx.toFixed(3), gy: +abbey.playerGy.toFixed(3),
    zone: abbey.currentZoneId, zoom: abbey.cameras.main.zoom,
    labels: abbey.showLabels, collisions: abbey.showCollisions, vision: abbey.showVisionDebug,
  }));
  const item = { label, method, ...point, ...extra };
  routeTrace.push(item);
  return item;
}

async function clickFloorTile(page, gx, gy) {
  const info = await page.evaluate(([gx, gy]) => {
    const s = abbey, cam = s.cameras.main;
    const wx = (gx - gy) * 32, wy = (gx + gy + 1) * 16;
    const origin = cam.getWorldPoint(0, 0);
    return {
      x: Math.round((wx - origin.x) * cam.zoom), y: Math.round((wy - origin.y) * cam.zoom),
      hit: s.archiveForegroundAt(wx, wy)?.kind ?? null,
    };
  }, [gx, gy]);
  if (info.hit !== null) return { ok: false, reason: `pieza visible: ${info.hit}`, ...info };
  await page.mouse.click(info.x, info.y);
  try {
    await page.waitForFunction(([gx, gy]) => !abbey.activePath.length &&
      Math.hypot(abbey.playerGx - (gx + 0.5), abbey.playerGy - (gy + 0.5)) < 0.25, [gx, gy], { timeout: 5500 });
    return { ok: true, ...info };
  } catch {
    await page.evaluate(() => { abbey.activePath = []; });
    return { ok: false, reason: 'el clic no llegó a la losa', ...info };
  }
}

async function keyStepTo(page, gx, gy) {
  for (const [axis, target] of [['gx', gx + 0.5], ['gy', gy + 0.5]]) {
    const cur = await page.evaluate((axis) => abbey['player' + (axis === 'gx' ? 'Gx' : 'Gy')], axis);
    if (Math.abs(cur - target) <= 0.07) continue;
    const keyName = axis === 'gx' ? (cur < target ? 'd' : 'a') : (cur < target ? 's' : 'w');
    const value = keyName === 'd' || keyName === 's' ? target - 0.03 : target + 0.03;
    await holdUntil(page, keyName, (arg) => {
      const actual = arg.axis === 'gx' ? abbey.playerGx : abbey.playerGy;
      return arg.dir === 'd' || arg.dir === 's' ? actual >= arg.value : actual <= arg.value;
    }, { axis, dir: keyName, value }, 10000);
    await page.waitForTimeout(50);
  }
}

async function snapFromPage(page) {
  return page.evaluate(() => {
    const s = abbey;
    const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
    return {
      floor: s.currentFloor, gx: +s.playerGx.toFixed(3), gy: +s.playerGy.toFixed(3), zone: s.currentZoneId,
      clues: [...s.mystery.exportState().discoveredIds].sort(), asked: [...s.mystery.exportState().askedOptionIds].sort(),
      resolved: [...s.mystery.exportState().resolvedOptionIds].sort(), keys: [...s.playerKeys].sort(),
      suspicion: s.globalSuspicion, rest: s.playerRest, lantern: s.lanternOn, slotIndex: s.slotIndex,
      slotElapsed: +s.slotElapsed.toFixed(3), objective: s.getInvestigationJournal().objective?.id ?? null,
      archiveOpen: archive?.isOpen ?? null, archiveTimer: archive?.autoCloseTimer ?? null,
      migration: s.lastLoadMigration, alert: s.alertMessage,
    };
  });
}

const startedAt = new Date().toISOString();
const routeTrace = [];
let preparedEvidence = {};
let planEvidence = {};
let accessEvidence = {};
let saveEvidence = {};
let compatEvidence = {};
let routineEvidence = {};
let occlusionEvidence = [];
let clickEvidence = {};
let visualEvidence = {};
let failure = null;

try {
  currentGroup = '1 · estructura, marcas, plano y barrera';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => {
      const s = abbey;
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
    });
    await page.waitForTimeout(200);
    const base = await page.evaluate(() => {
      const s = abbey;
      const pb = s.getFloorState(3).data;
      const wf = pb.wayfinding;
      const routes = wf.route;
      const floorKeys = routes.map(([x, y]) => `c3_torre_calle_${x}_${y}`);
      const readables = pb.readables.map(({ id, gx, gy }) => [id, gx, gy]);
      const clueIds = ['mapa_biblioteca', 'tratado_prohibido'];
      const sources = Object.fromEntries(clueIds.map((id) => [id,
        s.mystery.getInspectables().filter((clue) => clue.id === id).map((clue) => [clue.floor, clue.gx, clue.gy, clue.room])]));
      return {
        floors: s.mapData.floors.map((floor) => [floor.id, floor.width, floor.height, floor.buildingId]),
        archive: pb.zones.find((zone) => zone.id === 'torre_archivo'),
        door: (() => {
          const d = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
          return { key: d.requiredKeyId, allowed: d.allowedMonkIds, open: d.isOpen, master: s.hasDoorKey(d),
            deduction: d.deductionAccess?.requiredAnyClueIds };
        })(),
        rows: pb.structureRows.slice(1, 9).map((row) => row.slice(11, 17)),
        mainRoute: routes, sunStations: wf.sunStations, branches: wf.branches,
        floorTextures: floorKeys.map((item) => s.textures.exists(item)),
        gildedShelves: s.getFloorState(3).data.wayfinding.sunStations.map((sun) => [sun.gx, sun.gy, sun.rays]),
        readables,
        sources,
        lights: pb.lights,
        anchorTreatise: s.mystery.getInspectables().find((clue) => clue.id === 'tratado_prohibido'),
        oldTeleports: Object.keys(s.mapData.teleports).filter((k) => /biblioteca|sala_secreta/.test(k)),
        oldDoors: s.doorLockGroups.filter((group) => ['biblioteca', 'sala_secreta'].includes(group.id))
          .map((group) => [group.id, group.legacySealed, group.isOpen]),
        oldReadables: s.getFloorState(0).data.readables?.length ?? 0,
      };
    });
    check('C3 mantiene cinco plantas de 18 × 18 y la huella del Archivo en x11–16 / y1–8 dentro de su recinto de 7 × 8',
      base.floors.length === 5 && base.floors.filter((item) => item[3] === 'torre').every((item) => item[1] === 18 && item[2] === 18) &&
      Math.floor(base.archive.maxGx) === 16 && base.archive.minGx === 11 && Math.floor(base.archive.maxGy) === 8 && base.archive.minGy === 1, base.archive);
    check('La retícula del Archivo coincide con el laberinto aprobado: 23 estantes, cinco atriles, lecho y 19 losas libres',
      JSON.stringify(base.rows) === JSON.stringify(['HHHHHH', '.....H', '.LHL.H', '.HHH.H', '..HH..', 'L.HH.L', 'B.H..H', 'HHL.HH']) &&
      base.rows.join('').split('H').length - 1 === 23 && base.rows.join('').split('L').length - 1 === 5 &&
      base.rows.join('').split('B').length - 1 === 1 && base.rows.join('').split('.').length - 1 === 19, base.rows);
    check('Los cinco atriles conservan el sur en (13,8); los cuatro corrientes tienen las posiciones nuevas y no son el tratado',
      JSON.stringify(base.readables) === JSON.stringify([
        ['atril_oeste_alto', 12.5, 3.5], ['atril_este_alto', 14.5, 3.5],
        ['atril_oeste_bajo', 11.5, 6.5], ['atril_este_bajo', 16.5, 6.5],
      ]) && base.anchorTreatise.gx === 13.5 && base.anchorTreatise.gy === 8.5 && base.anchorTreatise.floor === 3, base.readables);
    check('La calle de consulta tiene quince losas con textura propia y cuatro soles de paso (4, 8, 12 y 16 rayos)',
      base.mainRoute.length === 15 && base.floorTextures.every(Boolean) &&
      base.sunStations.map((sun) => [sun.name, sun.gx, sun.gy, sun.rays]).join('|') ===
        'umbral,11,5,4|mediodia,15,2,8|vesperas,15,7,12|sur,14,8,16' && base.sunStations.length === 4, base.sunStations);
    check('Los dos desvíos son calles laterales reversibles, sin puertas ni teleporte',
      base.branches.length === 2 && JSON.stringify(base.branches.map((branch) => [branch.id, branch.cells, branch.lecternId])) === JSON.stringify([
        ['rincon_oeste', [[12, 5], [12, 6], [12, 7]], 'atril_oeste_bajo'],
        ['bahia_este', [[16, 5]], 'atril_este_bajo'],
      ]), base.branches);
    check('Las dos luminarias del Archivo y las tres del Vestíbulo/escalera conservan id, tipo, ancla, radio y color',
      base.lights.length === 5 && base.lights.every((light) => light.kind === 'candle') &&
      base.lights.filter((light) => light.id.startsWith('luz_torre_archivo')).map((light) => [light.id, light.gx, light.gy, light.radius, light.color]).join('|') ===
        'luz_torre_archivo_oeste,12.5,3.5,118,#ffb45c|luz_torre_archivo_sur,13.5,8.5,132,#ffb45c', base.lights);
    check('Solo hay una fuente activa de mapa_biblioteca y una de tratado_prohibido, en los atriles aprobados',
      JSON.stringify(base.sources) === JSON.stringify({
        mapa_biblioteca: [[3, 3.5, 8.5, 'torre_vestibulo']],
        tratado_prohibido: [[3, 13.5, 8.5, 'torre_archivo']],
      }) && base.oldReadables === 0 && base.oldTeleports.length === 0 &&
      base.oldDoors.length === 2 && base.oldDoors.every(([, sealed, open]) => sealed && !open), base.sources);
    check('El arco sigue siendo barrera restringida: llave, dos deducciones o autorizados; la maestra no entra',
      base.door.key === 'llave_biblioteca' && base.door.open === false && base.door.master === false &&
      JSON.stringify(base.door.deduction) === JSON.stringify(['ded_acceso_saboteado', 'ded_culpable_copista']) &&
      base.door.allowed.slice(0, 2).join('|') === 'bibliotecario|prior', base.door);

    await page.evaluate(() => {
      const s = abbey;
      s.switchFloor(3, 3.5, 9.5, false);
      s.updateNearbyInteraction();
    });
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'mapa_biblioteca');
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    await page.waitForTimeout(150);
    await page.screenshot({ path: shot('01-vestibulo-plano-1366.png') });
    const planView = await page.evaluate(() => {
      const modal = document.getElementById('clue-modal');
      const host = document.getElementById('clue-modal-plan');
      const text = modal.innerText;
      return {
        title: document.getElementById('clue-modal-title')?.textContent,
        detail: document.getElementById('clue-modal-detail')?.textContent,
        text, exact: text.includes('Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur'),
        svg: Boolean(host.querySelector('svg')),
        oldCorridor: /pasillo central/i.test(host.innerHTML) || /H206/.test(host.innerHTML),
        routeDrawnInside: /V118H20|V118H206|M... 118/.test(host.innerHTML),
        hasSouthLegend: /muro meridional/.test(host.innerHTML),
        levels: ['planta baja', 'Aula de lectura', 'Observatorio', 'macizo continuo', 'muro sur'].every((word) => new RegExp(word, 'i').test(text)),
      };
    });
    check('El plano del Vestíbulo sigue siendo legible, no dibuja el interior paso a paso y retira el viejo pasillo',
      planView.title === 'Plano de uso de la Torre' && planView.svg && planView.exact && planView.levels &&
      planView.oldCorridor === false && planView.routeDrawnInside === false && planView.hasSouthLegend === true &&
      !FORBIDDEN.test(planView.text), planView);
    const beforePlanState = await page.evaluate(() => {
      const s = abbey;
      return { clues: [...s.mystery.exportState().discoveredIds].sort(),
        door: s.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
        keys: [...s.playerKeys].sort(), objective: s.getInvestigationJournal().objective?.id ?? null };
    });
    await page.locator('#btn-clue-ok').click();
    await page.waitForTimeout(150);
    const afterPlanState = await page.evaluate(() => {
      const s = abbey;
      return { clues: [...s.mystery.exportState().discoveredIds].sort(),
        door: s.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
        keys: [...s.playerKeys].sort(), objective: s.getInvestigationJournal().objective?.id ?? null };
    });
    check('Leer el plano añade solo mapa_biblioteca, no abre el arco ni entrega el tratado',
      JSON.stringify(afterPlanState.clues) === JSON.stringify(['mapa_biblioteca']) &&
      JSON.stringify(beforePlanState.keys) === JSON.stringify(afterPlanState.keys) &&
      afterPlanState.door === false && afterPlanState.objective === beforePlanState.objective &&
      afterPlanState.clues.includes('tratado_prohibido') === false, { beforePlanState, afterPlanState });
    planEvidence.modal = planView;
    await page.keyboard.press('Tab');
    await page.locator('#notebook-modal:not(.hidden)').waitFor();
    await page.locator('#notebook-entries-list button[data-entry="mapa_biblioteca"]').click();
    await page.waitForTimeout(150);
    const notebook = await page.evaluate(() => {
      const detail = document.getElementById('notebook-entry-detail');
      return { svg: Boolean(detail.querySelector('.plan-uso svg')), text: detail.innerText };
    });
    check('El cuaderno reutiliza el plano actualizado, con la indicación aprobada y sin sótano, Cámara ni M6',
      notebook.svg && notebook.text.includes(PLAN_PHRASE) && !FORBIDDEN.test(notebook.text) && !/pasillo central/i.test(notebook.text), notebook);
    await page.screenshot({ path: shot('02-plano-uso-en-cuaderno-1366.png') });
    await page.keyboard.press('Escape');
    await page.locator('#notebook-modal.hidden').waitFor({ state: 'attached' });

    // F1: cinco plantas y teletransporte a una losa libre del Archivo.
    await page.keyboard.press('F1');
    await page.waitForSelector('#debug-panel:not(.collapsed)');
    const f1 = await page.evaluate(() => ({
      floors: document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]').length,
      option: Array.from(document.querySelectorAll('#debug-room option')).find((opt) => opt.textContent === 'Archivo reservado')?.value ?? null,
      old: Array.from(document.querySelectorAll('#debug-room option')).some((opt) =>
        /Sala Secreta|alfombra carmesí|sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu.test(opt.textContent ?? '')),
      tp: Boolean(document.getElementById('btn-tp-archivo')),
    }));
    await page.locator('#btn-tp-archivo').click();
    await page.waitForFunction(() => abbey.currentFloor === 3 && Math.abs(abbey.playerGx - 15.5) < 0.2 && Math.abs(abbey.playerGy - 5.5) < 0.2);
    const f1Landing = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy,
      walkable: abbey.isTileWalkable(3, Math.floor(abbey.playerGx), Math.floor(abbey.playerGy)), zone: abbey.currentZoneId }));
    check('F1 ofrece cinco plantas y el Archivo reservado, sin la antigua reserva ni opciones prohibidas',
      f1.floors === 5 && f1.option === 'torre_archivo' && f1.tp && !f1.old && f1Landing.floor === 3 && f1Landing.walkable &&
      f1Landing.zone === 'torre_archivo' && close(f1Landing.gx, 15.5, 0.2) && close(f1Landing.gy, 5.5, 0.2), { f1, f1Landing });
    await page.keyboard.press('F1');
    check('La estructura, el plano, el cuaderno y F1 no registran errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '2 · travesía a pie: Vestíbulo, plano, laberinto y vuelta';
  {
    const { context, page, errors } = await openContext();
    await prepareSextaC3(page);
    preparedEvidence = await page.evaluate(() => ({
      slot: 'Sexta', startFloor: abbey.currentFloor, start: [abbey.playerGx, abbey.playerGy],
      keys: [...abbey.playerKeys].sort(), clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      agentsParked: true, zoom: abbey.cameras.main.zoom, labels: abbey.showLabels,
      note: 'Partida C3 nueva en Sexta, llave_biblioteca ya en inventario, cero pistas de la Torre y agentes apartados como estado preparado. El plano, la puerta, los atriles y el tratado se prueban con input real.',
    }));
    await tracePoint(page, 'vestibulo-inicio');

    await holdUntil(page, 'a', () => abbey.playerGx <= 3.55);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'mapa_biblioteca');
    await tracePoint(page, 'vestibulo-atril-del-plano', 'teclado');
    await page.screenshot({ path: shot('03-vestibulo-atril-del-plano-1366.png') });
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    await page.waitForTimeout(120);
    await page.locator('#btn-clue-ok').click();
    await page.waitForFunction(() => abbey.mystery.isDiscovered('mapa_biblioteca'));
    await page.waitForTimeout(150);

    await holdUntil(page, 'd', () => abbey.playerGx >= 9.45);
    await holdUntil(page, 'w', () => abbey.playerGy <= 5.55);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'archivo_reservado');
    await tracePoint(page, 'vestibulo-puerta-cerrada', 'teclado');
    await page.screenshot({ path: shot('04-puerta-archivo-cerrada-1366.png') });
    await page.keyboard.press('e');
    await page.waitForFunction(() => abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen);
    const keyOpen = await page.evaluate(() => ({
      open: abbey.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      keys: [...abbey.playerKeys].sort(), message: abbey.alertMessage,
      clues: [...abbey.mystery.exportState().discoveredIds].sort(),
    }));
    check('La llave de la Biblioteca abre el arco con E; no entrega pistas ni consume la llave',
      keyOpen.open && keyOpen.keys.join('|') === 'llave_biblioteca' && JSON.stringify(keyOpen.clues) === JSON.stringify(['mapa_biblioteca']), keyOpen);
    await page.screenshot({ path: shot('05-puerta-archivo-abierta-1366.png') });
    await holdUntil(page, 'd', () => abbey.currentZoneId === 'torre_archivo');
    await holdUntil(page, 'd', () => abbey.playerGx >= 11.42);
    await tracePoint(page, 'archivo-entrada', 'teclado');

    // Primer desvío: de frente al este y luego al sur, hasta el rincón de consulta.
    await holdUntil(page, 'd', () => abbey.playerGx >= 12.43);
    await holdUntil(page, 's', () => abbey.playerGy >= 6.43);
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'atril_oeste_bajo');
    await tracePoint(page, 'desvio-oeste-atril-corriente', 'teclado');
    await page.screenshot({ path: shot('06-desvio-oeste-atril-corriente-1366.png') });
    const beforeWrong = await page.evaluate(() => ({ clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      solved: abbey.mystery.isGrandMysterySolved(), objective: abbey.getInvestigationJournal().objective?.id ?? null }));
    await page.keyboard.press('e');
    await page.waitForTimeout(120);
    const wrongWest = await page.evaluate(() => ({
      message: abbey.alertMessage, modal: !document.getElementById('clue-modal').classList.contains('hidden'),
      clues: [...abbey.mystery.exportState().discoveredIds].sort(), objective: abbey.getInvestigationJournal().objective?.id ?? null,
    }));
    check('El atril corriente del rincón oeste muestra un volumen corriente, sin modal ni cambios de misión',
      /Arte de contar las horas/.test(wrongWest.message) && /tratado de c[oó]mputo/i.test(wrongWest.message) &&
      wrongWest.modal === false && JSON.stringify(wrongWest.clues) === JSON.stringify(beforeWrong.clues) &&
      wrongWest.objective === beforeWrong.objective, wrongWest);
    await page.screenshot({ path: shot('07-desvio-oeste-atril-leido-1366.png') });
    await holdUntil(page, 's', () => abbey.playerGy >= 7.45);
    const deadEndBefore = await page.evaluate(() => ({ gx: abbey.playerGx, gy: abbey.playerGy }));
    await walkFor(page, 's', 320);
    const deadEndAfter = await page.evaluate(() => ({ gx: abbey.playerGx, gy: abbey.playerGy }));
    check('El fondo del rincón oeste es un callejón sin salida: el muro detiene a Álvar y no lo atrapa',
      deadEndAfter.gy <= 7.75 && Math.hypot(deadEndAfter.gx - deadEndBefore.gx, deadEndAfter.gy - deadEndBefore.gy) < 0.3,
      { deadEndBefore, deadEndAfter });
    await page.screenshot({ path: shot('08-desvio-oeste-fondo-1366.png') });
    await holdUntil(page, 'w', () => abbey.playerGy <= 5.5);
    await holdUntil(page, 'a', () => abbey.playerGx <= 11.55);
    await tracePoint(page, 'desvio-oeste-rectificado', 'teclado');
    check('Desde el fondo del rincón se sale andando por el mismo paso y se recupera la losa de entrada',
      close(await page.evaluate(() => abbey.playerGx), 11.5, 0.22) && close(await page.evaluate(() => abbey.playerGy), 5.5, 0.22));

    // Calle principal: clic cuando la losa siguiente está visible; teclado en los tramos que tapan los armarios.
    const walkLog = [];
    for (const [gx, gy] of MAIN_ROUTE) {
      const clicked = await clickFloorTile(page, gx, gy);
      let method;
      if (clicked.ok) {
        method = 'clic';
      } else {
        method = `teclado (${clicked.reason})`;
        await keyStepTo(page, gx, gy);
        await page.waitForFunction(([gx, gy]) => !abbey.activePath.length &&
          Math.hypot(abbey.playerGx - (gx + 0.5), abbey.playerGy - (gy + 0.5)) < 0.22, [gx, gy]);
      }
      const point = await tracePoint(page, `calle-${gx}-${gy}`, method);
      walkLog.push({ cell: [gx, gy], method, clicked, at: [point.gx, point.gy], zone: point.zone });
      if (gx === 11 && gy === 2) await page.screenshot({ path: shot('09-calle-norte-1366.png') });
      if (gx === 15 && gy === 2) await page.screenshot({ path: shot('10-calle-giro-mediodia-1366.png') });
      if (gx === 15 && gy === 5) {
        // Segundo desvío: bahía ciega oriental antes de seguir bajando por la calle.
        await holdUntil(page, 'd', () => abbey.playerGx >= 16.43);
        await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'atril_este_bajo');
        await tracePoint(page, 'desvio-este-bahia', 'teclado');
        await page.screenshot({ path: shot('11-desvio-este-bahia-1366.png') });
        const beforeEast = await page.evaluate(() => [...abbey.mystery.exportState().discoveredIds].sort());
        await page.keyboard.press('e');
        await page.waitForTimeout(120);
        const wrongEast = await page.evaluate(() => ({ message: abbey.alertMessage, modal: !document.getElementById('clue-modal').classList.contains('hidden'),
          clues: [...abbey.mystery.exportState().discoveredIds].sort() }));
        check('El atril corriente de la bahía este muestra «Vidas de los Padres», no abre modal y no añade pistas',
          /Vidas de los Padres/.test(wrongEast.message) && /volumen de lectura diaria/i.test(wrongEast.message) &&
          wrongEast.modal === false && JSON.stringify(wrongEast.clues) === JSON.stringify(beforeEast), wrongEast);
        await page.screenshot({ path: shot('12-desvio-este-atril-leido-1366.png') });
        await walkFor(page, 'd', 260);
        const bayBlocked = await page.evaluate(() => abbey.playerGx);
        check('La bahía este termina en la pared del atril: no hay paso oculto ni celda que atrape',
          bayBlocked <= 16.75, { gx: bayBlocked });
        await holdUntil(page, 'a', () => abbey.playerGx <= 15.56);
        await tracePoint(page, 'desvio-este-rectificado', 'teclado');
      }
    }
    const clicks = walkLog.filter((item) => item.method === 'clic');
    check('La calle principal se recorre con teclado y clics reales: al menos cuatro losas visibles se seleccionan con ratón',
      clicks.length >= 4 && walkLog.length === 14 && walkLog.every((item) => item.zone === 'torre_archivo') &&
      walkLog.every((item, index) => index === 0 || Math.abs(item.at[0] - walkLog[index - 1].at[0]) + Math.abs(item.at[1] - walkLog[index - 1].at[1]) < 2.2), { clicks: clicks.length, walkLog });
    await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'tratado_prohibido');
    await tracePoint(page, 'archivo-atril-del-sur', walkLog.at(-1)?.method ?? '');
    await page.screenshot({ path: shot('13-archivo-atril-del-sur-1366.png') });
    const beforeTreatise = await page.evaluate(() => ({ clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      objective: abbey.getInvestigationJournal().objective?.id ?? null }));
    await page.keyboard.press('e');
    await page.locator('#clue-modal:not(.hidden)').waitFor();
    await page.waitForTimeout(150);
    const treatiseView = await page.evaluate(() => ({
      title: document.getElementById('clue-modal-title')?.textContent,
      detail: document.getElementById('clue-modal-detail')?.textContent,
      planVisible: !document.getElementById('clue-modal-plan')?.hidden,
      clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      objective: abbey.getInvestigationJournal().objective?.id ?? null,
    }));
    check('Solo el atril del sur entrega tratado_prohibido; su texto actualizado describe la calle de consulta',
      treatiseView.title === 'Tratado prohibido con sello roto' && /calle de consulta/.test(treatiseView.detail) &&
      !/pasillo central/.test(treatiseView.detail) && treatiseView.planVisible === false &&
      JSON.stringify(treatiseView.clues) === JSON.stringify([...beforeTreatise.clues, 'tratado_prohibido'].sort()), treatiseView);
    await page.screenshot({ path: shot('14-archivo-tratado-1366.png') });
    await page.locator('#btn-clue-ok').click();
    await page.waitForTimeout(150);

    // Vuelta por la misma calle, en orden inverso y con teclado real.
    await holdUntil(page, 'w', () => abbey.playerGy <= 7.55);
    await holdUntil(page, 'd', () => abbey.playerGx >= 15.47);
    await holdUntil(page, 'w', () => abbey.playerGy <= 2.55);
    await tracePoint(page, 'vuelta-giro-mediodia', 'teclado');
    await page.screenshot({ path: shot('15-vuelta-marca-vesperas-1366.png') });
    await holdUntil(page, 'a', () => abbey.playerGx <= 11.53);
    await tracePoint(page, 'vuelta-calle-norte', 'teclado');
    await holdUntil(page, 's', () => abbey.playerGy >= 5.45);
    await tracePoint(page, 'vuelta-entrada-archivo', 'teclado');
    await page.screenshot({ path: shot('16-vuelta-entrada-archivo-1366.png') });
    await holdUntil(page, 'a', () => abbey.playerGx <= 9.45);
    await tracePoint(page, 'vuelta-paso-archivo', 'teclado');
    await holdUntil(page, 's', () => abbey.playerGy >= 9.45);
    await holdUntil(page, 'a', () => abbey.playerGx <= 4.55);
    await tracePoint(page, 'vuelta-vestibulo', 'teclado');
    await page.waitForTimeout(150);
    await page.screenshot({ path: shot('17-vuelta-vestibulo-1366.png') });
    const returned = await page.evaluate(() => ({
      floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy, zone: abbey.currentZoneId,
      clues: [...abbey.mystery.exportState().discoveredIds].sort(), master: abbey.hasMasterKey(),
      keys: [...abbey.playerKeys].sort(), labels: abbey.showLabels, collisions: abbey.showCollisions, vision: abbey.showVisionDebug,
      zoneLabelsVisible: abbey.getFloorState(3).zoneLabels.some((label) => label.visible),
    }));
    check('La vuelta guiada por la calle y sus soles regresa al Vestíbulo sin otras pistas, llave maestra ni rótulos de depuración',
      returned.floor === 3 && close(returned.gx, 4.5, 0.2) && close(returned.gy, 9.5, 0.2) && returned.zone === 'torre_vestibulo' &&
      JSON.stringify(returned.clues) === JSON.stringify(['mapa_biblioteca', 'tratado_prohibido']) &&
      returned.master === false && returned.keys.join('|') === 'llave_biblioteca' &&
      !returned.labels && !returned.collisions && !returned.vision && !returned.zoneLabelsVisible, returned);
    check('La travesía completa no registra errores de página', errors.length === 0, errors);
    routeTrace.push({ label: 'resumen-recorrido', clicks: clicks.length, keyboardSteps: walkLog.length - clicks.length,
      branches: ['rincon_oeste', 'bahia_este'] });
    writeFileSync(shot('recorrido-a-pie.json'), JSON.stringify({ preparedEvidence, trace: routeTrace, walkLog, returned }, null, 2));
    await context.close();
  }

  currentGroup = '3 · Álvar tras los armarios: visibilidad, ida y vuelta, recuperación';
  {
    const { context, page, errors } = await openContext();
    await prepareSextaC3(page, 11.5, 5.5);
    const cells = [[11, 5], [11, 4], [11, 3], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2],
      [15, 3], [15, 4], [15, 5], [15, 6], [15, 7], [14, 7], [14, 8], [12, 5], [12, 6], [12, 7], [16, 5]];
    const occlusionState = async (targets = null) => page.evaluate((targets) => {
      const s = abbey, p = s.playerSprite, fs = s.getFloorState(3);
      const active = [];
      for (const [sprite, cut] of s.cutaway.active) {
        const originalKey = cut.original.key;
        if (!originalKey.startsWith('c3_torre_estante_') && !originalKey.startsWith('c3_torre_atril_')) continue;
        const sg = ((sprite.x / 32 + sprite.y / 16) * 0.5);
        const tg = ((sprite.y / 16 - sprite.x / 32) * 0.5);
        const cell = [Math.floor(sg), Math.floor(tg)];
        active.push({ key: originalKey, cell });
      }
      const anchorX = Math.round(p.x), anchorY = Math.round(p.y);
      const layerAlpha = (() => {
        const cache = new Map();
        return (layer, wx, wy) => {
          if (!layer.getBounds().contains(wx, wy)) return 0;
          const sx = layer.scaleX || 1, sy = layer.scaleY || 1;
          let px = Math.floor((wx - (layer.x - layer.displayOriginX * sx)) / sx);
          let py = Math.floor((wy - (layer.y - layer.displayOriginY * sy)) / sy);
          if (px < 0 || py < 0 || px >= layer.width || py >= layer.height) return 0;
          if (layer.flipX) px = layer.width - 1 - px;
          if (layer.flipY) py = layer.height - 1 - py;
          let data = cache.get(layer);
          if (!data) {
            const img = layer.texture.getSourceImage();
            const ctx = img.getContext?.('2d', { willReadFrequently: true });
            if (!ctx) return 1;
            data = ctx.getImageData(0, 0, layer.width, layer.height);
            cache.set(layer, data);
          }
          return data.data[(py * layer.width + px) * 4 + 3] * layer.alpha;
        };
      })();
      const layers = fs.foreground.filter((obj) => obj.visible && obj.alpha > 0.05 && obj.depth > p.depth);
      const pimg = p.texture.getSourceImage();
      const pctx = pimg.getContext('2d', { willReadFrequently: true });
      const data = pctx.getImageData(0, 0, p.width, p.height).data;
      let silhouetteTotal = 0, silhouetteHidden = 0;
      const left = p.x - p.displayOriginX * p.scaleX, top = p.y - p.displayOriginY * p.scaleY;
      for (let y = 0; y < p.height; y += 2) for (let x = 0; x < p.width; x += 2) {
        if (data[(y * p.width + x) * 4 + 3] < 32) continue;
        silhouetteTotal++;
        const wx = left + (x + 0.5) * p.scaleX, wy = top + (y + 0.5) * p.scaleY;
        if (layers.some((layer) => layerAlpha(layer, wx, wy) > 40)) silhouetteHidden++;
      }
      const ground = [[0, 4], [-8, 3], [8, 3], [-9, 6], [9, 6], [0, 8], [0, -2]];
      let groundHidden = 0;
      for (const [dx, dy] of ground) {
        if (layers.some((layer) => layerAlpha(layer, anchorX + dx, anchorY + dy) > 40)) groundHidden++;
      }
      const targetActive = targets ? targets.filter((target) =>
        active.some((item) => item.key === target.key && item.cell[0] === target.cell[0] && item.cell[1] === target.cell[1]))
        : active;
      const originalTargets = targets ? fs.foreground.filter((obj) => {
        const original = s.cutaway.originalKey(obj);
        if (!original.startsWith('c3_torre_estante_') && !original.startsWith('c3_torre_atril_')) return false;
        const sg = ((obj.x / 32 + obj.y / 16) * 0.5);
        const tg = ((obj.y / 16 - obj.x / 32) * 0.5);
        return targets.some((target) => target.key === original && target.cell[0] === Math.floor(sg) && target.cell[1] === Math.floor(tg));
      }).map((obj) => ({ key: s.cutaway.originalKey(obj), alpha: obj.alpha, textureOriginal: obj.texture.key === s.cutaway.originalKey(obj) })) : [];
      return {
        tile: [Math.floor(s.playerGx), Math.floor(s.playerGy)],
        activeCount: active.length, targetActiveCount: targetActive.length,
        silhouetteTotal, silhouetteHidden, groundHidden,
        originalTargets,
      };
    }, targets);

    const survey = [];
    for (const [x, y] of cells) {
      await page.evaluate(([x, y]) => abbey.switchFloor(3, x + 0.5, y + 0.5, false), [x, y]);
      await page.waitForTimeout(190);
      const state = await occlusionState();
      survey.push({ cell: [x, y], ...state });
    }
    // Repetimos midiendo las piezas que realmente recortan un píxel opaco de Álvar.
    const realSurvey = [];
    for (const item of survey) {
      await page.evaluate(([x, y]) => abbey.switchFloor(3, x + 0.5, y + 0.5, false), item.cell);
      await page.waitForTimeout(170);
      const targets = await page.evaluate(() => {
        const s = abbey, out = [];
        for (const [sprite, cut] of s.cutaway.active) {
          const originalKey = cut.original.key;
          if (!originalKey.startsWith('c3_torre_estante_') && !originalKey.startsWith('c3_torre_atril_')) continue;
          const x = Math.round(cut.x), y = Math.round(cut.y);
          if (x < 0 || y < 0 || x >= sprite.width || y >= sprite.height) continue;
          const originalAlpha = cut.original.getSourceImage().getContext('2d').getImageData(x, y, 1, 1).data[3];
          const cutAlpha = cut.canvas.getSourceImage().getContext('2d').getImageData(x, y, 1, 1).data[3];
          if (originalAlpha > 64 && cutAlpha < originalAlpha * 0.6) {
            const sg = ((sprite.x / 32 + sprite.y / 16) * 0.5);
            const tg = ((sprite.y / 16 - sprite.x / 32) * 0.5);
            out.push({ key: originalKey, cell: [Math.floor(sg), Math.floor(tg)] });
          }
        }
        return [...new Map(out.map((item) => [`${item.key}@${item.cell}`, item])).values()];
      });
      realSurvey.push({ cell: item.cell, targets, silhouetteTotal: item.silhouetteTotal,
        silhouetteHidden: item.silhouetteHidden, groundHidden: item.groundHidden });
    }
    const occludedTiles = realSurvey.filter((item) => item.targets.length > 0);
    const hiddenDuring = occludedTiles.filter((item) => item.silhouetteHidden > 0 || item.groundHidden > 0);
    check('Cada losa transitable del Archivo conserva visible la silueta de Álvar y el suelo a sus pies en la malla de primer plano',
      survey.every((item) => item.silhouetteTotal > 20 && item.silhouetteHidden === 0 && item.groundHidden === 0),
      survey.filter((item) => item.silhouetteHidden || item.groundHidden));
    check('La ocultación se activa donde un armario o atril cruza de verdad un píxel opaco de Álvar, no por una transparencia permanente',
      occludedTiles.length >= 8 && hiddenDuring.length === 0, { occluded: occludedTiles.length, hiddenDuring });

    const setTile = async (x, y) => {
      await page.evaluate(([x, y]) => abbey.switchFloor(3, x + 0.5, y + 0.5, false), [x, y]);
      await page.waitForTimeout(170);
    };
    let idx = 0;
    for (const item of occludedTiles) {
      const [tx, ty] = item.cell;
      await page.evaluate(() => {
        abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
      });
      // Dos losas de descanso distintas, si existen, para entrar y salir en sentidos opuestos.
      const candidates = [...cells].filter(([x, y]) => !(x === tx && y === ty))
        .sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty));
      const rests = [];
      for (const [x, y] of candidates) {
        await setTile(x, y);
        const state = await occlusionState(item.targets);
        if (state.targetActiveCount === 0 && state.silhouetteHidden === 0 && state.groundHidden === 0) {
          rests.push([x, y]);
          if (rests.length === 2) break;
        }
      }
      if (rests.length === 0) throw new Error(`Sin losa de salida para la ocultación en ${tx},${ty}`);
      const A = rests[0], B = rests[1] ?? rests[0];
      idx++;
      const stem = `oc-${String(idx).padStart(2, '0')}-${tx}-${ty}`;
      await setTile(...A);
      const beforeA = await occlusionState(item.targets);
      await page.screenshot({ path: shot(`${stem}-ida-antes.png`) });
      await setTile(tx, ty);
      const duringF = await occlusionState(item.targets);
      await page.evaluate(() => { abbey.alertMessage = ''; abbey.alertMessageTimer = 0; });
      await page.screenshot({ path: shot(`${stem}-ida-durante.png`) });
      await setTile(...B);
      const afterB = await occlusionState(item.targets);
      await page.screenshot({ path: shot(`${stem}-ida-despues.png`) });
      await setTile(tx, ty);
      const duringR = await occlusionState(item.targets);
      await page.evaluate(() => { abbey.alertMessage = ''; abbey.alertMessageTimer = 0; });
      await page.screenshot({ path: shot(`${stem}-vuelta-durante.png`) });
      await setTile(...A);
      const afterA = await occlusionState(item.targets);
      await page.screenshot({ path: shot(`${stem}-vuelta-despues.png`) });
      const forwardOk = duringF.targetActiveCount > 0 && duringF.silhouetteHidden === 0 && duringF.groundHidden === 0;
      const reverseOk = duringR.targetActiveCount > 0 && duringR.silhouetteHidden === 0 && duringR.groundHidden === 0;
      const restored = (state) => state.targetActiveCount === 0 &&
        state.originalTargets.length === item.targets.length &&
        state.originalTargets.every((target) => target.alpha === 1 && target.textureOriginal);
      const record = {
        tile: item.cell, targets: item.targets, restA: A, restB: B,
        beforeA: { active: beforeA.targetActiveCount, hidden: beforeA.silhouetteHidden, ground: beforeA.groundHidden },
        forward: { active: duringF.targetActiveCount, hidden: duringF.silhouetteHidden, ground: duringF.groundHidden },
        afterB: { active: afterB.targetActiveCount, hidden: afterB.silhouetteHidden, ground: afterB.groundHidden, restored: restored(afterB) },
        reverse: { active: duringR.targetActiveCount, hidden: duringR.silhouetteHidden, ground: duringR.groundHidden },
        afterA: { active: afterA.targetActiveCount, hidden: afterA.silhouetteHidden, ground: afterA.groundHidden, restored: restored(afterA) },
      };
      occlusionEvidence.push(record);
      if (!forwardOk || !reverseOk || beforeA.targetActiveCount !== 0 || !restored(afterA) || !restored(afterB)) {
        throw new Error('Ocultación/restauración incorrecta: ' + JSON.stringify(record));
      }
    }
    check('En cada pieza que oculta a Álvar se ve la silueta completa y el suelo inmediato al entrar y al volver a cruzar',
      occlusionEvidence.length === occludedTiles.length && occlusionEvidence.every((item) =>
        item.forward.active > 0 && item.forward.hidden === 0 && item.forward.ground === 0 &&
        item.reverse.active > 0 && item.reverse.hidden === 0 && item.reverse.ground === 0), { pairs: occlusionEvidence.length });
    check('Al salir en cualquiera de los dos sentidos la pieza recupera su textura original, su alfa 1 y deja de estar recortada',
      occlusionEvidence.every((item) => item.afterA.restored && item.afterB.restored &&
        item.afterA.active === 0 && item.afterB.active === 0), occlusionEvidence.map((item) => ({ tile: item.tile, afterA: item.afterA, afterB: item.afterB })));
    await setTile(4, 9);
    await page.waitForTimeout(160);
    const farState = await page.evaluate(() => {
      const s = abbey, fs = s.getFloorState(3);
      const archiveSprites = fs.foreground.filter((obj) => {
        const original = s.cutaway.originalKey(obj);
        return original.startsWith('c3_torre_estante_') || original.startsWith('c3_torre_atril_');
      });
      return {
        cutActive: s.cutaway.active.size,
        changed: archiveSprites.filter((obj) => obj.texture.key !== s.cutaway.originalKey(obj) || obj.alpha !== 1).length,
        total: archiveSprites.length,
      };
    });
    check('Al alejarse al Vestíbulo ningún armario ni atril del Archivo conserva recorte, alfa reducido o textura temporal',
      farState.changed === 0 && farState.cutActive === 0, farState);
    check('La prueba de ocultación no registra errores de página', errors.length === 0, errors);
    writeFileSync(shot('ocultacion.json'), JSON.stringify({ survey, realSurvey, occlusionEvidence, farState }, null, 2));
    await context.close();
  }

  currentGroup = '4 · clic a la losa visible, cámara y apoyo en los giros';
  {
    const { context, page, errors } = await openContext();
    await prepareSextaC3(page, 11.5, 5.5);
    const firstClick = await clickFloorTile(page, 11, 4);
    await page.waitForTimeout(120);
    const afterClick = await page.evaluate(() => ({ gx: abbey.playerGx, gy: abbey.playerGy, tile: [Math.floor(abbey.playerGx), Math.floor(abbey.playerGy)],
      path: abbey.activePath.length, near: abbey.nearbyInteraction?.id ?? null }));
    check('Un clic real sobre una losa visible dirige a Álvar a esa misma losa',
      firstClick.ok && firstClick.hit === null && afterClick.tile[0] === 11 && afterClick.tile[1] === 4 && afterClick.path === 0 && firstClick.x > 300, { firstClick, afterClick });
    clickEvidence.visibleFloor = { target: [11, 4], ...firstClick, afterClick };

    // Buscamos un píxel opaco de armario cuyo punto de suelo proyectado sea transitable:
    // con el mapeo antiguo, ese clic habría enviado a Álvar detrás de la estantería.
    const opaquePoint = await page.evaluate(() => {
      const s = abbey, fs = s.getFloorState(3);
      for (const sprite of fs.foreground) {
        const original = s.cutaway.originalKey(sprite);
        if (!sprite.visible || !original.startsWith('c3_torre_estante_')) continue;
        for (let dy = 12; dy < sprite.height - 4; dy += 5) for (let dx = 8; dx < sprite.width - 4; dx += 5) {
          const wx = sprite.x - sprite.displayOriginX + dx, wy = sprite.y - sprite.displayOriginY + dy;
          if (!s.spriteHasOpaquePixelAt(sprite, wx, wy)) continue;
          const gx = (wx / 32 + wy / 16) * 0.5, gy = (wy / 16 - wx / 32) * 0.5;
          const tx = Math.floor(gx), ty = Math.floor(gy);
          if (!s.isTileWalkable(3, tx, ty) || (tx === Math.floor(s.playerGx) && ty === Math.floor(s.playerGy))) continue;
          const cam = s.cameras.main, o = cam.getWorldPoint(0, 0);
          const sx = Math.round((wx - o.x) * cam.zoom), sy = Math.round((wy - o.y) * cam.zoom);
          if (sx < 300 || sx > 1270 || sy < 90 || sy > 690) continue;
          const hit = s.archiveForegroundAt(wx, wy);
          if (hit?.kind === 'shelf') return { wx, wy, sx, sy, rawTile: [tx, ty], shelfCell: [Math.floor(hit.center.gx), Math.floor(hit.center.gy)],
            key: original };
        }
      }
      return null;
    });
    if (!opaquePoint) throw new Error('No se encontró una estantería opaca para la prueba de clic');
    const beforeOpaque = await page.evaluate(() => ({ clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      modal: !document.getElementById('clue-modal').classList.contains('hidden'), gx: abbey.playerGx, gy: abbey.playerGy }));
    await page.mouse.click(opaquePoint.sx, opaquePoint.sy);
    await page.waitForTimeout(240);
    const afterOpaque = await page.evaluate(() => ({ gx: abbey.playerGx, gy: abbey.playerGy, path: abbey.activePath.length,
      pending: Boolean(abbey.pendingClickInteraction), modal: !document.getElementById('clue-modal').classList.contains('hidden'),
      clues: [...abbey.mystery.exportState().discoveredIds].sort() }));
    check('Un clic sobre un armario opaco no elige la losa tapada que había detrás ni inicia ruta o interacción oculta',
      afterOpaque.path === 0 && afterOpaque.pending === false && afterOpaque.modal === beforeOpaque.modal &&
      Math.hypot(afterOpaque.gx - beforeOpaque.gx, afterOpaque.gy - beforeOpaque.gy) < 0.02 &&
      JSON.stringify(afterOpaque.clues) === JSON.stringify(beforeOpaque.clues), { opaquePoint, beforeOpaque, afterOpaque });
    clickEvidence.opaqueShelf = { ...opaquePoint, beforeOpaque, afterOpaque };
    await page.screenshot({ path: shot('18-clic-sobre-estanteria-1366.png') });

    // Clic sobre la superficie visible de un atril corriente: la pieza se resuelve por su rostro real.
    await page.evaluate(() => { abbey.switchFloor(3, 15.5, 3.5, false); });
    await page.waitForTimeout(220);
    const lecternPoint = await page.evaluate(() => {
      const s = abbey, fs = s.getFloorState(3), prop = fs.data.readables.find((item) => item.id === 'atril_este_alto');
      const sprite = fs.foreground.find((obj) => s.cutaway.originalKey(obj).startsWith('c3_torre_atril_') &&
        Math.abs(obj.x - (prop.gx - prop.gy) * 32) < 1 && Math.abs(obj.y - (prop.gx + prop.gy) * 16) < 1);
      if (!sprite) return null;
      for (let dy = 18; dy < 75; dy += 3) for (let dx = 20; dx < 68; dx += 3) {
        const wx = sprite.x - sprite.displayOriginX + dx, wy = sprite.y - sprite.displayOriginY + dy;
        if (!s.spriteHasOpaquePixelAt(sprite, wx, wy)) continue;
        const gx = (wx / 32 + wy / 16) * 0.5, gy = (wy / 16 - wx / 32) * 0.5;
        if (Math.floor(gx) === Math.floor(prop.gx) && Math.floor(gy) === Math.floor(prop.gy)) continue;
        const hit = s.archiveForegroundAt(wx, wy);
        if (hit?.kind !== 'lectern') continue;
        const cam = s.cameras.main, o = cam.getWorldPoint(0, 0);
        return { sx: Math.round((wx - o.x) * cam.zoom), sy: Math.round((wy - o.y) * cam.zoom), wx, wy,
          rawTile: [Math.floor(gx), Math.floor(gy)], propCell: [Math.floor(prop.gx), Math.floor(prop.gy)] };
      }
      return null;
    });
    if (!lecternPoint) throw new Error('No se encontró la superficie visible del atril alto');
    const beforeLectern = await page.evaluate(() => ({ clues: [...abbey.mystery.exportState().discoveredIds].sort(),
      gx: abbey.playerGx, gy: abbey.playerGy, message: abbey.alertMessage }));
    await page.mouse.click(lecternPoint.sx, lecternPoint.sy);
    await page.waitForTimeout(160);
    const afterLectern = await page.evaluate(() => ({ message: abbey.alertMessage, gx: abbey.playerGx, gy: abbey.playerGy,
      clues: [...abbey.mystery.exportState().discoveredIds].sort(), path: abbey.activePath.length }));
    check('El clic sobre la cara visible de un atril corriente lo resuelve por su superficie real, sin desplazar a Álvar ni añadir pistas',
      /Crónica de los abades/.test(afterLectern.message) && /cartulario corriente/i.test(afterLectern.message) &&
      Math.hypot(afterLectern.gx - beforeLectern.gx, afterLectern.gy - beforeLectern.gy) < 0.03 &&
      afterLectern.path === 0 && JSON.stringify(afterLectern.clues) === JSON.stringify(beforeLectern.clues), { lecternPoint, beforeLectern, afterLectern });
    clickEvidence.lecternFace = { ...lecternPoint, afterLectern };

    // Seguimiento y apoyo cuadro a cuadro por los giros estrechos, ida y vuelta.
    await page.evaluate(() => {
      const s = abbey;
      s.alertMessage = ''; s.alertMessageTimer = 0;
      s.switchFloor(3, 11.5, 2.5, false);
      window.__a64support = [];
      window.__a64supportHandler = () => window.__a64support.push({
        t: performance.now(), gx: s.playerGx, gy: s.playerGy,
        x: s.playerSprite.x, y: s.playerSprite.y, cx: s.cameras.main.midPoint.x, cy: s.cameras.main.midPoint.y,
        walkable: s.isTileWalkable(3, Math.floor(s.playerGx), Math.floor(s.playerGy)),
      });
      s.events.on('postupdate', window.__a64supportHandler);
    });
    await page.waitForTimeout(80);
    await holdUntil(page, 'd', () => abbey.playerGx >= 15.46);
    await holdUntil(page, 's', () => abbey.playerGy >= 7.46);
    await holdUntil(page, 'a', () => abbey.playerGx <= 14.54);
    await holdUntil(page, 's', () => abbey.playerGy >= 8.45);
    await holdUntil(page, 'w', () => abbey.playerGy <= 7.54);
    await holdUntil(page, 'd', () => abbey.playerGx >= 15.46);
    await holdUntil(page, 'w', () => abbey.playerGy <= 2.54);
    await holdUntil(page, 'a', () => abbey.playerGx <= 11.54);
    await page.waitForTimeout(100);
    const support = await page.evaluate(() => {
      abbey.events.off('postupdate', window.__a64supportHandler);
      const samples = window.__a64support;
      let maxStep = 0, supportErr = 0, cameraErr = 0, nonWalkable = 0;
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (!s.walkable) nonWalkable++;
        supportErr = Math.max(supportErr, Math.abs(s.x - Math.round((s.gx - s.gy) * 32)), Math.abs(s.y - Math.round((s.gx + s.gy) * 16)));
        cameraErr = Math.max(cameraErr, Math.abs(s.cx - s.x), Math.abs(s.cy - (s.y - 12)));
        if (i) maxStep = Math.max(maxStep, Math.hypot(s.gx - samples[i - 1].gx, s.gy - samples[i - 1].gy));
      }
      return { count: samples.length, maxStep: +maxStep.toFixed(4), supportErr, cameraErr, nonWalkable,
        end: { gx: abbey.playerGx, gy: abbey.playerGy }, zoom: abbey.cameras.main.zoom,
        sample: samples.filter((_, i) => i % Math.max(1, Math.floor(samples.length / 8)) === 0).slice(0, 8) };
    });
    check('La cámara sigue a Álvar por el eje de la calle y el sprite conserva su apoyo en cada cuadro, sin saltos al girar',
      support.count > 100 && support.maxStep <= 0.24 && support.supportErr <= 0.01 && support.cameraErr <= 1.2 &&
      support.nonWalkable === 0 && close(support.end.gx, 11.5, 0.2) && close(support.end.gy, 2.5, 0.2), support);
    clickEvidence.support = support;
    await page.screenshot({ path: shot('19-apoyo-camara-1366.png') });
    check('El control de clics, seguimiento y apoyo no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '5 · variantes de acceso, atriles y alcance';
  {
    const { context, page, errors } = await openContext();
    accessEvidence = await page.evaluate(() => {
      const s = abbey;
      s.audio.setMuted(true);
      s.autoAdvance = false;
      const door = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      const reset = () => {
        s.startNewGame();
        s.sys.pause();
        s.autoAdvance = false;
        s.setLiturgicalSlot(2, false, true, true, 0);
        s.setDoorGroupOpen(door, false, false); door.autoCloseTimer = 0;
        s.playerKeys.clear();
        s.switchFloor(3, 4.5, 9.5, false);
      };
      const attemptAtDoor = () => {
        s.switchFloor(3, 9.5, 5.5, false);
        s.updateNearbyInteraction();
        const near = s.nearbyInteraction?.id ?? null;
        s.triggerNearbyInteraction();
        return { near, open: door.isOpen, message: s.alertMessage };
      };
      reset();
      s.playerKeys.add('llave_biblioteca');
      const key = attemptAtDoor();
      reset();
      s.toggleMasterKey();
      const master = attemptAtDoor();
      s.toggleMasterKey();
      const deductions = {};
      for (const id of ['ded_acceso_saboteado', 'ded_culpable_copista']) {
        reset();
        s.mystery.discoverClue(id);
        s.updateDoorLocks(0);
        deductions[id] = { open: door.isOpen, access: s.hasDeductionAccess(door) };
      }
      const allowed = {};
      for (const id of ['bibliotecario', 'prior', 'monje_prueba_a62']) {
        reset();
        const monk = s.communityMonks().find((item) => item.def.id === id);
        Object.assign(monk, { floor: 3, gx: 9.5, gy: 5.5, path: [], currentRoutine: null,
          state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false });
        s.updateDoorLocks(0);
        const opened = door.isOpen;
        const timer = door.autoCloseTimer;
        Object.assign(monk, { floor: 4, gx: 2.5, gy: 2.5, path: [] });
        s.updateDoorLocks(0);
        s.updateDoorLocks(13);
        allowed[id] = { opened, timer, closedAfter: !door.isOpen };
      }
      reset();
      const reach = {};
      for (const prop of s.getFloorState(3).data.readables) {
        let found = null;
        for (let y = 1; y <= 8 && !found; y++) for (let x = 11; x <= 16; x++) {
          if (s.getFloorState(3).data.structureRows[y][x] !== '.') continue;
          s.currentFloor = 3;
          if (s.canReach({ floor: 3, gx: prop.gx, gy: prop.gy }, 1.9, 'furniture', { gx: x + .5, gy: y + .5 })) {
            found = { x, y }; break;
          }
        }
        if (!found) { reach[prop.id] = null; continue; }
        s.currentFloor = 3;
        s.playerGx = found.x + .5; s.playerGy = found.y + .5; s.currentZoneId = 'torre_archivo';
        s.playerKeys.clear();
        const before = s.mystery.getDiscoveredCount();
        s.readProp(prop.id);
        reach[prop.id] = { from: [found.x, found.y], gained: s.mystery.getDiscoveredCount() - before,
          message: s.alertMessage };
      }
      s.currentFloor = 3;
      const treatise = s.mystery.getInspectables().find((clue) => clue.id === 'tratado_prohibido');
      const treatiseReachable = s.canReach(treatise, 1.9, treatise.surface ?? 'furniture', { gx: 14.5, gy: 8.5 });
      s.sys.resume();
      return {
        key, master, deductions, allowed, reach, treatiseReachable, allowedList: door.allowedMonkIds,
        clueCount: s.mystery.getInspectables().length,
      };
    });
    check('La llave de la Biblioteca sigue abriendo el arco por la interacción real de la puerta',
      accessEvidence.key.near === 'archivo_reservado' && accessEvidence.key.open === true && /Has abierto/.test(accessEvidence.key.message), accessEvidence.key);
    check('La llave maestra sigue fuera de esta barrera y el intento explica las vías ordinarias',
      accessEvidence.master.near === 'archivo_reservado' && accessEvidence.master.open === false &&
      !accessEvidence.allowedList.includes('llave_maestra') && /plano no abre|llave de la Biblioteca|deducción|Sancho/i.test(accessEvidence.master.message), accessEvidence.master);
    check('Las dos deducciones existentes abren el Archivo por separado: ded_acceso_saboteado y ded_culpable_copista',
      Object.values(accessEvidence.deductions).every((item) => item.open && item.access), accessEvidence.deductions);
    check('El paso junto a Bibliotecario, Prior y monje técnico abre el arco y vuelve a cerrarlo al retirarse el autorizado',
      Object.values(accessEvidence.allowed).every((item) => item.opened && item.timer >= 9 && item.closedAfter) &&
      JSON.stringify(accessEvidence.allowedList) === JSON.stringify(['bibliotecario', 'prior', 'monje_prueba_a62']), accessEvidence.allowed);
    check('Los cuatro atriles corrientes son alcanzables desde losas libres, leen volúmenes corrientes y no dan pistas',
      accessEvidence.reach.atril_oeste_alto && accessEvidence.reach.atril_este_alto &&
      accessEvidence.reach.atril_oeste_bajo && accessEvidence.reach.atril_este_bajo &&
      Object.values(accessEvidence.reach).every((item) => item && item.gained === 0 &&
        /Salmos glosados|Crónica de los abades|Arte de contar las horas|Vidas de los Padres/.test(item.message) &&
        /entero|cosidos|complet|intacto|ninguna hoja/.test(item.message)), accessEvidence.reach);
    check('El atril del sur es alcanzable desde (14,8), que es la última losa de la calle principal',
      accessEvidence.treatiseReachable === true && accessEvidence.clueCount === 14, { treatiseReachable: accessEvidence.treatiseReachable, clues: accessEvidence.clueCount });
    check('Las variantes de acceso y los atriles no registran errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '6 · guardado, recarga y partidas C3 v2 anteriores';
  {
    const { context, page, errors } = await openContext();
    await page.evaluate(() => { abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false); });
    const saved = await page.evaluate(() => {
      const s = abbey;
      s.audio.setMuted(true);
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.mystery.discoverClue('folio_iglesia');
      s.mystery.discoverClue('mapa_biblioteca');
      s.playerKeys = new Set(['llave_scriptorium', 'llave_biblioteca']);
      s.globalSuspicion = 25; s.playerRest = 73; s.lanternOn = true; s.lanternBlend = 1; s.slotElapsed = 321.25;
      s.switchFloor(3, 4.5, 9.5, false);
      if (!s.saveToSlot('slot1', false)) throw new Error('No se guardó el Vestíbulo');
      const snapshot = () => ({
        floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy, zone: s.currentZoneId,
        clues: [...s.mystery.exportState().discoveredIds].sort(), keys: [...s.playerKeys].sort(),
        suspicion: s.globalSuspicion, rest: s.playerRest, lantern: s.lanternOn, slotIndex: s.slotIndex,
        slotElapsed: s.slotElapsed, objective: s.getInvestigationJournal().objective?.id ?? null,
        archiveOpen: s.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
      });
      const vestibule = snapshot();
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      s.mystery.discoverClue('tratado_prohibido');
      s.setDoorGroupOpen(archive, true, false); archive.autoCloseTimer = null;
      s.switchFloor(3, 14.5, 8.5, false);
      if (!s.saveToSlot('slot2', false)) throw new Error('No se guardó el Archivo');
      const archiveState = snapshot();
      const slot2 = JSON.parse(localStorage.getItem('misterio_abadia_c3_v1_slot2'));
      return { vestibule, archiveState, revision: slot2.revision, version: slot2.version, layout: slot2.layout,
        autoAndManual: ['auto', 'slot1', 'slot2', 'slot3'].map((id) => localStorage.getItem('misterio_abadia_c3_v1_' + id) !== null) };
    });
    await page.evaluate(() => {
      const now = Date.now();
      for (const [slot, offset] of [['slot1', 1000], ['slot2', 2000]]) {
        const keyName = 'misterio_abadia_c3_v1_' + slot;
        const data = JSON.parse(localStorage.getItem(keyName));
        data.savedAt = now + offset;
        localStorage.setItem(keyName, JSON.stringify(data));
      }
    });
    await continueAfterReload(page);
    await page.evaluate(() => abbey.sys.pause());
    const loadedArchive = await snapFromPage(page);
    saveEvidence.archive = { saved: saved.archiveState, loaded: loadedArchive };
    check('La partida nueva conserva versión 2, layout c3-v1, las cuatro ranuras y añade solo la revisión no destructiva a64-v1',
      saved.version === 2 && saved.layout === 'c3-v1' && saved.revision === 'a64-v1' &&
      JSON.stringify(saved.autoAndManual) === JSON.stringify([true, true, true, false]), saved);
    check('Guardar y recargar la página en el Archivo recupera planta, posición, zona, pistas, llaves, reloj, vigor y puerta',
      loadedArchive.floor === 3 && close(loadedArchive.gx, 14.5, 0.1) && close(loadedArchive.gy, 8.5, 0.1) &&
      loadedArchive.zone === 'torre_archivo' && JSON.stringify(loadedArchive.clues) === JSON.stringify(saved.archiveState.clues) &&
      JSON.stringify(loadedArchive.keys) === JSON.stringify(saved.archiveState.keys) &&
      loadedArchive.suspicion === saved.archiveState.suspicion && loadedArchive.rest === saved.archiveState.rest &&
      loadedArchive.lantern === saved.archiveState.lantern && loadedArchive.slotIndex === saved.archiveState.slotIndex &&
      close(loadedArchive.slotElapsed, saved.archiveState.slotElapsed, 0.8) &&
      loadedArchive.objective === saved.archiveState.objective && loadedArchive.archiveOpen === true &&
      loadedArchive.migration?.relocatedPlayer === null, saveEvidence.archive);
    await page.screenshot({ path: shot('20-recarga-archivo-1366.png') });
    await page.evaluate(() => {
      const now = Date.now();
      const keyName = 'misterio_abadia_c3_v1_slot1';
      const data = JSON.parse(localStorage.getItem(keyName));
      data.savedAt = now + 5000;
      localStorage.setItem(keyName, JSON.stringify(data));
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
    await page.screenshot({ path: shot('21-recarga-vestibulo-1366.png') });
    check('Las dos recargas reales no registran errores de página', errors.length === 0, errors);
    await context.close();
  }
  {
    const { context, page, errors } = await openContext();
    saveEvidence.legacy = {};
    const oldSave = await page.evaluate(() => {
      const s = abbey;
      s.audio.setMuted(true);
      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(2, false, true, true, 0);
      for (const id of ['folio_iglesia', 'mapa_biblioteca', 'tratado_prohibido', 'cerradura_scriptorium', 'nota_claustro',
        'registro_prestamos', 'pigmento_atril', 'lacre_botica', 'borrador_iluminador']) s.mystery.discoverClue(id);
      s.playerKeys = new Set(['llave_scriptorium', 'llave_biblioteca', 'llave_botica']);
      s.globalSuspicion = 45; s.playerRest = 58; s.lanternOn = true; s.lanternBlend = 1; s.slotElapsed = 200;
      const snapshot = s.exportSaveData('slot3');
      delete snapshot.revision;
      Object.assign(snapshot.player, { floor: 3, gx: 13.5, gy: 6.5, dir: 5, lanternOn: true, rest: 58,
        keys: ['llave_scriptorium', 'llave_biblioteca', 'llave_botica'] });
      Object.assign(snapshot.world, { slotIndex: 2, slotElapsed: 200, autoAdvance: true, globalSuspicion: 45, debugLibraryUnlocked: false });
      Object.assign(snapshot.meta, { hourName: 'Sexta', floorName: 'Torre · Planta baja', zoneLabel: 'Archivo reservado' });
      snapshot.simulation.zoneId = 'torre_archivo';
      if (!snapshot.simulation.routeTestMonk) throw new Error('La instantánea no contiene monje técnico');
      Object.assign(snapshot.simulation.routeTestMonk, { floor: 4, gx: 7.5, gy: 12.5, waypointIndex: 8,
        path: [], state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false });
      const bib = snapshot.simulation.monks.find((monk) => monk.id === 'bibliotecario');
      Object.assign(bib, { floor: 3, gx: 14.5, gy: 5.5, waypointIndex: 0, waitTimer: 1.2,
        path: [], state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false });
      snapshot.savedAt = Date.now() + 6000;
      const raw = JSON.stringify(snapshot);
      localStorage.setItem('misterio_abadia_c3_v1_slot3', raw);
      return { raw, version: snapshot.version, layout: snapshot.layout, noRevision: snapshot.revision === undefined,
        doors: snapshot.simulation.doors.length, clues: [...snapshot.mystery.discoveredIds].sort(),
        keys: [...snapshot.player.keys].sort(), rest: snapshot.player.rest, lantern: snapshot.player.lanternOn,
        suspicion: snapshot.world.globalSuspicion, slotIndex: snapshot.world.slotIndex, slotElapsed: snapshot.world.slotElapsed,
        objective: s.getInvestigationJournal().objective?.id ?? null,
        archiveOpen: snapshot.simulation.doors.find((door) => door.id === 'archivo_reservado')?.open ?? null };
    });
    await continueAfterReload(page);
    const loaded = await page.evaluate((oldRaw) => {
      const s = abbey;
      s.sys.pause();
      const bib = s.monks.find((monk) => monk.def.id === 'bibliotecario');
      const pilot = s.pilotMonk;
      const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      return {
        ok: true, migration: s.lastLoadMigration, floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy,
        zone: s.currentZoneId, clues: [...s.mystery.exportState().discoveredIds].sort(),
        keys: [...s.playerKeys].sort(), rest: s.playerRest, lantern: s.lanternOn, suspicion: s.globalSuspicion,
        slotIndex: s.slotIndex, slotElapsed: +s.slotElapsed.toFixed(3), objective: s.getInvestigationJournal().objective?.id ?? null,
        bib: { floor: bib.floor, gx: bib.gx, gy: bib.gy, state: bib.state, walkable: s.isTileWalkableForMonk(bib.floor, Math.floor(bib.gx), Math.floor(bib.gy), bib) },
        pilot: { floor: pilot.floor, gx: pilot.gx, gy: pilot.gy, waypointIndex: pilot.waypointIndex },
        archiveOpen: archive.isOpen, rawAfter: localStorage.getItem('misterio_abadia_c3_v1_slot3'),
        rawSame: localStorage.getItem('misterio_abadia_c3_v1_slot3') === oldRaw, alert: s.alertMessage,
      };
    }, oldSave.raw);
    saveEvidence.legacy = { old: oldSave, loaded };
    check('Una partida C3 v2 anterior, sin revisión a64-v1 y con 55 puertas, se lee sin cambiar versión ni layout',
      oldSave.version === 2 && oldSave.layout === 'c3-v1' && oldSave.noRevision && oldSave.doors === 55, oldSave);
    check('Si el personaje antiguo quedó dentro de un armario nuevo, pasa a la losa transitable más próxima sin perder pruebas, llaves, misión, vigor, luz, sospecha ni reloj',
      loaded.migration?.relocatedPlayer?.from.gx === 13.5 && loaded.migration?.relocatedPlayer?.from.gy === 6.5 &&
      loaded.migration.relocatedPlayer.to.gx === 12.5 && loaded.migration.relocatedPlayer.to.gy === 6.5 &&
      loaded.floor === 3 && loaded.zone === 'torre_archivo' && JSON.stringify(loaded.clues) === JSON.stringify(oldSave.clues) &&
      JSON.stringify(loaded.keys) === JSON.stringify(oldSave.keys) && loaded.rest === oldSave.rest &&
      loaded.lantern === oldSave.lantern && loaded.suspicion === oldSave.suspicion &&
      loaded.slotIndex === oldSave.slotIndex && close(loaded.slotElapsed, oldSave.slotElapsed, 0.9) &&
      loaded.objective === oldSave.objective && loaded.archiveOpen === oldSave.archiveOpen, {
        migration: loaded.migration, floor: loaded.floor, gx: loaded.gx, gy: loaded.gy, zone: loaded.zone,
        clues: loaded.clues, keys: loaded.keys, rest: loaded.rest, lantern: loaded.lantern,
        suspicion: loaded.suspicion, slotIndex: loaded.slotIndex, slotElapsed: loaded.slotElapsed,
        objective: loaded.objective, archiveOpen: loaded.archiveOpen, rawSame: loaded.rawSame, alert: loaded.alert,
      });
    check('El Bibliotecario antiguo atrapado en el bloque central también se recoloca en una losa válida y conserva su estado',
      loaded.migration?.relocatedMonks.includes('bibliotecario') && loaded.bib.floor === 3 && loaded.bib.walkable &&
      close(loaded.bib.gx, 15.5, 0.3) && close(loaded.bib.gy, 5.5, 0.3) && loaded.bib.state === 'RUTINA', loaded.bib);
    check('El índice antiguo 8 del monje técnico se reasigna a su parada equivalente 23 tras el desvío del Archivo, sin pérdida de ruta',
      loaded.pilot.floor === 4 && close(loaded.pilot.gx, 7.5, 0.4) && close(loaded.pilot.gy, 12.5, 0.4) &&
      loaded.pilot.waypointIndex === 23, loaded.pilot);
    check('La migración no reescribe la ranura antigua al leerla y avisa de la recolocación',
      loaded.rawSame && /losa transitable más próxima/.test(loaded.alert), { rawSame: loaded.rawSame, alert: loaded.alert });
    await page.screenshot({ path: shot('22-migracion-c3v2-archivo-1366.png') });
    const legacyAnnex = await page.evaluate((oldRaw) => {
      const s = abbey;
      const old = JSON.parse(oldRaw);
      old.savedAt = Date.now() + 9000;
      old.player.floor = 0; old.player.gx = 83.5; old.player.gy = 58.5;
      old.simulation.zoneId = 'biblioteca_prohibida';
      old.meta.zoneLabel = 'Sala Secreta'; old.meta.floorName = 'Abadía · Baja';
      old.simulation.doors = old.simulation.doors.filter((door) => door.id !== 'archivo_reservado');
      delete old.simulation.routeTestMonk;
      const bib = old.simulation.monks.find((monk) => monk.id === 'bibliotecario');
      Object.assign(bib, { floor: 0, gx: 83.5, gy: 58.5, path: [], waypointIndex: 2, waitTimer: 1.2,
        state: 'RUTINA', alertMeter: 0, isSleeping: false, headingToBed: false });
      localStorage.setItem('misterio_abadia_c3_v1_slot3', JSON.stringify(old));
      const ok = s.loadFromSlot('slot3');
      const bibNow = s.monks.find((monk) => monk.def.id === 'bibliotecario');
      return { ok, migration: s.lastLoadMigration, floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy,
        zone: s.currentZoneId, clues: [...s.mystery.exportState().discoveredIds].sort(),
        archiveOpen: s.doorLockGroups.find((group) => group.id === 'archivo_reservado').isOpen,
        bib: { floor: bibNow.floor, gx: bibNow.gx, gy: bibNow.gy, waypointIndex: bibNow.waypointIndex },
        legacyOpen: s.doorLockGroups.filter((group) => group.legacySealed).map((group) => group.isOpen) };
    }, oldSave.raw);
    compatEvidence.legacyAnnex = legacyAnnex;
    check('La migración heredada del anexo sigue viva: recoloca en el Vestíbulo, cierra el anexo y añade la puerta del Archivo cerrada',
      legacyAnnex.ok && legacyAnnex.migration?.legacyAnnex === true && legacyAnnex.floor === 3 &&
      close(legacyAnnex.gx, 4.5, 0.1) && close(legacyAnnex.gy, 9.5, 0.1) && legacyAnnex.zone === 'torre_vestibulo' &&
      legacyAnnex.clues.filter((id) => id === 'mapa_biblioteca').length === 1 &&
      legacyAnnex.archiveOpen === false && legacyAnnex.legacyOpen.every((open) => !open) &&
      legacyAnnex.bib.floor === 0 && close(legacyAnnex.bib.gx, 72.5, 0.1) && close(legacyAnnex.bib.gy, 29.5, 0.1), legacyAnnex);
    check('La compatibilidad de partidas anteriores no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = '7 · rutinas con el mobiliario nuevo: Bibliotecario y monje técnico';
  {
    const { context, page, errors } = await openContext();
    routineEvidence = await page.evaluate(() => {
      const s = abbey;
      s.audio.setMuted(true);
      const dt = 0.05;
      const slotList = [2, 3, 4, 5].map((index) => ({ index, id: s.getLightingSlots()[index].id }));
      const bibRuns = [];
      for (const { index, id } of slotList) {
        s.startNewGame();
        s.sys.pause();
        s.autoAdvance = false;
        s.setLiturgicalSlot(index, false, true, true, 0);
        const monk = s.monks.find((item) => item.def.id === 'bibliotecario');
        const routine = monk.currentRoutine;
        const need = routine.waypoints.length;
        const archive = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
        const visited = new Set();
        let opened = false, done = false, seconds = null, floorChanges = 0, lastFloor = monk.floor;
        let archiveFloorSeen = false;
        const maxTicks = Math.ceil((s.getCurrentSlotDurationSeconds() * 2) / dt);
        for (let tick = 0; tick < maxTicks; tick++) {
          s.slotElapsed = Math.min(tick * dt, s.getCurrentSlotDurationSeconds() - 0.001);
          s.updateDoorLocks(dt);
          s.updateMonks(dt, dt * 1000, tick * 50);
          if (monk.waitTimer > 0.1) visited.add(monk.waypointIndex);
          if (monk.floor === 3 && monk.gx >= 11 && monk.gx < 17 && monk.gy >= 1 && monk.gy < 9) archiveFloorSeen = true;
          if (archive.isOpen) opened = true;
          if (monk.floor !== lastFloor) { floorChanges++; lastFloor = monk.floor; }
          if (visited.size === need && monk.waypointIndex === 0 && monk.waitTimer > 0.2) {
            done = true; seconds = +(tick * dt).toFixed(1); break;
          }
        }
        bibRuns.push({ slot: id, need, visited: [...visited].sort((a, b) => a - b), opened, archiveFloorSeen,
          floorChanges, done, seconds, final: [monk.floor, +monk.gx.toFixed(2), +monk.gy.toFixed(2)] });
      }

      s.startNewGame();
      s.sys.pause();
      s.autoAdvance = false;
      s.setLiturgicalSlot(0, false, true, true, 0);
      for (const monk of s.monks) { monk.currentRoutine = null; monk.path = []; }
      const pilot = s.pilotMonk;
      const need = pilot.currentRoutine.waypoints.length;
      const archiveDoor = s.doorLockGroups.find((group) => group.id === 'archivo_reservado');
      const visited = new Set();
      const floors = [];
      let lastFloor = pilot.floor, done = false, seconds = null, archiveOpened = false;
      const maxTicks = 30000;
      for (let tick = 0; tick < maxTicks; tick++) {
        s.slotElapsed = Math.min(tick * dt, 178);
        s.updateDoorLocks(dt);
        s.updateMonks(dt, dt * 1000, tick * 50);
        if (pilot.waitTimer > 0.1) visited.add(pilot.waypointIndex);
        if (pilot.floor !== lastFloor) {
          floors.push({ floor: pilot.floor, gx: +pilot.gx.toFixed(1), gy: +pilot.gy.toFixed(1), waypoint: pilot.waypointIndex });
          lastFloor = pilot.floor;
        }
        if (archiveDoor.isOpen) archiveOpened = true;
        if (visited.size === need && pilot.waypointIndex === 0 && pilot.waitTimer > 0.2) {
          done = true; seconds = +(tick * dt).toFixed(1); break;
        }
      }
      const monks = s.monks.map((monk) => ({
        id: monk.def.id, slots: Object.keys(monk.def.schedule).length,
        waypoints: Object.values(monk.def.schedule).reduce((total, routine) => total + routine.waypoints.length, 0),
      }));
      return {
        bibliotecario: bibRuns, monks: monks.length, slots: monks.reduce((n, monk) => n + monk.slots, 0),
        waypoints: monks.reduce((n, monk) => n + monk.waypoints, 0),
        technical: { need, visited: [...visited].sort((a, b) => a - b), floors, done, seconds,
          archiveOpened, archiveStopsVisited: [...visited].filter((index) => index >= 5 && index <= 19).length,
          final: { floor: pilot.floor, gx: +pilot.gx.toFixed(2), gy: +pilot.gy.toFixed(2), waypoint: pilot.waypointIndex } },
      };
    });
    check('El Bibliotecario completa sus cuatro jornadas C3 con las nuevas paradas, atraviesa el Archivo y no queda atascado',
      routineEvidence.bibliotecario.length === 4 && routineEvidence.bibliotecario.every((run) =>
        run.done && run.visited.length === run.need && run.archiveFloorSeen && run.opened &&
        run.visited.join('|') === Array.from({ length: run.need }, (_, i) => i).join('|')), routineEvidence.bibliotecario);
    check('Se conservan 14 monjes, 84 franjas y 165 puntos de rutina; las paradas del Archivo no son huérfanas',
      routineEvidence.monks === 14 && routineEvidence.slots === 84 && routineEvidence.waypoints === 165,
      { monks: routineEvidence.monks, slots: routineEvidence.slots, waypoints: routineEvidence.waypoints });
    check('El monje técnico completa su ciclo de 35 paradas, abre el Archivo, recorre sus 15 paradas nuevas y vuelve a Scriptorium',
      routineEvidence.technical.done && routineEvidence.technical.need === 35 &&
      routineEvidence.technical.visited.length === 35 && routineEvidence.technical.archiveStopsVisited === 15 &&
      routineEvidence.technical.archiveOpened && routineEvidence.technical.final.floor === 0 &&
      routineEvidence.technical.floors.some((item) => item.waypoint === 4 && item.floor === 3) &&
      routineEvidence.technical.floors.filter((item) => item.floor === 4).length >= 1, routineEvidence.technical);
    check('La simulación de rutinas con el mobiliario nuevo no registra errores de página', errors.length === 0, errors);
    writeFileSync(shot('rutinas.json'), JSON.stringify(routineEvidence, null, 2));
    await context.close();
  }

  currentGroup = '8 · estándar visual: 2×, 3×, 4×, 1366/1920/2560 y luz de las seis franjas';
  {
    const { context, page, errors } = await openContext();
    await prepareSextaC3(page, 14.5, 8.5);
    const gotoView = async (gx, gy, zoom) => {
      await page.evaluate(([gx, gy, zoom]) => {
        const s = abbey;
        s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
        s.switchFloor(3, gx, gy, false);
        let guard = 0;
        while (s.cameras.main.zoom !== zoom && guard++ < 6) {
          s.changeZoom(zoom > s.cameras.main.zoom ? 1 : -1);
        }
        s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0;
      }, [gx, gy, zoom]);
      await page.waitForFunction(([gx, gy, zoom]) => abbey.cameras.main.zoom === zoom &&
        Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 1.5 &&
        Math.abs(abbey.cameras.main.midPoint.y - (abbey.playerSprite.y - 12)) <= 1.5, [gx, gy, zoom]);
      await page.waitForTimeout(240);
    };
    const stations = [
      { name: 'umbral', x: 11.5, y: 5.5 }, { name: 'mediodia', x: 15.5, y: 2.5 },
      { name: 'vesperas', x: 15.5, y: 7.5 }, { name: 'sur', x: 14.5, y: 8.5 },
    ];
    const marks = [];
    for (const station of stations) {
      for (const zoom of [2, 3, 4]) {
        await gotoView(station.x, station.y, zoom);
        const file = `marca-${station.name}-${zoom}x-1366.png`;
        await page.screenshot({ path: shot(file) });
        marks.push({ station: station.name, cell: [Math.floor(station.x), Math.floor(station.y)], zoom,
          file, z: await page.evaluate(() => abbey.cameras.main.zoom) });
      }
    }
    const checksZoom = marks.every((item) => item.z === item.zoom);
    check('Las cuatro marcas se capturan en 1366 × 768 a 2×, 3× y 4× con rótulos, colisiones y visión desactivados',
      checksZoom && marks.length === 12 && await page.evaluate(() => !abbey.showLabels && !abbey.showCollisions && !abbey.showVisionDebug &&
        abbey.getFloorState(3).zoneLabels.every((label) => !label.visible)), marks);

    // Contraste de las texturas: la calle cálida no depende de un destello ni de un rótulo.
    const textureStats = await page.evaluate(() => {
      const mean = (key) => {
        if (!abbey.textures.exists(key)) return null;
        const image = abbey.textures.get(key).getSourceImage();
        const context2d = image.getContext('2d', { willReadFrequently: true });
        const data = context2d.getImageData(0, 0, 64, Math.min(32, image.height)).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 240) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
        return n ? [r / n, g / n, b / n].map((value) => +value.toFixed(1)) : null;
      };
      const warm = [];
      for (const [x, y] of abbey.getFloorState(3).data.wayfinding.route) warm.push(mean(`c3_torre_calle_${x}_${y}`));
      const base = mean('c3_S02');
      return { warm, base };
    });
    const avgWarm = textureStats.warm.filter(Boolean);
    const warmRed = avgWarm.reduce((n, value) => n + value[0], 0) / avgWarm.length;
    check('El pavimento de la calle tiene textura propia y más temperatura cálida que la losa gris base, sin luminarias añadidas',
      avgWarm.length === 15 && textureStats.base && warmRed > textureStats.base[0] + 20 && (warmRed - avgWarm[0][2]) > 25,
      { base: textureStats.base, warmFirst: avgWarm[0], warmRed: +warmRed.toFixed(1) });

    // Seis franjas a la misma escala y estación sur, sin alterar el reloj ni las luces.
    await gotoView(14.5, 8.5, 3);
    const slotShots = [];
    for (let index = 0; index < 6; index++) {
      await page.evaluate((index) => {
        abbey.setLiturgicalSlot(index, false, true, true, 0);
        abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
      }, index);
      await page.waitForTimeout(430);
      const slotId = await page.evaluate(() => abbey.getLightingSlots()[abbey.slotIndex].id);
      const file = `luz-${String(index + 1).padStart(2, '0')}-${slotId}-1366.png`;
      await page.screenshot({ path: shot(file) });
      slotShots.push({ index, id: slotId, file, zoom: await page.evaluate(() => abbey.cameras.main.zoom) });
    }
    check('Las seis franjas se capturan con la misma estación sur y zoom 3×, sin cambiar luces, radio ni horario',
      slotShots.length === 6 && slotShots.every((item) => item.zoom === 3) &&
      slotShots.map((item) => item.id).join('|') === 'laudes|tercia|sexta|visperas|completas|maitines', slotShots);
    visualEvidence = { marks1366: marks, slotShots };
    check('La revisión visual a 1366 × 768 no registra errores de página', errors.length === 0, errors);
    await context.close();
  }
  for (const [width, height] of [[1920, 1080], [2560, 1440]]) {
    const { context, page, errors } = await openContext('/', { width, height });
    await prepareSextaC3(page, 14.5, 8.5);
    const resolutionShots = [];
    for (const level of [0, 1, 2]) {
      await page.evaluate((level) => {
        const s = abbey;
        s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
        s.switchFloor(3, 14.5, 8.5, false);
        let guard = 0;
        while (s.cameraLevel !== level && guard++ < 6) s.changeZoom(level > s.cameraLevel ? 1 : -1);
        s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0;
      }, level);
      await page.waitForFunction((level) => abbey.cameraLevel === level &&
        Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 1.5 &&
        Math.abs(abbey.cameras.main.midPoint.y - (abbey.playerSprite.y - 12)) <= 1.5, level);
      await page.waitForTimeout(260);
      const actual = await page.evaluate(() => ({ zoom: abbey.cameras.main.zoom, width: abbey.cameras.main.width,
        height: abbey.cameras.main.height, level: abbey.cameraLevel }));
      const file = `archivo-${width}x${height}-nivel${level + 1}-${actual.zoom}x.png`;
      await page.screenshot({ path: shot(file) });
      resolutionShots.push({ width, height, level, file, actual });
    }
    check(`La revisión a ${width} × ${height} cubre sus tres niveles de zoom (${resolutionShots.map((item) => item.actual.zoom + '×').join(', ')}) sin rótulos de depuración ni errores`,
      resolutionShots.length === 3 && new Set(resolutionShots.map((item) => item.actual.zoom)).size === 3 &&
      resolutionShots.every((item) => item.actual.level === item.level &&
        item.actual.width === width && item.actual.height === height) && errors.length === 0, { resolutionShots, errors });
    visualEvidence[`${width}x${height}`] = resolutionShots;
    await context.close();
  }
  {
    const { context, page, errors } = await openContext('/?mapa=original');
    await page.evaluate(() => abbey.setShowLabels(false));
    const original = await page.evaluate(() => ({
      floors: abbey.mapData.floors.length, stairs: abbey.mapData.stairs.length, pilot: Boolean(abbey.pilotMonk),
      floor: abbey.currentFloor, oldSecret: abbey.mapData.floors[0].zones.some((zone) => zone.id === 'biblioteca_prohibida'),
      mapa: abbey.mystery.getInspectables().find((clue) => clue.id === 'mapa_biblioteca')?.floor,
      keys: localStorage.getItem('misterio_abadia_save_v1_auto') !== null,
      c3Keys: localStorage.getItem('misterio_abadia_c3_v1_auto') !== null,
    }));
    check('El mapa original conserva dos plantas, dos enlaces, sus pistas y sus ranuras separadas de C3',
      original.floors === 2 && original.stairs === 2 && original.pilot === false && original.floor === 1 &&
      original.oldSecret && original.mapa === 0 && original.keys && !original.c3Keys, original);
    await page.screenshot({ path: shot('23-mapa-original-regresion-1366.png') });
    check('La regresión del mapa original no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  // ocr: fin de la séptima parte
} catch (error) {
  failure = error;
  console.error(error?.stack ?? error);
} finally {
  const report = {
    milestone: 'A.6.4', date: startedAt, node: process.version, browser: await browser.version(),
    viewport: '1366x768', baseUrl, total: checks.length, passed: checks.filter((item) => item.ok).length,
    checks, failure: failure ? String(failure.message ?? failure) : null,
    preparedEvidence, planEvidence, accessEvidence, saveEvidence, compatEvidence, routineEvidence,
    occlusionEvidence, clickEvidence, visualEvidence,
  };
  writeFileSync(shot('resultados.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await server.close();
  if (failure) process.exitCode = 1;
}
