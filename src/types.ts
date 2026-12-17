export type KeyboardMoveMode = 'corridors' | 'screen';
export type FloorId = number;

export interface GameplayConfig {
  fatigue: {
    tiredBelow: number; exhaustedBelow: number; tiredSpeed: number; exhaustedSpeed: number;
    dayCost: number; nightCost: number; napGain: number;
  };
  doors: { masterGroups: string[]; holdSeconds: number; secretHoldSeconds: number };
  tileWidth: number;
  tileHeight: number;
  player: {
    speed: number;
    collisionRadius: number;
    cornerNudgeStrength: number;
    stepSoundIntervalMs: number;
    keyboardMode: KeyboardMoveMode;
  };
  lantern: {
    defaultOn: boolean;
    radius: number;
    color: string;
    glowStrength: number;
  };
  occlusion: {
    fadedAlpha: number;
    fadeSpeed: number;
    screenMarginX: number;
    screenMarginTop: number;
    screenMarginBottom: number;
  };
  camera: {
    viewHeights: [number, number, number];
    maxViewWidth: number;
    libraryRadius: number;
  };
}

export interface LiturgicalSlot {
  id: string;
  name: string;
  clockLabel: string;
  startHour: number;
  durationHours: number;
  description: string;
  ambientColor: string;
  ambientAlpha: number;
  tintColor: string;
  tintAlpha: number;
  torchIntensity: number;
  torchVisible: boolean;
}

export interface LightingConfig {
  secondsPerGameHour: number;
  transitionSpeed: number;
  slots: LiturgicalSlot[];
}

export interface LightSourceData {
  id: string;
  kind: 'candle' | 'torch';
  gx: number;
  gy: number;
  radius: number;
  color: string;
}

export interface ZoneData {
  id: string;
  label: string;
  minGx: number;
  maxGx: number;
  minGy: number;
  maxGy: number;
  labelGx: number;
  labelGy: number;
}

export interface TeleportPoint {
  floor: FloorId;
  gx: number;
  gy: number;
  label: string;
}

export interface StairLink {
  id: string;
  label: string;
  fromFloor: FloorId;
  fromGx: number;
  fromGy: number;
  toFloor: FloorId;
  toGx: number;
  toGy: number;
  /** Una escalera cambia de cota; un doorway cruza un umbral entre edificios. */
  kind?: 'stairs' | 'doorway';
  direction?: 'up' | 'down' | 'level';
}

export interface FloorMapData {
  buildingId?: string;
  buildingName?: string;
  elevation?: number;
  shortName?: string;
  /** Posición de la celda local (0,0) dentro de la retícula C3 de la planta baja. */
  originGx?: number;
  originGy?: number;
  /** El acabado provisional de la Torre usa sillería; no autoriza el arte de A.6.5. */
  style?: 'abbey' | 'tower';
  debugEntry?: string;
  accessLike?: Record<string, string>;
  id: FloorId;
  name: string;
  width: number;
  height: number;
  floorRows: string[];
  structureRows: string[];
  lights: LightSourceData[];
  zones: ZoneData[];
  doors: DoorTransition[];
  /** Atriles y otros objetos que responden con un texto breve sin ser pistas. */
  readables?: ReadableProp[];
  /** Pavimento y hitos de orientación del Archivo (A.6.4). Solo son arte y pruebas. */
  wayfinding?: ArchiveWayfindingData;
}

export interface ReadableProp {
  id: string;
  label: string;
  title: string;
  detail: string;
  gx: number;
  gy: number;
}

export interface ArchiveWayfindingData {
  zoneId: string;
  /** Calle de consulta principal, de la losa de entrada a la aproximación al atril del sur. */
  route: [number, number][];
  sunStations: {
    name: 'umbral' | 'mediodia' | 'vesperas' | 'sur';
    gx: number;
    gy: number;
    rays: number;
  }[];
  branches: {
    id: string;
    cells: [number, number][];
    lecternId: string;
  }[];
}

export interface DoorTransition {
  id: string;
  gx: number;
  gy: number;
  zoneA: string;
  zoneB: string;
  automatic?: boolean;
  lockGroupId?: string;
  masterGroup?: string;
  returnLatch?: string;
  requiredKeyId?: string;
  allowedMonkIds?: string[];
  startsLocked?: boolean;
  nightOnlyLock?: boolean;
  doorStyle?: 'wood' | 'iron' | 'gate';
  label?: string;
  deductionAccess?: DeductionAccessData;
  /** Geometría del anexo oriental: se conserva para partidas antiguas, pero no se abre. */
  legacySealed?: boolean;
}

export interface DeductionAccessData {
  requiredAnyClueIds: string[];
  lockedLabel: string;
  lockedMessage: string;
  unlockedMessage: string;
}

export interface AbbeyMapData {
  buildings?: { id: string; name: string }[];
  sleepKeys?: Record<string, string[]>;
  name: string;
  spawn: { floor: FloorId; gx: number; gy: number };
  stairs: StairLink[];
  /**
   * Enlaces del acceso secreto. Nunca forman parte de `stairs`: nextStair, el
   * reparto y las rutas públicas no los ven. Solo el jugador los recorre cuando
   * el mecanismo del estante sur está armado y la boca abierta.
   */
  gatedLinks?: (StairLink & { state: 'gated'; requires: string })[];
  /** A.6.7 · Piezas del mecanismo del estante sur y de la cancela de la Cámara. */
  mechanism?: MechanismConfig;
  teleports: Record<string, TeleportPoint>;
  legend: Record<string, string>;
  floors: FloorMapData[];
}

