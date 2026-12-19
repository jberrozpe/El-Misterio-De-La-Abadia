import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

let server;
let browser;
let baseUrl;

before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
  await server.listen();
  baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH
    ? { executablePath: process.env.ABBEY_BROWSER_PATH }
    : { channel: 'chrome' });
});

after(async () => {
  await browser?.close();
  await server?.close();
});

async function openGame(t, path = '/?mapa=original') {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  t.after(() => page.close());
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  // Solo el navegador de pruebas recibe una referencia a la escena.
  page.setDefaultTimeout(7_000);
  page.setDefaultNavigationTimeout(30_000);
  await page.route('**/src/main.ts*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()) + '\nwindow.abbey = abbeyScene;' });
  });
  await page.goto(baseUrl + path, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite);
  return { page, errors };
}

async function saved(page, slot = 'auto') {
  return page.evaluate((key) => JSON.parse(localStorage.getItem('misterio_abadia_save_v1_' + key)), slot);
}

async function clickTile(page, gx, gy) {
  const { x, y } = await page.evaluate(([gx, gy]) => {
    const camera = abbey.cameras.main;
    const origin = camera.getWorldPoint(0, 0);
    return {
      x: ((gx - gy) * 32 - origin.x) * camera.zoom,
      y: ((gx + gy) * 16 - origin.y) * camera.zoom
    };
  }, [gx, gy]);
  await page.mouse.click(x, y);
}

async function continueGame(page) {
  await page.reload();
  await page.getByRole('button', { name: 'Continuar partida' }).click();
}

async function besideClue(page, id) {
  const target = await page.evaluate((id) => {
    const clue = abbey.mystery.getInspectables().find((item) => item.id === id);
    const floor = clue.floor ?? 0;
    abbey.switchFloor(floor, clue.gx, clue.gy, false);
    const { gx, gy } = clue;
    for (let y = Math.floor(gy) - 2; y <= Math.floor(gy) + 2; y++) {
      for (let x = Math.floor(gx) - 2; x <= Math.floor(gx) + 2; x++) {
        const from = { gx: x + 0.5, gy: y + 0.5 };
        if (abbey.isTileWalkable(floor, x, y) && abbey.canReach(clue, 1.9, clue.surface ?? 'furniture', from)) {
          abbey.switchFloor(floor, from.gx, from.gy, false);
          return { gx, gy };
        }
      }
    }
    throw new Error('Pista sin posición accesible: ' + id);
  }, id);
  await page.waitForTimeout(80);
  await clickTile(page, target.gx, target.gy);
  await page.locator('#clue-modal').waitFor();
  await page.locator('#btn-close-clue').click();
}

async function talk(page, id) {
  const position = await page.evaluate((id) => {
    const monk = abbey.monks.find((monk) => monk.def.id === id);
    // Aparta al interlocutor de las pistas y los cruces transitados de su rutina.
    // Evita que dos testigos consecutivos compartan la casilla de prueba.
    for (const other of abbey.monks) {
      if (other !== monk && other.floor === 0 && Math.hypot(other.gx - 40.5, other.gy - 2.5) < 2) {
        other.gx = 35.5;
        other.path = [];
      }
    }
    monk.floor = 0;
    monk.gx = 40.5;
    monk.gy = 2.5;
    // El tramo que salía de la posición anterior ya no conecta con la casilla de prueba.
    monk.path = [];
    abbey.switchFloor(0, 40.5, 3.5, false);
    return { gx: monk.gx, gy: monk.gy };
  }, id);
  await page.waitForTimeout(40);
  await clickTile(page, position.gx, position.gy);
  await page.locator('#dialogue-modal').waitFor();
}

async function combine(page, labels, expected) {
  await page.getByRole('button', { name: /Cuaderno/ }).click();
  await page.locator('#tab-deductions').click();
  for (const label of labels) await page.locator('#deduction-pick-list .notebook-entry-title').filter({ hasText: label }).click();
  await page.locator('#btn-combine').click();
  await page.locator(`#combine-feedback.${expected}`).waitFor();
  await page.keyboard.press('Escape');
}

test('el muro protege al Prior y un robo legítimo sobrevive a la recarga y al cambio de ranura', { timeout: 60_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.keyboard.press('F1');
  await page.getByRole('button', { name: 'Maitines (02:00)', exact: true }).click();
  await page.locator('#chk-vision').check();
  await page.locator('#chk-collisions').check();
  assert(await page.evaluate(() => abbey.showVisionDebug && abbey.showCollisions));
  await page.keyboard.press('F1');
  for (const [key, axis, bound] of [['d', 'playerGx', 4.65], ['w', 'playerGy', 1.4]]) {
    await page.keyboard.down(key);
    await page.waitForFunction(([axis, bound, key]) => key === 'd' ? abbey[axis] >= bound : abbey[axis] <= bound, [axis, bound, key]);
    await page.keyboard.up(key);
  }
  assert(!(await page.locator('#interact-prompt').innerText()).includes('Sustraer'));
  await page.keyboard.press('e');
  await clickTile(page, 6.5, 1.5);
  assert.equal(await page.evaluate(() => abbey.hasMasterKey()), false);

  await page.evaluate(() => {
    abbey.saveToSlot('slot2', false);
    abbey.switchFloor(1, 6.5, 2.5, false);
  });
  await page.waitForTimeout(100);
  await clickTile(page, 6.5, 1.5);
  await page.waitForFunction(() => abbey.hasMasterKey());
  assert.deepEqual((await saved(page)).player.keys, ['llave_maestra']);
  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-save').click();
  await page.getByRole('button', { name: 'Guardar aquí' }).first().click();
  assert.deepEqual((await saved(page, 'slot1')).player.keys, ['llave_maestra']);
  await continueGame(page);
  assert(await page.evaluate(() => abbey.hasMasterKey()));

  assert(await page.evaluate(() => abbey.loadFromSlot('slot2')));
  assert.equal(await page.evaluate(() => abbey.hasMasterKey()), false);
  assert(await page.evaluate(() => abbey.loadFromSlot('slot1')));
  assert(await page.evaluate(() => abbey.hasMasterKey()));
  await page.evaluate(() => abbey.startNewGame());
  assert.deepEqual((await saved(page)).player.keys, []);
  assert.deepEqual((await saved(page)).mystery.discoveredIds, []);
  assert.deepEqual(errors, []);
});

test('el cuaderno conserva testimonios, hallazgos anticipados y las dos resoluciones', { timeout: 90_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await besideClue(page, 'folio_iglesia');
  await continueGame(page);
  await besideClue(page, 'lacre_botica');
  await talk(page, 'prior');
  assert.equal(await page.getByRole('button', { name: /Entregar el folio/ }).count(), 0);
  await page.locator('#btn-close-dialogue').click();
  await talk(page, 'celador');
  await page.getByRole('button', { name: /Preguntar qué vio en su ronda/ }).click();
  assert((await saved(page)).mystery.discoveredIds.includes('testimonio_celador'));
  await continueGame(page);
  const early = (await saved(page)).mystery.discoveredIds;
  for (const id of ['lacre_botica', 'folio_iglesia', 'testimonio_celador']) assert(early.includes(id));
  assert(await page.evaluate(() => abbey.mystery.isDiscovered('testimonio_celador')));

  await besideClue(page, 'frasco_botica');
  await besideClue(page, 'pigmento_atril');
  await combine(page, [/Frasco de agallas/, /Atril con pigmento/], 'ok');
  await talk(page, 'celador');
  assert.equal(await page.getByRole('button', { name: /Presentar pruebas/ }).count(), 0);
  await page.locator('#btn-close-dialogue').click();
  await besideClue(page, 'registro_prestamos');
  await combine(page, [/Registro de préstamos/, /Atril con pigmento/], 'ok');
  await talk(page, 'celador');
  await page.getByRole('button', { name: /Presentar pruebas: el Copista/ }).click();
  await continueGame(page);
  assert(await page.evaluate(() => abbey.mystery.isFirstPartSolved()));
  await besideClue(page, 'mapa_biblioteca');
  await besideClue(page, 'tratado_prohibido');
  await combine(page, [/Recibo de aceite/, /Folio arrancado oculto/], 'ok');
  await besideClue(page, 'borrador_iluminador');
  await combine(page, [/Recibo de aceite/, /Borrador con trazos/], 'ok');
  await talk(page, 'prior');
  await page.getByRole('button', { name: /Entregar el folio/ }).click();
  await page.locator('#save-status').getByText('Partida guardada automáticamente.').waitFor();
  await continueGame(page);
  assert(await page.evaluate(() => abbey.mystery.isGrandMysterySolved()));
  assert.deepEqual(errors, []);
});

test('la escolta conserva su penalización al cambiar la hora y devuelve el control', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(5, false);
    abbey.switchFloor(1, 9.5, 7.5, false);
    const monk = abbey.monks.find((monk) => monk.def.id === 'celador');
    monk.floor = 1;
    monk.gx = 8.9;
    monk.gy = 7.5;
    monk.isSleeping = false;
    monk.resetAlert();
  });
  await page.waitForFunction(() => abbey.monks.some((monk) => monk.state === 'SOSPECHA'));
  await page.waitForFunction(() => abbey.monks.some((monk) => monk.state === 'ALERTA'));
  await page.locator('#btn-next-hour:disabled').waitFor({ state: 'attached' });
  assert.equal(await page.evaluate(() => {
    abbey.advanceLiturgicalSlot();
    return abbey.slotIndex;
  }), 5);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#notebook-modal').isVisible(), false);
  await page.evaluate(() => { abbey.slotElapsed = abbey.getCurrentSlotDurationSeconds() - 0.01; });
  await page.waitForFunction(() => abbey.slotIndex === 0);
  assert.equal(await page.evaluate(() => abbey.isEscortInProgress()), true);
  assert.equal(await page.evaluate(() => abbey.globalSuspicion), 25);
  await page.waitForFunction(() => !abbey.isEscortInProgress());
  assert.equal(await page.evaluate(() => abbey.globalSuspicion), 25);
  assert.equal(await page.locator('#btn-next-hour').isEnabled(), true);
  assert.equal((await saved(page)).world.globalSuspicion, 25);

  const blockedRoute = await page.evaluate(() => {
    abbey.switchFloor(1, 9.5, 7.5, false);
    const isWalkable = abbey.isTileWalkable;
    abbey.isTileWalkable = () => false;
    try {
      abbey.triggerEscort(abbey.monks.find((monk) => monk.def.id === 'celador'));
    } finally {
      abbey.isTileWalkable = isWalkable;
    }
    return { floor: abbey.currentFloor, gx: abbey.playerGx, gy: abbey.playerGy,
      active: abbey.isEscortInProgress(), suspicion: abbey.globalSuspicion };
  });
  assert.deepEqual(blockedRoute, { floor: 1, gx: 3, gy: 3, active: false, suspicion: 50 });
  await page.evaluate(() => abbey.switchFloor(0, 55.5, 23.5, false));
  await page.getByRole('button', { name: /Rezar hasta/ }).click();
  assert.equal(await page.evaluate(() => abbey.globalSuspicion), 35);
  assert.deepEqual(errors, []);
});

test('una escritura fallida se avisa y una ranura dañada se puede evitar', { timeout: 30_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    localStorage.setItem('misterio_abadia_save_v1_slot3', '{');
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'misterio_abadia_save_v1_auto') throw new DOMException('Cuota', 'QuotaExceededError');
      return write.call(this, key, value);
    };
  });
  await besideClue(page, 'nota_celda');
  await page.locator('#save-status.danger').getByText('No se pudo guardar la partida.').waitFor();
  assert(await page.evaluate(() => abbey.mystery.isDiscovered('nota_celda')));
  assert(!(await saved(page)).mystery.discoveredIds.includes('nota_celda'));
  await page.reload();
  await page.getByRole('button', { name: 'Cargar partida', exact: true }).click();
  const damaged = page.locator('.save-slot-card').filter({ hasText: 'Ranura III' });
  assert(await damaged.getByRole('button', { name: 'Cargar', exact: true }).isDisabled());
  assert.deepEqual(errors, []);
});

test('la Biblioteca comparte estado visual, paso y visión para llave, monje y deducción', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(1, false);
    for (const monk of abbey.monks) monk.floor = 1;
    abbey.playerKeys.add('llave_biblioteca');
    abbey.switchFloor(0, 66.5, 7.5, false);
  });
  const doorState = () => page.evaluate(() => {
    const door = abbey.doorLockGroups.find(({ id }) => id === 'biblioteca');
    const [tile] = door.tiles;
    return [door.isOpen, door.sprites[0].visible, abbey.isTileWalkable(0, tile.gx, tile.gy),
      abbey.isTileSolid(0, tile.gx, tile.gy), abbey.blocksSight(0, tile.gx, tile.gy)];
  });
  const closed = [false, true, false, true, true];
  const open = [true, false, true, false, false];
  assert.deepEqual(await doorState(), closed);
  await page.locator('#interact-prompt').getByText(/Abrir con llave: Puerta de la Biblioteca/).waitFor();
  await page.keyboard.press('e');
  assert.deepEqual(await doorState(), open);
  await page.locator('#interact-prompt').getByText(/Cerrar: Puerta de la Biblioteca/).waitFor();
  await page.keyboard.press('e');
  assert.deepEqual(await doorState(), closed);

  const threshold = await page.evaluate(() => {
    const door = abbey.doorLockGroups.find(({ id }) => id === 'biblioteca');
    const librarian = abbey.monks.find(({ def }) => def.id === 'bibliotecario');
    const copist = abbey.monks.find(({ def }) => def.id === 'copista');
    const [tile] = door.tiles;
    const authorized = abbey.isTileWalkableForMonk(0, tile.gx, tile.gy, librarian);
    const unauthorized = abbey.isTileWalkableForMonk(0, tile.gx, tile.gy, copist);
    abbey.playerKeys.clear();
    Object.assign(librarian, { floor: 0, gx: 66.5, gy: 7.5, isSleeping: false });
    abbey.updateDoorLocks(0);
    const followed = door.isOpen;
    librarian.floor = 1;
    abbey.switchFloor(0, 67.5, 7.5, false);
    abbey.updateDoorLocks(abbey.gameplay.doors.holdSeconds + 0.1);
    const occupied = door.isOpen && door.autoCloseTimer === 0;
    abbey.switchFloor(0, 68.5, 7.5, false);
    abbey.updateDoorLocks(0.05);
    return { authorized, unauthorized, followed, occupied };
  });
  assert.deepEqual(threshold, { authorized: true, unauthorized: false, followed: true, occupied: true });
  assert.deepEqual(await doorState(), closed);

  await page.evaluate(() => {
    abbey.mystery.discoverClue('cerradura_scriptorium');
    abbey.mystery.discoverClue('nota_claustro');
    abbey.combineClues('cerradura_scriptorium', 'nota_claustro');
    abbey.setLiturgicalSlot(2, false, false);
    abbey.updateDoorLocks(10);
  });
  assert.deepEqual(await doorState(), open);
  const gateStates = await page.evaluate(() => {
    const gate = abbey.doorLockGroups.find(({ id }) => id === 'cementerio');
    const state = () => [gate.isOpen, gate.sprites[0].visible, gate.openSprites[0].visible,
      abbey.isTileSolid(0, 8, 17), abbey.blocksSight(0, 8, 17)];
    abbey.switchFloor(0, 8.5, 17.5, false);
    const day = state();
    abbey.setLiturgicalSlot(4, false, false);
    const occupiedAtNight = state();
    abbey.switchFloor(0, 10.5, 17.5, false);
    abbey.updateDoorLocks(0.05);
    return [day, occupiedAtNight, state()];
  });
  assert.deepEqual(gateStates, [
    [true, false, true, false, false],
    [true, false, true, false, false],
    [false, true, false, true, false]
  ]);
  assert.deepEqual(errors, []);
});

