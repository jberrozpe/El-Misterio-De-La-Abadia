import type { FloorId, GridPoint, SchedulesConfig } from '../types';
import type { MonkSnapshot } from './MonkAgent';
import { map, useC3 } from './abbeyMap.ts';
import schedules from '../../data/horarios.json' with { type: 'json' };
import lighting from '../../data/lighting.json' with { type: 'json' };
import gameplay from '../../data/gameplay.json' with { type: 'json' };
import stealth from '../../data/sigilo.json' with { type: 'json' };
import pilotRoute from '../../data/rutas_a62.json' with { type: 'json' };
import { validMechanism, type MechanismState } from './Mechanism.ts';

export type SaveSlotKey = 'auto' | 'slot1' | 'slot2' | 'slot3';

export interface MysterySaveState {
  discoveredIds: string[];
  askedOptionIds: string[];
  resolvedOptionIds: string[];
  caseSolved: boolean;
  solvedBySpeaker: string;
}

interface Simulation {
  clockPace: 'fast' | 'slow';
  torchIntensity: number;
  zoneId: string;
  stairAutoRearmNeeded: boolean;
  escortCooldown: number;
  peerGreetCheckTimer: number;
  monks: MonkSnapshot[];
  /** Opcional para seguir leyendo las partidas C3 v2 anteriores a A.6.2. */
  routeTestMonk?: MonkSnapshot | null;
  doors: { id: string; open: boolean; timer: number | null }[];
  /** A.6.7 · Opcional: las partidas anteriores lo omiten y el sello queda cerrado. */
  mechanism?: MechanismState;
  escort: {
    id: string;
    phase: 'to_stairs' | 'to_cell';
    elapsed: number;
    path: GridPoint[];
  } | null;
}

export type GameSaveData = (
  | { version: 1; simulation?: never }
  | { version: 2; simulation: Simulation }
) & {
  layout?: 'c3-v1';
  /** Marca no destructiva de la disposición de la Torre. Las partidas previas carecen de ella. */
  revision?: 'a64-v1' | 'a65-v1' | 'a67-v1';
  savedAt: number;
  slotLabel: string;
  meta: {
    hourName: string;
    formattedTime: string;
    floorName: string;
    zoneLabel: string;
    cluesCount: number;
    deductionsFound: number;
    deductionsTotal: number;
  };
  player: {
    floor: FloorId;
    gx: number;
    gy: number;
    dir: number;
    lanternOn: boolean;
    rest: number;
    keys: string[];
  };
  world: {
    slotIndex: number;
    slotElapsed: number;
    autoAdvance: boolean;
    globalSuspicion: number;
    debugLibraryUnlocked: boolean;
  };
  mystery: MysterySaveState;
}

const STORAGE_PREFIX = useC3 ? 'misterio_abadia_c3_v1_' : 'misterio_abadia_save_v1_';

export const MANUAL_SLOTS: { key: SaveSlotKey; label: string }[] = [
  { key: 'slot1', label: 'Ranura I' },
  { key: 'slot2', label: 'Ranura II' },
  { key: 'slot3', label: 'Ranura III' }
];

export const ALL_SAVE_SLOTS: { key: SaveSlotKey; label: string }[] = [
  { key: 'auto', label: 'Autoguardado' },
  ...MANUAL_SLOTS
];

function compatible(data: GameSaveData): boolean {
  return useC3 ? data.layout === 'c3-v1' && data.version === 2 : data.layout === undefined;
}

export function writeSaveSlot(key: SaveSlotKey, data: GameSaveData): boolean {
  try {
    if (!compatible(data)) return false;
    if (data.version === 2 && !validSimulation(data)) return false;
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function readSaveSlot(key: SaveSlotKey): GameSaveData | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSaveData | null;
    if (!parsed || !compatible(parsed) || (parsed.version !== 1 && parsed.version !== 2) || !Number.isFinite(parsed.savedAt) ||
        typeof parsed.slotLabel !== 'string' || !parsed.meta ||
        !parsed.player || !parsed.world || !parsed.mystery) {
      return null;
    }
    const { player, world, mystery, meta } = parsed;
    if (!map.floors.some(f => f.id === player.floor) ||
        ![player.gx, player.gy, player.rest, world.slotElapsed, world.globalSuspicion,
          meta.cluesCount, meta.deductionsFound, meta.deductionsTotal].every(Number.isFinite) ||
        ![player.dir, world.slotIndex].every(Number.isInteger) ||
        ![player.lanternOn, world.autoAdvance, world.debugLibraryUnlocked, mystery.caseSolved]
          .every((value) => typeof value === 'boolean') ||
        ![meta.hourName, meta.formattedTime, meta.floorName, meta.zoneLabel, mystery.solvedBySpeaker]
          .every((value) => typeof value === 'string') ||
        ![mystery.discoveredIds, mystery.askedOptionIds, mystery.resolvedOptionIds].every(isStringList) ||
        (player.keys !== undefined && !isStringList(player.keys))) {
      return null;
    }
    migrateA63Save(parsed);
    if (parsed.version === 2 && (!player.keys || !validSimulation(parsed))) return null;
    if (parsed.version === 1) delete parsed.simulation;
    player.keys ??= [];
    return parsed;
  } catch {
    return null;
  }
}

