import { cameraZoom, readZoomLevel, zoomPreferenceKey } from './cameraZoom';
import { C3Art } from './C3Art';
import { LibraryShade } from './LibraryShade';
import { ForegroundCutaway } from './ForegroundCutaway';
import Phaser from 'phaser';
import {
  ALL_SAVE_SLOTS,
  readSaveSlot,
  writeSaveSlot,
  type GameSaveData,
  type SaveSlotKey
} from './SaveManager';
import { map, useC3, bed, locateContent, zoneAt } from './abbeyMap';
import { studySurface } from './ScriptoriumArt';
import lightingRaw from '../../data/lighting.json';
import gameplayRaw from '../../data/gameplay.json';
import schedulesRaw from '../../data/horarios.json';
import stealthRaw from '../../data/sigilo.json';
import cluesRaw from '../../data/pistas.json';
import dialoguesRaw from '../../data/dialogos.json';
import objectivesRaw from '../../data/objetivos.json';
import pilotRouteRaw from '../../data/rutas_a62.json';
import type {
  AbbeyMapData,
  CluesConfig,
  DeductionAccessData,
  DialoguesConfig,
  DialogueOptionData,
  FloorId,
  FloorMapData,
  GameplayConfig,
  GridPoint,
  InspectableClueData,
  KeyboardMoveMode,
  LightingConfig,
  LiturgicalSlot,
  MonkDefinition,
  MonkWaypoint,
  ReadableProp,
  SchedulesConfig,
  StairLink,
  StealthConfig,
  ZoneAccessState
} from '../types';
import { gridToIso, isoDepth, isoToGrid } from './iso';
import { generatePrototypeTextures, pilotSurface } from './PixelArtFactory';
import { findGridPath, nextStair } from './pathfinding';
import { firstBlockingFraction, hasInteractionReach } from './interactionReach';
import { AudioManager } from './AudioManager';
import { MonkAgent, type MonkWorldContext } from './MonkAgent';
import { MysteryManager, type CombineResult } from './MysteryManager';
import { getJournalHistory, getJournalObjective, type JournalConfig } from './InvestigationJournal';
import {
  abrirCancelaDesdeDescanso,
  accionarEstante,
  armMechanism,
  canAccionarEstante,
  cerrarCancela,
  closedMechanism,
  correrPestilloInterior,
  debeCerrarseCancela,
  enlacesSecretosActivos,
  normalizeMechanism,
  sealMechanism,
  soltarPestilloEnEscalera,
  type MechanismState,
} from './Mechanism';

const content = locateContent(schedulesRaw as SchedulesConfig, cluesRaw as CluesConfig);
const journalConfig: JournalConfig = objectivesRaw as JournalConfig;
const pilotRoute = pilotRouteRaw as {
  id: string;
  monkId: string;
  name: string;
  role: string;
  notice: string;
  technical: boolean;
  visualKey: MonkDefinition['visualKey'];
  speed: number;
  carriesLanternAtNight: boolean;
  waypoints: MonkWaypoint[];
};

interface OccludableProp {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  screenX: number;
  screenY: number;
  occludeHeight: number;
  occludeHalfWidth: number;
  currentAlpha: number;
  minAlpha?: number;
}

interface TorchVisual {
  id: string;
  floor: FloorId;
  kind: 'candle' | 'torch';
  texPrefix: 'torch' | 'candle' | 'floor_candelabra';
  gx: number;
  gy: number;
  worldX: number;
  worldY: number;
  radius: number;
  color: number;
  flame: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  wallX: number;
  flickerSeed: number;
  cachedLightPoly?: { x: number; y: number }[];
}

interface ClueMarkerVisual {
  data: InspectableClueData;
  floor: FloorId;
  sprite: Phaser.GameObjects.Image;
  baseY: number;
}

interface FloorRuntimeState {
  art?: C3Art;
  data: FloorMapData;
  automaticDoors: Set<number>;
  solidGrid: boolean[][];
  walkableGrid: boolean[][];
  sightBlockingGrid: boolean[][];
  displayObjects: Phaser.GameObjects.Image[];
  occludables: OccludableProp[];
  foreground: Phaser.GameObjects.Image[];
  gate?: Phaser.GameObjects.Image;
  zoneLabels: Phaser.GameObjects.Text[];
  torches: TorchVisual[];
}

export interface NearbyInteraction {
  kind: 'clue' | 'monk' | 'door_lock' | 'stairs' | 'bed' | 'readable'
    | 'mechanism_shelf' | 'mechanism_gate' | 'mechanism_latch';
  id: string;
  label: string;
}

interface DoorLockGroup {
  masterGroup: string;
  id: string;
  floor: FloorId;
  label: string;
  insideZone: string;
  returnLatch?: string;
  requiredKeyId: string;
  allowedMonkIds: string[];
  tiles: Array<{ gx: number; gy: number }>;
  sprites: Phaser.GameObjects.Image[];
  openSprites?: Phaser.GameObjects.Image[];
  isOpen: boolean;
  automatic?: boolean;
  autoCloseTimer: number | null;
  opaque: boolean;
  nightOnlyLock?: boolean;
  deductionAccess?: DeductionAccessData;
  legacySealed?: boolean;
}

export interface ActiveDialogueView {
  monkId: string;
  speaker: string;
  greeting: string;
  nightRiskTriggered: boolean;
  suspicionBlockedCount: number;
  options: DialogueOptionData[];
}

export interface HudSnapshot {
  slotIndex: number;
  slot: LiturgicalSlot;
  formattedTime: string;
  progress: number;
  autoAdvance: boolean;
  currentFloor: FloorId;
  currentFloorName: string;
  zoneId: string;
  zoneLabel: string;
  zoneAccess: ZoneAccessState;
  playerInLight: boolean;
  lanternOn: boolean;
  globalSuspicion: number;
  playerRest: number;
  alertMessage: string;
  saveStatus: { ok: boolean; message: string } | null;
  nearbyInteraction: NearbyInteraction | null;
  nearbyChoiceCount: number;
  nearbyChoiceIndex: number;
  notebookCount: number;
  caseSolved: boolean;
  objectiveHint: string;
  libraryDebugUnlocked: boolean;
  escortInProgress: boolean;
  mechanismArmed?: boolean;
  mechanismShelfOpen?: boolean;
  mechanismGateOpen?: boolean;
}

export class AbbeyScene extends Phaser.Scene {
  private readonly mapData: AbbeyMapData = map;
  private readonly lightingData: LightingConfig = lightingRaw as LightingConfig;
  private readonly gameplay: GameplayConfig = gameplayRaw as GameplayConfig;
  private readonly schedules: SchedulesConfig = content.schedules;
  private readonly stealth: StealthConfig = stealthRaw as StealthConfig;
  public readonly mystery = new MysteryManager(
    content.clues,
    dialoguesRaw as DialoguesConfig
  );

  public readonly audio = new AudioManager();

  private floorStates = new Map<FloorId, FloorRuntimeState>();
  private currentFloor: FloorId = 1;
  private monks: MonkAgent[] = [];
  private pilotMonk: MonkAgent | null = null;
  private clueMarkers: ClueMarkerVisual[] = [];
  private libraryDebugUnlocked = false;
  private wasLibraryUnlocked = false;

  private nearbyInteraction: NearbyInteraction | null = null;
  private nearbyChoices: NearbyInteraction[] = [];
  private nearbyChoiceSignature = '';
  private nearbyChoiceIndex = 0;
  private doorLockGroups: DoorLockGroup[] = [];
  private playerKeys = new Set<string>();
  private readonly keyLabels: Record<string, string> = {
    llave_sala_secreta: 'Llave antigua del anexo (sin uso)',
    llave_biblioteca: 'Llave de la Biblioteca',
    llave_botica: 'Llave de la Botica',
    llave_scriptorium: 'Llave del Scriptorium',
    llave_hospederia: 'Llave de la Hospedería',
    llave_celda_cardenal: 'Llave de la Celda del Cardenal',
    llave_celda_inquisidor: 'Llave de la Celda del Inquisidor',
    llave_calabozo: 'Llave del Calabozo',
    llave_cementerio: 'Llave de la Verja del Cementerio',
    llave_maestra: 'Llave Maestra de la Abadía'
  };
  private readonly monkSleepKeys: Record<string, string[]> = map.sleepKeys ?? {
    bibliotecario: ['llave_biblioteca', 'llave_sala_secreta'],
    boticario: ['llave_botica'],
    copista: ['llave_scriptorium'],
    prior: ['llave_maestra']
  };
  private modalOpen = false;
  private zoomLevel = readZoomLevel();
  private libraryShade!: LibraryShade;

  public get cameraLevel(): number {
    return this.zoomLevel;
  }

  public changeZoom(step: number): void {
    if (this.modalOpen || !this.playerSprite) return;
    const level = Phaser.Math.Clamp(this.zoomLevel + step, 0, 2);
    if (level === this.zoomLevel) return;
    this.zoomLevel = level;
    this.handleResize(this.scale.gameSize);
    try {
      localStorage.setItem(zoomPreferenceKey, String(level));
    } catch {
      // La cámara sigue disponible aunque el navegador bloquee el almacenamiento.
    }
  }
  private activeDialogue: ActiveDialogueView | null = null;
  public lastLoadMigration: {
    legacyAnnex: boolean;
    relocatedMonks: string[];
    relocatedPlayer: { from: GridPoint; to: GridPoint } | null;
  } | null = null;
  private pendingNightEscortMonkId: string | null = null;
  private onInspectClue?: (clue: InspectableClueData, isNew: boolean) => void;
  private onOpenDialogue?: (view: ActiveDialogueView) => void;

  private playerSprite!: Phaser.GameObjects.Image;
  private lanternSprite!: Phaser.GameObjects.Image;
  private lanternGlow!: Phaser.GameObjects.Image;
  private lanternOn = false;
  private lanternBlend = 0;
  private readonly playerBed = bed;
  private playerRest = 100;
  private playerGx = 2.5;
  private playerGy = 2.5;
  private playerDir = 2; // 0=E, 1=SE, 2=S, 3=SW, 4=W, 5=NW, 6=N, 7=NE
  private walkAnimTimer = 0;
  private walkFrame = 0;
  private stepSoundTimer = 0;
  private stairTransitionActive = false;
  private pendingSaves = new Map<SaveSlotKey, () => void>();
  private stairAutoRearmNeeded = false;
  private stairStepTimer?: Phaser.Time.TimerEvent;

