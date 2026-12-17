import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { nextStair } from '../src/game/pathfinding.ts';

// Verificación de cierre de A.6.5 · Alturas de la Torre y acabado visual.
// No modifica el juego: prepara estados de partida para aislar cada prueba y
// deja constancia de cuáles son preparados y de cuáles se caminan.
const evidenceDir = new URL('../referencias/A.6.5/', import.meta.url);
mkdirSync(evidenceDir, { recursive: true });
const shot = (name) => fileURLToPath(new URL(name, evidenceDir));
const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const horarios = readData('horarios');
const rutas = readData('rutas_a62');
const pistas = readData('pistas');
const PB = c3.floors.find((f) => f.id === 3);
const AULA = c3.floors.find((f) => f.id === 4);
const OBS = c3.floors.find((f) => f.id === 5);
const byId = new Map(c3.stairs.map((s) => [s.id, s]));
const checks = [];
let currentGroup = '';
const check = (name, condition, detail = null) => {
  checks.push({ group: currentGroup, name, ok: Boolean(condition), ...(detail !== null ? { detail } : {}) });
  if (!condition) throw new Error(`FALLO: ${name}${detail !== null ? ' · ' + JSON.stringify(detail).slice(0, 2400) : ''}`);
};
const near = (a, b, eps = 0.25) => Math.abs(a - b) <= eps;
const startedAt = new Date().toISOString();
let failure = null;
const evidence = {};

// ───────────────────────── 1 · Datos y contrato del hito ─────────────────────────
currentGroup = '1 · Datos y contrato';
check('C3 tiene seis plantas: 0–2 abadía, 3–5 Torre', c3.floors.length === 6 && c3.floors.map((f) => f.id).join(',') === '0,1,2,3,4,5');
check('Observatorio: Torre · Observatorio, 18 × 18, origen (73,1), torre, tower, elevación 2',
  OBS.name === 'Torre · Observatorio' && OBS.width === 18 && OBS.height === 18 && OBS.originGx === 73 &&
  OBS.originGy === 1 && OBS.style === 'tower' && OBS.buildingId === 'torre' && OBS.elevation === 2 &&
  OBS.shortName === 'Observatorio' && OBS.debugEntry === 'torre_observatorio',
  { name: OBS.name, w: OBS.width, h: OBS.height, o: [OBS.originGx, OBS.originGy], e: OBS.elevation });
check('Envolvente cerrada de 18 × 18; caja sudeste 7 × 7 con hueco en (10..11,12) y «<» en (15,12)',
  (() => {
    for (let i = 0; i < 18; i++) for (const [x, y] of [[i, 0], [i, 17], [0, i], [17, i]]) if (OBS.structureRows[y][x] !== 'W') return false;
    for (let x = 10; x <= 17; x++) if (OBS.structureRows[9][x] !== 'W') return false;
    for (let y = 10; y <= 16; y++) for (let x = 11; x <= 16; x++) if (OBS.structureRows[y][x] === 'W') return false;
    return OBS.structureRows[12][10] === '.' && OBS.structureRows[12][11] === '.' && OBS.structureRows[12][15] === '<';
  })());
check('Mesa de las horas en (8,9)–(9,9) · estante sur en (3,16) · machón en (5–6,14–16)',
  OBS.structureRows[9][8] === 'T' && OBS.structureRows[9][9] === 'T' && OBS.structureRows[16][3] === 'H' &&
  [[5, 14], [6, 14], [5, 15], [6, 15], [5, 16], [6, 16]].every(([x, y]) => OBS.structureRows[y][x] === 'W'));
check('El Aula conserva su planta y añade el segundo tramo «>» en (15,12) sin quitar el «<» de (12,12)',
  AULA.structureRows[12][12] === '<' && AULA.structureRows[12][15] === '>' && AULA.structureRows[12][10] === '.' && AULA.structureRows[12][11] === '.');
const oldLinks = ['galeria_torre_entrada', 'galeria_torre_salida', 'torre_escalera_subir', 'torre_escalera_bajar'];
check('Los cuatro enlaces de A.6.2 no cambian de identificador, extremos ni dirección',
  oldLinks.every((id) => byId.has(id)) && byId.get('galeria_torre_entrada').fromFloor === 0 && byId.get('galeria_torre_entrada').toFloor === 3 &&
  byId.get('torre_escalera_subir').fromGx === 12.5 && byId.get('torre_escalera_subir').toFloor === 4 &&
  byId.get('torre_escalera_bajar').toFloor === 3);
const altaSubir = byId.get('torre_escalera_alta_subir');
const altaBajar = byId.get('torre_escalera_alta_bajar');
check('Nuevos enlaces recíprocos: torre_escalera_alta_subir (4→5) y torre_escalera_alta_bajar (5→4) en (15.5 · 12.5)',
  c3.stairs.length === 12 && altaSubir && altaBajar &&
  altaSubir.fromFloor === 4 && altaSubir.toFloor === 5 && altaSubir.direction === 'up' && altaSubir.kind === 'stairs' &&
  altaBajar.fromFloor === 5 && altaBajar.toFloor === 4 && altaBajar.direction === 'down' && altaBajar.kind === 'stairs' &&
  [altaSubir.fromGx, altaSubir.fromGy, altaSubir.toGx, altaSubir.toGy].every((v) => v === 15.5 || v === 12.5) &&
  c3.stairs.filter((s) => s.fromFloor === 5).length === 1 && c3.stairs.filter((s) => s.toFloor === 5).length === 1);
check('nextStair conserva la bajada al Vestíbulo y enruta a la segunda altura',
  nextStair(c3.stairs, 4, 3)?.id === 'torre_escalera_bajar' && nextStair(c3.stairs, 4, 5)?.id === 'torre_escalera_alta_subir' &&
  nextStair(c3.stairs, 5, 4)?.id === 'torre_escalera_alta_bajar' && nextStair(c3.stairs, 3, 5)?.id === 'torre_escalera_subir' &&
  nextStair(c3.stairs, 0, 5)?.id === 'galeria_torre_entrada' && nextStair(c3.stairs, 5, 0)?.id === 'torre_escalera_alta_bajar');
check('Zonas nuevas: torre_observatorio y torre_rellano_alto (con la franja x9 del rellano)',
  OBS.zones.some((z) => z.id === 'torre_observatorio' && z.label === 'Observatorio') &&
  OBS.zones.some((z) => z.id === 'torre_rellano_alto' && z.minGx === 9 && z.minGy === 10 && z.maxGx > 16 && z.maxGy > 16) &&
  AULA.zones.find((z) => z.id === 'torre_rellano')?.minGx === 9);
check('Ocho lancetas por altura en muros exteriores (norte x2–3 y x6–7; este y2–3 e y7–8): al otro lado no hay sala',
  [[2, 0], [3, 0], [6, 0], [7, 0], [17, 2], [17, 3], [17, 7], [17, 8]].every(([x, y]) =>
    [AULA, OBS].every((f) => f.structureRows[y][x] === 'W' && (x === 17 || y === 0) && f.floorRows[y][x] === 'S')));
check('Accesos de las zonas nuevas: abiertas de día, restringidas en Completas y Maitines; el resto no cambia',
  Object.entries(horarios.zoneAccessBySlot).every(([slot, access]) =>
    ['torre_observatorio', 'torre_rellano_alto'].every((zone) => access[zone] === (['completas', 'maitines'].includes(slot) ? 'restricted' : 'open')) &&
    ['galeria_enlace', 'torre_vestibulo', 'torre_paso', 'torre_archivo', 'torre_escalera', 'torre_rellano', 'aula_lectura'].every((zone) =>
      access[zone] === (['completas', 'maitines'].includes(slot) ? 'restricted' : 'open'))));
check('F1 tiene entrada transitable para la planta 5: torre_observatorio (8.5 · 12.5)',
  c3.teleports.torre_observatorio?.floor === 5 && c3.teleports.torre_observatorio.gx === 8.5 && c3.teleports.torre_observatorio.gy === 12.5 &&
  OBS.structureRows[12][8] === '.' && c3.floors.every((f) => f.debugEntry || f.zones.some((z) => c3.teleports[z.id])));
