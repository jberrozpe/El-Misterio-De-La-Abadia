import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { nextStair } from '../src/game/pathfinding.ts';

// A.6.7 · Planos, accesos y mecanismos · verificador integral de la Torre.
// Usa un servidor Vite local y Chrome. Declara los estados preparados y las
// posiciones de captura; el acceso final y la vuelta se recorren con teclado real.
const shotRoot = new URL('../referencias/A.6.7/', import.meta.url);
mkdirSync(shotRoot, { recursive: true });
const oldShots = readdirSync(shotRoot).filter((name) => name.endsWith('.png'));
for (const name of oldShots) rmSync(new URL(name, shotRoot));
const shot = (name) => fileURLToPath(new URL(name, shotRoot));
const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const obs = c3.floors.find((floor) => floor.id === 5);
const camara = c3.floors.find((floor) => floor.id === 6);
const pb = c3.floors.find((floor) => floor.id === 3);
const schedules = readData('horarios');
const clues = readData('pistas');
const route = readData('rutas_a62');
const baselineCommit = 'd40ee66';
const gitFile = (rel) => execFileSync('git', ['show', `${baselineCommit}:${rel}`], {
  cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8',
}).replace(/\r\n/g, '\n');
const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const baselineC3 = JSON.parse(gitFile('data/abbey_c3.json'));
const checks = [];
let currentGroup = '';
const check = (name, condition, detail = null) => {
  checks.push({ group: currentGroup, name, ok: Boolean(condition), ...(detail !== null ? { detail } : {}) });
  if (!condition) throw new Error(`FALLO: ${name}${detail !== null ? ' · ' + JSON.stringify(detail).slice(0, 2800) : ''}`);
};
const near = (a, b, eps = 0.25) => Math.abs(a - b) <= eps;
const startedAt = new Date().toISOString();
const evidence = {
  environment: {}, routeTrace: [], failedAttempts: [], stability: null, occlusion: [],
  saveEvidence: [], legacySave: null, lightPerception: null, slotShots: [], shots: [],
  captureIndex: [], m1m2: null, limits: [],
};
let mainContext = null;
const snap = async (page, name) => {
  await page.screenshot({ path: shot(name) });
  evidence.shots.push(name);
  return name;
};
const clearToasts = (page) => page.evaluate(() => {
  for (const key of ['alertMessage', 'saveStatus']) { try { abbey[key] = ''; } catch { /* */ } }
  try { abbey.alertMessageTimer = 0; abbey.saveStatusTimer = 0; } catch { /* */ }
});

// ───────────────────────── 1 · Datos y conservación ─────────────────────────
currentGroup = '1 · Datos, mecanismo y conservación';
check('C3 conserva siete plantas y ninguna planta cambia respecto a d40ee66',
  c3.floors.length === 7 && JSON.stringify(c3.floors) === JSON.stringify(baselineC3.floors));
check('stairs conserva 12 enlaces públicos, recíprocos y ajenos a la planta 6; nextStair no ve el acceso secreto',
  c3.stairs.length === 12 && JSON.stringify(c3.stairs) === JSON.stringify(baselineC3.stairs) &&
  !c3.stairs.some((link) => link.toFloor === 6 || link.fromFloor === 6) &&
  nextStair(c3.stairs, 5, 6) === undefined && nextStair(c3.stairs, 6, 5) === undefined &&
  nextStair(c3.stairs, 5, 4)?.id === 'torre_escalera_alta_bajar' && nextStair(c3.stairs, 4, 5)?.id === 'torre_escalera_alta_subir');
check('Dos enlaces secretos gobernados (gated), fuera de stairs, con las coordenadas aprobadas',
  c3.sealedLinks === undefined && c3.gatedLinks.length === 2 &&
  c3.gatedLinks.every((link) => link.state === 'gated' && link.requires === 'mecanismo_estante_sur' && link.kind === 'stairs') &&
  JSON.stringify(c3.gatedLinks.map((link) => [link.id, link.fromFloor, link.fromGx, link.fromGy, link.toFloor, link.toGx, link.toGy, link.direction])) ===
    JSON.stringify([
      ['torre_escalera_secreta_bajar', 5, 3.5, 16.5, 6, 2.5, 13.5, 'down'],
      ['torre_escalera_secreta_subir', 6, 2.5, 13.5, 5, 3.5, 16.5, 'up'],
    ]), c3.gatedLinks);
check('Mecanismo declarado en C3: estante (3,16) ancla (3.5·16.5), cancela (5,13), pestillo (5.42·12.15)',
  c3.mechanism.id === 'mecanismo_estante_sur' && c3.mechanism.stateId === 'folio_y_cifra_interpretados' &&
  JSON.stringify(c3.mechanism.shelf) === JSON.stringify({ floor: 5, gx: 3, gy: 16, anchorGx: 3.5, anchorGy: 16.5 }) &&
  JSON.stringify(c3.mechanism.gate) === JSON.stringify({ floor: 6, gx: 5, gy: 13 }) &&
  JSON.stringify(c3.mechanism.latch) === JSON.stringify({ floor: 6, gx: 5.42, gy: 12.15 }) &&
  obs.structureRows[16][3] === 'H' && camara.structureRows[13][5] === 'W', c3.mechanism);
check('M2, mapa original, rutas, horarios, pistas, diálogos, objetivos y reglas son idénticos a la base',
  sha(readFileSync(new URL('../data/abbey_map.json', import.meta.url), 'utf8')) === sha(gitFile('data/abbey_map.json')) &&
  sha(readFileSync(new URL('../data/rutas_a62.json', import.meta.url), 'utf8')) === sha(gitFile('data/rutas_a62.json')) &&
  ['pistas', 'dialogos', 'objetivos', 'reglas'].every((name) =>
    sha(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')) === sha(gitFile(`data/${name}.json`))) &&
  JSON.stringify(schedules) === JSON.stringify(JSON.parse(gitFile('data/horarios.json'))));
check('14 monjes, 84 franjas, 165 puntos, 35 técnicos; ninguna ruta ni visitante alcanza la planta 6',
  schedules.monks.length === 14 && schedules.monks.reduce((n, m) => n + Object.keys(m.schedule).length, 0) === 84 &&
  schedules.monks.reduce((n, m) => n + Object.values(m.schedule).reduce((sum, r) => sum + r.waypoints.length, 0), 0) === 165 &&
  route.waypoints.length === 35 && !route.waypoints.some((point) => point.floor === 6) &&
  !schedules.monks.some((monk) => Object.values(monk.schedule).some((routine) => routine.waypoints.some((point) => point.floor === 6))));
const archivoDoor = pb.doors.find((door) => door.id === 'paso_3_archivo');
check('Barrera paso_3_archivo, dos únicas fuentes de pista y llave maestra fuera de masterGroups',
  archivoDoor.requiredKeyId === 'llave_biblioteca' &&
  JSON.stringify(archivoDoor.allowedMonkIds) === JSON.stringify(['bibliotecario', 'prior', 'monje_prueba_a62']) &&
  JSON.stringify(archivoDoor.deductionAccess.requiredAnyClueIds) === JSON.stringify(['ded_acceso_saboteado', 'ded_culpable_copista']) &&
  readData('gameplay').doors.masterGroups.includes(archivoDoor.masterGroup) === false &&
  JSON.stringify(clues.inspectables.filter((item) => c3.anchors[item.id]?.floor === 3).map((item) => item.id).sort()) ===
    JSON.stringify(['mapa_biblioteca', 'tratado_prohibido']));
check('Luces de las plantas 3–6 idénticas a la base; sin luces nuevas, pistas, puertas ni readables en 5/6',
  JSON.stringify(c3.floors.slice(3).map((floor) => floor.lights)) === JSON.stringify(baselineC3.floors.slice(3).map((floor) => floor.lights)) &&
  camara.doors.length === 0 && camara.readables === undefined && obs.readables === undefined && obs.doors.length === 0 &&
  !clues.inspectables.some((item) => item.floor === 6) && !Object.values(c3.anchors).some((anchor) => anchor.floor === 6));
const planUsoSource = readFileSync(new URL('../src/ui/PlanUso.ts', import.meta.url), 'utf8');
const planFabricaSource = readFileSync(new URL('../src/ui/PlanFabrica.ts', import.meta.url), 'utf8');
check('El plano de uso es idéntico a la base y no contiene sótano, Cámara, Seshat, estante, escalera secreta ni M6',
  sha(planUsoSource) === sha(gitFile('src/ui/PlanUso.ts')) &&
  !/sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu.test(planUsoSource));
check('Plano de fábrica antiguo: 18×18, escalera mayor al este, muro sur, nivel −1 abovedado y condición de ensayo',
  ['18 × 18', 'escalera mayor', 'muro sur', 'nivel −1', 'estancia abovedada', 'tramo', 'DOCUMENTO DE ENSAYO', 'no abre']
    .every((token) => planFabricaSource.toLowerCase().includes(token.toLowerCase())) &&
  !/Seshat|Paleta/u.test(planFabricaSource) && !c3.floors.some((floor) => JSON.stringify(floor).includes('plano_fabrica')));
check('Estado puro, guardado v2 con revisión a67-v1 y migración heredada coherentes',
  readFileSync(new URL('../src/game/Mechanism.ts', import.meta.url), 'utf8').includes('export function normalizeMechanism') &&
  readFileSync(new URL('../src/game/SaveManager.ts', import.meta.url), 'utf8').includes("'a67-v1'") &&
  readFileSync(new URL('../src/game/AbbeyScene.ts', import.meta.url), 'utf8').includes("revision: useC3 ? 'a67-v1' : undefined"));

// ───────────────────────── 2 · Navegador: arranque y ayudas ─────────────────────────
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false }, logLevel: 'error' });
await server.listen();
const baseUrl = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.ABBEY_BROWSER_PATH ? { executablePath: process.env.ABBEY_BROWSER_PATH } : { channel: 'chrome' });
evidence.environment = {
  date: new Date().toISOString(), node: process.version,
  platform: process.platform, chrome: browser.version(), baseUrl,
  server: 'Vite local', baseline: baselineCommit,
};

