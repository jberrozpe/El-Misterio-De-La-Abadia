import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const mode = process.argv[2] ?? 'prueba';
assert.ok(['prueba', 'antes', 'despues'].includes(mode));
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
  const conjunto = process.argv[3] === 'conjunto';
  const dir = 'referencias/caminos-a56/' + (conjunto ? 'conjunto/' : 'piloto/');
  await p.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.lanternOn = false;
    s.setShowLabels(false);
    s.visionGraphics.setVisible(false);
    s.children.list.filter((o) => o.type === 'Text').forEach((o) => o.setScale(0));
  });
  for (const [slot, hour] of [
    [2, 'sexta'],
    [5, 'maitines'],
  ]) {
    await position(15.5, 36.5, slot, 3);
    await p.waitForTimeout(1100);
    if (mode !== 'prueba')
      for (const [name, x, y] of conjunto
        ? [
            ['cruce', 18, 25],
            ['bajada', 17, 32],
            ['enlace', 16, 36],
            ['tapia', 9, 25],
            ['oeste', 1, 25],
            ['paso', 1, 19],
            ['huerto', 1, 12],
            ['caballerizas', 7, 12],
            ['almacenes', 17, 12],
            ['despensa', 22, 14],
            ['lateral', 22, 16],
            ['botica', 22, 21],
          ]
        : [
            ['verja', 15, 36],
            ['paso', 19, 38],
            ['capilla', 23, 39],
            ['sur', 18, 45],
            ['esquina', 23, 45],
            ['oeste', 13, 45],
          ]) {
        for (const z of [2, 3, 4]) {
          await position(x + 0.5, y + 0.5, slot, z);
          await p
            .locator('#game-container canvas')
            .screenshot({ path: dir + name + '-' + hour + z + '-' + mode + '.png' });
        }
      }

    console.log(
      hour,
      await p.evaluate((slot) => {
        const s = abbey,
          g = s.doorLockGroups.find((g) => g.id === 'cementerio');
        let samples = 0,
          worst = 0;
        function walk(x, y) {
          s.activePath = [{ gx: x, gy: y }];
          for (let i = 0; i < 180 && s.activePath.length; i++) {
            s.updateDoorLocks(0.025);
            s.updateMovement(0.025, 25);
            s.syncPlayerSprite();
            s.updateOcclusion(0.025);
            const a = s.playerSprite;
            for (const [obj, cut] of s.cutaway.active) {
              if (!obj.visible || obj.depth <= a.depth) continue;
              const tx = Math.round(a.x - obj.x + obj.displayOriginX);
              for (const dy of [-28, -15, -2]) {
                const ty = Math.round(a.y - obj.y + obj.displayOriginY + dy);
                if (tx < 0 || ty < 0 || tx >= obj.width || ty >= obj.height) continue;
                const ctx = cut.original.getSourceImage().getContext?.('2d');
                if (ctx?.getImageData(tx, ty, 1, 1).data[3] > 160) {
                  samples++;
                  worst = Math.max(worst, cut.canvas.context.getImageData(tx, ty, 1, 1).data[3]);
                }
              }
            }
          }
          if (Math.hypot(s.playerGx - x, s.playerGy - y) > 0.13)
            throw Error('Paso ' + [x, y, s.playerGx, s.playerGy]);
          s.updateZoneDetection(false);
        }
        for (const key of slot === 2 ? [''] : ['llave_cementerio', 'llave_maestra']) {
          s.switchFloor(0, 13.5, 36.5, false);
          s.playerKeys.clear();
          if (slot === 5) {
            s.interactWithDoor(g);
            if (g.isOpen || !s.isTileSolid(0, 12, 36)) throw Error('Sin llave');
            s.playerKeys.add(key);
            s.interactWithDoor(g);
          }
          if (!g.isOpen) throw Error('Cerrada');
          walk(12.5, 36.5);
          walk(11.5, 36.5);
          s.playerKeys.clear();
          if (slot === 5) {
            s.setDoorGroupOpen(g, false, false);
            s.interactWithDoor(g);
          }
          walk(12.5, 36.5);
          walk(13.5, 36.5);
          if (slot === 5) s.setDoorGroupOpen(g, false, false);
        }

        const way = [
          [15.5, 36.5],
          [17.5, 37],
          [19.5, 38.5],
          [22.5, 39.5],
          [23.5, 39.5],
          [24.5, 39.5],
          [25.5, 39.5],
        ];
        for (const xy of way) walk(...xy);
        for (const xy of way.reverse()) walk(...xy);
        walk(13.5, 36.5);
        for (let x = 13; x <= 23; x++) {
          if (!s.isTileSolid(0, x, 46) || s.isTileSolid(0, x, 45)) throw Error('Límite sur ' + x);
        }
        s.switchFloor(0, 13.5, 45.5, false);
        walk(23.5, 45.5);
        walk(13.5, 45.5);
        const circuit = [
          [17.5, 36.5],
          [17.5, 33.5],
          [19.5, 29.5],
          [22.5, 25.5],
          [15.5, 25.5],
          [8.5, 25.5],
          [1.5, 25.5],
          [1.5, 19.5],
          [1.5, 12.5],
          [7.5, 12.5],
          [17.5, 12.5],
          [22.5, 12.5],
          [22.5, 16.5],
          [22.5, 21.5],
          [22.5, 25.5],
        ];
        s.switchFloor(0, 13.5, 36.5, false);
        for (const xy of circuit) walk(...xy);
        for (const xy of circuit.reverse()) walk(...xy);
        for (let y = 11; y <= 26; y++) {
          if (!s.isTileSolid(0, 0, y) || s.isTileSolid(0, 1, y)) throw Error('Límite oeste ' + y);
        }
        for (const [x, y, dx, dy] of [
          [7, 13, 0, 1],
          [17, 13, 0, 1],
          [21, 16, -1, 0],
          [24, 14, 1, 0],
          [24, 21, 1, 0],
        ]) {
          const u = x + 0.5,
            v = y + 0.5;
          s.switchFloor(0, u - dx, v - dy, false);
          s.playerKeys.clear();
          if (y === 21) {
            const door = s.doorLockGroups.find((d) => d.id === 'botica_ext');
            s.setDoorGroupOpen(door, false, false);
            s.interactWithDoor(door);
            if (door.isOpen || !s.isTileSolid(0, x, y)) throw Error('Botica sin llave');
            s.playerKeys.add('llave_botica');
            s.interactWithDoor(door);
            if (!door.isOpen) throw Error('Botica cerrada');
          }
          walk(u, v);
          walk(u + dx, v + dy);
          walk(u, v);
          walk(u - dx, v - dy);
        }
        if (worst > 15) throw Error('Recorte ' + worst);
        return { samples, worst };
      }, slot),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await close();
}