  private activePath: GridPoint[] = [];
  private targetMarker!: Phaser.GameObjects.Graphics;
  private targetMarkerAlpha = 0;
  private targetMarkerPos: GridPoint | null = null;

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
  };

  // Reloj litúrgico e iluminación
  private slotIndex = 0;
  private slotElapsed = 0;
  private autoAdvance = true;
  private currentAmbient = { r: 30, g: 50, b: 86, a: 0.34 };
  private currentTint = { r: 184, g: 208, b: 238, a: 0.14 };
  private currentTorchIntensity = 0.45;
  private flameAnimTimer = 0;
  private flameFrame = 0;

  private lightMaskCanvas!: Phaser.Textures.CanvasTexture;
  private lightMaskImage!: Phaser.GameObjects.Image;
  private lightMaskW = 0;
  private lightMaskH = 0;
  private lightMaskScale = 2;
  // Sólo se reutiliza el fondo uniforme, nunca una máscara con luces recortadas.
  private uniformMask?: string;
  private lightTempCanvas?: HTMLCanvasElement;
  private tintOverlay!: Phaser.GameObjects.Rectangle;
  private stainedGlassRays!: Phaser.GameObjects.Graphics;
  private churchWindowSpecs: { gx: number; gy: number; color: number }[] = [];
  private churchWindowSprites: Phaser.GameObjects.Image[] = [];
  private ambientParticlesGraphics!: Phaser.GameObjects.Graphics;
  private ambientMotes: {
    floor: FloorId;
    baseX: number;
    baseY: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    phase: number;
    size: number;
  }[] = [];

  // Sigilo, sospecha y escolta
  private visionGraphics!: Phaser.GameObjects.Graphics;
  private globalSuspicion = 0;
  private playerInLight = true;
  private escortMonk: MonkAgent | null = null;
  private escortPlayerPath: GridPoint[] = [];
  private escortPhase: 'to_stairs' | 'to_cell' = 'to_cell';
  private escortCooldown = 0;
  private escortElapsed = 0;
  private alertMessage = '';
  private alertMessageTimer = 0;
  private saveStatus: HudSnapshot['saveStatus'] = null;
  private saveStatusTimer = 0;

  // Depuración y variantes de prueba
  private showCollisions = false;
  private showVisionDebug = false;
  private showLabels = true;
  private keyboardMode: KeyboardMoveMode = 'corridors';
  private autoApproachClick = false;
  private pendingClickInteraction: { kind: 'clue' | 'monk' | 'stairs' | 'bed' | 'readable'; id: string } | null = null;
  private debugGraphics!: Phaser.GameObjects.Graphics;

  private currentZoneId = 'celda';
  private currentZoneLabel = 'Celda del novicio';
  private onHudUpdate?: (snapshot: HudSnapshot) => void;
  // A.6.7 · Estado persistente del mecanismo del estante sur (sólo ensayo).
  private mechanism: MechanismState = closedMechanism();

  constructor() {
    super('AbbeyScene');
  }

  public setHudListener(cb: (snapshot: HudSnapshot) => void): void {
    this.onHudUpdate = cb;
    this.emitHudSnapshot();
  }

  public setInteractionListeners(
    onInspectClue: (clue: InspectableClueData, isNew: boolean) => void,
    onOpenDialogue: (view: ActiveDialogueView) => void
  ): void {
    this.onInspectClue = onInspectClue;
    this.onOpenDialogue = onOpenDialogue;
  }

  public setModalOpen(open: boolean): void {
    if (open && this.escortMonk) return;
    this.modalOpen = open;
    if (open) {
      this.activePath = [];
      this.targetMarkerPos = null;
      this.pendingClickInteraction = null;
    }
  }

  public getLightingSlots(): LiturgicalSlot[] {
    return this.lightingData.slots;
  }

  private getFloorState(floor: FloorId): FloorRuntimeState {
    const state = this.floorStates.get(floor);
    if (!state) {
      throw new Error(`Planta ${floor} no encontrada en abbey_map.json`);
    }
    return state;
  }

  private communityMonks(): MonkAgent[] {
    return this.pilotMonk ? [...this.monks, this.pilotMonk] : this.monks;
  }

  private findMonk(monkId: string): MonkAgent | undefined {
    return this.communityMonks().find((monk) => monk.def.id === monkId);
  }

  private findZoneFloor(zoneId: string): FloorId | undefined {
    return this.mapData.floors.find((floor) => floor.zones.some((zone) => zone.id === zoneId))?.id;
  }

  public preload(): void {
    if (useC3) {
      this.load.image('c3-refectory', new URL('../../assets/refectorio-c3.png', import.meta.url).href);
      this.load.image('c3-furniture', new URL('../../assets/muebles-c3.png', import.meta.url).href);
      this.load.image('c3-arcade', new URL('../../assets/arqueria-c3.png', import.meta.url).href);
      this.load.image('c3-garden', new URL('../../assets/jardin-c3.png', import.meta.url).href);
      this.load.image('c3-access', new URL('../../assets/acceso-c3.png', import.meta.url).href);
      this.load.image('c3-earth', new URL('../../assets/cementerio-tierra.png', import.meta.url).href);
      this.load.image('c3-plateau', new URL('../../assets/meseta-c3.png', import.meta.url).href);
      this.load.image('c3-paths', new URL('../../assets/caminos-c3.png', import.meta.url).href);
      this.load.spritesheet('c3-trees', new URL('../../assets/arboles-c3.png', import.meta.url).href,
        { frameWidth: 144, frameHeight: 128 });
      this.load.image('c3-stone', new URL('../../assets/cementerio-piedra.png', import.meta.url).href);
      this.load.image('c3-beds', new URL('../../assets/bancales-c3.png', import.meta.url).href);
      this.load.image('c3-cloister', new URL('../../assets/pavimento-c3.png', import.meta.url).href);
    }
  }

  public create(): void {
    generatePrototypeTextures(this);
    this.keyboardMode = this.gameplay.player.keyboardMode ?? 'corridors';
    this.currentFloor = this.mapData.spawn.floor;

    this.cameras.main.setBackgroundColor('#0e1016');
    this.applyZoom(this.scale.width, this.scale.height);
    this.cameras.main.roundPixels = true;

    this.buildGridsAndMap();
    this.applyMechanismState(false);
    this.syncLibraryDoorState(false);
    this.buildLights();
    this.buildClueMarkers();
    this.buildPlayer();
    this.buildMonks();
    this.buildLightingOverlay();
    const library = this.getFloorState(this.findZoneFloor('biblioteca') ?? 0).data.zones
      .find(zone => zone.id === 'biblioteca')!;
    this.libraryShade = new LibraryShade(this, library.minGx, this.gameplay.camera.libraryRadius);
    this.buildDebugTools();
    this.setupInput();
    this.applyLightingImmediate(0);
    this.updateDoorLocks(0);
    this.applyFloorVisibility();
    this.updateZoneDetection(false);

    const startPos = gridToIso(this.playerGx, this.playerGy);
    this.cameras.main.centerOn(startPos.x, startPos.y - 12);

    this.scale.on('resize', this.handleResize, this);
    this.emitHudSnapshot();
  }

  private buildGridsAndMap(): void {
    this.floorStates.clear();

    for (const floorData of this.mapData.floors) {
      const art = useC3 ? new C3Art(this, floorData) : undefined;
      const { width, height, floorRows, structureRows } = floorData;
      const solidGrid = Array.from({ length: height }, () => Array<boolean>(width).fill(true));
      const walkableGrid = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
      const sightBlockingGrid = Array.from({ length: height }, () =>
        Array<boolean>(width).fill(false)
      );
      const displayObjects: Phaser.GameObjects.Image[] = [];
      const occludables: OccludableProp[] = [];
      const zoneLabels: Phaser.GameObjects.Text[] = [];
      const sealedDoorSprites = new Map<string, Phaser.GameObjects.Image>();

      const doorSet = new Set<string>();
      for (const d of floorData.doors ?? []) {
        if (d.doorStyle !== 'gate') {
          doorSet.add(`${d.gx},${d.gy}`);
        }
      }
      const visualWallSet = new Set<string>();
      const addVisualWall = (gx: number, gy: number) => visualWallSet.add(`${gx},${gy}`);
      if (!useC3 && floorData.id === 0) {
        for (const [vx, vy] of [
          [3, 17],
          [13, 17],
          [29, 8],
          [39, 15],
          [40, 15],
          [10, 21]
        ]) {
          if ((floorRows[vy]?.[vx] ?? '.') === 'W' && (structureRows[vy]?.[vx] ?? '.') === '.') {
            addVisualWall(vx, vy);
          }
        }
      } else if (!useC3 && floorData.id === 1) {
        for (const [vx, vy] of [
          [33, 10],
          [29, 15]
        ]) {
          if ((floorRows[vy]?.[vx] ?? '.') === 'W' && (structureRows[vy]?.[vx] ?? '.') === '.') {
            addVisualWall(vx, vy);
          }
        }
      }

      const isWallChar = (c: string) => c === 'W' || c === 'Z' || c === 'o';
      const isBaseSolidWall = (tx: number, ty: number): boolean => {
        if (tx < 0 || ty < 0 || tx >= width || ty >= height) return false;
        const sc = structureRows[ty]?.[tx] ?? '.';
        return sc === 'W' || sc === 'o' || visualWallSet.has(`${tx},${ty}`);
      };

      // Detección general de portales y vanos entre muros (1..5 losas) cerrados por arriba
      const portalMap = new Map<string, { axis: 'x' | 'y'; mode: 'single' | 'start' | 'end' | 'bridge' }>();
      // 1) Vanos horizontales
      for (let gy = 1; gy < height - 1; gy++) {
        let x = 1;
        while (x < width - 1) {
          if (isBaseSolidWall(x - 1, gy) && !isBaseSolidWall(x, gy)) {
            const start = x;
            while (x < width - 1 && !isBaseSolidWall(x, gy) && x - start <= 6) {
              x++;
            }
            const end = x - 1;
            const len = end - start + 1;
            if (len >= 1 && len <= 2 && x < width && isBaseSolidWall(x, gy)) {
              let hasDoor = false;
              for (let k = start; k <= end; k++) {
                if (doorSet.has(`${k},${gy}`)) hasDoor = true;
              }
              const isSecretRoomEntry = !useC3 && floorData.id === 0 && gy === 19 && start === 72 && end === 73;
              if (hasDoor || isSecretRoomEntry) {
                for (let k = start; k <= end; k++) {
                  const mode =
                    len === 1 ? 'single' : k === start ? 'start' : k === end ? 'end' : 'bridge';
                  portalMap.set(`${k},${gy}`, { axis: 'x', mode });
                }
              }
            }
          } else {
            x++;
          }
        }
      }
      // 2) Vanos verticales
      for (let gx = 1; gx < width - 1; gx++) {
        let y = 1;
        while (y < height - 1) {
          if (isBaseSolidWall(gx, y - 1) && !isBaseSolidWall(gx, y)) {
            const start = y;
            while (y < height - 1 && !isBaseSolidWall(gx, y) && y - start <= 6) {
              y++;
            }
            const end = y - 1;
            const len = end - start + 1;
            if (len >= 1 && len <= 2 && y < height && isBaseSolidWall(gx, y)) {
              let hasDoor = false;
              for (let k = start; k <= end; k++) {
                if (doorSet.has(`${gx},${k}`)) hasDoor = true;
              }
              const isCloisterStairsPassage =
                !useC3 && floorData.id === 0 && gx === 38 && start === 3 && end === 4;
              if (hasDoor || isCloisterStairsPassage) {
                for (let k = start; k <= end; k++) {
                  if (!portalMap.has(`${gx},${k}`)) {
                    const mode =
                      len === 1 ? 'single' : k === start ? 'start' : k === end ? 'end' : 'bridge';
                    portalMap.set(`${gx},${k}`, { axis: 'y', mode });
                  }
                }
              }
            }
          } else {
            y++;
          }
        }
      }

      const isWallConnected = (tx: number, ty: number): boolean => {
        if (tx < 0 || ty < 0 || tx >= width || ty >= height) return false;
        const sc = structureRows[ty]?.[tx] ?? '.';
        return (
          isWallChar(sc) ||
          sc === 'A' ||
          sc === 'K' ||
          doorSet.has(`${tx},${ty}`) ||
          visualWallSet.has(`${tx},${ty}`) ||
          portalMap.has(`${tx},${ty}`)
        );
      };
      const getWallMask = (gx: number, gy: number): number => {
        let mask = 0;
        if (isWallConnected(gx, gy - 1)) mask |= 1;
        if (isWallConnected(gx + 1, gy)) mask |= 2;
        if (isWallConnected(gx, gy + 1)) mask |= 4;
        if (isWallConnected(gx - 1, gy)) mask |= 8;
        return mask;
      };
      const inferVisualFloorKey = (gx: number, gy: number, fc: string): string | null => {
        const direct = this.charToFloorTexture(fc, gx, gy);
        if (direct || useC3) return direct;
        const v = this.tileVariantHash(gx, gy, 4);
        if (floorData.id === 0 && fc === '.') {
          // Tapar el hueco negro en el camino entre el Claustro y el Jardín (sin tocar colisiones)
          if (gx >= 32 && gx <= 38 && gy >= 12 && gy <= 14) {
            return gx === 32 ? `floor_path_${v}` : `floor_garden_${v}`;
          }
          return null;
        }
        if (fc !== 'W') return null;

        // Para casillas 'W' (muros finos y vanos), heredar el suelo interior adyacente
        const dirs = [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1]
        ];
        for (const [dx, dy] of dirs) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const nfc = floorRows[ny]?.[nx] ?? '.';
          if (nfc !== '.' && nfc !== 'W') {
            return this.charToFloorTexture(nfc, gx, gy);
          }
        }
        return floorData.id === 0 ? `floor_path_${v}` : 'floor_cell';
      };

      // 1. Suelos
      for (let gy = 0; gy < height; gy++) {
        const fRow = floorRows[gy] ?? '';
        const sRow = structureRows[gy] ?? '';
        for (let gx = 0; gx < width; gx++) {
          const fc = fRow[gx] ?? '.';
          const sc = sRow[gx] ?? '.';

          const floorKey = inferVisualFloorKey(gx, gy, fc);
          if (floorKey && !art?.inCloister(gx, gy)) {
            const pos = gridToIso(gx + 0.5, gy + 0.5);
            const pilot = !useC3 && floorData.id === 1 && gx <= 5 && gy <= 9;
            const tile = this.add.image(pos.x, pos.y, pilot ? pilotSurface(this, gx, gy) : art?.pavement(gx, gy, fc, floorKey) ?? floorKey);
            tile.setOrigin(0.5, 16 / 36);
            tile.setDepth(-2000 + (gx + gy));
            displayObjects.push(tile);
            if (fc === 'C') art?.shadeFloor(tile, gx, gy);

            // Sombras de contacto (ambient occlusion) sobre suelos transitables en ambas plantas
            const isBlockingHere = isWallChar(sc) || sc === 'K' || sc === 'A';
            if (!isBlockingHere) {
              const nwNeighbor = structureRows[gy]?.[gx - 1] ?? '.';
              const neNeighbor = structureRows[gy - 1]?.[gx] ?? '.';
              if (nwNeighbor === 'W' || nwNeighbor === 'K' || nwNeighbor === 'A') {
                const aoNw = this.add.image(pos.x, pos.y, 'tile_ao_nw');
                aoNw.setOrigin(0.5, 16 / 36);
                aoNw.setDepth(-1700 + (gx + gy));
                displayObjects.push(aoNw);
              }
              if (neNeighbor === 'W' || neNeighbor === 'K' || neNeighbor === 'A') {
                const aoNe = this.add.image(pos.x, pos.y, 'tile_ao_ne');
                aoNe.setOrigin(0.5, 16 / 36);
                aoNe.setDepth(-1700 + (gx + gy));
                displayObjects.push(aoNe);
              }
            }
          }

          const hasFloor = fc !== '.' && fc !== 'W';
          const hasBlockingStruct =
            sc === 'W' ||
            sc === 'A' ||
            sc === 'K' ||
            sc === 'B' ||
            sc === 'D' ||
            sc === 'H' ||
            sc === 'T' ||
            sc === 'L' ||
            sc === 'Q' ||
            sc === 'M' ||
            sc === 'U' ||
            sc === 'V' ||
            sc === 'X' ||
            sc === 'Z' ||
            (!useC3 && (sc === '>' || sc === '<')) ||
            'vqwpult'.includes(sc) ||
            sc === 'c' ||
            sc === 'n' ||
            sc === 'j' ||
            sc === 's' ||
            sc === 'b' ||
            sc === 'm' ||
            sc === 'r' ||
            sc === 'o' ||
            sc === 'f';
          const walkable = hasFloor && !hasBlockingStruct;
          walkableGrid[gy][gx] = walkable;
          solidGrid[gy][gx] = !walkable;
          sightBlockingGrid[gy][gx] =
            sc === 'W' ||
            sc === 'K' ||
            sc === 'H' ||
            sc === 'Q' ||
            sc === 'V' ||
            sc === 'Z' ||
            sc === 'o';
        }
      }

      // 2. Estructuras y mobiliario

      for (let gy = 0; gy < height; gy++) {
        const sRow = structureRows[gy] ?? '';
        for (let gx = 0; gx < width; gx++) {
          const sc = sRow[gx] ?? '.';
          // El atlas B sustituye el alzado norte y los módulos, no su planta lógica.
          if (art && floorData.id === 0 && gx >= 37 && gx <= 53 &&
              (gy === 1 || (gy >= 2 && gy <= 6 && 'fUV'.includes(sc)))) continue;
          const visualBridge = visualWallSet.has(`${gx},${gy}`);
          if (sc === '.' && !visualBridge) {
            // Arco de acceso transitable en los vanos abiertos de la galería del claustro
            if (!useC3 && floorData.id === 0) {
              const northIsArch = (structureRows[gy - 1]?.[gx] ?? '.') === 'A';
              const southIsArch = (structureRows[gy + 1]?.[gx] ?? '.') === 'A';
              const westIsArch = (sRow[gx - 1] ?? '.') === 'A';
              const eastIsArch = (sRow[gx + 1] ?? '.') === 'A';
              if ((northIsArch && southIsArch) || (westIsArch && eastIsArch)) {
                const cxEntry = gx + 0.5;
                const cyEntry = gy + 0.5;
                const entryPos = gridToIso(cxEntry, cyEntry);
                const entryKey = northIsArch && southIsArch ? 'arch_entry_y' : 'arch_entry_x';
                const entryArch = this.add.image(entryPos.x, entryPos.y, entryKey);
                entryArch.setOrigin(0.5, 88 / 104);
                entryArch.setDepth(isoDepth(cxEntry, cyEntry, 12));
                displayObjects.push(entryArch);
                occludables.push({
                  sprite: entryArch,
                  gx: cxEntry,
                  gy: cyEntry,
                  screenX: entryPos.x,
                  screenY: entryPos.y,
                  occludeHeight: 92,
                  occludeHalfWidth: 32,
                  currentAlpha: 1
                });
              }
            }
            continue;
          }

          const cx = gx + 0.5;
          const cy = gy + 0.5;
          const pos = gridToIso(cx, cy);

          if (sc === 'W' || visualBridge) {
            // Muros finos altos auto-tiling (64x116): en 2ª planta, celdas/galerías encaladas y Refectorio/Cocinas en sillería 100% homogénea
            const isPlasteredWall = useC3
              ? floorData.id > 0 && floorData.style !== 'tower'
              : floorData.id === 1 && (gy <= 9 || gx <= 14);
            const mask = getWallMask(gx, gy);
            const variant = this.tileVariantHash(gx, gy, 2);
            const wallKey = isPlasteredWall
              ? `wall_plaster_v${variant}_m${mask}`
              : `wall_stone_v${variant}_m${mask}`;
            const pilot = !useC3 && floorData.id === 1 && gx <= 5 && gy <= 9;
            const wall = this.add.image(pos.x, pos.y, pilot ? pilotSurface(this, gx, gy, mask) : wallKey);
            art?.wall(wall, gx, gy, mask);
            wall.setOrigin(0.5, 100 / 116);
            wall.setDepth(isoDepth(cx, cy, 10));
            displayObjects.push(wall);
            const isPerimeterWall =
              gx === 0 || gx === width - 1 || gy === 0 || gy === height - 1;
            occludables.push({
              sprite: wall,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 98,
              occludeHalfWidth: 32,
              currentAlpha: 1,
              minAlpha: isPerimeterWall ? 0.65 : undefined
            });

            // Si forma un bloque de muro doble 2x2 (como gy=10..11 en 2ª planta), tapar el hueco en la coronación superior
            if (
              isBaseSolidWall(gx + 1, gy) &&
              isBaseSolidWall(gx, gy + 1) &&
              isBaseSolidWall(gx + 1, gy + 1)
            ) {
              const capKey = isPlasteredWall ? 'wall_top_cap_plaster' : 'wall_top_cap_stone';
              const cap = this.add.image(pos.x, pos.y, capKey);
              cap.setOrigin(0.5, 100 / 116);
              cap.setDepth(isoDepth(cx + 0.5, cy + 0.5, 13));
              displayObjects.push(cap);
            }
          } else if (sc === 'K') {
            const northArch = (structureRows[gy - 1]?.[gx] ?? '.') === 'A';
            const southArch = (structureRows[gy + 1]?.[gx] ?? '.') === 'A';
            const eastArch = (sRow[gx + 1] ?? '.') === 'A';
            const westArch = (sRow[gx - 1] ?? '.') === 'A';
            const cornerKey =
              southArch && eastArch
                ? 'cloister_corner_se'
                : southArch && westArch
                  ? 'cloister_corner_sw'
                  : northArch && eastArch
                    ? 'cloister_corner_ne'
                    : northArch && westArch
                      ? 'cloister_corner_nw'
                      : southArch && !northArch
                        ? 'cloister_corner_s'
                        : northArch && !southArch
                          ? 'cloister_corner_n'
                          : 'pillar_corner';
            const corner = this.add.image(pos.x, pos.y, cornerKey);
            corner.setOrigin(0.5, 88 / 104);
            corner.setDepth(isoDepth(cx, cy, 12));
            displayObjects.push(corner);
            occludables.push({
              sprite: corner,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 86,
              occludeHalfWidth: 26,
              currentAlpha: 1
            });
          } else if (sc === 'A') {
            const leftChar = sRow[gx - 1] ?? '.';
            const rightChar = sRow[gx + 1] ?? '.';
            const isHorizontal =
              leftChar === 'A' ||
              leftChar === 'K' ||
              leftChar === 'W' ||
              rightChar === 'A' ||
              rightChar === 'W';
            const hasFreeEnd = isHorizontal
              ? rightChar === '.'
              : (structureRows[gy + 1]?.[gx] ?? '.') === '.';
            const key = isHorizontal
              ? hasFreeEnd
                ? 'arch_x_cap'
                : 'arch_x'
              : hasFreeEnd
                ? 'arch_y_cap'
                : 'arch_y';
            const arch = this.add.image(pos.x, pos.y, key);
            arch.setOrigin(0.5, 88 / 104);
            art?.arcade(arch, gx, gy, (sprite, gx, gy) => {
              displayObjects.push(sprite);
              // La rosca queda por encima de los hábitos al pasar por el vano.
              occludables.push({
                sprite, gx, gy, screenX: sprite.x, screenY: sprite.y - 36,
                occludeHeight: 94, occludeHalfWidth: 40, currentAlpha: 1
              });
            });
            arch.setDepth(isoDepth(cx, cy, 12));
            displayObjects.push(arch);
            occludables.push({
              sprite: arch,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: art ? arch.displayOriginY - 14 : 92,
              occludeHalfWidth: art ? 18 : 32,
              currentAlpha: 1
            });
          } else if (sc === 'H') {
            const hv = this.tileVariantHash(gx, gy, 3);
            const shelfKey = hv === 0 ? 'bookshelf' : hv === 1 ? 'bookshelf_1' : 'bookshelf_2';
            const shelf = this.add.image(pos.x, pos.y, shelfKey);
            shelf.setOrigin(0.5, 88 / 104);
            art?.furniture(shelf,gx,gy,sc,false);
            shelf.setDepth(isoDepth(cx, cy, 11));
            displayObjects.push(shelf);
            occludables.push({
              sprite: shelf,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 84,
              occludeHalfWidth: 30,
              currentAlpha: 1
            });
          } else if (sc === 'Q') {
            const rackKey = this.tileVariantHash(gx, gy, 2) === 0 ? 'herb_rack' : 'herb_rack_1';
            const rack = this.add.image(pos.x, pos.y, rackKey);
            rack.setOrigin(0.5, 88 / 104);
            rack.setDepth(isoDepth(cx, cy, 11));
            displayObjects.push(rack);
            occludables.push({
              sprite: rack,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 84,
              occludeHalfWidth: 30,
              currentAlpha: 1
            });
          } else if (sc === 'V') {
            const pillar = this.add.image(pos.x, pos.y, 'church_pillar');
            art?.furniture(pillar, gx, gy, sc, false);
            pillar.setOrigin(0.5, 100 / 116);
            pillar.setDepth(isoDepth(cx, cy, 12));
            displayObjects.push(pillar);
            occludables.push({
              sprite: pillar,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 96,
              occludeHalfWidth: 24,
              currentAlpha: 1
            });
          } else if (sc === 'Z') {
            const door = this.add.image(pos.x, pos.y, 'locked_door');
            door.setOrigin(0.5, 100 / 116);
            door.setDepth(isoDepth(cx, cy, 11));
            displayObjects.push(door);
            sealedDoorSprites.set(`${gx},${gy}`, door);
            occludables.push({
              sprite: door,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 96,
              occludeHalfWidth: 28,
              currentAlpha: 1
            });
          } else if (sc === '>') {
            const st = this.add.image(pos.x, pos.y, 'stairs_up');
            art?.furniture(st, gx, gy, sc, false);
            st.setOrigin(0.5, 96 / 112);
            st.setDepth(isoDepth(cx, cy, 11));
            displayObjects.push(st);
            occludables.push({
              sprite: st,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 90,
              occludeHalfWidth: 32,
              currentAlpha: 1
            });
          } else if (sc === '<') {
            const st = this.add.image(pos.x, pos.y, 'stairs_down');
            art?.furniture(st, gx, gy, sc, false);
            st.setOrigin(0.5, 44 / 64);
            st.setDepth(isoDepth(cx, cy, 8));
            displayObjects.push(st);
          } else if (sc === 'o') {
            const hearth = this.add.image(pos.x, pos.y, 'hearth');
            hearth.setOrigin(0.5, 100 / 116);
            hearth.setDepth(isoDepth(cx, cy, 11));
            displayObjects.push(hearth);
            occludables.push({
              sprite: hearth,
              gx: cx,
              gy: cy,
              screenX: pos.x,
              screenY: pos.y,
              occludeHeight: 96,
              occludeHalfWidth: 30,
              currentAlpha: 1
            });
          } else {
            const propSpec: Record<string, { tex: string; originY: number; depthOff: number }> = {
              v: { tex: 'tombstone_0', originY: 40 / 56, depthOff: 5 },
              q: { tex: 'medical_table', originY: 38 / 56, depthOff: 7 },
              w: { tex: 'kitchen_table', originY: 38 / 56, depthOff: 7 },
              p: { tex: 'garden_bush', originY: 36 / 52, depthOff: 5 },
              u: { tex: 'barrel_crate_0', originY: 36 / 52, depthOff: 5 },
              B: { tex: 'bed', originY: 40 / 56, depthOff: 5 },
              D: { tex: 'desk', originY: 36 / 52, depthOff: 6 },
              T:
                floorData.id === 1
                  ? { tex: 'kitchen_table', originY: 38 / 56, depthOff: 7 }
                  : { tex: 'copy_table', originY: 36 / 52, depthOff: 6 },
              L: { tex: 'lectern', originY: 42 / 58, depthOff: 7 },
              M: {
                tex: this.tileVariantHash(gx, gy, 2) === 0 ? 'apothecary_table' : 'apothecary_table_1',
                originY: 36 / 52,
                depthOff: 6
              },
              U:
                floorData.id === 1
                  ? { tex: 'refectory_bench', originY: 32 / 48, depthOff: 4 }
                  : { tex: 'pew', originY: 36 / 52, depthOff: 6 },
              X: { tex: 'altar', originY: 86 / 112, depthOff: 12 },
              c: { tex: `crop_bed_${this.tileVariantHash(gx, gy, 3)}`, originY: 32 / 48, depthOff: 5 },
              n: { tex: 'fountain', originY: 54 / 74, depthOff: 8 },
              j: { tex: `cloister_tree_${this.tileVariantHash(gx, gy, 3)}`, originY: 68 / 76, depthOff: 14 },
              s: { tex: `grain_sacks_${this.tileVariantHash(gx, gy, 3)}`, originY: 36 / 52, depthOff: 7 },
              b: { tex: `barrel_crate_${(gx + gy) % 3}`, originY: 36 / 52, depthOff: 7 },
              m: { tex: `stable_manger_${this.tileVariantHash(gx, gy, 2)}`, originY: 36 / 52, depthOff: 7 },
              r: { tex: `stable_horse_${this.tileVariantHash(gx, gy, 2)}`, originY: 42 / 58, depthOff: 8 },
              f: { tex: 'dining_table', originY: 38 / 56, depthOff: 7 }
            };
            const spec = propSpec[sc];
            if (spec) {
              const targetGx = !useC3 && sc === 'n' ? gx : cx;
              const targetGy = !useC3 && sc === 'n' ? gy + 1 : cy;
              const targetPos = !useC3 && sc === 'n' ? gridToIso(targetGx, targetGy) : pos;
              const pilot = !useC3 && floorData.id === 1 && gx < 5 && gy < 5 && (sc === 'B' || sc === 'D');
              const spr = this.add.image(targetPos.x, targetPos.y, pilot ? `pilot_${spec.tex}` : spec.tex);
              spr.setOrigin(0.5, spec.originY);
              if (useC3 && (sRow[gx + 1] === 'l' || structureRows[gy + 1]?.[gx] === 't')) {
                const offset = sRow[gx + 1] === 'l' ? 16 : -16;
                spr.setPosition(targetPos.x + offset, targetPos.y + 8).setScale(1.45);
              }
              art?.furniture(spr, gx, gy, sc, spr.y !== targetPos.y);
              spr.setDepth(isoDepth(targetGx, targetGy + (spr.y - targetPos.y) / 16, spec.depthOff));
              displayObjects.push(spr);
              if (sc === 'r') {
                // Caballo vivo: respiración + ligero avance/retroceso isométrico en el suelo + cabeceo y cola
                const seed = (cx * 7 + cy * 13) % 5;
                const baseTex = spec.tex;
                let alt = false;
                this.tweens.add({
                  targets: spr,
                  scaleY: 1.03,
                  duration: 1400 + seed * 160,
                  yoyo: true,
                  repeat: -1,
                  ease: 'Sine.easeInOut',
                  delay: seed * 220
                });
                const stepDir = seed % 2 === 0 ? 1 : -1;
                this.tweens.add({
                  targets: spr,
                  x: targetPos.x + stepDir * 4,
                  y: targetPos.y + stepDir * 2,
                  duration: 2800 + seed * 360,
                  yoyo: true,
                  repeat: -1,
                  hold: 1600 + seed * 260,
                  repeatDelay: 1400 + seed * 220,
                  ease: 'Sine.easeInOut',
                  delay: seed * 480
                });
                this.time.addEvent({
                  delay: 1500 + seed * 320,
                  loop: true,
                  callback: () => {
                    if (!spr.active) return;
                    alt = !alt;
                    spr.setTexture(alt ? `${baseTex}_b` : baseTex);
                  }
                });
              }
              const tallTree = sc === 'j' && art?.inCloister(gx, gy) && gx < 45;
              if (sc === 'n' || tallTree) {
                occludables.push({
                  sprite: spr,
                  gx: targetGx,
                  gy: targetGy,
                  screenX: targetPos.x,
                  screenY: targetPos.y,
                  occludeHeight: tallTree ? 128 : art ? 70 : 62,
                  occludeHalfWidth: tallTree ? 62 : 34,
                  currentAlpha: 1
                });
              }
              if (sc === 'X') {
                occludables.push({
                  sprite: spr,
                  gx: targetGx,
                  gy: targetGy,
                  screenX: targetPos.x,
                  screenY: targetPos.y,
                  occludeHeight: spr.texture.key === 'c3_retablo' ? 160 : 96,
                  occludeHalfWidth: spr.texture.key === 'c3_retablo' ? 88 : 46,
                  currentAlpha: 1
                });
              }
              if (sc === 'j') {
                const gardenTree = art && !art.inCloister(gx, gy) && spr.height === 160;
                occludables.push({
                  sprite: spr,
                  gx: targetGx,
                  gy: targetGy,
                  screenX: targetPos.x,
                  screenY: targetPos.y,
                  occludeHeight: gardenTree ? 128 : 68,
                  occludeHalfWidth: gardenTree ? 62 : 26,
                  currentAlpha: 1
                });
              }
            }
          }
        }
      }

      // 2b. Portales y puertas cerrados por arriba, umbrales, vidrieras en la Iglesia y árbol en el Patio
      for (const [key, portal] of portalMap.entries()) {
        const [gxStr, gyStr] = key.split(',');
        const gx = Number(gxStr);
        const gy = Number(gyStr);
        const pos = gridToIso(gx + 0.5, gy + 0.5);
        const isPlasteredDoor = useC3
          ? floorData.id > 0 && floorData.style !== 'tower'
          : floorData.id === 1 && (gy <= 9 || gx <= 14);
        const prefix = isPlasteredDoor ? 'door_plaster' : 'door';
        const doorKey = `${prefix}_${portal.axis}_${portal.mode}`;
        const scAtPortal = structureRows[gy]?.[gx] ?? '.';

        const pilot = !useC3 && floorData.id === 1 && gx === 2 && gy === 5;
        const doorSprite = this.add.image(pos.x, pos.y, pilot ? 'pilot_door' : doorKey);
        if (portal.mode === 'single') art?.wall(doorSprite, gx, gy, portal.axis === 'x' ? 10 : 5, true);
        doorSprite.setOrigin(0.5, 100 / 116);
        doorSprite.setDepth(isoDepth(gx + 0.5, gy + 0.5, scAtPortal === 'Z' ? 10 : 11));
        displayObjects.push(doorSprite);
        occludables.push({
          sprite: doorSprite,
          gx: gx + 0.5,
          gy: gy + 0.5,
          screenX: pos.x,
          screenY: pos.y,
          occludeHeight: 96,
          occludeHalfWidth: 28,
          currentAlpha: 1
        });
      }

      for (const door of floorData.doors ?? []) {
        if (door.gy < height && door.gx < width) {
          const portal = portalMap.get(`${door.gx},${door.gy}`);
          const isHorizWall = portal
            ? portal.axis === 'x'
            : isWallConnected(door.gx - 1, door.gy) || isWallConnected(door.gx + 1, door.gy);
          const stepAxis: 'x' | 'y' = isHorizWall ? 'y' : 'x';
          const pos = gridToIso(door.gx + 0.5, door.gy + 0.5);

          const step = this.add.image(pos.x, pos.y, stepAxis === 'x' ? 'step_x' : 'step_y');
          step.setOrigin(0.5, 16 / 36);
          step.setDepth(-1500 + (door.gx + door.gy));
          step.setAlpha(0.85);
          displayObjects.push(step);
        }
      }

      if (!useC3 && floorData.id === 0) {
        // Vidrieras góticas colocadas dinámicamente sobre el muro norte real de la Iglesia
        const churchZone = floorData.zones.find((z) => z.id === 'iglesia');
        if (churchZone) {
          const wallGy = Math.floor(churchZone.minGy);
          const minX = Math.ceil(churchZone.minGx) + 1;
          const maxX = Math.floor(churchZone.maxGx) - 1;
          const colors = [0x4b89d6, 0xd45b4a, 0xe6be5a, 0x4fb387];
          let colorIdx = 0;
          this.churchWindowSpecs = [];
          this.churchWindowSprites = [];
          for (let gx = minX; gx <= maxX; gx += 2) {
            if ((structureRows[wallGy]?.[gx] ?? '.') === 'W') {
              const wx = gx + 0.5;
              const wy = wallGy + 0.78;
              const pos = gridToIso(wx, wy);
              const win = this.add.image(pos.x, pos.y - 24, 'stained_glass');
              win.setOrigin(0.5, 50 / 60);
              win.setDepth(isoDepth(wx, wy, 14));
              displayObjects.push(win);
              this.churchWindowSprites.push(win);
              this.churchWindowSpecs.push({
                gx: wx,
                gy: wallGy + 1.45,
                color: colors[colorIdx % colors.length]
              });
              colorIdx++;
            }
          }

          // Alfombra ceremonial carmesí y oro a lo largo de la nave central hacia el altar
          const runnerGy = 20;
          for (let gx = 52; gx <= 62; gx++) {
            const rPos = gridToIso(gx + 0.5, runnerGy + 0.5);
            const runner = this.add.image(rPos.x, rPos.y, `floor_library_carpet_${gx % 4}`);
            runner.setOrigin(0.5, 16 / 36);
            runner.setDepth(-1900 + (gx + runnerGy));
            displayObjects.push(runner);
          }

          // Alfombra íntima en el dormitorio del Bibliotecario del mapa original
          for (let rgy = 20; rgy <= 22; rgy++) {
            for (let rgx = 71; rgx <= 74; rgx++) {
              const bPos = gridToIso(rgx + 0.5, rgy + 0.5);
              const rug = this.add.image(bPos.x, bPos.y, `floor_library_carpet_${(rgx + rgy) % 4}`);
              rug.setOrigin(0.5, 16 / 36);
              rug.setDepth(-1900 + (rgx + rgy));
              displayObjects.push(rug);
            }
          }

          // Grandes ventanales con vidrieras en el muro norte del Scriptorium
          const scriptWindows = [
            { gx: 57.5, color: 0x4b89d6 },
            { gx: 60.5, color: 0xe6be5a },
            { gx: 63.5, color: 0x4fb387 }
          ];
          for (const sw of scriptWindows) {
            const wy = 0.78;
            const pos = gridToIso(sw.gx, wy);
            const win = this.add.image(pos.x, pos.y - 22, 'scriptorium_stained_glass');
            win.setOrigin(0.5, 62 / 76);
            win.setDepth(isoDepth(sw.gx, wy, 14));
            displayObjects.push(win);
            this.churchWindowSprites.push(win);
            this.churchWindowSpecs.push({
              gx: sw.gx,
              gy: 2.0,
              color: sw.color
            });
          }

          // Ventanas románicas en muros de piedra que dan al exterior (Claustro, Escalera, Botica, Caballerizas y Almacenes)
          const romanesqueFloor0 = [
            { gx: 35.5, gy: 0.78 },
            { gx: 43.5, gy: 0.78 },
            { gx: 48.5, gy: 0.78 },
            { gx: 35.5, gy: 15.78 },
            { gx: 37.5, gy: 15.78 },
            { gx: 12.5, gy: 17.78 },
            { gx: 18.5, gy: 17.78 },
            { gx: 22.5, gy: 17.78 },
            { gx: 27.5, gy: 17.78 }
          ];
          const winTilesFloor0 = new Set<string>(
            romanesqueFloor0.map((rw) => `${Math.floor(rw.gx)},${Math.floor(rw.gy)}`)
          );
          for (const rw of romanesqueFloor0) {
            const pos = gridToIso(rw.gx, rw.gy);
            const win = this.add.image(pos.x, pos.y - 24, 'romanesque_window');
            win.setOrigin(0.5, 44 / 52);
            win.setDepth(isoDepth(rw.gx, rw.gy, 14));
            displayObjects.push(win);
            this.churchWindowSprites.push(win);
          }

          // Cuadros de monjes y tapices en muros sólidos de la Planta Baja (nunca sobre puertas, suelo ni ventanas)
          let decorIdx0 = 0;
          for (const wallGy of [0, 15]) {
            for (let gx = 24; gx < width - 2; gx += 3) {
              if (wallGy === 0 && gx >= 56 && gx <= 65) continue;
              if (winTilesFloor0.has(`${gx},${wallGy}`)) continue;
              if (
                (structureRows[wallGy]?.[gx] ?? '.') === 'W' &&
                (structureRows[wallGy + 1]?.[gx] ?? '.') !== 'W' &&
                (structureRows[wallGy + 1]?.[gx] ?? '.') !== 'H' &&
                (structureRows[wallGy + 1]?.[gx] ?? '.') !== 'Q' &&
                (structureRows[wallGy - 1]?.[gx] ?? '.') !== 'W' &&
                !doorSet.has(`${gx},${wallGy}`) &&
                !portalMap.has(`${gx},${wallGy}`)
              ) {
                const px = gx + 0.5;
                const py = wallGy + 0.78;
                const pPos = gridToIso(px, py);
                const useTapestry = decorIdx0 % 3 === 1;
                const texKey = useTapestry
                  ? `tapestry_${decorIdx0 % 4}`
                  : `monk_painting_${decorIdx0 % 4}`;
                const dec = this.add.image(
                  pPos.x,
                  pPos.y - (useTapestry ? 22 : 28),
                  texKey
                );
                dec.setOrigin(0.5, useTapestry ? 42 / 52 : 30 / 38);
                dec.setDepth(isoDepth(px, py, 14));
                displayObjects.push(dec);
                decorIdx0++;
              }
            }
          }

          // Decoración de la Iglesia: incensario junto al altar y pila de agua bendita en la entrada
          const censerPos = gridToIso(61.5, 21.4);
          const censer = this.add.image(censerPos.x, censerPos.y, 'church_censer');
          censer.setOrigin(0.5, 44 / 52);
          censer.setDepth(isoDepth(61.5, 21.4, 10));
          displayObjects.push(censer);

          const fontPos = gridToIso(52.5, 17.5);
          const font = this.add.image(fontPos.x, fontPos.y, 'holy_water_font');
          font.setOrigin(0.5, 40 / 48);
          font.setDepth(isoDepth(52.5, 17.5, 9));
          displayObjects.push(font);

          // Botica y Enfermería: Zona médica (suroeste, alejada de la puerta) y Zona de farmacia y alquimia (este)
          for (const ms of [
            { gx: 33.3, gy: 21.5 },
            { gx: 33.3, gy: 23.0 }
          ]) {
            walkableGrid[Math.floor(ms.gy)][Math.floor(ms.gx)] = false;
            solidGrid[Math.floor(ms.gy)][Math.floor(ms.gx)] = true;
            const mp = gridToIso(ms.gx, ms.gy);
            const shelf = this.add.image(mp.x, mp.y, 'medical_shelf');
            shelf.setOrigin(0.5, 88 / 104);
            shelf.setDepth(isoDepth(ms.gx, ms.gy, 12));
            displayObjects.push(shelf);
            occludables.push({
              sprite: shelf,
              gx: ms.gx,
              gy: ms.gy,
              screenX: mp.x,
              screenY: mp.y,
              occludeHeight: 84,
              occludeHalfWidth: 30,
              currentAlpha: 1
            });
          }
          for (const cy of [21.2, 22.7, 24.2]) {
            walkableGrid[Math.floor(cy)][35] = false;
            solidGrid[Math.floor(cy)][35] = true;
            const cotPos = gridToIso(35.5, cy);
            const cot = this.add.image(cotPos.x, cotPos.y, 'medical_cot');
            cot.setOrigin(0.5, 42 / 56);
            cot.setDepth(isoDepth(35.5, cy, 8));
            displayObjects.push(cot);
          }

          walkableGrid[22][37] = false;
          solidGrid[22][37] = true;
          const mTblPos = gridToIso(37.5, 22.7);
          const mTbl = this.add.image(mTblPos.x, mTblPos.y, 'medical_table');
          mTbl.setOrigin(0.5, 42 / 56);
          mTbl.setDepth(isoDepth(37.5, 22.7, 8));
          displayObjects.push(mTbl);

          for (const ax of [35, 36, 37, 38]) {
            walkableGrid[16][ax] = false;
            solidGrid[16][ax] = true;
          }
          const alchPos = gridToIso(36.5, 16.8);
          const alchTbl = this.add.image(alchPos.x, alchPos.y, 'alchemy_long_table');
          alchTbl.setOrigin(0.5, 70 / 96);
          alchTbl.setDepth(isoDepth(36.5, 16.8, 9));
          displayObjects.push(alchTbl);
        }

        // Árboles medievales centrados simétricamente alrededor del eje del Patio (x=49.0)
        const treeSpots = [
          { gx: 47.2, gy: 8.2 },
          { gx: 51.5, gy: 7.9 },
          { gx: 46.8, gy: 12.6 },
          { gx: 51.5, gy: 12.6 }
        ];
        for (let i = 0; i < treeSpots.length; i++) {
          const spot = treeSpots[i];
          const treePos = gridToIso(spot.gx, spot.gy);
          const tree = this.add.image(treePos.x, treePos.y, `cloister_tree_${i % 3}`);
          tree.setOrigin(0.5, 68 / 76);
          tree.setDepth(isoDepth(spot.gx, spot.gy, 14));
          displayObjects.push(tree);
          occludables.push({
            sprite: tree,
            gx: spot.gx,
            gy: spot.gy,
            screenX: treePos.x,
            screenY: treePos.y,
            occludeHeight: 68,
            occludeHalfWidth: 26,
            currentAlpha: 1
          });
        }

        // Telarañas discretas en esquinas altas de Almacenes y Biblioteca
        const cobwebSpots = [
          { gx: 21.2, gy: 18.2 },
          { gx: 28.2, gy: 18.2 },
          { gx: 70.2, gy: 1.2 },
          { gx: 84.2, gy: 1.2 },
          { gx: 71.2, gy: 20.2 }
        ];
        for (const cw of cobwebSpots) {
          const cwPos = gridToIso(cw.gx, cw.gy);
          const web = this.add.image(cwPos.x, cwPos.y - 46, 'cobweb');
          web.setOrigin(0.5, 0.5);
          web.setDepth(isoDepth(cw.gx, cw.gy, 15));
          displayObjects.push(web);
        }

        // Valla perimetral isométrica baja rodeando el jardín/exterior con bloques de esquina en L
        const placeFence = (
          fx: number,
          fy: number,
          tex: 'garden_fence_x' | 'garden_fence_y' | 'garden_fence_corner_nw' | 'garden_fence_corner_sw'
        ) => {
          walkableGrid[fy][fx] = false;
          solidGrid[fy][fx] = true;
          const fPos = gridToIso(fx + 0.5, fy + 0.5);
          const fence = this.add.image(fPos.x, fPos.y, tex);
          fence.setOrigin(0.5, 100 / 116);
          fence.setDepth(isoDepth(fx + 0.5, fy + 0.5, 10));
          displayObjects.push(fence);
        };
        placeFence(0, 0, 'garden_fence_corner_nw');
        placeFence(0, 27, 'garden_fence_corner_sw');
        for (let fx = 1; fx <= 30; fx++) placeFence(fx, 0, 'garden_fence_x');
        for (let fx = 1; fx <= 9; fx++) placeFence(fx, 27, 'garden_fence_x');
        for (let fy = 1; fy <= 26; fy++) {
          if (fy === 7 || fy === 8) continue;
          placeFence(0, fy, 'garden_fence_y');
        }

        // Puerta medieval isométrica con verjas empalmando las 2 losas de la entrada oeste (fy=7..8) + oclusión
        walkableGrid[7][0] = false;
        solidGrid[7][0] = true;
        walkableGrid[8][0] = false;
        solidGrid[8][0] = true;
        const gatePos = gridToIso(0.5, 8.0);
        const gate = this.add.image(gatePos.x, gatePos.y, 'medieval_gate');
        gate.setOrigin(0.5, 108 / 128);
        gate.setDepth(isoDepth(0.5, 8.0, 14));
        displayObjects.push(gate);
        occludables.push({
          sprite: gate,
          gx: 0.5,
          gy: 8.0,
          screenX: gatePos.x,
          screenY: gatePos.y,
          occludeHeight: 92,
          occludeHalfWidth: 34,
          currentAlpha: 1
        });

        for (const colGx of [2.5, 5.5, 8.5]) {
          for (const colGy of [6.9, 9.1]) {
            const tx = Math.floor(colGx);
            const ty = Math.floor(colGy);
            walkableGrid[ty][tx] = false;
            solidGrid[ty][tx] = true;
            const cPos = gridToIso(colGx, colGy);
            const col = this.add.image(cPos.x, cPos.y, 'entrance_column');
            col.setOrigin(0.5, 72 / 84);
            col.setDepth(isoDepth(colGx, colGy, 13));
            displayObjects.push(col);
            occludables.push({
              sprite: col,
              gx: colGx,
              gy: colGy,
              screenX: cPos.x,
              screenY: cPos.y,
              occludeHeight: 68,
              occludeHalfWidth: 22,
              currentAlpha: 1
            });
          }
        }

        // Dos estatuas católicas flanqueando simétricamente la placita de la Fuente del Jardín (eje x=19.5)
        for (const st of [
          { gx: 13.5, gy: 3.5 },
          { gx: 25.5, gy: 3.5 }
        ]) {
          const tx = Math.floor(st.gx);
          const ty = Math.floor(st.gy);
          walkableGrid[ty][tx] = false;
          solidGrid[ty][tx] = true;
          const sPos = gridToIso(st.gx, st.gy);
          const cst = this.add.image(sPos.x, sPos.y, 'catholic_statue');
          cst.setOrigin(0.5, 82 / 96);
          cst.setDepth(isoDepth(st.gx, st.gy, 13));
          displayObjects.push(cst);
          occludables.push({
            sprite: cst,
            gx: st.gx,
            gy: st.gy,
            screenX: sPos.x,
            screenY: sPos.y,
            occludeHeight: 78,
            occludeHalfWidth: 26,
            currentAlpha: 1
          });
        }

        // Cementerio (Planta 0, exterior suroeste): muro bajo, 9 lápidas lisas, cenotafio solitario y cruces de madera
        for (let wx = 1; wx <= 9; wx++) {
          if (wx === 8) continue; // Verja del Cementerio en (8, 17)
          walkableGrid[17][wx] = false;
          solidGrid[17][wx] = true;
          const wPos = gridToIso(wx + 0.5, 17.5);
          const cWall = this.add.image(wPos.x, wPos.y, 'cemetery_wall');
          cWall.setOrigin(0.5, 56 / 72);
          cWall.setDepth(isoDepth(wx + 0.5, 17.5, 9));
          displayObjects.push(cWall);
        }

        const tombstoneCoords: Array<[number, number]> = [
          [2, 19],
          [4, 19],
          [6, 19],
          [2, 21],
          [4, 21],
          [6, 21],
          [2, 23],
          [4, 23],
          [6, 23]
        ];
        tombstoneCoords.forEach(([tx, ty], idx) => {
          walkableGrid[ty][tx] = false;
          solidGrid[ty][tx] = true;
          const tPos = gridToIso(tx + 0.5, ty + 0.5);
          const tomb = this.add.image(tPos.x, tPos.y, `tombstone_${idx % 3}`);
          tomb.setOrigin(0.5, 42 / 56);
          tomb.setDepth(isoDepth(tx + 0.5, ty + 0.5, 8));
          displayObjects.push(tomb);
        });

        // Cenotafio solitario en el rincón sureste del Cementerio
        walkableGrid[25][8] = false;
        solidGrid[25][8] = true;
        const cenoPos = gridToIso(8.5, 25.5);
        const cenotaph = this.add.image(cenoPos.x, cenoPos.y, 'cenotaph');
        cenotaph.setOrigin(0.5, 72 / 88);
        cenotaph.setDepth(isoDepth(8.5, 25.5, 11));
        displayObjects.push(cenotaph);
        occludables.push({
          sprite: cenotaph,
          gx: 8.5,
          gy: 25.5,
          screenX: cenoPos.x,
          screenY: cenoPos.y,
          occludeHeight: 72,
          occludeHalfWidth: 26,
          currentAlpha: 1
        });

        // Cruces de madera sencillas en el borde sur del Cementerio
        for (const [cxTile, cyTile] of [
          [2, 25],
          [4, 25],
          [6, 25]
        ] as Array<[number, number]>) {
          walkableGrid[cyTile][cxTile] = false;
          solidGrid[cyTile][cxTile] = true;
          const crPos = gridToIso(cxTile + 0.5, cyTile + 0.5);
          const cross = this.add.image(crPos.x, crPos.y, 'wooden_cross');
          cross.setOrigin(0.5, 45 / 56);
          cross.setDepth(isoDepth(cxTile + 0.5, cyTile + 0.5, 8));
          displayObjects.push(cross);
        }

        // Calabozo (esquina sureste de Almacenes): camastro, cántaro, argolla en la pared y reja
        walkableGrid[23][28] = false;
        solidGrid[23][28] = true;
        const cotPosD = gridToIso(28.5, 23.5);
        const dCot = this.add.image(cotPosD.x, cotPosD.y, 'dungeon_cot');
        dCot.setOrigin(0.5, 40 / 56);
        dCot.setDepth(isoDepth(28.5, 23.5, 6));
        displayObjects.push(dCot);

        walkableGrid[23][27] = false;
        solidGrid[23][27] = true;
        const pitchPos = gridToIso(27.5, 23.5);
        const pitcher = this.add.image(pitchPos.x, pitchPos.y, 'clay_pitcher');
        pitcher.setOrigin(0.5, 28 / 36);
        pitcher.setDepth(isoDepth(27.5, 23.5, 6));
        displayObjects.push(pitcher);

        const ringPos = gridToIso(27.5, 22.78);
        const ring = this.add.image(ringPos.x, ringPos.y - 26, 'wall_ring');
        ring.setOrigin(0.5, 0.5);
        ring.setDepth(isoDepth(27.5, 22.78, 14));
        displayObjects.push(ring);

        const gratePos = gridToIso(28.5, 22.78);
        const grate = this.add.image(gratePos.x, gratePos.y - 28, 'iron_grate');
        grate.setOrigin(0.5, 0.5);
        grate.setDepth(isoDepth(28.5, 22.78, 14));
        displayObjects.push(grate);

        // Gárgolas góticas naciendo en voladizo de la cara exterior de los muros perimetrales sur y este
        for (const g of [
          { gx: 13.5, gy: 27.65, flipX: false },
          { gx: 21.5, gy: 27.65, flipX: false },
          { gx: 29.5, gy: 27.65, flipX: false },
          { gx: 37.5, gy: 27.65, flipX: false },
          { gx: 45.5, gy: 27.65, flipX: false },
          { gx: 53.5, gy: 27.65, flipX: false },
          { gx: 61.5, gy: 27.65, flipX: false },
          { gx: 69.5, gy: 27.65, flipX: false },
          { gx: 78.5, gy: 27.65, flipX: false },
          { gx: 86.65, gy: 4.5, flipX: true },
          { gx: 86.65, gy: 10.5, flipX: true },
          { gx: 86.65, gy: 16.5, flipX: true },
          { gx: 86.65, gy: 22.5, flipX: true }
        ]) {
          const gPos = gridToIso(g.gx, g.gy);
          const garg = this.add.image(gPos.x, gPos.y - 54, 'gargoyle');
          garg.setOrigin(0.5, 0.5);
          garg.setFlipX(g.flipX);
          garg.setDepth(isoDepth(g.gx, g.gy, 22));
          displayObjects.push(garg);
        }

        // Órgano de tubos monumental adosado a la pared oeste de la Iglesia (por delante de los muros x=48, y=19..22)
        walkableGrid[20][49] = false;
        solidGrid[20][49] = true;
        walkableGrid[21][49] = false;
        solidGrid[21][49] = true;
        const organGx = 49.55;
        const organGy = 20.8;
        const organPos = gridToIso(organGx, organGy);
        const organ = this.add.image(organPos.x, organPos.y, 'church_organ');
        organ.setOrigin(0.5, 114 / 136);
        organ.setDepth(isoDepth(organGx, organGy, 12));
        displayObjects.push(organ);
        occludables.push({
          sprite: organ,
          gx: organGx,
          gy: organGy,
          screenX: organPos.x,
          screenY: organPos.y,
          occludeHeight: 108,
          occludeHalfWidth: 40,
          currentAlpha: 1
        });

        // Pieza focal del anexo del mapa original: esfera armilar sobre pedestal (gx=76.5, gy=21.5)
        walkableGrid[21][76] = false;
        solidGrid[21][76] = true;
        const armPos = gridToIso(76.5, 21.5);
        const arm = this.add.image(armPos.x, armPos.y, 'armillary_sphere');
        arm.setOrigin(0.5, 52 / 64);
        arm.setDepth(isoDepth(76.5, 21.5, 11));
        displayObjects.push(arm);
        occludables.push({
          sprite: arm,
          gx: 76.5,
          gy: 21.5,
          screenX: armPos.x,
          screenY: armPos.y,
          occludeHeight: 50,
          occludeHalfWidth: 22,
          currentAlpha: 1
        });

        // Estatua central con gran cruz en el centro geométrico exacto del patio (gx=49.0, gy=9.5)
        walkableGrid[9][48] = false;
        solidGrid[9][48] = true;
        walkableGrid[9][49] = false;
        solidGrid[9][49] = true;
        const statueGx = 49.0;
        const statueGy = 9.5;
        const statuePos = gridToIso(statueGx, statueGy);
        const statue = this.add.image(statuePos.x, statuePos.y, 'cloister_statue');
        statue.setOrigin(0.5, 92 / 108);
        statue.setDepth(isoDepth(statueGx, statueGy, 13));
        displayObjects.push(statue);
        occludables.push({
          sprite: statue,
          gx: statueGx,
          gy: statueGy,
          screenX: statuePos.x,
          screenY: statuePos.y,
          occludeHeight: 92,
          occludeHalfWidth: 26,
          currentAlpha: 1
        });
      } else if (!useC3 && floorData.id === 1) {
        // Decoración de Cocina (alacenas isométricas en pared oeste, mesa larga continua y pucheros junto al hogar)
        for (const kc of [
          { gx: 30.3, gy: 12.6 },
          { gx: 30.3, gy: 14.1 }
        ]) {
          walkableGrid[Math.floor(kc.gy)][Math.floor(kc.gx)] = false;
          solidGrid[Math.floor(kc.gy)][Math.floor(kc.gx)] = true;
          const kp = gridToIso(kc.gx, kc.gy);
          const cup = this.add.image(kp.x, kp.y, 'kitchen_cupboard');
          cup.setOrigin(0.5, 88 / 104);
          cup.setDepth(isoDepth(kc.gx, kc.gy, 12));
          displayObjects.push(cup);
        }
        {
          for (const tx of [32, 33, 34]) {
            walkableGrid[15][tx] = false;
            solidGrid[15][tx] = true;
          }
          const tp = gridToIso(33.2, 15.3);
          const tbl = this.add.image(tp.x, tp.y, 'kitchen_prep_table');
          tbl.setOrigin(0.5, 62 / 84);
          tbl.setDepth(isoDepth(33.2, 15.3, 9));
          displayObjects.push(tbl);
        }
        for (const kp of [
          { gx: 32.4, gy: 12.3 },
          { gx: 35.8, gy: 14.2 }
        ]) {
          const pp = gridToIso(kp.gx, kp.gy);
          const pot = this.add.image(pp.x, pp.y, 'kitchen_pots');
          pot.setOrigin(0.5, 36 / 48);
          pot.setDepth(isoDepth(kp.gx, kp.gy, 8));
          displayObjects.push(pot);
        }
        for (const sb of [
          { gx: 18.8, gy: 11.4 },
          { gx: 25.5, gy: 11.4 }
        ]) {
          walkableGrid[Math.floor(sb.gy)][Math.floor(sb.gx)] = false;
          solidGrid[Math.floor(sb.gy)][Math.floor(sb.gx)] = true;
          const sp = gridToIso(sb.gx, sb.gy);
          const side = this.add.image(sp.x, sp.y, 'refectory_sideboard');
          side.setOrigin(0.5, 56 / 68);
          side.setDepth(isoDepth(sb.gx, sb.gy, 10));
          displayObjects.push(side);
          occludables.push({
            sprite: side,
            gx: sb.gx,
            gy: sb.gy,
            screenX: sp.x,
            screenY: sp.y,
            occludeHeight: 54,
            occludeHalfWidth: 24,
            currentAlpha: 1
          });
        }

        // Alfombras continuas en todo el pasillo de la Segunda Planta incluyendo el ala este (x=2..52)
        for (let gx = 2; gx <= 52; gx++) {
          for (const gy of [7, 8]) {
            const cPos = gridToIso(gx + 0.5, gy + 0.5);
            const carpet = this.add.image(cPos.x, cPos.y, `floor_library_carpet_${(gx + gy) % 4}`);
            carpet.setOrigin(0.5, 16 / 36);
            carpet.setDepth(-1800 + (gx + gy));
            displayObjects.push(carpet);
          }
        }

        // Ventanas románicas en Segunda Planta (las 10 celdas norte incluyendo ala este, Comedor y Cocina)
        const romanesqueFloor1 = [
          { gx: 2.5, gy: 0.78 },
          { gx: 7.5, gy: 0.78 },
          { gx: 12.5, gy: 0.78 },
          { gx: 17.5, gy: 0.78 },
          { gx: 23.5, gy: 0.78 },
          { gx: 29.5, gy: 0.78 },
          { gx: 35.5, gy: 0.78 },
          { gx: 41.5, gy: 0.78 },
          { gx: 46.5, gy: 0.78 },
          { gx: 51.5, gy: 0.78 },
          { gx: 17.5, gy: 10.78 },
          { gx: 25.5, gy: 10.78 },
          { gx: 33.5, gy: 10.78 }
        ];
        for (const rw of romanesqueFloor1) {
          const pos = gridToIso(rw.gx, rw.gy);
          const win = this.add.image(pos.x, pos.y - 24, rw.gx === 2.5 ? 'pilot_window' : 'romanesque_window');
          win.setOrigin(0.5, 44 / 52);
          win.setDepth(isoDepth(rw.gx, rw.gy, 14));
          displayObjects.push(win);
          this.churchWindowSprites.push(win);
        }

        // Decoración mural de la galería encalada de Celdas (incluyendo ala este)
        const galleryWallGy = 5;
        const decorSpots: Array<{ gx: number; tex: 'gallery_window' | 'wall_cross' }> = [
          { gx: 4, tex: 'wall_cross' },
          { gx: 9, tex: 'gallery_window' },
          { gx: 14, tex: 'wall_cross' },
          { gx: 19, tex: 'gallery_window' },
          { gx: 25, tex: 'wall_cross' },
          { gx: 31, tex: 'gallery_window' },
          { gx: 37, tex: 'wall_cross' },
          { gx: 43, tex: 'gallery_window' },
          { gx: 48, tex: 'wall_cross' },
          { gx: 53, tex: 'gallery_window' }
        ];
        const galleryDecorGx = new Set<number>(decorSpots.map((d) => d.gx));

        // Tapices medievales y cuadros de monjes en muros sólidos de la Segunda Planta (evitando ventanas, puertas y decorSpots)
        const winTilesFloor1 = new Set<string>(
          romanesqueFloor1.map((rw) => `${Math.floor(rw.gx)},${Math.floor(rw.gy)}`)
        );
        let decorIdx1 = 0;
        for (const wallGy of [0, 5, 10]) {
          for (let gx = 2; gx < width - 1; gx += 3) {
            if (winTilesFloor1.has(`${gx},${wallGy}`)) continue;
            if (wallGy === galleryWallGy && galleryDecorGx.has(gx)) continue;
            if (
              (structureRows[wallGy]?.[gx] ?? '.') === 'W' &&
              (structureRows[wallGy + 1]?.[gx] ?? '.') !== 'W' &&
              (structureRows[wallGy - 1]?.[gx] ?? '.') !== 'W' &&
              !doorSet.has(`${gx},${wallGy}`) &&
              !portalMap.has(`${gx},${wallGy}`)
            ) {
              const tx = gx + 0.5;
              const ty = wallGy + 0.78;
              const tPos = gridToIso(tx, ty);
              const usePainting = decorIdx1 % 3 === 1;
              const texKey = usePainting
                ? `monk_painting_${decorIdx1 % 4}`
                : `tapestry_${decorIdx1 % 4}`;
              const dec = this.add.image(
                tPos.x,
                tPos.y - (usePainting ? 28 : 22),
                texKey
              );
              dec.setOrigin(0.5, usePainting ? 30 / 38 : 42 / 52);
              dec.setDepth(isoDepth(tx, ty, 14));
              displayObjects.push(dec);
              decorIdx1++;
            }
          }
        }

        for (const d of decorSpots) {
          if ((structureRows[galleryWallGy]?.[d.gx] ?? '.') === 'W') {
            const dx = d.gx + 0.5;
            const dy = galleryWallGy + 0.78;
            const dPos = gridToIso(dx, dy);
            const dec = this.add.image(
              dPos.x,
              dPos.y - (d.tex === 'gallery_window' ? 22 : 34),
              d.tex
            );
            dec.setOrigin(0.5, d.tex === 'gallery_window' ? 38 / 48 : 0.5);
            dec.setDepth(isoDepth(dx, dy, 14));
            displayObjects.push(dec);
          }
        }

        // Hospedería (Segunda Planta): alfombra, cama con dosel, brasero y crucifijo en celda_cardenal; reclinatorio en celda_inquisidor
        for (let rgy = 18; rgy <= 20; rgy++) {
          for (let rgx = 42; rgx <= 45; rgx++) {
            const cPos = gridToIso(rgx + 0.5, rgy + 0.5);
            const rug = this.add.image(cPos.x, cPos.y, `floor_library_carpet_${(rgx + rgy) % 4}`);
            rug.setOrigin(0.5, 16 / 36);
            rug.setDepth(-1900 + (rgx + rgy));
            displayObjects.push(rug);
          }
        }

        walkableGrid[18][41] = false;
        solidGrid[18][41] = true;
        const canopyPos = gridToIso(41.5, 18.5);
        const canopy = this.add.image(canopyPos.x, canopyPos.y, 'canopy_bed');
        canopy.setOrigin(0.5, 68 / 84);
        canopy.setDepth(isoDepth(41.5, 18.5, 10));
        displayObjects.push(canopy);
        occludables.push({
          sprite: canopy,
          gx: 41.5,
          gy: 18.5,
          screenX: canopyPos.x,
          screenY: canopyPos.y,
          occludeHeight: 68,
          occludeHalfWidth: 28,
          currentAlpha: 1
        });

        walkableGrid[20][46] = false;
        solidGrid[20][46] = true;
        const brazPos = gridToIso(46.5, 20.5);
        const brazier = this.add.image(brazPos.x, brazPos.y, 'brazier');
        brazier.setOrigin(0.5, 40 / 52);
        brazier.setDepth(isoDepth(46.5, 20.5, 8));
        displayObjects.push(brazier);

        const cardCrossPos = gridToIso(45.5, 16.78);
        const cardCross = this.add.image(cardCrossPos.x, cardCrossPos.y - 34, 'wall_cross');
        cardCross.setOrigin(0.5, 0.5);
        cardCross.setDepth(isoDepth(45.5, 16.78, 14));
        displayObjects.push(cardCross);

        walkableGrid[19][50] = false;
        solidGrid[19][50] = true;
        const kneelPos = gridToIso(50.5, 19.5);
        const kneeler = this.add.image(kneelPos.x, kneelPos.y, 'kneeler');
        kneeler.setOrigin(0.5, 36 / 48);
        kneeler.setDepth(isoDepth(50.5, 19.5, 7));
        displayObjects.push(kneeler);
      }

      // 2c. Configurar puertas con cerradura (en ambas plantas, incluyendo puertas de hierro y verjas nocturnas)
      const grouped = new Map<string, DoorLockGroup>();
      let gate: Phaser.GameObjects.Image | undefined;
      for (const door of floorData.doors ?? []) {
        if (!door.lockGroupId || (!door.startsLocked && !door.nightOnlyLock) || !door.requiredKeyId) {
          continue;
        }
        let grp = grouped.get(door.lockGroupId);
        if (!grp) {
          const initialOpen = Boolean(door.nightOnlyLock && !door.startsLocked);
          grp = {
            id: door.lockGroupId,
            masterGroup: door.masterGroup ?? door.lockGroupId,
            floor: floorData.id,
            label: door.label ?? 'Puerta cerrada',
            insideZone: door.zoneB,
            returnLatch: door.returnLatch,
            requiredKeyId: door.requiredKeyId,
            allowedMonkIds: door.allowedMonkIds ?? [],
            tiles: [],
            sprites: [],
            openSprites: [],
            isOpen: initialOpen,
            automatic: door.automatic,
            autoCloseTimer: 0,
            opaque: door.doorStyle !== 'gate',
            nightOnlyLock: door.nightOnlyLock,
            deductionAccess: door.deductionAccess,
            legacySealed: door.legacySealed
          };
          grouped.set(door.lockGroupId, grp);
        }
        grp.tiles.push({ gx: door.gx, gy: door.gy });
        walkableGrid[door.gy][door.gx] = grp.isOpen;
        solidGrid[door.gy][door.gx] = !grp.isOpen;
        sightBlockingGrid[door.gy][door.gx] = !grp.isOpen && grp.opaque;
        const scAtDoor = structureRows[door.gy]?.[door.gx] ?? '.';
        if (scAtDoor !== 'Z') {
          const dPos = gridToIso(door.gx + 0.5, door.gy + 0.5);
          if (door.doorStyle === 'gate') {
            const closedGate = this.add.image(dPos.x, dPos.y, 'cemetery_gate_closed');
            closedGate.setOrigin(0.5, 62 / 80);
            // Solo el mapa original necesita abrir una ventana en el muro para ver el vano.
            if (!art) gate = closedGate;
            art?.cemeteryGate(closedGate, false);
            closedGate.setDepth(isoDepth(door.gx + 0.5, door.gy + 0.5, 10));
            closedGate.setVisible(!grp.isOpen);
            displayObjects.push(closedGate);
            grp.sprites.push(closedGate);

            const openGate = this.add.image(dPos.x, dPos.y, 'cemetery_gate_open');
            openGate.setOrigin(0.5, 62 / 80);
            art?.cemeteryGate(openGate, true);
            openGate.setDepth(closedGate.depth);
            openGate.setVisible(grp.isOpen);
            displayObjects.push(openGate);
            grp.openSprites?.push(openGate);
          } else {
            const portal = portalMap.get(`${door.gx},${door.gy}`);
            const axis =
              portal?.axis ??
              (isWallConnected(door.gx - 1, door.gy) || isWallConnected(door.gx + 1, door.gy) ? 'x' : 'y');
            const mode = portal?.mode === 'start' || portal?.mode === 'end' ? portal.mode : 'single';
            const texKey =
              door.doorStyle === 'iron' ? 'iron_door_y_single' : `closed_door_${axis}_${mode}`;
            const spr = this.add.image(dPos.x, dPos.y, texKey);
            spr.setOrigin(0.5, 100 / 116);
            spr.setDepth(isoDepth(door.gx + 0.5, door.gy + 0.5, 11));
            displayObjects.push(spr);
            occludables.push({
              sprite: spr,
              gx: door.gx + 0.5,
              gy: door.gy + 0.5,
              screenX: dPos.x,
              screenY: dPos.y,
              occludeHeight: 60,
              occludeHalfWidth: 26,
              currentAlpha: 1
            });
            art?.door(spr, door.gx, door.gy);
            grp.sprites.push(spr);
          }
        } else {
          const sprite = sealedDoorSprites.get(`${door.gx},${door.gy}`);
          if (sprite) grp.sprites.push(sprite);
        }
      }
      for (const grp of grouped.values()) {
        this.doorLockGroups.push(grp);
      }

      // 3. Etiquetas claras de zonas en el mapa (elevadas sobre los muros altos)
      for (const zone of floorData.zones) {
        const pos = gridToIso(zone.labelGx, zone.labelGy);
        const label = this.add.text(pos.x, pos.y - 62, zone.label.toUpperCase(), {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#efe2c6',
          stroke: '#12100d',
          strokeThickness: 3
        });
        label.setScale(0.45);
        label.setOrigin(0.5, 0.5);
        label.setDepth(25000);
        zoneLabels.push(label);
      }

      art?.decorate(displayObjects);
      this.floorStates.set(floorData.id, {
        art,
        data: floorData,
        automaticDoors: new Set(floorData.doors.filter(d => d.automatic).map(d => d.gy * width + d.gx)),
        solidGrid,
        walkableGrid,
        sightBlockingGrid,
        displayObjects,
        occludables,
        foreground: displayObjects.filter(obj => obj.depth >= 0),
        gate,
        zoneLabels,
        torches: []
      });
    }
  }

  private tileVariantHash(gx: number, gy: number, count: number): number {
    const h = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
    return h % count;
  }

  private charToFloorTexture(c: string, gx: number, gy: number): string | null {
    const v = this.tileVariantHash(gx, gy, 4);
    switch (c) {
      case 'C':
        return `floor_cell_${v}`;
      case 'S':
        return `floor_cloister_${v}`;
      case 'G':
        return `floor_garden_${v}`;
      case 'P':
        return `floor_path_${v}`;
      case 'R':
        return `floor_scriptorium_${v}`;
      case 'O':
        return `floor_botica_${v}`;
      case 'I':
        return `floor_church_${v}`;
      case 'F':
        return `floor_library_${v}`;
      case 'Y':
        return `floor_library_carpet_${v}`;
      case 'e':
        return `floor_soil_${v}`;
      case 'h':
        return `floor_straw_${v}`;
      case 'a':
        return `floor_warehouse_${v}`;
      case 'd':
        return `floor_dining_${v}`;
      default:
        return null;
    }
  }

  private buildLights(): void {
    for (const fs of this.floorStates.values()) {
      for (const light of fs.data.lights) {
        const pos = gridToIso(light.gx, light.gy);
        const scAtLight = fs.data.structureRows[Math.floor(light.gy)]?.[Math.floor(light.gx)] ?? '.';
        const isTableSurface =
          scAtLight === 'T' ||
          scAtLight === 'D' ||
          scAtLight === 'M' ||
          scAtLight === 'L' ||
          scAtLight === 'X' ||
          scAtLight === 'f';
        const isOpenFloorCandle =
          light.kind === 'candle' &&
          !isTableSurface &&
          !light.id.startsWith('candelabro_altar') &&
          light.id !== 'hogar_cocina' &&
          light.id !== 'chimenea_hospederia' &&
          light.id !== 'brasero_cardenal';

        const texPrefix: 'torch' | 'candle' | 'floor_candelabra' = isOpenFloorCandle
          ? 'floor_candelabra'
          : light.kind === 'candle'
            ? 'candle'
            : 'torch';

        const yOffset =
          light.id === 'hogar_cocina' || light.id === 'chimenea_hospederia'
            ? -8
            : light.id === 'brasero_cardenal'
              ? -14
              : light.id.startsWith('candelabro_altar')
                ? -58
                : isOpenFloorCandle
                  ? -24
                  : light.kind === 'candle'
                    ? -18
                    : -30;
        const worldX = pos.x;
        const worldY = pos.y + yOffset;

        // Mantener el origen de luz del juego al apoyar el aplique en el muro vecino.
        const wallX = fs.art && light.kind === 'torch' && scAtLight === '.' &&
          fs.data.structureRows[Math.floor(light.gy)]?.[Math.floor(light.gx) - 1] === 'W'
          ? light.gx - 1 : light.gx;
        const anchor = gridToIso(wallX, light.gy);
        const flameKey = `${texPrefix}_0`;
        const flame = this.add.image(
          anchor.x,
          isOpenFloorCandle ? anchor.y + 4 : anchor.y + yOffset,
          flameKey
        );
        flame.setOrigin(0.5, isOpenFloorCandle ? 30 / 34 : 0.7);
        flame.setDepth(isoDepth(wallX, light.gy, isOpenFloorCandle ? 8 : 22));

        const colorNum = Phaser.Display.Color.HexStringToColor(light.color).color;
        const glow = this.add.image(anchor.x, anchor.y + yOffset - 2, 'light_glow');
        glow.setBlendMode(Phaser.BlendModes.ADD);
        glow.setTint(colorNum);
        glow.setScale((light.radius * 2) / 128);
        glow.setDepth(20500);
        glow.setAlpha(0);

        fs.torches.push({
          id: light.id,
          floor: fs.data.id,
          kind: light.kind,
          texPrefix,
          gx: light.gx,
          gy: light.gy,
          worldX,
          worldY,
          radius: light.radius,
          color: colorNum,
          flame,
          glow,
          wallX,
          flickerSeed: Math.random() * 100
        });
      }
    }
  }

  private buildPlayer(): void {
    this.playerGx = this.mapData.spawn.gx;
    this.playerGy = this.mapData.spawn.gy;
    this.lanternOn = this.gameplay.lantern?.defaultOn ?? false;
    this.lanternBlend = this.lanternOn ? 1 : 0;

    const pos = gridToIso(this.playerGx, this.playerGy);
    this.playerSprite = this.add.image(pos.x, pos.y, 'player_2_0');
    this.playerSprite.setOrigin(0.5, 39 / 44);
    this.playerSprite.setDepth(isoDepth(this.playerGx, this.playerGy, 8));

    this.lanternSprite = this.add.image(pos.x + 9, pos.y - 14, 'lantern_0');
    this.lanternSprite.setOrigin(0.5, 0.5);
    this.lanternSprite.setDepth(isoDepth(this.playerGx, this.playerGy, 9));
    this.lanternSprite.setVisible(this.lanternOn);

    const lanternColor = Phaser.Display.Color.HexStringToColor(
      this.gameplay.lantern?.color ?? '#ffba5c'
    ).color;
    this.lanternGlow = this.add.image(pos.x + 9, pos.y - 14, 'light_glow');
    this.lanternGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.lanternGlow.setTint(lanternColor);
    this.lanternGlow.setScale(((this.gameplay.lantern?.radius ?? 118) * 1.15) / 128);
    this.lanternGlow.setDepth(20520);
    this.lanternGlow.setAlpha(0);

    this.targetMarker = this.add.graphics();
    this.targetMarker.setDepth(-1000);
  }

  private buildMonks(): void {
    const initialSlot = this.lightingData.slots[this.slotIndex].id;
    const initialHour = this.getCurrentGameHour();
    this.monks = this.schedules.monks.map(
      (def) => new MonkAgent(this, def, initialSlot, this.stealth, initialHour)
    );
    this.pilotMonk = null;
    if (!useC3) return;
    const routine = {
      room: 'scriptorium',
      activity: 'patrullar' as const,
      waypoints: pilotRoute.waypoints
    };
    const def: MonkDefinition = {
      id: pilotRoute.monkId,
      name: pilotRoute.name,
      role: pilotRoute.role,
      visualKey: pilotRoute.visualKey,
      speed: pilotRoute.speed,
      carriesLanternAtNight: pilotRoute.carriesLanternAtNight,
      schedule: Object.fromEntries(this.lightingData.slots.map((slot) => [slot.id, routine]))
    };
    this.pilotMonk = new MonkAgent(this, def, initialSlot, this.stealth, initialHour);
  }

  private buildClueMarkers(): void {
    this.clueMarkers = this.mystery.getInspectables().map((clue) => {
      const pos = gridToIso(clue.gx, clue.gy);
      const book = useC3 && clue.id === 'nota_refectorio';
      const baseY = pos.y - (book ? 35 : useC3 && clue.id === 'registro_prestamos' ? 32 : 22);
      const edge = book ? 15 : useC3 && clue.id === 'pigmento_atril' ? -14 : 0;
      const sprite = this.add.image(pos.x + edge, baseY, 'clue_marker_new');
      sprite.setOrigin(0.5, 0.5);
      sprite.setDepth(isoDepth(clue.gx, clue.gy, useC3 && clue.id === 'nota_celda' ? 85 : 26));
      return { data: clue, floor: clue.floor ?? 0, sprite, baseY };
    });
  }

  private applyFloorVisibility(): void {
    for (const [floorId, fs] of this.floorStates.entries()) {
      const active = floorId === this.currentFloor;
      for (const obj of fs.displayObjects) {
        obj.setVisible(active);
      }
      for (const label of fs.zoneLabels) {
        label.setVisible(active && this.showLabels);
      }
      for (const torch of fs.torches) {
        torch.flame.setVisible(active);
        torch.glow.setVisible(active);
      }
    }
    for (const grp of this.doorLockGroups) {
      const onFloor = grp.floor === this.currentFloor;
      for (const spr of grp.sprites) {
        spr.setVisible(onFloor && !grp.isOpen);
      }
      for (const spr of grp.openSprites ?? []) {
        spr.setVisible(onFloor && grp.isOpen);
      }
    }
    for (const marker of this.clueMarkers) {
      const discovered = this.mystery.isDiscovered(marker.data.id);
      marker.sprite.setVisible(marker.floor === this.currentFloor && !discovered);
    }
    // A.6.7 · Las piezas del mecanismo se deciden por estado, no sólo por planta.
    this.applyMechanismVisuals();
  }

  private startStairTransition(stair: StairLink): void {
    if (this.stairTransitionActive) return;
    this.stairTransitionActive = true;
    this.activePath = [];
    this.targetMarkerPos = null;
    this.pendingClickInteraction = null;

    const crossingDoorway = stair.kind === 'doorway' || stair.direction === 'level';
    const goingUp = stair.direction ? stair.direction === 'up' : stair.toFloor > stair.fromFloor;
    const stairBaseIso = gridToIso(stair.fromGx, stair.fromGy);
    this.playerDir = crossingDoorway ? 2 : goingUp ? 7 : 3;
    this.playerSprite.setTexture(`player_${this.playerDir}_${this.walkFrame}`);

    const finish = () => {
      this.stairStepTimer?.remove(false);
      this.stairStepTimer = undefined;
      this.walkFrame = 0;
      this.playerSprite.setAlpha(1);
      this.stairTransitionActive = false;
      this.stairAutoRearmNeeded = true;
      this.syncPlayerSprite();
      this.flushPendingSaves();
    };

    const finishCrossing = () => {
      this.switchFloor(stair.toFloor, stair.toGx, stair.toGy, false);
      const destIso = gridToIso(stair.toGx, stair.toGy);
      this.playerSprite.setPosition(Math.round(destIso.x) - 8, Math.round(destIso.y));
      this.playerSprite.setAlpha(0.35);
      this.tweens.add({
        targets: this.playerSprite,
        x: Math.round(destIso.x),
        y: Math.round(destIso.y),
        alpha: 1,
        duration: 190,
        ease: 'Sine.easeOut',
        onUpdate: () => {
          this.lanternSprite.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
          this.lanternGlow.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
        },
        onComplete: finish
      });
    };

    if (crossingDoorway) {
      // Un umbral entre edificios no finge una subida: se cruza con un paso breve.
      this.audio.play('puerta_madera');
      this.tweens.add({
        targets: this.playerSprite,
        x: Math.round(stairBaseIso.x) + 8,
        y: Math.round(stairBaseIso.y),
        alpha: 0.35,
        duration: 190,
        ease: 'Sine.easeIn',
        onUpdate: () => {
          this.lanternSprite.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
          this.lanternGlow.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
        },
        onComplete: finishCrossing
      });
      return;
    }

    let stepTick = 0;
    this.stairStepTimer = this.time.addEvent({
      delay: 110,
      repeat: 5,
      callback: () => {
        stepTick++;
        this.walkFrame = (this.walkFrame + 1) % 4;
        this.playerSprite.setTexture(`player_${this.playerDir}_${this.walkFrame}`);
        if (stepTick === 1 || stepTick === 3 || stepTick === 5) {
          this.audio.play('paso_piedra');
        }
      }
    });

    const endX = goingUp ? stairBaseIso.x + 14 : stairBaseIso.x;
    const endY = goingUp ? stairBaseIso.y - 34 : stairBaseIso.y + 16;

    this.tweens.add({
      targets: this.playerSprite,
      x: endX,
      y: endY,
      duration: 420,
      ease: 'Sine.easeIn',
      onUpdate: () => {
        this.lanternSprite.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
        this.lanternGlow.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
      },
      onComplete: () => {
        this.switchFloor(stair.toFloor, stair.toGx, stair.toGy, false);
        const destIso = gridToIso(stair.toGx, stair.toGy);
        this.playerDir = goingUp ? 1 : 3;
        this.playerSprite.setTexture(`player_${this.playerDir}_${this.walkFrame}`);
        const startEmX = goingUp ? destIso.x - 8 : destIso.x + 10;
        const startEmY = goingUp ? destIso.y + 12 : destIso.y - 22;
        this.playerSprite.setPosition(startEmX, startEmY);

        this.tweens.add({
          targets: this.playerSprite,
          x: Math.round(destIso.x),
          y: Math.round(destIso.y),
          duration: 300,
          ease: 'Sine.easeOut',
          onUpdate: () => {
            this.lanternSprite.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
            this.lanternGlow.setPosition(this.playerSprite.x + 6, this.playerSprite.y - 14);
          },
          onComplete: finish
        });
      }
    });
  }

  private switchFloor(targetFloor: FloorId, gx: number, gy: number, playSound = true): void {
    this.currentFloor = targetFloor;
    this.playerGx = gx;
    this.playerGy = gy;
    this.activePath = [];
    this.targetMarkerPos = null;
    this.pendingClickInteraction = null;
    this.syncPlayerSprite();
    this.applyFloorVisibility();
    this.updateZoneDetection(false);

    const iso = gridToIso(this.playerGx, this.playerGy);
    this.cameras.main.centerOn(iso.x, iso.y - 12);
    if (playSound) {
      this.audio.play('paso_piedra');
    }
    this.emitHudSnapshot();
  }

  private buildLightingOverlay(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.tintOverlay = this.add.rectangle(w / 2, h / 2, w, h, 0xffffff, 0);
    this.tintOverlay.setScrollFactor(0);
    this.tintOverlay.setDepth(19900);

    const zoom = this.cameras.main.zoom || 2;
    this.lightMaskW = Math.max(64, Math.ceil(w / zoom) + 8);
    this.lightMaskH = Math.max(64, Math.ceil(h / zoom) + 8);

    if (this.textures.exists('dynamic_light_mask')) {
      this.textures.remove('dynamic_light_mask');
    }
    const canvasTex = this.textures.createCanvas(
      'dynamic_light_mask',
      this.lightMaskW * this.lightMaskScale,
      this.lightMaskH * this.lightMaskScale
    );
    if (canvasTex) {
      this.lightMaskCanvas = canvasTex;
    }

    this.uniformMask = undefined;
    this.lightMaskImage = this.add.image(0, 0, 'dynamic_light_mask');
    this.lightMaskImage.setOrigin(0, 0);
    this.lightMaskImage.setDisplaySize(this.lightMaskW, this.lightMaskH);
    this.lightMaskImage.setScrollFactor(1);
    this.lightMaskImage.setDepth(20000);

    if (!this.lightTempCanvas) {
      this.lightTempCanvas = document.createElement('canvas');
      this.lightTempCanvas.width = 360;
      this.lightTempCanvas.height = 360;
    }

    // Capas ambientales: reflejos de vidrieras de la Iglesia y motas/pavesas flotantes
    this.stainedGlassRays = this.add.graphics();
    this.stainedGlassRays.setDepth(-1200);

    this.ambientParticlesGraphics = this.add.graphics();
    this.ambientParticlesGraphics.setDepth(20600);
    const moteCenters: { floor: FloorId; gx: number; gy: number }[] = useC3 ? Object.values(map.teleports) : [
      // Planta 0: haces de luz de Iglesia y Scriptorium
      { floor: 0, gx: 51.5, gy: 19.5 },
      { floor: 0, gx: 56.5, gy: 21.0 },
      { floor: 0, gx: 59.0, gy: 4.5 },
      { floor: 0, gx: 62.5, gy: 5.0 },
      // Planta 1: galería de celdas y Refectorio
      { floor: 1, gx: 10.0, gy: 6.5 },
      { floor: 1, gx: 22.0, gy: 15.5 },
      { floor: 1, gx: 36.0, gy: 6.5 }
    ];
    this.ambientMotes = [];
    for (let i = 0; i < 28; i++) {
      const c = moteCenters[i % moteCenters.length];
      const base = gridToIso(c.gx + (Math.random() - 0.5) * 3, c.gy + (Math.random() - 0.5) * 3);
      const bx = base.x;
      const by = base.y - 14 - Math.random() * 24;
      this.ambientMotes.push({
        floor: c.floor,
        baseX: bx,
        baseY: by,
        x: bx,
        y: by,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -1.8 - Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        size: i % 3 === 0 ? 2 : 1.5
      });
    }
  }

  private buildDebugTools(): void {
    this.visionGraphics = this.add.graphics();
    this.visionGraphics.setDepth(20100);

    this.debugGraphics = this.add.graphics();
    this.debugGraphics.setDepth(26000);
  }

  private setupInput(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.keys = {
        W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        UP: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        DOWN: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        LEFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        RIGHT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT)
      };

      kb.on('keydown-F', () => {
        if (!this.escortMonk && !this.modalOpen) {
          this.toggleLantern();
        }
      });

      kb.on('keydown-E', () => {
        if (!this.escortMonk && !this.modalOpen) {
          this.triggerNearbyInteraction();
        }
      });

      kb.on('keydown-Q', () => {
        if (!this.escortMonk && !this.modalOpen) {
          this.cycleNearbyInteraction();
        }
      });
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.button !== 0 || this.escortMonk || this.modalOpen || this.stairTransitionActive) return;
      const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (this.libraryShade.hides(worldPoint.x, worldPoint.y)) return;
      const gridPos = isoToGrid(worldPoint.x, worldPoint.y);

      if (useC3 && this.currentFloor === 3) {
        // Un destello de pista se pulsa donde se ve, aunque flote sobre el atril.
        const marker = this.clueMarkers.find((item) =>
          item.floor === this.currentFloor && item.sprite.visible &&
          !this.mystery.isDiscovered(item.data.id) &&
          item.sprite.getBounds().contains(worldPoint.x, worldPoint.y));
        if (marker && this.tryDirectClickInteraction({ gx: marker.data.gx, gy: marker.data.gy })) return;

        // En el Archivo y su arco, una estantería opaca tapa la losa que el
        // proyector isométrico pondría detrás. No se camina a través de ella.
        const hit = this.archiveForegroundAt(worldPoint.x, worldPoint.y);
        if (hit?.kind === 'shelf') return;
        if (hit?.kind === 'lectern') {
          if (this.tryDirectClickInteraction(hit.center)) return;
          return;
        }
      }

      if (this.tryDirectClickInteraction(gridPos)) {
        return;
      }
      this.handleGroundClick(gridPos);
    });
  }

  private spriteHasOpaquePixelAt(sprite: Phaser.GameObjects.Image, worldX: number, worldY: number): boolean {
    if (!sprite.getBounds().contains(worldX, worldY)) return false;
    const scaleX = sprite.scaleX || 1, scaleY = sprite.scaleY || 1;
    let px = Math.floor((worldX - (sprite.x - sprite.displayOriginX * scaleX)) / scaleX);
    let py = Math.floor((worldY - (sprite.y - sprite.displayOriginY * scaleY)) / scaleY);
    if (px < 0 || py < 0 || px >= sprite.width || py >= sprite.height) return false;
    if (sprite.flipX) px = sprite.width - 1 - px;
    if (sprite.flipY) py = sprite.height - 1 - py;
    try {
      const source = sprite.texture.getSourceImage() as HTMLCanvasElement | HTMLImageElement;
      const context = (source as HTMLCanvasElement).getContext?.('2d', { willReadFrequently: true });
      if (!context) return true;
      return context.getImageData(px, py, 1, 1).data[3] > 24;
    } catch {
      return true;
    }
  }

  /** Pieza opaca de la Torre bajo el puntero y celda que representa su rostro de uso. */
  private archiveForegroundAt(worldX: number, worldY: number):
    { kind: 'shelf' | 'lectern'; center: GridPoint } | null {
    const fs = this.getFloorState(3);
    let found: { kind: 'shelf' | 'lectern'; center: GridPoint; depth: number } | null = null;
    for (const sprite of fs.foreground) {
      if (!sprite.visible || sprite.alpha < 0.08) continue;
      const originalKey = this.cutaway.originalKey(sprite);
      const kind = originalKey.startsWith('c3_torre_estante_') ? 'shelf'
        : originalKey.startsWith('c3_torre_atril_') ? 'lectern' : null;
      if (!kind || (found && sprite.depth < found.depth)) continue;
      if (!this.spriteHasOpaquePixelAt(sprite, worldX, worldY)) continue;
      found = { kind, center: isoToGrid(sprite.x, sprite.y), depth: sprite.depth };
    }
    return found ? { kind: found.kind, center: found.center } : null;
  }

  private handleGroundClick(rawTarget: GridPoint): void {
    const target = this.findNearestWalkablePoint(rawTarget, this.currentFloor);
    if (!target) return;

    const fs = this.getFloorState(this.currentFloor);
    this.pendingClickInteraction = null;
    const path = findGridPath(
      { gx: this.playerGx, gy: this.playerGy },
      target,
      fs.data.width,
      fs.data.height,
      (tx, ty) => this.isTileWalkable(this.currentFloor, tx, ty)
    );

    if (path.length > 0) {
      this.activePath = path;
      this.targetMarkerPos = target;
      this.targetMarkerAlpha = 1;
      this.audio.play('interaccion');
    }
  }

  private findNearestWalkablePoint(pt: GridPoint, floor = this.currentFloor): GridPoint | null {
    const tx = Math.floor(pt.gx);
    const ty = Math.floor(pt.gy);
    if (this.isTileWalkable(floor, tx, ty)) {
      const margin = this.gameplay.player.collisionRadius + 0.04;
      const clampedX = Phaser.Math.Clamp(pt.gx, tx + margin, tx + 1 - margin);
      const clampedY = Phaser.Math.Clamp(pt.gy, ty + margin, ty + 1 - margin);
      return { gx: clampedX, gy: clampedY };
    }

    let best: GridPoint | null = null;
    let bestDist = Infinity;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = tx + dx;
        const ny = ty + dy;
        if (!this.isTileWalkable(floor, nx, ny)) continue;
        const cx = nx + 0.5;
        const cy = ny + 0.5;
        const d = Math.hypot(cx - pt.gx, cy - pt.gy);
        if (d < bestDist) {
          bestDist = d;
          best = { gx: cx, gy: cy };
        }
      }
    }
    return bestDist <= 1.25 ? best : null;
  }

  /**
   * Losa transitable más próxima de toda la planta. Se usa al migrar una
   * partida cuyo punto quedó dentro de mobiliario nuevo: conserva la planta
   * y devuelve el centro de la losa, nunca un punto dentro de una pieza.
   */
  private findNearestWalkableTile(
    floor: FloorId,
    pt: GridPoint,
    accept: (tx: number, ty: number) => boolean = (tx, ty) => this.isTileWalkable(floor, tx, ty)
  ): GridPoint | null {
    const fs = this.getFloorState(floor);
    let best: GridPoint | null = null;
    let bestDistance = Infinity;
    let bestCenter = Infinity;
    for (let ty = 0; ty < fs.data.height; ty++) {
      for (let tx = 0; tx < fs.data.width; tx++) {
        if (!accept(tx, ty)) continue;
        const dx = pt.gx < tx ? tx - pt.gx : pt.gx > tx + 1 ? pt.gx - tx - 1 : 0;
        const dy = pt.gy < ty ? ty - pt.gy : pt.gy > ty + 1 ? pt.gy - ty - 1 : 0;
        const distance = dx * dx + dy * dy;
        const center = (pt.gx - tx - 0.5) ** 2 + (pt.gy - ty - 0.5) ** 2;
        if (distance < bestDistance - 1e-9 ||
            (Math.abs(distance - bestDistance) <= 1e-9 && center < bestCenter)) {
          best = { gx: tx + 0.5, gy: ty + 0.5 };
          bestDistance = distance;
          bestCenter = center;
        }
      }
    }
    return best;
  }

  private isTileWalkable(floor: FloorId, tx: number, ty: number): boolean {
    const fs = this.getFloorState(floor);
    if (tx < 0 || ty < 0 || tx >= fs.data.width || ty >= fs.data.height) {
      return false;
    }
    // Las hojas automáticas se abren al acercarse. La colisión física usa solidGrid.
    return fs.walkableGrid[ty][tx] || fs.automaticDoors.has(ty * fs.data.width + tx);
  }

  private isTileSolid(floor: FloorId, tx: number, ty: number): boolean {
    const fs = this.getFloorState(floor);
    if (tx < 0 || ty < 0 || tx >= fs.data.width || ty >= fs.data.height) {
      return true;
    }
    return fs.solidGrid[ty][tx];
  }

  private blocksSight(floor: FloorId, tx: number, ty: number): boolean {
    const fs = this.getFloorState(floor);
    if (tx < 0 || ty < 0 || tx >= fs.data.width || ty >= fs.data.height) {
      return true;
    }
    return fs.sightBlockingGrid[ty][tx];
  }

  // Los dos extremos del mueble son sólidos, pero se puede interactuar con
  // cualquiera de ellos sin trazar la línea de alcance por encima del otro.
  private furniturePoints(target: GridPoint & { floor?: FloorId }): GridPoint[] {
    if (!useC3) return [target];
    const rows = this.getFloorState(target.floor ?? 0).data.structureRows;
    const x = Math.floor(target.gx), y = Math.floor(target.gy);
    if (rows[y]?.[x] === 'D' && rows[y + 1]?.[x] === 't')
      return [target, { gx: target.gx, gy: target.gy + 1 }];
    if (rows[y]?.[x] === 'B' && rows[y]?.[x + 1] === 'l')
      return [target, { gx: target.gx + 1, gy: target.gy }];
    return [target];
  }

  private furnitureDistance(target: GridPoint & { floor?: FloorId }): number {
    return Math.min(...this.furniturePoints(target).map(p => Math.hypot(this.playerGx - p.gx, this.playerGy - p.gy)));
  }

  private canReach(
    target: GridPoint & { floor?: FloorId },
    radius = 1.9,
    surface: 'floor' | 'furniture' | 'door' | 'stair' = 'floor',
    from = { gx: this.playerGx, gy: this.playerGy }
  ): boolean {
    const floor = this.currentFloor;
    if ((target.floor ?? 0) !== floor) return false;
    const x = Math.floor(target.gx);
    const y = Math.floor(target.gy);
    const allowSolidTarget = surface === 'door' || surface === 'stair' || (
      surface === 'furniture' && !this.blocksSight(floor, x, y) &&
      !this.doorLockGroups.some((group) =>
        group.floor === floor && !group.isOpen && group.tiles.some((tile) => tile.gx === x && tile.gy === y))
    );
    const points = surface === 'furniture' ? this.furniturePoints(target) : [target];
    return points.some(point => hasInteractionReach(from, point, radius,
      (tx, ty) => this.isTileSolid(floor, tx, ty), allowSolidTarget));
  }

  // Se puede hablar a través de una mesa o un banco, pero no de un muro,
  // una puerta cerrada o cualquier obstáculo que corte la visión.
  private canReachMonk(monk: MonkAgent): boolean {
    if (monk.floor !== this.currentFloor) return false;
    if (this.canReach(monk, 1.9, 'furniture')) return true;
    return hasInteractionReach(
      { gx: this.playerGx, gy: this.playerGy },
      monk,
      1.9,
      (tx, ty) => this.blocksSight(this.currentFloor, tx, ty)
    );
  }

  public update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);

    if (!this.modalOpen && this.escortCooldown > 0) {
      this.escortCooldown = Math.max(0, this.escortCooldown - dt);
    }
    if (this.alertMessageTimer > 0) {
      this.alertMessageTimer = Math.max(0, this.alertMessageTimer - dt);
      if (this.alertMessageTimer <= 0) {
        this.alertMessage = '';
      }
    }
    if (this.saveStatusTimer > 0) {
      this.saveStatusTimer -= dt;
      if (this.saveStatusTimer <= 0) this.saveStatus = null;
    }

    if (this.escortMonk) {
      this.updateEscortSequence(dt, delta);
    } else if (!this.modalOpen) {
      this.updateMovement(dt, delta);
    }

    this.updateZoneDetection(true);
    this.updateMechanism();
    this.updatePlayerIlluminationState();
    this.updateClueMarkers(time);
    if (!this.modalOpen) this.updateDoorLocks(dt);
    this.updateNearbyInteraction();
    if (!this.modalOpen) {
      this.updateMonks(dt, delta, time);
    }
    this.updateCamera();
    this.updateOcclusion(dt);
    if (!this.modalOpen) {
      this.updateLiturgicalClock(dt, delta, time);
    }
    this.updateAmbientAtmosphere(dt, time);
    this.updateTargetMarker(dt);
    this.renderVisionCones();
    this.renderDebugOverlay();
    this.emitHudSnapshot();
  }

  private updateMovement(dt: number, deltaMs: number): void {
    if (this.stairTransitionActive) return;
    let screenDx = 0;
    let screenDy = 0;

    if (this.keys) {
      if (this.keys.A.isDown || this.keys.LEFT.isDown) screenDx -= 1;
      if (this.keys.D.isDown || this.keys.RIGHT.isDown) screenDx += 1;
      if (this.keys.W.isDown || this.keys.UP.isDown) screenDy -= 1;
      if (this.keys.S.isDown || this.keys.DOWN.isDown) screenDy += 1;
    }

    let moveGx = 0;
    let moveGy = 0;

    if (screenDx !== 0 || screenDy !== 0) {
      this.activePath = [];
      this.targetMarkerPos = null;
      this.pendingClickInteraction = null;

      if (this.keyboardMode === 'corridors') {
        const len = Math.hypot(screenDx, screenDy) || 1;
        moveGx = screenDx / len;
        moveGy = screenDy / len;
      } else {
        const rawGx = screenDx + screenDy;
        const rawGy = screenDy - screenDx;
        const len = Math.hypot(rawGx, rawGy) || 1;
        moveGx = rawGx / len;
        moveGy = rawGy / len;
      }
    } else if (this.activePath.length > 0) {
      const next = this.activePath[0];
      const dx = next.gx - this.playerGx;
      const dy = next.gy - this.playerGy;
      const dist = Math.hypot(dx, dy);

      if (dist < 0.08) {
        this.activePath.shift();
      } else {
        moveGx = dx / dist;
        moveGy = dy / dist;
      }
    }

    const isMoving = Math.abs(moveGx) > 0.001 || Math.abs(moveGy) > 0.001;

    if (isMoving) {
      const speed = this.gameplay.player.speed;
      const fatigueFactor = this.getFatigue().speed;
      const stepX = moveGx * speed * fatigueFactor * dt;
      const stepY = moveGy * speed * fatigueFactor * dt;

      const prevGx = this.playerGx;
      const prevGy = this.playerGy;

      this.playerGx += stepX;
      this.resolveCollisions();
      this.playerGy += stepY;
      this.resolveCollisions();

      const screenMoveX = moveGx - moveGy;
      const screenMoveY = (moveGx + moveGy) * 0.5;
      const angle = Math.atan2(screenMoveY, screenMoveX);
      const octant = Math.round(angle / (Math.PI / 4) + 8) % 8;
      this.playerDir = octant;

      const movedDist = Math.hypot(this.playerGx - prevGx, this.playerGy - prevGy);
      if (movedDist > 0.001) {
        this.walkAnimTimer += deltaMs;
        if (this.walkAnimTimer >= 120) {
          this.walkAnimTimer = 0;
          this.walkFrame = (this.walkFrame + 1) % 4;
        }
        this.stepSoundTimer += deltaMs;
        if (this.stepSoundTimer >= this.gameplay.player.stepSoundIntervalMs) {
          this.stepSoundTimer = 0;
          this.audio.playFootstep(
            this.getFootstepSurfaceAt(this.currentFloor, this.playerGx, this.playerGy)
          );
        }
      }
    } else {
      this.walkFrame = 0;
      this.walkAnimTimer = 0;
      this.stepSoundTimer = this.gameplay.player.stepSoundIntervalMs * 0.65;
    }

    this.syncPlayerSprite();
    this.checkAutoStairTransition(isMoving);
    if (this.stairTransitionActive) return;

    if (this.activePath.length === 0 && this.pendingClickInteraction) {
      const pending = this.pendingClickInteraction;
      this.pendingClickInteraction = null;
      if (pending.kind === 'clue') {
        const clue = this.mystery.getInspectables().find((c) => c.id === pending.id);
        if (clue) this.inspectClue(clue);
      } else if (pending.kind === 'stairs') {
        const stair = this.playerStairLinks().find((s) => s.id === pending.id);
        if (stair) this.interactWithStair(stair);
      } else if (pending.kind === 'bed') {
        this.restInBed();
      } else if (pending.kind === 'readable') {
        this.readProp(pending.id);
      } else if (pending.kind === 'monk') {
        this.interactWithMonk(pending.id);
      }
    }
  }

  private getFootstepSurfaceAt(
    floor: FloorId,
    gx: number,
    gy: number
  ): 'stone' | 'grass' | 'carpet' {
    const fs = this.getFloorState(floor);
    const tx = Math.floor(gx);
    const ty = Math.floor(gy);
    const fc = fs.data.floorRows[ty]?.[tx] ?? '.';
    if (fc === 'G' || fc === 'e' || fc === 'h') return 'grass';
    if (fc === 'Y') return 'carpet';
    if (!useC3 && floor === 1 && gy >= 6 && gy <= 8 && gx >= 2 && gx <= 52) return 'carpet';
    if (useC3 && floor === 3 && Number.isFinite(gx) && Number.isFinite(gy) &&
        ((gx >= 13 && gx < 15 && gy >= 2 && gy < 9) || (gy >= 5 && gy < 6 && gx >= 11 && gx < 15))) {
      return 'carpet';
    }
    return 'stone';
  }

  private checkAutoStairTransition(isMoving: boolean): void {
    if (this.stairTransitionActive || this.escortMonk || this.modalOpen) return;

    const floorStairs = this.playerStairLinks().filter((s) => s.fromFloor === this.currentFloor);
    if (floorStairs.length === 0) return;

    const triggerDist = useC3 ? 0.45 : 1.05;
    const rearmDist = useC3 ? 0.85 : 1.45;

    if (this.stairAutoRearmNeeded) {
      const clearOfAll = floorStairs.every(
        (st) => Math.hypot(this.playerGx - st.fromGx, this.playerGy - st.fromGy) >= rearmDist
      );
      if (clearOfAll) {
        this.stairAutoRearmNeeded = false;
      }
      return;
    }

    if (!isMoving || (useC3 && this.activePath.length && !this.pendingClickInteraction)) return;

    for (const st of floorStairs) {
      if (this.canReach({ floor: st.fromFloor, gx: st.fromGx, gy: st.fromGy }, triggerDist, 'stair')) {
        this.startStairTransition(st);
        return;
      }
    }
  }

  private syncPlayerSprite(): void {
    const iso = gridToIso(this.playerGx, this.playerGy);
    this.playerSprite.setPosition(Math.round(iso.x), Math.round(iso.y));
    this.playerSprite.setTexture(`player_${this.playerDir}_${this.walkFrame}`);
    this.playerSprite.setDepth(isoDepth(this.playerGx, this.playerGy, 8));
    const isIdle = this.walkFrame === 0 && this.activePath.length === 0;
    const breathScaleY = isIdle ? 1 + Math.sin(this.time.now * 0.0028) * 0.012 : 1;
    this.playerSprite.setScale(1, breathScaleY);

    const rad = (this.playerDir * Math.PI) / 4;
    const bob = this.walkFrame === 1 || this.walkFrame === 3 ? -1 : 0;
    const lx = Math.round(iso.x + Math.cos(rad) * 10);
    const ly = Math.round(iso.y - 14 + Math.sin(rad) * 3 + bob);
    const lanternInFront = this.playerDir >= 0 && this.playerDir <= 4;
    this.lanternSprite.setPosition(lx, ly);
    this.lanternSprite.setDepth(isoDepth(this.playerGx, this.playerGy, lanternInFront ? 9 : 7));
    this.lanternGlow.setPosition(lx, ly);
  }

  private triggerEscort(monk: MonkAgent): void {
    if (this.escortMonk || this.stairTransitionActive) return;

    this.escortMonk = monk;
    this.escortElapsed = 0;
    this.nearbyInteraction = null;
    this.activePath = [];
    this.targetMarkerPos = null;
    this.pendingClickInteraction = null;
    this.globalSuspicion = Math.min(
      this.stealth.detection.globalSuspicionMax,
      this.globalSuspicion + this.stealth.detection.escortPenaltySuspicion
    );

    this.alertMessage = `${monk.def.name} te escolta a tu celda. Sospecha: ${this.globalSuspicion}%. Reza de día o duerme desde Vísperas.`;
    this.alertMessageTimer = 5.0;
    this.audio.play('sospecha_alerta');
    this.planEscort(monk);
    this.saveToSlot('auto');
    this.flushPendingSaves();
  }

  private escortStair() {
    // Conservar el tramo de las partidas guardadas, incluso si venían del anexo.
    if (useC3 && this.currentFloor === 0) {
      const end = this.escortPlayerPath[this.escortPlayerPath.length - 1];
      const stairs = this.mapData.stairs.filter(s => s.fromFloor === 0 && s.toFloor === 1);
      const target = end?.gx ?? this.playerGx;
      return stairs.reduce((best, s) =>
        Math.abs(s.fromGx - target) < Math.abs(best.fromGx - target) ? s : best);
    }
    return nextStair(this.mapData.stairs, this.currentFloor, this.mapData.spawn.floor);
  }

  private escortPassage(x: number, y: number): boolean {
    return this.isTileWalkable(this.currentFloor, x, y) || (useC3 && this.doorLockGroups.some(g =>
      !g.legacySealed && g.floor === this.currentFloor && g.tiles.some(t => t.gx === x && t.gy === y)));
  }

  private openEscortStep(from: GridPoint, next?: GridPoint): void {
    if (!next) return;
    const x = Math.floor(next.gx), y = Math.floor(next.gy);
    for (const group of this.doorLockGroups) {
      if (group.legacySealed || group.floor !== this.currentFloor || group.isOpen) continue;
      if (group.tiles.some(t => (t.gx === x && (t.gy === y || t.gy === Math.floor(from.gy))) ||
          (t.gy === y && t.gx === Math.floor(from.gx)))) {
        this.setDoorGroupOpen(group, true, true);
        group.autoCloseTimer = 3;
      }
    }
  }

  private planEscort(monk: MonkAgent): void {
    const spawnFloor = this.mapData.spawn.floor;
    if (this.currentFloor !== spawnFloor) {
      const stair = this.escortStair();
      if (stair) {
        const fs = this.getFloorState(this.currentFloor);
        this.escortPhase = 'to_stairs';
        this.escortPlayerPath = findGridPath(
          { gx: this.playerGx, gy: this.playerGy },
          { gx: stair.fromGx, gy: stair.fromGy },
          fs.data.width,
          fs.data.height,
          (tx, ty) => this.escortPassage(tx, ty)
        );
        if (!this.escortPlayerPath.length) {
          this.finishEscort();
          return;
        }
        monk.startEscortPath(
          { gx: stair.fromGx, gy: stair.fromGy },
          fs.data.width,
          fs.data.height,
          (tx, ty) => this.escortPassage(tx, ty)
        );
        return;
      }
    }

    this.startEscortFinalLeg(monk);
  }

  private startEscortFinalLeg(monk: MonkAgent): void {
    const spawnFloor = this.mapData.spawn.floor;
    const fs = this.getFloorState(spawnFloor);
    this.escortPhase = 'to_cell';
    const cellTarget = { gx: this.mapData.spawn.gx, gy: this.mapData.spawn.gy };
    const entry = fs.data.doors.find(d => d.zoneA === 'celda' || d.zoneB === 'celda');
    const cellDoorTarget = useC3 && entry ? { gx: entry.gx + .5, gy: entry.gy + .5 } : { gx: this.mapData.spawn.gx, gy: this.mapData.spawn.gy + 3 };

    this.escortPlayerPath = findGridPath(
      { gx: this.playerGx, gy: this.playerGy },
      cellTarget,
      fs.data.width,
      fs.data.height,
      (tx, ty) => this.escortPassage(tx, ty)
    );
    if (this.currentFloor !== spawnFloor || !this.escortPlayerPath.length) {
      this.finishEscort();
      return;
    }
    monk.startEscortPath(
      cellDoorTarget,
      fs.data.width,
      fs.data.height,
      (tx, ty) => this.escortPassage(tx, ty)
    );
  }

  private updateEscortSequence(dt: number, deltaMs: number): void {
    if (!this.escortMonk) return;
    this.escortElapsed += dt;
    if (this.escortMonk.state !== 'ESCOLTA' || this.escortElapsed > 75) {
      this.finishEscort();
      return;
    }

    if (useC3) {
      this.openEscortStep({ gx: this.playerGx, gy: this.playerGy }, this.escortPlayerPath[0]);
      this.openEscortStep(this.escortMonk, this.escortMonk.path[0]);
    }
    if (this.escortPlayerPath.length > 0) {
      const next = this.escortPlayerPath[0];
      if (!this.isTileWalkable(this.currentFloor, Math.floor(next.gx), Math.floor(next.gy))) {
        this.finishEscort();
        return;
      }
      const dx = next.gx - this.playerGx;
      const dy = next.gy - this.playerGy;
      const dist = Math.hypot(dx, dy);
      const speed = useC3 ? this.escortMonk.def.speed * 1.45 : this.gameplay.player.speed * 0.9;

      if (dist < 0.1) {
        this.escortPlayerPath.shift();
      } else {
        const step = Math.min(dist, speed * dt);
        this.playerGx += (dx / dist) * step;
        this.playerGy += (dy / dist) * step;

        const screenMoveX = dx - dy;
        const screenMoveY = (dx + dy) * 0.5;
        const angle = Math.atan2(screenMoveY, screenMoveX);
        this.playerDir = Math.round(angle / (Math.PI / 4) + 8) % 8;

        this.walkAnimTimer += deltaMs;
        if (this.walkAnimTimer >= 130) {
          this.walkAnimTimer = 0;
          this.walkFrame = (this.walkFrame + 1) % 4;
        }
      }
    } else {
      this.walkFrame = 0;
    }

    this.syncPlayerSprite();

    if (this.escortPhase === 'to_stairs' && this.escortPlayerPath.length === 0 &&
        (!useC3 || this.escortMonk.isEscortComplete())) {
      const stair = this.escortStair();
      if (stair) {
        this.escortMonk.floor = stair.toFloor;
        this.escortMonk.gx = stair.toGx;
        this.escortMonk.gy = stair.toGy;
        this.switchFloor(stair.toFloor, stair.toGx, stair.toGy, true);
        this.planEscort(this.escortMonk);
        return;
      }
    }

    if (
      this.escortPhase === 'to_cell' &&
      this.escortPlayerPath.length === 0 &&
      this.escortMonk.isEscortComplete()
    ) {
      this.finishEscort();
    }
  }

  private finishEscort(): void {
    this.cancelActiveEscort();
    this.escortCooldown = this.stealth.detection.escortCooldownSeconds;
    this.walkFrame = 0;
    const { floor, gx, gy } = this.mapData.spawn;
    this.switchFloor(floor, gx, gy, false);
    this.stairAutoRearmNeeded = true;
    this.alertMessage = 'Has regresado a tu celda. Espera el momento oportuno para salir.';
    this.alertMessageTimer = 3.2;
    this.emitHudSnapshot();
  }

  private isNightSlot(slotId: string): boolean {
    return slotId === 'completas' || slotId === 'maitines';
  }

  private updatePlayerIlluminationState(): void {
    const slotId = this.lightingData.slots[this.slotIndex].id;
    const isNightLike = this.isNightSlot(slotId) || slotId === 'visperas';

    if (!isNightLike) {
      this.playerInLight = true;
      return;
    }

    if (this.lanternOn) {
      this.playerInLight = true;
      return;
    }

    const pIso = gridToIso(this.playerGx, this.playerGy);
    const factor = this.stealth.lightingThreshold.playerLitDistanceFactor;
    const fs = this.getFloorState(this.currentFloor);

    const hasLightLineOfSight = (gx: number, gy: number): boolean => {
      const origin = this.getLightOrigin(this.currentFloor, gx, gy);
      return firstBlockingFraction(origin, { gx: this.playerGx, gy: this.playerGy },
        (x, y) => this.blocksSight(this.currentFloor, x, y)) === null;
    };

    for (const torch of fs.torches) {
      const d = Math.hypot(pIso.x - torch.worldX, pIso.y - 14 - torch.worldY);
      if (d <= torch.radius * factor && hasLightLineOfSight(torch.gx, torch.gy)) {
        this.playerInLight = true;
        return;
      }
    }

    for (const monk of this.communityMonks()) {
      if (monk.floor !== this.currentFloor || !monk.carriesActiveLantern) continue;
      const lp = monk.getLanternWorldPos();
      const d = Math.hypot(pIso.x - lp.x, pIso.y - 14 - lp.y);
      if (d <= this.stealth.npcLantern.radius * factor && hasLightLineOfSight(monk.gx, monk.gy)) {
        this.playerInLight = true;
        return;
      }
    }

    this.playerInLight = false;
  }

  private getCurrentZoneAccess(): ZoneAccessState {
    const slotId = this.lightingData.slots[this.slotIndex].id;
    if (this.currentZoneId === 'despacho') return 'restricted';
    const slotMap = this.schedules.zoneAccessBySlot[slotId];
    const zone = this.currentZoneId;
    const inherited = this.getFloorState(this.currentFloor).data.accessLike?.[zone];
    return slotMap?.[inherited ?? zone] ?? 'open';
  }

  private isTileWalkableForMonk(floor: FloorId, tx: number, ty: number, planningFor?: MonkAgent): boolean {
    if (this.isTileWalkable(floor, tx, ty)) return true;
    const fs = this.getFloorState(floor);
    const sc = fs.data.structureRows[ty]?.[tx] ?? '.';
    // La bancada es un destino, nunca un atajo para servir o salir.
    if (useC3 && planningFor && floor === 0 && sc === 'U' && ty === 5 && tx >= 39 && tx <= 52) {
      return planningFor.def.schedule.sexta?.waypoints[0]?.gx === tx + .5;
    }
    if (sc === 'U' || sc === 'B') return true; // Los monjes pueden sentarse en bancos y acostarse en sus camas
    if (this.mapData.stairs.some((stair) =>
      stair.fromFloor === floor && Math.floor(stair.fromGx) === tx && Math.floor(stair.fromGy) === ty)) return true;
    return !!planningFor && this.doorLockGroups.some((group) => !group.legacySealed && group.floor === floor &&
      group.allowedMonkIds.includes(planningFor.def.id) &&
      group.tiles.some((tile) => tile.gx === tx && tile.gy === ty));
  }

  private buildMonkContext(time: number): MonkWorldContext {
    const slotId = this.lightingData.slots[this.slotIndex].id;
    return {
      peers: useC3 ? this.communityMonks() : undefined,
      playerFloor: this.currentFloor,
      stairs: this.mapData.stairs,
      roomAt: (floor, x, y) => useC3 ? zoneAt(this.getFloorState(floor).data, x, y)?.id ?? '' : undefined,
      getFloorBounds: (floor) => {
        const fs = this.getFloorState(floor);
        return { width: fs.data.width, height: fs.data.height };
      },
      isWalkableOnFloor: (floor, tx, ty, planningFor) => this.isTileWalkableForMonk(floor, tx, ty, planningFor),
      blocksSightOnFloor: (floor, tx, ty) => this.blocksSight(floor, tx, ty),
      playerGx: this.playerGx,
      playerGy: this.playerGy,
      playerRestricted: this.getCurrentZoneAccess() === 'restricted',
      playerInLight: this.playerInLight,
      playerLanternOn: this.lanternOn,
      slotId,
      isNight: this.isNightSlot(slotId) || slotId === 'visperas',
      isBenchAt: (floor, tx, ty) =>
        (this.getFloorState(floor).data.structureRows[ty]?.[tx] ?? '.') === 'U',
      currentGameHour: this.getCurrentGameHour(),
      torchIntensity: this.currentTorchIntensity,
      escortInProgress: this.escortMonk !== null,
      escortCooldown: this.escortCooldown,
      globalSuspicion: this.globalSuspicion,
      flameFrame: this.flameFrame,
      time,
      stealth: this.stealth,
      onSuspicionTriggered: () => this.audio.play('sospecha_alerta'),
      onTriggerEscort: (m) => this.triggerEscort(m)
    };
  }

  private peerGreetCheckTimer = 0;

  private updateMonks(dt: number, deltaMs: number, time: number): void {
    const ctx = this.buildMonkContext(time);
    const monks = this.communityMonks();
    for (const monk of monks) {
      // En el desembarco, dejar un paso entre el novicio y su acompañante.
      if (useC3 && monk === this.escortMonk && this.escortPlayerPath.length &&
          monk.path.length && Math.hypot(monk.gx - this.playerGx, monk.gy - this.playerGy) < .8) {
        monk.syncVisuals(ctx);
        continue;
      }
      monk.update(dt, deltaMs, ctx);
    }

    // Saludos breves cuando dos monjes se cruzan de día en la misma planta
    if (!ctx.isNight) {
      this.peerGreetCheckTimer += dt;
      if (this.peerGreetCheckTimer >= 0.45) {
        this.peerGreetCheckTimer = 0;
        for (let i = 0; i < monks.length; i++) {
          const a = monks[i];
          if (a.floor !== this.currentFloor || !a.canGreetPeer()) continue;
          for (let j = i + 1; j < monks.length; j++) {
            const b = monks[j];
            if (b.floor !== this.currentFloor || !b.canGreetPeer()) continue;
            const d = Math.hypot(a.gx - b.gx, a.gy - b.gy);
            if (d < 1.85 && (a.path.length > 0 || b.path.length > 0)) {
              if (useC3 && (!a.hasLineOfSight(b.gx, b.gy, ctx) || [a, b].some(m =>
                this.mapData.stairs.some(s => s.fromFloor === m.floor &&
                  Math.hypot(s.fromGx - m.gx, s.fromGy - m.gy) < 1.5) ||
                this.getFloorState(m.floor).data.doors.some(door =>
                  Math.hypot(door.gx + .5 - m.gx, door.gy + .5 - m.gy) < 1.5)))) continue;
              a.triggerPeerGreeting(b.gx, b.gy, 'Paz, hermano.', 1.1);
              b.triggerPeerGreeting(a.gx, a.gy, 'Paz contigo.', 1.1);
              break;
            }
          }
        }
      }
    }
  }

  private renderVisionCones(): void {
    this.visionGraphics.clear();
    const slotId = this.lightingData.slots[this.slotIndex].id;
    if (!this.showVisionDebug) {
      const isNightSlot = slotId === 'visperas' || this.isNightSlot(slotId);
      const anyAlert = this.communityMonks().some(
        (m) => m.floor === this.currentFloor && m.state !== 'RUTINA'
      );
      const isRestricted = this.getCurrentZoneAccess() === 'restricted';
      if (!isRestricted && !isNightSlot && !anyAlert) {
        return;
      }
    }
    const ctx = this.buildMonkContext(0);

    for (const monk of this.communityMonks()) {
      if (monk.floor !== this.currentFloor) continue;
      const poly = monk.computeVisionPolygon(ctx, 16);
      if (poly.length < 3) continue;

      let fillColor = 0xe8c468;
      let fillAlpha = this.showVisionDebug ? 0.24 : 0.15;
      let lineAlpha = this.showVisionDebug ? 0.55 : 0.28;

      if (monk.state === 'SOSPECHA') {
        fillColor = 0xff9f38;
        fillAlpha = this.showVisionDebug ? 0.34 : 0.24;
        lineAlpha = 0.65;
      } else if (monk.state === 'ALERTA' || monk.state === 'ESCOLTA') {
        fillColor = 0xff4c4c;
        fillAlpha = 0.32;
        lineAlpha = 0.75;
      }

      this.visionGraphics.fillStyle(fillColor, fillAlpha);
      this.visionGraphics.lineStyle(1, fillColor, lineAlpha);
      this.visionGraphics.beginPath();
      const first = gridToIso(poly[0].gx, poly[0].gy);
      this.visionGraphics.moveTo(first.x, first.y);
      for (let i = 1; i < poly.length; i++) {
        const p = gridToIso(poly[i].gx, poly[i].gy);
        this.visionGraphics.lineTo(p.x, p.y);
      }
      this.visionGraphics.closePath();
      this.visionGraphics.fillPath();
      this.visionGraphics.strokePath();

      if (this.showVisionDebug) {
        if (monk.path.length > 0) {
          this.visionGraphics.lineStyle(1.5, 0x8be9fd, 0.85);
          this.visionGraphics.beginPath();
          const mIso = gridToIso(monk.gx, monk.gy);
          this.visionGraphics.moveTo(mIso.x, mIso.y);
          for (const node of monk.path) {
            const np = gridToIso(node.gx, node.gy);
            this.visionGraphics.lineTo(np.x, np.y);
          }
          this.visionGraphics.strokePath();
        }

        if (monk.currentRoutine) {
          for (const wp of monk.currentRoutine.waypoints) {
            if ((wp.floor ?? 0) !== this.currentFloor) continue;
            const wpIso = gridToIso(wp.gx, wp.gy);
            this.visionGraphics.lineStyle(1, fillColor, 0.7);
            this.visionGraphics.strokeEllipse(wpIso.x, wpIso.y, 12, 6);
          }
        }
      }
    }
  }

  private resolveCollisions(): void {
    const r = this.gameplay.player.collisionRadius;
    const minTx = Math.floor(this.playerGx - r) - 1;
    const maxTx = Math.floor(this.playerGx + r) + 1;
    const minTy = Math.floor(this.playerGy - r) - 1;
    const maxTy = Math.floor(this.playerGy + r) + 1;

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (!this.isTileSolid(this.currentFloor, tx, ty)) continue;

        const closestX = Phaser.Math.Clamp(this.playerGx, tx, tx + 1);
        const closestY = Phaser.Math.Clamp(this.playerGy, ty, ty + 1);

        const dx = this.playerGx - closestX;
        const dy = this.playerGy - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = r - dist;
            this.playerGx += (dx / dist) * overlap;
            this.playerGy += (dy / dist) * overlap;
          } else {
            const pushLeft = this.playerGx - tx;
            const pushRight = tx + 1 - this.playerGx;
            const pushTop = this.playerGy - ty;
            const pushBottom = ty + 1 - this.playerGy;
            const minPush = Math.min(pushLeft, pushRight, pushTop, pushBottom);
            if (minPush === pushLeft) this.playerGx = tx - r;
            else if (minPush === pushRight) this.playerGx = tx + 1 + r;
            else if (minPush === pushTop) this.playerGy = ty - r;
            else this.playerGy = ty + 1 + r;
          }
        }
      }
    }
  }

  private updateCamera(): void {
    // Mismo píxel de referencia que el recorte de primer plano, incluso en las escaleras.
    const x = Math.round(this.playerSprite.x);
    const y = Math.round(this.playerSprite.y) - 12;
    this.cameras.main.centerOn(x, y);
    this.libraryShade.update(this.currentFloor, x, y);
  }

  private readonly cutaway = new ForegroundCutaway();

  private updateOcclusion(dt: number): void {
    const { fadeSpeed } = this.gameplay.occlusion;
    const fs = this.getFloorState(this.currentFloor);
    const slot = this.lightingData.slots[this.slotIndex].id;
    fs.art?.update(this.playerGx, this.playerGy, this.isNightSlot(slot) || slot === 'visperas', dt, slot === 'visperas',
      slot === 'sexta', this.communityMonks().some(m => m.reading));
    const inGardens = fs.art && this.currentFloor === 0 &&
      (this.currentZoneId === 'jardin' || this.currentZoneId === 'huerto');
    const workers = inGardens ? new Map<Phaser.GameObjects.Image, {x: number; y: number}>() : undefined;
    const visibleMonks = this.communityMonks()
      .filter((m) => m.floor === this.currentFloor)
      .map((m) => ({
        depthKey: m.gx + m.gy, iso: gridToIso(m.gx, m.gy),
        tending: inGardens && m.gx < 24 && m.gy < 11 &&
          (m.activeWork === 'gardening' || m.activeWork === 'farming')
      }));

    for (const item of fs.occludables) {
      const itemDepthKey = item.gx + item.gy;
      let targetAlpha = 1;
      for (const m of visibleMonks) {
        if (itemDepthKey <= m.depthKey + 0.05) continue;
        const dx = Math.abs(m.iso.x - item.screenX);
        const dy = item.screenY - m.iso.y;
        const maxDx = item.occludeHalfWidth + 8;
        if (dx < maxDx && dy > -4 && dy < item.occludeHeight) {
          const t = 1 - dx / maxDx;
          // Los puestos junto a cocina y galería quedan detrás del siguiente tramo de muro.
          if (m.tending && item.gx >= 24 && item.occludeHeight === 98)
            workers?.set(item.sprite, m.iso);
          const base = Math.max(0.6, item.minAlpha ?? 0.6);
          targetAlpha = Math.min(targetAlpha, Phaser.Math.Linear(1, base, t * t * (3 - 2 * t)));
        }
      }
      item.currentAlpha = Phaser.Math.Linear(
        item.currentAlpha,
        targetAlpha,
        Math.min(1, dt * fadeSpeed)
      );
      item.sprite.setAlpha(item.currentAlpha * (fs.art?.doorOpacity(item.sprite) ?? 1));
    }
    this.cutaway.update(fs.foreground, this.playerSprite, fs.gate, this.gameplay.occlusion, workers);
  }

  private getCurrentSlotDurationSeconds(): number {
    const slot = this.lightingData.slots[this.slotIndex];
    const secPerHour = this.lightingData.secondsPerGameHour;
    return slot.durationHours * secPerHour;
  }

  private getCurrentGameHour(): number {
    const slot = this.lightingData.slots[this.slotIndex];
    const progress = Phaser.Math.Clamp(
      this.slotElapsed / this.getCurrentSlotDurationSeconds(),
      0,
      0.9999
    );
    return (slot.startHour + progress * slot.durationHours) % 24;
  }

  private getFormattedLiturgicalTime(): string {
    const totalHours = this.getCurrentGameHour();
    const totalMinutes = Math.floor((totalHours * 60) / 5) * 5;
    const hh = Math.floor(totalMinutes / 60) % 24;
    const mm = totalMinutes % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  private advanceLiturgicalClock(dt: number): void {
    if (this.autoAdvance) {
      this.slotElapsed += dt;
      if (this.slotElapsed >= this.getCurrentSlotDurationSeconds()) {
        this.slotElapsed = 0;
        this.setLiturgicalSlot((this.slotIndex + 1) % this.lightingData.slots.length, true, false);
      }
    }
  }

  private updateLiturgicalClock(dt: number, deltaMs: number, time: number): void {
    this.advanceLiturgicalClock(dt);
    const slot = this.lightingData.slots[this.slotIndex];
    const targetAmbient = Phaser.Display.Color.HexStringToColor(slot.ambientColor);
    const targetTint = Phaser.Display.Color.HexStringToColor(slot.tintColor);
    const t = Math.min(1, dt * this.lightingData.transitionSpeed);

    this.currentAmbient.r = Phaser.Math.Linear(this.currentAmbient.r, targetAmbient.red, t);
    this.currentAmbient.g = Phaser.Math.Linear(this.currentAmbient.g, targetAmbient.green, t);
    this.currentAmbient.b = Phaser.Math.Linear(this.currentAmbient.b, targetAmbient.blue, t);
    this.currentAmbient.a = Phaser.Math.Linear(this.currentAmbient.a, slot.ambientAlpha, t);

    this.currentTint.r = Phaser.Math.Linear(this.currentTint.r, targetTint.red, t);
    this.currentTint.g = Phaser.Math.Linear(this.currentTint.g, targetTint.green, t);
    this.currentTint.b = Phaser.Math.Linear(this.currentTint.b, targetTint.blue, t);
    this.currentTint.a = Phaser.Math.Linear(this.currentTint.a, slot.tintAlpha, t);

    this.currentTorchIntensity = Phaser.Math.Linear(
      this.currentTorchIntensity,
      slot.torchIntensity,
      t
    );

    this.flameAnimTimer += deltaMs;
    if (this.flameAnimTimer >= 190) {
      this.flameAnimTimer = 0;
      this.flameFrame = this.flameFrame === 0 ? 1 : 0;
    }

    const tintColor = Phaser.Display.Color.GetColor(
      Math.round(this.currentTint.r),
      Math.round(this.currentTint.g),
      Math.round(this.currentTint.b)
    );
    this.tintOverlay.setFillStyle(tintColor, this.currentTint.a);

    const cam = this.cameras.main;
    const zoom = cam.zoom || 2;
    const viewX = cam.scrollX + cam.width * 0.5 * (1 - 1 / zoom) - 4;
    const viewY = cam.scrollY + cam.height * 0.5 * (1 - 1 / zoom) - 4;
    this.lightMaskImage.setPosition(viewX, viewY);

    const ctx = this.lightMaskCanvas.getContext();
    const drawMask = this.currentAmbient.a > 0.01;
    const background = drawMask
      ? `rgba(${Math.round(this.currentAmbient.r)}, ${Math.round(
          this.currentAmbient.g
        )}, ${Math.round(this.currentAmbient.b)}, ${this.currentAmbient.a.toFixed(3)})`
      : '';
    let drawing = false;
    const beginMask = () => {
      drawing = true;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, this.lightMaskW * this.lightMaskScale, this.lightMaskH * this.lightMaskScale);
      ctx.setTransform(this.lightMaskScale, 0, 0, this.lightMaskScale, 0, 0);
      if (drawMask) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, this.lightMaskW, this.lightMaskH);
        ctx.globalCompositeOperation = 'destination-out';
      }
    };
    const visibleLight = (x: number, y: number, radius: number) =>
      drawMask && x - viewX + radius >= 0 && y - viewY + radius >= 0 &&
      x - viewX - radius <= this.lightMaskW && y - viewY - radius <= this.lightMaskH;

    const punchLight = (
      worldX: number,
      worldY: number,
      radius: number,
      strength: number,
      clipPoly?: { x: number; y: number }[]
    ) => {
      if (strength <= 0.02 || radius <= 2 || !visibleLight(worldX, worldY, radius)) return;
      if (!drawing) beginMask();
      const lx = worldX - viewX;
      const ly = worldY - viewY;
      const alpha = Math.min(1, strength);

      if (clipPoly && clipPoly.length >= 3 && this.lightTempCanvas) {
        const pad = 18;
        const boxSize = Math.ceil(radius * 2 + pad * 2);
        if (this.lightTempCanvas.width < boxSize || this.lightTempCanvas.height < boxSize) {
          this.lightTempCanvas.width = boxSize;
          this.lightTempCanvas.height = boxSize;
        }
        const tCtx = this.lightTempCanvas.getContext('2d');
        if (tCtx) {
          const cx = radius + pad;
          const cy = radius + pad;
          tCtx.setTransform(1, 0, 0, 1, 0, 0);
          tCtx.clearRect(0, 0, boxSize, boxSize);
          tCtx.save();
          tCtx.beginPath();
          tCtx.moveTo(clipPoly[0].x - worldX + cx, clipPoly[0].y - worldY + cy);
          for (let i = 1; i < clipPoly.length; i++) {
            tCtx.lineTo(clipPoly[i].x - worldX + cx, clipPoly[i].y - worldY + cy);
          }
          tCtx.closePath();
          tCtx.clip();
          const tGrad = tCtx.createRadialGradient(cx, cy, 4, cx, cy, radius);
          tGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
          tGrad.addColorStop(0.32, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`);
          tGrad.addColorStop(0.62, `rgba(255, 255, 255, ${(alpha * 0.32).toFixed(3)})`);
          tGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          tCtx.fillStyle = tGrad;
          tCtx.beginPath();
          tCtx.arc(cx, cy, radius, 0, Math.PI * 2);
          tCtx.fill();
          tCtx.restore();

          ctx.save();
          ctx.filter = 'blur(7px)';
          ctx.drawImage(
            this.lightTempCanvas,
            0,
            0,
            boxSize,
            boxSize,
            lx - cx,
            ly - cy,
            boxSize,
            boxSize
          );
          ctx.restore();

          // Corona cálida tenebrista recortada contra muros en la banda de transición
          const warmAlpha = Math.min(0.18, alpha * this.currentAmbient.a * 0.24);
          if (warmAlpha > 0.015) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            ctx.beginPath();
            ctx.moveTo(clipPoly[0].x - viewX, clipPoly[0].y - viewY);
            for (let i = 1; i < clipPoly.length; i++) {
              ctx.lineTo(clipPoly[i].x - viewX, clipPoly[i].y - viewY);
            }
            ctx.closePath();
            ctx.clip();
            const wGrad = ctx.createRadialGradient(lx, ly, radius * 0.22, lx, ly, radius * 0.96);
            wGrad.addColorStop(0, 'rgba(255, 178, 84, 0)');
            wGrad.addColorStop(0.48, `rgba(255, 152, 58, ${warmAlpha.toFixed(3)})`);
            wGrad.addColorStop(1, 'rgba(255, 130, 42, 0)');
            ctx.fillStyle = wGrad;
            ctx.beginPath();
            ctx.arc(lx, ly, radius * 0.96, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      } else {
        const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, radius);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.32, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`);
        grad.addColorStop(0.62, `rgba(255, 255, 255, ${(alpha * 0.32).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const fs = this.getFloorState(this.currentFloor);
    // 1. Luces fijas de la planta actual (con recorte real contra muros y estanterías altas)
    for (const torch of fs.torches) {
      const flicker =
        0.94 +
        0.06 *
          Math.sin(time * 0.008 + torch.flickerSeed) *
          Math.cos(time * 0.013 + torch.flickerSeed);
      const flameTex = `${torch.texPrefix}_${this.flameFrame}`;
      torch.flame.setTexture(flameTex);
      const wallAlpha = torch.kind === 'torch' ? (fs.art?.wallOpacity(torch.wallX, torch.gy) ?? 1) : 1;
      torch.flame.setVisible(this.currentTorchIntensity > 0.12 || torch.kind === 'candle');
      torch.flame.setAlpha(
        torch.kind === 'candle' ? 0.95 : wallAlpha * Phaser.Math.Clamp(this.currentTorchIntensity * 1.4, 0, 1)
      );

      const isAlwaysWarmFire =
        torch.id === 'hogar_cocina' ||
        torch.id === 'chimenea_hospederia' ||
        torch.id === 'brasero_cardenal';
      const baseIntensity = isAlwaysWarmFire
        ? Math.max(0.62, this.currentTorchIntensity)
        : this.currentTorchIntensity;
      const intensity = baseIntensity * flicker;
      const glowStrength = torch.id.startsWith('candelabro_altar')
        ? 0.14
        : torch.id === 'vela_calabozo'
          ? 0.12
          : isAlwaysWarmFire
            ? 0.30
            : torch.kind === 'candle'
              ? 0.20
              : 0.22;
      const effectiveRadius = torch.id === 'vela_calabozo' ? torch.radius * 0.52 : torch.radius * 0.64;
      torch.glow.setAlpha(wallAlpha * Math.min(0.36, intensity * glowStrength));
      torch.glow.setScale(((effectiveRadius * 1.18) / 128) * (0.95 + 0.05 * flicker));

      const radius = effectiveRadius * (0.95 + 0.05 * flicker);
      if (intensity > 0.04 && visibleLight(torch.worldX, torch.worldY, radius)) {
        if (!torch.cachedLightPoly) {
          const baseIso = gridToIso(torch.gx, torch.gy);
          const yShift = (torch.worldY - baseIso.y) * 0.45;
          torch.cachedLightPoly = this.computeLightClipPoly(
            this.currentFloor,
            torch.gx,
            torch.gy,
            effectiveRadius * 1.05,
            yShift
          );
        }
        punchLight(
          torch.worldX,
          torch.worldY,
          radius,
          intensity * 1.05,
          torch.cachedLightPoly
        );
      }
    }

    // 2. Faroles nocturnos de los monjes en esta planta (respetan muros y anaqueles)
    if (this.currentTorchIntensity > 0.2) {
      const npcRadius = this.stealth.npcLantern.radius * 0.68;
      for (const monk of this.communityMonks()) {
        if (monk.floor !== this.currentFloor || !monk.carriesActiveLantern) continue;
        const lp = monk.getLanternWorldPos();
        if (!visibleLight(lp.x, lp.y, npcRadius)) continue;
        const monkPoly = this.computeLightClipPoly(
          this.currentFloor,
          monk.gx,
          monk.gy,
          npcRadius * 1.05,
          -10
        );
        punchLight(
          lp.x,
          lp.y,
          npcRadius,
          this.currentTorchIntensity * 0.96,
          monkPoly
        );
      }
    }

    // 3. Candil portátil del protagonista (respetando muros y estanterías en la Biblioteca)
    this.lanternBlend = Phaser.Math.Linear(
      this.lanternBlend,
      this.lanternOn ? 1 : 0,
      Math.min(1, dt * 9)
    );
    const lanternFlicker = 0.95 + 0.05 * Math.sin(time * 0.011) * Math.cos(time * 0.017);
    this.lanternSprite.setVisible(this.lanternBlend > 0.05);
    this.lanternSprite.setAlpha(this.lanternBlend);
    this.lanternSprite.setTexture(`lantern_${this.flameFrame}`);

    const lanternRadius = this.gameplay.lantern?.radius ?? 118;
    const lanternGlowStrength = this.gameplay.lantern?.glowStrength ?? 0.3;
    const darknessFactor = Phaser.Math.Clamp(this.currentAmbient.a * 1.2, 0.18, 1);
    this.lanternGlow.setAlpha(
      this.lanternBlend * Math.min(0.20, lanternGlowStrength * 0.62) * darknessFactor * lanternFlicker
    );
    this.lanternGlow.setScale(((lanternRadius * 1.12) / 128) * (0.95 + 0.05 * lanternFlicker));

    if (this.lanternBlend > 0.02) {
      const playerLightPoly = this.computeLightClipPoly(
        this.currentFloor,
        this.playerGx,
        this.playerGy,
        lanternRadius * 1.05,
        -10
      );
      punchLight(
        this.lanternSprite.x,
        this.lanternSprite.y,
        lanternRadius * (0.95 + 0.05 * lanternFlicker),
        this.lanternBlend * 0.98,
        playerLightPoly
      );
    }

    // Contraste local de lectura en penumbra, sin añadir una fuente de luz al sigilo.
    const contrast = Math.max(0, this.currentAmbient.a - 0.55) * 0.8;
    punchLight(this.playerSprite.x, this.playerSprite.y - 14, 53, contrast);

    if (!drawing && this.uniformMask === background) return;
    this.uniformMask = drawing ? undefined : background;
    if (!drawing) beginMask();
    ctx.globalCompositeOperation = 'source-over';
    this.lightMaskCanvas.refresh();
  }

  /**
   * Calcula un polígono de visibilidad 2D en rejilla para recortar la luz contra muros y estanterías altas.
   */
  private computeLightClipPoly(
    floor: FloorId,
    originGx: number,
    originGy: number,
    radiusPx: number,
    yShiftPx: number
  ): { x: number; y: number }[] {
    const origin = this.getLightOrigin(floor, originGx, originGy);
    const rays = 120;
    const maxDist = Math.max(2.6, radiusPx / 22);
    const poly: { x: number; y: number }[] = [];
    for (let i = 0; i < rays; i++) {
      const angle = 2 * Math.PI * i / rays;
      const dx = Math.cos(angle) * maxDist;
      const dy = Math.sin(angle) * maxDist;
      const hit = firstBlockingFraction(origin, { gx: origin.gx + dx, gy: origin.gy + dy },
        (x, y) => this.blocksSight(floor, x, y));
      const scale = hit ?? 1;
      const pos = gridToIso(origin.gx + dx * scale, origin.gy + dy * scale);
      poly.push({ x: pos.x, y: pos.y + yShiftPx });
    }
    return poly;
  }

  private getLightOrigin(floor: FloorId, gx: number, gy: number): GridPoint {
    if (!this.blocksSight(floor, Math.floor(gx), Math.floor(gy))) return { gx, gy };
    const nudges = [[0, 0.72], [0.72, 0], [-0.72, 0], [0, -0.72], [0.6, 0.6], [-0.6, 0.6]];
    for (const [dx, dy] of nudges) {
      if (!this.blocksSight(floor, Math.floor(gx + dx), Math.floor(gy + dy))) {
        return { gx: gx + dx, gy: gy + dy };
      }
    }
    return { gx, gy };
  }

  private updateAmbientAtmosphere(dt: number, time: number): void {
    // 1. Reflejos coloreados y luminosidad de las vidrieras de la Iglesia según luz diurna
    const daylight = Phaser.Math.Clamp(1 - this.currentAmbient.a * 1.18, 0, 1);
    if (this.churchWindowSprites.length > 0) {
      const r = Math.round(Phaser.Math.Linear(48, 255, daylight));
      const g = Math.round(Phaser.Math.Linear(56, 255, daylight));
      const b = Math.round(Phaser.Math.Linear(78, 255, daylight));
      const winTint = Phaser.Display.Color.GetColor(r, g, b);
      for (const win of this.churchWindowSprites) {
        if (daylight > 0.85) {
          win.clearTint();
        } else {
          win.setTint(winTint);
        }
      }
    }
    if (this.stainedGlassRays) {
      this.stainedGlassRays.clear();
      if (!useC3 && this.currentFloor === 0 && daylight > 0.12) {
        for (const ray of this.churchWindowSpecs) {
          const p = gridToIso(ray.gx, ray.gy);
          // Halo suave exterior de la vidriera
          this.stainedGlassRays.fillStyle(ray.color, 0.10 * daylight);
          this.stainedGlassRays.beginPath();
          this.stainedGlassRays.moveTo(p.x - 14, p.y - 10);
          this.stainedGlassRays.lineTo(p.x + 14, p.y - 2);
          this.stainedGlassRays.lineTo(p.x + 4, p.y + 18);
          this.stainedGlassRays.lineTo(p.x - 24, p.y + 10);
          this.stainedGlassRays.closePath();
          this.stainedGlassRays.fillPath();

          // Cuatro paneles interiores proyectados en paralelogramos isométricos 2:1
          this.stainedGlassRays.fillStyle(ray.color, 0.17 * daylight);
          for (const [ox, oy] of [
            [-9, -3],
            [1, 0],
            [-13, 4],
            [-3, 7]
          ]) {
            this.stainedGlassRays.beginPath();
            this.stainedGlassRays.moveTo(p.x + ox, p.y + oy);
            this.stainedGlassRays.lineTo(p.x + ox + 8, p.y + oy + 2.5);
            this.stainedGlassRays.lineTo(p.x + ox + 4, p.y + oy + 7.5);
            this.stainedGlassRays.lineTo(p.x + ox - 4, p.y + oy + 5);
            this.stainedGlassRays.closePath();
            this.stainedGlassRays.fillPath();
          }
        }

        // Haces de luz diurna de los ventanales con vidrieras del Scriptorium
        const scriptBeams = [
          { gx: 57.5, gy: 2.5, color: 0x5298e8 },
          { gx: 60.5, gy: 2.5, color: 0xfae082 },
          { gx: 63.5, gy: 2.5, color: 0x5ec99d }
        ];
        for (const sb of scriptBeams) {
          const sp = gridToIso(sb.gx, sb.gy);
          this.stainedGlassRays.fillStyle(sb.color, 0.14 * daylight);
          this.stainedGlassRays.beginPath();
          this.stainedGlassRays.moveTo(sp.x - 28, sp.y - 12);
          this.stainedGlassRays.lineTo(sp.x + 28, sp.y + 8);
          this.stainedGlassRays.lineTo(sp.x + 8, sp.y + 34);
          this.stainedGlassRays.lineTo(sp.x - 44, sp.y + 14);
          this.stainedGlassRays.closePath();
          this.stainedGlassRays.fillPath();

          this.stainedGlassRays.fillStyle(0xfff0c4, 0.10 * daylight);
          this.stainedGlassRays.beginPath();
          this.stainedGlassRays.moveTo(sp.x - 18, sp.y - 8);
          this.stainedGlassRays.lineTo(sp.x + 18, sp.y + 6);
          this.stainedGlassRays.lineTo(sp.x + 4, sp.y + 26);
          this.stainedGlassRays.lineTo(sp.x - 30, sp.y + 10);
          this.stainedGlassRays.closePath();
          this.stainedGlassRays.fillPath();
        }
      }
    }

    // 2. Motas de polvo flotando en la luz y pavesas sutiles en antorchas encendidas
    if (this.ambientParticlesGraphics) {
      this.ambientParticlesGraphics.clear();
      const isDark = this.currentAmbient.a > 0.45;
      const moteColor = isDark ? 0xffc670 : 0xfff3cf;
      const moteAlphaBase = isDark ? 0.22 : 0.28;

      for (const m of this.ambientMotes) {
        if (m.floor !== this.currentFloor) continue;
        m.x += (m.vx + Math.sin(time * 0.001 + m.phase) * 2.2) * dt;
        m.y += m.vy * dt;
        if (m.y < m.baseY - 26 || Math.abs(m.x - m.baseX) > 28) {
          m.x = m.baseX + (Math.random() - 0.5) * 18;
          m.y = m.baseY + 12 + Math.random() * 10;
        }
        const pulse = 0.55 + 0.45 * Math.sin(time * 0.003 + m.phase);
        this.ambientParticlesGraphics.fillStyle(moteColor, moteAlphaBase * pulse);
        this.ambientParticlesGraphics.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
      }

      // Chispas ascendentes muy discretas sobre antorchas encendidas y hogar de cocinas
      const activeTorches = this.floorStates.get(this.currentFloor)?.torches ?? [];
      if (this.currentTorchIntensity > 0.35 || this.currentFloor === 1) {
        for (let i = 0; i < activeTorches.length; i++) {
          const torch = activeTorches[i];
          if (torch.kind !== 'torch' || !torch.flame.alpha) continue;
          if (this.currentTorchIntensity <= 0.35 && torch.id !== 'hogar_cocina') continue;
          const cycle = (time * 0.0009 + i * 0.37) % 1;
          const sx = torch.flame.x + Math.sin(cycle * 9 + i) * 3;
          const sy = torch.flame.y - 5 - cycle * 16;
          const alpha = (1 - cycle) * 0.55 * Math.max(0.6, this.currentTorchIntensity);
          this.ambientParticlesGraphics.fillStyle(0xffcb66, alpha);
          this.ambientParticlesGraphics.fillRect(Math.round(sx), Math.round(sy), 1.5, 1.5);
        }
      }

      // Copos de nieve invernal en exteriores de Planta Baja (Patio, Jardín, Huerto)
      if (!useC3 && this.currentFloor === 0) {
        // Agua centelleante y ondas animadas centradas en la pila de la Fuente del Jardín (gx=19, gy=5)
        const fIso = gridToIso(19, 5);
        const basinY = fIso.y - 15;
        const rippleCycle = (time * 0.0011) % 1;
        this.ambientParticlesGraphics.lineStyle(1, 0xc4e6f7, (1 - rippleCycle) * 0.52);
        this.ambientParticlesGraphics.strokeEllipse(
          fIso.x,
          basinY,
          10 + rippleCycle * 22,
          4 + rippleCycle * 9
        );
        // Gotas/chorros de agua cayendo desde el surtidor central hacia la pila
        for (let w = 0; w < 6; w++) {
          const wt = (time * 0.0022 + w * 0.166) % 1;
          const side = w % 2 === 0 ? 1 : -1;
          const wx = fIso.x + side * (2 + wt * 10);
          const wy = fIso.y - 35 + wt * wt * 20;
          this.ambientParticlesGraphics.fillStyle(0xdcf2ff, (1 - wt * 0.55) * 0.78);
          this.ambientParticlesGraphics.fillRect(Math.round(wx), Math.round(wy), 1.5, 1.5);
        }

        // Incienso tenue ascendiendo junto al Altar Mayor de la Iglesia
        const aIso = gridToIso(61.5, 21.4);
        for (let s = 0; s < 5; s++) {
          const st = (time * 0.00045 + s * 0.2) % 1;
          const ix = aIso.x + Math.sin(st * 6 + s * 1.4) * 5;
          const iy = aIso.y - 34 - st * 28;
          const ia = Math.sin(st * Math.PI) * 0.22;
          this.ambientParticlesGraphics.fillStyle(0xefe6d5, ia);
          this.ambientParticlesGraphics.fillCircle(ix, iy, 2 + st * 2.5);
        }

        // Niebla baja y fría sobre el Cementerio (x=1..9, y=18..26), sutil e inquietante
        const fogBaseAlpha = isDark ? 0.11 : 0.085;
        const fogColor = isDark ? 0x8ea8c4 : 0xc2d2e0;
        const fogPatches = [
          { gx: 3.0, gy: 19.5, w: 72, h: 24, speed: 0.00028 },
          { gx: 6.2, gy: 21.0, w: 84, h: 26, speed: 0.00022 },
          { gx: 3.5, gy: 23.0, w: 78, h: 24, speed: 0.00031 },
          { gx: 7.4, gy: 24.5, w: 68, h: 22, speed: 0.00025 },
          { gx: 5.0, gy: 25.5, w: 82, h: 25, speed: 0.0002 },
          { gx: 2.4, gy: 21.8, w: 62, h: 20, speed: 0.00027 }
        ];
        for (let f = 0; f < fogPatches.length; f++) {
          const fp = fogPatches[f];
          const driftX = Math.sin(time * fp.speed + f * 1.7) * 16;
          const driftY = Math.cos(time * fp.speed * 0.7 + f * 2.1) * 5;
          const pulse = 0.72 + 0.28 * Math.sin(time * 0.0006 + f * 1.3);
          const fPos = gridToIso(fp.gx, fp.gy);
          this.ambientParticlesGraphics.fillStyle(fogColor, fogBaseAlpha * pulse);
          this.ambientParticlesGraphics.fillEllipse(fPos.x + driftX, fPos.y - 4 + driftY, fp.w, fp.h);
          this.ambientParticlesGraphics.fillStyle(fogColor, fogBaseAlpha * 0.55 * pulse);
          this.ambientParticlesGraphics.fillEllipse(
            fPos.x + driftX * 0.6 + 10,
            fPos.y - 8 + driftY,
            fp.w * 0.65,
            fp.h * 0.65
          );
        }

        const snowZones = [
          { gx: 10, gy: 4.5 },
          { gx: 19, gy: 5.0 },
          { gx: 10, gy: 12.5 },
          { gx: 20, gy: 13.5 },
          { gx: 26, gy: 5.5 },
          { gx: 49, gy: 9.5 },
          { gx: 39, gy: 10.5 }
        ];
        const snowAlpha = isDark ? 0.16 : 0.56;
        const snowMainColor = isDark ? 0xb8cbe0 : 0xf2f7fc;
        const snowCrossColor = isDark ? 0x8ea6c2 : 0xd4e2f0;
        for (let i = 0; i < 42; i++) {
          const z = snowZones[i % snowZones.length];
          const phase = (time * 0.00018 + i * 0.137) % 1;
          const base = gridToIso(
            z.gx + ((i * 1.7) % 7) - 3.5,
            z.gy + ((i * 2.3) % 6) - 3.0
          );
          const fx = Math.round(base.x + Math.sin(time * 0.0012 + i * 1.9) * 14);
          const fy = Math.round(base.y - 75 + phase * 95);
          const isBig = i % 3 === 0;
          this.ambientParticlesGraphics.fillStyle(snowMainColor, snowAlpha);
          if (isBig) {
            this.ambientParticlesGraphics.fillRect(fx, fy, 3, 3);
            this.ambientParticlesGraphics.fillStyle(snowCrossColor, snowAlpha * 0.65);
            this.ambientParticlesGraphics.fillRect(fx + 1, fy - 1, 1, 5);
            this.ambientParticlesGraphics.fillRect(fx - 1, fy + 1, 5, 1);
          } else {
            this.ambientParticlesGraphics.fillRect(fx, fy, 2.5, 2.5);
          }
        }
      } else if (!useC3 && this.currentFloor === 1) {
        // Vapor cálido suave subiendo del caldero en Cocinas (gx=31.5, gy=11.4)
        const kIso = gridToIso(31.5, 11.4);
        for (let v = 0; v < 6; v++) {
          const vt = (time * 0.0007 + v * 0.166) % 1;
          const vx = kIso.x + Math.sin(vt * 7 + v * 1.3) * 4.5;
          const vy = kIso.y - 22 - vt * 26;
          const va = Math.sin(vt * Math.PI) * 0.28;
          this.ambientParticlesGraphics.fillStyle(0xf5ece0, va);
          this.ambientParticlesGraphics.fillCircle(vx, vy, 2 + vt * 3);
        }
      }

      // Micro-efectos de trabajo activo de los monjes (Jardinero, Hortelano, Mozo, Boticario, Iglesia)
      const monks = this.communityMonks();
      for (let mIdx = 0; mIdx < monks.length; mIdx++) {
        const monk = monks[mIdx];
        if (monk.floor !== this.currentFloor || monk.activeWork === 'idle') continue;
        const mIso = gridToIso(monk.gx, monk.gy);

        if (monk.activeWork === 'gardening') {
          // Hojitas verdes podadas cayendo alrededor del Jardinero
          for (let k = 0; k < 3; k++) {
            const kt = (time * 0.0011 + k * 0.33 + mIdx * 0.17) % 1;
            const lx = mIso.x + Math.sin(kt * 6 + k * 2) * 9;
            const ly = mIso.y - 18 + kt * 18;
            this.ambientParticlesGraphics.fillStyle(k % 2 === 0 ? 0x6ba84a : 0x4b7d34, (1 - kt) * 0.85);
            this.ambientParticlesGraphics.fillRect(Math.round(lx), Math.round(ly), 2, 1.5);
          }
        } else if (monk.activeWork === 'farming') {
          // Motas de tierra labrada saltando al cavar el Hortelano
          for (let k = 0; k < 3; k++) {
            const kt = (time * 0.0015 + k * 0.33) % 1;
            const arc = Math.sin(kt * Math.PI);
            const sx = mIso.x + (k - 1) * 7 + kt * 5;
            const sy = mIso.y - 4 - arc * 9;
            this.ambientParticlesGraphics.fillStyle(k % 2 === 0 ? 0x5c4028 : 0x825d3b, (1 - kt * 0.5) * 0.85);
            this.ambientParticlesGraphics.fillRect(Math.round(sx), Math.round(sy), 2, 2);
          }
        } else if (monk.activeWork === 'stables') {
          // Briznas doradas de paja flotando mientras trabaja el Mozo de cuadras
          for (let k = 0; k < 3; k++) {
            const kt = (time * 0.0012 + k * 0.33) % 1;
            const px = mIso.x + Math.sin(kt * 5 + k * 2.1) * 10;
            const py = mIso.y - 15 + kt * 14;
            this.ambientParticlesGraphics.fillStyle(0xd9b252, (1 - kt * 0.4) * 0.8);
            this.ambientParticlesGraphics.fillRect(Math.round(px), Math.round(py), 3, 1);
          }
        } else if (monk.activeWork === 'apothecary') {
          // Burbujitas esmeralda/ámbar tenues en la Botica
          for (let k = 0; k < 2; k++) {
            const kt = (time * 0.0009 + k * 0.5) % 1;
            const bx = mIso.x + Math.sin(kt * 6 + k) * 5;
            const by = mIso.y - 16 - kt * 14;
            this.ambientParticlesGraphics.fillStyle(k === 0 ? 0x7ae896 : 0xf2c265, Math.sin(kt * Math.PI) * 0.65);
            this.ambientParticlesGraphics.fillCircle(bx, by, 1.5);
          }
        } else if (monk.activeWork === 'illuminating') {
          // Destellos muy tenues de pan de oro y bermellón junto al Iluminador
          for (let k = 0; k < 2; k++) {
            const kt = (time * 0.001 + k * 0.5) % 1;
            const ix = mIso.x + Math.sin(kt * 6 + k * 2) * 6;
            const iy = mIso.y - 16 - kt * 10;
            this.ambientParticlesGraphics.fillStyle(
              k === 0 ? 0xf5d061 : 0xd9483b,
              Math.sin(kt * Math.PI) * 0.65
            );
            this.ambientParticlesGraphics.fillRect(Math.round(ix), Math.round(iy), 2, 2);
          }
        } else if (monk.activeWork === 'cataloging') {
          // Motitas de polvo de pergamino al revisar anaqueles el Bibliotecario
          for (let k = 0; k < 2; k++) {
            const kt = (time * 0.0007 + k * 0.5) % 1;
            const cx = mIso.x + Math.sin(kt * 5 + k) * 7;
            const cy = mIso.y - 20 - kt * 12;
            this.ambientParticlesGraphics.fillStyle(0xe8dec5, Math.sin(kt * Math.PI) * 0.45);
            this.ambientParticlesGraphics.fillRect(Math.round(cx), Math.round(cy), 1.5, 1.5);
          }
        } else if (monk.activeWork === 'inspecting' && !isDark) {
          // Pequeño destello dorado en las llaves del Celador al inspeccionar
          const kt = (time * 0.0012) % 1;
          if (kt < 0.35) {
            this.ambientParticlesGraphics.fillStyle(0xffe48a, (1 - kt / 0.35) * 0.75);
            this.ambientParticlesGraphics.fillRect(Math.round(mIso.x + 8), Math.round(mIso.y - 18), 2, 2);
          }
        } else if (monk.activeWork === 'praying' && !isDark) {
          // Tenues notas/partículas doradas de canto gregoriano en la Iglesia
          const nt = (time * 0.0006 + mIdx * 0.29) % 1;
          const nx = mIso.x + Math.sin(nt * 5 + mIdx) * 5;
          const ny = mIso.y - 36 - nt * 18;
          this.ambientParticlesGraphics.fillStyle(0xf5d98c, Math.sin(nt * Math.PI) * 0.55);
          this.ambientParticlesGraphics.fillRect(Math.round(nx), Math.round(ny), 2, 2);
          this.ambientParticlesGraphics.fillRect(Math.round(nx) + 1, Math.round(ny) - 3, 1, 3);
        }
      }
    }
  }

  private applyLightingImmediate(index: number): void {
    this.slotIndex = index;
    const slot = this.lightingData.slots[index];
    const amb = Phaser.Display.Color.HexStringToColor(slot.ambientColor);
    const tint = Phaser.Display.Color.HexStringToColor(slot.tintColor);
    this.currentAmbient = { r: amb.red, g: amb.green, b: amb.blue, a: slot.ambientAlpha };
    this.currentTint = { r: tint.red, g: tint.green, b: tint.blue, a: slot.tintAlpha };
    this.currentTorchIntensity = slot.torchIntensity;
  }

  private updateTargetMarker(dt: number): void {
    this.targetMarker.clear();
    if (!this.targetMarkerPos) {
      this.targetMarkerAlpha = Math.max(0, this.targetMarkerAlpha - dt * 3);
      return;
    }

    const dist = Math.hypot(
      this.targetMarkerPos.gx - this.playerGx,
      this.targetMarkerPos.gy - this.playerGy
    );
    if (dist < 0.16 && this.activePath.length === 0) {
      this.targetMarkerPos = null;
      return;
    }

    const pos = gridToIso(this.targetMarkerPos.gx, this.targetMarkerPos.gy);
    this.targetMarker.lineStyle(1.5, 0xf2cf7e, 0.85);
    this.targetMarker.strokeEllipse(pos.x, pos.y, 18, 9);
    this.targetMarker.fillStyle(0xf2cf7e, 0.25);
    this.targetMarker.fillEllipse(pos.x, pos.y, 10, 5);
  }

  private updateZoneDetection(playDoorSound = true): void {
    const prevZoneId = this.currentZoneId;
    const fs = this.getFloorState(this.currentFloor);
    const zone = zoneAt(fs.data, this.playerGx, this.playerGy);
    const nextId = zone?.id ?? prevZoneId;
    const nextLabel = zone?.label ?? this.currentZoneLabel;

    if (playDoorSound && prevZoneId !== nextId) {
      const crossedDoor = fs.data.doors.some(
        (d) =>
          (d.zoneA === prevZoneId && d.zoneB === nextId) ||
          (d.zoneB === prevZoneId && d.zoneA === nextId) ||
          (prevZoneId === 'scriptorium' && nextId.startsWith('biblioteca')) ||
          (nextId === 'scriptorium' && prevZoneId.startsWith('biblioteca'))
      );
      if (crossedDoor) {
        this.audio.play('puerta_madera');
      }
    }

    this.currentZoneId = nextId;
    this.currentZoneLabel = nextLabel;
  }

  private renderDebugOverlay(): void {
    this.debugGraphics.clear();
    if (!this.showCollisions) return;

    const fs = this.getFloorState(this.currentFloor);
    const { width, height, floorRows, structureRows } = fs.data;

    for (let gy = 0; gy < height; gy++) {
      for (let gx = 0; gx < width; gx++) {
        const fc = floorRows[gy]?.[gx] ?? '.';
        const sc = structureRows[gy]?.[gx] ?? '.';
        if (fc === '.' && sc === '.') continue;
        if (!fs.solidGrid[gy][gx]) continue;

        const pTop = gridToIso(gx, gy);
        const pRight = gridToIso(gx + 1, gy);
        const pBottom = gridToIso(gx + 1, gy + 1);
        const pLeft = gridToIso(gx, gy + 1);

        const blocksSight = fs.sightBlockingGrid[gy][gx];
        this.debugGraphics.lineStyle(1, blocksSight ? 0xff5a5a : 0xffb84d, 0.85);
        this.debugGraphics.fillStyle(blocksSight ? 0xff4242 : 0xff9f2e, 0.18);
        this.debugGraphics.beginPath();
        this.debugGraphics.moveTo(pTop.x, pTop.y);
        this.debugGraphics.lineTo(pRight.x, pRight.y);
        this.debugGraphics.lineTo(pBottom.x, pBottom.y);
        this.debugGraphics.lineTo(pLeft.x, pLeft.y);
        this.debugGraphics.closePath();
        this.debugGraphics.fillPath();
        this.debugGraphics.strokePath();
      }
    }

    const pIso = gridToIso(this.playerGx, this.playerGy);
    const r = this.gameplay.player.collisionRadius;
    this.debugGraphics.lineStyle(1.5, 0x5eff9a, 0.95);
    this.debugGraphics.strokeEllipse(pIso.x, pIso.y, r * 64, r * 32);

    if (this.activePath.length > 0) {
      this.debugGraphics.lineStyle(1.5, 0x6cd4ff, 0.9);
      this.debugGraphics.beginPath();
      this.debugGraphics.moveTo(pIso.x, pIso.y);
      for (const node of this.activePath) {
        const np = gridToIso(node.gx, node.gy);
        this.debugGraphics.lineTo(np.x, np.y);
      }
      this.debugGraphics.strokePath();
    }
  }

  private applyZoom(width: number, height: number): void {
    this.cameras.main.setZoom(cameraZoom(width, height, this.zoomLevel, this.gameplay.camera));
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    const h = gameSize.height;
    this.applyZoom(w, h);
    this.updateCamera();
    if (this.tintOverlay) {
      this.tintOverlay.setPosition(w / 2, h / 2);
      this.tintOverlay.setSize(w, h);
    }
    if (this.lightMaskCanvas) {
      const zoom = this.cameras.main.zoom || 2;
      this.lightMaskW = Math.max(64, Math.ceil(w / zoom) + 8);
      this.lightMaskH = Math.max(64, Math.ceil(h / zoom) + 8);
      this.uniformMask = undefined;
      this.lightMaskCanvas.setSize(
        this.lightMaskW * this.lightMaskScale,
        this.lightMaskH * this.lightMaskScale
      );
      if (this.lightMaskImage) {
        this.lightMaskImage.setDisplaySize(this.lightMaskW, this.lightMaskH);
      }
    }
  }

  // --- API para el HUD y Panel de pruebas ---

  public setLiturgicalSlot(
    index: number,
    playBell = true,
    instantPlaceMonks = true,
    preservePlayerState = false,
    elapsed = 0
  ): void {
    const safeIndex =
      ((index % this.lightingData.slots.length) + this.lightingData.slots.length) %
      this.lightingData.slots.length;
    this.slotIndex = safeIndex;
    this.slotElapsed = Phaser.Math.Clamp(elapsed, 0, this.getCurrentSlotDurationSeconds());
    const slotId = this.lightingData.slots[safeIndex].id;
    if (!preservePlayerState) {
      const fatigue = this.gameplay.fatigue;
      this.playerRest = Math.max(0, this.playerRest - (this.isNightSlot(slotId) ? fatigue.nightCost : fatigue.dayCost));
    }
    const currentHour = this.getCurrentGameHour();
    for (const monk of this.monks) {
      // Durante una escolta cambia la agenda, pero se conserva el camino en curso.
      monk.setSlot(slotId, instantPlaceMonks && monk !== this.escortMonk, currentHour);
    }
    // La ruta técnica no pertenece a ninguna agenda narrativa: conserva su tramo al cambiar la hora.
    this.pilotMonk?.resetAlert();
    this.updateDoorLocks(0);
    if (playBell) {
      this.audio.play('campana_hora');
    }
    this.emitHudSnapshot();
  }

  public advanceLiturgicalSlot(): void {
    if (this.escortMonk || this.modalOpen || this.stairTransitionActive) return;
    this.setLiturgicalSlot(this.slotIndex + 1, true, false);
  }

  public toggleAutoAdvance(): boolean {
    if (this.escortMonk) return this.autoAdvance;
    this.autoAdvance = !this.autoAdvance;
    this.emitHudSnapshot();
    return this.autoAdvance;
  }

  public setShowCollisions(show: boolean): void {
    this.showCollisions = show;
  }

  public setShowVisionDebug(show: boolean): void {
    this.showVisionDebug = show;
  }

  public setShowLabels(show: boolean): void {
    this.showLabels = show;
    for (const fs of this.floorStates.values()) {
      const active = fs.data.id === this.currentFloor;
      for (const label of fs.zoneLabels) {
        label.setVisible(active && this.showLabels);
      }
    }
    for (const monk of this.communityMonks()) {
      monk.setLabelsVisible(this.showLabels);
    }
  }

  public getKeyboardMode(): KeyboardMoveMode {
    return this.keyboardMode;
  }

  public setKeyboardMode(mode: KeyboardMoveMode): void {
    this.keyboardMode = mode;
    this.audio.play('interaccion');
  }

  public isAutoApproachClick(): boolean {
    return this.autoApproachClick;
  }

  public setAutoApproachClick(enabled: boolean): void {
    this.autoApproachClick = enabled;
    this.audio.play('interaccion');
  }

  public toggleLantern(): boolean {
    if (this.escortMonk) return this.lanternOn;
    this.lanternOn = !this.lanternOn;
    this.audio.play('interaccion');
    this.emitHudSnapshot();
    return this.lanternOn;
  }

  public isLanternOn(): boolean {
    return this.lanternOn;
  }

  public isEscortInProgress(): boolean {
    return this.escortMonk !== null;
  }

  private cancelActiveEscort(): void {
    if (this.escortMonk) {
      this.escortMonk.resetAlert();
      this.escortMonk.setSlot(this.lightingData.slots[this.slotIndex].id, false);
      this.escortMonk = null;
    }
    this.escortPlayerPath = [];
    this.escortElapsed = 0;
    this.escortPhase = 'to_cell';
    this.pendingNightEscortMonkId = null;
  }

  public setFloorDebug(floor: FloorId): void {
    if (this.currentFloor === floor) return;
    const fs = this.floorStates.get(floor);
    if (!fs) return;
    const entry = fs.data.debugEntry ?? fs.data.zones.find((zone) => this.mapData.teleports[zone.id])?.id;
    if (entry && this.mapData.teleports[entry]) {
      this.teleportTo(entry);
      return;
    }
    const { width, height } = fs.data;
    for (let gy = 0; gy < height; gy++) for (let gx = 0; gx < width; gx++) {
      if (!this.isTileWalkable(floor, gx, gy)) continue;
      this.switchFloor(floor, gx + 0.5, gy + 0.5, false);
      return;
    }
  }

  public teleportTo(zoneKey: string): void {
    const tp = this.mapData.teleports?.[zoneKey];
    if (!tp) return;
    this.cancelActiveEscort();
    this.switchFloor(tp.floor, tp.gx, tp.gy, false);
    this.audio.play('interaccion');
  }

  public resetSuspicion(): void {
    this.globalSuspicion = 0;
    this.cancelActiveEscort();
    this.escortCooldown = 0;
    this.alertMessage = '';
    this.alertMessageTimer = 0;
    for (const monk of this.communityMonks()) {
      monk.resetAlert();
    }
    this.audio.play('interaccion');
    this.emitHudSnapshot();
  }

  public unlockAllClues(): void {
    this.mystery.unlockAllClues(false);
    this.audio.play('pagina_pergamino');
    this.alertMessage = 'Pistas materiales anotadas. Los testimonios se obtienen hablando con los hermanos.';
    this.alertMessageTimer = 3.2;
    this.emitHudSnapshot();
  }

  private hasDeductionAccess(group: DoorLockGroup): boolean {
    if (group.legacySealed) return false;
    const access = group.deductionAccess;
    return !!access && (this.libraryDebugUnlocked ||
      access.requiredAnyClueIds.some((id) => this.mystery.isDiscovered(id)));
  }

  public setLibraryDebugUnlocked(unlocked: boolean): void {
    this.libraryDebugUnlocked = unlocked;
    this.syncLibraryDoorState(true);
    this.emitHudSnapshot();
  }

  private syncLibraryDoorState(announce: boolean): void {
    const group = this.doorLockGroups.find((door) => door.deductionAccess);
    if (!group?.deductionAccess) return;
    const unlocked = this.hasDeductionAccess(group);
    this.updateDoorLock(group, 0, this.isNightSlot(this.lightingData.slots[this.slotIndex].id), announce);
    if (announce && unlocked && !this.wasLibraryUnlocked) {
      this.alertMessage = group.deductionAccess.unlockedMessage;
      this.alertMessageTimer = 5.0;
    }
    this.wasLibraryUnlocked = unlocked;
  }

  // ───────────────────────── A.6.7 · Mecanismo del estante sur ─────────────────────────
  public isMechanismArmed(): boolean {
    return this.mechanism.armed;
  }

  public getMechanismState(): MechanismState {
    return { ...this.mechanism };
  }

  public isTrialPlanVisible(): boolean {
    return this.mechanism.armed;
  }

  /** El plano de fábrica sólo se expone desde F1 o con el estado de ensayo; mirarlo no toca el estado. */
  public revealTrialPlan(): void {
    // La exposición desde F1 vive en el modal y en su paso al cuaderno; no se persiste.
  }

  /** Enlaces que el jugador puede recorrer ahora: públicos + secretos sólo si la boca está abierta. */
  private playerStairLinks(): StairLink[] {
    const secret = enlacesSecretosActivos(this.mechanism) ? (this.mapData.gatedLinks ?? []) : [];
    return [...this.mapData.stairs, ...secret];
  }

  private gateWallSprite(): Phaser.GameObjects.Image | undefined {
    const cfg = this.mapData.mechanism;
    if (!cfg) return undefined;
    const fs = this.getFloorState(cfg.gate.floor);
    return fs.occludables.find((item) => Math.abs(item.gx - (cfg.gate.gx + 0.5)) < 1e-6 &&
      Math.abs(item.gy - (cfg.gate.gy + 0.5)) < 1e-6 && item.sprite.texture.key !== 'c3_camara_cancela')?.sprite;
  }

  /** Sincroniza rejillas y visibilidad con el estado lógico. Sin estado no hay mecanismo. */
  private applyMechanismState(animate: boolean): void {
    const cfg = this.mapData.mechanism;
    if (!cfg) return;
    const shelfOpen = enlacesSecretosActivos(this.mechanism);
    const gateOpen = this.mechanism.shelfOpen && this.mechanism.gateOpen;
    const fs5 = this.getFloorState(cfg.shelf.floor);
    fs5.walkableGrid[cfg.shelf.gy][cfg.shelf.gx] = shelfOpen;
    fs5.solidGrid[cfg.shelf.gy][cfg.shelf.gx] = !shelfOpen;
    const fs6 = this.getFloorState(cfg.gate.floor);
    fs6.walkableGrid[cfg.gate.gy][cfg.gate.gx] = gateOpen;
    fs6.solidGrid[cfg.gate.gy][cfg.gate.gx] = !gateOpen;
    const art5 = fs5.art;
    if (art5?.shelfLeaf) {
      const p = gridToIso(cfg.shelf.anchorGx, cfg.shelf.anchorGy);
      art5.shelfLeaf.setX(p.x - 34).setAlpha(1);
      art5.shelfOpening?.setAlpha(1);
    }
    this.applyMechanismVisuals();
    if (animate && shelfOpen && art5?.shelfLeaf) {
      const p = gridToIso(cfg.shelf.anchorGx, cfg.shelf.anchorGy);
      art5.shelfLeaf.setX(p.x).setAlpha(0.25);
      if (art5.shelfOpening) art5.shelfOpening.setAlpha(0.35);
      this.tweens.add({
        targets: art5.shelfLeaf, x: p.x - 34, alpha: 1, duration: 420, ease: 'Sine.easeOut'
      });
      if (art5.shelfOpening) {
        this.tweens.add({ targets: art5.shelfOpening, alpha: 1, duration: 300, ease: 'Sine.easeOut' });
      }
    }
  }

  /** Oculta o muestra las piezas del mecanismo sin estropear el estado aprobado en reposo. */
  private applyMechanismVisuals(): void {
    const cfg = this.mapData.mechanism;
    if (!cfg) return;
    const shelfOpen = enlacesSecretosActivos(this.mechanism);
    const gateOpen = this.mechanism.shelfOpen && this.mechanism.gateOpen;
    const on5 = this.currentFloor === cfg.shelf.floor;
    const art5 = this.getFloorState(cfg.shelf.floor).art;
    art5?.shelfClosed?.setVisible(on5 && !shelfOpen);
    art5?.shelfOpening?.setVisible(on5 && shelfOpen);
    art5?.shelfLeaf?.setVisible(on5 && shelfOpen);
    const on6 = this.currentFloor === cfg.gate.floor;
    const art6 = this.getFloorState(cfg.gate.floor).art;
    art6?.cryptGate?.setVisible(on6 && !gateOpen);
    art6?.cryptGateOpen?.setVisible(on6 && gateOpen);
    art6?.cryptLatch?.setVisible(on6);
    this.gateWallSprite()?.setVisible(on6 && !gateOpen);
  }

  private sealMechanismAndEvacuate(): boolean {
    this.mechanism = sealMechanism();
    this.applyMechanismState(false);
    const cfg = this.mapData.mechanism;
    let evacuated = false;
    if (cfg) {
      const onChamber = this.currentFloor === cfg.gate.floor;
      const onShelfTile = this.currentFloor === cfg.shelf.floor &&
        Math.floor(this.playerGx) === cfg.shelf.gx && Math.floor(this.playerGy) === cfg.shelf.gy;
      if (onChamber || onShelfTile) {
        // Nunca dejar al jugador dentro de una pieza que acaba de sellarse.
        this.switchFloor(cfg.shelf.floor, cfg.shelf.anchorGx, cfg.shelf.anchorGy - 1, false);
        this.stairAutoRearmNeeded = true;
        evacuated = true;
      }
    }
    return evacuated;
  }

  /** F1 · arma o desarma el estado explícito de ensayo. Desarmar reinicia el sello. */
  public setMechanismTrialArmed(armed: boolean): void {
    if (armed) {
      this.mechanism = armMechanism(this.mechanism);
      this.applyMechanismState(false);
      this.alertMessage = 'Ensayo: mecanismo armado (folio y cifra interpretados). El estante sur admite ya el gesto provisional.';
    } else {
      const evacuated = this.sealMechanismAndEvacuate();
      this.alertMessage = evacuated
        ? 'Ensayo: mecanismo desarmado. El sello vuelve a estar cerrado y recuperas el Observatorio.'
        : 'Ensayo: mecanismo desarmado. El sello vuelve a estar cerrado.';
    }
    this.alertMessageTimer = 5.0;
    this.audio.play('interaccion');
    this.stairAutoRearmNeeded = true;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  /** F1 · reinicia el sello por completo (estado de ensayo desarmado). */
  public resetMechanismSeal(): void {
    const evacuated = this.sealMechanismAndEvacuate();
    this.alertMessage = evacuated
      ? 'Ensayo: sello reiniciado. El mecanismo queda desarmado y recuperas el Observatorio.'
      : 'Ensayo: sello reiniciado. El mecanismo queda desarmado y cerrado.';
    this.alertMessageTimer = 4.6;
    this.audio.play('interaccion');
    this.stairAutoRearmNeeded = true;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  /** Gesto provisional de ensayo: E ante el estante sur cuando el mecanismo está armado. */
  private accionarEstanteSur(): void {
    if (!canAccionarEstante(this.mechanism)) return;
    this.mechanism = accionarEstante(this.mechanism);
    this.applyMechanismState(true);
    this.audio.play('puerta_madera');
    this.alertMessage = 'Ensayo (gesto provisional): la hoja encajada en el muro cede y deja a la vista la boca de la escalera.';
    this.alertMessageTimer = 5.4;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  private abrirCancelaDeHierro(): void {
    if (!this.mechanism.shelfOpen || this.mechanism.gateOpen) return;
    this.mechanism = abrirCancelaDesdeDescanso(this.mechanism);
    this.applyMechanismState(false);
    this.audio.play('puerta_madera');
    this.alertMessage = 'Corres la cancela de hierro desde el descanso de la escalera.';
    this.alertMessageTimer = 4.0;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  private correrPestilloInterior(): void {
    if (!this.mechanism.shelfOpen) return;
    const already = this.mechanism.gateOpen && this.mechanism.gateLatched;
    this.mechanism = correrPestilloInterior(this.mechanism);
    this.applyMechanismState(false);
    this.audio.play('puerta_madera');
    this.alertMessage = already
      ? 'El pestillo interior ya está corrido: la cancela sigue abierta.'
      : 'Corres el pestillo interior: la cancela de hierro queda abierta para volver.';
    this.alertMessageTimer = 4.0;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  /** La cancela abierta desde el descanso se cierra al entrar en la nave; el pestillo la libera. */
  private updateMechanism(): void {
    const cfg = this.mapData.mechanism;
    if (!cfg || !this.mechanism.shelfOpen) return;
    if (this.currentFloor !== cfg.gate.floor) return;
    const gateX = cfg.gate.gx + 0.5, gateY = cfg.gate.gy + 0.5;
    const dist = Math.hypot(this.playerGx - gateX, this.playerGy - gateY);
    if (debeCerrarseCancela(this.mechanism, this.currentZoneId === 'torre_camara_seshat', dist)) {
      this.mechanism = cerrarCancela(this.mechanism);
      this.applyMechanismState(false);
      this.audio.play('puerta_madera');
      this.alertMessage = 'La cancela se cierra a tu espalda. Para volver, corre el pestillo interior del muro.';
      this.alertMessageTimer = 4.6;
      this.saveToSlot('auto', false);
    } else if (this.currentZoneId === 'torre_escalera_secreta' && this.mechanism.gateLatched) {
      this.mechanism = soltarPestilloEnEscalera(this.mechanism);
    }
  }

  /** Candidatos de ensayo alcanzables, con la misma regla de distancia que el resto. */
  private nearbyMechanismCandidates(): Array<{ interaction: NearbyInteraction; distance: number }> {
    const cfg = this.mapData.mechanism;
    if (!cfg || !useC3) return [];
    const found: Array<{ interaction: NearbyInteraction; distance: number }> = [];
    if (this.currentFloor === cfg.shelf.floor && canAccionarEstante(this.mechanism)) {
      const d = Math.hypot(this.playerGx - cfg.shelf.anchorGx, this.playerGy - cfg.shelf.anchorGy);
      if (d < 1.9 && this.canReach({ floor: cfg.shelf.floor, gx: cfg.shelf.anchorGx, gy: cfg.shelf.anchorGy }, 1.9, 'stair')) {
        found.push({
          interaction: { kind: 'mechanism_shelf', id: 'mecanismo_estante_sur', label: 'Accionar el estante sur · ensayo (gesto provisional)' },
          distance: d
        });
      }
    }
    if (this.currentFloor === cfg.gate.floor && this.mechanism.shelfOpen) {
      const gx = cfg.gate.gx + 0.5, gy = cfg.gate.gy + 0.5;
      if (!this.mechanism.gateOpen && this.currentZoneId === 'torre_escalera_secreta') {
        const d = Math.hypot(this.playerGx - gx, this.playerGy - gy);
        if (d < 1.9 && this.canReach({ floor: cfg.gate.floor, gx, gy }, 1.9, 'stair')) {
          found.push({
            interaction: { kind: 'mechanism_gate', id: 'mecanismo_cancela_camara', label: 'Correr la cancela de hierro' },
            distance: d
          });
        }
      }
      if (this.currentZoneId === 'torre_camara_seshat') {
        const d = Math.hypot(this.playerGx - cfg.latch.gx, this.playerGy - cfg.latch.gy);
        if (d < 1.9 && this.canReach({ floor: cfg.latch.floor, gx: cfg.latch.gx, gy: cfg.latch.gy }, 1.9, 'stair')) {
          const label = this.mechanism.gateOpen && this.mechanism.gateLatched
            ? 'Pestillo interior · ya corrido'
            : this.mechanism.gateOpen ? 'Pestillo interior' : 'Correr el pestillo interior';
          found.push({
            interaction: { kind: 'mechanism_latch', id: 'mecanismo_pestillo_camara', label },
            distance: d
          });
        }
      }
    }
    return found;
  }

  public resetCase(): void {
    this.mystery.resetCase();
    this.libraryDebugUnlocked = false;
    this.playerRest = 100;
    this.sealMechanismAndEvacuate();
    this.syncLibraryDoorState(false);
    this.resetSuspicion();
    this.alertMessage = 'Caso reiniciado: cuaderno vacío, Archivo reservado sellado y sospecha al 0%.';
    this.alertMessageTimer = 3.0;
    this.emitHudSnapshot();
  }

  public combineClues(idA: string, idB: string): CombineResult {
    const res = this.mystery.combineEntries(idA, idB);
    if (res.ok && !res.alreadyUnlocked) {
      this.audio.play('deduccion_ok');
      this.syncLibraryDoorState(true);
      this.saveToSlot('auto');
    } else {
      this.audio.play('interaccion');
    }
    this.emitHudSnapshot();
    return res;
  }

  public triggerNearbyInteraction(): void {
    if (this.escortMonk || this.modalOpen || this.stairTransitionActive) return;
    this.updateNearbyInteraction();
    if (!this.nearbyInteraction) return;

    if (this.nearbyInteraction.kind === 'stairs') {
      const stair = this.playerStairLinks().find((s) => s.id === this.nearbyInteraction?.id);
      if (stair) {
        this.interactWithStair(stair);
      }
      return;
    }

    if (this.nearbyInteraction.kind === 'bed') {
      this.restInBed();
      return;
    }

    if (this.nearbyInteraction.kind === 'door_lock') {
      const grp = this.doorLockGroups.find((g) => g.id === this.nearbyInteraction?.id);
      if (grp) this.interactWithDoor(grp);
      return;
    }

    if (this.nearbyInteraction.kind === 'mechanism_shelf') {
      this.accionarEstanteSur();
      return;
    }
    if (this.nearbyInteraction.kind === 'mechanism_gate') {
      this.abrirCancelaDeHierro();
      return;
    }
    if (this.nearbyInteraction.kind === 'mechanism_latch') {
      this.correrPestilloInterior();
      return;
    }

    if (this.nearbyInteraction.kind === 'clue') {
      const clue = this.mystery.getInspectables().find((c) => c.id === this.nearbyInteraction?.id);
      if (clue) {
        this.inspectClue(clue);
      }
    } else if (this.nearbyInteraction.kind === 'readable') {
      this.readProp(this.nearbyInteraction.id);
    } else if (this.nearbyInteraction.kind === 'monk') {
      this.interactWithMonk(this.nearbyInteraction.id);
    }
  }

  private readProp(id: string): void {
    const prop: ReadableProp | undefined = this.getFloorState(this.currentFloor).data.readables
      ?.find((item) => item.id === id);
    if (!prop || !this.canReach({ floor: this.currentFloor, gx: prop.gx, gy: prop.gy }, 1.9, 'furniture')) return;
    this.audio.play('interaccion');
    this.alertMessage = `${prop.title}: ${prop.detail}`;
    this.alertMessageTimer = 6.5;
    this.emitHudSnapshot();
  }

  private interactWithDoor(grp: DoorLockGroup): boolean {
    if (grp.legacySealed) {
      this.audio.play('interaccion');
      this.alertMessage = 'Dependencia clausurada del anexo oriental. El Archivo reservado está en la Torre.';
      this.alertMessageTimer = 3.6;
      return true;
    }
    if (!grp.tiles.some((tile) => this.canReach(
      { floor: grp.floor, gx: tile.gx + 0.5, gy: tile.gy + 0.5 }, 1.85, 'door'
    ))) return false;
    if (!grp.isOpen) {
      if (!this.hasDoorKey(grp) && this.canUnbolt(grp)) {
        this.setDoorGroupOpen(grp, true, true);
        grp.autoCloseTimer = this.gameplay.doors.holdSeconds;
        this.alertMessage = 'Corres el pestillo interior. La puerta volverá a cerrarse.';
      } else if (this.hasDoorKey(grp)) {
        this.setDoorGroupOpen(grp, true, true);
        grp.autoCloseTimer = null;
        this.alertMessage = 'Has abierto: ' + grp.label + '.';
      } else {
        const keyName = this.keyLabels[grp.requiredKeyId] ?? grp.requiredKeyId;
        this.audio.play('interaccion');
        this.alertMessage = grp.deductionAccess?.lockedMessage ?? (grp.nightOnlyLock
          ? grp.label + ' permanece cerrada durante la noche. Vuelve de día o usa una llave.'
          : 'Cerrada. Necesitas la ' + keyName + ' o seguir a un monje autorizado.');
      }
    } else if (this.hasDeductionAccess(grp) || !this.hasDoorKey(grp)) {
      return false;
    } else if (this.isDoorwayOccupied(grp)) {
      grp.autoCloseTimer = 0;
      this.alertMessage = 'La puerta se cerrará cuando se despeje el umbral.';
    } else {
      this.setDoorGroupOpen(grp, false, true);
      grp.autoCloseTimer = 0;
      this.alertMessage = 'Has cerrado: ' + grp.label + '.';
    }
    this.alertMessageTimer = 3.6;
    return true;
  }

  private hasDoorKey(group: DoorLockGroup): boolean {
    return !group.legacySealed && (
      this.playerKeys.has(group.requiredKeyId) ||
      (this.hasMasterKey() && this.gameplay.doors.masterGroups.includes(group.masterGroup))
    );
  }

  private canUnbolt(group: DoorLockGroup): boolean {
    return this.currentFloor === group.floor &&
      (this.currentZoneId === group.insideZone || this.currentZoneId === group.returnLatch);
  }

  private interactWithMonk(id: string): void {
    const monk = this.findMonk(id);
    if (!monk || !this.canReachMonk(monk)) return;
    if (monk.isSleeping) {
      const keys = (this.monkSleepKeys[id] ?? []).filter((key) => !this.playerKeys.has(key));
      if (keys.length > 0) {
        for (const key of keys) this.playerKeys.add(key);
        const names = keys.map((key) => this.keyLabels[key] ?? key).join(' y ');
        this.audio.play('interaccion');
        this.alertMessage = 'En sigilo has tomado de ' + monk.def.name + ': ' + names + '.';
        this.alertMessageTimer = 3.5;
        this.saveToSlot('auto');
        return;
      }
    }
    this.openMonkDialogue(id);
  }

  private interactWithStair(stair: StairLink): void {
    if (this.canReach({ floor: stair.fromFloor, gx: stair.fromGx, gy: stair.fromGy }, 1.9, 'stair')) {
      this.startStairTransition(stair);
    }
  }

  private getNearbyStair(gridPt: GridPoint, maxDist: number): StairLink | null {
    let best: StairLink | null = null;
    let bestD = maxDist;
    for (const st of this.playerStairLinks()) {
      if (st.fromFloor !== this.currentFloor) continue;
      const d = Math.hypot(gridPt.gx - st.fromGx, gridPt.gy - st.fromGy);
      if (d < bestD) {
        bestD = d;
        best = st;
      }
    }
    return best;
  }

  private tryDirectClickInteraction(clickGrid: GridPoint): boolean {
    const stair = this.getNearbyStair(clickGrid, 1.05);
    if (stair) {
      return this.clickInteraction(
        { floor: stair.fromFloor, gx: stair.fromGx, gy: stair.fromGy },
        { kind: 'stairs', id: stair.id }, 'stair', () => this.interactWithStair(stair)
      );
    }
    const clicked = this.getFloorState(this.currentFloor).data.structureRows[Math.floor(clickGrid.gy)]?.[Math.floor(clickGrid.gx)];
    if (this.currentFloor === this.playerBed.floor &&
        (Math.hypot(clickGrid.gx - this.playerBed.gx, clickGrid.gy - this.playerBed.gy) < 0.95 ||
         (useC3 && clicked === 'l'))) {
      return this.clickInteraction(
        this.playerBed, { kind: 'bed', id: 'cama_novicio' }, 'furniture', () => this.restInBed()
      );
    }
    const cursor = gridToIso(clickGrid.gx, clickGrid.gy);
    for (const marker of this.clueMarkers) {
      if (marker.floor !== this.currentFloor || this.mystery.isDiscovered(marker.data.id)) continue;
      const onMarker = useC3 && marker.sprite.visible && marker.sprite.getBounds().contains(cursor.x, cursor.y);
      const foot = gridToIso(marker.data.gx, marker.data.gy);
      const onBook = useC3 && marker.data.id === 'nota_refectorio' &&
        Math.abs(cursor.x - foot.x) <= 18 && Math.abs(cursor.y - foot.y + 38) <= 12;
      const onStudy = useC3 && studySurface(marker.data.id, cursor.x-foot.x, cursor.y-foot.y);
      if (Math.hypot(clickGrid.gx - marker.data.gx, clickGrid.gy - marker.data.gy) < 0.85 ||
          onBook || onStudy || (useC3 && (onMarker || (marker.data.id === 'nota_celda' && clicked === 't')))) {
        return this.clickInteraction(
          marker.data, { kind: 'clue', id: marker.data.id }, marker.data.surface ?? 'furniture',
          () => this.inspectClue(marker.data)
        );
      }
    }
    for (const prop of this.getFloorState(this.currentFloor).data.readables ?? []) {
      if (Math.floor(clickGrid.gx) !== Math.floor(prop.gx) || Math.floor(clickGrid.gy) !== Math.floor(prop.gy)) continue;
      return this.clickInteraction(
        { floor: this.currentFloor, gx: prop.gx, gy: prop.gy },
        { kind: 'readable', id: prop.id }, 'furniture', () => this.readProp(prop.id)
      );
    }
    for (const monk of this.communityMonks()) {
      if (monk.floor !== this.currentFloor) continue;
      const onSeatedMonk = (monk.seatedAtDesk || monk.reading || monk.dining) && monk.sprite.visible &&
        Math.abs(cursor.x - monk.sprite.x) <= 9 && cursor.y >= monk.sprite.y - (monk.reading ? 39 : 32) && cursor.y <= monk.sprite.y;
      if ((onSeatedMonk || Math.hypot(clickGrid.gx - monk.gx, clickGrid.gy - monk.gy) < 0.85) &&
          this.canReachMonk(monk)) {
        this.interactWithMonk(monk.def.id);
        return true;
      }
      if (onSeatedMonk || Math.hypot(clickGrid.gx - monk.gx, clickGrid.gy - monk.gy) < 0.85) {
        return this.clickInteraction(
          monk, { kind: 'monk', id: monk.def.id }, 'furniture', () => this.interactWithMonk(monk.def.id)
        );
      }
    }
    for (const group of this.doorLockGroups) {
      if (group.automatic || group.legacySealed || group.floor !== this.currentFloor ||
          (group.isOpen && (!useC3 || !this.hasDoorKey(group) || this.hasDeductionAccess(group))) ||
          (group.nightOnlyLock && !this.isNightSlot(this.lightingData.slots[this.slotIndex].id))) continue;
      if (group.tiles.some((tile) => tile.gx === Math.floor(clickGrid.gx) && tile.gy === Math.floor(clickGrid.gy))) {
        return this.interactWithDoor(group);
      }
    }
    return false;
  }

  private clickInteraction(
    target: GridPoint & { floor?: FloorId },
    pending: NonNullable<AbbeyScene['pendingClickInteraction']>,
    surface: 'furniture' | 'door' | 'stair',
    perform: () => void
  ): boolean {
    if (this.canReach(target, 1.9, surface)) {
      perform();
      return true;
    }
    if (!this.autoApproachClick) return false;

    const floor = this.currentFloor;
    const { width, height } = this.getFloorState(floor).data;
    const start = { gx: this.playerGx, gy: this.playerGy };
    let bestPath: GridPoint[] = [];
    let bestLength = Infinity;
    for (let y = Math.floor(target.gy) - 2; y <= Math.floor(target.gy) + 2; y++) {
      for (let x = Math.floor(target.gx) - 2; x <= Math.floor(target.gx) + 2; x++) {
        const point = { gx: x + 0.5, gy: y + 0.5 };
        if (!this.isTileWalkable(floor, x, y) || !this.canReach(target, 1.9, surface, point)) continue;
        const path = findGridPath(start, point, width, height, (tx, ty) => this.isTileWalkable(floor, tx, ty));
        if (path.length > 0 && path.length < bestLength) {
          bestPath = path;
          bestLength = path.length;
        }
      }
    }
    if (!bestPath.length) return false;
    this.activePath = bestPath;
    this.targetMarkerPos = bestPath[bestPath.length - 1];
    this.targetMarkerAlpha = 1;
    this.pendingClickInteraction = pending;
    this.audio.play('interaccion');
    return true;
  }

  public getFatigue() {
    const f = this.gameplay.fatigue;
    if (this.playerRest < f.exhaustedBelow) return { label: 'Agotado', speed: f.exhaustedSpeed };
    if (this.playerRest < f.tiredBelow) return { label: 'Cansado', speed: f.tiredSpeed };
    return { label: 'Descansado', speed: 1 };
  }

  public getWaitAction(): string {
    if (this.currentFloor !== 0 || this.escortMonk || this.stairTransitionActive ||
        this.getCurrentZoneAccess() !== 'open') return '';
    const slots = this.lightingData.slots;
    const next = slots[(this.slotIndex + 1) % slots.length].name;
    if (this.currentZoneId === 'scriptorium' && slots[this.slotIndex].id === 'tercia') {
      return `Copiar hasta ${next} · ronda del Bibliotecario`;
    }
    if (this.currentZoneId === 'iglesia') return `Rezar hasta ${next} (−${this.stealth.detection.prayerRecovery} sospecha)`;
    return this.currentZoneId === 'claustro' ? `Esperar en el claustro hasta ${next}` : '';
  }

  public waitForBell(): void {
    if (this.modalOpen || !this.getWaitAction()) return;
    this.activePath = [];
    this.pendingClickInteraction = null;
    this.targetMarkerPos = null;
    if (this.currentZoneId === 'iglesia') {
      this.globalSuspicion = Math.max(0, this.globalSuspicion - this.stealth.detection.prayerRecovery);
    }
    this.advanceLiturgicalSlot();
  }

  private restInBed(): void {
    if (this.escortMonk || !this.canReach(this.playerBed, 1.9, 'furniture')) return;
    const slotId = this.lightingData.slots[this.slotIndex].id;
    const isEveningOrNight =
      slotId === 'visperas' || slotId === 'completas' || slotId === 'maitines';

    if (isEveningOrNight) {
      this.playerRest = 100;
      this.globalSuspicion = Math.max(0, this.globalSuspicion - this.stealth.detection.sleepRecovery);
      this.setLiturgicalSlot(0, true, true, true);
      this.alertMessage =
        'Has dormido hasta Laudes (06:00). Recuperas fuerzas y los ánimos en la abadía se calman.';
      this.alertMessageTimer = 5.0;
    } else {
      const nextIndex = (this.slotIndex + 1) % this.lightingData.slots.length;
      const nextSlotName = this.lightingData.slots[nextIndex].name;
      this.playerRest = Math.min(100, this.playerRest + this.gameplay.fatigue.napGain);
      this.setLiturgicalSlot(nextIndex, true, true, true);
      this.alertMessage = `Has descansado en tu celda hasta ${nextSlotName}.`;
      this.alertMessageTimer = 4.2;
    }
    this.emitHudSnapshot();
  }

  private inspectClue(clue: InspectableClueData): void {
    if (!this.canReach(clue, 1.9, clue.surface ?? 'furniture')) return;
    const isNew = this.mystery.discoverClue(clue.id);
    if (!isNew) return;
    this.audio.play('pagina_pergamino');
    this.syncLibraryDoorState(true);
    this.saveToSlot('auto');
    this.setModalOpen(true);
    this.onInspectClue?.(clue, true);
    this.emitHudSnapshot();
  }

  private openMonkDialogue(monkId: string): void {
    const monk = this.findMonk(monkId);
    if (monkId === pilotRoute.monkId) {
      this.audio.play('interaccion');
      this.alertMessage = pilotRoute.notice;
      this.alertMessageTimer = 5.5;
      this.emitHudSnapshot();
      return;
    }
    if (monk?.isSleeping) {
      this.audio.play('interaccion');
      this.alertMessage = `${monk.def.name} duerme profundamente. Apaga el candil si no quieres despertarlo.`;
      this.alertMessageTimer = 3.5;
      this.emitHudSnapshot();
      return;
    }

    const data = this.mystery.getMonkDialogue(monkId);
    if (!data) return;

    const slotId = this.lightingData.slots[this.slotIndex].id;
    const isRestrictedZone = this.getCurrentZoneAccess() === 'restricted';

    this.audio.play('voz_murmullo');
    this.setModalOpen(true);

    const rawOptions = this.mystery.getAvailableDialogueOptions(
      monkId,
      slotId,
      this.globalSuspicion
    );
    const canResolveHere = rawOptions.some((o) => o.resolvesCase);
    const suspicionBlockedCount = this.mystery.countSuspicionBlockedOptions(
      monkId,
      slotId,
      this.globalSuspicion
    );

    const grandSolved = this.mystery.isGrandMysterySolved();
    const firstPartSolved = this.mystery.isFirstPartSolved();

    let greeting = data.greetings.default;
    let nightRiskTriggered = false;
    let options = rawOptions;
    this.pendingNightEscortMonkId = null;

    if (grandSolved) {
      greeting = data.greetings.solved;
    } else if (isRestrictedZone && !canResolveHere) {
      greeting = data.nightRestrictedWarning;
      nightRiskTriggered = true;
      this.audio.play('sospecha_alerta');
      this.pendingNightEscortMonkId = monkId;
      options = [];
    } else if (firstPartSolved && data.greetings.afterIntrusion) {
      greeting = data.greetings.afterIntrusion;
    } else if (data.greetings.informedBy && this.mystery.isDiscovered(data.greetings.informedBy)) {
      greeting = data.greetings.informed ?? greeting;
    } else if (this.globalSuspicion >= 50) {
      greeting = data.greetings.highSuspicion;
    } else if (this.isNightSlot(slotId)) {
      greeting = data.greetings.night;
    }

    this.activeDialogue = {
      monkId,
      speaker: monk?.def.name ?? data.speaker,
      greeting,
      nightRiskTriggered,
      suspicionBlockedCount,
      options
    };
    this.onOpenDialogue?.(this.activeDialogue);
    this.emitHudSnapshot();
  }

  public chooseDialogueOption(
    monkId: string,
    optionId: string
  ): { response: string; grantedClueTitle?: string; caseResolved?: boolean } | null {
    if (this.escortMonk || this.activeDialogue?.monkId !== monkId ||
        !this.activeDialogue.options.some((option) => option.id === optionId)) return null;
    const data = this.mystery.getMonkDialogue(monkId);
    if (!data) return null;
    const slot = this.lightingData.slots[this.slotIndex];
    const opt = this.mystery.getAvailableDialogueOptions(monkId, slot.id, this.globalSuspicion)
      .find((o) => o.id === optionId);
    if (!opt) return null;

    const firstAnswer = !this.mystery.isOptionAsked(opt.id);
    this.mystery.markOptionAsked(opt.id);

    let grantedClueTitle: string | undefined;
    if (opt.grantsClue) {
      const added = this.mystery.discoverClue(opt.grantsClue);
      if (added) {
        const entry = this.mystery.getEntries().find((e) => e.id === opt.grantsClue);
        grantedClueTitle = entry?.title;
        this.audio.play('pagina_pergamino');
      }
    }

    let caseResolved = false;
    if (opt.resolvesCase) {
      this.mystery.resolveCase(data.speaker, opt.id);
      this.pendingNightEscortMonkId = null;
      this.audio.play('deduccion_ok');
      this.alertMessage = opt.notice ?? opt.response;
      this.alertMessageTimer = 7.0;
      caseResolved = true;
    } else {
      this.audio.play('voz_murmullo');
    }

    if (firstAnswer || grantedClueTitle || caseResolved) {
      // Una confesión puede invalidar la coartada en la misma conversación.
      this.activeDialogue.options = this.mystery.getAvailableDialogueOptions(monkId, slot.id, this.globalSuspicion);
      this.activeDialogue.suspicionBlockedCount = this.mystery.countSuspicionBlockedOptions(monkId, slot.id, this.globalSuspicion);
      this.onOpenDialogue?.(this.activeDialogue);
      this.syncLibraryDoorState(true);
      this.saveToSlot('auto');
    }
    this.emitHudSnapshot();
    return { response: opt.response, grantedClueTitle, caseResolved };
  }

  public closeDialogue(): void {
    this.activeDialogue = null;
    this.setModalOpen(false);
    if (this.pendingNightEscortMonkId) {
      const monk = this.findMonk(this.pendingNightEscortMonkId);
      this.pendingNightEscortMonkId = null;
      if (monk && !this.escortMonk) {
        this.triggerEscort(monk);
      }
    }
  }

  private updateClueMarkers(time: number): void {
    for (let i = 0; i < this.clueMarkers.length; i++) {
      const marker = this.clueMarkers[i];
      if (marker.floor !== this.currentFloor) {
        marker.sprite.setVisible(false);
        continue;
      }
      const discovered = this.mystery.isDiscovered(marker.data.id);
      if (discovered) {
        marker.sprite.setVisible(false);
        continue;
      }
      marker.sprite.setVisible(true);
      marker.sprite.setTexture('clue_marker_new');
      const bob = Math.sin(time * 0.004 + i * 1.3) * 2.2;
      marker.sprite.setY(marker.baseY + bob);
      marker.sprite.setAlpha(0.95);
    }
  }

  private updateNearbyInteraction(): void {
    if (this.escortMonk || this.stairTransitionActive) {
      this.nearbyInteraction = null;
      this.nearbyChoices = [];
      this.nearbyChoiceSignature = '';
      this.nearbyChoiceIndex = 0;
      return;
    }

    let best: NearbyInteraction | null = null;
    let bestDist = 1.9;

    if (this.currentFloor === this.playerBed.floor) {
      const d = this.furnitureDistance(this.playerBed);
      if (d < bestDist && this.canReach(this.playerBed, 1.9, 'furniture')) {
        const slotId = this.lightingData.slots[this.slotIndex].id;
        const isEveningOrNight =
          slotId === 'visperas' || slotId === 'completas' || slotId === 'maitines';
        bestDist = d;
        best = {
          kind: 'bed',
          id: 'cama_novicio',
          label: isEveningOrNight ? 'Dormir hasta Laudes (06:00)' : 'Descansar hasta la siguiente hora'
        };
      }
    }

    for (const marker of this.clueMarkers) {
      if (marker.floor !== this.currentFloor || this.mystery.isDiscovered(marker.data.id)) continue;
      const d = this.furnitureDistance(marker.data);
      if (d < bestDist && this.canReach(marker.data, 1.9, marker.data.surface ?? 'furniture')) {
        bestDist = d;
        best = {
          kind: 'clue',
          id: marker.data.id,
          label: `Examinar: ${marker.data.shortLabel}`
        };
      }
    }

    for (const prop of this.getFloorState(this.currentFloor).data.readables ?? []) {
      const d = Math.hypot(this.playerGx - prop.gx, this.playerGy - prop.gy);
      if (d < bestDist && this.canReach({ floor: this.currentFloor, gx: prop.gx, gy: prop.gy }, 1.9, 'furniture')) {
        bestDist = d;
        best = { kind: 'readable', id: prop.id, label: `Examinar: ${prop.label}` };
      }
    }

    for (const monk of this.communityMonks()) {
      if (monk.floor !== this.currentFloor) continue;
      const d = Math.hypot(this.playerGx - monk.gx, this.playerGy - monk.gy);
      if (d < bestDist && this.canReachMonk(monk)) {
        const stealableKeys = monk.isSleeping
          ? (this.monkSleepKeys[monk.def.id] ?? []).filter((k) => !this.playerKeys.has(k))
          : [];
        bestDist = d;
        best = {
          kind: 'monk',
          id: monk.def.id,
          label:
            stealableKeys.length > 0
              ? `Sustraer llave en sigilo (${monk.def.name})`
              : monk.isSleeping
                ? `Observar a ${monk.def.name} (durmiendo)`
                : `Hablar con ${monk.def.name}`
        };
      }
    }

    for (const grp of this.doorLockGroups) {
      if (grp.automatic || grp.legacySealed || grp.floor !== this.currentFloor || (grp.isOpen && (!this.hasDoorKey(grp) || this.hasDeductionAccess(grp)))) continue;
      if (grp.nightOnlyLock && !this.isNightSlot(this.lightingData.slots[this.slotIndex].id)) {
        continue;
      }
      for (const t of grp.tiles) {
        const d = Math.hypot(this.playerGx - (t.gx + 0.5), this.playerGy - (t.gy + 0.5));
        const doorPriority = best?.kind === 'clue' ? -0.15 : 0.25;
        if (d < bestDist + doorPriority && this.canReach({ floor: grp.floor, gx: t.gx + 0.5, gy: t.gy + 0.5 }, 1.85, 'door')) {
          bestDist = Math.min(bestDist, d);
          const hasKey = this.hasDoorKey(grp);
          best = {
            kind: 'door_lock',
            id: grp.id,
            label: grp.isOpen
              ? `Cerrar: ${grp.label}`
              : hasKey
                ? `Abrir con llave: ${grp.label}`
                : this.canUnbolt(grp) ? 'Correr el pestillo interior'
                : grp.deductionAccess?.lockedLabel ?? `${grp.label} (cerrada con llave)`
          };
        }
      }
    }

    for (const candidate of this.nearbyMechanismCandidates()) {
      if (candidate.distance < bestDist) {
        bestDist = candidate.distance;
        best = candidate.interaction;
      }
    }

    if (useC3 && !best) {
      const stair = this.getNearbyStair({ gx: this.playerGx, gy: this.playerGy }, 1.4);
      if (stair && this.canReach({ floor: stair.fromFloor, gx: stair.fromGx, gy: stair.fromGy }, 1.4, 'stair')) {
        best = { kind: 'stairs', id: stair.id, label: stair.label };
      }
    }
    if (!best) {
      this.nearbyInteraction = null;
      this.nearbyChoices = [];
      this.nearbyChoiceSignature = '';
      this.nearbyChoiceIndex = 0;
      return;
    }

    // La selección de siempre sigue siendo la primera opción. Las demás quedan
    // accesibles con Q para no obligar a buscar el píxel exacto junto a un grupo.
    const choices = [best, ...this.collectOtherNearbyInteractions(best)];
    const signature = choices.map((choice) => `${choice.kind}:${choice.id}`).join('|');
    if (signature !== this.nearbyChoiceSignature) {
      this.nearbyChoiceSignature = signature;
      this.nearbyChoiceIndex = 0;
    } else {
      this.nearbyChoiceIndex %= choices.length;
    }
    this.nearbyChoices = choices;
    this.nearbyInteraction = choices[this.nearbyChoiceIndex];
  }

  /** Rota por los objetivos alcanzables sin cambiar calles, costes ni acciones. */
  public cycleNearbyInteraction(): void {
    if (this.modalOpen || this.escortMonk || this.stairTransitionActive) return;
    this.updateNearbyInteraction();
    if (this.nearbyChoices.length < 2) return;
    this.nearbyChoiceIndex = (this.nearbyChoiceIndex + 1) % this.nearbyChoices.length;
    this.nearbyInteraction = this.nearbyChoices[this.nearbyChoiceIndex];
    this.emitHudSnapshot();
  }

  /** Alternativas alcanzables que no fueron elegidas por el orden por defecto. */
  private collectOtherNearbyInteractions(selected: NearbyInteraction): NearbyInteraction[] {
    const selectedKey = `${selected.kind}:${selected.id}`;
    const found: Array<{ interaction: NearbyInteraction; distance: number }> = [];
    const add = (interaction: NearbyInteraction, distance: number) => {
      const key = `${interaction.kind}:${interaction.id}`;
      if (key === selectedKey || found.some((item) => `${item.interaction.kind}:${item.interaction.id}` === key)) return;
      found.push({ interaction, distance });
    };

    if (this.currentFloor === this.playerBed.floor) {
      const d = this.furnitureDistance(this.playerBed);
      if (d < 1.9 && this.canReach(this.playerBed, 1.9, 'furniture')) {
        const slotId = this.lightingData.slots[this.slotIndex].id;
        const isEveningOrNight = slotId === 'visperas' || slotId === 'completas' || slotId === 'maitines';
        add({
          kind: 'bed', id: 'cama_novicio',
          label: isEveningOrNight ? 'Dormir hasta Laudes (06:00)' : 'Descansar hasta la siguiente hora'
        }, d);
      }
    }

    for (const marker of this.clueMarkers) {
      if (marker.floor !== this.currentFloor || this.mystery.isDiscovered(marker.data.id)) continue;
      const d = this.furnitureDistance(marker.data);
      if (d < 1.9 && this.canReach(marker.data, 1.9, marker.data.surface ?? 'furniture')) {
        add({ kind: 'clue', id: marker.data.id, label: `Examinar: ${marker.data.shortLabel}` }, d);
      }
    }

    for (const prop of this.getFloorState(this.currentFloor).data.readables ?? []) {
      const d = Math.hypot(this.playerGx - prop.gx, this.playerGy - prop.gy);
      if (d < 1.9 && this.canReach({ floor: this.currentFloor, gx: prop.gx, gy: prop.gy }, 1.9, 'furniture')) {
        add({ kind: 'readable', id: prop.id, label: `Examinar: ${prop.label}` }, d);
      }
    }

    for (const monk of this.communityMonks()) {
      if (monk.floor !== this.currentFloor) continue;
      const d = Math.hypot(this.playerGx - monk.gx, this.playerGy - monk.gy);
      if (d < 1.9 && this.canReachMonk(monk)) {
        const stealableKeys = monk.isSleeping
          ? (this.monkSleepKeys[monk.def.id] ?? []).filter((k) => !this.playerKeys.has(k))
          : [];
        add({
          kind: 'monk', id: monk.def.id,
          label: stealableKeys.length > 0
            ? `Sustraer llave en sigilo (${monk.def.name})`
            : monk.isSleeping
              ? `Observar a ${monk.def.name} (durmiendo)`
              : `Hablar con ${monk.def.name}`
        }, d);
      }
    }

    for (const grp of this.doorLockGroups) {
      if (grp.automatic || grp.legacySealed || grp.floor !== this.currentFloor ||
          (grp.isOpen && (!this.hasDoorKey(grp) || this.hasDeductionAccess(grp)))) continue;
      if (grp.nightOnlyLock && !this.isNightSlot(this.lightingData.slots[this.slotIndex].id)) continue;
      for (const t of grp.tiles) {
        const d = Math.hypot(this.playerGx - (t.gx + 0.5), this.playerGy - (t.gy + 0.5));
        if (d >= 1.9 || !this.canReach({ floor: grp.floor, gx: t.gx + 0.5, gy: t.gy + 0.5 }, 1.85, 'door')) continue;
        const hasKey = this.hasDoorKey(grp);
        add({
          kind: 'door_lock', id: grp.id,
          label: grp.isOpen
            ? `Cerrar: ${grp.label}`
            : hasKey
              ? `Abrir con llave: ${grp.label}`
              : this.canUnbolt(grp) ? 'Correr el pestillo interior'
              : grp.deductionAccess?.lockedLabel ?? `${grp.label} (cerrada con llave)`
        }, d);
      }
    }

    for (const candidate of this.nearbyMechanismCandidates()) {
      if (candidate.distance < 1.9) add(candidate.interaction, candidate.distance);
    }

    if (useC3) {
      const stair = this.getNearbyStair({ gx: this.playerGx, gy: this.playerGy }, 1.4);
      if (stair && this.canReach({ floor: stair.fromFloor, gx: stair.fromGx, gy: stair.fromGy }, 1.4, 'stair')) {
        add(
          { kind: 'stairs', id: stair.id, label: stair.label },
          Math.hypot(this.playerGx - stair.fromGx, this.playerGy - stair.fromGy)
        );
      }
    }

    return found.sort((a, b) => a.distance - b.distance).map((item) => item.interaction);
  }

  private setDoorGroupOpen(grp: DoorLockGroup, open: boolean, playSound: boolean): void {
    if (grp.isOpen === open) return;
    grp.isOpen = open;
    const fs = this.getFloorState(grp.floor);
    for (const t of grp.tiles) {
      fs.walkableGrid[t.gy][t.gx] = open;
      fs.solidGrid[t.gy][t.gx] = !open;
      fs.sightBlockingGrid[t.gy][t.gx] = !open && grp.opaque;
    }
    if (grp.opaque) {
      for (const torch of fs.torches) torch.cachedLightPoly = undefined;
    }
    const visibleClosed = this.currentFloor === grp.floor && !open;
    const visibleOpen = this.currentFloor === grp.floor && open;
    for (const spr of grp.sprites) {
      spr.setVisible(visibleClosed);
    }
    for (const spr of grp.openSprites ?? []) {
      spr.setVisible(visibleOpen);
    }
    if (playSound && this.currentFloor === grp.floor) {
      this.audio.play('puerta_madera');
    }
  }

  private updateDoorLocks(dt: number): void {
    const night = this.isNightSlot(this.lightingData.slots[this.slotIndex].id);
    for (const group of this.doorLockGroups) this.updateDoorLock(group, dt, night);
  }

  private updateDoorLock(group: DoorLockGroup, dt: number, night: boolean, playSound = true): void {
    if (group.legacySealed) {
      this.setDoorGroupOpen(group, false, false);
      group.autoCloseTimer = 0;
      return;
    }
    if ((group.nightOnlyLock && !night) || this.hasDeductionAccess(group)) {
      this.setDoorGroupOpen(group, true, playSound && !group.nightOnlyLock);
      group.autoCloseTimer = 0;
      return;
    }

    // Una apertura manual queda a cargo del jugador. Las demás conservan su cierre pendiente.
    if (group.isOpen && group.autoCloseTimer === null) return;
    const playerNear = group.automatic && group.floor === this.currentFloor &&
      group.tiles.some(tile => this.canReachDoorFrom(group, tile, { gx: this.playerGx, gy: this.playerGy }));
    const canOpen = playerNear || this.communityMonks().some((monk) => monk.floor === group.floor && !monk.isSleeping &&
      (group.automatic || group.allowedMonkIds.includes(monk.def.id)) && group.tiles.some((tile) =>
        this.canReachDoorFrom(group, tile, monk)));
    if (canOpen) {
      this.setDoorGroupOpen(group, true, playSound);
      group.autoCloseTimer = group.automatic ? 3 : group.id === 'sala_secreta'
        ? this.gameplay.doors.secretHoldSeconds : this.gameplay.doors.holdSeconds;
    } else if (group.isOpen && group.autoCloseTimer !== null) {
      group.autoCloseTimer = Math.max(0, group.autoCloseTimer - dt);
      if (group.autoCloseTimer === 0 && !this.isDoorwayOccupied(group)) {
        this.setDoorGroupOpen(group, false, playSound);
      }
    }
  }

  private canReachDoorFrom(group: DoorLockGroup, tile: GridPoint, from: GridPoint): boolean {
    return hasInteractionReach(from, { gx: tile.gx + 0.5, gy: tile.gy + 0.5 }, 1.85,
      (x, y) => this.isTileSolid(group.floor, x, y), true);
  }

  private isDoorwayOccupied(group: DoorLockGroup): boolean {
    return group.tiles.some((tile) => {
      const near = (gx: number, gy: number) => Math.hypot(gx - tile.gx - 0.5, gy - tile.gy - 0.5) < 0.95;
      return (group.floor === this.currentFloor && near(this.playerGx, this.playerGy)) ||
        this.communityMonks().some((monk) => monk.floor === group.floor && near(monk.gx, monk.gy));
    });
  }

  public toggleMasterKey(): boolean {
    const added = !this.playerKeys.has('llave_maestra');
    if (added) {
      this.playerKeys.add('llave_maestra');
      this.alertMessage = 'Llave Maestra añadida: consulta sus permisos en el inventario.';
    } else {
      this.playerKeys.delete('llave_maestra');
      this.alertMessage = 'Llave Maestra retirada (modo pruebas).';
    }
    this.alertMessageTimer = 3.5;
    this.audio.play('interaccion');
    this.saveToSlot('auto');
    return added;
  }

  public hasMasterKey(): boolean {
    return this.playerKeys.has('llave_maestra');
  }

  public getInventory() {
    const keys = [...this.playerKeys].map((id) => ({
      name: this.keyLabels[id] ?? id,
      accesses: this.doorLockGroups.filter(group => id === 'llave_maestra'
        ? this.gameplay.doors.masterGroups.includes(group.masterGroup)
        : group.requiredKeyId === id).map(group => group.label)
    }));
    const objects = [];
    if (this.mystery.isDiscovered('mapa_biblioteca')) {
      objects.push({ name: 'Plano de uso de la Torre', detail: 'Consultado en el atril del Vestíbulo.' });
    }
    if (this.mystery.isDiscovered('folio_iglesia')) {
      objects.push({
        name: 'Hoja recogida junto al altar',
        detail: this.mystery.isGrandMysterySolved() ? 'Entregada al Prior.' : 'Guardada como prueba.'
      });
    }
    return { keys, objects };
  }

  public getRestSchedule() {
    const formatHour = (hour: number) => {
      const minutes = Math.round(hour * 60) % (24 * 60);
      return [Math.floor(minutes / 60), minutes % 60].map((value) => String(value).padStart(2, '0')).join(':');
    };
    const knowsChamber = ['nota_refectorio', 'mapa_biblioteca', 'tratado_prohibido'].some((id) =>
      this.mystery.isDiscovered(id));
    return this.schedules.monks.flatMap((monk) => {
      const bed = monk.sleepWindow;
      if (!bed) return [];
      const room = this.getFloorState(bed.floor ?? 0).data.zones.find((zone) => zone.id === bed.room);
      const place = (bed.room === 'biblioteca_prohibida' || bed.room === 'torre_archivo') && !knowsChamber
        ? 'Lugar de descanso sin anotar.'
        : room?.label ?? 'Lugar de descanso';
      return [{
        name: monk.name,
        window: `${formatHour(bed.startHour)} – ${formatHour(bed.endHour)}`,
        place,
        sortHour: (bed.startHour + 2) % 24
      }];
    }).sort((a, b) => a.sortHour - b.sortHour);
  }

  public resetPlayerPosition(): void {
    this.teleportTo('celda');
  }

  public exportSaveData(slotKey: SaveSlotKey): GameSaveData {
    const slot = this.lightingData.slots[this.slotIndex];
    const floorData = this.getFloorState(this.currentFloor).data;
    const prog = this.mystery.getDeductionProgress();
    const slotMeta = ALL_SAVE_SLOTS.find((s) => s.key === slotKey);
    return {
      layout: useC3 ? 'c3-v1' : undefined,
      revision: useC3 ? 'a67-v1' : undefined,
      version: 2,
      simulation: {
        clockPace: 'slow',
        torchIntensity: this.currentTorchIntensity,
        zoneId: this.currentZoneId,
        stairAutoRearmNeeded: this.stairAutoRearmNeeded,
        escortCooldown: this.escortCooldown,
        peerGreetCheckTimer: this.peerGreetCheckTimer,
        monks: this.monks.map(m => m.capture()),
        routeTestMonk: this.pilotMonk?.capture() ?? null,
        doors: this.doorLockGroups.map(d => ({ id: d.id, open: d.isOpen, timer: d.autoCloseTimer })),
        mechanism: { ...this.mechanism },
        escort: this.escortMonk ? {
          id: this.escortMonk.def.id,
          phase: this.escortPhase,
          path: this.escortPlayerPath.map(({ gx, gy }) => ({ gx, gy })),
          elapsed: this.escortElapsed
        } : null
      },
      savedAt: Date.now(),
      slotLabel: slotMeta?.label ?? slotKey,
      meta: {
        hourName: slot.name,
        formattedTime: this.getFormattedLiturgicalTime(),
        floorName: floorData.name,
        zoneLabel: this.currentZoneLabel,
        cluesCount: this.mystery.getDiscoveredCount(),
        deductionsFound: prog.found,
        deductionsTotal: prog.total
      },
      player: {
        floor: this.currentFloor,
        gx: this.playerGx,
        gy: this.playerGy,
        dir: this.playerDir,
        lanternOn: this.lanternOn,
        rest: this.playerRest,
        keys: [...this.playerKeys]
      },
      world: {
        slotIndex: this.slotIndex,
        slotElapsed: this.slotElapsed,
        autoAdvance: this.autoAdvance,
        globalSuspicion: this.globalSuspicion,
        debugLibraryUnlocked: this.libraryDebugUnlocked
      },
      mystery: this.mystery.exportState()
    };
  }

  private flushPendingSaves(): void {
    const pending = [...this.pendingSaves.values()];
    this.pendingSaves.clear();
    for (const save of pending) save();
  }

  public saveToSlot(slotKey: SaveSlotKey, showToast = true, onComplete?: (ok: boolean) => void): boolean {
    if (this.stairTransitionActive || this.pendingNightEscortMonkId) {
      this.pendingSaves.set(slotKey, () => this.saveToSlot(slotKey, true, onComplete));
      this.saveStatus = { ok: true, message: 'Guardado pendiente hasta terminar la transición.' };
      this.saveStatusTimer = 4;
      this.emitHudSnapshot();
      return false;
    }
    const data = this.exportSaveData(slotKey);
    const ok = writeSaveSlot(slotKey, data);
    if (showToast || !ok) {
      this.saveStatus = {
        ok,
        message: !ok ? 'No se pudo guardar la partida.' :
          slotKey === 'auto' ? 'Partida guardada automáticamente.' : `Partida guardada en ${data.slotLabel}.`
      };
      this.saveStatusTimer = ok ? 2.7 : 6;
      this.emitHudSnapshot();
    }
    onComplete?.(ok);
    return ok;
  }

  public loadFromSlot(slotKey: SaveSlotKey): boolean {
    const data = readSaveSlot(slotKey);
    if (!data) return false;
    this.lastLoadMigration = null;

    this.resetRunTransientState();
    this.playerKeys = new Set(data.player.keys);
    this.mystery.importState(data.mystery);
    this.libraryDebugUnlocked = Boolean(data.world.debugLibraryUnlocked);
    this.globalSuspicion = Phaser.Math.Clamp(data.world.globalSuspicion, 0, this.stealth.detection.globalSuspicionMax);
    // La pausa de pruebas no debe dejar una partida antigua detenida fuera de F1.
    this.autoAdvance = true;
    this.playerRest = Phaser.Math.Clamp(data.player.rest, 0, 100);
    this.lanternOn = Boolean(data.player.lanternOn);
    this.lanternBlend = this.lanternOn ? 1 : 0;
    this.playerDir = Phaser.Math.Clamp(data.player.dir, 0, 7);

    const targetSlot = Phaser.Math.Clamp(data.world.slotIndex, 0, this.lightingData.slots.length - 1);
    const targetSlotId = this.lightingData.slots[targetSlot].id;
    const legacyAnnex = useC3 && this.isLegacyAnnexPosition(
      data.player.floor, data.player.gx, data.player.gy
    );
    const relocatedMonks: string[] = [];
    let relocatedPlayer: { from: GridPoint; to: GridPoint } | null = null;
    this.lastLoadMigration = { legacyAnnex, relocatedMonks, relocatedPlayer };
    const sim = data.simulation;
    this.applyLightingImmediate(targetSlot);
    if (sim) {
      // No disparar la campana ni recalcular aperturas antes de recuperar el mundo.
      this.slotElapsed = data.world.slotElapsed;
      this.currentTorchIntensity = sim.torchIntensity;
      this.peerGreetCheckTimer = sim.peerGreetCheckTimer;
      this.escortCooldown = sim.escortCooldown;
      // Partidas anteriores a las mesas comunales. Descartar solo trayectos
      // que ahora cruzarían un tablero y conservar los índices de la agenda.
      const onTable = ({gx,gy}: GridPoint) => gy >= 4 && gy < 5 && gx >= 39 && gx < 53 &&
        this.getFloorState(0).data.structureRows[4][Math.floor(gx)] === 'f';
      for (const monk of this.monks) {
        monk.restore(sim.monks.find(m => m.id === monk.def.id)!, this.lightingData.slots[targetSlot].id);
        if (useC3 && monk.floor === 0) {
          if (onTable(monk)) {
            const free = this.findNearestWalkablePoint(monk,0);
            if (free) Object.assign(monk,free);
            monk.path = [];
          } else if (monk.path.some(onTable)) monk.path = [];
        } else if (useC3 && monk.floor === 3 &&
          zoneAt(this.getFloorState(3).data, monk.gx, monk.gy)?.id === 'torre_archivo' &&
          !this.isTileWalkableForMonk(monk.floor, Math.floor(monk.gx), Math.floor(monk.gy), monk)) {
          // El mobiliario del Archivo cambió en A.6.4: un agente guardado
          // dentro de una pieza nueva pasa a la losa válida más cercana.
          const free = this.findNearestWalkableTile(monk.floor, monk,
            (tx, ty) => this.isTileWalkableForMonk(monk.floor, tx, ty, monk));
          if (free) {
            Object.assign(monk, free);
            monk.path = [];
            relocatedMonks.push(monk.def.id);
          }
        }
      }
      if (useC3) {
        // Las rutinas C3 de Sancho ya no visitan el anexo oriental. Una partida
        // anterior que lo conserve abierto se reinicia en la parada vigente de
        // su franja; las pruebas, llaves y el resto del reparto no se tocan.
        for (const monk of this.monks) {
          const inLegacyAnnex = this.isLegacyAnnexPosition(monk.floor, monk.gx, monk.gy);
          const cancelledEscort = legacyAnnex && monk.state === 'ESCOLTA';
          if (!inLegacyAnnex && !cancelledEscort) continue;
          monk.setSlot(targetSlotId, true, this.getCurrentGameHour());
          relocatedMonks.push(monk.def.id);
        }
      }
      for (const group of this.doorLockGroups) {
        if (group.legacySealed) {
          this.setDoorGroupOpen(group, false, false);
          group.autoCloseTimer = 0;
          continue;
        }
        const door = sim.doors.find(d => d.id === group.id);
        if (!door) {
          this.setDoorGroupOpen(group, false, false);
          group.autoCloseTimer = 0;
          continue;
        }
        this.setDoorGroupOpen(group, door.open, false);
        group.autoCloseTimer = door.timer;
      }
      // A.6.7 · El estado del mecanismo es opcional: las partidas anteriores
      // (a65-v1, sin marca o sin este campo) lo dejan cerrado y desarmado.
      this.mechanism = normalizeMechanism(sim.mechanism);
      this.applyMechanismState(false);
      if (sim.escort && !legacyAnnex) {
        const escort = sim.escort;
        this.escortMonk = this.findMonk(escort.id)!;
        this.escortPhase = escort.phase;
        this.escortElapsed = escort.elapsed;
        this.escortPlayerPath = escort.path;
      }
    } else {
      this.setLiturgicalSlot(targetSlot, false, true, true, data.world.slotElapsed);
    }
    if (this.pilotMonk) {
      if (sim?.routeTestMonk) this.pilotMonk.restore(sim.routeTestMonk, targetSlotId);
      else this.pilotMonk.setSlot(targetSlotId, true, this.getCurrentGameHour());
    }
    this.wasLibraryUnlocked = this.doorLockGroups.some(group => this.hasDeductionAccess(group));

    // En un umbral sin zona propia se conserva el último lado del que se venía.
    this.currentZoneId = sim?.zoneId ?? 'celda';
    this.currentZoneLabel = data.meta.zoneLabel;
    const { floor, gx, gy } = data.player;
    const fs = this.getFloorState(floor);
    const inBounds = gx >= 0 && gy >= 0 && gx < fs.data.width && gy < fs.data.height;
    const needsFloorRelocation = inBounds && !legacyAnnex &&
      !this.isTileWalkable(floor, Math.floor(gx), Math.floor(gy));
    let destination: { floor: FloorId; gx: number; gy: number };
    if (legacyAnnex) destination = { floor: 3, gx: 4.5, gy: 9.5 };
    else if (inBounds && this.isTileWalkable(floor, Math.floor(gx), Math.floor(gy))) destination = { floor, gx, gy };
    else {
      const nearest = inBounds ? this.findNearestWalkableTile(floor, { gx, gy }) : null;
      if (needsFloorRelocation && nearest) {
        relocatedPlayer = { from: { gx, gy }, to: { ...nearest } };
        this.lastLoadMigration = { legacyAnnex, relocatedMonks, relocatedPlayer };
      }
      destination = nearest ? { floor, ...nearest } : this.mapData.spawn;
    }
    this.switchFloor(destination.floor, destination.gx, destination.gy, false);
    if (useC3) this.syncLibraryDoorState(false);
    this.stairAutoRearmNeeded = sim?.stairAutoRearmNeeded ?? true;
    const ctx = this.buildMonkContext(this.time.now);
    for (const monk of this.communityMonks()) monk.syncVisuals(ctx);
    this.updatePlayerIlluminationState();
    this.updateNearbyInteraction();
    this.renderVisionCones();
    this.alertMessage = `Partida cargada (${data.slotLabel}).`;
    if (legacyAnnex) {
      this.alertMessage += ' El anexo antiguo queda clausurado: te has recolocado en el Vestíbulo de la Torre.';
      this.alertMessageTimer = 5.2;
    } else if (relocatedPlayer) {
      this.alertMessage += ' El mobiliario de la Torre ha cambiado: te has recolocado en la losa transitable más próxima.';
      this.alertMessageTimer = 5.2;
    } else {
      this.alertMessageTimer = 2.6;
    }
    this.audio.play('pagina_pergamino');
    this.emitHudSnapshot();
    return true;
  }

  private isLegacyAnnexPosition(floor: FloorId, gx: number, gy: number): boolean {
    if (!useC3 || floor !== 0) return false;
    const zone = zoneAt(this.getFloorState(0).data, gx, gy)?.id;
    return zone === 'biblioteca' || zone === 'biblioteca_galeria' || zone === 'biblioteca_prohibida';
  }

  public startNewGame(): void {
    this.resetRunTransientState();
    this.lastLoadMigration = null;
    this.playerKeys.clear();
    this.mystery.resetCase();
    this.libraryDebugUnlocked = false;
    this.syncLibraryDoorState(false);
    this.globalSuspicion = 0;
    this.playerRest = 100;
    this.playerDir = 2;
    this.lanternOn = this.gameplay.lantern?.defaultOn ?? false;
    this.lanternBlend = this.lanternOn ? 1 : 0;
    this.autoAdvance = true;
    this.slotElapsed = 0;
    this.setLiturgicalSlot(0, false, true, true);
    this.applyLightingImmediate(0);
    this.pilotMonk?.setSlot(this.lightingData.slots[0].id, true, this.getCurrentGameHour());
    this.switchFloor(
      this.mapData.spawn.floor,
      this.mapData.spawn.gx,
      this.mapData.spawn.gy,
      false
    );
    this.applyFloorVisibility();
    this.stairAutoRearmNeeded = true;
    this.saveToSlot('auto', false);
    this.emitHudSnapshot();
  }

  private resetRunTransientState(): void {
    this.pendingSaves.clear();
    this.cancelActiveEscort();
    this.escortCooldown = 0;
    this.activeDialogue = null;
    this.nearbyInteraction = null;
    this.alertMessage = '';
    this.alertMessageTimer = 0;
    this.saveStatus = null;
    this.saveStatusTimer = 0;
    this.stairStepTimer?.remove(false);
    this.stairStepTimer = undefined;
    if (this.stairTransitionActive) this.tweens.killTweensOf(this.playerSprite);
    this.stairTransitionActive = false;
    this.playerSprite.setAlpha(1);
    this.walkFrame = 0;
    this.walkAnimTimer = 0;
    this.peerGreetCheckTimer = 0;
    for (const monk of this.communityMonks()) monk.resetForRun();
    for (const group of this.doorLockGroups) {
      group.autoCloseTimer = 0;
      this.setDoorGroupOpen(group, false, false);
    }
    // A.6.7 · El sello de ensayo nunca sobrevive a un reinicio de partida.
    this.mechanism = closedMechanism();
    this.applyMechanismState(false);
  }

  public getInvestigationJournal() {
    const objective = getJournalObjective(journalConfig, this.mystery);
    return {
      title: journalConfig.titles[objective?.phase ?? 'intruso'],
      objective,
      history: getJournalHistory(journalConfig, this.mystery)
    };
  }

  private emitHudSnapshot(): void {
    if (!this.onHudUpdate) return;
    const floorData = this.getFloorState(this.currentFloor).data;
    this.onHudUpdate({
      slotIndex: this.slotIndex,
      slot: this.lightingData.slots[this.slotIndex],
      formattedTime: this.getFormattedLiturgicalTime(),
      progress: Phaser.Math.Clamp(this.slotElapsed / this.getCurrentSlotDurationSeconds(), 0, 1),
      autoAdvance: this.autoAdvance,
      currentFloor: this.currentFloor,
      currentFloorName: floorData.name,
      zoneId: this.currentZoneId,
      zoneLabel: this.currentZoneLabel,
      zoneAccess: this.getCurrentZoneAccess(),
      playerInLight: this.playerInLight,
      lanternOn: this.lanternOn,
      globalSuspicion: this.globalSuspicion,
      playerRest: this.playerRest,
      alertMessage: this.alertMessage,
      saveStatus: this.saveStatus,
      nearbyInteraction: this.nearbyInteraction,
      nearbyChoiceCount: this.nearbyChoices.length,
      nearbyChoiceIndex: this.nearbyChoiceIndex,
      notebookCount: this.mystery.getDiscoveredCount(),
      caseSolved: this.mystery.isCaseSolved(),
      objectiveHint: getJournalObjective(journalConfig, this.mystery)?.title ?? '',
      libraryDebugUnlocked: this.libraryDebugUnlocked,
      escortInProgress: this.escortMonk !== null,
      mechanismArmed: this.mechanism.armed,
      mechanismShelfOpen: this.mechanism.shelfOpen,
      mechanismGateOpen: this.mechanism.gateOpen
    });
  }
}