const doorIds = new Set(map.floors.flatMap(f => f.doors
  .filter(d => d.lockGroupId && (d.startsLocked || d.nightOnlyLock) && d.requiredKeyId)
  .map(d => d.lockGroupId).filter((id): id is string => Boolean(id))));
const monks = (schedules as SchedulesConfig).monks;
const pilot = pilotRoute as { monkId: string; waypoints: unknown[] };

// A.6.3/A.6.4 no cambian versión, layout ni ranuras. Una partida C3 v2 anterior
// trae las puertas de A.6.2: se le añade en memoria la puerta del Archivo
// (cerrada) y se corrige sólo la etiqueta informativa si el jugador estaba en
// el anexo. A.6.4 inserta quince paradas técnicas tras el Vestíbulo: los
// índices antiguos desde 5 se desplazan para que el monje técnico continúe su
// ruta. El guardado original no se sobrescribe al leerlo.
function migrateA63Save(data: GameSaveData): void {
  if (!useC3 || data.version !== 2 || data.layout !== 'c3-v1') return;
  const sim = data.simulation;
  if (!sim || !Array.isArray(sim.doors)) return;
  const savedIds = new Set(sim.doors.map((door) => door.id));
  const missingOther = [...doorIds].some((id) => id !== 'archivo_reservado' && !savedIds.has(id));
  if (!savedIds.has('archivo_reservado') && !missingOther &&
      sim.doors.length === doorIds.size - 1) {
    sim.doors.push({ id: 'archivo_reservado', open: false, timer: 0 });
  }
  const { floor, gx, gy } = data.player;
  const base = map.floors.find((item) => item.id === floor);
  const zone = base?.zones.slice().reverse().find((item) =>
    gx >= item.minGx && gx <= item.maxGx && gy >= item.minGy && gy <= item.maxGy);
  if (floor === 0 && zone && ['biblioteca', 'biblioteca_galeria', 'biblioteca_prohibida'].includes(zone.id)) {
    data.meta.zoneLabel = 'Vestíbulo de la Torre';
    data.meta.floorName = 'Torre · Planta baja';
  }
  // A.6.4 y A.6.5 comparten el recorrido técnico de 35 paradas. Solo las
  // partidas anteriores a A.6.4 (sin marca) necesitan desplazar el índice
  // técnico; las marcas a64-v1 y a65-v1 ya lo traen aplicado y no se tocan.
  const routeRevisionApplied = data.revision === 'a64-v1' || data.revision === 'a65-v1' || data.revision === 'a67-v1';
  if (!routeRevisionApplied && sim.routeTestMonk) {
    const oldIndex = sim.routeTestMonk.waypointIndex;
    if (Number.isInteger(oldIndex) && oldIndex >= 5) {
      sim.routeTestMonk.waypointIndex = oldIndex + 15;
    }
  }
}

function within(n: number, max: number): boolean {
  return Number.isFinite(n) && n >= 0 && n <= max;
}

function inside(floor: FloorId, p: GridPoint): boolean {
  const bounds = map.floors.find(f => f.id === floor);
  return !!bounds && within(p.gx, bounds.width) && within(p.gy, bounds.height) &&
    p.gx < bounds.width && p.gy < bounds.height;
}

