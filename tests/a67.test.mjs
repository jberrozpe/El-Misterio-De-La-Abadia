import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { nextStair } from '../src/game/pathfinding.ts';
import {
  abrirCancelaDesdeDescanso, accionarEstante, armMechanism, canAccionarEstante,
  cerrarCancela, closedMechanism, correrPestilloInterior, debeCerrarseCancela,
  enlacesSecretosActivos, normalizeMechanism, sealMechanism, soltarPestilloEnEscalera,
  validMechanism,
} from '../src/game/Mechanism.ts';

const root = new URL('..', import.meta.url);
const readData = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8').trim());
const c3 = readData('abbey_c3');
const schedules = readData('horarios');
const clues = readData('pistas');
const dialogues = readData('dialogos');
const objectives = readData('objetivos');
const rules = readData('reglas');
const gameplay = readData('gameplay');
const route = readData('rutas_a62');
const floors = new Map(c3.floors.map((floor) => [floor.id, floor]));
const obs = floors.get(5);
const cam = floors.get(6);
const pb = floors.get(3);
const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const gitFile = (rel, commit = 'd40ee66') => execFileSync('git', ['show', `${commit}:${rel}`], {
  cwd: fileURLToPath(root), encoding: 'utf8',
}).replace(/\r\n/g, '\n');
const baseC3 = JSON.parse(gitFile('data/abbey_c3.json'));
const file = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

test('A.6.7 · datos: el mecanismo declara estante, cancela y pestillo; los enlaces quedan fuera de stairs', () => {
  assert.equal(c3.stairs.length, 12);
  assert(!c3.stairs.some((link) => link.fromFloor === 6 || link.toFloor === 6));
  assert.equal(c3.sealedLinks, undefined);
  assert.deepEqual(c3.mechanism, {
    id: 'mecanismo_estante_sur',
    stateId: 'folio_y_cifra_interpretados',
    shelf: { floor: 5, gx: 3, gy: 16, anchorGx: 3.5, anchorGy: 16.5 },
    gate: { floor: 6, gx: 5, gy: 13 },
    latch: { floor: 6, gx: 5.42, gy: 12.15 },
  });
  assert.equal(c3.gatedLinks.length, 2);
  assert(c3.gatedLinks.every((link) => link.state === 'gated' && link.requires === 'mecanismo_estante_sur' && link.kind === 'stairs'));
  assert.deepEqual(c3.gatedLinks.map((link) => [link.id, link.fromFloor, link.fromGx, link.fromGy, link.toFloor, link.toGx, link.toGy, link.direction]), [
    ['torre_escalera_secreta_bajar', 5, 3.5, 16.5, 6, 2.5, 13.5, 'down'],
    ['torre_escalera_secreta_subir', 6, 2.5, 13.5, 5, 3.5, 16.5, 'up'],
  ]);
  // Aunque el mecanismo esté abierto, las rutas públicas no reciben los enlaces.
  assert.equal(nextStair(c3.stairs, 5, 6), undefined);
  assert.equal(nextStair(c3.stairs, 6, 5), undefined);
  assert.equal(nextStair(c3.stairs, 5, 4)?.id, 'torre_escalera_alta_bajar');
  assert.equal(nextStair(c3.stairs, 4, 5)?.id, 'torre_escalera_alta_subir');
  assert.equal(obs.structureRows[16][3], 'H');
  assert.equal(cam.structureRows[13][5], 'W');
  assert.equal(cam.doors.length, 0);
});

test('A.6.7 · estado puro: armar no abre; el gesto provisional abre una sola vez; desarmar sella todo', () => {
  let s = closedMechanism();
  assert.equal(canAccionarEstante(s), false);
  assert.deepEqual(accionarEstante(s), s, 'sin armar, el estante no cambia');
  assert.equal(enlacesSecretosActivos(s), false);
  s = armMechanism(s);
  assert.equal(s.armed, true);
  assert.equal(s.shelfOpen, false, 'armar no abre la boca');
  assert.equal(enlacesSecretosActivos(s), false);
  assert.equal(canAccionarEstante(s), true);
  s = accionarEstante(s);
  assert.deepEqual(s, { armed: true, shelfOpen: true, gateOpen: false, gateLatched: false });
  assert.equal(enlacesSecretosActivos(s), true);
  // E repetida no vuelve a accionar ni produce un estado distinto.
  assert.deepEqual(accionarEstante(s), s);
  assert.equal(canAccionarEstante(s), false);
  // Con la boca abierta pero la cancela cerrada todavía no se entra en la nave.
  assert.equal(debeCerrarseCancela(s, true, 2), false);
  assert.equal(s.gateOpen, false);
  s = abrirCancelaDesdeDescanso(s);
  assert.deepEqual(s, { armed: true, shelfOpen: true, gateOpen: true, gateLatched: false });
  // Al entrar en la Cámara, la cancela se cierra a espaldas de Álvar.
  assert.equal(debeCerrarseCancela(s, false, 0.2), false);
  assert.equal(debeCerrarseCancela(s, true, 0.4), false);
  assert.equal(debeCerrarseCancela(s, true, 1.2), true);
  s = cerrarCancela(s);
  assert.equal(s.gateOpen, false);
  // El pestillo interior la abre y la prende: ya no se cierra sola.
  s = correrPestilloInterior(s);
  assert.deepEqual(s, { armed: true, shelfOpen: true, gateOpen: true, gateLatched: true });
  assert.equal(debeCerrarseCancela(s, true, 5), false);
  s = soltarPestilloEnEscalera(s);
  assert.equal(s.gateLatched, false);
  assert.equal(s.gateOpen, true);
  // Desarmar reinicia el sello completo.
  assert.deepEqual(sealMechanism(s), closedMechanism());
  assert.equal(enlacesSecretosActivos(sealMechanism(s)), false);
  // El pestillo no inventa acceso si la boca está cerrada.
  assert.equal(correrPestilloInterior({ armed: true, shelfOpen: false, gateOpen: false, gateLatched: false }).gateOpen, false);
  assert.equal(abrirCancelaDesdeDescanso({ armed: true, shelfOpen: false, gateOpen: false, gateLatched: false }).gateOpen, false);
});