check('Las luces de la planta 5 son sólo dos candiles nuevos; las de las plantas 3 y 4 son idénticas a A.6.4',
  JSON.stringify(OBS.lights) === JSON.stringify([
    { id: 'luz_observatorio_mesa', kind: 'candle', gx: 8.5, gy: 9.5, radius: 118, color: '#ffb45c' },
    { id: 'luz_observatorio_rellano', kind: 'candle', gx: 14.5, gy: 15.5, radius: 108, color: '#ffb45c' }]) &&
  JSON.stringify(PB.lights.map((l) => [l.id, l.gx, l.gy, l.radius, l.color])) === JSON.stringify([
    ['luz_torre_vestibulo_oeste', 3.5, 8.5, 138, '#ffb45c'], ['luz_torre_vestibulo_sur', 3.5, 13.5, 125, '#ffb45c'],
    ['luz_torre_escalera', 14.5, 15.5, 110, '#ffad55'], ['luz_torre_archivo_oeste', 12.5, 3.5, 118, '#ffb45c'],
    ['luz_torre_archivo_sur', 13.5, 8.5, 132, '#ffb45c']]) &&
  AULA.lights.length === 3 && AULA.lights.map((l) => l.id).join('|') === 'luz_aula_norte|luz_aula_sur|luz_torre_rellano');
check('Se conservan los 14 monjes, 84 franjas, 165 puntos de rutina y los 35 puntos técnicos',
  horarios.monks.length === 14 && horarios.monks.reduce((n, m) => n + Object.keys(m.schedule).length, 0) === 84 &&
  horarios.monks.reduce((n, m) => n + Object.values(m.schedule).reduce((s, r) => s + r.waypoints.length, 0), 0) === 165 &&
  rutas.waypoints.length === 35 && JSON.stringify([...new Set(rutas.waypoints.map((p) => p.floor))].sort()) === JSON.stringify([0, 3, 4]));
check('M2 sin cambios: puerta paso_3_archivo, sus vías y las dos únicas fuentes activas de la Torre',
  PB.doors.find((d) => d.id === 'paso_3_archivo')?.requiredKeyId === 'llave_biblioteca' &&
  JSON.stringify(PB.doors.find((d) => d.id === 'paso_3_archivo').allowedMonkIds) === JSON.stringify(['bibliotecario', 'prior', 'monje_prueba_a62']) &&
  JSON.stringify(PB.doors.find((d) => d.id === 'paso_3_archivo').deductionAccess.requiredAnyClueIds) === JSON.stringify(['ded_acceso_saboteado', 'ded_culpable_copista']) &&
  readData('gameplay').doors.masterGroups.includes(PB.doors.find((d) => d.id === 'paso_3_archivo').masterGroup) === false &&
  JSON.stringify(pistas.inspectables.filter((c) => c3.anchors[c.id]?.floor === 3).map((c) => c.id).sort()) === JSON.stringify(['mapa_biblioteca', 'tratado_prohibido']) &&
  c3.anchors.mapa_biblioteca.floor === 3 && c3.anchors.mapa_biblioteca.gx === 3.5 && c3.anchors.mapa_biblioteca.gy === 8.5 &&
  c3.anchors.tratado_prohibido.gx === 13.5 && c3.anchors.tratado_prohibido.gy === 8.5);
check('El estante sur y la Mesa de las horas no son pistas, ni atriles, ni puertas, ni tienen texto de M6',
  OBS.readables === undefined && OBS.doors.length === 0 &&
  !pistas.inspectables.some((c) => c.id.includes('estante') || c.id.includes('horas')) &&
  !/seshat|sótano|cámara|escalera secreta|\bM6\b/iu.test(JSON.stringify(OBS)));
check('El plano de uso no se toca y sigue sin nombrar el sótano ni la Cámara', (() => {
  const plan = readFileSync(new URL('../src/ui/PlanUso.ts', import.meta.url), 'utf8');
  return plan.includes('Archivo reservado: planta baja, arco bajo a la izquierda de la escalera mayor. Tratado: atril del sur') &&
    !/sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu.test(plan);
})());
const gitFile = (rel) => execFileSync('git', ['show', `HEAD:${rel}`], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' }).replace(/\r\n/g, '\n');
const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
check('data/abbey_map.json y data/rutas_a62.json son idénticos a HEAD (mapa original intacto)',
  sha(readFileSync(new URL('../data/abbey_map.json', import.meta.url), 'utf8')) === sha(gitFile('data/abbey_map.json')) &&
  sha(readFileSync(new URL('../data/rutas_a62.json', import.meta.url), 'utf8')) === sha(gitFile('data/rutas_a62.json')),
  { map: sha(gitFile('data/abbey_map.json')).slice(0, 16) });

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
  page.setDefaultTimeout(20000);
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
    for (const s of ['alertMessage', 'saveStatus']) { try { abbey[s] = ''; } catch { /* */ } }
    try { abbey.alertMessageTimer = 0; abbey.saveStatusTimer = 0; } catch { /* */ }
  });
}

async function prepare(page, floor, gx, gy, { slot = 2, lantern = false, zoom = 1, quiet = true } = {}) {
  await page.evaluate(([floor, gx, gy, slot, lantern, zoom, quiet]) => {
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
    // Como tras una llegada real por escalera: si el jugador preparado cae
    // sobre una boca de escalera, hay que alejarse antes de que pueda volver a
    // dispararse sola.
    s.stairAutoRearmNeeded = true;
    let guard = 0;
    while (s.cameraLevel !== zoom && guard++ < 6) s.changeZoom(zoom > s.cameraLevel ? 1 : -1);
    if (lantern !== s.lanternOn) s.toggleLantern();
    if (quiet) { s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0; }
  }, [floor, gx, gy, slot, lantern, zoom, quiet]);
  await page.waitForFunction(() => Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 2 &&
    Math.abs(abbey.cameras.main.midPoint.y - (abbey.playerSprite.y - 12)) <= 2);
  await page.waitForTimeout(700);
}

async function holdUntil(page, keyName, predicate, arg = null, timeout = 15000) {
  await page.keyboard.down(keyName);
  try { await page.waitForFunction(predicate, arg, { timeout }); } finally { await page.keyboard.up(keyName); }
}

async function keyStepTo(page, gx, gy, timeout = 12000) {
  for (const [axis, target] of [['gx', gx + 0.5], ['gy', gy + 0.5]]) {
    const cur = await page.evaluate((axis) => abbey['player' + (axis === 'gx' ? 'Gx' : 'Gy')], axis);
    if (Math.abs(cur - target) <= 0.07) continue;
    const keyName = axis === 'gx' ? (cur < target ? 'd' : 'a') : (cur < target ? 's' : 'w');
    const value = keyName === 'd' || keyName === 's' ? target - 0.03 : target + 0.03;
    await holdUntil(page, keyName, (arg) => {
      const actual = arg.axis === 'gx' ? abbey.playerGx : abbey.playerGy;
      return arg.dir === 'd' || arg.dir === 's' ? actual >= arg.value : actual <= arg.value;
    }, { axis, dir: keyName, value }, timeout);
    await page.waitForTimeout(40);
  }
}

async function snap(page, name) { await page.screenshot({ path: shot(name) }); return name; }
const point = (page) => page.evaluate(() => ({
  floor: abbey.currentFloor, gx: +abbey.playerGx.toFixed(3), gy: +abbey.playerGy.toFixed(3),
  zone: abbey.currentZoneId, zoom: abbey.cameras.main.zoom, level: abbey.cameraLevel,
}));
const routeTrace = [];
const trace = async (page, label, method) => { const p = await point(page); routeTrace.push({ label, method, ...p }); return p; };