test('el cono, el candil y la alerta respetan la puerta opaca', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  const observed = await page.evaluate(() => {
    const scene = abbey;
    const guard = scene.monks.find(({ def }) => def.id === 'celador');
    const door = scene.doorLockGroups.find(({ id }) => id === 'botica_norte');
    scene.setLiturgicalSlot(4, false);
    Object.assign(guard, { floor: 0, gx: 40.5, gy: 14.5, facingAngle: Math.PI / 2, isSleeping: false });
    scene.switchFloor(0, 40.5, 16.5, false);
    const ctx = scene.buildMonkContext(0);
    ctx.playerRestricted = true;
    ctx.playerInLight = true;
    let captures = 0;
    ctx.onSuspicionTriggered = () => {};
    ctx.onTriggerEscort = () => captures++;
    const sees = () => guard.canSeePoint(ctx.playerGx, ctx.playerGy, guard.getDetectionRange(ctx), ctx);
    const coneEdge = () => Math.max(...guard.computeVisionPolygon(ctx).map(({ gy }) => gy));
    const lightFloor = scene.getFloorState(0);
    const torches = lightFloor.torches;
    lightFloor.torches = [{ gx: 40.5, gy: 14.5, worldX: 832, worldY: 866, radius: 220 }];
    for (const monk of scene.monks) monk.carriesActiveLantern = false;
    scene.lanternOn = false;
    scene.setDoorGroupOpen(door, false, false);
    scene.updatePlayerIlluminationState();
    const closed = { sees: sees(), cone: coneEdge(), lit: scene.playerInLight };
    scene.setDoorGroupOpen(door, true, false);
    scene.updatePlayerIlluminationState();
    const opened = { sees: sees(), cone: coneEdge(), lit: scene.playerInLight };
    lightFloor.torches = torches;
    const shadow = guard.getDetectionRange({ ...ctx, playerInLight: false, playerLanternOn: false });
    scene.toggleLantern();
    scene.updatePlayerIlluminationState();
    const lantern = guard.getDetectionRange({ ...ctx, playerInLight: scene.playerInLight, playerLanternOn: true });
    guard.resetAlert();
    for (let i = 0; i < 10; i++) guard.update(0.05, 50, ctx);
    const warning = guard.state;
    for (let i = 0; i < 21; i++) guard.update(0.05, 50, ctx);
    const alert = guard.state;
    scene.setDoorGroupOpen(door, false, false);
    guard.update(0.05, 50, ctx);
    const lostContact = guard.state;
    Object.assign(guard, { floor: 1, gx: 4.5, gy: 1.5, facingAngle: 0 });
    const wallBlocked = !guard.canSeePoint(6.5, 1.5, 4.8, { ...ctx, playerFloor: 1 });
    const prior = scene.monks.find(({ def }) => def.id === 'prior');
    Object.assign(prior, { floor: 1, gx: 6.5, gy: 1.5, isSleeping: true });
    prior.resetAlert();
    const nightView = { ...ctx, playerFloor: 1, currentGameHour: 2, playerLanternOn: true };
    prior.update(0.05, 50, { ...nightView, playerGx: 4.75, playerGy: 1.5 });
    const sleptBehindWall = prior.isSleeping;
    prior.update(0.05, 50, { ...nightView, playerGx: 6.5, playerGy: 2.5 });
    const lanternWokePrior = !prior.isSleeping && prior.state === 'SOSPECHA';
    return { closed, opened, shadow, lantern, warning, alert, lostContact, captures,
      wallBlocked, sleptBehindWall, lanternWokePrior };
  });
  assert.equal(observed.closed.sees, false);
  assert.equal(observed.closed.lit, false);
  assert(observed.closed.cone < 15.01);
  assert.equal(observed.opened.sees, true);
  assert.equal(observed.opened.lit, true);
  assert(observed.opened.cone > 16.5);
  assert(observed.lantern > observed.shadow);
  assert.equal(observed.warning, 'SOSPECHA');
  assert.equal(observed.alert, 'ALERTA');
  assert.equal(observed.lostContact, 'SOSPECHA');
  assert.equal(observed.captures, 0);
  assert(observed.wallBlocked);
  assert(observed.sleptBehindWall);
  assert(observed.lanternWokePrior);
  assert.deepEqual(errors, []);
});

test('el jugador puede usar los dos tramos de escalera y la campana no recoloca monjes', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => abbey.switchFloor(0, 33.5, 2.5, false));
  await page.waitForTimeout(100);
  await clickTile(page, 32.5, 2.5);
  await page.waitForFunction(() => abbey.currentFloor === 1 && !abbey.stairTransitionActive);
  await clickTile(page, 3, 11.5);
  await page.waitForFunction(() => abbey.currentFloor === 0 && !abbey.stairTransitionActive);
  assert.equal(await page.locator('#btn-next-hour').isVisible(), false);
  assert.equal(await page.locator('#btn-toggle-clock').isVisible(), false);
  await page.keyboard.press('F1');
  await page.locator('#btn-toggle-clock').click();
  assert.equal(await page.evaluate(() => abbey.autoAdvance), false);
  await page.locator('#btn-toggle-clock').click();
  await page.locator('#btn-next-hour').waitFor();
  const changedWithoutJump = await page.evaluate(() => {
    const placement = () => abbey.monks.map(({ floor, gx, gy }) => [floor, gx, gy]);
    const before = JSON.stringify(placement());
    document.getElementById('btn-next-hour').click();
    return abbey.slotIndex === 1 && JSON.stringify(placement()) === before;
  });
  assert(changedWithoutJump);
  assert.deepEqual(errors, []);
});

test('el ciclo natural recorre las agendas de los 14 monjes y todos salen de la cama', { timeout: 90_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  const report = await page.evaluate(async () => {
    const { findGridPath } = await import('/src/game/pathfinding.ts');
    const scene = abbey;
    scene.sys.pause();
    scene.audio.setMuted(true);
    const slots = scene.getLightingSlots();
    const monks = scene.monks;
    const inaccessible = [];
    for (const door of scene.doorLockGroups) scene.setDoorGroupOpen(door, false, false);
    const anchors = [{ gx: 33.5, gy: 2.5 }, { gx: 3, gy: 11.5 }];
    let pairs = 0;
    let destinations = 0;
    for (const monk of monks) {
      const checkRoute = (point, tag) => {
        const floor = point.floor ?? 0;
        const { width, height } = scene.getFloorState(floor).data;
        const walkable = (x, y) => scene.isTileWalkableForMonk(floor, x, y, monk);
        if (!walkable(Math.floor(point.gx), Math.floor(point.gy)) ||
            !findGridPath(anchors[floor], point, width, height, walkable).length) {
          inaccessible.push([monk.def.id, tag, floor, point.gx, point.gy]);
        }
        destinations++;
      };
      for (const slot of slots) {
        const routine = monk.def.schedule[slot.id];
        if (!routine?.waypoints.length) inaccessible.push([monk.def.id, slot.id, 'sin agenda']);
        else routine.waypoints.forEach((point, index) => checkRoute(point, `${slot.id} ${index}`));
        pairs++;
      }
      if (monk.def.sleepWindow) checkRoute(monk.def.sleepWindow, 'cama');
    }

    const arrivals = new Set();
    const blocked = new Set();
    const slept = new Set();
    const leftBed = new Set();
    const floorChanges = new Map(monks.map((monk) => [monk.def.id, 0]));
    for (const monk of monks) {
      const moveToward = monk.moveToward;
      monk.moveToward = function (...args) {
        const result = moveToward.apply(this, args);
        const goal = this.shouldSleepAt(scene.getCurrentGameHour()) ? 'cama' : this.waypointIndex;
        const id = `${this.def.id} ${slots[scene.slotIndex].id} ${goal}`;
        if (result === 'arrived') arrivals.add(id);
        if (result === 'blocked') blocked.add(id);
        return result;
      };
    }
    const secret = scene.doorLockGroups.find(g => g.id === 'sala_secreta');
    const visits = [0, 0];
    const opens = new Set();
    let cycles = 0;
    const dt = 0.05;
    const twoDays = Math.ceil(48 * scene.lightingData.secondsPerGameHour / dt) + slots.length * 2;
    for (let tick = 0; cycles < 2 && tick < twoDays; tick++) {
      const floors = monks.map((monk) => monk.floor);
      const wasOpen = secret.isOpen;
      scene.updateDoorLocks(dt);
      if (slots[scene.slotIndex].id === 'sexta') {
        if (!wasOpen && secret.isOpen) visits[cycles]++;
        for (const door of scene.doorLockGroups) if (door.isOpen) opens.add(door.id);
      }
      scene.updateMonks(dt, 50, tick * 50);
      monks.forEach((monk, index) => {
        const id = monk.def.id;
        if (monk.floor !== floors[index]) floorChanges.set(id, floorChanges.get(id) + 1);
        if (monk.isSleeping) slept.add(id);
        const bed = monk.def.sleepWindow;
        if (slept.has(id) && !monk.isSleeping && !monk.shouldSleepAt(scene.getCurrentGameHour()) &&
            (monk.floor !== (bed.floor ?? 0) || Math.hypot(monk.gx - bed.gx, monk.gy - bed.gy) > 0.5)) {
          leftBed.add(id);
        }
      });
      const previousSlot = scene.slotIndex;
      scene.advanceLiturgicalClock(dt);
      if (scene.slotIndex < previousSlot) cycles++;
    }
    const missedDuringDay = [];
    for (const monk of monks) {
      for (const slot of slots.slice(0, 4)) {
        monk.def.schedule[slot.id].waypoints.forEach((_, index) => {
          const id = `${monk.def.id} ${slot.id} ${index}`;
          if (!arrivals.has(id)) missedDuringDay.push(id);
        });
      }
    }
    return { cycles, visits, opens: [...opens], pairs, destinations, inaccessible, blocked: [...blocked], missedDuringDay,
      slept: slept.size, leftBed: leftBed.size, floorChanges: Object.fromEntries(floorChanges) };
  });
  t.diagnostic(JSON.stringify(report));
  assert(report.visits.every(count => count >= 2));
  for (const id of ['calabozo', 'hospederia', 'celda_inquisidor', 'celda_cardenal']) assert(report.opens.includes(id));
  assert.equal(report.pairs, 84);
  assert.equal(report.cycles, 2);
  assert.deepEqual(report.inaccessible, []);
  assert.deepEqual(report.blocked, []);
  assert.deepEqual(report.missedDuringDay, []);
  assert.equal(report.slept, 14);
  assert.equal(report.leftBed, 14);
  assert.equal(Object.values(report.floorChanges).filter((changes) => changes > 0).length, 13);
  assert.deepEqual(errors, []);
});

test('el cuaderno permite leer, seleccionar, combinar y salir solo con teclado', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await besideClue(page, 'nota_celda');
  await besideClue(page, 'nota_claustro');
  await besideClue(page, 'cerradura_scriptorium');

  const active = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.dataset.entry);
  await page.keyboard.press('Tab');
  assert.equal(await active(), 'tab-clues');
  assert.equal(await page.locator('#notebook-case-title').textContent(), 'El intruso de Completas');
  await page.keyboard.press('Tab');
  assert.equal(await active(), 'nota_celda');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#notebook-entry-detail').textContent(), /Una nota breve escrita/);
  await page.keyboard.press('ArrowDown');
  assert.equal(await active(), 'nota_claustro');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  assert.equal(await active(), 'tab-clues');
  await page.keyboard.press('ArrowRight');
  assert.equal(await active(), 'tab-deductions');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await active(), 'nota_claustro');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await active(), 'cerradura_scriptorium');
  assert.equal(await page.locator('#deduction-pick-list [aria-pressed="true"]').count(), 2);
  await page.keyboard.press('Home');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await active(), 'btn-combine');
  await page.keyboard.press('Enter');
  await page.locator('#combine-feedback.ok').getByText(/Acceso saboteado/).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#notebook-modal').isVisible(), false);
  assert.equal(await active(), 'btn-open-notebook');
  assert.deepEqual(errors, []);
});

test('el inventario y los objetivos muestran solo el progreso de la partida cargada', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await besideClue(page, 'folio_iglesia');
  await page.evaluate(() => {
    abbey.playerKeys.add('llave_botica');
    abbey.saveToSlot('auto', false);
  });
  await continueGame(page);
  await page.setViewportSize({ width: 390, height: 740 });
  await page.keyboard.press('Tab');
  await page.locator('#tab-inventory').click();
  assert.match(await page.locator('#notebook-key-list').textContent(), /Llave de la Botica.*Puerta exterior de la Botica.*Puerta de la Botica/);
  assert.match(await page.locator('#notebook-object-list').textContent(), /Hoja recogida junto al altar.*Guardada/);
  await page.locator('#tab-objectives').click();
  assert.equal(await page.locator('#notebook-case-title').textContent(), 'El intruso de Completas');
  assert.equal(await page.locator('#notebook-history-list li').count(), 0);
  assert.equal(await page.evaluate(() => {
    const book = document.querySelector('.modal-notebook');
    return book.scrollWidth <= book.clientWidth + 1;
  }), true);
  await page.keyboard.press('Escape');
  assert.deepEqual(errors, []);
});