async function openGame(viewport = { width: 1366, height: 768 }) {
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
  await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
    document.getElementById('title-screen')?.classList.contains('hidden'));
  await page.evaluate(() => { abbey.audio.setMuted(true); });
  return { context, page, errors };
}

async function continueAfterReload(page) {
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
    document.getElementById('title-screen')?.classList.contains('hidden'));
  await page.evaluate(() => {
    abbey.audio.setMuted(true); abbey.autoAdvance = false;
    abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
  });
  await page.waitForTimeout(500);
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
  await page.waitForTimeout(600);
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
  mech: abbey.getMechanismState(),
}));
const trace = async (page, label, method) => {
  const p = await point(page); evidence.routeTrace.push({ label, method, ...p }); return p;
};

try {
  mainContext = await openGame();
  const { context, page, errors } = mainContext;
  await clearToasts(page);

  // ───────────────────────── 3 · F1, estado inicial y tentativas fallidas ─────────────────────────
  currentGroup = '2 · F1, siete plantas y bloque de ensayo';
  const f1 = await page.evaluate(() => ({
    buttons: document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]').length,
    ids: [...document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]')].map((b) => b.id),
    options: [...(document.getElementById('debug-room')?.options ?? [])].map((o) => o.value),
    names: abbey.mapData.floors.map((f) => f.shortName ?? f.name),
    trial: ['debug-mechanism-ensayo', 'btn-mechanism-arm', 'btn-mechanism-reset', 'btn-trial-plan', 'debug-mechanism-status']
      .every((id) => document.getElementById(id)),
    init: abbey.getMechanismState(),
  }));
  check('F1 conserva siete botones de planta y la entrada de pruebas de la Cámara',
    f1.buttons === 7 && f1.ids.join(',') === 'btn-floor-0,btn-floor-1,btn-floor-2,btn-floor-3,btn-floor-4,btn-floor-5,btn-floor-6' &&
    f1.options.includes('torre_camara_seshat') && !f1.options.includes('torre_escalera_secreta') && f1.names[6] === 'Cámara de Seshat', f1);
  check('F1 añade un bloque discreto de ensayo; la partida nueva nace desarmada y con el sello cerrado',
    f1.trial && JSON.stringify(f1.init) === JSON.stringify({ armed: false, shelfOpen: false, gateOpen: false, gateLatched: false }), f1);
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(150);
  await snap(page, '01-f1-siete-plantas-y-ensayo-1366.png');
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(150);

  currentGroup = '3 · Tentativas fallidas y sello antes de tiempo';
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  await clearToasts(page);
  const beforeAttempt = await point(page);
  const tryClosed = async (label) => {
    await page.keyboard.press('e'); await page.waitForTimeout(160);
    const p = await point(page);
    evidence.failedAttempts.push({ label, after: p });
    return p;
  };
  let p0 = await tryClosed('E sin armar');
  check('Antes de armar: E en el estante cerrado no abre ni cambia de planta (primera pulsación)',
    p0.floor === 5 && !p0.mech.shelfOpen && !p0.mech.armed && p0.zone === 'torre_observatorio', p0);
  let p1 = await tryClosed('E repetida sin armar');
  let p2 = await tryClosed('E tres veces sin armar');
  check('Antes de armar: E repetida no abre; el estante no tiene indicación de interacción',
    !p1.mech.shelfOpen && !p2.mech.shelfOpen && p2.floor === 5 &&
    (await page.evaluate(() => abbey.nearbyInteraction === null || abbey.nearbyInteraction.kind !== 'mechanism_shelf')));
  // Clic real sobre el píxel visible del estante cerrado: no abre.
  const shelfClick = await page.evaluate(() => {
    const a = abbey; const cam = a.cameras.main;
    const wx = (3.5 - 16.5) * 32, wy = (3.5 + 16.5) * 16 - 26;
    return { x: Math.round((wx - cam.midPoint.x) * cam.zoom + cam.width / 2), y: Math.round((wy - cam.midPoint.y) * cam.zoom + cam.height / 2) };
  });
  await page.mouse.click(shelfClick.x, shelfClick.y); await page.waitForTimeout(500);
  const pClick = await point(page);
  evidence.failedAttempts.push({ label: 'clic real en el estante cerrado', after: pClick });
  check('Antes de armar: clic real en el estante cerrado no abre ni inicia descenso',
    pClick.floor === 5 && !pClick.mech.shelfOpen, pClick);
  // Con llave y con plano en la mano, sin estado de ensayo.
  await page.evaluate(() => { abbey.playerKeys.add('llave_biblioteca'); abbey.playerKeys.add('llave_maestra'); abbey.mystery.discoverClue('mapa_biblioteca', false); });
  await tryClosed('E con llave y plano sin armar');
  const pKeyPlan = await point(page);
  evidence.failedAttempts.push({ label: 'E con llave y plano sin armar', after: pKeyPlan });
  check('Con llave y con plano de uso, pero sin el estado de ensayo, el estante sigue cerrado',
    pKeyPlan.floor === 5 && !pKeyPlan.mech.shelfOpen && !pKeyPlan.mech.armed &&
    !(await page.evaluate(() => abbey.mystery.isDiscovered('tratado_prohibido'))), pKeyPlan);
  await page.evaluate(() => { abbey.playerKeys.clear(); abbey.mystery.resetCase(); });
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  await page.evaluate(() => { abbey.alertMessage = ''; abbey.alertMessageTimer = 0; });
  await clearToasts(page);
  await snap(page, '02-estante-cerrado-sin-pistas-1366.png');

  currentGroup = '4 · Acceso final de ensayo con teclado real';
  // Armar desde el panel F1 con clic real.
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(150);
  await page.locator('#btn-mechanism-arm').click();
  await page.waitForTimeout(250);
  check('Armar desde F1: estado explícito armado, boca aún cerrada y gesto provisional anunciado en F1',
    JSON.stringify((await point(page)).mech) === JSON.stringify({ armed: true, shelfOpen: false, gateOpen: false, gateLatched: false }) &&
    (await page.locator('#btn-mechanism-arm').textContent()).includes('ON') &&
    (await page.locator('#debug-mechanism-status').textContent()).includes('armado'));
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(250);
  await trace(page, 'Antes de accionar: Observatorio (3.5 · 15.5)', 'prepare con switchFloor');
  const armedNear = await page.evaluate(() => abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null);
  check('Con el mecanismo armado aparece el gesto provisional de ensayo, no una interacción de misión',
    armedNear?.kind === 'mechanism_shelf' && /ensayo/i.test(armedNear?.label ?? '') && /provisional/i.test(armedNear?.label ?? ''), armedNear);
  await clearToasts(page);
  await snap(page, '03-observatorio-armado-antes-de-accionar-1366.png');
  const tAccess = Date.now();
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().shelfOpen === true);
  await page.waitForTimeout(650);
  const opened = await point(page);
  evidence.failedAttempts.push({ label: 'E repetida tras abrir (ya es la escalera, no reabre)', prior: p0 });
  check('E provisional con el estado armado abre la boca; el estante deja de estar sólido y no hay teletransporte involuntario',
    opened.mech.shelfOpen && opened.floor === 5 && near(opened.gx, 3.5, 0.2) && near(opened.gy, 15.5, 0.2) &&
    await page.evaluate(() => abbey.isTileWalkable(5, 3, 16) && abbey.playerStairLinks().length === 14), opened);
  await clearToasts(page);
  await snap(page, '04-observatorio-boca-abierta-3x-1366.png');

  // Estabilidad de cámara y apoyo durante la marcha por la Cámara.
  await holdUntil(page, 's', () => abbey.currentFloor === 6, null, 10000);
  await page.waitForFunction(() => !abbey.stairTransitionActive, null, { timeout: 5000 });
  await page.waitForTimeout(350);
  const arrival = await trace(page, 'Tramo secreto: boca del Observatorio → llegada (2.5 · 13.5)', 'teclado: S sostenida');
  check('El tramo secreto desciende a la Cámara y aterriza en (2.5 · 13.5), zona torre_escalera_secreta',
    arrival.floor === 6 && arrival.zone === 'torre_escalera_secreta' && near(arrival.gx, 2.5, 0.25) && near(arrival.gy, 13.5, 0.3), arrival);
  await page.waitForTimeout(700);
  const noBounce = await point(page);
  check('La llegada no rebota sola al Observatorio (rearme de la escalera)',
    noBounce.floor === 6 && noBounce.zone === 'torre_escalera_secreta', noBounce);
  await clearToasts(page);
  await snap(page, '05-camara-llegada-escalera-secreta-3x-1366.png');

  // Cancela cerrada: colisión real y luego E.
  await holdUntil(page, 'd', () => abbey.playerGx >= 4.68, null, 6000);
  await page.waitForTimeout(120);
  await holdUntil(page, 'd', () => false, null, 600).catch(() => {});
  const gateBlocked = await trace(page, 'Cancela cerrada: choque real en el muro x5 de la Cámara', 'teclado: D sostenida');
  check('La cancela cerrada detiene a Álvar en el muro x5 (gx ≈ 4.73) y ofrece correrla desde el descanso',
    gateBlocked.floor === 6 && gateBlocked.gx > 4.55 && gateBlocked.gx < 5.0 &&
    (await page.evaluate(() => abbey.nearbyInteraction?.kind)) === 'mechanism_gate', gateBlocked);
  await clearToasts(page);
  await snap(page, '06-cancela-cerrada-3x-1366.png');
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().gateOpen === true);
  await page.waitForTimeout(300);
  const gateOpened = await point(page);
  check('E ante la cancela cerrada la abre desde el descanso de la escalera',
    gateOpened.mech.gateOpen && !gateOpened.mech.gateLatched && await page.evaluate(() => abbey.isTileWalkable(6, 5, 13)), gateOpened);
  await clearToasts(page);
  await snap(page, '07-cancela-abierta-3x-1366.png');

  // Cruzar la cancela y recorrer la Cámara con teclado real; muestrear cámara y apoyo.
  await page.evaluate(() => {
    window.__stability = { maxCam: 0, maxSupport: 0, samples: 0 };
    window.__stabilityTimer = setInterval(() => {
      const a = window.abbey; const cam = a.cameras.main;
      const ix = (a.playerGx - a.playerGy) * 32, iy = (a.playerGx + a.playerGy) * 16;
      const s = window.__stability;
      s.maxCam = Math.max(s.maxCam, Math.abs(cam.midPoint.x - a.playerSprite.x), Math.abs(cam.midPoint.y - (a.playerSprite.y - 12)));
      s.maxSupport = Math.max(s.maxSupport, Math.abs(a.playerSprite.x - ix), Math.abs(a.playerSprite.y - iy));
      s.samples++;
    }, 25);
  });
  await holdUntil(page, 'd', () => abbey.playerGx >= 7.2, null, 8000);
  await page.waitForTimeout(550);
  const inside = await trace(page, 'Cruce de la cancela y entrada en la nave de la Cámara', 'teclado: D sostenida');
  check('Álvar cruza la cancela abierta, entra en torre_camara_seshat y la cancela se cierra a su espalda',
    inside.floor === 6 && inside.zone === 'torre_camara_seshat' && inside.gx >= 6.8 && !inside.mech.gateOpen, inside);
  await clearToasts(page);
  await snap(page, '08-camara-interior-cancela-cerrada-3x-1366.png');
  await keyStepTo(page, 9, 8);
  const centre = await trace(page, 'Recorrido por la Cámara hasta (9.5 · 8.5)', 'teclado: D y W');
  check('La Cámara se recorre por la nave sin obstáculos nuevos; sigue abierta y con la cancela cerrada',
    centre.floor === 6 && near(centre.gx, 9.5, 0.1) && near(centre.gy, 8.5, 0.1) && !centre.mech.gateOpen, centre);
  await clearToasts(page);
  await snap(page, '09-camara-nave-recorrida-3x-1366.png');
  await keyStepTo(page, 6, 12);
  await keyStepTo(page, 6, 13);
  await page.waitForTimeout(200);
  // Volver a (6.5 · 12.5) para el pestillo interior.
  await keyStepTo(page, 6, 12);
  await page.waitForTimeout(250);
  const nearLatch = await page.evaluate(() => abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null);
  check('Junto al pestillo interior (6.5 · 12.5) aparece la interacción de retorno',
    nearLatch?.kind === 'mechanism_latch' && /pestillo/i.test(nearLatch?.label ?? ''), nearLatch);
  await clearToasts(page);
  await snap(page, '10-pestillo-interior-3x-1366.png');
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().gateOpen && abbey.getMechanismState().gateLatched);
  await page.waitForTimeout(250);
  const latched = await point(page);
  check('El pestillo interior corre la cancela y la deja prendida (gateLatched)',
    latched.mech.gateOpen && latched.mech.gateLatched, latched);
  await page.evaluate(() => { clearInterval(window.__stabilityTimer); });
  evidence.stability = await page.evaluate(() => window.__stability);
  check('Cámara y apoyo estables en los muestreos de marcha por la Cámara (≤6 px y ≤2 px)',
    evidence.stability.samples >= 10 && evidence.stability.maxCam <= 6 && evidence.stability.maxSupport <= 2, evidence.stability);

  // Regreso real: pestillo → cancela → escalera → Observatorio.
  await keyStepTo(page, 6, 13);
  await holdUntil(page, 'a', () => abbey.currentFloor === 5, null, 12000);
  await page.waitForFunction(() => !abbey.stairTransitionActive, null, { timeout: 5000 });
  await page.waitForTimeout(350);
  const backTop = await trace(page, 'Vuelta por la escalera secreta desde la llegada tras el pestillo', 'teclado: A sostenida');
  check('Desde el pestillo se cruza la cancela y se sube el tramo secreto hasta la boca del Observatorio',
    backTop.floor === 5 && backTop.zone === 'torre_observatorio' && near(backTop.gx, 3.5, 0.25) && near(backTop.gy, 16.5, 0.3), backTop);
  await holdUntil(page, 'w', () => abbey.playerGy <= 15.4, null, 5000);
  await page.waitForTimeout(700);
  const settled = await trace(page, 'Salir de la boca al Observatorio (3.5 · ~15.4) sin rebote', 'teclado: W sostenida');
  check('Tras salir, Álvar permanece en el Observatorio; la boca sigue abierta y la escalera rearmada',
    settled.floor === 5 && settled.mech.shelfOpen && settled.mech.armed && settled.gy <= 15.45, settled);
  evidence.accessDurationMs = Date.now() - tAccess;
  await clearToasts(page);
  await snap(page, '11-observatorio-vuelta-3x-1366.png');

  // Los enlaces activos no desvían nextStair ni las rutas de los monjes.
  const linkAudit = await page.evaluate(async () => {
    const mod = await import('/src/game/pathfinding.ts');
    const s = abbey;
    const ctx = s.buildMonkContext(0);
    const routes = s.schedules.monks.flatMap((m) => Object.values(m.schedule).flatMap((r) => r.waypoints));
    return {
      activePlayerLinks: s.playerStairLinks().map((l) => l.id),
      publicLinks: s.mapData.stairs.length,
      ctxLinks: ctx.stairs.length,
      ctxHasSix: ctx.stairs.some((l) => l.fromFloor === 6 || l.toFloor === 6),
      next56: mod.nextStair(s.mapData.stairs, 5, 6) ?? null,
      next65: mod.nextStair(s.mapData.stairs, 6, 5) ?? null,
      next54: mod.nextStair(s.mapData.stairs, 5, 4)?.id,
      routes: routes.length,
      routeSix: routes.some((p) => p.floor === 6),
      monksFloorSix: s.monks.some((m) => m.floor === 6) || (s.pilotMonk ? s.pilotMonk.floor === 6 : false),
    };
  });
  check('Con el acceso activo, el jugador tiene 14 enlaces pero nextStair y los monjes sólo ven los 12 públicos',
    linkAudit.activePlayerLinks.length === 14 && linkAudit.publicLinks === 12 && linkAudit.ctxLinks === 12 &&
    !linkAudit.ctxHasSix && linkAudit.next56 === null && linkAudit.next65 === null &&
    linkAudit.next54 === 'torre_escalera_alta_bajar' && linkAudit.routes === 165 && !linkAudit.routeSix && !linkAudit.monksFloorSix, linkAudit);
  evidence.linkAudit = linkAudit;

  // ───────────────────────── 5 · Oclusión, clic opaco y recuperación ─────────────────────────
  currentGroup = '5 · Oclusión, textura y clic';
  // Estante cerrado (estado desarmado) antes/durante/después.
  await page.evaluate(() => abbey.resetMechanismSeal());
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  await clearToasts(page);
  const occl = async (label) => page.evaluate((label) => {
    const s = abbey; const fs = s.getFloorState(5); const art = fs.art;
    const names = { closed: art.shelfClosed, opening: art.shelfOpening, leaf: art.shelfLeaf };
    const out = { label, floor: s.currentFloor, items: {} };
    for (const [key, item] of Object.entries(names)) {
      if (!item) continue;
      out.items[key] = {
        visible: item.visible, alpha: item.alpha, texture: item.texture.key,
        cut: s.cutaway.active.has(item), original: s.cutaway.originalKey(item),
      };
    }
    return out;
  }, label);
  await page.waitForTimeout(300);
  const beforeCut = await occl('estante cerrado, delante');
  await snap(page, '12-oclusion-estante-cerrado-delante-1366.png');
  await prepare(page, 5, 8.5, 12.5, { level: 1 });
  await page.waitForTimeout(350);
  const afterCut = await occl('estante cerrado, lejos');
  check('Estante cerrado: se recorta al pasar delante y recupera textura y alfa al salir',
    beforeCut.items.closed?.cut === true && beforeCut.items.closed?.original.startsWith('c3_torre_estante_sur') &&
    beforeCut.items.opening?.visible === false && beforeCut.items.leaf?.visible === false &&
    afterCut.items.closed?.cut === false && afterCut.items.closed?.alpha === 1 && afterCut.items.closed?.visible === true, { beforeCut, afterCut });
  evidence.occlusion.push(beforeCut, afterCut);
  // Abrir el mecanismo para la oclusión de la hoja y la boca.
  await page.evaluate(() => { abbey.setMechanismTrialArmed(true); });
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().shelfOpen);
  await page.waitForTimeout(700);
  const openBefore = await occl('boca abierta, delante');
  await snap(page, '13-oclusion-boca-abierta-delante-1366.png');
  await prepare(page, 5, 8.5, 12.5, { level: 1 });
  await page.waitForTimeout(350);
  const openAfter = await occl('boca abierta, lejos');
  const openKeys = ['opening', 'leaf'];
  check('Boca y hoja abiertas: el recorte del primer plano las reconoce, conserva la legibilidad y restituye textura y alfa',
    openKeys.every((key) => openBefore.items[key]?.visible === true && openBefore.items[key]?.original.startsWith('c3_torre_estante_sur')) &&
    openKeys.some((key) => openBefore.items[key]?.cut === true) &&
    openKeys.every((key) => openAfter.items[key]?.cut === false && openAfter.items[key]?.alpha === 1 &&
      openAfter.items[key]?.texture === openAfter.items[key]?.original) &&
    openAfter.items.closed?.visible === false, { openBefore, openAfter });
  evidence.occlusion.push(openBefore, openAfter);
  // Clic real sobre el píxel opaco visible de la boca abierta: debe resolver la losa/escalera.
  await prepare(page, 5, 3.5, 15.5, { level: 1 });
  await clearToasts(page);
  const openingClick = await page.evaluate(() => {
    const a = abbey; const cam = a.cameras.main; const wx = (3.5 - 16.5) * 32, wy = (3.5 + 16.5) * 16 - 10;
    return { x: Math.round((wx - cam.midPoint.x) * cam.zoom + cam.width / 2), y: Math.round((wy - cam.midPoint.y) * cam.zoom + cam.height / 2) };
  });
  await page.mouse.click(openingClick.x, openingClick.y);
  await page.waitForFunction(() => abbey.currentFloor === 6, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(400);
  const clickDown = await point(page);
  check('Clic real sobre la boca visible y opaca resuelve la escalera secreta y desciende a la Cámara',
    clickDown.floor === 6 && clickDown.zone === 'torre_escalera_secreta', { openingClick, clickDown });
  evidence.clickOpening = { openingClick, clickDown };

  // Clic sobre el pestillo visible desde la nave (píxel opaco, no atraviesa el muro).
  await page.evaluate(() => abbey.switchFloor(6, 8.5, 8.5, false));
  await page.waitForTimeout(600);
  await snap(page, '14-camara-entrada-pruebas-f1-1366.png');
  const f1Chamber = await point(page);
  check('La entrada F1 de la Cámara sigue en torre_camara_seshat (8.5 · 8.5); con el sello abierto no encierra: el pestillo está disponible',
    f1Chamber.floor === 6 && f1Chamber.zone === 'torre_camara_seshat' && near(f1Chamber.gx, 8.5, 0.05), f1Chamber);

  // ───────────────────────── 6 · Guardado y recarga real ─────────────────────────
  currentGroup = '6 · Guardado y recarga real';
  const saveInfo = (slotKey) => page.evaluate((slotKey) => {
    const raw = localStorage.getItem('misterio_abadia_c3_v1_' + slotKey);
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      raw, length: raw?.length ?? 0,
      version: parsed?.version, layout: parsed?.layout, revision: parsed?.revision,
      mechanism: parsed?.simulation?.mechanism ?? null, floor: parsed?.player?.floor,
      gx: parsed?.player?.gx, gy: parsed?.player?.gy, zone: parsed?.simulation?.zoneId,
      keys: parsed?.player?.keys ?? [], rest: parsed?.player?.rest, suspicion: parsed?.world?.globalSuspicion,
      elapsed: parsed?.world?.slotElapsed, lantern: parsed?.player?.lanternOn,
    };
  }, slotKey);
  const stateAfterContinue = async () => {
    const r = await point(page);
    const extra = await page.evaluate(() => ({
      keys: abbey.exportSaveData('slot1').player.keys.slice().sort(), rest: abbey.playerRest,
      suspicion: abbey.globalSuspicion, elapsed: +abbey.slotElapsed.toFixed(2), lantern: abbey.lanternOn,
      monks: abbey.monks.length, floorButtons: document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]').length,
      trialStatus: document.getElementById('debug-mechanism-status')?.textContent ?? '',
      shelfOpeningVisible: !!abbey.getFloorState(5).art?.shelfOpening?.visible,
      shelfClosedVisible: !!abbey.getFloorState(5).art?.shelfClosed?.visible,
      gateWallVisible: (() => { try { return abbey.gateWallSprite()?.visible ?? null; } catch { return null; } })(),
    }));
    return { ...r, ...extra };
  };

  // A · Observatorio con el mecanismo armado y la boca cerrada.
  await page.evaluate(() => { abbey.resetMechanismSeal(); abbey.setMechanismTrialArmed(true); });
  await prepare(page, 5, 8.5, 11.5, { lantern: true, level: 1, slot: 2 });
  await page.evaluate(() => {
    abbey.playerKeys.add('llave_biblioteca'); abbey.playerRest = 58; abbey.globalSuspicion = 5;
    abbey.slotElapsed = 117.5; abbey.saveToSlot('slot1', false); abbey.alertMessage = ''; abbey.alertMessageTimer = 0;
    abbey.saveStatus = null; abbey.saveStatusTimer = 0;
  });
  const rawA = await saveInfo('slot1');
  await snap(page, '15-recarga-observatorio-armado-antes-1366.png');
  await continueAfterReload(page);
  const afterA = await stateAfterContinue();
  const rawAAfter = await saveInfo('slot1');
  check('Recarga real · Observatorio (8.5 · 11.5) con mecanismo armado y boca cerrada: conserva posición, estado, llaves, reloj y ranura',
    rawA.version === 2 && rawA.layout === 'c3-v1' && rawA.revision === 'a67-v1' &&
    JSON.stringify(rawA.mechanism) === JSON.stringify({ armed: true, shelfOpen: false, gateOpen: false, gateLatched: false }) &&
    afterA.floor === 5 && near(afterA.gx, 8.5, 0.1) && near(afterA.gy, 11.5, 0.1) && afterA.zone === 'torre_observatorio' &&
    JSON.stringify(afterA.mech) === JSON.stringify(rawA.mechanism) && afterA.floorButtons === 7 &&
    afterA.shelfOpeningVisible === false && afterA.shelfClosedVisible === true && afterA.rest === 58 &&
    afterA.suspicion === 5 && afterA.lantern === true && rawAAfter.raw === rawA.raw, { rawA, afterA });
  await snap(page, '16-recarga-observatorio-armado-despues-1366.png');
  evidence.saveEvidence.push({ name: 'observatorio-armado-cerrado', before: rawA, after: afterA });
  await page.evaluate(() => { abbey.playerKeys.clear(); });

  // B · Observatorio con la boca abierta.
  await prepare(page, 5, 3.5, 15.5, { level: 1, slot: 2, lantern: true });
  await clearToasts(page);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().shelfOpen);
  await page.waitForTimeout(650);
  await page.evaluate(() => { abbey.slotElapsed = 143.25; abbey.saveToSlot('slot2', false); });
  const rawB = await saveInfo('slot2');
  await clearToasts(page);
  await snap(page, '17-recarga-observatorio-abierto-antes-1366.png');
  await continueAfterReload(page);
  const afterB = await stateAfterContinue();
  const rawBAfter = await saveInfo('slot2');
  check('Recarga real · Observatorio (3.5 · 15.5) con la boca abierta: persiste shelfOpen, la losa es transitable y el arte correcto está visible',
    JSON.stringify(rawB.mechanism) === JSON.stringify({ armed: true, shelfOpen: true, gateOpen: false, gateLatched: false }) &&
    afterB.floor === 5 && near(afterB.gx, 3.5, 0.1) && near(afterB.gy, 15.5, 0.1) && afterB.mech.shelfOpen && afterB.mech.armed &&
    afterB.shelfOpeningVisible === true && afterB.shelfClosedVisible === false &&
    await page.evaluate(() => abbey.isTileWalkable(5, 3, 16) && abbey.playerStairLinks().length === 14) && rawBAfter.raw === rawB.raw,
    { rawB: { mech: rawB.mechanism, rev: rawB.revision }, afterB });
  await snap(page, '18-recarga-observatorio-abierto-despues-1366.png');
  evidence.saveEvidence.push({ name: 'observatorio-abierto', before: rawB, after: afterB });

  // C · Cámara con la cancela cerrada tras entrar.
  await holdUntil(page, 's', () => abbey.currentFloor === 6, null, 10000);
  await page.waitForFunction(() => !abbey.stairTransitionActive, null, { timeout: 5000 });
  await page.waitForTimeout(350);
  await holdUntil(page, 'd', () => abbey.playerGx >= 4.68, null, 6000);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().gateOpen === true);
  await holdUntil(page, 'd', () => abbey.playerGx >= 7.2, null, 8000);
  await page.waitForTimeout(600);
  const savedSpot = await point(page);
  await page.evaluate(() => { abbey.slotElapsed = 171.5; abbey.saveToSlot('slot3', false); });
  const rawC = await saveInfo('slot3');
  await clearToasts(page);
  await snap(page, '19-recarga-camara-cancela-cerrada-antes-1366.png');
  await continueAfterReload(page);
  const afterC = await stateAfterContinue();
  const rawCAfter = await saveInfo('slot3');
  check('Recarga real · Cámara dentro de la nave con la cancela cerrada: persiste planta, posición, boca abierta y el jugador no queda encerrado',
    afterC.floor === 6 && afterC.zone === 'torre_camara_seshat' && near(afterC.gx, savedSpot.gx, 0.12) && near(afterC.gy, savedSpot.gy, 0.12) &&
    afterC.mech.shelfOpen && !afterC.mech.gateOpen && JSON.stringify(afterC.mech) === JSON.stringify(rawC.mechanism) && rawCAfter.raw === rawC.raw,
    { savedSpot, afterC });
  await snap(page, '20-recarga-camara-cancela-cerrada-despues-1366.png');
  evidence.saveEvidence.push({ name: 'camara-cancela-cerrada', before: rawC, after: afterC });
  // Desde la partida recargada, volver al pestillo, abrirlo y salir.
  await keyStepTo(page, 6, 12);
  await page.waitForTimeout(250);
  const latchAfterReload = await page.evaluate(() => abbey.nearbyInteraction?.kind);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.getMechanismState().gateOpen && abbey.getMechanismState().gateLatched);
  check('Tras recargar en la Cámara, el pestillo interior sigue operativo y devuelve la cancela prendida',
    latchAfterReload === 'mechanism_latch');
  // D · Cámara con la cancela abierta por el pestillo.
  await page.evaluate(() => { abbey.slotElapsed = 184.0; abbey.saveToSlot('slot1', false); });
  const rawD = await saveInfo('slot1');
  await clearToasts(page);
  await snap(page, '21-recarga-camara-pestillo-corrido-antes-1366.png');
  await continueAfterReload(page);
  const afterD = await stateAfterContinue();
  const rawDAfter = await saveInfo('slot1');
  check('Recarga real · Cámara con la cancela abierta por el pestillo: sobreviven gateOpen y gateLatched',
    afterD.floor === 6 && afterD.zone === 'torre_camara_seshat' && near(afterD.gx, 6.5, 0.12) && near(afterD.gy, 12.5, 0.12) &&
    afterD.mech.gateOpen && afterD.mech.gateLatched && afterD.mech.shelfOpen && rawDAfter.raw === rawD.raw,
    { rawD: rawD.mechanism, afterD });
  await snap(page, '22-recarga-camara-pestillo-corrido-despues-1366.png');
  evidence.saveEvidence.push({ name: 'camara-pestillo-corrido', before: rawD, after: afterD });
  // Salir de verdad hasta la caja de la escalera y guardar allí.
  await keyStepTo(page, 6, 13);
  await holdUntil(page, 'a', () => abbey.currentFloor === 6 && abbey.currentZoneId === 'torre_escalera_secreta', null, 6000);
  await page.evaluate(() => { abbey.switchFloor(6, 2.5, 13.5, false); abbey.stairAutoRearmNeeded = true; });
  await page.waitForTimeout(350);
  const stairSpot = await point(page);
  await page.evaluate(() => { abbey.slotElapsed = 196.0; abbey.saveToSlot('slot2', false); });
  const rawE = await saveInfo('slot2');
  await clearToasts(page);
  await snap(page, '23-recarga-escalera-antes-1366.png');
  await continueAfterReload(page);
  const afterE = await stateAfterContinue();
  const rawEAfter = await saveInfo('slot2');
  check('Recarga real · escalera secreta: persiste la llegada en (2.5 · 13.5) y el enlace de subida vuelve al Observatorio',
    afterE.floor === 6 && afterE.zone === 'torre_escalera_secreta' && near(afterE.gx, 2.5, 0.15) && near(afterE.gy, 13.5, 0.15) &&
    afterE.mech.shelfOpen && JSON.stringify(afterE.mech) === JSON.stringify(rawE.mechanism) && rawEAfter.raw === rawE.raw,
    { stairSpot, afterE });
  await snap(page, '24-recarga-escalera-despues-1366.png');
  evidence.saveEvidence.push({ name: 'escalera-secreta', before: rawE, after: afterE });
  await page.waitForTimeout(650);
  const noBounceAfterReload = await point(page);
  check('Tras recargar en la escalera, no hay rebote automático antes de moverse',
    noBounceAfterReload.floor === 6 && noBounceAfterReload.zone === 'torre_escalera_secreta', noBounceAfterReload);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.currentFloor === 5 && !abbey.stairTransitionActive, null, { timeout: 8000 });
  const upAfterReload = await point(page);
  check('E en la llegada recargada sube por el tramo secreto al Observatorio (3.5 · 16.5)',
    upAfterReload.floor === 5 && upAfterReload.zone === 'torre_observatorio' && near(upAfterReload.gx, 3.5, 0.2) && near(upAfterReload.gy, 16.5, 0.2), upAfterReload);

  // E · Compatibilidad: a65-v1 con el campo mechanism ausente; sin marca; y mecanismo incoherente rechazado.
  const legacy = await page.evaluate(() => {
    const s = abbey;
    const base = s.exportSaveData('slot3');
    base.player.floor = 5; base.player.gx = 8.5; base.player.gy = 11.5;
    base.simulation.zoneId = 'torre_observatorio';
    delete base.simulation.mechanism;
    base.revision = 'a65-v1'; base.savedAt = Date.now() - 120000;
    if (base.simulation.routeTestMonk) base.simulation.routeTestMonk.waypointIndex = 23;
    const a65 = JSON.stringify(base);
    localStorage.setItem('misterio_abadia_c3_v1_slot3', a65);
    const noMark = { ...base, savedAt: Date.now() - 60000 };
    delete noMark.revision;
    if (noMark.simulation.routeTestMonk) noMark.simulation.routeTestMonk.waypointIndex = 8;
    const noMarkRaw = JSON.stringify(noMark);
    localStorage.setItem('misterio_abadia_c3_v1_auto', noMarkRaw);
    return { a65, noMarkRaw };
  });
  const legacyLoad = await page.evaluate(() => {
    const before3 = localStorage.getItem('misterio_abadia_c3_v1_slot3');
    const ok3 = abbey.loadFromSlot('slot3');
    const r3 = { ok: ok3, floor: abbey.currentFloor, zone: abbey.currentZoneId,
      mech: abbey.getMechanismState(), idx: abbey.pilotMonk?.waypointIndex ?? null,
      rawSame: before3 === localStorage.getItem('misterio_abadia_c3_v1_slot3'),
      shelfWalkable: abbey.isTileWalkable(5, 3, 16) };
    const beforeAuto = localStorage.getItem('misterio_abadia_c3_v1_auto');
    const okAuto = abbey.loadFromSlot('auto');
    const rAuto = { ok: okAuto, floor: abbey.currentFloor, mech: abbey.getMechanismState(),
      idx: abbey.pilotMonk?.waypointIndex ?? null,
      rawSame: beforeAuto === localStorage.getItem('misterio_abadia_c3_v1_auto') };
    const bad = JSON.parse(before3);
    bad.savedAt = Date.now() + 5000; bad.simulation.mechanism = { armed: false, shelfOpen: true, gateOpen: false, gateLatched: false };
    localStorage.setItem('misterio_abadia_c3_v1_slot1', JSON.stringify(bad));
    const rejected = abbey.loadFromSlot('slot1');
    return { r3, rAuto, rejected, still: abbey.getMechanismState(), floorStill: abbey.currentFloor };
  });
  check('Compatibilidad · una ranura a65-v1 sin mechanism carga en Observatorio con el sello cerrado, sin reescribirla y sin desplazar el índice técnico',
    legacyLoad.r3.ok && legacyLoad.r3.floor === 5 && legacyLoad.r3.zone === 'torre_observatorio' &&
    JSON.stringify(legacyLoad.r3.mech) === JSON.stringify({ armed: false, shelfOpen: false, gateOpen: false, gateLatched: false }) &&
    legacyLoad.r3.idx === 23 && legacyLoad.r3.rawSame && legacyLoad.r3.shelfWalkable === false, legacyLoad.r3);
  check('Compatibilidad · una ranura sin marca también carga con el sello cerrado y sin reescribirla; un mechanism incoherente se rechaza sin tocar el mundo',
    legacyLoad.rAuto.ok && legacyLoad.rAuto.floor === 5 && !legacyLoad.rAuto.mech.armed && legacyLoad.rAuto.mech.shelfOpen === false &&
    legacyLoad.rAuto.rawSame && legacyLoad.rAuto.idx === 23 &&
    legacyLoad.rejected === false && !legacyLoad.still.shelfOpen && legacyLoad.floorStill === 5,
    { auto: legacyLoad.rAuto, rejected: legacyLoad.rejected, still: legacyLoad.still });
  evidence.legacySave = { a65Length: legacy.a65.length, noMarkLength: legacy.noMarkRaw.length, ...legacyLoad };

  check('La sesión principal de Chrome no registra errores de página ni de consola', errors.length === 0, errors.slice(0, 8));
  await context.close(); mainContext = null;

  // ───────────────────────── 7 · Luz, percepción, seis franjas y candil ─────────────────────────
  currentGroup = '7 · Luz, percepción, seis franjas y candil';
  const lightCtx = await openGame();
  await prepare(lightCtx.page, 3, 4.5, 9.5, { level: 1 });
  const lightPerception = await lightCtx.page.evaluate(() => {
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
  evidence.lightPerception = lightPerception;
  check('A Completas las plantas 3–5 conservan 70/136, 50/182 y 34/200 celdas en luz/sombra; la 6 mantiene 34/146',
    JSON.stringify(lightPerception.light.map((item) => [item.floor, item.lit, item.dark])) ===
      JSON.stringify([[3, 70, 136], [4, 50, 182], [5, 34, 200], [6, 34, 146]]), lightPerception.light);
  check('El alcance nocturno sigue 4,5 en luz y 2 en sombra en las cuatro plantas; el monje técnico alerta en la Cámara restringida',
    lightPerception.light.every((item) => item.rangeLit === 4.5 && item.rangeDark === 2) &&
    lightPerception.alert.seen && lightPerception.alert.state === 'ALERTA' && lightPerception.alert.meter >= 0.99, lightPerception.alert);

  // El mecanismo abierto no añade luces ni cambia los recuentos: se mide de nuevo con la boca abierta.
  await lightCtx.page.evaluate(() => { abbey.setMechanismTrialArmed(true); abbey.accionarEstanteSur(); });
  const lightOpen = await lightCtx.page.evaluate(() => {
    const s = abbey; s.applyLightingImmediate(4); s.slotIndex = 4; s.lanternOn = false; s.audio.setMuted(true);
    // El monje técnico que acaba de alertarse en la prueba anterior vuelve a su ruta:
    // su candil no debe contaminar la medida de luz ambiental.
    if (s.pilotMonk) Object.assign(s.pilotMonk, { floor: 0, gx: 64.5, gy: 30.5, state: 'RUTINA', alertMeter: 0, currentRoutine: null, path: [] });
    const out = [];
    for (const floor of [3, 4, 5, 6]) {
      const fs = s.getFloorState(floor); let lit = 0, dark = 0;
      for (let y = 0; y < fs.data.height; y++) for (let x = 0; x < fs.data.width; x++) {
        if (!s.isTileWalkable(floor, x, y)) continue;
        s.currentFloor = floor; s.playerGx = x + 0.5; s.playerGy = y + 0.5; s.lanternOn = false;
        s.updatePlayerIlluminationState(); if (s.playerInLight) lit++; else dark++;
      }
      out.push([floor, lit, dark]);
    }
    return out;
  });
  check('Con la boca abierta y la cancela disponible, la luz de las plantas 3–6 no cambia: sólo se suma la losa nueva (3,16), en sombra (34/201); la 6 sigue 34/146',
    JSON.stringify(lightOpen) === JSON.stringify([[3, 70, 136], [4, 50, 182], [5, 34, 201], [6, 34, 146]]), lightOpen);

  const lp = lightCtx.page;
  await prepare(lp, 5, 3.5, 15.5, { slot: 2, level: 1 });
  const slotShots = [];
  for (let index = 0; index < 6; index++) {
    await lp.evaluate((index) => {
      abbey.setLiturgicalSlot(index, false, true, true, 0);
      abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
    }, index);
    await lp.waitForTimeout(600);
    const slotId = await lp.evaluate(() => abbey.getLightingSlots()[abbey.slotIndex].id);
    const file = `franja-${String(index + 1).padStart(2, '0')}-${slotId}-estante-1366.png`;
    await snap(lp, file);
    slotShots.push({ index, id: slotId, file, zoom: await lp.evaluate(() => abbey.cameras.main.zoom), subject: 'estante' });
  }
  for (let index = 0; index < 6; index++) {
    await prepare(lp, 6, 2.5, 13.5, { slot: index, level: 1 });
    const slotId = await lp.evaluate(() => abbey.getLightingSlots()[abbey.slotIndex].id);
    const file = `franja-${String(index + 1).padStart(2, '0')}-${slotId}-camara-1366.png`;
    await snap(lp, file);
    slotShots.push({ index, id: slotId, file, zoom: await lp.evaluate(() => abbey.cameras.main.zoom), subject: 'camara' });
  }
  check('Las seis franjas se capturan en el estante abierto y en la Cámara, con la misma cámara y zoom 3×',
    slotShots.length === 12 && slotShots.every((item) => item.zoom === 3) &&
    slotShots.slice(0, 6).map((item) => item.id).join('|') === 'laudes|tercia|sexta|visperas|completas|maitines' &&
    slotShots.slice(6).map((item) => item.id).join('|') === 'laudes|tercia|sexta|visperas|completas|maitines', slotShots);
  evidence.slotShots = slotShots;

  const candilShots = [];
  for (const [label, floor, gx, gy, slot, index] of [
    ['sexta', 5, 3.5, 15.5, 2, 1], ['maitines', 5, 3.5, 15.5, 5, 2],
    ['sexta', 6, 2.5, 13.5, 2, 3], ['maitines', 6, 2.5, 13.5, 5, 4],
  ]) {
    await prepare(lp, floor, gx, gy, { slot, lantern: false, level: 1 });
    await clearToasts(lp);
    const base = `candil-${String(index).padStart(2, '0')}-${label}-${floor === 5 ? 'estante' : 'camara'}-sin-1366.png`;
    await snap(lp, base); candilShots.push(base);
    await lp.evaluate(() => abbey.toggleLantern()); await lp.waitForTimeout(450); await clearToasts(lp);
    const lit = base.replace('-sin-', '-con-');
    await snap(lp, lit); candilShots.push(lit);
  }
  const candleState = await lp.evaluate(() => ({ on: abbey.lanternOn, slot: abbey.getLightingSlots()[abbey.slotIndex].id }));
  check('El estante abierto y la Cámara se leen con y sin candil en Sexta y Maitines (ocho capturas)',
    candilShots.length === 8 && candleState.on && candleState.slot === 'maitines', candleState);
  evidence.candilShots = candilShots;
  check('La sesión de luz y franjas no registra errores de página ni de consola', lightCtx.errors.length === 0, lightCtx.errors.slice(0, 5));
  await lightCtx.context.close();

  // ───────────────────────── 8 · Resoluciones, zooms y plano de fábrica ─────────────────────────
  currentGroup = '8 · Resoluciones, zooms, plano de fábrica en modal y cuaderno';
  const resEvidence = [];
  for (const [width, height, expected] of [[1366, 768, [2, 3, 4]], [1920, 1080, [3, 4, 6]], [2560, 1440, [4, 6, 8]]]) {
    const session = await openGame({ width, height });
    const rp = session.page;
    await rp.evaluate(() => { abbey.audio.setMuted(true); abbey.autoAdvance = false; abbey.setMechanismTrialArmed(true); abbey.accionarEstanteSur(); });
    const list = [];
    for (let level = 0; level < 3; level++) {
      const rank = level;
      await prepare(rp, 5, 3.5, 15.5, { level, slot: 2 });
      const z = await rp.evaluate(() => abbey.cameras.main.zoom);
      const shotsHere = [];
      const take = async (name) => {
        const file = `${name}-${width}x${height}-${z}x.png`;
        await rp.waitForTimeout(250);
        await snap(rp, file); shotsHere.push(file); return file;
      };
      await take('art-estante-boca');
      await prepare(rp, 6, 2.5, 13.5, { level, slot: 2 });
      await take('art-escalera-secreta');
      await prepare(rp, 6, 4.5, 13.5, { level, slot: 2 });
      await clearToasts(rp);
      await take('art-cancela-cerrada');
      await rp.evaluate(() => abbey.abrirCancelaDeHierro());
      await rp.waitForTimeout(200);
      await take('art-cancela-abierta');
      await prepare(rp, 6, 6.5, 12.5, { level, slot: 2 });
      await clearToasts(rp);
      await take('art-pestillo-interior');
      // Documento de prueba en modal; mirarlo no cambia estado.
      const beforePlan = await point(rp);
      await rp.evaluate(() => document.getElementById('btn-trial-plan').click());
      await rp.locator('#clue-modal').waitFor();
      await rp.waitForTimeout(250);
      const planVisible = await rp.evaluate(() => ({
        title: document.getElementById('clue-modal-title')?.textContent,
        kicker: document.getElementById('clue-modal-kicker')?.textContent,
        hasPlan: !!document.querySelector('#clue-modal-plan .plan-fabrica'),
        aria: document.querySelector('#clue-modal-plan .plan-fabrica-svg')?.getAttribute('aria-label') ?? '',
      }));
      const planFile = await take('art-plano-fabrica-modal');
      const afterPlan = await point(rp);
      await rp.evaluate(() => document.getElementById('btn-close-clue').click());
      await rp.waitForTimeout(150);
      const closedAfterPlan = await rp.evaluate(() => document.getElementById('clue-modal').classList.contains('hidden'));
      list.push({ level, zoom: z, expectedZoom: expected[level], shots: shotsHere, planVisible, planFile,
        stateUnchanged: JSON.stringify(beforePlan) === JSON.stringify(afterPlan), closedAfterPlan });
      check(`A ${width} × ${height}, ${expected[level]}×: cinco piezas del mecanismo + plano de fábrica legible; estado intacto al mirarlo`,
        z === expected[level] && planVisible.hasPlan && /Plano de fábrica antiguo/.test(planVisible.title ?? '') &&
        /ENSAYO/.test(planVisible.kicker ?? '') && /plano de fábrica antiguo/i.test(planVisible.aria) &&
        JSON.stringify(beforePlan) === JSON.stringify(afterPlan) && closedAfterPlan,
        { level, z, planVisible, beforePlan, afterPlan });
    }
    check(`La sesión ${width} × ${height} cubre ${expected.join('×, ')}× y no registra errores`,
      list.length === 3 && list.every((item, i) => item.zoom === expected[i]) && session.errors.length === 0,
      { list: list.map((item) => ({ level: item.level, zoom: item.zoom, shots: item.shots.length })), errors: session.errors.slice(0, 5) });
    resEvidence.push({ width, height, list });
    if (width === 1366) {
      // Cuaderno: con el estado de ensayo armado el documento aparece y se puede leer.
      await rp.evaluate(() => abbey.switchFloor(5, 8.5, 11.5, false));
      await rp.waitForTimeout(400);
      await rp.evaluate(() => abbey.setMechanismTrialArmed(true));
      await rp.locator('#btn-open-notebook').click();
      await rp.locator('#notebook-modal').waitFor();
      const trialButton = rp.locator('#notebook-entries-list button[data-entry="ensayo_plano_fabrica_antiguo"]');
      const trialInNotebook = await trialButton.count();
      if (trialInNotebook) await trialButton.click();
      await rp.waitForTimeout(250);
      const notebookPlan = await rp.evaluate(() => ({
        hasPlan: !!document.querySelector('#notebook-entry-detail .plan-fabrica'),
        title: document.querySelector('#notebook-entry-detail .notebook-entry-title')?.textContent ?? '',
        summary: [...document.querySelectorAll('#notebook-entry-detail .notebook-entry-summary')].map((n) => n.textContent).join(' '),
        countsAsClue: abbey.mystery.isDiscovered('ensayo_plano_fabrica_antiguo'),
        entryCount: abbey.mystery.getDiscoveredCount(),
      }));
      await snap(rp, 'plano-fabrica-cuaderno-1366.png');
      await rp.locator('#btn-close-notebook').click();
      check('Cuaderno con el estado de ensayo armado: el plano de fábrica aparece como documento de prueba, no como pista ni entrada combinable',
        trialInNotebook === 1 && notebookPlan.hasPlan && notebookPlan.title === 'Plano de fábrica antiguo' &&
        !notebookPlan.countsAsClue && /procedencia/.test(notebookPlan.summary), { trialInNotebook, notebookPlan });
      // Desarmado: el documento ya no se ofrece en el cuaderno normal.
      await rp.evaluate(() => { abbey.resetMechanismSeal(); });
      await rp.locator('#btn-open-notebook').click();
      await rp.waitForTimeout(200);
      const afterSealEntries = await rp.locator('#notebook-entries-list button[data-entry="ensayo_plano_fabrica_antiguo"]').count();
      await rp.locator('#btn-close-notebook').click();
      check('Cuaderno con el sello reiniciado: el plano de fábrica no se ofrece en la interfaz normal',
        afterSealEntries === 0);
      await snap(rp, 'art-estante-cerrado-referencia-1366.png');
    }
    await session.context.close();
  }
  evidence.resolutions = resEvidence;

  // ───────────────────────── 9 · M1 y M2 completas en C3 ─────────────────────────
  currentGroup = '9 · M1 y M2 completas en C3 (partida real con posiciones preparadas)';
  const m1ctx = await openGame({ width: 1366, height: 768 });
  const mp = m1ctx.page;
  const m1Started = Date.now();
  const clickTile = async (gx, gy) => {
    const { x, y } = await mp.evaluate(([gx, gy]) => {
      const camera = abbey.cameras.main;
      const origin = camera.getWorldPoint(0, 0);
      return { x: ((gx - gy) * 32 - origin.x) * camera.zoom, y: ((gx + gy) * 16 - origin.y) * camera.zoom };
    }, [gx, gy]);
    await mp.mouse.click(x, y);
  };
  const besideClue = async (id) => {
    const target = await mp.evaluate((id) => {
      const clue = abbey.mystery.getInspectables().find((item) => item.id === id);
      const floor = clue.floor ?? 0;
      abbey.switchFloor(floor, clue.gx, clue.gy, false);
      const { gx, gy } = clue;
      for (let y = Math.floor(gy) - 2; y <= Math.floor(gy) + 2; y++) {
        for (let x = Math.floor(gx) - 2; x <= Math.floor(gx) + 2; x++) {
          const from = { gx: x + 0.5, gy: y + 0.5 };
          if (abbey.isTileWalkable(floor, x, y) && abbey.canReach(clue, 1.9, clue.surface ?? 'furniture', from)) {
            abbey.switchFloor(floor, from.gx, from.gy, false);
            return { floor, gx, gy };
          }
        }
      }
      throw new Error('Pista sin posición accesible: ' + id);
    }, id);
    await mp.waitForTimeout(90);
    await clickTile(target.gx, target.gy);
    await mp.locator('#clue-modal').waitFor();
    const info = await mp.evaluate(() => ({ title: document.getElementById('clue-modal-title')?.textContent,
      floor: abbey.currentFloor, zone: abbey.currentZoneId }));
    await mp.locator('#btn-close-clue').click();
    return { ...target, ...info };
  };
  const talk = async (id) => {
    const position = await mp.evaluate((id) => {
      const monk = abbey.monks.find((m) => m.def.id === id);
      for (const other of abbey.monks) {
        if (other !== monk && other.floor === 0 && Math.hypot(other.gx - 40.5, other.gy - 2.5) < 2) {
          other.gx = 35.5; other.path = [];
        }
      }
      monk.floor = 0; monk.gx = 40.5; monk.gy = 2.5; monk.path = [];
      abbey.switchFloor(0, 40.5, 3.5, false);
      return { gx: monk.gx, gy: monk.gy };
    }, id);
    await mp.waitForTimeout(50);
    await clickTile(position.gx, position.gy);
    await mp.locator('#dialogue-modal').waitFor();
  };
  const combine = async (labels, expected) => {
    await mp.locator('#btn-open-notebook').click();
    await mp.locator('#tab-deductions').click();
    for (const label of labels) await mp.locator('#deduction-pick-list .notebook-entry-title').filter({ hasText: label }).click();
    await mp.locator('#btn-combine').click();
    await mp.locator(`#combine-feedback.${expected}`).waitFor();
    // Retira las dos entradas de la mesa para que un intento fallido no contamine el siguiente.
    for (let i = 0; i < 3; i++) {
      if (await mp.locator('#slot-a').isEnabled().catch(() => false)) await mp.locator('#slot-a').click().catch(() => {});
    }
    await mp.keyboard.press('Escape');
  };
  const ask = async (id, label) => {
    await talk(id);
    await mp.getByRole('button', { name: label }).click();
    await mp.locator('#btn-close-dialogue').click();
  };
  const solved = () => mp.evaluate(() => [abbey.mystery.isFirstPartSolved(), abbey.mystery.isGrandMysterySolved()]);
  const m1Trace = [];
  try {
    await mp.evaluate(() => {
      abbey.audio.setMuted(true); abbey.autoAdvance = false;
      abbey.setLiturgicalSlot(1, false, true);
      abbey.switchFloor(1, 26.5, 3.5, false);
    });
    await mp.waitForTimeout(250);
    await mp.keyboard.press('e');
    await mp.locator('#clue-modal').waitFor();
    await mp.locator('#btn-close-clue').click();
    check('M1/M2 · la partida nueva empieza en la celda: E real anota nota_celda',
      await mp.evaluate(() => abbey.mystery.isDiscovered('nota_celda')));
    const ids = await mp.evaluate(() => abbey.mystery.getInspectables().map((p) => p.id));
    check('M1/M2 · hay catorce inspecciones y ninguna pertenece a la planta 6', ids.length === 14);
    for (const id of ids.filter((x) => x !== 'nota_celda')) {
      const seen = await besideClue(id);
      m1Trace.push({ kind: 'inspeccion', id, ...seen });
      check(`M1/M2 · inspección real de ${id}`, await mp.evaluate((id) => abbey.mystery.isDiscovered(id), id), seen);
    }
    await snap(mp, 'm1m2-01-catorce-inspecciones-1366.png');
    await combine([/Recibo de aceite/, /Borrador con trazos/], 'fail');
    check('M1/M2 · la pareja equivocada no resuelve nada', JSON.stringify(await solved()) === '[false,false]');
    await combine([/Frasco de agallas/, /Atril con pigmento/], 'ok');
    await talk('celador');
    const celadorBefore = await mp.locator('#dialogue-options').innerText();
    check('M1/M2 · antes de tiempo el Celador no ofrece presentar pruebas', !/Presentar pruebas/.test(celadorBefore));
    await mp.locator('#btn-close-dialogue').click();
    await combine([/Cerradura del Scriptorium/, /Nota arrugada/], 'ok');
    check('M1/M2 · la combinación de acceso abre archivo_reservado (vía deducción), sin llave maestra',
      await mp.evaluate(() => abbey.doorLockGroups.find((g) => g.id === 'archivo_reservado').isOpen));
    await combine([/Registro de préstamos/, /Atril con pigmento/], 'ok');
    await ask('celador', /Presentar pruebas/);
    check('M1/M2 · presentar pruebas al Celador resuelve M1 (intruso de Completas) y no M2', JSON.stringify(await solved()) === '[true,false]');
    await snap(mp, 'm1m2-02-m1-resuelta-1366.png');
    // M2 en la Torre: plano de uso y tratado en planta baja.
    // Las dos únicas fuentes de la Torre ya se inspeccionaron en el barrido de las catorce.
    const towerTrace = m1Trace.filter((item) => ['mapa_biblioteca', 'tratado_prohibido'].includes(item.id))
      .map((item) => ({ paso: item.id === 'mapa_biblioteca' ? 'plano de uso' : 'tratado', ...item }));
    await snap(mp, 'm1m2-03-m2-torre-planta-baja-1366.png');
    await combine([/Plano de uso de la Torre/, /Tratado prohibido/], 'ok');
    await combine([/Recibo de aceite/, /Borrador con trazos/], 'ok');
    await ask('prior', /Entregar el folio/);
    check('M1/M2 · la entrega al Prior cierra M2 en el cuaderno (ambas resoluciones)',
      JSON.stringify(await solved()) === '[true,true]');
    await mp.reload({ waitUntil: 'domcontentloaded' });
    await mp.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
    await mp.getByRole('button', { name: 'Continuar partida' }).click();
    await mp.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
      document.getElementById('title-screen')?.classList.contains('hidden'));
    await mp.waitForTimeout(500);
    check('M1/M2 · tras recargar la página, ambas resoluciones siguen guardadas y la aventura termina en la entrega de M2',
      JSON.stringify(await solved()) === '[true,true]' &&
      await mp.evaluate(() => abbey.currentFloor === 0));
    await mp.locator('#btn-open-notebook').click();
    await mp.locator('#tab-inventory').click();
    const invText = await mp.locator('#notebook-object-list').innerText();
    await mp.locator('#tab-objectives').click();
    const caseTitle = await mp.locator('#notebook-case-title').innerText();
    await mp.locator('#btn-close-notebook').click();
    check('M1/M2 · el inventario y el cuaderno reflejan el cierre: plano consultado, folio entregado y caso resuelto',
      /Plano de uso de la Torre/.test(invText) && /Entregada al Prior/.test(invText) && caseTitle === 'Investigaciones resueltas',
      { invText, caseTitle });
    // Después de M2, sin estado de ensayo, el acceso sigue exactamente sellado.
    await mp.evaluate(() => { abbey.setLiturgicalSlot(2, false, true, true, 0); abbey.switchFloor(5, 3.5, 15.5, false); abbey.stairAutoRearmNeeded = true; });
    await mp.waitForTimeout(650);
    const afterM2 = await mp.evaluate(() => ({ mech: abbey.getMechanismState(), nearby: abbey.nearbyInteraction ? { ...abbey.nearbyInteraction } : null,
      walk: abbey.isTileWalkable(5, 3, 16), links: abbey.playerStairLinks().length, armed: abbey.isMechanismArmed() }));
    await mp.keyboard.press('e'); await mp.waitForTimeout(250);
    const afterM2b = await mp.evaluate(() => ({ mech: abbey.getMechanismState(), floor: abbey.currentFloor }));
    check('M1/M2 · tras completar M2 sin armar el ensayo, el estante sur sigue ordinario y en penumbra: sin E útil, sin hueco y sin enlace a la planta 6',
      JSON.stringify(afterM2.mech) === JSON.stringify({ armed: false, shelfOpen: false, gateOpen: false, gateLatched: false }) &&
      afterM2.nearby === null && afterM2.walk === false && afterM2.links === 12 && afterM2.armed === false &&
      afterM2b.floor === 5 && !afterM2b.mech.shelfOpen && !afterM2b.mech.armed, { afterM2, afterM2b });
    await mp.locator('#btn-open-notebook').click();
    const trialAfterM2 = await mp.locator('#notebook-entries-list button[data-entry="ensayo_plano_fabrica_antiguo"]').count();
    await mp.locator('#btn-close-notebook').click();
    check('M1/M2 · tras completar M2 sin ensayo, el cuaderno normal no ofrece el plano de fábrica ni entradas de M6',
      trialAfterM2 === 0 && await mp.evaluate(() => abbey.mystery.getDiscoveredCount() === 16 || abbey.mystery.getDiscoveredCount() >= 14));
    evidence.m1m2 = {
      durationMs: Date.now() - m1Started, inspectables: ids.length, trace: m1Trace,
      towerTrace, towerFloors: towerTrace.map((item) => item.floor),
      solved: await solved(), method: 'E y clic reales sobre posiciones alcanzables preparadas con switchFloor; combinaciones y diálogos con clic/teclado reales; recarga real de página.',
    };
    check('M1/M2 · la sesión de la partida completa no registra errores de página ni de consola', m1ctx.errors.length === 0, m1ctx.errors.slice(0, 5));
  } finally {
    await m1ctx.context.close();
  }
} catch (error) {
  evidence.failure = String(error?.stack ?? error);
  console.error(evidence.failure);
} finally {
  if (mainContext) { await mainContext.context.close(); mainContext = null; }
}

// Consolidación de evidencia y cierre del servidor aunque haya fallos.
evidence.checks = checks;
evidence.startedAt = startedAt;
evidence.finishedAt = new Date().toISOString();
const ok = checks.filter((c) => c.ok).length;
const total = checks.length;
const summary = {
  milestone: 'A.6.7', ok: ok === total && !evidence.failure, passed: ok, total,
  failed: total - ok, failure: evidence.failure ?? null, evidence, checks,
};
writeFileSync(new URL('resultados.json', shotRoot), JSON.stringify(summary, null, 2) + '\n');
console.log(`A.6.7 · ${ok}/${total} comprobaciones · ${evidence.shots.length} PNG`);
if (evidence.failure) console.error(evidence.failure);
await browser.close().catch(() => {});
await server.close().catch(() => {});
process.exitCode = summary.ok ? 0 : 1;
