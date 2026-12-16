import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

let server;
let browser;
let baseUrl;

{
  server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
  await server.listen();
  baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch(
    process.env.ABBEY_BROWSER_PATH
      ? { executablePath: process.env.ABBEY_BROWSER_PATH }
      : { channel: 'chrome' },
  );
}

async function close() {
  await browser?.close();
  await server?.close();
}

async function openGame(t, path = '/?mapa=original') {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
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
try {
  const { page: p, errors } = await openGame({ after() {} }, '/');
  // Patrón anterior a la sexta muestra, sin candil y con los monjes en sus puestos iniciales.
  const light = await p.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.teleportTo('cocina');
    s.lanternOn = false;
    const points = [];
    for (let y = 2; y <= 6; y++)
      for (let x = 25; x <= 35; x++) if (s.isTileWalkable(0, x, y)) points.push([x + 0.5, y + 0.5]);
    return s.lightingData.slots.map(({ id }, slot) => {
      s.setLiturgicalSlot(slot, false, true, true);
      const lit = points.map(([x, y]) => {
        s.playerGx = x;
        s.playerGy = y;
        s.updatePlayerIlluminationState();
        return +s.playerInLight;
      });
      return [id, lit.length, lit.join('')];
    });
  });

  const daylight = '1'.repeat(50);
  const dark = '11100000011110000000010000000000000000000000000000';
  assert.deepEqual(
    light.map((row) => row[2]),
    [daylight, daylight, daylight, dark, dark, dark],
  );
  const trace = await p.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.teleportTo('cocina');
    s.setShowLabels(false);
    const m = s.monks.find((m) => m.def.id === 'cocinero'),
      log = [];
    for (const slot of [0, 3, 2]) {
      s.setLiturgicalSlot(slot, false, true, true);
      let last = '';
      for (let i = 0; i < 1800; i++) {
        s.updateMonks(0.05, 50, i * 50);
        const key = m.waitTimer > 0 ? 'stop ' + m.waypointIndex : 'go';
        if (last !== key) {
          log.push([s.buildMonkContext(0).slotId, key, +m.gx.toFixed(2), +m.gy.toFixed(2)]);
          last = key;
        }
        if (
          i > 100 &&
          key === 'stop 0' &&
          log.at(-3)?.[1] === 'stop ' + (m.currentRoutine.waypoints.length - 1)
        )
          break;
      }
    }
    for (const [x, y, a, b] of [
      [25, 4, 23, 4],
      [30, 6, 30, 8],
      [35, 4, 37, 4],
    ]) {
      s.switchFloor(0, x + 0.5, y + 0.5, false);
      for (const [u, v] of [
        [a, b],
        [x, y],
      ]) {
        s.activePath = [
          { gx: (x + a) / 2 + 0.5, gy: (y + b) / 2 + 0.5 },
          { gx: u + 0.5, gy: v + 0.5 },
        ];
        for (let i = 0; i < 150 && s.activePath.length; i++) {
          s.updateDoorLocks(0.025);
          s.updateMovement(0.025, 25);
        }
        s.updateZoneDetection(false);
        log.push([s.currentZoneId, s.playerGx, s.playerGy]);
      }
    }
    // Bordear el mueble desde la puerta del jardín y regresar por el mismo paso.
    const aisle = [[25.5, 3.5], [26.5, 3.5], ...Array.from({ length: 7 }, (_, i) => [26.5 + i, 2.5])];
    s.switchFloor(0, 25.5, 3.5, false);
    for (const [gx, gy] of [...aisle.slice(1), ...aisle.slice(0, -1).reverse()]) {
      s.activePath = [{ gx, gy }];
      for (let tick = 0; tick < 80 && s.activePath.length; tick++) s.updateMovement(0.025, 25);
      if (Math.hypot(s.playerGx - gx, s.playerGy - gy) > 0.09)
        throw Error('Paso interrumpido en ' + [gx, gy]);
    }
    return log;
  });
  console.table(trace);
  assert.deepEqual(
    trace.filter((r) => r[1].startsWith?.('stop')).map((r) => r[1]),
    [0, 1, 0, 0, 1, 0, 0, 1, 2, 3, 4, 0].map((n) => 'stop ' + n),
  );
  assert.deepEqual(
    trace.slice(-6).map((r) => r[0]),
    ['jardin', 'cocina', 'galeria_baja', 'cocina', 'comedor', 'cocina'],
  );
  // Limpiar únicamente la presentación de la partida aislada.
  await p.addStyleTag({ content: '#app > :not(#game-container){display:none!important}' });
  for (const [name, x, y, slot] of [
    ['cocina', 30.5, 3.5, 0],
    ['visperas', 30.5, 3.5, 3],
    ['sexta', 30.5, 3.5, 2],
    ['conjunto', 29.85, 2.85, 2],
    ['despensa', 27.5, 3.5, 2],
    ['jardin', 25.5, 4.5, 2],
    ['mesa', 27.5, 2.5, 2],
    ['hogar', 31.5, 3.5, 2],
    ['paso', 31.5, 2.5, 2],
    ['comedor', 44.5, 3.5, 2],
  ]) {
    await p.evaluate(
      ([x, y, slot]) => {
        const s = abbey;
        s.switchFloor(0, x, y, false);
        s.setLiturgicalSlot(slot, false, true, true);
        s.setShowLabels(false);
        s.visionGraphics.setVisible(false);
        s.children.list.filter((o) => o.type === 'Text').forEach((o) => o.setScale(0));
      },
      [x, y, slot],
    );
    await p.waitForTimeout(1400);
    for (const z of [3, 1]) {
      await p.evaluate((z) => {
        abbey.applyZoom = () => abbey.cameras.main.setZoom(z);
        abbey.handleResize({ width: 1366, height: 768 });
      }, z);
      await p.waitForTimeout(300);
      await p
        .locator('canvas')
        .first()
        .screenshot({ path: 'referencias/cocina-c3/' + name + z + '.png' });
    }
  }
  // Solo para inspeccionar el apoyo oculto. Las capturas jugables conservan la cesta.
  await p.evaluate(() => {
    const s = abbey;
    s.switchFloor(0, 31.5, 3.5, false);
    s.setLiturgicalSlot(2, false, true, true);
    s.applyZoom = () => s.cameras.main.setZoom(3);
    s.handleResize({ width: 1366, height: 768 });
    s.getFloorState(0)
      .displayObjects.find((o) => o.texture.key === 'c3_harvest')
      .setVisible(false);
  });
  await p.waitForTimeout(1400);
  await p.locator('canvas').first().screenshot({ path: 'referencias/cocina-c3/apoyos.png' });
  // La iluminación del umbral solo cambia el dibujo.
  const entrance = await p.evaluate(() => {
    const s = abbey,
      art = s.getFloorState(0).art;
    const door = s.doorLockGroups.find((d) => d.id === 'paso_0_28');
    return [
      [true, false],
      [false, false],
      [true, true],
    ].map(([open, night]) => {
      s.setDoorGroupOpen(door, open, false);
      art.update(25.5, 4.5, night, 0.025, night, true, false);
      return art.kitchenDaylight.alpha;
    });
  });
  assert.deepEqual(entrance, [1, 0, 0]);
  assert.deepEqual(errors, []);
} finally {
  await close();
}