test('borrar, sobrescribir y sustituir el autoguardado requieren confirmación', { timeout: 45_000 }, async (t) => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => abbey.saveToSlot('slot1', false));
  const original = await saved(page, 'slot1');
  await besideClue(page, 'nota_celda');
  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-save').click();
  const slot = page.locator('[data-slot="slot1"]');
  const dialog = page.locator('#save-confirm-dialog');
  const confirmation = page.locator('#save-confirm-action');
  await slot.getByRole('button', { name: 'Sobrescribir' }).click();
  await dialog.waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Cancelar');
  assert.deepEqual(await saved(page, 'slot1'), original);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await saved(page, 'slot1'), original);
  await slot.getByRole('button', { name: 'Sobrescribir' }).click();
  await confirmation.click();
  await page.locator('#saveload-feedback').getByText(/Partida guardada correctamente/).waitFor();
  assert((await saved(page, 'slot1')).mystery.discoveredIds.includes('nota_celda'));

  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-load').click();
  await slot.getByRole('button', { name: 'Borrar', exact: true }).click();
  await page.keyboard.press('Enter');
  await dialog.waitFor({ state: 'hidden' });
  assert(await saved(page, 'slot1'));
  await slot.getByRole('button', { name: 'Borrar', exact: true }).click();
  await confirmation.click();
  await slot.getByText('Ranura vacía').waitFor();
  assert.equal(await saved(page, 'slot1'), null);

  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-title').click();
  const auto = await saved(page);
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.deepEqual(await saved(page), auto);
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await confirmation.click();
  await page.locator('#title-screen').waitFor({ state: 'hidden' });
  assert.deepEqual((await saved(page)).mystery.discoveredIds, []);
  assert.deepEqual(errors, []);
});

for (const path of ['/?mapa=original','/']) test(
  (path === '/' ? 'A.5.3.4.b · C3 · ' : '') + 'las declaraciones se contrastan por separado y la visita al altar no basta',
  { timeout: 100_000 }, async (t) => {
  const { page, errors } = await openGame(t,path);
  const ask = async (monk, name) => {
    await talk(page, monk);
    await page.getByRole('button', { name }).click();
    await page.locator('#btn-close-dialogue').click();
  };
  await besideClue(page, 'folio_iglesia');
  await continueGame(page);
  await besideClue(page, 'cirio_iglesia');
  await ask('copista', /Mostrar el cirio/);
  await continueGame(page);
  assert.deepEqual(await page.evaluate(() => abbey.mystery.getEntries().filter(e => e.kind === 'testimonio').map(e => e.id)), ['testimonio_cop_iglesia']);
  await besideClue(page, 'cerradura_scriptorium');
  await combine(page, [/Cerradura del Scriptorium/, /Cirio manchado/], 'ok');
  await combine(page, [/Acceso saboteado/, /Cirio manchado/], 'ok');
  await ask('copista', /Preguntar dónde estuvo/);
  await ask('celador', /Preguntar qué vio en su ronda/);
  await ask('copista', /Contrastar la ronda/);
  await combine(page, [/Admisión del Copista/, /Ronda nocturna/], 'ok');
  await talk(page, 'bibliotecario');
  await page.getByRole('button', { name: /Demostrar quién entró/ }).click();
  await continueGame(page);
  await besideClue(page, 'mapa_biblioteca');
  await besideClue(page, 'tratado_prohibido');
  await ask('monaguillo', /Preguntar por los oficios/);
  await combine(page, [/Aviso del Monaguillo/, /Folio arrancado oculto/], 'ok');
  await continueGame(page);
  await talk(page, 'prior');
  assert.equal(await page.getByRole('button', { name: /Entregar el folio/ }).count(), 0);
  await page.locator('#btn-close-dialogue').click();
  await ask('monaguillo', /Mostrar la hoja/);
  await ask('boticario', /Preguntar quién pidió/);
  await combine(page, [/Entregas del Boticario/, /El Monaguillo reconoce/], 'ok');
  await talk(page, 'prior');
  await page.getByRole('button', { name: /Entregar el folio/ }).click();
  await continueGame(page);
  assert(await page.evaluate(() => abbey.mystery.isGrandMysterySolved()));
  assert.deepEqual(errors, []);
});

test('un guardado antiguo reabre las acusaciones circulares sin inventar una coartada', async (t) => {
  const { page, errors } = await openGame(t);
  await besideClue(page, 'folio_iglesia');
  await page.evaluate(() => {
    const key = 'misterio_abadia_save_v1_auto';
    const old = JSON.parse(localStorage.getItem(key));
    old.mystery = {
      discoveredIds: ['folio_iglesia', 'mapa_biblioteca', 'tratado_prohibido', 'cirio_iglesia',
        'cerradura_scriptorium', 'ded_acceso_saboteado', 'testimonio_copista',
        'ded_culpable_copista', 'testimonio_monaguillo', 'ded_culpable_iluminador'],
      askedOptionIds: ['cop_iglesia', 'mon_misas', 'bib_acusar', 'pri_resolver_final'],
      resolvedOptionIds: ['bib_acusar', 'pri_resolver_final'], caseSolved: true, solvedBySpeaker: 'Prior'
    };
    localStorage.setItem(key, JSON.stringify(old));
  });
  await continueGame(page);
  await page.keyboard.press('Tab');
  const book = page.locator('#notebook-modal');
  await book.getByText('El Copista reconoce el cirio', { exact: true }).filter({ visible: true }).click();
  assert.match(await page.locator('#notebook-entry-detail').textContent(), /se me cayó en Vísperas/);
  assert.equal(await book.getByText('Coartada del Copista', { exact: true }).count(), 0);
  assert.equal(await page.locator('#notebook-case-title').textContent(), 'El intruso de Completas');
  const state = await page.evaluate(() => abbey.mystery.exportState());
  assert.deepEqual(state.resolvedOptionIds, []);
  assert(state.discoveredIds.includes('ded_indicio_intrusion'));
  assert(state.discoveredIds.includes('folio_iglesia'));
  assert.deepEqual(errors, []);
});

test('el vigor cambia el paso sin bloquear la marcha y la cama distingue siesta y sueño', async t => {
  const { page, errors } = await openGame(t);
  const speeds = await page.evaluate(() => {
    abbey.switchFloor(1, 1.5, 2.5, false);
    abbey.globalSuspicion = 100;
    return [45, 44, 20, 19, 0].map(value => {
      abbey.playerRest = value;
      return abbey.getFatigue().speed;
    });
  });
  assert.deepEqual(speeds, [1, .92, .92, .82, .82]);
  const stats = () => page.evaluate(() => [abbey.slotIndex, abbey.playerRest, abbey.globalSuspicion]);
  await page.locator('#pill-rest').filter({ hasText: /Agotado/ }).waitFor();
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.slotIndex === 1);
  assert.deepEqual(await stats(), [1, 35, 100]);
  assert.match(await page.innerText('#pill-rest'), /Cansado/);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.slotIndex === 2);
  assert.deepEqual(await stats(), [2, 70, 100]);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.slotIndex === 3);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.slotIndex === 0);
  assert.deepEqual(await stats(), [0, 100, 88]);
  assert.deepEqual(errors, []);
});

test('la espera no borra una captura y la oración permite volver a preguntar desde el máximo', async t => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    abbey.globalSuspicion = 100;
    abbey.switchFloor(0, 42.5, 2.5, false);
  });
  await page.getByRole('button', { name: /Esperar en el claustro/ }).click();
  assert.deepEqual(await page.evaluate(() => [abbey.playerRest, abbey.globalSuspicion]), [86, 100]);
  await page.evaluate(() => abbey.switchFloor(0, 55.5, 23.5, false));
  const pray = page.getByRole('button', { name: /Rezar hasta/ });
  await pray.click();
  assert.equal(await page.evaluate(() => abbey.globalSuspicion), 85);
  await pray.click();
  assert.equal(await page.evaluate(() => abbey.globalSuspicion), 70);
  await talk(page, 'celador');
  await page.getByRole('button', { name: /Preguntar qué vio en su ronda/ }).click();
  assert((await saved(page)).mystery.discoveredIds.includes('testimonio_celador'));
  assert.deepEqual(errors, []);
});

test('la maestra respeta las cerraduras especiales y la cámara permite salir sin llave', async t => {
  const { page, errors } = await openGame(t);
  const permissions = await page.evaluate(() => {
    abbey.playerKeys.add('llave_maestra');
    abbey.switchFloor(0, 82.5, 18.5, false);
    return abbey.doorLockGroups.filter(g => abbey.hasDoorKey(g)).map(g => g.id).sort();
  });
  assert.deepEqual(permissions, ['botica_ext', 'botica_norte', 'cementerio', 'hospederia', 'scriptorium']);
  const open = () => page.evaluate(() => abbey.doorLockGroups.find(g => g.id === 'sala_secreta').isOpen);
  await page.waitForFunction(() => abbey.nearbyInteraction?.id === 'sala_secreta');
  await page.keyboard.press('e');
  assert.equal(await open(), false);
  await page.evaluate(() => {
    abbey.playerKeys.clear();
    abbey.playerKeys.add('llave_sala_secreta');
  });
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.isTileWalkable(0, 82, 19));
  await page.waitForTimeout(300);
  await clickTile(page, 82.5, 20.75);
  await page.waitForFunction(() => abbey.playerGy > 20.45 && !abbey.activePath.length);
  await page.locator('#interact-prompt').getByText(/Cerrar: Puerta de la Sala Secreta/).waitFor();
  await page.keyboard.press('e');
  await page.waitForFunction(() => !abbey.isTileWalkable(0, 82, 19));
  await page.evaluate(() => abbey.playerKeys.clear());
  await page.locator('#interact-prompt').getByText(/pestillo interior/).waitFor();
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.isTileWalkable(0, 82, 19));
  await page.keyboard.down('w');
  await page.waitForFunction(() => abbey.playerGy < 19);
  await page.keyboard.up('w');
  assert.deepEqual(errors, []);
});

test('el menú pausa, la carga reanuda el reloj y copiar permite seguir la ronda de Sexta', async t => {
  const { page, errors } = await openGame(t);
  await page.keyboard.press('Escape');
  await page.locator('#pause-modal').waitFor();
  const elapsed = () => page.evaluate(() => abbey.slotElapsed);
  const paused = await elapsed();
  await page.waitForTimeout(300);
  assert.equal(await elapsed(), paused);
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(1, false);
    abbey.switchFloor(0, 60.5, 3.5, false);
    abbey.toggleAutoAdvance();
    abbey.saveToSlot('auto');
  });
  assert.equal((await saved(page)).world.autoAdvance, false);
  await continueGame(page);
  await page.waitForFunction(() => abbey.slotElapsed > 0 && abbey.autoAdvance);
  await page.getByRole('button', { name: /Copiar hasta Sexta/ }).click();
  assert.equal(await page.evaluate(() => abbey.slotIndex), 2);
  assert.equal(await page.locator('#btn-observe').isVisible(), false);
  assert.deepEqual(errors, []);
});


test('A.4.3 · el Prior sigue hacia la cama tras recargar la página en Chrome y la patrulla conserva su espera', async t => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    abbey.sys.pause();
    abbey.setLiturgicalSlot(4, false, true, true, 59.95);
    for (let i = 0; i < 38; i++) {
      abbey.advanceLiturgicalClock(0.05);
      abbey.updateDoorLocks(0.05);
      abbey.updateMonks(0.05, 50, i * 50);
    }
    abbey.saveToSlot('slot1');
  });
  const first = await saved(page, 'slot1');
  const prior = first.simulation.monks.find(m => m.id === 'prior');
  assert(prior.headingToBed && !prior.isSleeping && prior.floor === 0 && prior.path.length > 0);
  await page.reload();
  await page.waitForFunction(() => window.abbey?.playerSprite);
  await page.evaluate(() => abbey.sys.pause());
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  const resumed = await page.evaluate(() => abbey.exportSaveData('slot1'));
  for (const key of ['world', 'player', 'simulation', 'mystery']) assert.deepEqual(resumed[key], first[key]);
  const result = await page.evaluate(() => {
    const prior = abbey.monks.find(m => m.def.id === 'prior');
    const guard = abbey.monks.find(m => m.def.id === 'celador');
    const tick = n => {
      for (let i = 0; i < n; i++) {
        abbey.updateDoorLocks(0.05);
        abbey.updateMonks(0.05, 50, i * 50);
      }
    };
    tick(10);
    const moving = prior.capture();
    for (let i = 0; i < 2400 && !prior.isSleeping; i++) tick(1);
    const sleeping = prior.capture();
    abbey.saveToSlot('slot2');
    abbey.setLiturgicalSlot(0, false);
    tick(35);
    const waiting = guard.capture();
    abbey.saveToSlot('slot3');
    abbey.loadFromSlot('slot2');
    const asleepAgain = prior.capture();
    abbey.loadFromSlot('slot3');
    const restored = guard.capture();
    tick(50);
    const patrol = guard.capture();
    abbey.saveToSlot('slot3');
    abbey.loadFromSlot('slot1');
    const back = prior.capture();
    abbey.loadFromSlot('slot3');
    const resumed = guard.capture();
    tick(12);
    return { moving, sleeping, asleepAgain, waiting, restored, patrol, resumed, back, next: guard.capture() };
  });
  assert.notDeepEqual([result.moving.gx, result.moving.gy], [prior.gx, prior.gy]);
  assert(result.sleeping.isSleeping && result.sleeping.floor === 1);
  assert.deepEqual(result.asleepAgain, result.sleeping);
  assert.deepEqual(result.back, prior);
  assert(result.waiting.waitTimer > 0);
  assert.deepEqual(result.waiting, result.restored);
  assert(result.patrol.path.length > 0);
  assert.deepEqual(result.patrol, result.resumed);
  assert.notDeepEqual([result.next.gx, result.next.gy], [result.patrol.gx, result.patrol.gy]);
  assert.deepEqual(await saved(page, 'slot1'), first);
  assert.deepEqual(errors, []);
});

