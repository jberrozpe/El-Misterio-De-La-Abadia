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

async function openGame(t) {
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
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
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
    monk.floor = 0;
    monk.gx = 40.5;
    monk.gy = 2.5;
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
  await besideClue(page, 'lacre_botica');
  await besideClue(page, 'folio_iglesia');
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
  await page.getByRole('button', { name: /Presentar pruebas: el Copista/ }).click();
  await continueGame(page);
  assert(await page.evaluate(() => abbey.mystery.isFirstPartSolved()));
  await besideClue(page, 'mapa_biblioteca');
  await besideClue(page, 'tratado_prohibido');
  await combine(page, [/Recibo de aceite/, /Folio arrancado oculto/], 'ok');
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
  await page.locator('#btn-next-hour:disabled').waitFor();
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