test('A.6.7 · compatibilidad: el estado ausente o anterior se lee cerrado; los incoherentes se rechazan', () => {
  assert.deepEqual(normalizeMechanism(undefined), closedMechanism());
  assert.deepEqual(normalizeMechanism(null), closedMechanism());
  assert.deepEqual(normalizeMechanism({ armed: true }), { armed: true, shelfOpen: false, gateOpen: false, gateLatched: false });
  assert.deepEqual(normalizeMechanism({ armed: false, shelfOpen: true, gateOpen: true, gateLatched: true }), closedMechanism());
  assert.deepEqual(normalizeMechanism({ armed: true, shelfOpen: true, gateOpen: false, gateLatched: true }),
    { armed: true, shelfOpen: true, gateOpen: false, gateLatched: false });
  assert.equal(validMechanism(undefined), true);
  assert.equal(validMechanism({ armed: false, shelfOpen: false, gateOpen: false, gateLatched: false }), true);
  assert.equal(validMechanism({ armed: true, shelfOpen: false, gateOpen: false, gateLatched: false }), true);
  assert.equal(validMechanism({ armed: false, shelfOpen: true, gateOpen: false, gateLatched: false }), false);
  assert.equal(validMechanism({ armed: true, shelfOpen: false, gateOpen: true, gateLatched: false }), false);
  assert.equal(validMechanism({ armed: true, shelfOpen: true, gateOpen: false, gateLatched: true }), false);
  assert.equal(validMechanism({ armed: true, shelfOpen: true }), false);
  assert.equal(validMechanism('abierto'), false);
  const save = file('src/game/SaveManager.ts');
  assert(save.includes('mechanism?: MechanismState'));
  assert(save.includes("'a67-v1'"));
  assert(save.includes('validMechanism(s.mechanism)'));
  assert(save.includes("data.revision === 'a64-v1' || data.revision === 'a65-v1' || data.revision === 'a67-v1'"));
  const scene = file('src/game/AbbeyScene.ts');
  assert(scene.includes("revision: useC3 ? 'a67-v1' : undefined"));
  assert(scene.includes('mechanism: { ...this.mechanism }'));
  assert(scene.includes('this.mechanism = normalizeMechanism(sim.mechanism)'));
  assert(scene.includes('private playerStairLinks'));
});