test('A.4.3 · vigilancia, alerta y escolta se reanudan con una sola penalización', async t => {
  const { page, errors } = await openGame(t);
  const result = await page.evaluate(() => {
    abbey.sys.pause();
    abbey.setLiturgicalSlot(5, false);
    abbey.switchFloor(1, 9.5, 7.5, false);
    const m = abbey.monks.find(m => m.def.id === 'celador');
    Object.assign(m, { floor: 1, gx: 8.9, gy: 7.5, isSleeping: false });
    const check = () => {
      const before = abbey.exportSaveData('slot1');
      abbey.saveToSlot('slot1');
      abbey.startNewGame();
      if (!abbey.loadFromSlot('slot1')) throw Error('Carga fallida en ' + before.simulation.monks[2].state);
      return JSON.stringify(before.simulation) === JSON.stringify(abbey.exportSaveData('slot1').simulation);
    };
    const step = () => m.update(0.05, 50, abbey.buildMonkContext(0));
    for (let i = 0; i < 12; i++) step();
    const suspicion = m.state === 'SOSPECHA' && m.alertMeter > 0 && check();
    for (let i = 0; i < 40 && m.state !== 'ALERTA'; i++) step();
    const alert = m.state === 'ALERTA' && check();
    for (let i = 0; i < 20 && !abbey.escortMonk; i++) step();
    const auto = abbey.loadFromSlot('auto') && !!abbey.escortMonk;
    abbey.updateEscortSequence(0.05, 50);
    step();
    const escort = !!abbey.escortMonk && check();
    for (let i = 0; i < 1600 && abbey.escortMonk; i++) {
      abbey.updateEscortSequence(0.05, 50);
      step();
    }
    return { suspicion, alert, auto, escort, done: !abbey.escortMonk, cooldown: abbey.escortCooldown > 0 && check(),
      penalty: abbey.globalSuspicion };
  });
  assert.deepEqual(result, { suspicion: true, alert: true, auto: true, escort: true, done: true, cooldown: true, penalty: 25 });
  assert.deepEqual(errors, []);
});


test('A.4.3 · cierre automático a mitad de tiempo, apertura manual y pestillo interior', async t => {
  const { page, errors } = await openGame(t);
  const states = await page.evaluate(() => {
    abbey.sys.pause();
    abbey.setLiturgicalSlot(1, false);
    abbey.switchFloor(0, 66.5, 7.5, false);
    const door = abbey.doorLockGroups.find(d => d.id === 'biblioteca');
    const secret = abbey.doorLockGroups.find(d => d.id === 'sala_secreta');
    const librarian = abbey.monks.find(m => m.def.id === 'bibliotecario');
    const status = () => [door.isOpen, door.autoCloseTimer, door.sprites[0].visible,
      abbey.isTileWalkable(0, 67, 7), abbey.isTileSolid(0, 67, 7), abbey.blocksSight(0, 67, 7)];
    Object.assign(librarian, { floor: 0, gx: 66.5, gy: 7.5 });
    abbey.updateDoorLocks(0);
    Object.assign(librarian, { gx: 56.5, gy: 2.2 });
    const half = abbey.gameplay.doors.holdSeconds / 2;
    abbey.updateDoorLocks(half);
    abbey.saveToSlot('slot1');
    abbey.updateDoorLocks(half);
    abbey.playerKeys.add('llave_biblioteca');
    abbey.interactWithDoor(door);
    abbey.saveToSlot('slot2');
    abbey.loadFromSlot('slot1');
    const automatic = status();
    abbey.updateDoorLocks(half - 0.1);
    const stillOpen = door.isOpen;
    abbey.updateDoorLocks(0.11);
    const closed = status();
    abbey.loadFromSlot('slot2');
    abbey.updateDoorLocks(50);
    const manual = status();
    abbey.switchFloor(0, 82.5, 20.75, false);
    abbey.interactWithDoor(secret);
    abbey.updateDoorLocks(half);
    abbey.saveToSlot('slot3');
    abbey.loadFromSlot('slot1');
    abbey.loadFromSlot('slot3');
    const bolt = secret.autoCloseTimer;
    abbey.updateDoorLocks(half);
    return { automatic, stillOpen, closed, manual, bolt, locked: !secret.isOpen, half };
  });
  const open = [true, states.half, false, true, false, false];
  assert.deepEqual(states.automatic, open);
  assert(states.stillOpen);
  assert.deepEqual(states.closed, [false, 0, true, false, true, true]);
  open[1] = null;
  assert.deepEqual(states.manual, open);
  assert.equal(states.bolt, states.half);
  assert(states.locked);
  assert.deepEqual(errors, []);
});

test('A.4.3 · una transición guarda al desembarcar y no rebota al cargar', async t => {
  const { page, errors } = await openGame(t);
  const message = await page.evaluate(() => {
    abbey.switchFloor(0, 33.5, 2.5, false);
    abbey.startStairTransition(abbey.mapData.stairs.find(s => s.fromFloor === 0));
    abbey.saveToSlot('slot1');
    return abbey.saveStatus.message;
  });
  assert.match(message, /pendiente/);
  await page.waitForFunction(() => !abbey.stairTransitionActive);
  const data = await saved(page, 'slot1');
  assert.equal(data.player.floor, 1);
  assert(data.simulation.stairAutoRearmNeeded);
  assert(await page.evaluate(() => {
    if (!abbey.loadFromSlot('slot1')) return false;
    abbey.checkAutoStairTransition(true);
    return !abbey.stairTransitionActive && abbey.currentFloor === 1;
  }));
  assert.deepEqual(errors, []);
});

test('A.4.3 · migra v1 sin sobrescribir y rechaza v2 incompleta sin tocar el mundo', async t => {
  const { page, errors } = await openGame(t);
  const report = await page.evaluate(() => {
    abbey.sys.pause();
    const prefix = 'misterio_abadia_save_v1_';
    const old = abbey.exportSaveData('slot1');
    old.version = 1;
    delete old.simulation;
    delete old.player.keys;
    Object.assign(old.world, { slotIndex: 4, slotElapsed: 1.5 * abbey.lightingData.secondsPerGameHour, globalSuspicion: 25 });
    old.player.rest = 63;
    old.mystery.discoveredIds = ['nota_celda'];
    localStorage.setItem(prefix + 'slot1', JSON.stringify(old));
    if (!abbey.loadFromSlot('slot1')) throw Error('v1');
    abbey.saveToSlot('slot2');
    const current = abbey.exportSaveData('slot2');
    const rejected = [
      s => s.monks.pop(), s => s.monks[0].path = [[999, 2]], s => s.monks[1].waitTimer = null,
      s => s.monks[1].state = 'ESCOLTA', s => s.doors[0].timer = -2, s => s.doors.pop()
    ].every(damage => {
      const bad = structuredClone(current);
      damage(bad.simulation);
      bad.player.rest = 1;
      localStorage.setItem(prefix + 'slot3', JSON.stringify(bad));
      return !abbey.loadFromSlot('slot3') && abbey.playerRest === 63 &&
        JSON.stringify(abbey.exportSaveData('slot2').simulation) === JSON.stringify(current.simulation);
    });
    return { rejected, original: localStorage.getItem(prefix + 'slot1') === JSON.stringify(old),
      migrated: abbey.loadFromSlot('slot2'), prior: abbey.monks.find(m => m.def.id === 'prior').isSleeping };
  });
  assert.deepEqual(report, { rejected: true, original: true, migrated: true, prior: true });
  const data = await saved(page, 'slot2');
  assert.equal(data.version, 2);
  assert.deepEqual(data.player.keys, []);
  assert.equal(data.player.rest, 63);
  assert.equal(data.world.slotElapsed, await page.evaluate(()=>1.5 * abbey.lightingData.secondsPerGameHour));
  assert.equal(data.world.globalSuspicion, 25);
  assert(data.mystery.discoveredIds.includes('nota_celda'));
  assert.deepEqual(errors, []);
});


test('A.4.3 · las seis franjas admiten guardados repetidos sin perder rutinas ni atascar monjes', { timeout: 90_000 }, async t => {
  const { page, errors } = await openGame(t);
  const report = await page.evaluate(() => {
    abbey.sys.pause();
    abbey.audio.setMuted(true);
    const slept = new Set();
    const woke = new Set();
    const slots = new Set();
    let count = 0;
    let maxBytes = 0;
    const dayTicks = Math.ceil(25 * abbey.lightingData.secondsPerGameHour / .05);
    for (let tick = 0; tick < dayTicks; tick++) {
      const slot = abbey.slotIndex;
      abbey.updateDoorLocks(0.05);
      abbey.updateMonks(0.05, 50, tick * 50);
      if (tick % 200 === 0 || !slots.has(slot)) {
        slots.add(slot);
        const snapshot = () => JSON.stringify(abbey.exportSaveData('slot3').simulation);
        const before = snapshot();
        if (!abbey.saveToSlot('slot3', false) || !abbey.loadFromSlot('slot3') || snapshot() !== before) {
          throw Error('Discrepancia en franja ' + slot + ', paso ' + tick);
        }
        count++;
        maxBytes = Math.max(maxBytes, new Blob([localStorage.getItem('misterio_abadia_save_v1_slot3')]).size);
      }
      for (const m of abbey.monks) {
        if (m.isSleeping) slept.add(m.def.id);
        else if (slept.has(m.def.id) && !m.shouldSleepAt(abbey.getCurrentGameHour())) woke.add(m.def.id);
      }
      abbey.advanceLiturgicalClock(0.05);
      if (abbey.slotIndex < slot && woke.size === abbey.monks.length) break;
    }
    return { slots: slots.size, count, maxBytes, slept: slept.size, woke: woke.size };
  });
  t.diagnostic(JSON.stringify(report));
  assert.equal(report.slots, 6);
  assert(report.count >= 72);
  assert.equal(report.slept, 14);
  assert.equal(report.woke, 14);
  assert.deepEqual(errors, []);
});

test('A.4.4 · Álvar oye las dos versiones de Lope y sigue el folio hasta su entrega', { timeout: 90000 }, async t => {
  const { page, errors } = await openGame(t);
  const close = () => page.locator('#btn-close-dialogue').click();
  const reply = () => page.locator('#dialogue-text').textContent();
  const ask = name => page.getByRole('button', { name }).click();
  await besideClue(page, 'folio_iglesia');
  await talk(page, 'iluminador');
  assert.match(await reply(), /azul/);
  await ask(/Mostrar el folio/);
  assert.match(await reply(), /no he robado/);
  await close();
  await talk(page, 'iluminador');
  assert.match(await reply(), /No vuelvas/);
  await close();
  await talk(page, 'copista');
  assert.match(await page.locator('#dialogue-speaker').textContent(), /Lope de Toro/);
  await ask(/Preguntar dónde estuvo/);
  assert.match(await reply(), /rezando/);
  await close();
  await talk(page, 'celador');
  await ask(/Preguntar qué vio/);
  await close();
  await talk(page, 'copista');
  await ask(/Contrastar la ronda/);
  assert.match(await reply(), /Entré en el Scriptorium/);
  assert.doesNotMatch(await page.locator('#dialogue-options').textContent(), /dónde estuvo|qué buscaba/);
  await close();
  await talk(page, 'copista');
  assert.match(await reply(), /Sí, entré/);
  await ask(/cómo abrió/);
  await close();
  await combine(page, [/Admisión del Copista/, /Ronda nocturna/], 'ok');
  await talk(page, 'bibliotecario');
  assert.match(await reply(), /cinta/);
  await ask(/Demostrar quién/);
  await close();
  await talk(page, 'bibliotecario');
  assert.match(await reply(), /descansar a Lope/);
  await close();
  await talk(page, 'copista');
  await ask(/qué buscaba/);
  assert.match(await reply(), /ya estaba roto/);
  await close();
  await talk(page, 'prior');
  assert.match(await reply(), /parte de la entrada/);
  await close();
  for (const id of ['mapa_biblioteca','tratado_prohibido','lacre_botica','borrador_iluminador']) await besideClue(page,id);
  await combine(page, [/Recibo de aceite/, /Borrador con trazos/], 'ok');
  await talk(page, 'prior');
  await ask(/Entregar el folio/);
  assert.match(await reply(), /Has cumplido, Álvar/);
  assert.doesNotMatch(await page.locator('#dialogue-options').textContent(), /Informar|Entregar/);
  await close();
  await continueGame(page);
  for (const [id, greeting] of [['prior',/bajo llave/],['iluminador',/Gonzalo ya tiene/],['bibliotecario',/coser/],['copista',/copiando/]]) {
    await talk(page,id);
    assert.match(await reply(), greeting);
    assert.doesNotMatch(await page.locator('#dialogue-options').textContent(), /Mostrar el folio|Entregar|dónde estuvo/);
    await close();
  }
  assert.deepEqual(errors, []);
});

test('A.4.4 · partidas v1 y v2 conservan identidad, coartada y confesión sin añadir respuestas', async t => {
  const { page, errors } = await openGame(t);
  const reports = await page.evaluate(() => {
    abbey.sys.pause();
    return [1,2].map(version => {
      const save = abbey.exportSaveData('slot1');
      save.version = version;
      if (version === 1) { delete save.simulation; delete save.player.keys; }
      save.mystery.askedOptionIds = ['cop_horarios','cel_ronda','cop_ronda','cel_acusar'];
      save.mystery.discoveredIds = ['folio_iglesia','testimonio_copista','testimonio_cop_ronda','testimonio_celador','ded_culpable_copista','testimonio_prior'];
      save.mystery.resolvedOptionIds = ['cel_acusar'];
      save.mystery.caseSolved = true;
      save.mystery.solvedBySpeaker = 'Celador';
      localStorage.setItem('misterio_abadia_save_v1_slot1', JSON.stringify(save));
      if (!abbey.loadFromSlot('slot1')) throw Error('Carga v' + version);
      return [abbey.monks.find(m => m.def.id === 'copista').def.name, abbey.mystery.isFirstPartSolved(),
        abbey.mystery.getEntries().map(e => e.id).sort()];
    });
  });
  for (const report of reports) assert.deepEqual(report, ['Fray Lope de Toro (Copista)',true,
    ['ded_culpable_copista','folio_iglesia','testimonio_celador','testimonio_cop_ronda','testimonio_copista']]);
  assert.deepEqual(errors, []);
});