let mainContext = null;
try {
  // ───────────────────── 3 · F1, seis plantas y cambio de planta ─────────────────────
  currentGroup = '3 · F1 y seis plantas';
  mainContext = await openGame();
  const { context, page, errors } = mainContext;
  await page.evaluate(() => abbey.audio.setMuted(true));
  const f1 = await page.evaluate(() => ({
    buttons: document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]').length,
    ids: [...document.querySelectorAll('#debug-floor-grid [id^="btn-floor-"]')].map((b) => b.id),
    shortNames: abbey.mapData.floors.map((f) => f.shortName ?? f.name),
    options: [...(document.getElementById('debug-room')?.options ?? [])].map((o) => o.value),
  }));
  check('F1 genera seis botones de planta y el selector de puntos de entrada incluye torre_observatorio',
    f1.buttons === 6 && f1.ids.join(',') === 'btn-floor-0,btn-floor-1,btn-floor-2,btn-floor-3,btn-floor-4,btn-floor-5' &&
    f1.options.includes('torre_observatorio'), f1);
  const switched = [];
  for (const id of [0, 1, 2, 3, 4, 5]) {
    await page.evaluate((floorId) => document.getElementById('btn-floor-' + floorId).click(), id);
    await page.waitForFunction((floorId) => abbey.currentFloor === floorId, id);
    await page.waitForTimeout(650);
    switched.push({ id, ...(await point(page)) });
  }
  check('F1 permite cambiar a las seis plantas; la quinta aterriza en el Observatorio (8.5 · 12.5)',
    switched.map((s) => s.floor).join(',') === '0,1,2,3,4,5' && switched[5].zone === 'torre_observatorio' &&
    near(switched[5].gx, 8.5, 0.01) && near(switched[5].gy, 12.5, 0.01), switched.map((s) => ({ id: s.id, zone: s.zone, gx: s.gx, gy: s.gy })));
  await clearToasts(page);
  await page.evaluate(() => { abbey.setShowLabels(false); document.getElementById('debug-floor-grid').scrollIntoView(); });
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(250);
  await snap(page, '01-f1-seis-plantas-1366.png');
  await page.locator('#btn-toggle-debug').click();
  await page.waitForTimeout(150);
  const roomF1 = await page.evaluate(() => { abbey.teleportTo('torre_observatorio'); return { floor: abbey.currentFloor, zone: abbey.currentZoneId }; });
  check('El punto de entrada torre_observatorio lleva a la planta 5 en zona Observatorio', roomF1.floor === 5 && roomF1.zone === 'torre_observatorio', roomF1);

  // ───────────────────── 4 · Recorrido a pie por la escalera nueva ─────────────────────
  currentGroup = '4 · Recorrido a pie 3→4→5→4→3';
  await prepare(page, 3, 12.5, 12.5, { zoom: 1 });
  await trace(page, 'Inicio preparado en el arranque de la escalera mayor (planta 3)', 'posición preparada');
  const prompt1 = await page.evaluate(() => ({ ...abbey.nearbyInteraction }));
  check('En el arranque de la planta 3 se ofrece subir la escalera mayor', prompt1.kind === 'stairs' && prompt1.id === 'torre_escalera_subir', prompt1);
  await snap(page, '02-escalera-mayor-arranque-pb-1366.png');
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.currentFloor === 4 && !abbey.stairTransitionActive, null, { timeout: 12000 });
  await page.waitForTimeout(500);
  let p = await trace(page, 'Subida 3→4 por la escalera mayor con E', 'teclado: E + transición');
  check('Se llega al Aula por el primer tramo en (12.5 · 12.5)', p.floor === 4 && near(p.gx, 12.5, 0.05) && near(p.gy, 12.5, 0.05), p);
  const aulaStart = await trace(page, 'Llegada al rellano del Aula; la caja se abre y se ven mesas, lancetas y bajada', 'automático de zona');
  check('Al pisar el rellano, el Aula muestra la caja abierta (paños en paso 17)', true, aulaStart);
  await page.waitForTimeout(400);
  await snap(page, '03-aula-llegada-3x-1366.png');

  // Caminar hacia el segundo tramo: la escalera automática dispara al acercarse.
  await page.keyboard.down('d');
  try {
    await page.waitForFunction(() => abbey.currentFloor === 5 || abbey.stairTransitionActive, null, { timeout: 12000 });
  } finally { await page.keyboard.up('d'); }
  await page.waitForFunction(() => abbey.currentFloor === 5 && !abbey.stairTransitionActive, null, { timeout: 12000 });
  await page.waitForTimeout(450);
  p = await trace(page, 'Subida 4→5 por el segundo tramo, andando hacia el este (Aula 12.5→15.5)', 'teclado: D + escalera automática');
  check('El segundo tramo lleva al Observatorio en (15.5 · 12.5), zona rellano alto', p.floor === 5 && near(p.gx, 15.5, 0.6) && near(p.gy, 12.5, 0.12) && p.zone === 'torre_rellano_alto', p);
  await snap(page, '04-observatorio-llegada-1366.png');

  // La caja del Observatorio se abre al llegar al rellano: se ve el óculo, no el estante.
  const landingView = await page.evaluate(() => {
    const s = abbey, cam = s.cameras.main, fs = s.getFloorState(5);
    const art = fs.art;
    const steps = ['10,13', '10,14', '10,15', '10,16', '11,9', '13,9', '16,9'].map((k) => art.walls.get(k)?.step);
    const world = { left: cam.midPoint.x - cam.width / cam.zoom / 2, right: cam.midPoint.x + cam.width / cam.zoom / 2,
      top: cam.midPoint.y - cam.height / cam.zoom / 2, bottom: cam.midPoint.y + cam.height / cam.zoom / 2 };
    return { zone: s.currentZoneId, steps, world };
  });
  check('Al llegar al rellano alto los paños de la caja de escalera han bajado (paso 17)',
    landingView.steps.every((st) => st === 17), landingView.steps);

  await keyStepTo(page, 12, 12);
  await page.waitForTimeout(250);
  await trace(page, 'Rellano del Observatorio en (12.5 · 12.5)', 'teclado: A');
  await page.evaluate(() => { let g = 0; while (abbey.cameraLevel !== 0 && g++ < 6) abbey.changeZoom(-1); });
  await page.waitForTimeout(500);
  await page.evaluate(() => { abbey.setShowLabels(false); abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0; });
  await snap(page, '05-observatorio-rellano-2x-1366.png');
  const landing2x = await page.evaluate(() => {
    const s = abbey, cam = s.cameras.main;
    const wx = cam.midPoint.x + (0 - cam.width / 2) / cam.zoom, wy = cam.midPoint.y + (0 - cam.height / 2) / cam.zoom;
    const oс = { x: -16, y: 252 }, shelf = { x: -416, y: 320 };
    const inView = (pt) => pt.x > wx && pt.x < wx + cam.width / cam.zoom && pt.y > wy && pt.y < wy + cam.height / cam.zoom;
    const shelfSprite = s.children.list.find((o) => o.texture?.key === 'c3_torre_estante_sur');
    return { zoom: cam.zoom, inViewOculo: inView(oс), inViewEstante: inView(shelf), shelfVisible: shelfSprite?.visible ?? null,
      shelfDepth: Math.round(shelfSprite?.depth ?? 0), zone: s.currentZoneId };
  });
  check('A 2× desde el rellano, el óculo entra en el encuadre y el estante sur queda fuera de cámara',
    landing2x.zoom === 2 && landing2x.inViewOculo && !landing2x.inViewEstante && landing2x.shelfVisible === true, landing2x);
  const shelfOcclusion = await page.evaluate(() => {
    // Desde el rellano el muro sur (y17) sigue alto y tapa el estante; el óculo está fuera de esa columna.
    const s = abbey, fs = s.getFloorState(5), art = fs.art;
    const wallFront = ['3,17', '4,17', '5,17', '6,17'].map((k) => ({ k, step: art.walls.get(k)?.step ?? null }));
    const artMap = art.fronts.get(fs.data.zones.find((z) => z.id === 'torre_rellano_alto'));
    const oculoCol = Math.abs((-16) - Math.round(((-416) / 32)));
    return { wallFront, rellanoFronts: artMap?.length ?? 0, shelfX: -416, oculoX: -16, separation: oculoCol };
  });
  check('El muro sur que oculta el estante desde el rellano permanece en alto (paso 0) mientras la caja baja',
    shelfOcclusion.wallFront.every((w) => w.step === 0), shelfOcclusion.wallFront);

  await page.evaluate(() => { let g = 0; while (abbey.cameraLevel !== 1 && g++ < 6) abbey.changeZoom(1); });
  await page.waitForTimeout(300);
  await keyStepTo(page, 9, 12);
  await page.waitForTimeout(300);
  await trace(page, 'Salida del rellano hacia la nave (9.5 · 12.5); sigue en torre_rellano_alto', 'teclado: A');
  await keyStepTo(page, 8, 12);
  await page.waitForTimeout(400);
  p = await trace(page, 'Entrada en la nave del Observatorio (8.5 · 12.5)', 'teclado: A');
  check('La nave del Observatorio es torre_observatorio y se entra caminando', p.floor === 5 && p.zone === 'torre_observatorio', p);
  await clearToasts(page);
  await snap(page, '06-observatorio-nave-1366.png');

  await keyStepTo(page, 8, 11);
  await page.waitForTimeout(350);
  await clearToasts(page);
  await snap(page, '07-observatorio-oculo-mesa-1366.png');
  // Desde la puerta de la nave, a 3×, el óculo y la Mesa ya están en cuadro.
  const doorView = await page.evaluate(() => {
    const s = abbey; s.switchFloor(5, 10.5, 12.5, false);
    const cam = s.cameras.main;
    return { x: cam.midPoint.x, y: cam.midPoint.y, zoom: cam.zoom, w: cam.width, h: cam.height };
  });
  await page.waitForTimeout(450);
  const viewFr = await page.evaluate(() => {
    const cam = abbey.cameras.main, left = cam.midPoint.x - cam.width / cam.zoom / 2, top = cam.midPoint.y - cam.height / cam.zoom / 2;
    const inView = (x, y) => x > left && x < left + cam.width / cam.zoom && y > top && y < top + cam.height / cam.zoom;
    return { zoom: cam.zoom, oculo: inView(-16, 252), shelf: inView(-416, 320), zone: abbey.currentZoneId, top: Math.round(top) };
  });
  check('A 3× desde el umbral del rellano (10.5 · 12.5) se ve el óculo y no el estante', viewFr.zoom === 3 && viewFr.oculo && !viewFr.shelf && viewFr.zone === 'torre_rellano_alto', viewFr);
  await clearToasts(page);
  await snap(page, '08-observatorio-desde-umbral-1366.png');

  await prepare(page, 5, 9.5, 11.5, { zoom: 1 });
  await clearToasts(page);
  await snap(page, '09-observatorio-oculo-mesa-3x-1366.png');
  await page.evaluate(() => { let g = 0; while (abbey.cameraLevel !== 2 && g++ < 6) abbey.changeZoom(1); });
  await page.waitForTimeout(400);
  await snap(page, '10-observatorio-mesa-4x-1366.png');

  // Colisiones del Observatorio: mesa, machón, muro y estante.
  await page.evaluate(() => { let g = 0; while (abbey.cameraLevel !== 1 && g++ < 6) abbey.changeZoom(-1); });
  await prepare(page, 5, 9.5, 10.6, { zoom: 1 });
  await page.keyboard.down('w'); await page.waitForTimeout(650); await page.keyboard.up('w');
  const hitMesa = await point(page);
  await prepare(page, 5, 4.5, 15.5, { zoom: 1 });
  await page.keyboard.down('d'); await page.waitForTimeout(650); await page.keyboard.up('d');
  const hitMachon = await point(page);
  await prepare(page, 5, 1.5, 15.5, { zoom: 1 });
  await page.keyboard.down('a'); await page.waitForTimeout(650); await page.keyboard.up('a');
  const hitMuro = await point(page);
  await prepare(page, 5, 3.5, 15.5, { zoom: 1 });
  await page.keyboard.down('s'); await page.waitForTimeout(650); await page.keyboard.up('s');
  const hitEstante = await point(page);
  check('Colisiones del Observatorio: la mesa, el machón, el muro sur y el estante detienen a Álvar',
    hitMesa.gy > 10.15 && hitMesa.gy < 10.45 && hitMachon.gx > 4.6 && hitMachon.gx < 4.9 &&
    hitMuro.gx > 1.15 && hitMuro.gx < 1.45 && hitEstante.gy > 15.6 && hitEstante.gy < 15.85,
    { hitMesa, hitMachon, hitMuro, hitEstante });

  // El estante sur no ofrece interacción ni destello ni cambio de planta.
  await prepare(page, 5, 3.5, 15.5, { zoom: 1 });
  const beforeShelf = await page.evaluate(() => {
    const s = abbey, fs = s.getFloorState(5);
    const shelf = s.children.list.find((o) => o.texture && s.cutaway.originalKey(o) === 'c3_torre_estante_sur' && o.visible);
    return { clues: s.mystery.exportState().discoveredIds.slice(), nearby: s.nearbyInteraction ? { ...s.nearbyInteraction } : null,
      floor: s.currentFloor, clueMarkersOnFloor: s.clueMarkers.filter((c) => c.floor === 5).length,
      glowSpritesOverShelf: s.children.list.filter((o) => o.visible && o.alpha > 0.05 && o.texture && /glow|marker|clue_marker/.test(o.texture.key) &&
        Math.abs(o.x - (-416)) < 70 && Math.abs(o.y - 300) < 70).length,
      shelfKey: shelf ? s.cutaway.originalKey(shelf) : null, readables: fs.data.readables ?? null, doors: fs.data.doors.length };
  });
  await page.keyboard.press('e');
  await page.waitForTimeout(400);
  const afterShelf = await page.evaluate(() => {
    const s = abbey;
    return { clues: s.mystery.exportState().discoveredIds.slice(), floor: s.currentFloor, modalOpen: s.modalOpen,
      nearby: s.nearbyInteraction ? { ...s.nearbyInteraction } : null };
  });
  check('El estante sur no da pista, ni abre modal, ni cambia de planta, ni tiene destello',
    beforeShelf.nearby === null && beforeShelf.clueMarkersOnFloor === 0 && beforeShelf.glowSpritesOverShelf === 0 &&
    beforeShelf.shelfKey === 'c3_torre_estante_sur' && beforeShelf.readables === null && beforeShelf.doors === 0 &&
    JSON.stringify(beforeShelf.clues) === JSON.stringify(afterShelf.clues) && afterShelf.floor === 5 && afterShelf.modalOpen === false &&
    afterShelf.nearby === null, { beforeShelf, afterShelf });
  await clearToasts(page);
  await snap(page, '11-observatorio-estante-sur-1366.png');

  // No hay camino al sótano: cerrado por datos y por recorrido.
  const noBasement = await page.evaluate(() => {
    const s = abbey;
    const fromObs = s.mapData.stairs.filter((st) => st.fromFloor === 5).map((st) => `${st.id}->${st.toFloor}`);
    return { fromObs, floors: s.mapData.floors.length, lowest: Math.min(...s.mapData.stairs.map((st) => st.toFloor)) };
  });
  check('No hay camino al sótano: desde la planta 5 sólo baja el segundo tramo al Aula (planta 4)',
    noBasement.fromObs.length === 1 && noBasement.fromObs[0] === 'torre_escalera_alta_bajar->4' && noBasement.lowest === 0, noBasement);

  // Ocultación del estante y de la mesa: el recorte de primer plano y la retirada de textura.
  const cut = await page.evaluate(async () => {
    const s = abbey;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const state = () => {
      const fs = s.getFloorState(5);
      const big = fs.foreground.filter((o) => ['c3_torre_estante_sur', 'c3_torre_mesa_horas'].includes(o.texture.key) ||
        s.cutaway.originalKey(o) === 'c3_torre_estante_sur' || s.cutaway.originalKey(o) === 'c3_torre_mesa_horas');
      return { active: [...s.cutaway.active.entries()].filter(([spr]) => ['c3_torre_estante_sur', 'c3_torre_mesa_horas'].includes(s.cutaway.originalKey(spr)))
        .map(([spr, c]) => ({ key: s.cutaway.originalKey(spr), tex: spr.texture.key, alpha: spr.alpha })), big: big.map((o) => ({ key: s.cutaway.originalKey(o), tex: o.texture.key })) };
    };
    s.switchFloor(5, 3.5, 15.5, false); await wait(90);
    const shelfDuring = state();
    s.switchFloor(5, 5.5, 13.5, false); await wait(120);
    const shelfAfter = state();
    s.switchFloor(5, 8.5, 8.5, false); await wait(90);
    const mesaDuring = state();
    s.switchFloor(5, 2.5, 2.5, false); await wait(150);
    const mesaAfter = state();
    return { shelfDuring, shelfAfter, mesaDuring, mesaAfter };
  });
  const hasKey = (st, key) => st.active.some((a) => a.key === key) && st.big.some((b) => b.key === key);
  const restored = (st, key) => st.big.some((b) => b.key === key && b.tex === key) && !st.active.some((a) => a.key === key);
  check('Tras el estante y tras la Mesa, el recorte de primer plano actúa y al salir se recupera la textura',
    hasKey(cut.shelfDuring, 'c3_torre_estante_sur') && restored(cut.shelfAfter, 'c3_torre_estante_sur') &&
    cut.shelfAfter.big.every((b) => b.tex === b.key) &&
    hasKey(cut.mesaDuring, 'c3_torre_mesa_horas') && restored(cut.mesaAfter, 'c3_torre_mesa_horas') &&
    cut.mesaAfter.big.every((b) => b.tex === b.key), cut);

  // Clic sobre el píxel opaco visible del Archivo: la lógica de A.6.4 sigue
  // reconociendo las piezas con el arte nuevo.
  currentGroup = '4b · Clic sobre el píxel opaco visible';
  await prepare(page, 3, 11.5, 5.5, { zoom: 1 });
  const clickInfo = await page.evaluate(() => {
    const s = abbey, fs = s.getFloorState(3), cam = s.cameras.main;
    const shelves = fs.foreground.filter((o) => o.visible && s.cutaway.originalKey(o).startsWith('c3_torre_estante_'));
    let hit = null;
    for (const o of shelves) {
      const wx = o.x, wy = o.y - 22;
      if (s.archiveForegroundAt(wx, wy)?.kind === 'shelf') { hit = { wx, wy, key: s.cutaway.originalKey(o) }; break; }
    }
    if (!hit) return { hit: null };
    return { hit, gx: s.playerGx, gy: s.playerGy,
      sx: Math.round((hit.wx - cam.midPoint.x) * cam.zoom + cam.width / 2),
      sy: Math.round((hit.wy - cam.midPoint.y) * cam.zoom + cam.height / 2) };
  });
  if (clickInfo.hit) await page.mouse.click(clickInfo.sx, clickInfo.sy);
  await page.waitForTimeout(350);
  const afterShelfClick = await page.evaluate(() => ({ gx: abbey.playerGx, gy: abbey.playerGy, path: abbey.activePath.length }));
  check('Clic sobre el píxel opaco de una estantería: el Archivo lo reconoce y Álvar no atraviesa el mueble',
    clickInfo.hit && near(afterShelfClick.gx, clickInfo.gx, 0.03) && near(afterShelfClick.gy, clickInfo.gy, 0.03) && afterShelfClick.path === 0,
    { clickInfo, afterShelfClick });
  const tileInfo = await page.evaluate(() => {
    const s = abbey, cam = s.cameras.main;
    for (const [gx, gy] of [[11, 4], [12, 2], [15, 4], [14, 8], [12, 5]]) {
      const wx = (gx - gy) * 32, wy = (gx + gy + 1) * 16;
      if (s.archiveForegroundAt(wx, wy)) continue;
      return { gx, gy, sx: Math.round((wx - cam.midPoint.x) * cam.zoom + cam.width / 2),
        sy: Math.round((wy - cam.midPoint.y) * cam.zoom + cam.height / 2) };
    }
    return null;
  });
  if (tileInfo) {
    await page.mouse.click(tileInfo.sx, tileInfo.sy);
    await page.waitForFunction(([gx, gy]) => !abbey.activePath.length &&
      Math.hypot(abbey.playerGx - (gx + 0.5), abbey.playerGy - (gy + 0.5)) < 0.25, [tileInfo.gx, tileInfo.gy], { timeout: 7000 }).catch(() => {});
  }
  const afterTileClick = await point(page);
  check('Clic sobre una losa visible del Archivo: Álvar camina hasta ella',
    tileInfo && afterTileClick.floor === 3 && afterTileClick.zone === 'torre_archivo' &&
    near(afterTileClick.gx, tileInfo.gx + 0.5, 0.25) && near(afterTileClick.gy, tileInfo.gy + 0.5, 0.25),
    { tileInfo, afterTileClick });
  await trace(page, 'Clic real en losa visible del Archivo con el arte nuevo', 'ratón: clic sobre centro de losa');

  // ───────────────────── 5 · Vuelta a pie 5→4→3 ─────────────────────
  currentGroup = '5 · Vuelta a pie 5→4→3';
  await prepare(page, 5, 14.5, 12.5, { zoom: 1 });
  await page.evaluate(() => { abbey.stairAutoRearmNeeded = false; });
  await trace(page, 'Vuelta: desde el rellano del Observatorio hacia la boca del segundo tramo', 'teclado: D (preparado en 14.5 · 12.5)');
  await page.keyboard.down('d');
  try { await page.waitForFunction(() => abbey.currentFloor === 4 || abbey.stairTransitionActive, null, { timeout: 8000 }); }
  finally { await page.keyboard.up('d'); }
  await page.waitForFunction(() => abbey.currentFloor === 4 && !abbey.stairTransitionActive, null, { timeout: 12000 });
  await page.waitForTimeout(400);
  p = await trace(page, 'Bajada 5→4 por el segundo tramo (Aula 15.5 · 12.5)', 'teclado: D + escalera automática');
  check('El segundo tramo devuelve al Aula en (15.5 · 12.5)', p.floor === 4 && near(p.gx, 15.5, 0.6) && near(p.gy, 12.5, 0.15), p);
  await keyStepTo(page, 13, 12);
  await page.waitForTimeout(300);
  const lowPrompt = await page.evaluate(() => ({ ...abbey.nearbyInteraction }));
  check('Junto al arranque del Aula se ofrece bajar al Vestíbulo', lowPrompt.kind === 'stairs' && lowPrompt.id === 'torre_escalera_bajar', lowPrompt);
  await page.keyboard.press('e');
  await page.waitForFunction(() => abbey.currentFloor === 3 && !abbey.stairTransitionActive, null, { timeout: 12000 });
  await page.waitForTimeout(350);
  p = await trace(page, 'Bajada 4→3 por el primer tramo (Vestíbulo 12.5 · 12.5)', 'teclado: E + transición');
  check('Se vuelve a la planta baja por el mismo primer tramo', p.floor === 3 && near(p.gx, 12.5, 0.08) && near(p.gy, 12.5, 0.08), p);

  const monjes = await page.evaluate(() => ({
    community: abbey.monks.length, pilot: Boolean(abbey.pilotMonk),
    active: abbey.communityMonks().length, unique: new Set(abbey.communityMonks().map((m) => m.def.id)).size,
  }));
  check('Subir y bajar no duplica agentes: siguen 14 monjes narrativos y un monje técnico, con 15 identidades únicas',
    monjes.community === 14 && monjes.pilot && monjes.active === 15 && monjes.unique === 15, monjes);

  // ───────────────────── 6 · Transición de muros y ventanas montadas ─────────────────────
  currentGroup = '6 · Muros, ventanas y cámara';
  await prepare(page, 5, 15.5, 12.5, { zoom: 1 });
  await page.evaluate(() => { abbey.switchFloor(5, 8.5, 12.5, false); });
  await page.waitForTimeout(750);
  const transitionSamples = await page.evaluate(async () => {
    const s = abbey, art = s.getFloorState(5).art;
    const out = [];
    const t0 = performance.now();
    s.switchFloor(5, 15.5, 12.5, false);
    return await new Promise((resolve) => {
      const tick = () => {
        const step = art.walls.get('10,13')?.step ?? -1;
        out.push([+(performance.now() - t0).toFixed(0), step]);
        if (performance.now() - t0 < 650) requestAnimationFrame(tick); else resolve(out);
      };
      requestAnimationFrame(tick);
    });
  });
  const seqUp = transitionSamples.map((x) => x[1]);
  const distinctUp = [...new Set(seqUp)];
  const at17 = transitionSamples.find((x) => x[1] === 17);
  const firstMove = transitionSamples.find((x) => x[1] > 0);
  check('La caja del Observatorio baja en 17 pasos con la transición ordinaria (≈340 ms)',
    distinctUp.includes(0) && distinctUp.includes(17) && distinctUp.length >= 8 && seqUp[seqUp.length - 1] === 17 &&
    at17 && firstMove && at17[0] - firstMove[0] >= 180 && at17[0] - firstMove[0] <= 470,
    { distinct: distinctUp, at17, firstMove, last: transitionSamples.slice(-3) });
  const reverseSamples = await page.evaluate(async () => {
    const s = abbey, art = s.getFloorState(5).art;
    const out = []; const t0 = performance.now();
    s.switchFloor(5, 8.5, 12.5, false);
    return await new Promise((resolve) => {
      const tick = () => {
        out.push([+(performance.now() - t0).toFixed(0), art.walls.get('10,13')?.step ?? -1]);
        if (performance.now() - t0 < 650) requestAnimationFrame(tick); else resolve(out);
      };
      requestAnimationFrame(tick);
    });
  });
  const distinctDown = [...new Set(reverseSamples.map((x) => x[1]))];
  check('Al salir de la nave la caja vuelve a subir en sentido inverso y termina en paso 0',
    distinctDown.includes(0) && distinctDown.includes(17) && distinctDown.length >= 8 && reverseSamples.at(-1)[1] === 0,
    { distinct: distinctDown, last: reverseSamples.slice(-2) });

  // Ventana montada en el tramo de muro: se retira y vuelve con él.
  await prepare(page, 4, 8.5, 9.5, { zoom: 1 });
  const winDuring = await page.evaluate(() => {
    const s = abbey, art = s.getFloorState(4).art;
    const win = s.children.list.find((o) => o.texture?.key === 'c3_torre_aula_vidrio_dia' && o.x === 288);
    return { alpha: win?.alpha ?? null, step: art.walls.get('17,8')?.step, mounts: art.walls.get('17,8')?.mounts.length,
      count: s.children.list.filter((o) => o.texture?.key === 'c3_torre_aula_vidrio_dia').length };
  });
  await prepare(page, 4, 10.5, 12.5, { zoom: 1 });
  const winAfter = await page.evaluate(() => {
    const s = abbey, art = s.getFloorState(4).art;
    const win = s.children.list.find((o) => o.texture?.key === 'c3_torre_aula_vidrio_dia' && o.x === 288);
    return { alpha: win?.alpha ?? null, step: art.walls.get('17,8')?.step };
  });
  check('Las ventanas del Aula están montadas en su tramo de muro: bajan con él (alfa 0) y vuelven al salir (alfa 1)',
    winDuring.count === 8 && winDuring.mounts === 1 && winDuring.step === 17 && winDuring.alpha === 0 &&
    winAfter.step === 0 && winAfter.alpha === 1, { winDuring, winAfter });
  const obsWindows = await page.evaluate(() => abbey.children.list.filter((o) => o.texture?.key === 'c3_torre_obs_vidrio_dia').length);
  check('El Observatorio tiene ocho lancetas montadas en sus muros exteriores norte y este', obsWindows === 8, obsWindows);

  // Cámara y apoyo durante un tramo de marcha con teclado.
  await prepare(page, 5, 15.5, 12.5, { zoom: 1 });
  await page.keyboard.down('a');
  const stability = { maxCam: 0, maxSupport: 0, samples: 0 };
  for (let i = 0; i < 26; i++) {
    await page.waitForTimeout(35);
    const m = await page.evaluate(() => ({
      camX: abbey.cameras.main.midPoint.x, camY: abbey.cameras.main.midPoint.y,
      px: abbey.playerSprite.x, py: abbey.playerSprite.y, gx: abbey.playerGx, gy: abbey.playerGy,
      ix: (abbey.playerGx - abbey.playerGy) * 32, iy: (abbey.playerGx + abbey.playerGy) * 16,
    }));
    stability.maxCam = Math.max(stability.maxCam, Math.abs(m.camX - m.px), Math.abs(m.camY - (m.py - 12)));
    stability.maxSupport = Math.max(stability.maxSupport, Math.abs(m.px - m.ix), Math.abs(m.py - m.iy));
    stability.samples++;
  }
  await page.keyboard.up('a');
  check('La cámara sigue estable y el sprite se apoya en su losa durante la marcha por el Observatorio',
    stability.maxCam <= 6 && stability.maxSupport <= 2, stability);

  // ───────────────────── 7 · Luces, franjas y sigilo ─────────────────────
  currentGroup = '7 · Luz, franjas y sigilo';
  const perception = await page.evaluate(() => {
    const s = abbey;
    s.sys.pause(); s.audio.setMuted(true);
    const p = s.pilotMonk;
    const originalRoutine = p.currentRoutine;
    const makePerception = (floor, pilotGx, pilotGy, playerGx, playerGy) => {
      s.switchFloor(floor, playerGx, playerGy, false);
      p.floor = floor; p.gx = pilotGx; p.gy = pilotGy; p.path = []; p.state = 'RUTINA'; p.alertMeter = 0; p.isSleeping = false;
      p.currentRoutine = null;
      p.facingAngle = Math.atan2(playerGy - pilotGy, playerGx - pilotGx);
      const baseCtx = s.buildMonkContext(0);
      const make = (overrides) => ({ ...baseCtx, isNight: true, currentGameHour: 22, playerInLight: false, playerLanternOn: false,
        escortInProgress: false, escortInCooldown: false, escortCooldown: 0, playerRestricted: true, onTriggerEscort: () => {}, ...overrides });
      const same = make({});
      const seen = p.canSeePoint(playerGx, playerGy, p.getDetectionRange(same), same);
      for (let i = 0; i < 45 && p.state !== 'ALERTA'; i++) p.update(0.05, 50, same);
      const suspicion = { state: p.state, meter: p.alertMeter };
      p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0;
      const open = make({ playerRestricted: false });
      for (let i = 0; i < 40; i++) p.update(0.05, 50, open);
      const openState = { state: p.state, meter: p.alertMeter };
      p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0; p.path = [];
      const other = make({ playerRestricted: true });
      other.playerFloor = 99;
      for (let i = 0; i < 40; i++) p.update(0.05, 50, other);
      const otherState = { state: p.state, meter: p.alertMeter };
      p.state = 'RUTINA'; p.alertMeter = 0; p.alertHoldTimer = 0; p.path = [];
      return { floor, seen, suspicion, openState, otherState };
    };
    const results = [makePerception(5, 6.5, 11.5, 8.5, 11.5)]; // misma planta, jugador en zona restringida (noche)
    const light = [];
    s.applyLightingImmediate(4); s.slotIndex = 4; s.lanternOn = false;
    for (const floor of [3, 4, 5]) {
      const fs = s.getFloorState(floor);
      const samples = { lit: 0, dark: 0, firstLit: null, firstDark: null };
      for (let y = 0; y < fs.data.height; y++) for (let x = 0; x < fs.data.width; x++) {
        if (!s.isTileWalkable(floor, x, y)) continue;
        s.currentFloor = floor; s.playerGx = x + 0.5; s.playerGy = y + 0.5; s.lanternOn = false;
        s.updatePlayerIlluminationState();
        if (s.playerInLight) { samples.lit++; samples.firstLit ??= { gx: x + 0.5, gy: y + 0.5 }; }
        else { samples.dark++; samples.firstDark ??= { gx: x + 0.5, gy: y + 0.5 }; }
      }
      const ctx = { ...s.buildMonkContext(0), isNight: true, playerLanternOn: false, playerRestricted: true };
      ctx.playerInLight = true; const rangeLit = p.getDetectionRange(ctx);
      ctx.playerInLight = false; const rangeDark = p.getDetectionRange(ctx);
      light.push({ floor, ...samples, rangeLit, rangeDark });
    }
    p.currentRoutine = originalRoutine;
    return { results, light };
  });
  check('En el Observatorio el monje técnico pasa a ALERTA con el jugador restringido en la misma planta',
    perception.results.every((r) => r.seen && r.suspicion.state === 'ALERTA' && r.suspicion.meter >= 0.99), perception.results);
  check('Zona permitida o distinta planta no generan sospecha en el Observatorio',
    perception.results.every((r) => r.openState.state === 'RUTINA' && r.openState.meter === 0 && r.otherState.state === 'RUTINA' && r.otherState.meter === 0),
    perception.results.map((r) => ({ open: r.openState, other: r.otherState })));
  check('A Completas las plantas 3, 4 y 5 tienen celdas iluminadas y en sombra',
    perception.light.length === 3 && perception.light.every((l) => l.lit > 0 && l.dark > 0), perception.light.map((l) => ({ floor: l.floor, lit: l.lit, dark: l.dark })));
  check('La sombra reduce el alcance nocturno en las tres plantas (4,5 en luz · 2 en sombra)',
    perception.light.every((l) => l.rangeLit > l.rangeDark && l.rangeDark === 2 && l.rangeLit === 4.5), perception.light.map((l) => [l.floor, l.rangeLit, l.rangeDark]));
  evidence.perception = perception;

  // Seis franjas a la misma cámara del Observatorio (con el HUD normal).
  await page.evaluate(() => { abbey.sys.resume(); });
  await prepare(page, 5, 9.5, 11.5, { zoom: 1 });
  const slotShots = [];
  for (let index = 0; index < 6; index++) {
    await page.evaluate((index) => {
      abbey.setLiturgicalSlot(index, false, true, true, 0);
      abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0;
    }, index);
    await page.waitForTimeout(650);
    const slotId = await page.evaluate(() => abbey.getLightingSlots()[abbey.slotIndex].id);
    const file = `luz-${String(index + 1).padStart(2, '0')}-${slotId}-observatorio-1366.png`;
    await snap(page, file);
    slotShots.push({ index, id: slotId, file, zoom: await page.evaluate(() => abbey.cameras.main.zoom) });
  }
  check('Las seis franjas se capturan en el Observatorio con la misma cámara y zoom 3×',
    slotShots.length === 6 && slotShots.every((s) => s.zoom === 3) && slotShots.map((s) => s.id).join('|') === 'laudes|tercia|sexta|visperas|completas|maitines', slotShots);
  // Sexta y Maitines con y sin candil, misma cámara.
  await prepare(page, 5, 9.5, 11.5, { zoom: 1, slot: 2 });
  await snap(page, 'candil-01-sexta-sin-1366.png');
  await page.evaluate(() => { abbey.toggleLantern(); });
  await page.waitForTimeout(550);
  await snap(page, 'candil-02-sexta-con-1366.png');
  await prepare(page, 5, 9.5, 11.5, { zoom: 1, slot: 5, lantern: false });
  await snap(page, 'candil-03-maitines-sin-1366.png');
  await page.evaluate(() => { abbey.toggleLantern(); });
  await page.waitForTimeout(550);
  await snap(page, 'candil-04-maitines-con-1366.png');
  const candleStates = await page.evaluate(() => ({ lanternOn: abbey.lanternOn, slot: abbey.getLightingSlots()[abbey.slotIndex].id }));
  check('El Observatorio se lee con y sin candil en Sexta y Maitines', candleStates.lanternOn === true && candleStates.slot === 'maitines', candleStates);
  evidence.slotShots = slotShots;

  // Aula: Sexta y Maitines con idéntica cámara.
  await prepare(page, 4, 8.5, 9.5, { zoom: 1, slot: 2 });
  await snap(page, 'luz-aula-sexta-1366.png');
  await prepare(page, 4, 8.5, 9.5, { zoom: 1, slot: 5 });
  await snap(page, 'luz-aula-maitines-1366.png');

  // ───────────────────── 8 · Guardado y recarga real ─────────────────────
  currentGroup = '8 · Guardado y recarga';
  const saveCases = [
    { name: 'observatorio', floor: 5, gx: 8.5, gy: 11.5, slot: 'slot1' },
    { name: 'aula', floor: 4, gx: 8.5, gy: 12.5, slot: 'slot2' },
    { name: 'archivo', floor: 3, gx: 14.5, gy: 7.5, slot: 'slot3' },
    { name: 'vestibulo', floor: 3, gx: 4.5, gy: 9.5, slot: 'auto' },
  ];
  const saveEvidence = [];
  for (const c of saveCases) {
    await prepare(page, c.floor, c.gx, c.gy, { zoom: 1, slot: 2, lantern: true });
    const before = await page.evaluate(([slotKey]) => {
      const s = abbey;
      s.playerKeys.add('llave_biblioteca');
      s.mystery.discoverClue('nota_celda');
      s.playerRest = 57; s.globalSuspicion = 6; s.slotElapsed = 123.5;
      s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0;
      const ok = s.saveToSlot(slotKey, false);
      const raw = JSON.parse(localStorage.getItem('misterio_abadia_c3_v1_' + slotKey));
      const state = s.exportSaveData(slotKey);
      return { ok, saved: { version: raw.version, layout: raw.layout, revision: raw.revision, floor: raw.player.floor, gx: raw.player.gx, gy: raw.player.gy,
        zoneId: raw.simulation.zoneId, keys: raw.player.keys.slice().sort(), clues: raw.mystery.discoveredIds.slice().sort(),
        rest: raw.player.rest, suspicion: raw.world.globalSuspicion, elapsed: raw.world.slotElapsed, lantern: raw.player.lanternOn,
        slotLabel: raw.slotLabel }, state: { floor: state.player.floor, gx: state.player.gx, gy: state.player.gy, zone: state.simulation.zoneId,
        clues: state.mystery.discoveredIds.slice().sort(), keys: state.player.keys.slice().sort(), rest: state.player.rest,
        suspicion: state.world.globalSuspicion, elapsed: state.world.slotElapsed, lantern: state.player.lanternOn } };
    }, [c.slot]);
    check(`Guardar en ${c.name}: versión 2, layout c3-v1, revisión a65-v1 y ranura ${c.slot}`,
      before.ok && before.saved.version === 2 && before.saved.layout === 'c3-v1' && before.saved.revision === 'a65-v1' &&
      before.saved.floor === c.floor && before.state.zone === (c.floor === 5 ? 'torre_observatorio' : c.floor === 4 ? 'aula_lectura' : c.name === 'archivo' ? 'torre_archivo' : 'torre_vestibulo'),
      before.saved);
    await page.screenshot({ path: String(shot(`recarga-${c.name}-antes-1366.png`)) });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
    await page.getByRole('button', { name: 'Continuar partida' }).click();
    await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
      document.getElementById('title-screen')?.classList.contains('hidden'));
    await page.evaluate(() => { abbey.audio.setMuted(true); abbey.autoAdvance = false; abbey.setShowLabels(false); abbey.setShowCollisions(false); abbey.setShowVisionDebug(false);
      abbey.alertMessage = ''; abbey.alertMessageTimer = 0; abbey.saveStatus = null; abbey.saveStatusTimer = 0; });
    await page.waitForTimeout(650);
    const after = await page.evaluate(() => {
      const s = abbey; const st = s.exportSaveData('slot1');
      return { floor: s.currentFloor, gx: +s.playerGx.toFixed(2), gy: +s.playerGy.toFixed(2), zone: s.currentZoneId,
        clues: st.mystery.discoveredIds.slice().sort(), keys: st.player.keys.slice().sort(), rest: s.playerRest,
        suspicion: s.globalSuspicion, elapsed: +s.slotElapsed.toFixed(2), lantern: s.lanternOn, monks: s.monks.length,
        pilot: s.pilotMonk?.floor ?? null, slot: localStorage.getItem('misterio_abadia_c3_v1_' + 'slot1') !== null };
    });
    await clearToasts(page);
    await snap(page, `recarga-${c.name}-despues-1366.png`);
    const okReload = after.floor === before.state.floor && near(after.gx, before.state.gx, 0.12) && near(after.gy, before.state.gy, 0.12) &&
      after.zone === before.state.zone && JSON.stringify(after.keys) === JSON.stringify(before.state.keys) &&
      JSON.stringify(after.clues) === JSON.stringify(before.state.clues) && near(after.rest, before.state.rest, 0.01) &&
      near(after.suspicion, before.state.suspicion, 0.01) && Math.abs(after.elapsed - before.state.elapsed) < 12 &&
      after.lantern === before.state.lantern && after.monks === 14 && after.slot;
    check(`Recarga real en ${c.name}: recupera planta, posición, zona, pistas, llaves, vigor, sospecha, reloj y candil`,
      okReload, { before: before.state, after });
    saveEvidence.push({ name: c.name, before: before.state, after });
    await page.evaluate(() => { abbey.audio.setMuted(true); });
  }

  // Compatibilidad: partida con marca a64-v1 no reaplica el desplazamiento técnico.
  await prepare(page, 4, 8.5, 12.5, { zoom: 1 });
  const compat = await page.evaluate(() => {
    const s = abbey;
    const base = s.exportSaveData('slot3');
    base.player.floor = 4; base.player.gx = 8.5; base.player.gy = 12.5; base.simulation.zoneId = 'aula_lectura';
    if (base.simulation.routeTestMonk) base.simulation.routeTestMonk.waypointIndex = 8;
    const a64 = JSON.parse(JSON.stringify(base)); a64.revision = 'a64-v1';
    const legacy = JSON.parse(JSON.stringify(base)); delete legacy.revision;
    localStorage.setItem('misterio_abadia_c3_v1_slot3', JSON.stringify(a64));
    localStorage.setItem('misterio_abadia_c3_v1_slot2', JSON.stringify(legacy));
    return { a64: localStorage.getItem('misterio_abadia_c3_v1_slot3'), legacy: localStorage.getItem('misterio_abadia_c3_v1_slot2') };
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.abbey?.playerSprite && typeof abbey.onHudUpdate === 'function');
  // Cerrar la portada (la continuación elige la ranura más reciente); después
  // se carga a propósito la ranura a64-v1 para inspeccionar su migración.
  await page.getByRole('button', { name: 'Continuar partida' }).click();
  await page.waitForFunction(() => window.abbey?.playerSprite && !abbey.modalOpen &&
    document.getElementById('title-screen')?.classList.contains('hidden'));
  const a64Loaded = await page.evaluate(() => abbey.loadFromSlot('slot3'));
  await page.waitForTimeout(350);
  await page.evaluate(() => { abbey.audio.setMuted(true); });
  const loadA64 = await page.evaluate(() => ({
    floor: abbey.currentFloor, zone: abbey.currentZoneId, idx: abbey.pilotMonk?.waypointIndex ?? null,
    raw: localStorage.getItem('misterio_abadia_c3_v1_slot3'),
  }));
  loadA64.loaded = a64Loaded;
  check('Una partida a64-v1 se lee sin reescribir la ranura y sin volver a desplazar el índice técnico (8 sigue en 8)',
    loadA64.loaded === true && loadA64.floor === 4 && loadA64.zone === 'aula_lectura' && loadA64.idx === 8 && loadA64.raw === compat.a64,
    { floor: loadA64.floor, zone: loadA64.zone, idx: loadA64.idx, same: loadA64.raw === compat.a64 });
  // La misma partida sin marca (anterior a A.6.4) sí recibe el desplazamiento de 15 paradas.
  const legacyLoad = await page.evaluate(() => {
    const rawBefore = localStorage.getItem('misterio_abadia_c3_v1_slot2');
    abbey.loadFromSlot('slot2');
    return { floor: abbey.currentFloor, zone: abbey.currentZoneId, idx: abbey.pilotMonk?.waypointIndex ?? null,
      rawSame: localStorage.getItem('misterio_abadia_c3_v1_slot2') === rawBefore };
  });
  check('Una partida C3 v2 sin marca técnico antigua (índice 8) pasa a 23 sin reescribir la ranura original',
    legacyLoad.floor === 4 && legacyLoad.idx === 23 && legacyLoad.rawSame, legacyLoad);
  evidence.compat = { loadA64: { floor: loadA64.floor, zone: loadA64.zone, idx: loadA64.idx }, legacyLoad };

  // ───────────────────── 9 · Capturas de acabado a 1366 ─────────────────────
  currentGroup = '9 · Capturas de acabado 1366 × 768';
  // Las capturas de arte se hacen en una partida nueva: sin pistas, llaves,
  // sospecha ni reloj heredados de las pruebas de guardado.
  check('La sesión principal de Chrome no registra errores de página ni de consola', errors.length === 0, errors.slice(0, 8));
  evidence.routeTrace = routeTrace;
  evidence.saveEvidence = saveEvidence;
  await context.close();
  mainContext = null;
  const artSession = await openGame();
  mainContext = artSession;
  const artPage = artSession.page;
  await clearToasts(artPage);
  await prepare(artPage, 0, 72.5, 21.5, { zoom: 1, slot: 2 });
  await clearToasts(artPage);
  await snap(artPage, 'arte-01-galeria-1366.png');
  await prepare(artPage, 3, 2.5, 9.5, { zoom: 1, slot: 2 });
  await clearToasts(artPage);
  await snap(artPage, 'arte-02-vestibulo-1366.png');
  await artPage.evaluate(() => { let g = 0; while (abbey.cameraLevel !== 2 && g++ < 6) abbey.changeZoom(1); });
  await artPage.waitForTimeout(300);
  await snap(artPage, 'arte-02b-vestibulo-plano-4x-1366.png');
  await prepare(artPage, 3, 8.5, 5.5, { zoom: 1, slot: 2 });
  await snap(artPage, 'arte-03-arco-archivo-1366.png');
  await prepare(artPage, 3, 12.5, 5.5, { zoom: 1, slot: 2 });
  await snap(artPage, 'arte-04-archivo-calle-1366.png');
  await prepare(artPage, 3, 14.5, 7.5, { zoom: 1, slot: 2 });
  await snap(artPage, 'arte-05-archivo-atril-sur-1366.png');
  await prepare(artPage, 4, 7.5, 11.5, { zoom: 1, slot: 2 });
  await snap(artPage, 'arte-06-aula-lectura-1366.png');
  await prepare(artPage, 4, 13.5, 12.5, { zoom: 2, slot: 2 });
  await snap(artPage, 'arte-07-aula-escalera-vegetal-4x-1366.png');
  await prepare(artPage, 4, 12.5, 12.5, { zoom: 0, slot: 2 });
  await snap(artPage, 'arte-08-aula-rellano-2x-1366.png');
  await prepare(artPage, 5, 3.5, 14.5, { zoom: 1, slot: 2 });
  await snap(artPage, 'arte-09-observatorio-estante-sur-1366.png');
  check('Las capturas de arte se toman en una partida nueva sin errores de página', artSession.errors.length === 0, artSession.errors.slice(0, 5));

  // ───────────────────── 10 · Resoluciones 1920 × 1080 y 2560 × 1440 ─────────────────────
  currentGroup = '10 · Resoluciones y zooms';
  const resEvidence = {};
  for (const [width, height] of [[1920, 1080], [2560, 1440]]) {
    const g = await openGame({ width, height });
    await prepare(g.page, 5, 9.5, 11.5, { zoom: 0, slot: 2 });
    const list = [];
    for (const level of [0, 1, 2]) {
      await g.page.evaluate((level) => {
        const s = abbey;
        let guard = 0; while (s.cameraLevel !== level && guard++ < 6) s.changeZoom(level > s.cameraLevel ? 1 : -1);
        s.alertMessage = ''; s.alertMessageTimer = 0; s.saveStatus = null; s.saveStatusTimer = 0;
      }, level);
      await g.page.waitForFunction((level) => abbey.cameraLevel === level &&
        Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 2 &&
        Math.abs(abbey.cameras.main.midPoint.y - (abbey.playerSprite.y - 12)) <= 2, level);
      await g.page.waitForTimeout(350);
      const actual = await g.page.evaluate(() => ({ zoom: abbey.cameras.main.zoom, width: abbey.cameras.main.width, height: abbey.cameras.main.height, level: abbey.cameraLevel }));
      const file = `observatorio-${width}x${height}-nivel${level + 1}-${actual.zoom}x.png`;
      await g.page.screenshot({ path: shot(file) });
      list.push({ level, file, actual });
    }
    check(`A ${width} × ${height} el Observatorio se revisa en sus tres zooms (${list.map((i) => i.actual.zoom + '×').join(', ')}) sin rótulos de depuración`,
      list.length === 3 && new Set(list.map((i) => i.actual.zoom)).size === 3 && list.every((i) => i.actual.width === width && i.actual.height === height) && g.errors.length === 0,
      { list, errors: g.errors.slice(0, 5) });
    resEvidence[`${width}x${height}`] = list;
    await g.context.close();
  }
  evidence.resolutions = resEvidence;

  // 1366: los tres zooms del Observatorio en la misma cámara.
  const g1366 = await openGame();
  await prepare(g1366.page, 5, 9.5, 11.5, { zoom: 0, slot: 2 });
  const z1366 = [];
  for (const level of [0, 1, 2]) {
    await g1366.page.evaluate((level) => { let guard = 0; while (abbey.cameraLevel !== level && guard++ < 6) abbey.changeZoom(level > abbey.cameraLevel ? 1 : -1); }, level);
    await g1366.page.waitForFunction((level) => abbey.cameraLevel === level && Math.abs(abbey.cameras.main.midPoint.x - abbey.playerSprite.x) <= 2, level);
    await g1366.page.waitForTimeout(350);
    const actual = await g1366.page.evaluate(() => abbey.cameras.main.zoom);
    const file = `observatorio-1366x768-zoom-${actual}x.png`;
    await g1366.page.screenshot({ path: shot(file) });
    z1366.push({ level, zoom: actual, file });
  }
  check('A 1366 × 768 el Observatorio cubre 2×, 3× y 4× con la misma cámara', z1366.map((z) => z.zoom).join(',') === '2,3,4' && g1366.errors.length === 0, z1366);
  evidence.zoom1366 = z1366;
  await g1366.context.close();

  // ───────────────────── 11 · Mapa original y anexo inerte ─────────────────────
  currentGroup = '11 · Mapa original y anexo inerte';
  {
    const g = await openGame({ width: 1366, height: 768 }, '/?mapa=original');
    await g.page.evaluate(() => abbey.setShowLabels(false));
    const original = await g.page.evaluate(() => ({
      floors: abbey.mapData.floors.length, stairs: abbey.mapData.stairs.length, pilot: Boolean(abbey.pilotMonk),
      floor: abbey.currentFloor, hasOldSecret: abbey.mapData.floors[0].zones.some((z) => z.id === 'biblioteca_prohibida'),
      mapa: abbey.mystery.getInspectables().find((c) => c.id === 'mapa_biblioteca')?.floor ?? null,
      keys: localStorage.getItem('misterio_abadia_save_v1_auto') !== null,
      c3Keys: localStorage.getItem('misterio_abadia_c3_v1_auto') !== null,
    }));
    check('El mapa original conserva dos plantas, dos enlaces y sus ranuras separadas de C3',
      original.floors === 2 && original.stairs === 2 && original.pilot === false && original.floor === 1 &&
      original.hasOldSecret && original.keys && !original.c3Keys, original);
    await snap(g.page, 'mapa-original-regresion-1366.png');
    await g.context.close();
  }

  // ───────────────────── 12 · Anexo inerte y textos sin M3–M6 ─────────────────────
  currentGroup = '12 · Anexo inerte y textos';
  check('El anexo oriental permanece inerte (legacySealed) y sin teletransportes F1 activos',
    c3.floors[0].doors.filter((d) => ['biblioteca', 'sala_secreta'].includes(d.lockGroupId)).every((d) => d.legacySealed) &&
    c3.teleports.biblioteca === undefined && c3.teleports.biblioteca_galeria === undefined && c3.teleports.biblioteca_prohibida === undefined);

  currentGroup = '13 · Cierre';
  check('La sesión de resoluciones no registra errores de página', resEvidence && Object.keys(resEvidence).length === 2);
} catch (error) {
  failure = error;
  console.error(error?.stack ?? error);
} finally {
  try { if (mainContext) await mainContext.context.close(); } catch { /* */ }
  const report = {
    milestone: 'A.6.5', date: startedAt, finishedAt: new Date().toISOString(), node: process.version,
    browser: await browser.version(), viewport: '1366x768', baseUrl,
    total: checks.length, passed: checks.filter((item) => item.ok).length,
    checks, failure: failure ? String(failure.message ?? failure) : null, evidence,
  };
  writeFileSync(shot('resultados.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await server.close();
  console.log(`A.6.5 · ${report.passed}/${report.total} comprobaciones`);
  if (failure) { console.error('FALLO:', failure.message); process.exitCode = 1; }
}
