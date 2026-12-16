import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const evidenceDir = new URL('../referencias/A.6.2/', import.meta.url);
mkdirSync(evidenceDir, { recursive: true });
const screenshot = (name) => fileURLToPath(new URL(name, evidenceDir));
const checks = [];
const check = (name, condition, detail = '') => {
  checks.push({ name, ok: Boolean(condition), detail });
  if (!condition) throw new Error(`FALLO: ${name}${detail ? ' · ' + JSON.stringify(detail) : ''}`);
};
const close = (a, b, epsilon = 0.25) => Math.abs(a - b) <= epsilon;

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH
  ? { executablePath: process.env.ABBEY_BROWSER_PATH }
  : { channel: 'chrome' });

async function openContext(path = '/') {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/src/main.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()) + '\nwindow.abbey = abbeyScene;' });
  });
  await page.goto(baseUrl + path, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite);
  await page.evaluate(() => abbey.audio.setMuted(true));
  return { context, page, errors };
}

async function continueAfterReload(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite);
}

async function holdUntil(page, key, predicate, arg, timeout = 15000) {
  await page.keyboard.down(key);
  try {
    await page.waitForFunction(predicate, arg, { timeout });
  } finally {
    await page.keyboard.up(key);
  }
}

async function waitFooting(page) {
  await page.waitForFunction(() => !abbey.stairTransitionActive, null, { timeout: 6000 });
  await page.waitForTimeout(350);
}

const startedAt = new Date().toISOString();
let currentGroup = '';