test('A.4.4 · F1 permite examinar los indicios sin inventar declaraciones', async t => {
  const { page, errors } = await openGame(t);
  const unlock = page.locator('#btn-unlock-clues');
  if (!await unlock.isVisible()) await page.keyboard.press('F1');
  await unlock.click();
  const entries = await page.evaluate(() => abbey.mystery.getEntries());
  assert(entries.some(e => e.id === 'folio_iglesia'));
  assert(!entries.some(e => e.kind === 'testimonio'));
  assert.deepEqual(errors, []);
});

test('A.5.1 · recorte compartido, recuperación y escaleras sin fundir al novicio', async t => {
  const { page, errors } = await openGame(t);
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(2, false);
    abbey.switchFloor(0, 71.5, 2.5, false);
  });
  await page.keyboard.down('s');
  await page.waitForFunction(() => abbey.playerGy >= 3.72);
  await page.keyboard.up('s');
  await page.waitForTimeout(200);
  const contact = await page.evaluate(() => {
    const player = abbey.playerSprite;
    const shelves = [...abbey.cutaway.active].filter(([, cut]) => cut.original.key.startsWith('bookshelf'));
    return shelves.map(([sprite, cut]) => {
      const x = Math.round(player.x - sprite.x + sprite.displayOriginX);
      const y = Math.round(player.y - sprite.y + sprite.displayOriginY);
      const alpha = (dx, dy) => cut.canvas.context.getImageData(x + dx, y + dy, 1, 1).data[3];
      return {
        covered: Math.max(...[-6, 0, 6].flatMap(dx => [-29, -16, 0].map(dy => alpha(dx, dy)))),
        base: cut.canvas.context.getImageData(32, 99, 1, 1).data[3]
      };
    });
  });
  assert(contact.length >= 2);
  assert(contact.every(s => s.covered < 40 && s.base > 200), JSON.stringify(contact));

  await page.keyboard.down('w');
  await page.waitForFunction(() => abbey.playerGy < 1.5);
  await page.keyboard.up('w');
  await page.evaluate(() => {
    abbey.switchFloor(0, 34.5, 2.5, false);
    window.opacity = [];
    abbey.events.on('postupdate', () => {
      if (abbey.stairTransitionActive) opacity.push(abbey.playerSprite.alpha);
    });
  });
  await page.waitForFunction(() => ![...abbey.cutaway.active.values()].some(c => c.original.key.startsWith('bookshelf')));
  for (const [key, floor] of [['a', 1], ['d', 0]]) {
    await page.keyboard.down(key);
    await page.waitForFunction(() => abbey.stairTransitionActive);
    await page.keyboard.up(key);
    await page.waitForFunction(f => abbey.currentFloor === f && !abbey.stairTransitionActive, floor);
    assert(await page.evaluate(() => opacity.length > 0 && opacity.splice(0).every(a => a === 1)));
    if (floor === 1) {
      await page.keyboard.down('a');
      await page.waitForFunction(() => !abbey.stairAutoRearmNeeded);
      await page.keyboard.up('a');
    }
  }
  assert.deepEqual(errors, []);
});

test('A.5.2 · cámara, clics, rueda en menús y preferencia entre sesiones', async t => {
  const { page, errors } = await openGame(t);
  const zoom = () => page.evaluate(() => abbey.cameras.main.zoom);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.waitForFunction(() => abbey.cameras.main.width === 1366);
  assert.equal(await zoom(), 3);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 100);
  await page.waitForFunction(() => abbey.cameras.main.zoom === 2);
  for (const z of [2, 3, 4]) {
    if (z === 3) await page.locator('#zoom-in').click();
    if (z === 4) await page.keyboard.press('NumpadAdd');
    assert.equal(await zoom(), z);
    await page.evaluate(() => abbey.switchFloor(0, 71.5, 2.5, false));
    await page.waitForFunction(() => abbey.libraryShade.image.visible && abbey.cameras.main.midPoint.x === abbey.playerSprite.x);
    await page.mouse.click(683 + 170 * z, 384);
    assert.equal(await page.evaluate(() => abbey.activePath.length), 0);
    await page.mouse.click(683 - 32 * z, 384 + 28 * z);
    await page.waitForFunction(() => abbey.playerGy > 3.35 && !abbey.activePath.length);
    assert(Math.abs(await page.evaluate(() => abbey.playerGx) - 71.5) < 0.1);
  }
  await page.keyboard.press('-');
  assert.equal(await zoom(), 3);
  await page.keyboard.press('Tab');
  await page.locator('#notebook-modal').waitFor();
  await page.mouse.wheel(0, -150);
  await page.keyboard.press('NumpadAdd');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-resume').waitFor();
  await page.mouse.wheel(0, -150);
  await page.keyboard.press('Escape');
  assert.equal(await zoom(), 3);
  await page.locator('#zoom-out').click();
  await page.reload();
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite);
  assert.equal(await zoom(), 2);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForFunction(() => abbey.cameras.main.width === 1920);
  assert.equal(await zoom(), 3);
  assert.equal(await page.locator('#zoom-level').innerText(), 'Alejado');
  assert.deepEqual(errors, []);
});

