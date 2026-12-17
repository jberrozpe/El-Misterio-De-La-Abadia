import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { nextStair } from '../src/game/pathfinding.ts';

// Verificación de A.6.6 · Sótano y Cámara de Seshat.
// Los estados preparados aíslan colisiones, recorte, luz y guardado; el tramo
// desde la entrada F1 hasta el arco y la llegada se recorre con teclado real.
const shotRoot = new URL('../referencias/A.6.6/', import.meta.url);
mkdirSync(shotRoot, { recursive: true });
const shot = (name) => fileURLToPath(new URL(name, shotRoot));
const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const camara = c3.floors.find((floor) => floor.id === 6);
const obs = c3.floors.find((floor) => floor.id === 5);
const pb = c3.floors.find((floor) => floor.id === 3);
const schedules = readData('horarios');
const clues = readData('pistas');
const route = readData('rutas_a62');
const baselineCommit = '39abffb';
const gitFile = (rel) => execFileSync('git', ['show', `${baselineCommit}:${rel}`], {
  cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8',
}).replace(/\r\n/g, '\n');
const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const baselineC3 = JSON.parse(gitFile('data/abbey_c3.json'));
const baselineSchedules = JSON.parse(gitFile('data/horarios.json'));
const checks = [];
let currentGroup = '';
const check = (name, condition, detail = null) => {
  checks.push({ group: currentGroup, name, ok: Boolean(condition), ...(detail !== null ? { detail } : {}) });
  if (!condition) throw new Error(`FALLO: ${name}${detail !== null ? ' · ' + JSON.stringify(detail).slice(0, 2800) : ''}`);
};
const near = (a, b, eps = 0.25) => Math.abs(a - b) <= eps;
const startedAt = new Date().toISOString();
let mainContext = null;
let failure = null;
const evidence = { routeTrace: [], cutaway: [], saveEvidence: [], shots: [] };
const snap = async (page, name) => {
  await page.screenshot({ path: shot(name) });
  evidence.shots.push(name);
  return name;
};

// ───────────────────────── 1 · Datos, sello y conservación ─────────────────────────
currentGroup = '1 · Datos, sello y conservación';
check('C3 tiene siete plantas: 0–2 abadía, 3–5 alturas de la Torre y 6 la Cámara',
  c3.floors.length === 7 && c3.floors.map((floor) => floor.id).join(',') === '0,1,2,3,4,5,6');
check('Cámara: Torre · Cámara de Seshat, 16×16, origen (74,2), elevación −1, torre/tower',
  camara.name === 'Torre · Cámara de Seshat' && camara.shortName === 'Cámara de Seshat' &&
  camara.buildingId === 'torre' && camara.style === 'tower' && camara.elevation === -1 &&
  camara.width === 16 && camara.height === 16 && camara.originGx === 74 && camara.originGy === 2,
  { name: camara.name, size: [camara.width, camara.height], origin: [camara.originGx, camara.originGy] });
check('Envolvente x74–89 / y2–17 inscrita en x73–90 / y1–18; anillo exterior cerrado e interior x1–14 / y1–14',
  (() => {
    for (let i = 0; i < 16; i++) for (const [x, y] of [[i, 0], [i, 15], [0, i], [15, i]]) if (camara.structureRows[y][x] !== 'W') return false;
    for (let y = 1; y <= 14; y++) for (let x = 1; x <= 14; x++) if (camara.floorRows[y][x] !== 'S') return false;
    return true;
  })());
check('Zonas torre_camara_seshat y torre_escalera_secreta; caja suroeste, arco único en (3,10), 4 soportes y plinto 2×2',
  camara.zones.some((zone) => zone.id === 'torre_camara_seshat' && zone.label === 'Cámara de Seshat') &&
  camara.zones.some((zone) => zone.id === 'torre_escalera_secreta' && zone.minGx === 1 && zone.minGy === 11) &&
  camara.structureRows[10][3] === '.' && camara.structureRows[10][5] === 'W' &&
  [[4, 2], [11, 2], [4, 9], [11, 9], [7, 5], [8, 5], [7, 6], [8, 6]].every(([x, y]) => camara.structureRows[y][x] === 'V'));
check('Enlaces reservados fuera de stairs: torre_escalera_secreta_bajar/subir, boca (3.5 · 16.5), llegada (2.5 · 13.5), estado sealed',
  c3.stairs.length === 12 && !c3.stairs.some((link) => link.fromFloor === 6 || link.toFloor === 6) &&
  nextStair(c3.stairs, 5, 6) === undefined && nextStair(c3.stairs, 6, 5) === undefined &&
  c3.sealedLinks.length === 2 && c3.sealedLinks.every((link) => link.state === 'sealed') &&
  JSON.stringify(c3.sealedLinks.map((link) => [link.id, link.fromFloor, link.fromGx, link.fromGy, link.toFloor, link.toGx, link.toGy])) ===
    JSON.stringify([
      ['torre_escalera_secreta_bajar', 5, 3.5, 16.5, 6, 2.5, 13.5],
      ['torre_escalera_secreta_subir', 6, 2.5, 13.5, 5, 3.5, 16.5],
    ]), c3.sealedLinks);
check('F1: único punto de entrada de pruebas torre_camara_seshat (8.5 · 8.5); sin point de escalera ni puertas ni readables',
  c3.teleports.torre_camara_seshat?.floor === 6 && c3.teleports.torre_camara_seshat.gx === 8.5 &&
  c3.teleports.torre_camara_seshat.gy === 8.5 && camara.debugEntry === 'torre_camara_seshat' &&
  c3.teleports.torre_escalera_secreta === undefined && camara.doors.length === 0 && camara.readables === undefined &&
  !Object.values(c3.anchors).some((anchor) => anchor.floor === 6));
