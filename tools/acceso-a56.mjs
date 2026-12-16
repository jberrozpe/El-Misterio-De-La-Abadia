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
  const mask = await p.addStyleTag({ content: '#app > :not(#game-container) { visibility:hidden !important }' });
  const dir = 'referencias/acceso-a56/piloto/';
  // Las capturas anteriores se conservan como referencia fija.
  const version = await p.evaluate(() => abbey.textures.exists('c3-access') ? 'despues' : 'antes');
  await p.evaluate(() => {
    const s = abbey;
    s.autoAdvance = false;
    s.lanternOn = false;
    s.setShowLabels(false);
    s.visionGraphics.setVisible(false);
    s.children.list.filter(o => o.type === 'Text').forEach(o => o.setScale(0));
  });
  for (const [slot, hour] of [[2,'sexta'],[5,'maitines']]) {
    for (const [room,y] of [['jardin',3.5],['huerto',8.5]]) {
      await p.evaluate(([slot,y]) => {
        abbey.switchFloor(0,12.5,y,false);
        abbey.setLiturgicalSlot(slot,false,true,true);
      },[slot,y]);
      await p.waitForTimeout(1800);
      assert.deepEqual(await p.evaluate(() => [abbey.cameras.main.zoom,abbey.playerGx,abbey.playerGy,abbey.lanternOn]),[3,12.5,y,false]);
      await p.locator('canvas').first().screenshot({path:dir+room+'-'+hour+'-'+version+'.png'});
    }
  }
  await mask.evaluate(node => node.remove());
  await p.keyboard.press('F1');
  await p.locator('#btn-tp-jardin').click();
  await p.keyboard.press('F1');
  const walk = async (key, y) => {
    await p.keyboard.down(key);
    await p.waitForFunction(([key,y]) => key === 's' ? abbey.playerGy >= y : abbey.playerGy <= y,[key,y]);
    await p.keyboard.up(key);
  };
  for (const slot of [5,2]) {
    await p.evaluate(slot => abbey.setLiturgicalSlot(slot,false,true,true),slot);
    await walk('s',8.4);
    await walk('w',3.6);
    assert.equal(await p.evaluate(() => abbey.playerGx),12.5);
    console.log('Cruce central en ambos sentidos',slot);
  }
  for (const x of [10.5,14.5]) {
    await p.evaluate(x => abbey.switchFloor(0,x,5.5,false),x);
    await p.waitForTimeout(800);
    for (const sign of [1,-1]) {
      await p.mouse.click(683-sign*96,420+sign*48);
      await p.waitForFunction(sign => !abbey.activePath.length && (abbey.playerGy-6)*sign>0,sign);
      await p.waitForTimeout(400);
    }
    console.log('Cruce lateral por clic',x);
  }
  await p.evaluate(() => abbey.switchFloor(0,12.5,1.5,false));
  await p.keyboard.down('w');
  await p.waitForTimeout(750);
  await p.keyboard.up('w');
  assert(await p.evaluate(() => abbey.playerGy >= 1 && abbey.playerGy < 1.5));
  if (version === 'despues') {
    await p.evaluate(() => abbey.teleportTo('huerto'));
    await p.waitForTimeout(500);
    const tree = await p.evaluateHandle(() => abbey.getFloorState(0).displayObjects.find(
      o=>o.x===448 && o.y===368 && o.texture.key.startsWith('c3_c3-garden')));
    const original = await tree.evaluate(o=>o.texture.key);
    await p.evaluate(() => abbey.switchFloor(0,17.5,3.5,false));
    await p.waitForFunction(o => o.texture.key.startsWith('foreground-'),tree);
    await p.evaluate(() => abbey.teleportTo('huerto'));
    await p.waitForFunction(([o,key]) => o.texture.key===key,[tree,original]);
    console.log('Borde bloqueado y copa recuperada');
  }
  assert.deepEqual(errors,[]);
} finally {
  await close();
}