test('A.5.3.4.a · C3, plantas, puertas, escaleras, cámara y partidas', async t => {
  const { page, errors } = await openGame(t, '/');
  const capture = async name => {
    if (!process.env.C3_SHOTS) return;
    await page.waitForTimeout(500);
    await page.screenshot({path: process.env.C3_SHOTS + '/' + name + '.png'});
  };
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(2, false, true);
    abbey.autoAdvance = false;
  });
  await capture('01-celda');
  for (const id of [0,2,1]) {
    await page.keyboard.press('F1');
    await page.locator('#btn-floor-' + id).click();
    await page.waitForFunction(i => abbey.currentFloor === i, id);
    await page.locator('#chk-collisions').check();
    if (id === 2) await capture('02-panel');
    await page.locator('#chk-collisions').uncheck();
    await page.keyboard.press('F1');
  }
  const report = await page.evaluate(async () => {
    const s = abbey;
    const {findGridPath} = await import('/src/game/pathfinding.ts');
    const {readSaveSlot} = await import('/src/game/SaveManager.ts');
    const {zoneAt} = await import('/src/game/abbeyMap.ts');
    localStorage.setItem('misterio_abadia_save_v1_slot1','original');
    s.teleportTo('coro');
    s.saveToSlot('slot1');
    const data = readSaveSlot('slot1');
    if (data?.player.floor !== 2 || localStorage.getItem('misterio_abadia_save_v1_slot1') !== 'original')
      throw Error('guardado C3');
    s.teleportTo('claustro');
    if (!s.loadFromSlot('slot1') || s.currentFloor !== 2) throw Error('restaurar coro');
    delete data.layout;
    localStorage.setItem('misterio_abadia_c3_v1_slot1',JSON.stringify(data));
    if (readSaveSlot('slot1')) throw Error('carga incompatible');
    const study = s.doorLockGroups.filter(g => g.masterGroup === 'scriptorium');
    if (study.length !== 5) throw Error('Accesos del Scriptorium');
    for (const door of study) s.setDoorGroupOpen(door,false,false);
    s.setDoorGroupOpen(study[0],true,false);
    if (study.slice(1).some(d => !s.isTileSolid(d.floor,d.tiles[0].gx,d.tiles[0].gy)))
      throw Error('Se abrieron varios accesos con una sola acción');
    let doors = 0, rooms = 0, cells = 0;
    for (const group of s.doorLockGroups) {
      for (const open of [false,true]) {
        s.setDoorGroupOpen(group,open,false);
        for (const p of group.tiles) {
          if (s.isTileSolid(group.floor,p.gx,p.gy) === open ||
            s.blocksSight(group.floor,p.gx,p.gy) !== (!open && group.opaque)) throw Error(group.id);
          if (open) doors++;
        }
      }
    }
    const counts = [];
    // Avanzar la locomoción real en pasos fijos sin emitir cientos de pisadas.
    const playStep = s.audio.playFootstep;
    s.audio.playFootstep = () => {};
    for (const f of s.mapData.floors) {
      // La planta 6 está sellada: no tiene escalera activa. Su única entrada
      // de pruebas es el destino de F1, desde donde se comprueba la nave.
      const stair = s.mapData.stairs.find(st => st.fromFloor === f.id);
      const tp = f.id === 6 ? s.mapData.teleports.torre_camara_seshat : null;
      const start = stair ? { gx: stair.fromGx, gy: stair.fromGy } : tp ? { gx: tp.gx, gy: tp.gy } : null;
      if (!start) throw Error('Planta sin entrada de prueba ni escalera activa: ' + f.id);
      const walk = (x,y) => !s.isTileSolid(f.id,x,y);
      const queue = [[Math.floor(start.gx), Math.floor(start.gy)]], visited = new Set();
      for (const [x,y] of queue) {
        const key = y*f.width+x;
        if (!walk(x,y) || visited.has(key)) continue;
        visited.add(key);
        queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
      }
      counts.push(visited.size);
      for (let y=0;y<f.height;y++) for (let x=0;x<f.width;x++) {
        const pass = f.floorRows[y][x] !== '.' && '.<>'.includes(f.structureRows[y][x]);
        if (pass && !zoneAt(f,x+.5,y+.5) && !f.doors.some(d => d.gx===x && d.gy===y)) throw Error('Sin zona '+[f.id,x,y]);
        if (pass !== visited.has(y*f.width+x) || pass !== walk(x,y)) throw Error([f.id,x,y].join());
      }
      for (const z of f.zones) {
        if (z.label.startsWith('Celda ·')) {
          if (Math.ceil(z.maxGx-z.minGx)!==5 || Math.ceil(z.maxGy-z.minGy)!==5) throw Error(z.label);
          cells++;
        }
        const target = s.mapData.teleports[z.id];
        if (!target) continue;
        const path = findGridPath({gx:start.gx,gy:start.gy},target,f.width,f.height,walk);
        if (!path.length || !visited.has(Math.floor(target.gy)*f.width+Math.floor(target.gx))) throw Error(z.id);
        s.switchFloor(f.id,start.gx,start.gy,false);
        s.activePath = path;
        for (let tick=0; s.activePath.length && tick<2500; tick++) s.updateMovement(.025,25);
        if (s.activePath.length || Math.hypot(s.playerGx-target.gx,s.playerGy-target.gy)>.09)
          throw Error('Ruta interrumpida en '+z.id);
        s.updateZoneDetection(false);
        if (s.currentZoneId !== z.id) throw Error(z.id+' -> '+s.currentZoneId);
        rooms++;
      }
    }
    s.audio.playFootstep = playStep;
    return {doors, rooms, cells, counts};
  });
  // A.6.6: se suman la Cámara de Seshat (180 losas transitables desde su
  // entrada de pruebas, sin escalera activa) y un destino de F1 (54→55).
  assert.deepEqual(report,{doors:56,rooms:55,cells:13,counts:[2794,466,196,207,232,234,180]});
  await page.reload();
  await page.getByRole('button',{name:'Nueva partida'}).click();
  await page.locator('#save-confirm-action').click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen);
  // Pared al sur de la celda, a una losa de la puerta.
  await page.keyboard.down('s');
  await page.waitForFunction(() => abbey.playerGy > 6.7);
  await page.waitForTimeout(300);
  await page.keyboard.up('s');
  assert(await page.evaluate(() => abbey.playerGy < 6.74 && abbey.cutaway.active.size > 0));
  await capture('05-recorte');
  await page.keyboard.down('a');
  await page.waitForFunction(() => abbey.playerGx <= 26.65);
  await page.keyboard.up('a');
  await page.keyboard.down('s');
  await page.waitForFunction(() => abbey.currentZoneId === 'dormitorio');
  await page.keyboard.up('s');
  await capture('06-galeria');
  for (let j=0;j<6;j++) {
    const dest = await page.evaluate(j => {
      const s=abbey, st=s.mapData.stairs[j];
      s.switchFloor(st.fromFloor,st.fromGx,st.fromGy-1.6,false);
      return st.toFloor;
    },j);
    await page.keyboard.down('s');
    await page.waitForFunction(() => abbey.stairTransitionActive);
    await page.keyboard.up('s');
    await page.waitForFunction(d => abbey.currentFloor===d && !abbey.stairTransitionActive,dest);
    await page.waitForFunction(() => Math.abs(abbey.cameras.main.midPoint.x-abbey.playerSprite.x)<2);
    if (j===0) await capture('03-rellano');
    if (j===5) await capture('04-servicio');
  }
  const threshold = await page.evaluate(() => {
    const group = abbey.doorLockGroups.find(g => g.id === 'archivo_reservado');
    const {gx,gy} = group.tiles[0];
    abbey.switchFloor(group.floor,gx-.5,gy+.5,false);
    return {gx,gy};
  });
  await page.keyboard.down('d');
  await page.waitForTimeout(500);
  await page.keyboard.up('d');
  assert(await page.evaluate(x => abbey.playerGx <= x-.26,threshold.gx));
  await page.evaluate(() => abbey.playerKeys.add('llave_biblioteca'));
  await page.keyboard.press('e');
  await page.keyboard.down('d');
  await page.waitForFunction(() => abbey.currentZoneId === 'torre_archivo');
  await page.keyboard.up('d');
  await page.evaluate(() => { abbey.setLiturgicalSlot(2,false,true); abbey.teleportTo('claustro'); });
  const zooms = new Set();
  for (const [level,zone] of [[0,'claustro'],[1,'coro'],[2,'aula_lectura'],[0,'torre_vestibulo'],[1,'torre_archivo']]) {
    await page.evaluate(([n,z]) => {abbey.teleportTo(z);abbey.changeZoom(n-abbey.cameraLevel)},[level,zone]);
    await page.waitForFunction(n => abbey.cameraLevel===n && Math.abs(abbey.cameras.main.midPoint.x-abbey.playerSprite.x)<2,level);
    zooms.add(await page.evaluate(() => abbey.cameras.main.zoom));
    await capture(zone);
  }
  assert.equal(zooms.size,3);
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.b · C3, catorce inspecciones, prueba documental y entrega tras recargar', async t => {
  const { page, errors } = await openGame(t, '/');
  const ask = async (id, label) => {
    await talk(page,id);
    await page.getByRole('button',{name:label}).click();
    await page.locator('#btn-close-dialogue').click();
  };
  const solved = () => page.evaluate(() => [abbey.mystery.isFirstPartSolved(),abbey.mystery.isGrandMysterySolved()]);
  await page.evaluate(() => {
    abbey.setLiturgicalSlot(1,false,true);
    abbey.switchFloor(1,26.5,3.5,false);
  });
  await page.keyboard.press('e');
  await page.locator('#btn-close-clue').click();
  assert(await page.evaluate(() => abbey.mystery.isDiscovered('nota_celda')));
  const ids = await page.evaluate(() => abbey.mystery.getInspectables().map(p => p.id));
  assert.equal(ids.length,14);
  for (const id of ids.filter(id => id !== 'nota_celda')) {
    await besideClue(page,id);
    assert(await page.evaluate(id => abbey.mystery.isDiscovered(id),id),id);
  }
  await combine(page,[/Recibo de aceite/,/Borrador con trazos/],'fail');
  assert.deepEqual(await solved(),[false,false]);
  await page.keyboard.press('Tab');
  await page.locator('#tab-deductions').click();
  await page.locator('#slot-b').click();
  await page.locator('#slot-a').click();
  await page.keyboard.press('Escape');
  await combine(page,[/Frasco de agallas/,/Atril con pigmento/],'ok');
  await talk(page,'celador');
  assert.doesNotMatch(await page.locator('#dialogue-options').innerText(),/Presentar pruebas/);
  await page.locator('#btn-close-dialogue').click();
  await combine(page,[/Cerradura del Scriptorium/,/Nota arrugada/],'ok');
  assert(await page.evaluate(() => abbey.doorLockGroups.find(g=>g.id==='archivo_reservado').isOpen));
  await combine(page,[/Registro de préstamos/,/Atril con pigmento/],'ok');
  await ask('celador',/Presentar pruebas/);
  assert.deepEqual(await solved(),[true,false]);
  await combine(page,[/Plano de uso de la Torre/,/Tratado prohibido/],'ok');
  await combine(page,[/Recibo de aceite/,/Borrador con trazos/],'ok');
  await ask('prior',/Entregar el folio/);
  await continueGame(page);
  assert.deepEqual(await solved(),[true,true]);
  await page.keyboard.press('Tab');
  await page.locator('#tab-inventory').click();
  assert.match(await page.locator('#notebook-object-list').innerText(),/Plano de uso de la Torre[\s\S]*Entregada al Prior/);
  await page.locator('#tab-objectives').click();
  assert.equal(await page.locator('#notebook-case-title').innerText(),'Investigaciones resueltas');
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.b · C3, llaves, pestillos y paso real por cada acceso', async t => {
  const {page,errors} = await openGame(t,'/');
  const counts = await page.evaluate(async () => {
    const {zoneAt} = await import('/src/game/abbeyMap.ts');
    const s = abbey;
    s.setLiturgicalSlot(5,false,true,true,35);
    const groups = s.doorLockGroups.filter(g=>!g.automatic && !g.legacySealed);
    const master = new Set(['scriptorium','botica','sala_huespedes','cementerio']);
    const keys = new Set(groups.map(g=>g.requiredKeyId));
    for (const key of [...keys,'llave_maestra']) {
      s.playerKeys.clear();
      s.playerKeys.add(key);
      for (const g of groups) {
        const permitted = key==='llave_maestra' ? master.has(g.insideZone) : key===g.requiredKeyId;
        if (s.hasDoorKey(g)!==permitted) throw Error(key+' / '+g.id);
      }
    }
    s.playerKeys.clear();
    for (const g of groups) {
      const f = s.getFloorState(g.floor).data;
      const tile = g.tiles[0];
      const side = id => [[1,0],[-1,0],[0,1],[0,-1]]
        .map(([dx,dy])=>({gx:tile.gx+dx+.5,gy:tile.gy+dy+.5}))
        .find(p=>zoneAt(f,p.gx,p.gy)?.id===id && !s.isTileSolid(g.floor,p.gx|0,p.gy|0));
      const d = f.doors.find(d=>d.lockGroupId===g.id);
      const inside = side(d.zoneB), outside = side(d.zoneA);
      if (!inside || !outside) throw Error('Acceso bloqueado '+g.id);
      const at = p => s.switchFloor(f.id,p.gx,p.gy,false);
      s.setDoorGroupOpen(g,false,false);
      at(outside);
      s.interactWithDoor(g);
      if (g.isOpen!==Boolean(g.returnLatch)) throw Error('Exterior '+g.id);
      s.setDoorGroupOpen(g,false,false);
      s.playerKeys.add(g.requiredKeyId);
      s.interactWithDoor(g);
      if (!g.isOpen) throw Error('Llave '+g.id);
      s.activePath=[{gx:tile.gx+.5,gy:tile.gy+.5},inside];
      for (let i=0;i<60 && s.activePath.length;i++) s.updateMovement(.025,25);
      s.updateZoneDetection(false);
      if (s.currentZoneId!==g.insideZone) throw Error('Cruce '+g.id);
      s.playerKeys.clear();
      s.setDoorGroupOpen(g,false,false);
      s.interactWithDoor(g);
      if (!g.isOpen || !(g.autoCloseTimer>0)) throw Error('Pestillo '+g.id);
    }
    return [groups.length,keys.size];
  });
  assert.deepEqual(counts,[15,8]);
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.b · C3, descanso, reloj y protección al otro lado de un obstáculo',async t=>{
  const {page,errors}=await openGame(t,'/');
  await page.evaluate(()=>abbey.switchFloor(1,26.5,4.5,false));
  await page.waitForFunction(()=>abbey.nearbyInteraction?.id==='nota_celda');
  await clickTile(page,25.5,4.5);
  await page.locator('#btn-close-clue').click();
  await page.evaluate(()=>{
    abbey.switchFloor(1,28.5,3.5,false);
    abbey.playerRest=0;
  });
  await page.waitForFunction(()=>abbey.nearbyInteraction?.kind==='bed');
  await clickTile(page,28.5,2.5);
  await page.waitForFunction(()=>abbey.slotIndex===1);
  assert.equal(await page.evaluate(()=>abbey.playerRest),35);
  for (const [zone,action,next] of [['scriptorium',/Copiar/,2],['iglesia',/Rezar/,3]]) {
    await page.evaluate(zone=>abbey.teleportTo(zone),zone);
    await page.locator('#btn-observe').filter({hasText:action}).click();
    await page.waitForFunction(n=>abbey.slotIndex===n,next);
  }
  await page.evaluate(()=>abbey.switchFloor(1,27.5,3.5,false));
  await page.keyboard.press('e');
  await page.waitForFunction(()=>abbey.slotIndex===0 && abbey.playerRest===100);
  await page.evaluate(()=>abbey.teleportTo('claustro'));
  await page.locator('#btn-observe').filter({hasText:/Esperar/}).click();
  await page.waitForFunction(()=>abbey.slotIndex===1);
  const reach=await page.evaluate(()=>{
    const s=abbey;
    const note=s.mystery.getInspectables().find(c=>c.id==='nota_refectorio');
    s.switchFloor(2,note.gx+1,note.gy,false);
    s.inspectClue(note);
    s.tryDirectClickInteraction(note);
    s.switchFloor(2,27.5,3.5,false);
    s.restInBed();
    const wrongFloor=s.mystery.isDiscovered(note.id)||s.slotIndex!==1;
    const g=s.doorLockGroups.find(g=>g.id==='sala_secreta');
    s.setDoorGroupOpen(g,false,false);
    s.switchFloor(0,87.5,53.8,false);
    const target={floor:0,gx:87.5,gy:55.2};
    const shut=s.canReach(target);
    s.setDoorGroupOpen(g,true,false);
    const open=s.canReach(target);
    s.switchFloor(1,29.8,4.5,false);
    return [wrongFloor,shut,open,s.canReach({floor:1,gx:31.2,gy:4.5})];
  });
  assert.deepEqual(reach,[false,false,true,false]);
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.b · C3, custodios dormidos y tres ranuras tras recargar la página',async t=>{
  const {page,errors}=await openGame(t,'/');
  await page.evaluate(()=>abbey.switchFloor(1,26.5,3.5,false));
  await page.waitForFunction(()=>abbey.nearbyInteraction?.id==='nota_celda');
  const marker = await page.evaluate(()=>{
    const {sprite} = abbey.clueMarkers.find(m=>m.data.id==='nota_celda');
    const cam=abbey.cameras.main, origin=cam.getWorldPoint(0,0);
    return [(sprite.x-origin.x)*cam.zoom,(sprite.y-origin.y)*cam.zoom];
  });
  await page.mouse.click(...marker);
  await page.locator('#btn-close-clue').click();
  await page.evaluate(()=>{
    const s=abbey;
    s.setLiturgicalSlot(5,false,true,true,35);
    for(const id of Object.keys(s.mapData.sleepKeys)){
      const m=s.monks.find(m=>m.def.id===id);
      if (!m.isSleeping) throw Error(id+' despierto');
      const p=[[0,1],[1,0],[-1,0],[0,-1]].find(([x,y])=>!s.isTileSolid(m.floor,(m.gx|0)+x,(m.gy|0)+y));
      s.switchFloor(m.floor,m.gx+p[0],m.gy+p[1],false);
      s.interactWithMonk(id);
      if (!s.mapData.sleepKeys[id].every(key=>s.playerKeys.has(key))) throw Error('Custodio '+id);
    }
    for (const [i,z] of ['iglesia','celda','coro'].entries()){
      s.teleportTo(z);
      const slot='slot'+(i+1);
      localStorage.setItem('misterio_abadia_save_v1_'+slot,'original');
      if(!s.saveToSlot(slot,false)) throw Error('Guardar '+z);
    }
  });
  await continueGame(page);
  for (const [i,z] of ['iglesia','celda','coro'].entries()){
    const snapshot=await page.evaluate(i=>{
      const slot='slot'+(i+1),s=abbey;
      if (!s.loadFromSlot(slot)) throw Error('Cargar '+slot);
      return [s.currentFloor,s.currentZoneId,s.playerKeys.size,s.mystery.isDiscovered('nota_celda'),
        localStorage.getItem('misterio_abadia_save_v1_'+slot)];
    },i);
    assert.deepEqual(snapshot,[i,z,10,true,'original']);
  }
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.b · el título solo ofrece continuar en el mapa con partida',async t=>{
  const {page,errors}=await openGame(t,'/');
  await besideClue(page,'nota_celda');
  await page.keyboard.press('Escape');
  await page.locator('#btn-pause-title').click();
  await page.locator('#switch-map').click();
  await page.locator('#switch-map').filter({hasText:'C3'}).waitFor();
  assert.equal(await page.locator('#btn-title-continue').isVisible(),false);
  await page.locator('#switch-map').click();
  await page.waitForURL('**/?mapa=c3');
  await page.waitForFunction(()=>window.abbey?.playerSprite);
  await page.locator('#btn-title-continue').click();
  await page.waitForFunction(()=>window.abbey?.mystery.isDiscovered('nota_celda') && !abbey.modalOpen);
  assert.deepEqual(errors,[]);
});

test('A.5.3.4.c · C3, tres jornadas de los catorce monjes', { timeout: 180000 }, async t => {
  const { page, errors } = await openGame(t, '/');
  const results = await page.evaluate(() => {
    const s = abbey;
    s.sys.pause();
    const dt = .05, monks = s.monks, days = [];
    // La simulación larga mide la lógica de la jornada sin redibujar los personajes.
    for (const monk of monks) monk.syncVisuals = () => {};
    let time = 0;
    for (let day = 0; day < 3; day++) {
      const sleep = new Set(), awake = new Set(), missing = [], windows = {};
      let minimum = Infinity, guardSleep = 0;
      for (let slot = 0; slot < 6; slot++) {
        s.setLiturgicalSlot(slot, false, false, true);
        const visits = monks.map(() => new Set());
        for (let tick = 0; tick < s.getCurrentSlotDurationSeconds() / dt; tick++) {
          s.slotElapsed = tick * dt;
          time += dt;
          s.updateDoorLocks(dt);
          s.updateMonks(dt, dt * 1000, time * 1000);
          for (const g of s.doorLockGroups) {
            if (!g.isOpen || g.automatic) continue;
            const list = windows[g.id] ??= [];
            if (!list.length || time - list.at(-1)[1] > dt * 1.5) list.push([time, time]);
            else list.at(-1)[1] = time;
          }
          monks.forEach((m, k) => {
            if (m.isSleeping) {
              const bed = m.def.sleepWindow;
              if (bed.floor !== m.floor || Math.hypot(bed.gx - m.gx, bed.gy - m.gy) > .16)
                throw Error('Fuera de cama ' + m.def.id);
              sleep.add(m.def.id);
              if (m.def.id === 'celador') guardSleep += dt;
            } else {
              if (sleep.has(m.def.id)) awake.add(m.def.id);
              if (m.waitTimer > 0) visits[k].add(m.waypointIndex);
            }
            for (let j = 0; j < k; j++) {
              const n = monks[j];
              if (m.floor === n.floor) minimum = Math.min(minimum, Math.hypot(m.gx - n.gx, m.gy - n.gy));
            }
          });
        }
        if (slot < 4) monks.forEach((m, k) => {
          if (visits[k].size !== m.currentRoutine.waypoints.length)
            missing.push([slot, m.def.id, [...visits[k]], m.floor, m.gx, m.gy]);
        });
      }
      const openings = Object.fromEntries(Object.entries(windows).map(([id, list]) =>
        [id, list.map(([start, end]) => Math.round(end - start))]));
      days.push({ missing, guardSleepHours: guardSleep / s.lightingData.secondsPerGameHour, asleep: sleep.size, awake: awake.size, minimum, openings });
    }
    return days;
  });
  for (const day of results) {
    t.diagnostic(JSON.stringify(day));
    assert.deepEqual(day.missing, []);
    assert.equal(day.asleep, 14);
    assert.equal(day.awake, 14);
    assert(day.minimum >= .6);
    assert(day.guardSleepHours > 1 && day.guardSleepHours < 3);
    assert(day.openings.scriptorium_claustro_sur.some(n => n >= 12));
    assert(day.openings.archivo_reservado.some(n => n >= 12));
  }
  assert.deepEqual(errors, []);
});