function validMonkState(m: MonkSnapshot, waypointCount: number): boolean {
  if (!inside(m.floor, m) ||
      !Number.isInteger(m.waypointIndex) || !within(m.waypointIndex, waypointCount - 1) ||
      !Number.isInteger(m.facingOctant) || !within(m.facingOctant, 7) ||
      !Number.isInteger(m.walkFrame) || !within(m.walkFrame, 3) ||
      ![-1, 0, 1].includes(m.idleGlanceOffset) || !Number.isFinite(m.facingAngle) ||
      !['RUTINA', 'SOSPECHA', 'ALERTA', 'ESCOLTA'].includes(m.state) ||
      ![m.headingToBed, m.isSleeping, m.carriesActiveLantern].every(v => typeof v === 'boolean') ||
      !within(m.searchPhase, Math.PI * 2) || !within(m.alertMeter, 1) || typeof m.speech !== 'string' ||
      ![m.lastSeenPos, m.investigatingPos, m.peerLookTarget].every(p =>
        p === null || (p && map.floors.some(f => inside(f.id, p)))) ||
      ![m.waitTimer, m.blockedRetryTimer, m.investigateTimer, m.peerPauseTimer,
        m.speechTimer, m.idleGlanceTimer, m.walkAnimTimer].every(v => within(v, 3600)) ||
      ![m.alertHoldTimer, m.murmurCooldown, m.playerGreetCooldown, m.peerGreetCooldown]
        .every(v => Number.isFinite(v) && v >= -1 && v <= 60)) return false;
  return Array.isArray(m.path) && m.path.length <= 2500 && m.path.every((p, i) => {
    const [x, y] = i ? m.path[i - 1] : [m.gx, m.gy];
    return Array.isArray(p) && p.length === 2 && inside(m.floor, { gx: p[0], gy: p[1] }) &&
      Math.abs(p[0] - x) <= 2 && Math.abs(p[1] - y) <= 2;
  });
}

function validMonk(m: MonkSnapshot, slotId: string): boolean {
  const routine = monks.find(def => def.id === m.id)?.schedule[slotId];
  return !!routine && validMonkState(m, routine.waypoints.length);
}

function validRouteTestMonk(m: MonkSnapshot): boolean {
  return m.id === pilot.monkId && validMonkState(m, pilot.waypoints.length);
}

// Validar la instantánea entera antes de sustituir la partida en curso.
function validSimulation({ simulation: s, world, player }: GameSaveData): boolean {
  const slot = lighting.slots[world.slotIndex];
  if (!s || !slot || !within(s.torchIntensity, 2) || !inside(player.floor, player) || !within(player.dir, 7) ||
      !map.floors.some(f => f.zones.some(z => z.id === s.zoneId)) ||
      !within(player.rest, 100) || !within(world.globalSuspicion, stealth.detection.globalSuspicionMax) ||
      !within(world.slotElapsed, slot.durationHours * lighting.secondsPerGameHour) ||
      !['slow', 'fast'].includes(s.clockPace) || typeof s.stairAutoRearmNeeded !== 'boolean' ||
      !within(s.peerGreetCheckTimer, 0.45) || !within(s.escortCooldown, stealth.detection.escortCooldownSeconds) ||
      !Array.isArray(s.monks) || s.monks.length !== monks.length ||
      new Set(s.monks.map(m => m.id)).size !== monks.length ||
      !s.monks.every(m => validMonk(m, slot.id)) ||
      (s.routeTestMonk !== undefined && s.routeTestMonk !== null && !validRouteTestMonk(s.routeTestMonk)) ||
      !Array.isArray(s.doors) || s.doors.length !== doorIds.size ||
      new Set(s.doors.map(d => d.id)).size !== doorIds.size ||
      !s.doors.every(d => doorIds.has(d.id) && typeof d.open === 'boolean' &&
        (d.open ? d.timer === null || within(d.timer, Math.max(gameplay.doors.holdSeconds,
          gameplay.doors.secretHoldSeconds)) : d.timer === 0)) ||
      !validMechanism(s.mechanism)) return false;
  const guards = [...s.monks, ...(s.routeTestMonk ? [s.routeTestMonk] : [])]
    .filter(m => m.state === 'ESCOLTA');
  const e = s.escort;
  if (e === null) return guards.length === 0;
  return guards.length === 1 && guards[0].id === e.id && guards[0].floor === player.floor &&
    e.phase === (player.floor === map.spawn.floor ? 'to_cell' : 'to_stairs') &&
    within(e.elapsed, 75) && Array.isArray(e.path) && e.path.length <= 2500 &&
    e.path.every((p, i) => {
      const prev = i ? e.path[i - 1] : player;
      return inside(player.floor, p) && Math.abs(p.gx - prev.gx) <= 2 && Math.abs(p.gy - prev.gy) <= 2;
    });
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function hasStoredSave(key: SaveSlotKey): boolean {
  try {
    return localStorage.getItem(STORAGE_PREFIX + key) !== null;
  } catch {
    return false;
  }
}

export function deleteSaveSlot(key: SaveSlotKey): boolean {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
    return true;
  } catch {
    return false;
  }
}

export function getLatestSave(): { key: SaveSlotKey; data: GameSaveData } | null {
  let best: { key: SaveSlotKey; data: GameSaveData } | null = null;
  for (const s of ALL_SAVE_SLOTS) {
    const d = readSaveSlot(s.key);
    if (d && (!best || d.savedAt > best.data.savedAt)) {
      best = { key: s.key, data: d };
    }
  }
  return best;
}

export function formatSaveTimestamp(ts: number): string {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} · ${hh}:${min}`;
}