check('M2, mapa original, rutas, enlaces y reparto anteriores son idénticos a la base 39abffb',
  sha(readFileSync(new URL('../data/abbey_map.json', import.meta.url), 'utf8')) === sha(gitFile('data/abbey_map.json')) &&
  sha(readFileSync(new URL('../data/rutas_a62.json', import.meta.url), 'utf8')) === sha(gitFile('data/rutas_a62.json')) &&
  JSON.stringify(c3.floors.slice(0, 6)) === JSON.stringify(baselineC3.floors) &&
  JSON.stringify(c3.stairs) === JSON.stringify(baselineC3.stairs) &&
  JSON.stringify(schedules.monks) === JSON.stringify(baselineSchedules.monks) &&
  JSON.stringify(schedules.c3) === JSON.stringify(baselineSchedules.c3) &&
  JSON.stringify(schedules.c3Sleep) === JSON.stringify(baselineSchedules.c3Sleep),
  { route: sha(gitFile('data/rutas_a62.json')).slice(0, 16) });
check('Solo la planta 6 recibe tres luminarias propias; las luces de 3–5 no cambian',
  camara.lights.map((light) => light.id).join('|') === 'luz_camara_seshat_umbral|luz_camara_seshat_centro|luz_camara_seshat_norte' &&
  JSON.stringify(c3.floors.slice(3, 6).map((floor) => floor.lights)) ===
    JSON.stringify(baselineC3.floors.slice(3, 6).map((floor) => floor.lights)));
check('Accesos nuevos con la regla ordinaria de la Torre; las seis franjas previas no cambian',
  Object.entries(schedules.zoneAccessBySlot).every(([slotId, access]) =>
    ['torre_camara_seshat', 'torre_escalera_secreta'].every((zone) =>
      access[zone] === (['completas', 'maitines'].includes(slotId) ? 'restricted' : 'open')) &&
    Object.keys(baselineSchedules.zoneAccessBySlot[slotId]).every((zone) =>
      access[zone] === baselineSchedules.zoneAccessBySlot[slotId][zone])));
check('M2 conserva barrera, 14 monjes, 84 franjas, 165 puntos, 35 técnicos y las dos únicas fuentes de la Torre',
  pb.doors.find((door) => door.id === 'paso_3_archivo')?.requiredKeyId === 'llave_biblioteca' &&
  JSON.stringify(pb.doors.find((door) => door.id === 'paso_3_archivo').allowedMonkIds) === JSON.stringify(['bibliotecario', 'prior', 'monje_prueba_a62']) &&
  JSON.stringify(pb.doors.find((door) => door.id === 'paso_3_archivo').deductionAccess.requiredAnyClueIds) === JSON.stringify(['ded_acceso_saboteado', 'ded_culpable_copista']) &&
  schedules.monks.length === 14 && schedules.monks.reduce((n, m) => n + Object.keys(m.schedule).length, 0) === 84 &&
  schedules.monks.reduce((n, m) => n + Object.values(m.schedule).reduce((sum, r) => sum + r.waypoints.length, 0), 0) === 165 &&
  route.waypoints.length === 35 && JSON.stringify([...new Set(route.waypoints.map((point) => point.floor))].sort()) === '[0,3,4]' &&
  JSON.stringify(clues.inspectables.filter((item) => c3.anchors[item.id]?.floor === 3).map((item) => item.id).sort()) === JSON.stringify(['mapa_biblioteca', 'tratado_prohibido']));

// ───────────────────────── 2 · Navegador ─────────────────────────
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH ? { executablePath: process.env.ABBEY_BROWSER_PATH } : { channel: 'chrome' });