test('A.6.7 · conservación: plantas, enlaces públicos, luces, reparto, pistas y mapas originales', () => {
  assert.deepEqual(c3.floors, baseC3.floors, 'ninguna planta de C3 cambia en A.6.7');
  assert.deepEqual(c3.stairs, baseC3.stairs);
  assert.equal(sha(readFileSync(new URL('../data/abbey_map.json', import.meta.url), 'utf8')), sha(gitFile('data/abbey_map.json')));
  assert.equal(sha(readFileSync(new URL('../data/rutas_a62.json', import.meta.url), 'utf8')), sha(gitFile('data/rutas_a62.json')));
  assert.equal(sha(readFileSync(new URL('../data/pistas.json', import.meta.url), 'utf8')), sha(gitFile('data/pistas.json')));
  assert.equal(sha(readFileSync(new URL('../data/dialogos.json', import.meta.url), 'utf8')), sha(gitFile('data/dialogos.json')));
  assert.equal(sha(readFileSync(new URL('../data/objetivos.json', import.meta.url), 'utf8')), sha(gitFile('data/objetivos.json')));
  assert.equal(sha(readFileSync(new URL('../data/reglas.json', import.meta.url), 'utf8')), sha(gitFile('data/reglas.json')));
  assert.equal(JSON.stringify(schedules), JSON.stringify(JSON.parse(gitFile('data/horarios.json'))));
  assert.equal(clues.inspectables.length, 14);
  assert(!clues.inspectables.some((item) => item.floor === 6));
  assert(!JSON.stringify(dialogues).includes('Seshat'));
  assert(!JSON.stringify(objectives).includes('Seshat'));
  assert(!JSON.stringify(rules).includes('Seshat'));
  assert.equal(schedules.monks.length, 14);
  assert.equal(schedules.monks.reduce((n, m) => n + Object.keys(m.schedule).length, 0), 84);
  assert.equal(schedules.monks.reduce((n, m) => n + Object.values(m.schedule).reduce((sum, r) => sum + r.waypoints.length, 0), 0), 165);
  assert.equal(route.waypoints.length, 35);
  assert(!route.waypoints.some((point) => point.floor === 6));
  for (const monk of schedules.monks) for (const routine of Object.values(monk.schedule)) {
    assert(!routine.waypoints.some((point) => point.floor === 6));
  }
  const door = pb.doors.find((item) => item.id === 'paso_3_archivo');
  assert.equal(door.requiredKeyId, 'llave_biblioteca');
  assert.deepEqual(door.allowedMonkIds, ['bibliotecario', 'prior', 'monje_prueba_a62']);
  assert.deepEqual(door.deductionAccess.requiredAnyClueIds, ['ded_acceso_saboteado', 'ded_culpable_copista']);
  assert.equal(gameplay.doors.masterGroups.includes(door.masterGroup), false);
  assert.deepEqual(clues.inspectables.filter((item) => c3.anchors[item.id]?.floor === 3).map((item) => item.id).sort(),
    ['mapa_biblioteca', 'tratado_prohibido']);
  assert.deepEqual(obs.lights, baseC3.floors.find((f) => f.id === 5).lights);
  assert.deepEqual(cam.lights, baseC3.floors.find((f) => f.id === 6).lights);
});

test('A.6.7 · planos: el de uso no cambia; el de fábrica es de ensayo, comparable y no abre nada', () => {
  const uso = file('src/ui/PlanUso.ts');
  assert.equal(sha(uso), sha(gitFile('src/ui/PlanUso.ts')));
  assert(!/sótano|cámara|Seshat|estante sur|escalera secreta|\bM6\b/iu.test(uso));
  const fab = file('src/ui/PlanFabrica.ts');
  for (const token of ['18 × 18', 'escalera mayor', 'muro sur', 'nivel −1', 'estancia abovedada', 'tramo', 'ensayo', 'no abre']) {
    assert(fab.toLowerCase().includes(token.toLowerCase()), 'falta en el plano de fábrica: ' + token);
  }
  assert(!/Seshat|Paleta|M6 ·/u.test(fab));
  assert(!c3.floors.some((floor) => JSON.stringify(floor).includes('plano_fabrica')));
  assert(!clues.inspectables.some((item) => item.id.includes('fabrica')));
  assert(!JSON.stringify(c3.anchors).includes('fabrica'));
  assert(file('src/ui/NotebookController.ts').includes('createPlanFabrica'));
  assert(file('src/ui/HudController.ts').includes('showTrialPlanModal'));
  // El cuaderno sólo lo ofrece con estado de ensayo o desde F1; nunca como pista combinable.
  const notebook = file('src/ui/NotebookController.ts');
  assert(notebook.includes('scene.isTrialPlanVisible() || trialPlanShown'));
  assert(!notebook.includes('pickList.append(note)'));
});

test('A.6.7 · arte y sello visual: boca, hoja, cancela abierta y recorte de primer plano', () => {
  const tower = file('src/game/TowerArt.ts');
  const art = file('src/game/C3Art.ts');
  const cut = file('src/game/ForegroundCutaway.ts');
  assert(tower.includes('export function southShelfOpening') && tower.includes('export function southShelfLeaf'));
  assert(tower.includes('export function cryptGate(c: Canvas, open = false)'));
  assert(art.includes("torre_estante_sur_abierto") && art.includes("torre_estante_sur_hoja") &&
    art.includes("camara_cancela_abierta"));
  assert(art.includes('public shelfOpening') && art.includes('public cryptGateOpen'));
  assert(cut.includes("startsWith('c3_torre_estante_')") && cut.includes("startsWith('c3_camara_')"));
  // El arte nace oculto: antes de tiempo la planta 5 conserva exactamente el estante aprobado.
  assert(art.includes(".setDepth(Math.max(0, shelf.depth - 12)).setVisible(false)"));
  assert(art.includes(".setDepth(Math.max(1, shelf.depth - 4)).setVisible(false)"));
  // Sin luces nuevas ni textos de M3–M6 en la escena.
  const scene = file('src/game/AbbeyScene.ts');
  assert(scene.includes("Accionar el estante sur · ensayo (gesto provisional)"));
  assert(scene.includes("Correr el pestillo interior"));
  assert(!scene.includes('Paleta'));
});
