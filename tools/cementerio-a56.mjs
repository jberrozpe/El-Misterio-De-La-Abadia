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
  const dir = 'referencias/cementerio-a56/conjunto/';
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
    for (const [name, x, y] of [
      ['acceso', 15.5, 36.5],
      ['verja', 13.5, 36.5],
      ['interior', 11.5, 36.5],
      ['lateral', 13.5, 38.5],
      ['filas', 6.5, 35.5],
      ['borde', 1.5, 45.5],
      ['norte', 1.5, 28.5],
      ['sur', 11.5, 45.5],
    ]) {
      await position(x, y, slot, 3);
      await p.locator('#game-container canvas').screenshot({ path: dir + name + '-' + hour + '.png' });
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
        for (let row = 30; row <= 42; row += 2) {
          s.switchFloor(0, 10.5, row - 0.28, false);
          walk(2.5, row - 0.28);
          walk(10.5, row - 0.28);
        }
        if (!samples || worst > 15) throw Error('Recorte de primer plano: ' + worst);
        return { samples, worst };
      }, slot),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await close();
}
