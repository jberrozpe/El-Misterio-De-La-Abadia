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

async function openGame() {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];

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
try {
  const { page: p, errors } = await openGame();
  const mask = await p.addStyleTag({
    content: '#app > :not(#game-container) { visibility:hidden !important }',
  });
  const dir = 'referencias/acceso-a56/conjunto/';
  const baseline = process.argv.includes('--base');
  const { writeFileSync, readFileSync } = await import('node:fs');
  const { createHash } = await import('node:crypto');
  const snapshot = await p.evaluate(() => {
    const s = abbey,
      f = s.getFloorState(0);
    s.autoAdvance = false;
    s.lanternOn = false;
    s.setShowLabels(false);
    s.visionGraphics.setVisible(false);
    s.children.list.filter((o) => o.type === 'Text').forEach((o) => o.setScale(0));
    const zones = [f.walkableGrid, f.solidGrid, f.sightBlockingGrid].map((g) =>
      g.slice(0, 13).map((row) => Array.from(row.slice(0, 27))),
    );
    const light = s.lightingData.slots.map((_, slot) => {
      s.setLiturgicalSlot(slot, false, true, true);
      s.switchFloor(0, 12.5, 3.5, false);
      const lit = [];
      for (let y = 1; y < 11; y++)
        for (let x = 1; x < 24; x++)
          if (s.isTileWalkable(0, x, y)) {
            s.playerGx = x + 0.5;
            s.playerGy = y + 0.5;
            s.updatePlayerIlluminationState();
            lit.push(+s.playerInLight);
          }
      return lit;
    });
    return { zones, light };
  });
  const fingerprint = createHash('sha256').update(JSON.stringify(snapshot)).digest('hex');
  console.log(
    'Rejillas y luz por franja',
    fingerprint,
    snapshot.light.map((row) => [row.length, row.reduce((a, b) => a + b)]),
  );
  if (baseline) writeFileSync(dir + 'base.txt', fingerprint, { flag: 'wx' });
  else assert.equal(fingerprint, readFileSync(dir + 'base.txt', 'utf8').trim());
  const position = async (x, y, slot, z) => {
    await p.evaluate(
      ([x, y, slot, z]) => {
        const s = abbey;
        s.switchFloor(0, x, y, false);
        s.setLiturgicalSlot(slot, false, true, true);
        s.changeZoom(z - 2 - s.cameraLevel);
      },
      [x, y, slot, z],
    );
    await p.waitForTimeout(500);
  };
  if (baseline) {
    for (const [name, x, y] of [
      ['esquina', 1.5, 2.5],
      ['huerto', 2.5, 8.5],
      ['cocina', 22.5, 4.5],
      ['galeria', 22.5, 9.5],
    ]) {
      await position(x, y, 2, 2);
      await p
        .locator('canvas')
        .first()
        .screenshot({ path: dir + name + '-base.png' });
    }
  }
  const shot = async (name) => {
    await p.locator('#game-container canvas').screenshot({ path: dir + name + '.png' });
  };
  if (!baseline && !process.argv.includes('--solo-rutas')) {
    const points = [
      ['esquina', 1.5, 2.5],
      ['huerto', 2.5, 8.5],
      ['cocina', 22.5, 4.5],
      ['galeria', 22.5, 9.5],
      ['jardin', 12.5, 3.5],
      ['sur', 12.5, 8.5],
    ];
    for (const [slot, hour] of [
      [2, 'sexta'],
      [5, 'maitines'],
    ]) {
      await p.evaluate((slot) => abbey.setLiturgicalSlot(slot, false, true, true), slot);
      await p.waitForTimeout(1400);
      for (const [name, x, y] of points) {
        for (const z of [2, 3, 4]) {
          await position(x, y, slot, z);
          assert.deepEqual(
            await p.evaluate(() => [
              abbey.playerGx,
              abbey.playerGy,
              abbey.cameras.main.zoom,
              abbey.slotIndex,
              abbey.lanternOn,
            ]),
            [x, y, z, slot, false],
          );
          await shot(name + '-' + hour + z);
        }
      }
      console.log(hour, '18 vistas');
    }
  }
  if (!baseline && !process.argv.includes('--solo-vistas')) {
    await position(12.5, 3.5, 2, 3);
    const report = await p.evaluate(() => {
      const s = abbey;
      const routes = [];
      // Avance con los pasos normales de movimiento y la apertura automática de cada puerta.
      for (const [x, y, dx, dy] of [
        [23, 4, 2, 0],
        [23, 9, 2, 0],
        [2, 10, 0, 2],
        [12, 10, 0, 2],
        [22, 10, 0, 2],
        [12, 4, 0, 4],
      ]) {
        s.switchFloor(0, x + 0.5, y + 0.5, false);
        for (const sign of [1, -1]) {
          const tx = x + 0.5 + (sign === 1 ? dx : 0),
            ty = y + 0.5 + (sign === 1 ? dy : 0);
          const n = dx + dy;
          s.activePath = Array.from({ length: n }, (_, i) => ({
            gx: tx - (sign * (n - 1 - i) * dx) / n,
            gy: ty - (sign * (n - 1 - i) * dy) / n,
          }));
          for (let t = 0; t < 240 && s.activePath.length; t++) {
            s.updateDoorLocks(0.025);
            s.updateMovement(0.025, 25);
          }
          if (Math.hypot(s.playerGx - tx, s.playerGy - ty) > 0.12)
            throw Error('Interrupción en ' + [tx, ty, s.playerGx, s.playerGy]);
          s.updateZoneDetection(false);
          routes.push(s.currentZoneId);
        }
      }
      return routes;
    });
    console.log('Cruces', report);
    for (const [x, y, key] of [
      [1.5, 2.5, 'a'],
      [1.5, 8.5, 'a'],
      [12.5, 1.5, 'w'],
      [22.5, 1.5, 'w'],
    ]) {
      await p.evaluate(([x, y]) => abbey.switchFloor(0, x, y, false), [x, y]);
      await p.keyboard.down(key);
      await p.waitForTimeout(650);
      await p.keyboard.up(key);
      const axis = await p.evaluate((key) => (key === 'a' ? abbey.playerGx : abbey.playerGy), key);
      assert(axis >= 1 && axis < 1.5, 'Borde ' + [x, y, axis]);
    }
    await position(12.5, 5.5, 1, 3);
    const posts = await p.evaluate(() =>
      abbey.monks
        .filter((m) => ['jardinero', 'hortelano'].includes(m.def.id))
        .map((m) => [m.def.id, m.currentRoutine.waypoints.length]),
    );
    console.log(posts);
    for (const [id, count] of posts) {
      for (let index = 0; index < count; index++) {
        const info = await p.evaluate(
          ([id, index]) => {
            const s = abbey,
              m = s.monks.find((m) => m.def.id === id);
            s.setLiturgicalSlot(1, false, true, true);
            for (let t = 0; t < 2400; t++) {
              s.updateMonks(0.05, 50, t * 50);
              if (m.waypointIndex !== index || m.waitTimer < 0.4) continue;
              const x = Math.floor(m.gx),
                y = Math.floor(m.gy);
              const ox = x > 20 ? x - 2 : x + 2;
              if (!s.isTileWalkable(0, ox, y)) throw Error('Observador sin apoyo en ' + [ox, y]);
              s.switchFloor(0, ox + 0.5, y + 0.5, false);
              return [m.gx, m.gy, m.activeWork, m.floor, m.currentRoutine.waypoints[index]];
            }
            throw Error('Sin parada ' + id + index);
          },
          [id, index],
        );
        console.log(id, index, info);
        assert.equal(info[2], id === 'jardinero' ? 'gardening' : 'farming');
        assert.equal(info[3], 0);
        await p.waitForTimeout(300);
        await shot(id + index);
        assert(
          await p.evaluate(
            ([id, index]) =>
              abbey.monks.some((m) => m.def.id === id && m.waypointIndex === index && m.waitTimer > 0),
            [id, index],
          ),
        );
      }
    }
    await mask.evaluate((node) => node.remove());
    await p.keyboard.press('F1');
    await p.locator('#btn-tp-jardin').click();
    await p.keyboard.press('F1');
    assert.equal(await p.evaluate(() => abbey.currentZoneId), 'jardin');
    for (const [width, height, zoom] of [
      [1920, 1080, 3],
      [2560, 1440, 4],
    ]) {
      await p.setViewportSize({ width, height });
      for (const [slot, hour] of [
        [2, 'sexta'],
        [5, 'maitines'],
      ]) {
        await position(3.5, 5.5, slot, 2);
        await p.waitForTimeout(1000);
        assert.equal(await p.evaluate(() => abbey.cameras.main.zoom), zoom);
        await p.locator('#game-container canvas').screenshot({
          path: dir + 'panorama-' + hour + width + '.png',
          style: '#app > :not(#game-container) { visibility:hidden !important }',
        });
      }
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await close();
}
