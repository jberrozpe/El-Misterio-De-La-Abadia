import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const mode = process.argv[2] ?? 'despues';
assert.ok(['portada', 'despues'].includes(mode));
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
  await page.waitForFunction(() => window.abbey?.playerSprite);
  return { page, errors };
}
try {
  const { page: p, errors } = await openGame();
  const dir = 'referencias/titulo-a56/';
  assert.equal(await p.locator('#btn-title-continue').isVisible(), false);
  if (mode === 'despues') await p.screenshot({ path: dir + mode + '.png' });
  const audio = p.locator('#btn-title-audio');
  const state = await audio.innerText();
  await audio.click();
  assert.notEqual(await audio.innerText(), state);
  await audio.click();
  assert.equal(await audio.innerText(), state);
  await p.locator('#btn-title-load').click();
  await p.locator('#btn-close-saveload').click();
  await p.getByRole('button', { name: 'Nueva partida' }).click();
  await p.waitForTimeout(600);
  if (mode === 'portada') {
    await p.addStyleTag({ content: '#app > :not(#game-container){visibility:hidden!important}' });
    await p.evaluate(() => {
      const s = abbey;
      s.switchFloor(0, 43.5, 26.5, false);
      s.changeZoom(-s.cameraLevel);
      const camera = s.cameras.main;
      const center = camera.centerOn.bind(camera);
      camera.centerOn = (x, y) => center(x - 97, y - 44);
      s.setShowLabels(false);
      s.autoAdvance = false;
      s.lanternOn = false;
      s.visionGraphics.setVisible(false);
      s.children.list.filter((o) => o.type === 'Text').forEach((o) => o.setScale(0));
    });
    await p.evaluate(() => abbey.setLiturgicalSlot(2, false, true, true));
    await p.waitForTimeout(1600);
    await p.screenshot({ path: 'assets/portada-c3.png' });
  }
  if (mode === 'despues') {
    await p.keyboard.press('Escape');
    await p.locator('#btn-pause-save').click();
    await p.getByRole('button', { name: 'Guardar aquí' }).first().click();
    await p.reload();
    await p.locator('#btn-title-continue').waitFor();
    for (const [width, height] of [
      [1366, 768],
      [1024, 600],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      console.log(width, await p.locator('#title-screen').evaluate((e) => [e.scrollHeight, e.scrollWidth]));
      await p.screenshot({ path: dir + 'continuar-' + width + '.png' });
    }
    await p.setViewportSize({ width: 1366, height: 768 });
    await p.locator('#btn-title-continue').click();
    await p.waitForFunction(() => !abbey.modalOpen);
    await p.evaluate(() => {
      const s = abbey;
      s.setLiturgicalSlot(5, false, true, true);
      s.switchFloor(1, 27.5, 4.5, false);
      const m = s.monks.find((m) => m.def.id === 'hortelano');
      Object.defineProperty(m, 'isSleeping', { value: false, configurable: true });
      s.openMonkDialogue('hortelano');
    });
    assert.match(await p.locator('#dialogue-text').innerText(), /rocío/);
  }
  assert.deepEqual(errors, []);
} finally {
  await close();
}