export interface MechanismConfig {
  id: string;
  /** Identificador explícito del estado persistente de ensayo. */
  stateId: string;
  shelf: { floor: FloorId; gx: number; gy: number; anchorGx: number; anchorGy: number };
  gate: { floor: FloorId; gx: number; gy: number };
  latch: { floor: FloorId; gx: number; gy: number };
}

export type ZoneAccessState = 'open' | 'restricted';
export type MonkActivity = 'rezar' | 'copiar' | 'patrullar' | 'vigilar' | 'dormir' | 'comer';
export type MonkVisualKey =
  | 'librarian'
  | 'scribe'
  | 'warden'
  | 'apothecary'
  | 'illuminator'
  | 'prior'
  | 'gardener'
  | 'farmer'
  | 'cook'
  | 'stablehand'
  | 'acolyte'
  | 'organist'
  | 'novice'
  | 'novice_alt';
export type MonkAIState = 'RUTINA' | 'SOSPECHA' | 'ALERTA' | 'ESCOLTA';

export interface MonkWaypoint {
  fixedFacing?: boolean;
  floor?: FloorId;
  gx: number;
  gy: number;
  waitSeconds: number;
  facing?: number;
}

export interface MonkSlotRoutine {
  delay?: number;
  room: string;
  activity: MonkActivity;
  waypoints: MonkWaypoint[];
}

export interface MonkSleepWindow {
  floor?: FloorId;
  startHour: number;
  endHour: number;
  room: string;
  gx: number;
  gy: number;
  facing: number;
}

export interface MonkDefinition {
  id: string;
  name: string;
  role: string;
  visualKey: MonkVisualKey;
  speed: number;
  carriesLanternAtNight: boolean;
  sleepWindow?: MonkSleepWindow;
  schedule: Record<string, MonkSlotRoutine>;
}

export interface SchedulesConfig {
  c3?: Record<string, Record<string, {
    posts?: number[][];
    delay?: number;
    room?: string;
    activity?: MonkActivity;
    pinFacing?: boolean;
  }>>;
  /** Sustituye únicamente el lecho C3 de un monje; conserva su ventana horaria original. */
  c3Sleep?: Record<string, Partial<MonkSleepWindow>>;
  zoneAccessBySlot: Record<string, Record<string, ZoneAccessState>>;
  monks: MonkDefinition[];
}

export interface StealthConfig {
  vision: {
    dayRangeTiles: number;
    nightLitRangeTiles: number;
    nightShadowRangeTiles: number;
    lanternBonusTiles: number;
    fovDegrees: number;
    peripheralRadiusTiles: number;
    sleepLanternWakeRadiusTiles?: number;
  };
  detection: {
    reactionMarginSeconds: number;
    suspicionDecayPerSecond: number;
    investigateDurationSeconds: number;
    escortPenaltySuspicion: number;
    prayerRecovery: number;
    sleepRecovery: number;
    escortCooldownSeconds: number;
    globalSuspicionMax: number;
  };
  lightingThreshold: {
    playerLitDistanceFactor: number;
  };
  npcLantern: {
    radius: number;
    color: string;
    glowStrength: number;
  };
}

export interface GridPoint {
  gx: number;
  gy: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export type SoundEventName =
  | 'paso_piedra'
  | 'campana_hora'
  | 'interaccion'
  | 'puerta_madera'
  | 'pagina_pergamino'
  | 'sospecha_alerta'
  | 'deduccion_ok'
  | 'voz_murmullo';

export type ClueKind = 'pista' | 'testimonio' | 'deduccion';

export interface InspectableClueData {
  id: string;
  title: string;
  shortLabel: string;
  room: string;
  floor?: FloorId;
  surface?: 'door';
  gx: number;
  gy: number;
  kind: 'pista';
  summary: string;
  detail: string;
}

export interface TestimonyData {
  id: string;
  title: string;
  kind: 'testimonio';
  summary: string;
}

export interface NarrativeRequirements {
  requiresClues?: string[];
  requiresAnyResolution?: string[];
}

export interface DeductionData extends NarrativeRequirements {
  id: string;
  title: string;
  summary: string;
  isFinalProof?: boolean;
  revisedBy?: string;
  revision?: string;
  requirementsHint?: string;
  pairs: [string, string][];
}

export interface CluesConfig {
  inspectables: InspectableClueData[];
  testimonies: TestimonyData[];
  deductions: DeductionData[];
}

export interface DialogueOptionData extends NarrativeRequirements {
  id: string;
  label: string;
  response: string;
  requiresClue?: string;
  grantsClue?: string;
  resolvesCase?: boolean;
  notice?: string;
  untilClue?: string;
  untilIntrusion?: boolean;
  untilDelivery?: boolean;
  allowedSlots?: string[];
  maxSuspicion?: number;
}

export interface MonkDialogueData {
  speaker: string;
  nightRestrictedWarning: string;
  greetings: {
    default: string;
    highSuspicion: string;
    night: string;
    solved: string;
    afterIntrusion?: string;
    informedBy?: string;
    informed?: string;
  };
  options: DialogueOptionData[];
}

export interface DialoguesConfig {
  monks: Record<string, MonkDialogueData>;
}

export interface NotebookEntry {
  id: string;
  title: string;
  summary: string;
  detail?: string;
  kind: ClueKind;
  isFinalProof?: boolean;
}