test('A.5.3.4.c · C3, regreso andando, cierres, guardado e interrupciones', async t => {
  const { page, errors } = await openGame(t, '/');
  const results = await page.evaluate(() => {
    const s = abbey, results = [];
    s.sys.pause();
    for (const zone of ['botica', 'celda_prior', 'coro', 'torre_vestibulo', 'torre_archivo']) {
      s.startNewGame();
      s.teleportTo(zone);
      const m = s.monks[2];
      Object.assign(m, { floor: s.currentFloor, gx: s.playerGx - .8, gy: s.playerGy });
      s.triggerEscort(m);
      if (!s.loadFromSlot('auto') || !s.escortMonk) throw Error('Auto ' + zone);
      let steps = 0, stair = null, doors = new Set();
      while (s.escortMonk && steps++ < 1500) {
        const { playerGx: x, playerGy: y, currentFloor: floor } = s;
        if (steps === 15 || (stair && steps === stair.step + 3)) {
          s.saveToSlot('slot1');
          const snap = s.exportSaveData('slot1').simulation;
          s.startNewGame();
          if (!s.loadFromSlot('slot1')) throw Error('Carga ' + zone + steps);
          if (JSON.stringify(snap) !== JSON.stringify(s.exportSaveData('slot1').simulation))
            throw Error('Reanudación ' + zone);
        }
        if (steps === 20) s.setLiturgicalSlot(1, false, false);
        const next = s.escortPlayerPath[0];
        const gate = next && s.doorLockGroups.find(g => g.floor === floor &&
          g.tiles.some(t => t.gx === Math.floor(next.gx) && t.gy === Math.floor(next.gy)));
        if (gate && !doors.has(gate.id)) {
          doors.add(gate.id);
          s.setDoorGroupOpen(gate, false, false);
        }
        s.updateEscortSequence(.05, 50);
        s.updateZoneDetection(true);
        s.updateDoorLocks(.05);
        s.updateMonks(.05, 50, steps * 50);
        if (floor !== s.currentFloor) {
          const link = s.mapData.stairs.find(l => l.fromFloor === floor && l.toFloor === s.currentFloor &&
            Math.hypot(x - l.fromGx, y - l.fromGy) < .2 && s.playerGx === l.toGx && s.playerGy === l.toGy);
          if (!link) throw Error('Salto ' + zone);
          stair = { id: link.id, step: steps };
        } else if (Math.hypot(x - s.playerGx, y - s.playerGy) > .25) throw Error('Salto en ' + zone);
        if (s.isTileSolid(s.currentFloor, Math.floor(s.playerGx), Math.floor(s.playerGy)))
          throw Error('Colisión ' + zone);
      }
      const spawn = s.mapData.spawn;
      if (s.currentFloor !== spawn.floor || s.playerGx !== spawn.gx || s.playerGy !== spawn.gy ||
          s.escortMonk || !s.escortCooldown || s.globalSuspicion !== 25 || s.playerKeys.size)
        throw Error('Fin ' + zone);
      results.push([zone, steps / 20, stair?.id, [...doors]]);
    }
    s.teleportTo('botica');
    const guard = s.monks[2];
    Object.assign(guard, { floor: 0, gx: 30.5, gy: 20.5 });
    s.triggerEscort(guard);
    s.teleportTo('claustro');
    if (guard.state !== 'RUTINA' || s.escortMonk || guard.path.length) throw Error('Cancelación');
    return results;
  });
  t.diagnostic(JSON.stringify(results));
  assert.deepEqual(errors, []);
});

test('A.5.3.4.c · C3, Archivo reservado, recorte, luz, seguimiento y despertar', async t => {
  const { page, errors } = await openGame(t, '/');
  const result = await page.evaluate(() => {
    const s = abbey, m = s.monks[0];
    s.sys.pause();
    s.setLiturgicalSlot(4, false);
    const ctx = () => s.buildMonkContext(0);
    const step = n => { for (let i = 0; i < n; i++) m.update(.05, 50, ctx()); };
    const position = (x, y) => {
      s.switchFloor(3, x, y, false);
      s.updateZoneDetection(true);
      s.updatePlayerIlluminationState();
    };
    // Muro oeste del Archivo entre el Vestíbulo y fray Sancho.
    position(8.5, 3.5);
    Object.assign(m, { floor: 3, gx: 11.5, gy: 3.5, facingAngle: Math.PI });
    const visible = () => m.canSeePoint(s.playerGx, s.playerGy, m.getDetectionRange(ctx()), ctx());
    const wall = visible();
    s.updateOcclusion(.1);
    const cut = s.cutaway.active.size;
    const after = visible();
    // En el pasillo central: de espaldas no ve; al girar, sí.
    position(15.5, 5.5);
    Object.assign(m, { floor: 3, gx: 15.5, gy: 4.5, facingAngle: -Math.PI / 2, state: 'RUTINA', alertMeter: 0, path: [] });
    const behind = visible();
    m.facingAngle = Math.PI / 2;
    const day = visible() && ctx().playerRestricted;
    step(12);
    const partial = m.state === 'SOSPECHA' && Math.abs(m.alertMeter - .4) < .001;
    position(16.5, 5.5);
    step(20);
    const follow = m.gy > 4.8 && m.investigatingPos?.gx === 15.5 && m.investigatingPos?.gy === 5.5;
    position(8.5, 3.5);
    step(105);
    const recovered = m.state === 'RUTINA';
    s.setLiturgicalSlot(5, false, false);
    const light = new Set();
    for (let x = 11; x <= 16; x++) for (let y = 1; y <= 8; y++) {
      if (!s.isTileWalkable(3, x, y)) continue;
      s.currentFloor = 3;
      s.playerGx = x + .5;
      s.playerGy = y + .5;
      s.currentZoneId = 'torre_archivo';
      s.updatePlayerIlluminationState();
      light.add(m.getDetectionRange(ctx()));
    }
    const ranges = [...light].sort();
    position(15.5, 5.5);
    s.lanternOn = true;
    s.updatePlayerIlluminationState();
    ranges.push(m.getDetectionRange(ctx()));
    s.setLiturgicalSlot(5, false);
    const bed = m.def.sleepWindow;
    position(bed.gx, bed.gy - 1);
    s.lanternOn = false;
    step(2);
    const asleep = m.isSleeping;
    s.lanternOn = true;
    step(1);
    const woke = !m.isSleeping && m.state === 'SOSPECHA';
    s.startNewGame();
    s.setLiturgicalSlot(4, false);
    position(15.5, 5.5);
    Object.assign(m, { floor: 3, gx: 15.5, gy: 4.5, facingAngle: Math.PI / 2 });
    step(29);
    const margin = m.state === 'SOSPECHA';
    step(2);
    const alert = m.state === 'ALERTA';
    step(12);
    return { wall, cut: cut > 0, after, behind, day, partial, follow, recovered, ranges, asleep, woke,
      margin, alert, captured: s.escortMonk === m && s.globalSuspicion === 25 };
  });
  assert.deepEqual(result, { wall: false, cut: true, after: false, behind: false, day: true,
    partial: true, follow: true, recovered: true, ranges: [2, 4.5, 5.8], asleep: true, woke: true,
    margin: true, alert: true, captured: true });
  assert.deepEqual(errors, []);
});

test('A.5.3.4.d · C3, celda, medianera, luz, carta y penumbra', async t => {
  const { page, errors } = await openGame(t, '/');
  const result = await page.evaluate(async () => {
    const s = abbey;
    s.autoAdvance = false;
    s.setLiturgicalSlot(2, false, true);
    s.teleportTo('celda');
    // Esperar al final de la transición incluso si Chrome entrega pocos fotogramas.
    const settle = async () => {
      const art = s.getFloorState(1).art;
      const start = performance.now();
      do {
        await new Promise(resolve => requestAnimationFrame(resolve));
      } while ((performance.now() - start < 600 || art.moving.size) && performance.now() - start < 3000);
    };
    await settle();
    const fs = s.getFloorState(1);
    const desk = fs.displayObjects.find(o => o.texture.key === 'c3_D');
    const bed = fs.displayObjects.find(o => o.texture.key === 'c3_B');
    const sun = fs.displayObjects.find(o => o.texture.key === 'c3_sun');
    const letter = s.clueMarkers.find(m => m.data.id === 'nota_celda').sprite;
    const divider = fs.occludables.find(o => o.gx === 30.5 && o.gy === 4.5).sprite;
    const result = [desk.width === 104 && bed.width === 104, letter.visible && letter.depth > desk.depth,
      divider.texture.key.endsWith('_16'), sun.alpha > .9];
    s.teleportTo('celda_prior');
    await settle();
    result.push(divider.texture.key.endsWith('_84'), desk.visible && desk.alpha > 0 && desk.tintTopLeft < 0xffffff);
    s.setLiturgicalSlot(5, false, true);
    s.teleportTo('celda');
    await settle();
    result.push(sun.alpha === 0, desk.tintTopLeft > 0xf0f0f0,
      fs.displayObjects.some(o => o.visible && o.texture.key === 'c3_night'));
    return result;
  });
  assert.deepEqual(result, Array(9).fill(true));
  assert.deepEqual(errors, []);
});

test('A.5.4 · C3, trece accesos en ambos sentidos, recorte y penumbra sin rótulos', async t => {
  const { page, errors } = await openGame(t, '/');
  const result = await page.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.setShowLabels(false);
    const doors = new Set();
    let crossings = 0;
    for (const slot of [2, 5]) {
      s.setLiturgicalSlot(slot, false, true);
      for (const floor of [1, 2]) {
        const { data, art, zoneLabels } = s.getFloorState(floor);
        for (const room of data.zones.filter(z => z.id.startsWith('celda'))) {
          const check = (ok, step) => {
            if (!ok) throw Error([slot, floor, room.id, step].join(' / '));
          };
          const door = data.doors.find(d => [d.zoneA, d.zoneB].includes(room.id));
          const group = s.doorLockGroups.find(g => g.floor === floor && g.id === door.lockGroupId);
          const dy = door.gy < room.minGy ? 1 : -1;
          const point = offset => ({ gx: door.gx + .5, gy: door.gy + .5 + dy * offset });
          const outside = point(-1);
          s.switchFloor(floor, outside.gx, outside.gy, false);
          check(zoneLabels.every(l => !l.visible), 'rótulos');
          const leaf = group.sprites[0];
          check(leaf.texture.key === 'c3_acceso_' + room.id, 'hoja');
          doors.add(leaf.texture.key);
          const bed = art.interiors.find(i => i.zone === room && i.sprite.texture.key.endsWith('_B'));
          for (const offset of [1, -1]) {
            s.updateDoorLock(group, .025, slot === 5, false);
            check(group.isOpen, 'apertura');
            s.activePath = [point(0), point(offset)];
            for (let i=0; i<80 && s.activePath.length; i++) s.updateMovement(.025, 25);
            s.updateZoneDetection(false);
            check(Math.abs(s.playerGy - point(offset).gy) < .1, 'paso');
            check((s.currentZoneId === room.id) === (offset === 1), 'zona');
            for (let i=0; i<18; i++) art.update(s.playerGx, s.playerGy, slot === 5, .04);
            const parts = art.fronts.get(room);
            check(parts.length && parts.every(p => p.sprite.texture.key === (offset === 1 ? p.low : p.high)), 'muros');
            for (const item of art.dividerArt.get(room) ?? [])
              check(item.alpha === (offset === 1 ? 0 : 1), 'adornos de la medianera');
            check(bed && (offset === 1 ? bed.level > .98 : bed.level < .55), 'penumbra');
            check(art.windows.every(w => w.texture.key === (slot === 5 ? 'c3_night' : 'c3_day')), 'ventanas');
            crossings++;
          }
        }
      }
    }
    return [doors.size, crossings];
  });
  assert.deepEqual(result, [13, 52]);
  assert.deepEqual(errors, []);
});

test('A.5.5.1 · C3, los 18 vanos del claustro y el recorte del patio', async t => {
  const { page, errors } = await openGame(t, '/');
  const result = await page.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.setShowLabels(false);
    const floor = s.getFloorState(0);
    const modules = floor.foreground.filter(a => a.texture.key.startsWith('c3_c3-arcade_'));
    const spans = modules.filter(a => a.displayOriginY > a.height);
    const original = new Map(modules.map(a => [a, a.texture]));
    // Comprobar la cubierta en su posición de mundo antes de abrir el recorte.
    const corners = modules.filter(a => !spans.includes(a) && a.displayOriginY > 120);
    if (corners.length !== 4) throw Error('Falta un machón de esquina');
    function pixel(image, x, y) {
      return image.texture.getSourceImage().getContext('2d').getImageData(x - image.x + image.displayOriginX,
        y - image.y + image.displayOriginY, 1, 1).data;
    }
    for (const corner of corners) {
      for (let z = 60; z <= 110; z++) {
        if (!pixel(corner, corner.x, corner.y - z)[3]) throw Error('Hueco sobre el capitel');
      }
    }
    for (const { sprite, gy } of floor.occludables.filter(item => spans.includes(item.sprite))) {
      const direction = gy === 21.5 || gy === 29.5 ? 1 : -1;
      for (let u = -32; u <= 32; u++) {
        const x = sprite.x + direction * u, y = sprite.y + Math.round(u / 2) - 109;
        if (![sprite, ...corners].some(a => pixel(a, x, y)[3])) throw Error('Corte de cubierta ' + [x, y]);
      }
    }
    let crossings = 0;
    const revealed = new Set();
    function checkCut() {
      s.syncPlayerSprite();
      s.updateOcclusion(.025);
      const player = s.playerSprite;
      for (const [image, cut] of s.cutaway.active) {
        if (image.depth < player.depth || !/^c3_c3-(arcade|garden)_/.test(cut.original.key)) continue;
        const x = Math.round(player.x - image.x + image.displayOriginX);
        const y = Math.round(player.y - image.y + image.displayOriginY);
        for (const dy of [-27, -15, 0]) {
          if (x < 0 || x >= image.width || y + dy < 0 || y + dy >= image.height) continue;
          if (!cut.original.getSourceImage().getContext('2d').getImageData(x, y + dy, 1, 1).data[3]) continue;
          const alpha = cut.canvas.context.getImageData(x, y + dy, 1, 1).data[3];
          if (alpha > 16) throw Error('Obstáculo sobre Álvar ' + cut.original.key);
          revealed.add(cut.original.key.includes('garden') ? 'jardín' : spans.includes(image) ? 'arco' : 'columna');
        }
      }
    }
    for (const slot of [2, 5]) {
      s.setLiturgicalSlot(slot, false, true, true);
      for (const { gx, gy } of floor.occludables.filter(item => spans.includes(item.sprite))) {
        const alongY = gy === 21.5 || gy === 29.5;
        const point = d => ({ gx: gx + (alongY ? 0 : d), gy: gy + (alongY ? d : 0) });
        const start = point(-1);
        s.switchFloor(0, start.gx, start.gy, false);
        for (const d of [1, -1]) {
          const end = point(d);
          s.activePath = [point(0), end];
          for (let i = 0; i < 80 && s.activePath.length; i++) s.updateMovement(.025, 25);
          if (Math.hypot(s.playerGx - end.gx, s.playerGy - end.gy) > .1) throw Error('Paso ' + [gx, gy, d]);
          crossings++;
        }
      }
      for (const [x, y] of [[42.5, 19.5], [41.5, 20.5], [41.5, 22.5], [44.5, 24.5], [46.5, 25.5]]) {
        s.switchFloor(0, x, y, false);
        checkCut();
      }
    }
    s.switchFloor(1, 27.5, 4.5, false);
    checkCut();
    return [modules.length, spans.length, crossings, revealed.size,
      modules.every(image => image.texture === original.get(image))];
  });
  assert.deepEqual(result, [36, 18, 72, 3, true]);
  assert.deepEqual(errors, []);
});