async function openGame(viewport = { width: 1366, height: 768 }, path = '/') {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.setDefaultTimeout(25000);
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

async function clearToasts(page) {
  await page.evaluate(() => {
    for (const key of ['alertMessage', 'saveStatus']) { try { abbey[key] = ''; } catch { /* */ } }
    try { abbey.alertMessageTimer = 0; abbey.saveStatusTimer = 0; } catch { /* */ }
  });
}

async function prepare(page, floor, gx, gy, { slot = 2, lantern = false, level = 1, quiet = true } = {}) {
  await page.evaluate(([floor, gx, gy, slot, lantern, level, quiet]) => {
    const s = abbey;
    s.audio.setMuted(true); s.autoAdvance = false;
    s.setLiturgicalSlot(slot, false, true, true, 0);
    s.setShowLabels(false); s.setShowCollisions(false); s.setShowVisionDebug(false);
    for (const monk of s.monks) { monk.currentRoutine = null; monk.path = []; }
    if (s.pilotMonk) {
      const p = s.pilotMonk; p.currentRoutine = null; p.path = [];
      Object.assign(p, { floor: 4, gx: 2.5, gy: 2.5, state: 'RUTINA', alertMeter: 0, isSleeping: false });
    }
    s.switchFloor(floor, gx, gy, false);
    s.stairAutoRearmNeeded = true;
    let guard = 0;
    while (s.cameraLevel !== level && guard++ < 8) s.changeZoom(level > s.cameraLevel ? 1 : -1);
    if (lantern !== s.lanternOn) s.toggleLantern();
    if (quiet) { s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0; }
  }, [floor, gx, gy, slot, lantern, level, quiet]);
  await page.waitForFunction(() => Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 2 &&
    Math.abs(abbey.cameras.main.midPoint.y - (abbey.playerSprite.y - 12)) <= 2);
  await page.waitForTimeout(700);
}

async function holdUntil(page, keyName, predicate, arg = null, timeout = 15000) {
  await page.keyboard.down(keyName);
  try { await page.waitForFunction(predicate, arg, { timeout }); } finally { await page.keyboard.up(keyName); }
}

async function keyStepTo(page, gx, gy, timeout = 15000) {
  for (const [axis, target] of [['gx', gx + 0.5], ['gy', gy + 0.5]]) {
    const cur = await page.evaluate((axis) => abbey['player' + (axis === 'gx' ? 'Gx' : 'Gy')], axis);
    if (Math.abs(cur - target) <= 0.07) continue;
    const keyName = axis === 'gx' ? (cur < target ? 'd' : 'a') : (cur < target ? 's' : 'w');
    const value = keyName === 'd' || keyName === 's' ? target - 0.03 : target + 0.03;
    await holdUntil(page, keyName, (arg) => {
      const actual = arg.axis === 'gx' ? abbey.playerGx : abbey.playerGy;
      return arg.dir === 'd' || arg.dir === 's' ? actual >= arg.value : actual <= arg.value;
    }, { axis, dir: keyName, value }, timeout);
    await page.waitForTimeout(35);
  }
}

const point = (page) => page.evaluate(() => ({
  floor: abbey.currentFloor, gx: +abbey.playerGx.toFixed(3), gy: +abbey.playerGy.toFixed(3),
  zone: abbey.currentZoneId, zoom: abbey.cameras.main.zoom, level: abbey.cameraLevel,
}));
const trace = async (page, label, method) => {
  const p = await point(page); evidence.routeTrace.push({ label, method, ...p }); return p;
};

try {
  mainContext = await openGame();
  const { context, page, errors } = mainContext;
  await clearToasts(page);

  currentGroup = '2 · F1, siete plantas y estancia en pruebas';
  const f1 = await page.evaluate(() => ({
    buttons: document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]').length,
    ids: [...document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]')].map((b) => b.id),
    options: [...(document.getElementById('debug-room')?.options ?? [])].map((o) => o.value),
    names: abbey.mapData.floors.map((f) => f.shortName ?? f.name),
  }));
  check('F1 genera siete botones de planta y sólo añade torre_camara_seshat a las entradas de pruebas',
    f1.buttons === 7 && f1.ids.join(',') === 'btn-floor-0,btn-floor-1,btn-floor-2,btn-floor-3,btn-floor-4,btn-floor-5,btn-floor-6' &&
    f1.options.includes('torre_camara_seshat') && !f1.options.includes('torre_escalera_secreta') &&
    f1.names[6] === 'Cámara de Seshat', f1);
  const switched = [];
  for (const id of [0, 1, 2, 3, 4, 5, 6]) {
    await page.evaluate((floorId) => document.getElementById('btn-floor-' + floorId).click(), id);
    await page.waitForFunction((floorId) => abbey.currentFloor === floorId, id);
    await page.waitForTimeout(350);
    switched.push({ id, ...(await point(page)) });
  }
  check('F1 cambia a las siete plantas; la 6 aterriza en torre_camara_seshat (8.5 · 8.5)',
    switched.map((item) => item.floor).join(',') === '0,1,2,3,4,5,6' &&
    switched[6].zone === 'torre_camara_seshat' && near(switched[6].gx, 8.5, 0.02) && near(switched[6].gy, 8.5, 0.02), switched);
  await clearToasts(page);
  if (await page.evaluate(() => document.getElementById('debug-panel')?.classList.contains('collapsed'))) {
    await page.locator('#btn-toggle-debug').click();
  }
  await page.waitForTimeout(200);
  await snap(page, '01-f1-siete-plantas-1366.png');
  if (!(await page.evaluate(() => document.getElementById('debug-panel')?.classList.contains('collapsed')))) {
    await page.locator('#btn-toggle-debug').click();
  }
  await page.waitForTimeout(150);

  currentGroup = '3 · Recorrido real, colisiones, cámara y clic';
  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  await clearToasts(page);
  await trace(page, 'Entrada de pruebas F1 en la Cámara (8.5 · 8.5)', 'F1 / prepare');
  await snap(page, 'arte-01-camara-llegada-3x-1366.png');
  await page.evaluate(() => { while (abbey.cameraLevel > 0) abbey.changeZoom(-1); });
  await page.waitForTimeout(400);
  await clearToasts(page);
  await snap(page, 'arte-02-camara-entrada-2x-1366.png');

  const hits = {};
  const push = async (key, keyName, ms = 750) => {
    await page.keyboard.down(keyName); await page.waitForTimeout(ms); await page.keyboard.up(keyName);
    hits[key] = await point(page);
  };
  await prepare(page, 6, 8.5, 8.5, { level: 1 }); await push('plintoNorte', 'w');
  await prepare(page, 6, 6.5, 6.5, { level: 1 }); await push('plintoOeste', 'd');
  await prepare(page, 6, 8.5, 4.5, { level: 1 }); await push('plintoSur', 's');
  await prepare(page, 6, 10.5, 6.5, { level: 1 }); await push('plintoEste', 'a');
  await prepare(page, 6, 3.5, 2.5, { level: 1 }); await push('soporte', 'd');
  await prepare(page, 6, 6.5, 13.5, { level: 1 }); await push('sillar', 'a');
  await prepare(page, 6, 13.5, 14.5, { level: 1 }); await push('muroSur', 's');
  check('Colisiones reales: plinto por sus cuatro lados, soporte, muro de la escalera y muro sur detienen a Álvar',
    hits.plintoNorte.gy > 7.15 && hits.plintoNorte.gy < 7.6 &&
    hits.plintoOeste.gx > 6.5 && hits.plintoOeste.gx < 6.95 &&
    hits.plintoSur.gy > 4.45 && hits.plintoSur.gy < 4.95 &&
    hits.plintoEste.gx > 9.05 && hits.plintoEste.gx < 9.55 &&
    hits.soporte.gx > 3.5 && hits.soporte.gx < 3.95 &&
    hits.sillar.gx > 6.0 && hits.sillar.gx < 6.55 &&
    hits.muroSur.gy > 14.2 && hits.muroSur.gy < 14.8, hits);

  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  await page.keyboard.down('d');
  const stability = { maxCam: 0, maxSupport: 0, samples: 0 };
  try {
    for (let i = 0; i < 22; i++) {
      await page.waitForTimeout(30);
      const m = await page.evaluate(() => ({
        camX: abbey.cameras.main.midPoint.x, camY: abbey.cameras.main.midPoint.y,
        px: abbey.playerSprite.x, py: abbey.playerSprite.y, gx: abbey.playerGx, gy: abbey.playerGy,
        ix: (abbey.playerGx - abbey.playerGy) * 32, iy: (abbey.playerGx + abbey.playerGy) * 16,
      }));
      stability.maxCam = Math.max(stability.maxCam, Math.abs(m.camX - m.px), Math.abs(m.camY - (m.py - 12)));
      stability.maxSupport = Math.max(stability.maxSupport, Math.abs(m.px - m.ix), Math.abs(m.py - m.iy));
      stability.samples++;
    }
  } finally { await page.keyboard.up('d'); }
  check('La cámara mantiene el centro y el sprite su apoyo durante la marcha por la Cámara',
    stability.maxCam <= 6 && stability.maxSupport <= 2, stability);

  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  const clickPoint = await page.evaluate(() => {
    const cam = abbey.cameras.main;
    const wx = (6.5 - 8.5) * 32, wy = (6.5 + 8.5) * 16;
    return {
      sx: Math.round((wx - cam.midPoint.x) * cam.zoom + cam.width / 2),
      sy: Math.round((wy - cam.midPoint.y) * cam.zoom + cam.height / 2),
    };
  });
  await page.mouse.click(clickPoint.sx, clickPoint.sy);
  await page.waitForFunction(() => !abbey.activePath.length &&
    Math.hypot(abbey.playerGx - 6.5, abbey.playerGy - 8.5) < 0.28, null, { timeout: 9000 }).catch(() => {});
  const clickAfter = await point(page);
  check('Clic real sobre la losa visible (6,8): Álvar camina hasta ella',
    clickAfter.floor === 6 && near(clickAfter.gx, 6.5, 0.28) && near(clickAfter.gy, 8.5, 0.28), { clickPoint, clickAfter });
  await trace(page, 'Clic real en la losa visible (6,8) desde la entrada', 'ratón: clic sobre losa');

  // Tramo a pie con teclado: entrada → fila 8 → arco (3,10) → llegada (2.5,13.5).
  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  await keyStepTo(page, 3, 8);
  await trace(page, 'Entrada → fila 8 a poniente (3.5 · 8.5)', 'teclado: A sostenida');
  await keyStepTo(page, 3, 12);
  await trace(page, 'Paso por el arco bajo (3.5 · 10.5) y llegada al hueco (3.5 · 12.5)', 'teclado: S sostenida');
  await keyStepTo(page, 2, 13);
  const arrival = await trace(page, 'Llegada suroeste de la escalera (2.5 · 13.5)', 'teclado: A y S sostenidas');
  check('El recorrido con teclado alcanza la escalera interior por el único arco, sin salir de la planta 6',
    arrival.floor === 6 && arrival.zone === 'torre_escalera_secreta' && near(arrival.gx, 2.5, 0.08) && near(arrival.gy, 13.5, 0.08), arrival);
  await clearToasts(page);
  await snap(page, 'arte-04-escalera-llegada-3x-1366.png');
  const stairUi = await page.evaluate(() => ({
    nearby: abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null,
    cancela: abbey.children.list.some((o) => o.texture?.key === 'c3_camara_cancela' && o.visible),
    pestillo: abbey.children.list.some((o) => o.texture?.key === 'c3_camara_pestillo' && o.visible),
    peldanos: abbey.children.list.some((o) => o.texture?.key === 'c3_camara_peldanos' && o.visible),
    floor: abbey.currentFloor, doors: abbey.getFloorState(6).data.doors.length,
    groupsOnFloor: abbey.doorLockGroups.filter((group) => group.floor === 6).length,
  }));
  await page.keyboard.press('e'); await page.waitForTimeout(350);
  const stairAfterE = await point(page);
  check('Escalera, cancela y pestillo existen como arte inerte: E no interactúa, no hay puerta ni cambio de planta',
    stairUi.cancela && stairUi.pestillo && stairUi.peldanos && stairUi.nearby === null && stairUi.doors === 0 &&
    stairUi.groupsOnFloor === 0 && stairAfterE.floor === 6 && stairAfterE.zone === 'torre_escalera_secreta' && stairAfterE.floor === stairUi.floor,
    { stairUi, stairAfterE });

  currentGroup = '4 · Orden de dibujo y recortes';
  const artInfo = await page.evaluate(() => {
    const sprites = abbey.getFloorState(6).foreground
      .map((sprite) => ({ key: abbey.cutaway.originalKey(sprite), depth: sprite.depth, x: sprite.x, y: sprite.y }))
      .filter((sprite) => sprite.key.startsWith('c3_camara_'));
    return sprites;
  });
  const depthOf = (key) => artInfo.find((item) => item.key === key)?.depth ?? null;
  check('Las piezas de la Cámara se ordenan por pie: plinto 1512, soporte 1 1412, soporte 3 2112',
    depthOf('c3_camara_plinto') === 1512 && depthOf('c3_camara_pier_1') === 1412 &&
    depthOf('c3_camara_pier_3') === 2112 && depthOf('c3_camara_pier_0') === 712, artInfo);

  const cutState = () => page.evaluate(() => {
    const s = abbey, fs = s.getFloorState(6);
    const keys = [...s.cutaway.active.keys()].map((sprite) => s.cutaway.originalKey(sprite));
    const relevant = fs.foreground.filter((sprite) => {
      const key = s.cutaway.originalKey(sprite);
      return (key === 'c3_camara_plinto' || key.startsWith('c3_camara_pier_')) && !key.includes('_hueco');
    });
    const walls = fs.foreground.filter((sprite) => s.cutaway.originalKey(sprite).includes('_tw_crypt_'));
    return {
      keys, active: keys.filter((key) => key.startsWith('c3_camara_') || key.includes('_tw_crypt_')),
      restored: relevant.every((sprite) => sprite.texture.key === s.cutaway.originalKey(sprite) && sprite.alpha === 1),
      wallsRestored: walls.every((sprite) => sprite.texture.key === s.cutaway.originalKey(sprite)),
      sprites: [...relevant, ...walls].map((sprite) => ({ key: s.cutaway.originalKey(sprite), tex: sprite.texture.key, alpha: sprite.alpha })),
    };
  });
  await prepare(page, 6, 10.5, 1.5, { level: 1 });
  await clearToasts(page); await snap(page, 'recorte-plinto-antes-1366.png');
  await holdUntil(page, 'a', () => abbey.playerGx <= 8.55, null, 6000).catch(() => {});
  await holdUntil(page, 's', () => abbey.playerGy >= 4.15, null, 8000).catch(() => {});
  await page.waitForTimeout(180);
  const cutDais = await cutState();
  await clearToasts(page); await snap(page, 'recorte-plinto-durante-1366.png');
  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  const cutDaisAfter = await cutState();
  await clearToasts(page); await snap(page, 'recorte-plinto-despues-1366.png');

  await prepare(page, 6, 6.5, 12.5, { level: 1 });
  await clearToasts(page); await snap(page, 'recorte-sillar-antes-1366.png');
  await prepare(page, 6, 4.5, 12.5, { level: 1 });
  await page.waitForTimeout(200);
  const cutWall = await cutState();
  await clearToasts(page); await snap(page, 'recorte-sillar-durante-1366.png');
  await prepare(page, 6, 6.5, 12.5, { level: 1 });
  const cutWallAfter = await cutState();
  await clearToasts(page); await snap(page, 'recorte-sillar-despues-1366.png');

  const cutPierDuring = await page.evaluate(async () => {
    const s = abbey;
    s.switchFloor(6, 4.5, 1.5, false);
    await new Promise((resolve) => setTimeout(resolve, 230));
    return [...s.cutaway.active.keys()].map((sprite) => s.cutaway.originalKey(sprite)).filter((key) => key.startsWith('c3_camara_pier_'));
  });
  await prepare(page, 6, 7.5, 7.5, { level: 1 });
  const cutPierAfter = await cutState();
  evidence.cutaway = { cutDais, cutDaisAfter, cutWall, cutWallAfter, cutPierDuring, cutPierAfter };
  const restoredKey = (state, key) => !state.active.includes(key) &&
    state.sprites.some((sprite) => sprite.key === key) &&
    state.sprites.filter((sprite) => sprite.key === key).every((sprite) => sprite.tex === key && sprite.alpha === 1);
  const restoredWalls = cutWall.active.filter((key) => key.includes('_tw_crypt_') && !cutWallAfter.active.includes(key));
  check('Tras el plinto central y un soporte el recorte actúa; al salir se restaura la textura y el alfa 1',
    cutDais.active.includes('c3_camara_plinto') && restoredKey(cutDaisAfter, 'c3_camara_plinto') &&
    cutPierDuring.includes('c3_camara_pier_0') && restoredKey(cutPierAfter, 'c3_camara_pier_0'),
    { active: cutDais.active, daisAfter: restoredKey(cutDaisAfter, 'c3_camara_plinto'),
      pierDuring: cutPierDuring, pierAfter: restoredKey(cutPierAfter, 'c3_camara_pier_0') });
  check('Tras un sillar interior el recorte alcanza el muro de piedra y al volver se restituye por completo',
    restoredWalls.length > 0 && restoredWalls.every((key) => cutWallAfter.sprites
      .filter((sprite) => sprite.key === key).every((sprite) => sprite.tex === key && sprite.alpha === 1)),
    { duringCount: cutWall.active.filter((key) => key.includes('_tw_crypt_')).length,
      restoredCount: restoredWalls.length });

  currentGroup = '5 · Sello del Observatorio y textos';
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  if (!(await page.evaluate(() => document.getElementById('debug-panel')?.classList.contains('collapsed')))) {
    await page.locator('#btn-toggle-debug').click();
    await page.waitForTimeout(150);
  }
  const shelfBefore = await page.evaluate(() => {
    const s = abbey, fs = s.getFloorState(5);
    return {
      shelfTile: fs.data.structureRows[16][3], doors: fs.data.doors.length, readables: fs.data.readables ?? null,
      shelf: s.children.list.some((o) => o.texture && s.cutaway.originalKey(o) === 'c3_torre_estante_sur' && o.visible),
      markers: s.clueMarkers.filter((marker) => marker.floor === 5).length,
    };
  });
  const shelfNear = await page.evaluate(() => ({ nearby: abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null }));
  await page.keyboard.press('e'); await page.waitForTimeout(350);
  const shelfAfter = await page.evaluate(() => ({
    floor: abbey.currentFloor, modal: abbey.modalOpen,
    nearby: abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null,
    clues: abbey.mystery.exportState().discoveredIds.slice(),
  }));
  check('El estante sur sigue en (3,16): sin E, sin destello, sin modal, sin pista y sin enlace a la planta 6',
    shelfBefore.shelfTile === 'H' && shelfBefore.doors === 0 && shelfBefore.readables === null &&
    shelfBefore.shelf && shelfBefore.markers === 0 && shelfNear.nearby === null && shelfAfter.floor === 5 &&
    shelfAfter.modal === false && shelfAfter.nearby === null && shelfAfter.clues.length === 0, { shelfBefore, shelfNear, shelfAfter });
  await clearToasts(page);
  await snap(page, 'sello-observatorio-estante-1366.png');
  const obsLink = await page.evaluate(() => ({
    fromFive: abbey.mapData.stairs.filter((link) => link.fromFloor === 5).map((link) => `${link.id}->${link.toFloor}`),
    normalText: document.body.innerText,
    debugOpen: !document.getElementById('debug-panel')?.classList.contains('collapsed'),
  }));
  check('Ninguna interfaz normal nombra el acceso; F1 está plegado y desde la planta 5 sólo se baja al Aula',
    obsLink.debugOpen === false && obsLink.fromFive.length === 1 && obsLink.fromFive[0] === 'torre_escalera_alta_bajar->4' &&
    !/Cámara de Seshat|escalera secreta|sótano|\bSeshat\b/i.test(obsLink.normalText), { fromFive: obsLink.fromFive, debugOpen: obsLink.debugOpen });

  currentGroup = '6 · Luz, percepción y seis franjas';
  // Medidas de luz/percepción: las plantas 3–5 deben conservar sus recuentos de A.6.5.
  await prepare(page, 3, 45.5, 21.5, { level: 1 });
  const lightPerception = await page.evaluate(() => {
    const s = abbey;
    s.audio.setMuted(true);
    const p = s.pilotMonk;
    const originalRoutine = p.currentRoutine;
    s.applyLightingImmediate(4); s.slotIndex = 4; s.lanternOn = false;
    const light = [];
    for (const floor of [3, 4, 5, 6]) {
      const fs = s.getFloorState(floor);
      const samples = { floor, lit: 0, dark: 0 };
      for (let y = 0; y < fs.data.height; y++) for (let x = 0; x < fs.data.width; x++) {
        if (!s.isTileWalkable(floor, x, y)) continue;
        s.currentFloor = floor; s.playerGx = x + 0.5; s.playerGy = y + 0.5; s.lanternOn = false;
        s.updatePlayerIlluminationState();
        if (s.playerInLight) samples.lit++; else samples.dark++;
      }
      const ctx = { ...s.buildMonkContext(0), isNight: true, playerLanternOn: false, playerRestricted: true };
      ctx.playerInLight = true; const rangeLit = p.getDetectionRange(ctx);
      ctx.playerInLight = false; const rangeDark = p.getDetectionRange(ctx);
      light.push({ ...samples, rangeLit, rangeDark });
    }
    // La misma planta con zona restringida lleva al monje técnico a ALERTA.
    s.switchFloor(6, 8.5, 8.5, false);
    p.floor = 6; p.gx = 8.0; p.gy = 8.5; p.path = []; p.state = 'RUTINA'; p.alertMeter = 0; p.isSleeping = false;
    p.currentRoutine = null; p.facingAngle = 0;
    const baseCtx = s.buildMonkContext(0);
    const ctx = { ...baseCtx, isNight: true, currentGameHour: 22, playerInLight: false, playerLanternOn: false,
      escortInProgress: false, escortInCooldown: false, escortCooldown: 0, playerRestricted: true, onTriggerEscort: () => {} };
    const seen = p.canSeePoint(8.5, 8.5, p.getDetectionRange(ctx), ctx);
    for (let i = 0; i < 45 && p.state !== 'ALERTA'; i++) p.update(0.05, 50, ctx);
    const alert = { seen, state: p.state, meter: p.alertMeter };
    p.currentRoutine = originalRoutine;
    return { light, alert };
  });
  const oldLights = lightPerception.light.filter((item) => item.floor <= 5);
  check('A Completas las plantas 3–5 conservan exactamente 70/136, 50/182 y 34/200 celdas en luz/sombra',
    JSON.stringify(oldLights.map((item) => [item.floor, item.lit, item.dark])) === JSON.stringify([[3, 70, 136], [4, 50, 182], [5, 34, 200]]),
    oldLights);
  check('La planta 6 tiene luz y sombra propias y en las cuatro plantas el alcance nocturno sigue 4,5 / 2',
    lightPerception.light[3].lit > 0 && lightPerception.light[3].dark > 0 &&
    lightPerception.light.every((item) => item.rangeLit === 4.5 && item.rangeDark === 2) &&
    lightPerception.alert.seen && lightPerception.alert.state === 'ALERTA' && lightPerception.alert.meter >= 0.99,
    { floor6: lightPerception.light[3], alert: lightPerception.alert });
  evidence.perception = lightPerception;

  await prepare(page, 6, 8.5, 8.5, { level: 1 });
  const slotShots = [];
  for (let index = 0; index < 6; index++) {
    await page.evaluate((index) => {
      abbey.setLiturgicalSlot(index, false, true, true, 0);
      abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
    }, index);
    await page.waitForTimeout(650);
    const slotId = await page.evaluate(() => abbey.getLightingSlots()[abbey.slotIndex].id);
    const file = `luz-${String(index + 1).padStart(2, '0')}-${slotId}-camara-1366.png`;
    await snap(page, file);
    slotShots.push({ index, id: slotId, file, zoom: await page.evaluate(() => abbey.cameras.main.zoom) });
  }
  check('Las seis franjas se capturan en la Cámara con la misma cámara y zoom 3×',
    slotShots.length === 6 && slotShots.every((item) => item.zoom === 3) &&
    slotShots.map((item) => item.id).join('|') === 'laudes|tercia|sexta|visperas|completas|maitines', slotShots);
  evidence.slotShots = slotShots;
  await prepare(page, 6, 8.5, 8.5, { slot: 2, lantern: false, level: 1 });
  await clearToasts(page); await snap(page, 'candil-01-sexta-sin-1366.png');
  await page.evaluate(() => abbey.toggleLantern()); await page.waitForTimeout(500); await clearToasts(page);
  await snap(page, 'candil-02-sexta-con-1366.png');
  await prepare(page, 6, 8.5, 8.5, { slot: 5, lantern: false, level: 1 });
  await clearToasts(page); await snap(page, 'candil-03-maitines-sin-1366.png');
  await page.evaluate(() => abbey.toggleLantern()); await page.waitForTimeout(500); await clearToasts(page);
  await snap(page, 'candil-04-maitines-con-1366.png');
  const candleState = await page.evaluate(() => ({ on: abbey.lanternOn, slot: abbey.getLightingSlots()[abbey.slotIndex].id }));
  check('La Cámara se lee con y sin candil en Sexta y Maitines', candleState.on && candleState.slot === 'maitines', candleState);

  currentGroup = '7 · Guardado y recarga real';
  for (const saveCase of [
    { name: 'camara', floor: 6, gx: 6.5, gy: 8.5, zone: 'torre_camara_seshat', slot: 'slot1' },
    { name: 'observatorio', floor: 5, gx: 8.5, gy: 11.5, zone: 'torre_observatorio', slot: 'slot2' },
  ]) {
    await prepare(page, saveCase.floor, saveCase.gx, saveCase.gy, { slot: 2, lantern: true, level: 1 });
    const before = await page.evaluate(([slotKey]) => {
      const s = abbey;
      s.playerKeys.add('llave_biblioteca');
      s.playerRest = 58; s.globalSuspicion = 5; s.slotElapsed = 117.5;
      s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0;
      const ok = s.saveToSlot(slotKey, false);
      const raw = localStorage.getItem('misterio_abadia_c3_v1_' + slotKey);
      const saved = JSON.parse(raw);
      return {
        ok, rawHash: raw.length, rev: saved.revision, version: saved.version, layout: saved.layout,
        saved: { floor: saved.player.floor, gx: saved.player.gx, gy: saved.player.gy, zone: saved.simulation.zoneId,
          keys: saved.player.keys.slice().sort(), rest: saved.player.rest, suspicion: saved.world.globalSuspicion,
          elapsed: saved.world.slotElapsed, lantern: saved.player.lanternOn, clues: saved.mystery.discoveredIds.slice().sort() },
      };
    }, [saveCase.slot]);
    check(`Guardar en ${saveCase.name}: versión 2, layout c3-v1, revisión a65-v1 compatible`,
      before.ok && before.version === 2 && before.layout === 'c3-v1' && before.rev === 'a65-v1' &&
      before.saved.floor === saveCase.floor && near(before.saved.gx, saveCase.gx, 0.02) &&
      near(before.saved.gy, saveCase.gy, 0.02) && before.saved.zone === saveCase.zone, before);
    await page.screenshot({ path: shot(`recarga-${saveCase.name}-antes-1366.png`) });
    evidence.shots.push(`recarga-${saveCase.name}-antes-1366.png`);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
    const rawBeforeContinue = await page.evaluate(([slotKey]) => localStorage.getItem('misterio_abadia_c3_v1_' + slotKey), [saveCase.slot]);
    await page.getByRole('button', { name: 'Continuar partida' }).click();
    await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
      document.getElementById('title-screen')?.classList.contains('hidden'));
    await page.evaluate(() => { abbey.audio.setMuted(true); abbey.autoAdvance = false;
      abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
      abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0; });
    await page.waitForTimeout(600);
    const after = await page.evaluate(([slotKey]) => {
      const s = abbey;
      return { floor: s.currentFloor, gx: +s.playerGx.toFixed(2), gy: +s.playerGy.toFixed(2), zone: s.currentZoneId,
        keys: s.exportSaveData(slotKey).player.keys.slice().sort(), rest: s.playerRest, suspicion: s.globalSuspicion,
        elapsed: +s.slotElapsed.toFixed(2), lantern: s.lanternOn, monks: s.monks.length,
        rawSame: localStorage.getItem('misterio_abadia_c3_v1_' + slotKey) === slotKey, rawExact: null };
    }, [saveCase.slot]);
    const rawAfter = await page.evaluate(([slotKey]) => localStorage.getItem('misterio_abadia_c3_v1_' + slotKey), [saveCase.slot]);
    after.rawExact = rawAfter === rawBeforeContinue;
    check(`Recarga real en ${saveCase.name}: planta, posición, zona, llaves, vigor, sospecha, reloj, candil y ranura intacta`,
      after.floor === saveCase.floor && near(after.gx, saveCase.gx, 0.12) && near(after.gy, saveCase.gy, 0.12) &&
      after.zone === saveCase.zone && JSON.stringify(after.keys) === JSON.stringify(before.saved.keys) &&
      near(after.rest, before.saved.rest, 0.03) && near(after.suspicion, before.saved.suspicion, 0.03) &&
      Math.abs(after.elapsed - before.saved.elapsed) < 15 && after.lantern === before.saved.lantern &&
      after.monks === 14 && after.rawExact, { before: before.saved, after });
    await clearToasts(page);
    await snap(page, `recarga-${saveCase.name}-despues-1366.png`);
    evidence.saveEvidence.push({ name: saveCase.name, before: before.saved, after });
  }

  // Carga de una ranura a65-v1 anterior sin reescritura.
  const legacy = await page.evaluate(() => {
    const s = abbey;
    const base = s.exportSaveData('slot1');
    base.player.floor = 5; base.player.gx = 8.5; base.player.gy = 11.5;
    base.simulation.zoneId = 'torre_observatorio';
    base.revision = 'a65-v1'; base.savedAt = Date.now() - 60000;
    if (base.simulation.routeTestMonk) base.simulation.routeTestMonk.waypointIndex = 23;
    const raw = JSON.stringify(base);
    localStorage.setItem('misterio_abadia_c3_v1_slot3', raw);
    return raw;
  });
  const legacyLoad = await page.evaluate(() => {
    const rawBefore = localStorage.getItem('misterio_abadia_c3_v1_slot3');
    const ok = abbey.loadFromSlot('slot3');
    return { ok, floor: abbey.currentFloor, zone: abbey.currentZoneId, idx: abbey.pilotMonk?.waypointIndex ?? null,
      rawSame: rawBefore === localStorage.getItem('misterio_abadia_c3_v1_slot3'),
      rawHash: localStorage.getItem('misterio_abadia_c3_v1_slot3') === rawBefore };
  });
  check('Una partida a65-v1 anterior carga en Observatorio sin reescribir la ranura ni desplazar su índice técnico',
    legacyLoad.ok && legacyLoad.floor === 5 && legacyLoad.zone === 'torre_observatorio' &&
    legacyLoad.idx === 23 && legacyLoad.rawSame, legacyLoad);
  evidence.legacySave = { length: legacy.length, ...legacyLoad };

  check('La sesión principal de Chrome no registra errores de página ni de consola', errors.length === 0, errors.slice(0, 8));
  await context.close(); mainContext = null;

  currentGroup = '8 · Resoluciones, zooms y rótulos';
  const resEvidence = {};
  for (const [width, height, expected] of [[1366, 768, [2, 3, 4]], [1920, 1080, [3, 4, 6]], [2560, 1440, [4, 6, 8]]]) {
    const session = await openGame({ width, height });
    await prepare(session.page, 6, 8.5, 8.5, { level: 0, slot: 2 });
    const list = [];
    for (let level = 0; level < 3; level++) {
      await session.page.evaluate((target) => {
        let guard = 0; while (abbey.cameraLevel !== target && guard++ < 8) abbey.changeZoom(target > abbey.cameraLevel ? 1 : -1);
        abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
      }, level);
      await session.page.waitForFunction((target) => abbey.cameraLevel === target &&
        Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 2, level);
      await session.page.waitForTimeout(400);
      await clearToasts(session.page);
      const actual = await session.page.evaluate(() => ({ zoom: abbey.cameras.main.zoom, width: abbey.cameras.main.width, height: abbey.cameras.main.height, level: abbey.cameraLevel }));
      const file = `camara-${width}x${height}-nivel${level + 1}-${actual.zoom}x.png`;
      await snap(session.page, file);
      list.push({ level, file, actual });
    }
    check(`A ${width} × ${height} la Cámara cubre ${expected.map((z) => z + '×').join(', ')} sin rótulos de depuración`,
      list.length === 3 && list.every((item, i) => item.actual.zoom === expected[i] && item.actual.width === width &&
        item.actual.height === height && item.actual.level === i) && session.errors.length === 0,
      { list, errors: session.errors.slice(0, 5) });
    resEvidence[`${width}x${height}`] = list;
    await session.context.close();
  }
  evidence.resolutions = resEvidence;

  currentGroup = '9 · Cierre';
  check('El verificador cubrió datos, F1, recorrido, colisiones, recorte, sello, luz, guardado y nueve vistas de resolución',
    checks.length >= 28 && Object.keys(resEvidence).length === 3);
} catch (error) {
  failure = error;
  console.error(error?.stack ?? error);
} finally {
  try { if (mainContext) await mainContext.context.close(); } catch { /* */ }
  const report = {
    milestone: 'A.6.6', date: startedAt, finishedAt: new Date().toISOString(), node: process.version,
    browser: await browser.version(), viewport: '1366x768 + 1920x1080 + 2560x1440', baseUrl,
    baselineCommit, total: checks.length, passed: checks.filter((item) => item.ok).length,
    checks, failure: failure ? String(failure.message ?? failure) : null, evidence,
  };
  writeFileSync(shot('resultados.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await server.close();
  console.log(`A.6.6 · ${report.passed}/${report.total} comprobaciones · ${evidence.shots.length} capturas`);
  if (failure) { console.error('FALLO:', failure.message); process.exitCode = 1; }
}