try {
  currentGroup = 'estructura, dibujo y F1';
  {
    const { context, page, errors } = await openContext();
    const structure = await page.evaluate(() => ({
      floors: abbey.mapData.floors.map((floor) => ({ id: floor.id, name: floor.name, width: floor.width, height: floor.height, building: floor.buildingId, style: floor.style, originGx: floor.originGx, originGy: floor.originGy })),
      pilots: abbey.communityMonks().filter((monk) => monk.def.id === 'monje_prueba_a62').length,
      narrative: abbey.monks.length,
      links: abbey.mapData.stairs.map((link) => ({ id: link.id, kind: link.kind, direction: link.direction }))
    }));
    check('C3 carga cinco plantas: 0–2 de la abadía y 3–4 de la Torre', JSON.stringify(structure.floors.map((floor) => floor.id)) === JSON.stringify([0, 1, 2, 3, 4]), structure.floors.map((floor) => floor.id));
    check('La Torre tiene dos plantas propias de 18×18', structure.floors.filter((floor) => floor.building === 'torre').every((floor) => floor.width === 18 && floor.height === 18), structure.floors.filter((floor) => floor.building === 'torre'));
    check('Hay 14 agentes narrativos y un único monje técnico', structure.narrative === 14 && structure.pilots === 1, { narrative: structure.narrative, pilots: structure.pilots });
    check('Los cuatro enlaces nuevos distinguen puerta y escalera', structure.links.filter((link) => link.kind === 'doorway').length === 2 && structure.links.filter((link) => link.direction === 'up' || link.direction === 'down').length === 2, structure.links.slice(6));

    await page.keyboard.press('F1');
    await page.waitForSelector('#debug-panel:not(.collapsed)');
    check('F1 ofrece un botón por planta, incluidas las dos de la Torre', await page.locator('#debug-floor-grid [id^="btn-floor-"]').count() === 5 && await page.locator('#btn-floor-3').count() === 1 && await page.locator('#btn-floor-4').count() === 1);
    await page.getByRole('button', { name: 'Sexta (12:00)', exact: true }).click();
    check('F1 cambia a Sexta', await page.evaluate(() => abbey.slotIndex === 2));
    await page.locator('#chk-vision').check();
    await page.locator('#chk-collisions').check();
    check('F1 activa visión y colisiones', await page.evaluate(() => abbey.showVisionDebug && abbey.showCollisions));

    await page.locator('#btn-floor-3').click();
    await page.waitForFunction(() => abbey.currentFloor === 3);
    const floor3 = await page.evaluate(() => ({
      zone: abbey.currentZoneId,
      visibility: [...abbey.floorStates.entries()].every(([id, fs]) => id === 3 || fs.displayObjects.every((object) => !object.visible))
    }));
    check('El botón de F1 lleva al Vestíbulo y oculta las demás plantas', floor3.zone === 'torre_vestibulo' && floor3.visibility, floor3);
    await page.keyboard.press('F1');
    await page.keyboard.press('F1');
    await page.locator('#btn-floor-4').click();
    await page.waitForFunction(() => abbey.currentFloor === 4);
    const beforeHour = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy, pilotFloor: abbey.pilotMonk.floor }));
    await page.getByRole('button', { name: 'Completas (22:00)', exact: true }).click();
    const afterHour = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy, pilotFloor: abbey.pilotMonk.floor, pilots: abbey.communityMonks().filter((monk) => monk.def.id === 'monje_prueba_a62').length, visible: [...abbey.floorStates.entries()].every(([id, fs]) => id === 4 || fs.displayObjects.every((object) => !object.visible)) }));
    check('Cambiar la hora en el Aula no cambia planta, posición ni duplica agentes', afterHour.floor === beforeHour.floor && afterHour.pilotFloor === beforeHour.pilotFloor && afterHour.pilots === 1 && close(afterHour.gx, beforeHour.gx, 0.02) && close(afterHour.gy, beforeHour.gy, 0.02) && afterHour.visible, { beforeHour, afterHour });
    await page.getByRole('button', { name: 'Sexta (12:00)', exact: true }).click();
    await page.screenshot({ path: screenshot('07-aula-f1-debug.png') });
    check('La prueba de estructura y F1 no registra errores de página', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = 'recorrido a pie de ida y vuelta';
  {
    const { context, page, errors } = await openContext();
    await page.keyboard.press('F1');
    await page.getByRole('button', { name: 'Sexta (12:00)', exact: true }).click();
    await page.keyboard.press('F1');
    await page.evaluate(() => {
      // Contexto preparado: llave ya obtenida en la partida y ruta técnica apartada.
      // El desplazamiento posterior se hace sólo con teclado y la interacción normal E.
      abbey.playerKeys.add('llave_scriptorium');
      const pilot = abbey.pilotMonk;
      pilot.currentRoutine = null;
      pilot.path = [];
      pilot.floor = 3; pilot.gx = 4.5; pilot.gy = 9.5;
      const door = abbey.doorLockGroups.find((group) => group.id === 'scriptorium_pasaje_oriental');
      abbey.setDoorGroupOpen(door, false, false);
      door.autoCloseTimer = 0;
      abbey.setShowLabels(false);
      abbey.switchFloor(0, 64.5, 30.5, false);
    });
    const trace = [];
    const sample = async (label) => trace.push({ label, ...(await page.evaluate(() => ({ floor: abbey.currentFloor, gx: +abbey.playerGx.toFixed(2), gy: +abbey.playerGy.toFixed(2), zone: abbey.currentZoneId }))) });
    await sample('scriptorium');
    await page.screenshot({ path: screenshot('01-scriptorium-puerta-oriental.png') });
    await holdUntil(page, 'd', () => abbey.playerGx >= 65.2);
    await page.keyboard.press('e');
    const openedWithKey = await page.evaluate(() => abbey.doorLockGroups.find((group) => group.id === 'scriptorium_pasaje_oriental')?.isOpen);
    check('La puerta oriental se abre con E y la llave preparada', openedWithKey, openedWithKey);
    await holdUntil(page, 'd', () => abbey.playerGx >= 69.45);
    await sample('pasaje-norte');
    await holdUntil(page, 'd', () => abbey.playerGx >= 72.45);
    await sample('galeria');
    await page.screenshot({ path: screenshot('02-galeria-enlace.png') });
    await holdUntil(page, 'w', () => abbey.playerGy <= 10.55 && abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('vestibulo');
    await page.screenshot({ path: screenshot('03-vestibulo-torre.png') });
    await holdUntil(page, 'd', () => abbey.playerGx >= 4.45);
    await holdUntil(page, 's', () => abbey.playerGy >= 12.45);
    await holdUntil(page, 'd', () => abbey.playerGx >= 9.45);
    await sample('paso-escalera');
    await holdUntil(page, 'd', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('aula-rellano');
    await page.screenshot({ path: screenshot('04-escalera-mayor-rellano.png') });
    await holdUntil(page, 'a', () => abbey.playerGx <= 7.55);
    await sample('aula-lectura');
    await page.screenshot({ path: screenshot('05-aula-lectura.png') });
    await holdUntil(page, 'd', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('vuelta-escalera');
    await holdUntil(page, 'a', () => abbey.playerGx <= 9.55);
    await holdUntil(page, 'w', () => abbey.playerGy <= 9.55);
    await holdUntil(page, 'a', () => abbey.stairTransitionActive);
    await waitFooting(page);
    await sample('vuelta-vestibulo');
    await holdUntil(page, 's', () => abbey.playerGy >= 30.45);
    await holdUntil(page, 'a', () => abbey.playerGx <= 69.45);
    await sample('vuelta-pasaje');
    await holdUntil(page, 'a', () => abbey.playerGx <= 64.55);
    await sample('vuelta-scriptorium');
    await page.screenshot({ path: screenshot('06-vuelta-scriptorium.png') });
    const byLabel = new Map(trace.map((item) => [item.label, item]));
    check('Ida a pie: Scriptorium → pasaje → Galería', byLabel.get('scriptorium').floor === 0 && byLabel.get('pasaje-norte').zone === 'pasaje_oriental' && byLabel.get('galeria').zone === 'galeria_enlace', trace.slice(0, 3));
    check('Ida a pie: el umbral entra al Vestíbulo de la Torre', byLabel.get('vestibulo').floor === 3 && byLabel.get('vestibulo').zone === 'torre_vestibulo', byLabel.get('vestibulo'));
    check('Ida a pie: la escalera lleva al rellano y al Aula', byLabel.get('aula-rellano').floor === 4 && byLabel.get('aula-lectura').floor === 4 && byLabel.get('aula-lectura').zone === 'aula_lectura', [byLabel.get('aula-rellano'), byLabel.get('aula-lectura')]);
    check('Vuelta a pie por el mismo camino hasta el Scriptorium', byLabel.get('vuelta-escalera').floor === 3 && byLabel.get('vuelta-vestibulo').floor === 0 && byLabel.get('vuelta-pasaje').zone === 'pasaje_oriental' && byLabel.get('vuelta-scriptorium').floor === 0 && byLabel.get('vuelta-scriptorium').zone === 'scriptorium', trace.slice(-4));
    check('El recorrido a pie no registra errores de página', errors.length === 0, errors);
    writeFileSync(screenshot('recorrido-a-pie.json'), JSON.stringify(trace, null, 2));
    await context.close();
  }

  currentGroup = 'colisiones en las plantas nuevas';
  {
    const { context, page, errors } = await openContext();
    await page.keyboard.press('F1');
    await page.getByRole('button', { name: 'Sexta (12:00)', exact: true }).click();
    await page.keyboard.press('F1');
    await page.evaluate(() => abbey.switchFloor(3, 4.5, 1.5, false));
    await page.keyboard.down('w');
    await page.waitForTimeout(600);
    await page.keyboard.up('w');
    const north = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy, zone: abbey.currentZoneId }));
    check('El muro norte del Vestíbulo detiene a Álvar', north.floor === 3 && north.gy >= 1.24 && north.zone === 'torre_vestibulo', north);
    await page.evaluate(() => abbey.switchFloor(4, 9.5, 14.5, false));
    await page.keyboard.down('d');
    await page.waitForTimeout(600);
    await page.keyboard.up('d');
    const east = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy }));
    check('El muro de la caja de escalera detiene a Álvar en el Aula', east.floor === 4 && east.gx <= 9.76 && east.gy > 14.3, east);
    await page.evaluate(() => abbey.switchFloor(4, 1.5, 14.5, false));
    await page.keyboard.down('a');
    await page.waitForTimeout(600);
    await page.keyboard.up('a');
    const west = await page.evaluate(() => ({ floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy }));
    check('El muro oeste del Aula detiene a Álvar', west.floor === 4 && west.gx >= 1.24, west);
    check('Las colisiones no registran errores', errors.length === 0, errors);
    await context.close();
  }

  currentGroup = 'monje de ruta técnica, percepción y luz';
  {
    const { context, page, errors } = await openContext();
    const routeReport = await page.evaluate(() => {
      const s = abbey;
      const p = s.pilotMonk;
      s.sys.pause();
      s.setLiturgicalSlot(2, false, true, true, 0);
      p.setSlot('sexta', true, s.getCurrentGameHour());
      const route = p.def.schedule.sexta.waypoints;
      const seq = [];
      const blocked = [];
      let lastFloor = -1;
      let visibleAtCrossing = true;
      let maxSameWaypoint = 0;
      let sameWaypoint = 0;
      let lastWaypoint = -1;
      let ticks = 0;
      const originalMove = p.moveToward;
      p.moveToward = function (...args) {
        const result = originalMove.apply(this, args);
        if (result === 'blocked') blocked.push({ floor: this.floor, gx: this.gx, gy: this.gy, waypointIndex: this.waypointIndex });
        return result;
      };
      for (; ticks < 6000; ticks++) {
        s.updateDoorLocks(0.05);
        s.updateMonks(0.05, 50, ticks * 50);
        if (p.waypointIndex === lastWaypoint) sameWaypoint++; else { lastWaypoint = p.waypointIndex; sameWaypoint = 0; }
        maxSameWaypoint = Math.max(maxSameWaypoint, sameWaypoint);
        if (p.floor !== lastFloor) {
          seq.push({ tick: ticks, floor: p.floor, gx: p.gx, gy: p.gy, waypointIndex: p.waypointIndex });
          lastFloor = p.floor;
          s.switchFloor(p.floor, p.gx, p.gy, false);
          s.updateMonks(0.001, 1, ticks * 50);
          visibleAtCrossing = visibleAtCrossing && p.sprite.visible;
        }
        if (seq.length >= 9 && p.floor === 0 && p.waypointIndex === 0 && seq[8].floor === 0 && p.waitTimer > 2.5) break;
      }
      p.moveToward = originalMove;
      const counts = new Map();
      for (const monk of s.communityMonks()) counts.set(monk.def.id, (counts.get(monk.def.id) ?? 0) + 1);
      return {
        ticks, seconds: +(ticks * 0.05).toFixed(1), seq, blocked,
        visibleAtCrossing, duplicate: counts.get('monje_prueba_a62'),
        waypoints: route.length,
        maxSameWaypoint,
        final: { floor: p.floor, gx: p.gx, gy: p.gy, waypointIndex: p.waypointIndex, state: p.state }
      };
    });
    check('El monje técnico recorre ida y vuelta las cuatro conexiones', JSON.stringify(routeReport.seq.slice(0, 9).map((item) => item.floor)) === JSON.stringify([0, 3, 4, 3, 0, 3, 4, 3, 0]), routeReport.seq);
    check('El monje técnico no se atasca ni se duplica', routeReport.blocked.length === 0 && routeReport.duplicate === 1 && routeReport.final.waypointIndex === 0 && routeReport.final.floor === 0, { blocked: routeReport.blocked, duplicate: routeReport.duplicate, final: routeReport.final });
    check('El sprite del monje sigue visible al seguirlo entre plantas', routeReport.visibleAtCrossing, routeReport.visibleAtCrossing);

    const routeShot = await page.evaluate(() => {
      const s = abbey, p = s.pilotMonk;
      s.sys.pause(); s.audio.setMuted(true); s.setLiturgicalSlot(2, false, true, true, 0);
      p.setSlot('sexta', true, s.getCurrentGameHour());
      let tick = 0;
      for (; tick < 2000; tick++) {
        s.updateDoorLocks(0.05); s.updateMonks(0.05, 50, tick * 50);
        if (p.floor === 4 && p.path.length > 0) break;
      }
      s.switchFloor(4, 7.5, 10.5, false);
      s.setShowLabels(true); s.setShowVisionDebug(true); s.setShowCollisions(false);
      s.updateMonks(0.001, 1, tick * 50);
      for (let i = 0; i < 28; i++) s.updateOcclusion(0.016);
      s.renderVisionCones();
      return { tick, floor: p.floor, gx: p.gx, gy: p.gy, pathLength: p.path.length, visible: p.sprite.visible };
    });
    await page.screenshot({ path: screenshot('09-ruta-tecnica-debug.png') });
    check('La ruta técnica se dibuja desde F1 en el Aula', routeShot.floor === 4 && routeShot.pathLength > 0 && routeShot.visible, routeShot);

    const perception = await page.evaluate(() => {
      const s = abbey;
      s.sys.pause();
      s.audio.setMuted(true);
      const p = s.pilotMonk;
      const originalRoutine = p.currentRoutine;
      const results = [];
      const testFloor = (floor, pilotGx, pilotGy, playerGx, playerGy) => {
        s.switchFloor(floor, playerGx, playerGy, false);
        p.floor = floor; p.gx = pilotGx; p.gy = pilotGy; p.path = []; p.state = 'RUTINA'; p.alertMeter = 0; p.isSleeping = false;
        p.currentRoutine = null;
        p.facingAngle = Math.atan2(playerGy - pilotGy, playerGx - pilotGx);
        const baseCtx = s.buildMonkContext(0);
        const make = (overrides) => ({ ...baseCtx, isNight: true, currentGameHour: 22, playerInLight: false, playerLanternOn: false, escortInProgress: false, escortCooldown: 0, playerRestricted: true, onTriggerEscort: () => {}, ...overrides });
        const same = make({});
        const seen = p.canSeePoint(playerGx, playerGy, p.getDetectionRange(same), same);
        for (let i = 0; i < 45 && p.state !== 'ALERTA'; i++) p.update(0.05, 50, same);
        const suspicion = { state: p.state, meter: p.alertMeter };
        p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0;
        const open = make({ playerRestricted: false });
        for (let i = 0; i < 40; i++) p.update(0.05, 50, open);
        const openState = { state: p.state, meter: p.alertMeter };
        p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0; p.path = [];
        const otherFloor = make({ playerFloor: 99 });
        for (let i = 0; i < 40; i++) p.update(0.05, 50, otherFloor);
        const otherState = { state: p.state, meter: p.alertMeter };
        p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0; p.path = [];
        results.push({ floor, seen, suspicion, openState, otherState });
      };
      testFloor(3, 6.5, 9.5, 4.5, 9.5);
      testFloor(4, 4.5, 10.5, 2.5, 10.5);

      const light = [];
      s.applyLightingImmediate(4);
      s.slotIndex = 4;
      s.lanternOn = false;
      for (const floor of [3, 4]) {
        const fs = s.getFloorState(floor);
        const samples = { lit: 0, dark: 0, firstLit: null, firstDark: null };
        for (let y = 0; y < fs.data.height; y++) for (let x = 0; x < fs.data.width; x++) {
          if (!s.isTileWalkable(floor, x, y)) continue;
          s.currentFloor = floor;
          s.playerGx = x + 0.5; s.playerGy = y + 0.5;
          s.lanternOn = false;
          s.updatePlayerIlluminationState();
          if (s.playerInLight) { samples.lit++; samples.firstLit ??= { gx: x + 0.5, gy: y + 0.5 }; }
          else { samples.dark++; samples.firstDark ??= { gx: x + 0.5, gy: y + 0.5 }; }
        }
        const ctx = { ...s.buildMonkContext(0), isNight: true, playerLanternOn: false, playerRestricted: true };
        p.getDetectionRange;
        ctx.playerInLight = true;
        const rangeLit = p.getDetectionRange(ctx);
        ctx.playerInLight = false;
        const rangeDark = p.getDetectionRange(ctx);
        light.push({ floor, lit: samples.lit, dark: samples.dark, firstLit: samples.firstLit, firstDark: samples.firstDark, rangeLit, rangeDark });
      }
      p.currentRoutine = originalRoutine;
      return { results, light };
    });
    check('En PB y Aula el monje ve al jugador restringido en la misma planta', perception.results.every((item) => item.seen && item.suspicion.state === 'ALERTA' && item.suspicion.meter >= 0.99), perception.results);
    check('Una zona permitida o estar en otra planta no generan sospecha', perception.results.every((item) => item.openState.state === 'RUTINA' && item.openState.meter === 0 && item.otherState.state === 'RUTINA' && item.otherState.meter === 0), perception.results.map((item) => ({ floor: item.floor, open: item.openState, other: item.otherState })));
    check('Cada planta nueva tiene celdas iluminadas y en sombra a Completas', perception.light.every((item) => item.lit > 0 && item.dark > 0), perception.light);
    check('A Completas la sombra reduce el alcance de detección en ambas plantas', perception.light.every((item) => item.rangeLit > item.rangeDark && item.rangeDark === 2), perception.light);

    const pilotShot = await page.evaluate(() => {
      const s = abbey, p = s.pilotMonk;
      s.sys.pause(); s.setLiturgicalSlot(2, false, true, true, 0);
      s.switchFloor(4, 4.5, 12.5, false);
      p.floor = 4; p.gx = 6.5; p.gy = 12.5; p.path = []; p.state = 'RUTINA'; p.alertMeter = 0; p.isSleeping = false;
      p.facingAngle = Math.PI / 2; p.facingOctant = 2;
      p.currentRoutine = null;
      s.setShowLabels(true); s.setShowVisionDebug(true); s.setShowCollisions(true);
      s.updateMonks(0.001, 1, 1);
      return { visible: p.sprite.visible, floor: p.floor, duplicate: s.communityMonks().filter((m) => m.def.id === p.def.id).length };
    });
    await page.evaluate(() => abbey.sys.resume());
    await page.waitForTimeout(700);
    await page.evaluate(() => abbey.sys.pause());
    await page.screenshot({ path: screenshot('08-piloto-aula-debug.png') });
    check('La captura del monje en el Aula muestra un único agente visible', pilotShot.visible && pilotShot.duplicate === 1 && pilotShot.floor === 4, pilotShot);
    check('Las pruebas de percepción y ruta no registran errores', errors.length === 0, errors);
    writeFileSync(screenshot('ruta-monje.json'), JSON.stringify({ routeReport, perception, pilotShot }, null, 2));
    await context.close();
  }

  currentGroup = 'guardado, recarga y continuación';
  {
    const { context, page, errors } = await openContext();
    const setup = await page.evaluate(() => {
      const s = abbey, p = s.pilotMonk;
      const prior = s.monks.find((monk) => monk.def.id === 'prior');
      s.sys.pause();
      s.setLiturgicalSlot(2, false, true, true, 0);
      s.mystery.discoverClue('folio_iglesia');
      s.mystery.discoverClue('mapa_biblioteca');
      s.mystery.discoverClue('tratado_prohibido');
      s.playerKeys = new Set(['llave_scriptorium', 'llave_botica']);
      s.globalSuspicion = 25;
      s.playerRest = 73;
      s.lanternOn = true;
      s.lanternBlend = 1;
      s.autoAdvance = false;
      s.slotElapsed = 321.25;
      p.setSlot('sexta', true, s.getCurrentGameHour());
      let ticks = 0;
      for (; ticks < 2000; ticks++) {
        s.updateDoorLocks(0.05);
        s.updateMonks(0.05, 50, ticks * 50);
        if (p.floor === 3 && p.path.length > 0 && prior.path.length > 0) break;
      }
      const door = s.doorLockGroups.find((group) => group.id === 'scriptorium_sacristia');
      s.setDoorGroupOpen(door, true, false);
      door.autoCloseTimer = 7.5;
      const locations = [['slot1', 0, 60.5, 25.5], ['slot2', 3, 4.5, 9.5], ['slot3', 4, 7.5, 12.5]];
      const snap = () => ({
        floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy, zone: s.currentZoneId,
        clues: [...s.mystery.exportState().discoveredIds].sort(), keys: [...s.playerKeys].sort(),
        suspicion: s.globalSuspicion, rest: s.playerRest, lantern: s.lanternOn,
        slotIndex: s.slotIndex, slotElapsed: s.slotElapsed,
        objective: s.getInvestigationJournal().objective?.id ?? null,
        pilot: { floor: p.floor, gx: p.gx, gy: p.gy, waypointIndex: p.waypointIndex, pathLength: p.path.length, state: p.state, alertMeter: p.alertMeter },
        prior: { floor: prior.floor, gx: prior.gx, gy: prior.gy, waypointIndex: prior.waypointIndex, pathLength: prior.path.length, state: prior.state },
        door: { open: door.isOpen, timer: door.autoCloseTimer }
      });
      const expected = [];
      for (const [slot, floor, gx, gy] of locations) {
        s.switchFloor(floor, gx, gy, false);
        if (!s.saveToSlot(slot, false)) throw new Error('No se pudo guardar ' + slot);
        expected.push({ slot, ...snap() });
      }
      const saved1 = JSON.parse(localStorage.getItem('misterio_abadia_c3_v1_slot1'));
      return { ticks, expected, hasPilotSnapshot: saved1?.simulation?.routeTestMonk?.id === p.def.id, priorPathLengthAtSave: prior.path.length, pilotPathLengthAtSave: p.path.length };
    });
    check('Las tres partidas preparadas se validan y guardan con la foto del monje técnico', setup.hasPilotSnapshot && setup.expected.length === 3, setup);
    check('El Prior y el monje técnico estaban en trayecto al guardar', setup.priorPathLengthAtSave > 0 && setup.pilotPathLengthAtSave > 0, setup);
    const snapshots = [];
    for (let i = 0; i < setup.expected.length; i++) {
      const expected = setup.expected[i];
      await page.evaluate(({ slot, offset }) => {
        const key = 'misterio_abadia_c3_v1_' + slot;
        const save = JSON.parse(localStorage.getItem(key));
        save.savedAt = Date.now() + offset;
        localStorage.setItem(key, JSON.stringify(save));
      }, { slot: expected.slot, offset: (i + 1) * 1000 });
      await continueAfterReload(page);
      await page.evaluate(() => abbey.sys.pause());
      const loaded = await page.evaluate(() => {
        const s = abbey, p = s.pilotMonk;
        const prior = s.monks.find((monk) => monk.def.id === 'prior');
        const door = s.doorLockGroups.find((group) => group.id === 'scriptorium_sacristia');
        const snap = () => ({
          floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy, zone: s.currentZoneId,
          clues: [...s.mystery.exportState().discoveredIds].sort(), keys: [...s.playerKeys].sort(),
          suspicion: s.globalSuspicion, rest: s.playerRest, lantern: s.lanternOn,
          slotIndex: s.slotIndex, slotElapsed: s.slotElapsed,
          objective: s.getInvestigationJournal().objective?.id ?? null,
          pilot: { floor: p.floor, gx: p.gx, gy: p.gy, waypointIndex: p.waypointIndex, pathLength: p.path.length, state: p.state, alertMeter: p.alertMeter },
          prior: { floor: prior.floor, gx: prior.gx, gy: prior.gy, waypointIndex: prior.waypointIndex, pathLength: prior.path.length, state: prior.state },
          door: { open: door.isOpen, timer: door.autoCloseTimer }
        });
        const before = snap();
        let pilotMoved = 0;
        let priorMoved = 0;
        for (let tick = 0; tick < 40; tick++) {
          s.updateDoorLocks(0.05);
          s.updateMonks(0.05, 50, tick * 50);
        }
        pilotMoved = Math.hypot(p.gx - before.pilot.gx, p.gy - before.pilot.gy);
        priorMoved = Math.hypot(prior.gx - before.prior.gx, prior.gy - before.prior.gy);
        const after = snap();
        for (let tick = 40; tick < 180; tick++) {
          s.updateDoorLocks(0.05);
          s.updateMonks(0.05, 50, tick * 50);
        }
        return { before, pilotMoved, priorMoved, after, finalDoor: { open: door.isOpen, timer: door.autoCloseTimer } };
      });
      snapshots.push({ slot: expected.slot, expected, loaded });
      check(`Recarga real en ${expected.slot}: recupera planta, posición y zona`, loaded.before.floor === expected.floor && close(loaded.before.gx, expected.gx, 0.35) && close(loaded.before.gy, expected.gy, 0.35) && loaded.before.zone === expected.zone, { expected, loaded: loaded.before });
      check(`Recarga real en ${expected.slot}: conserva misión, pruebas, inventario, sospecha, vigor y reloj`, loaded.before.clues.join('|') === expected.clues.join('|') && loaded.before.keys.join('|') === expected.keys.join('|') && loaded.before.objective === expected.objective && loaded.before.suspicion === expected.suspicion && loaded.before.rest === expected.rest && loaded.before.lantern === expected.lantern && loaded.before.slotIndex === expected.slotIndex && close(loaded.before.slotElapsed, expected.slotElapsed, 0.5), { expected, loaded: loaded.before });
      check(`Recarga real en ${expected.slot}: conserva la vigilancia y las puertas temporales`, loaded.before.pilot.floor === expected.pilot.floor && loaded.before.pilot.waypointIndex === expected.pilot.waypointIndex && loaded.before.pilot.state === expected.pilot.state && loaded.before.prior.floor === expected.prior.floor && loaded.before.prior.waypointIndex === expected.prior.waypointIndex && loaded.before.prior.state === expected.prior.state && loaded.before.door.open === expected.door.open && close(loaded.before.door.timer, expected.door.timer, 0.7), { expected: { pilot: expected.pilot, prior: expected.prior, door: expected.door }, loaded: { pilot: loaded.before.pilot, prior: loaded.before.prior, door: loaded.before.door } });
      check(`Tras cargar en ${expected.slot}, Prior y monje técnico siguen caminando`, loaded.pilotMoved > 0.05 && loaded.priorMoved > 0.05, { pilotMoved: loaded.pilotMoved, priorMoved: loaded.priorMoved });
      check(`Tras cargar en ${expected.slot}, la puerta temporal descuenta su tiempo y se cierra`, !loaded.finalDoor.open && loaded.finalDoor.timer === 0, loaded.finalDoor);
    }
    check('Las tres recargas reales no registran errores de página', errors.length === 0, errors);
    writeFileSync(screenshot('guardado-carga.json'), JSON.stringify(snapshots, null, 2));

    currentGroup = 'compatibilidad, escolta y anexo';
    const compat = await page.evaluate(() => {
      const s = abbey, p = s.pilotMonk;
      s.sys.pause();
      s.startNewGame();
      s.sys.pause();
      const prefix = 'misterio_abadia_c3_v1_';
      const priorSave = s.exportSaveData('slot1');
      delete priorSave.simulation.routeTestMonk;
      priorSave.savedAt = Date.now();
      localStorage.setItem(prefix + 'slot1', JSON.stringify(priorSave));
      s.switchFloor(4, 1.5, 1.5, false); // fuera del punto guardado para comprobar la carga
      const legacyLoaded = s.loadFromSlot('slot1');
      const legacyPilot = { floor: p.floor, gx: p.gx, gy: p.gy, waypointIndex: p.waypointIndex, state: p.state };
      const bad = s.exportSaveData('slot1');
      bad.simulation.routeTestMonk.floor = 99;
      bad.savedAt = Date.now() + 5;
      const badRaw = JSON.stringify(bad);
      localStorage.setItem(prefix + 'slot1', badRaw);
      const beforeRejected = { floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy };
      const rejected = s.loadFromSlot('slot1');
      const afterRejected = { floor: s.currentFloor, gx: s.playerGx, gy: s.playerGy };

      s.startNewGame(); s.sys.pause(); s.setLiturgicalSlot(2, false, true, true, 0);
      const door = s.doorLockGroups.find((group) => group.id === 'scriptorium_sacristia');
      s.setDoorGroupOpen(door, true, false); door.autoCloseTimer = 7.5;
      const savedDoor = s.saveToSlot('slot2', false);
      s.setDoorGroupOpen(door, false, false); door.autoCloseTimer = 0;
      const loadedDoor = s.loadFromSlot('slot2');
      const timerAfterLoad = door.autoCloseTimer;
      for (let tick = 0; tick < 40; tick++) s.updateDoorLocks(0.05);
      const timerAfterCountdown = { open: door.isOpen, timer: door.autoCloseTimer };
      for (let tick = 40; tick < 160; tick++) s.updateDoorLocks(0.05);
      const timerAfterExpiry = { open: door.isOpen, timer: door.autoCloseTimer };

      // Escolta preparada del monje técnico en el Aula, con guardado y recarga.
      s.startNewGame(); s.sys.pause(); s.setLiturgicalSlot(4, false, true, true, 0);
      s.switchFloor(4, 6.5, 12.5, false); s.currentZoneId = 'aula_lectura';
      p.floor = 4; p.gx = 6.5; p.gy = 11.5; p.path = []; p.state = 'RUTINA'; p.isSleeping = false; p.alertMeter = 0;
      s.triggerEscort(p);
      const escortBefore = { phase: s.escortPhase, path: s.escortPlayerPath.length, suspicion: s.globalSuspicion, floor: p.floor, state: p.state };
      const escortSaved = s.saveToSlot('slot3', false);
      s.cancelActiveEscort();
      const escortLoaded = s.loadFromSlot('slot3');
      const escortAfter = { phase: s.escortPhase, path: s.escortPlayerPath.length, suspicion: s.globalSuspicion, floor: p.floor, state: p.state, id: s.escortMonk?.def.id };
      const floors = [p.floor];
      for (let tick = 0; tick < 1200 && s.escortMonk; tick++) {
        s.updateDoorLocks(0.05); s.updateEscortSequence(0.05, 50); s.updateMonks(0.05, 50, tick * 50);
        if (p.floor !== floors.at(-1)) floors.push(p.floor);
      }

      // El anexo provisional conserva sus dos entradas y el acceso de la Sala Secreta.
      s.startNewGame(); s.sys.pause();
      const annexDoors = s.doorLockGroups.filter((group) => ['biblioteca', 'sala_secreta'].includes(group.id)).map((group) => ({ id: group.id, floor: group.floor, tiles: group.tiles.length }));
      return {
        legacyLoaded, legacyPilot, rejected, stateUnchanged: JSON.stringify(beforeRejected) === JSON.stringify(afterRejected), badStored: localStorage.getItem(prefix + 'slot3') !== null,
        savedDoor, loadedDoor, timerAfterLoad, timerAfterCountdown, timerAfterExpiry,
        escortSaved, escortLoaded, escortBefore, escortAfter, escortFloors: floors, escortEnded: !s.escortMonk, finalFloor: s.currentFloor, annexDoors
      };
    });
    check('Una partida C3 v2 anterior sin foto del monje técnico se carga', compat.legacyLoaded && compat.legacyPilot.floor === 0 && compat.legacyPilot.waypointIndex === 0, compat.legacyPilot);
    check('Una foto del monje técnico inválida se rechaza sin sustituir la partida', compat.rejected === false && compat.stateUnchanged, compat);
    check('La puerta temporal conserva y descuenta su tiempo tras cargar', compat.savedDoor && compat.loadedDoor && close(compat.timerAfterLoad, 7.5, 0.05) && compat.timerAfterCountdown.open && close(compat.timerAfterCountdown.timer, 5.5, 0.1) && !compat.timerAfterExpiry.open && compat.timerAfterExpiry.timer === 0, compat);
    check('La escolta del monje técnico se guarda y retoma su trayecto desde el Aula', compat.escortSaved && compat.escortLoaded && compat.escortAfter.id === 'monje_prueba_a62' && compat.escortAfter.phase === 'to_stairs' && compat.escortAfter.state === 'ESCOLTA' && compat.escortAfter.suspicion === compat.escortBefore.suspicion && JSON.stringify(compat.escortFloors.slice(0, 4)) === JSON.stringify([4, 3, 0, 1]) && compat.escortEnded, { before: compat.escortBefore, after: compat.escortAfter, floors: compat.escortFloors, ended: compat.escortEnded, finalFloor: compat.finalFloor });
    check('El anexo provisional conserva sus puertas de Biblioteca y Sala Secreta', compat.annexDoors.length === 2 && compat.annexDoors.every((door) => door.floor === 0), compat.annexDoors);
    await context.close();
  }

  currentGroup = 'mapa original y separación de ranuras';
  {
    const { context, page, errors } = await openContext('/?mapa=original');
    const original = await page.evaluate(() => ({
      floors: abbey.mapData.floors.length,
      pilot: !!abbey.pilotMonk,
      floor: abbey.currentFloor,
      originalAuto: localStorage.getItem('misterio_abadia_save_v1_auto') !== null,
      c3Auto: localStorage.getItem('misterio_abadia_c3_v1_auto') !== null,
      links: abbey.mapData.stairs.length
    }));
    check('El mapa original conserva dos plantas, sus enlaces y ninguna ruta técnica de C3', original.floors === 2 && original.pilot === false && original.floor === 1 && original.links === 2, original);
    check('El mapa original usa su propia ranura de autoguardado', original.originalAuto && !original.c3Auto, original);
    check('El mapa original no registra errores', errors.length === 0, errors);
    await context.close();
  }

  const report = {
    milestone: 'A.6.2', date: startedAt, node: process.version,
    browser: await browser.version(), viewport: '1366x768', baseUrl, total: checks.length,
    passed: checks.filter((item) => item.ok).length, checks
  };
  writeFileSync(screenshot('resultados.json'), JSON.stringify(report, null, 2));
  console.log(`A.6.2 · ${report.passed}/${report.total} comprobaciones de navegador superadas`);
  for (const item of checks) console.log(`  ✓ ${item.name}`);
} catch (error) {
  const report = { milestone: 'A.6.2', date: startedAt, group: currentGroup, checks };
  writeFileSync(screenshot('resultados-fallo.json'), JSON.stringify(report, null, 2));
  console.error(error.stack || error);
  process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