test('A.5.5.2 · C3, nave de la iglesia y recorte de los cuatro pilares', async t => {
  const { page, errors } = await openGame(t, '/');
  const result = await page.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.setShowLabels(false);
    const floor = s.getFloorState(0);
    const pillars = floor.occludables.filter(a => a.sprite.texture.key === 'c3_pier');
    const reflections = floor.displayObjects.filter(a => a.texture.key === 'c3_reflection');
    let cuts = 0;
    for (const slot of [2, 3, 5]) {
      s.setLiturgicalSlot(slot, false, true, true);
      s.switchFloor(0, 37.5, 39.5, false);
      for (const gx of [50.5, 37.5]) {
        s.activePath = [{ gx, gy: 39.5 }];
        for (let i = 0; i < 400 && s.activePath.length; i++) s.updateMovement(.025, 25);
        if (Math.abs(s.playerGx - gx) > .1) throw Error('Nave bloqueada');
      }
      for (const { sprite, gx, gy } of pillars) {
        s.switchFloor(0, gx - 1, gy - 1, false);
        s.syncPlayerSprite();
        s.updateOcclusion(.025);
        const cut = s.cutaway.active.get(sprite);
        if (!cut) throw Error('Pilar sin recorte');
        for (const dy of [-27, -15, 0]) {
          const y = s.playerSprite.y - sprite.y + sprite.displayOriginY + dy;
          const alpha = ctx => ctx.getImageData(32, y, 1, 1).data[3];
          if (!alpha(cut.original.getSourceImage().getContext('2d')) || alpha(cut.canvas.context) > 16) throw Error('Recorte de pilar');
        }
        cuts++;
      }
      if (floor.art.eveningGlass.alpha !== (slot === 3 ? 1 : 0)) throw Error('Vidriera de Vísperas fuera de hora');
      if (reflections.some(a => a.alpha !== (slot === 2 ? 1 : 0))) throw Error('Reflejo fuera de hora');
    }
    s.switchFloor(0, 45.5, 39.5, false);
    s.syncPlayerSprite();
    s.updateOcclusion(.025);
    return [cuts, reflections.length, pillars.every(a => a.sprite.texture.key === 'c3_pier')];
  });
  assert.deepEqual(result, [12, 6, true]);
  assert.deepEqual(errors, []);
});

test('A.5.5.2 · C3, rodear los apoyos y recuperar las dos ojivas', async t => {
  const { page, errors } = await openGame(t, '/');
  await page.keyboard.press('F1');
  await page.locator('#chk-vision').waitFor();
  await page.keyboard.press('F1');
  const hits = await page.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.switchFloor(0, 53.5, 41.5, false);
    s.syncPlayerSprite();
    s.updateOcclusion(.025);
    const floor = s.getFloorState(0);
    const arches = floor.foreground.filter(a => a.texture.key.startsWith('c3_ogive'));
    const pillars = floor.occludables.filter(a => a.sprite.texture.key === 'c3_pier');
    const hits = new Set();
    function walk(gx, gy) {
      s.activePath = [{gx, gy}];
      for (let i = 0; i < 100 && s.activePath.length; i++) {
        s.updateMovement(.025, 25);
        s.syncPlayerSprite();
        s.updateOcclusion(.025);
        for (const arch of arches) {
          const cut = s.cutaway.active.get(arch);
          if (!cut) continue;
          const x = Math.round(s.playerSprite.x - arch.x + arch.displayOriginX);
          const y = Math.round(s.playerSprite.y - arch.y + arch.displayOriginY);
          for (const dy of [-27, -15, 0]) {
            if (!cut.original.getSourceImage().getContext('2d').getImageData(x, y+dy, 1, 1).data[3]) continue;
            hits.add(arch);
            if (cut.canvas.context.getImageData(x, y+dy, 1, 1).data[3] > 16)
              throw Error('Piedra sobre Álvar');
          }
        }
      }
      if (Math.hypot(s.playerGx-gx,s.playerGy-gy) > .1) throw Error('Paso bloqueado en '+[gx,gy]);
    }
    for (const {gx, gy} of pillars) {
      s.switchFloor(0, gx-1, gy-1, false);
      const corners = [[1,-1],[1,1],[-1,1],[-1,-1]];
      for (const [x,y] of [...corners,...corners.slice(0,3).reverse(),[-1,-1]]) walk(gx+x,gy+y);
    }
    for (const x of [37.5,47.5]) {
      s.switchFloor(0,x,39.5,false);
      walk(x+3,39.5);
      walk(x,39.5);
    }
    // Cruce del tramo alto de la ojiva oriental junto al muro del claustro.
    s.switchFloor(0, 42.5, 34.5, false);
    walk(48.5,34.5);
    walk(42.5,34.5);
    s.switchFloor(0, 53.5, 41.5, false);
    s.syncPlayerSprite();
    s.updateOcclusion(.025);
    return [pillars.length, hits.size, arches.filter(a => a.texture.key.startsWith('c3_ogive')).length];
  });
  assert.deepEqual(hits, [4,2,2]);
  assert.deepEqual(errors, []);
});

test('A.5.5.2 · Beltrán al teclado en C3 y diálogo desde la nave', async t => {
  const {page,errors} = await openGame(t,'/');
  await page.evaluate(() => {
    abbey.autoAdvance = false;
    abbey.switchFloor(0,38.5,36.5,false);
  });
  for (const [slot,hour] of [[0,6],[3,18.5],[5,2],[5,5.75],[1,9]]) {
    await page.evaluate(([slot,hour]) => {
      const rate = abbey.lightingData.secondsPerGameHour;
      abbey.setLiturgicalSlot(slot,false,true,true,(hour-abbey.lightingData.slots[slot].startHour)*rate);
    },[slot,hour]);
    await page.waitForFunction(hour => {
      const m = abbey.monks.find(m => m.def.id === 'organista');
      return hour === 2 ? m.isSleeping && m.floor === 2 :
        m.floor === 0 && m.gx === 37.5 && m.gy === 36.5 && m.facingOctant === 5 &&
        m.sprite.texture.key.startsWith('c3_keyboard_');
    },hour);
  }
  await clickTile(page,37.5,36.5);
  await page.getByRole('button',{name:/qué se oye desde el órgano/}).click();
  await page.locator('#btn-close-dialogue').click();
  assert.deepEqual(errors,[]);
});

test('A.5.5 · C3, los dos puestos de cada artesano miran a sus pupitres en Tercia', async t => {
  const {page,errors} = await openGame(t,'/');
  await page.evaluate(() => {
    abbey.autoAdvance = false;
    abbey.switchFloor(0,60.5,27.5,false);
    abbey.setLiturgicalSlot(1,false,true,true);
  });
  await page.waitForFunction(() => abbey.monks.some(m => m.activeWork === 'illuminating'));
  const work = await page.evaluate(() => {
    const s = abbey;
    const floor = s.getFloorState(0);
    return ['copista','iluminador'].map(id => {
      const m = s.monks.find(m => m.def.id === id);
      return [m.gx,m.gy,m.traySprite.texture.key,m.currentRoutine.waypoints.map(w => {
        const x = Math.floor(w.gx), y = Math.floor(w.gy);
        return [w.gx,w.gy,w.facing,s.isTileWalkable(0,x,y),floor.data.structureRows[y-1][x-1]];
      })];
    });
  });
  assert.deepEqual(work,[
    [58.5,27.5,'c3_copy_hand',[[58.5,27.5,6,true,'T'],[58.5,21.5,6,true,'T']]],
    [62.5,27.5,'c3_paint_hand',[[62.5,27.5,6,true,'T'],[62.5,21.5,6,true,'T']]],
  ]);
  for (const x of [58.5,62.5]) {
    await page.evaluate(x => abbey.switchFloor(0,x+1,27.5,false),x);
    await page.waitForTimeout(150);
    // El torso sentado se proyecta por encima de la losa de la rutina.
    await clickTile(page,x-.875,27.5-.875);
    await page.locator('#dialogue-modal').waitFor();
    await page.locator('#btn-close-dialogue').click();
  }
  for(const [id,x,y] of [['pigmento_atril',60.5,22.5],['registro_prestamos',64.5,29.5]]) {
    const target = await page.evaluate(([id,x,y]) => {
      abbey.switchFloor(0,x,y,false);
      return abbey.mystery.getInspectables().find(c=>c.id===id);
    },[id,x,y]);
    await page.waitForTimeout(150);
    const height = id === 'pigmento_atril' ? 40 : 32;
    await clickTile(page,target.gx-height/32,target.gy-height/32);
    await page.locator('#btn-close-clue').click();
    assert(await page.evaluate(id=>abbey.mystery.isDiscovered(id),id));
  }
  assert.deepEqual(errors,[]);
});

test('A.5.5 · C3, luz del scriptorium y muro abatido hacia el claustro', async t => {
  const {page,errors} = await openGame(t,'/');
  const light = await page.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    const floor = s.getFloorState(0);
    return [[1,56.5],[1,53.5],[5,56.5],[1,56.5]].map(([slot,x])=>{
      s.setLiturgicalSlot(slot,false,true,true);
      s.switchFloor(0,x,21.5,false);
      s.syncPlayerSprite();
      s.updateOcclusion(.025);
      return ['day','night','beam'].map(k=>floor.displayObjects.filter(o=>
        o.texture.key==='c3_study_'+k && o.visible && o.alpha>0).length);
    });
  });
  assert.deepEqual(light,[[4,0,4],[0,0,4],[0,4,0],[4,0,4]]);
  assert.deepEqual(errors,[]);
});

test('A.5.5.4 · C3, púlpito, servicio, bancadas y examen de ambas páginas', async t => {
  const {page,errors} = await openGame(t,'/');
  await page.evaluate(()=>{
    abbey.autoAdvance=false;
    abbey.teleportTo('comedor');
    abbey.setLiturgicalSlot(2,false,true,true);
  });
  await page.waitForFunction(()=>abbey.monks.some(m=>m.reading));
  const result=await page.evaluate(()=>{
    const s=abbey, pass=(x,y)=>s.isTileWalkable(0,x,y);
    const cook=s.monks.find(m=>m.def.id==='cocinero');
    const prior=s.monks.find(m=>m.reading);
    const seats=s.monks.filter(m=>m.dining);
    const book=s.clueMarkers.find(m=>m.data.id==='nota_refectorio');
    return {
      prior:[prior.gx,prior.gy,prior.sprite.texture.key],
      book:[book.data.gx,book.data.gy,book.sprite.x-prior.sprite.x,book.baseY-prior.sprite.y],
      service:cook.currentRoutine.waypoints.map(w=>pass(Math.floor(w.gx),Math.floor(w.gy))),
      seats:seats.map(m=>m.gx-.5).sort((a,b)=>a-b),
      blocked:seats.every(m=>!pass(m.gx-.5,4)&&!pass(m.gx-.5,5)&&pass(m.gx-.5,6)),
      passage:[pass(36,4),pass(45,7),pass(39,3),pass(42,4),pass(48,4)]
    };
  });
  assert.deepEqual(result,{
    prior:[38.5,2.5,'monk_prior_2_0'],book:[39,3,15,3],
    service:[true,true,true,true,true], seats:[39,40,41,44,45,46,47,50,51,52],
    blocked:true,passage:[true,true,false,false,false]
  });
  await page.evaluate(()=>abbey.switchFloor(0,38.5,3.5,false));
  await page.waitForFunction(()=>abbey.nearbyInteraction?.id==='nota_refectorio');
  await page.keyboard.press('e');
  await page.locator('#btn-close-clue').click();
  assert(await page.evaluate(()=>abbey.mystery.isDiscovered('nota_refectorio')));
  await clickTile(page,38.5-49/32,2.5-49/32);
  await page.locator('#btn-close-dialogue').click();
  assert.deepEqual(errors,[]);
});

test('A.5.5.4 · C3, clic en el libro sin pulsar el destello', async t=>{
  const {page,errors}=await openGame(t,'/');
  await page.evaluate(()=>{
    abbey.setLiturgicalSlot(1,false,true,true);
    abbey.switchFloor(0,38.5,3.5,false);
  });
  await page.waitForTimeout(200);
  await clickTile(page,39-1.25-.125,3-1.25+.125);
  await page.locator('#btn-close-clue').click();
  assert(await page.evaluate(()=>abbey.mystery.isDiscovered('nota_refectorio')));
  assert.deepEqual(errors,[]);
});

test('A.5.5.4 · C3, una partida anterior libera las nuevas mesas al cargar', async t=>{
  const {page,errors}=await openGame(t,'/');
  const restored=await page.evaluate(()=>{
    const s=abbey;
    s.sys.pause();
    s.setLiturgicalSlot(2,false,true,true);
    const old=s.exportSaveData('slot1');
    Object.assign(old.player,{floor:0,gx:45.5,gy:4.5});
    Object.assign(old.simulation.monks.find(m=>m.id==='copista'),{gx:40.5,gy:4.5,path:[[41.5,4.5]]});
    localStorage.setItem('misterio_abadia_c3_v1_slot1',JSON.stringify(old));
    if(!s.loadFromSlot('slot1')) throw Error('Carga fallida');
    const m=s.monks.find(m=>m.def.id==='copista');
    return [s.currentFloor,s.playerGx,s.playerGy,m.gx,m.gy,m.path.length];
  });
  assert.deepEqual(restored,[0,45.5,3.5,40.5,3.5,0]);
  assert.deepEqual(errors,[]);
});
