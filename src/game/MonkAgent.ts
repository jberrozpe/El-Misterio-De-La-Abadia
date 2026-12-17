import dialogues from '../../data/dialogos.json';
import Phaser from 'phaser';
import type {
  FloorId,
  GridPoint,
  MonkAIState,
  MonkDefinition,
  MonkSlotRoutine,
  StairLink,
  StealthConfig
} from '../types';
import { gridToIso, isoDepth } from './iso';
import { deskAt } from './ScriptoriumArt';
import { findGridPath, nextStair } from './pathfinding';
import { firstBlockingFraction } from './interactionReach';

export type MonkSnapshot = ReturnType<MonkAgent['capture']>;

export interface MonkWorldContext {
  peers?: MonkAgent[];
  playerFloor: FloorId;
  roomAt: (floor: FloorId, gx: number, gy: number) => string | undefined;
  stairs: StairLink[];
  getFloorBounds: (floor: FloorId) => { width: number; height: number };
  isWalkableOnFloor: (floor: FloorId, tx: number, ty: number, planningFor?: MonkAgent) => boolean;
  blocksSightOnFloor: (floor: FloorId, tx: number, ty: number) => boolean;
  playerGx: number;
  playerGy: number;
  playerRestricted: boolean;
  playerInLight: boolean;
  playerLanternOn: boolean;
  slotId: string;
  isNight: boolean;
  isBenchAt: (floor: FloorId, tx: number, ty: number) => boolean;
  currentGameHour: number;
  torchIntensity: number;
  escortInProgress: boolean;
  escortCooldown: number;
  globalSuspicion: number;
  flameFrame: number;
  time: number;
  stealth: StealthConfig;
  onSuspicionTriggered: (monk: MonkAgent) => void;
  onTriggerEscort: (monk: MonkAgent) => void;
}

/**
 * Convierte un octante de pantalla (0=E..7=NE) a un ángulo en espacio de rejilla (gx, gy).
 */
function screenOctantToGridAngle(octant: number): number {
  const rad = (octant * Math.PI) / 4;
  const sx = Math.cos(rad);
  const sy = Math.sin(rad);
  const gx = sx + sy;
  const gy = sy - sx;
  return Math.atan2(gy, gx);
}

/**
 * Convierte un vector en espacio de rejilla (dgx, dgy) al octante visual de pantalla (0..7).
 */
function gridVectorToScreenOctant(dgx: number, dgy: number): number {
  const screenX = dgx - dgy;
  const screenY = (dgx + dgy) * 0.5;
  const angle = Math.atan2(screenY, screenX);
  return Math.round(angle / (Math.PI / 4) + 8) % 8;
}

function normalizeAngle(a: number): number {
  let res = a;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

export type MonkWorkActivity =
  | 'praying'
  | 'playing_organ'
  | 'singing'
  | 'studying'
  | 'copying'
  | 'illuminating'
  | 'cataloging'
  | 'inspecting'
  | 'dining'
  | 'cooking'
  | 'gardening'
  | 'farming'
  | 'stables'
  | 'apothecary'
  | 'idle';

export class MonkAgent {
  public readonly def: MonkDefinition;
  public floor: FloorId = 0;
  public gx: number;
  public gy: number;
  public facingAngle = 0; // radianes en espacio de rejilla (gx, gy)
  public facingOctant = 2;
  public state: MonkAIState = 'RUTINA';
  public alertMeter = 0; // 0..1 margen de reacción local
  public currentRoutine: MonkSlotRoutine | null = null;
  public path: GridPoint[] = [];
  public carriesActiveLantern = false;
  public isSleeping = false;

  public readonly sprite: Phaser.GameObjects.Image;
  public readonly nameLabel: Phaser.GameObjects.Text;
  public readonly statusBadge: Phaser.GameObjects.Text;
  public readonly speechBubble: Phaser.GameObjects.Text;
  public readonly traySprite: Phaser.GameObjects.Image;
  public readonly lanternSprite: Phaser.GameObjects.Image;
  public readonly lanternGlow: Phaser.GameObjects.Image;

  private labelsVisible = true;
  private waypointIndex = 0;
  private waitTimer = 0;
  private blockedRetryTimer = 0;
  private headingToBed = false;
  private alertHoldTimer = 0;
  private walkAnimTimer = 0;
  private walkFrame = 0;
  private posePhase = Math.random() * Math.PI * 2;
  private speechTimer = 0;
  private murmurCooldown = 6 + Math.random() * 14;
  private playerGreetCooldown = 5 + Math.random() * 8;
  private peerGreetCooldown = 8 + Math.random() * 10;
  private peerPauseTimer = 0;
  private peerLookTarget: GridPoint | null = null;
  private idleGlanceTimer = 2.5 + Math.random() * 3.5;
  private idleGlanceOffset = 0;
  public activeWork: MonkWorkActivity = 'idle';
  public reading = false;
  public dining = false;
  public seatedAtDesk = false;
  private lastSeenPos: GridPoint | null = null;
  private investigateTimer = 0;
  private searchPhase = 0;
  private investigatingPos: GridPoint | null = null;

  constructor(
    scene: Phaser.Scene,
    def: MonkDefinition,
    initialSlotId: string,
    stealth: StealthConfig,
    initialGameHour?: number
  ) {
    this.def = def;
    const routine = def.schedule[initialSlotId] ?? Object.values(def.schedule)[0];
    this.currentRoutine = routine;
    if (initialGameHour !== undefined && this.shouldSleepAt(initialGameHour) && def.sleepWindow) {
      this.isSleeping = true;
      this.floor = def.sleepWindow.floor ?? 0;
      this.gx = def.sleepWindow.gx;
      this.gy = def.sleepWindow.gy;
      this.facingOctant = def.sleepWindow.facing;
      this.facingAngle = screenOctantToGridAngle(def.sleepWindow.facing);
    } else {
      const startWp = routine.waypoints[0];
      this.floor = startWp.floor ?? 0;
      this.gx = startWp.gx;
      this.gy = startWp.gy;
      if (startWp.facing !== undefined) {
        this.facingOctant = startWp.facing;
        this.facingAngle = screenOctantToGridAngle(startWp.facing);
      }
    }

    const pos = gridToIso(this.gx, this.gy);
    this.sprite = scene.add.image(pos.x, pos.y, `monk_${def.visualKey}_${this.facingOctant}_0`);
    this.sprite.setOrigin(0.5, 39 / 44);
    this.sprite.setDepth(isoDepth(this.gx, this.gy, 8));

    this.nameLabel = scene.add.text(pos.x, pos.y - 44, def.name, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '11px',
      color: '#f0e6d2',
      stroke: '#12100d',
      strokeThickness: 3
    });
    this.nameLabel.setScale(0.45);
    this.nameLabel.setOrigin(0.5, 1);
    this.nameLabel.setDepth(25100);

    this.statusBadge = scene.add.text(pos.x, pos.y - 55, '', {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#141210',
      strokeThickness: 3
    });
    this.statusBadge.setOrigin(0.5, 1);
    this.statusBadge.setDepth(25200);
    this.statusBadge.setVisible(false);

    this.speechBubble = scene.add.text(pos.x, pos.y - 52, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '10px',
      fontStyle: 'italic',
      color: '#f5ead2',
      stroke: '#120f0c',
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: 220 }
    });
    this.speechBubble.setScale(0.45);
    this.speechBubble.setOrigin(0.5, 1);
    this.speechBubble.setDepth(25300);
    this.speechBubble.setVisible(false);

    this.traySprite = scene.add.image(pos.x + 8, pos.y - 16, 'food_tray');
    this.traySprite.setOrigin(0.5, 0.5);
    this.traySprite.setVisible(false);

    this.lanternSprite = scene.add.image(pos.x + 9, pos.y - 14, 'lantern_0');
    this.lanternSprite.setOrigin(0.5, 0.5);
    this.lanternSprite.setVisible(false);

    const lanternColor = Phaser.Display.Color.HexStringToColor(stealth.npcLantern.color).color;
    this.lanternGlow = scene.add.image(pos.x + 9, pos.y - 14, 'light_glow');
    this.lanternGlow.setBlendMode(Phaser.BlendModes.ADD);
    this.lanternGlow.setTint(lanternColor);
    this.lanternGlow.setScale((stealth.npcLantern.radius * 1.15) / 128);
    this.lanternGlow.setDepth(20515);
    this.lanternGlow.setAlpha(0);
  }

  public shouldSleepAt(hour: number): boolean {
    const sw = this.def.sleepWindow;
    if (!sw) return false;
    const h = ((hour % 24) + 24) % 24;
    if (sw.startHour <= sw.endHour) {
      return h >= sw.startHour && h < sw.endHour;
    }
    return h >= sw.startHour || h < sw.endHour;
  }

  public setSlot(slotId: string, instantPlace = false, currentGameHour?: number): void {
    const routine = this.def.schedule[slotId];
    if (!routine) return;
    this.currentRoutine = routine;
    this.waypointIndex = 0;
    this.waitTimer = 0;
    this.blockedRetryTimer = instantPlace ? 0 : routine.delay ?? 0;
    if (instantPlace || this.state === 'RUTINA') this.path = [];

    if (instantPlace) {
      if (
        currentGameHour !== undefined &&
        this.shouldSleepAt(currentGameHour) &&
        this.def.sleepWindow
      ) {
        const sw = this.def.sleepWindow;
        this.isSleeping = true;
        this.floor = sw.floor ?? 0;
        this.gx = sw.gx;
        this.gy = sw.gy;
        this.facingOctant = sw.facing;
        this.facingAngle = screenOctantToGridAngle(sw.facing);
      } else if (routine.waypoints.length > 0) {
        this.isSleeping = false;
        const wp = routine.waypoints[0];
        this.floor = wp.floor ?? 0;
        this.gx = wp.gx;
        this.gy = wp.gy;
        if (wp.facing !== undefined) {
          this.facingOctant = wp.facing;
          this.facingAngle = screenOctantToGridAngle(wp.facing);
        }
      }
      this.headingToBed = this.isSleeping;
      this.resetAlert();
    }
  }

  public resetAlert(): void {
    this.state = 'RUTINA';
    this.alertMeter = 0;
    this.alertHoldTimer = 0;
    this.lastSeenPos = null;
    this.investigateTimer = 0;
    this.searchPhase = 0;
    this.investigatingPos = null;
  }

  // La franja identifica la agenda. Solo guardamos el tramo que falta recorrer.
  public capture() {
    return {
      id: this.def.id,
      floor: this.floor,
      gx: this.gx,
      gy: this.gy,
      facingAngle: this.facingAngle,
      facingOctant: this.facingOctant,
      state: this.state,
      alertMeter: this.alertMeter,
      alertHoldTimer: this.alertHoldTimer,
      waypointIndex: this.waypointIndex,
      waitTimer: this.waitTimer,
      blockedRetryTimer: this.blockedRetryTimer,
      headingToBed: this.headingToBed,
      isSleeping: this.isSleeping,
      carriesActiveLantern: this.carriesActiveLantern,
      investigateTimer: this.investigateTimer,
      searchPhase: this.searchPhase,
      lastSeenPos: this.lastSeenPos,
      investigatingPos: this.investigatingPos,
      peerPauseTimer: this.peerPauseTimer,
      peerLookTarget: this.peerLookTarget,
      idleGlanceTimer: this.idleGlanceTimer,
      idleGlanceOffset: this.idleGlanceOffset,
      peerGreetCooldown: this.peerGreetCooldown,
      playerGreetCooldown: this.playerGreetCooldown,
      murmurCooldown: this.murmurCooldown,
      speechTimer: this.speechTimer,
      walkFrame: this.walkFrame,
      walkAnimTimer: this.walkAnimTimer,
      speech: this.speechTimer > 0 ? this.speechBubble.text : '',
      path: this.path.map(p => [p.gx, p.gy] as [number, number])
    };
  }

  public restore(saved: MonkSnapshot, slotId: string): void {
    this.currentRoutine = this.def.schedule[slotId];
    this.floor = saved.floor;
    this.gx = saved.gx;
    this.gy = saved.gy;
    this.facingAngle = saved.facingAngle;
    this.facingOctant = saved.facingOctant;
    this.state = saved.state;
    this.alertMeter = saved.alertMeter;
    this.alertHoldTimer = saved.alertHoldTimer;
    this.waypointIndex = saved.waypointIndex;
    this.waitTimer = saved.waitTimer;
    this.blockedRetryTimer = saved.blockedRetryTimer;
    this.headingToBed = saved.headingToBed;
    this.isSleeping = saved.isSleeping;
    this.carriesActiveLantern = saved.carriesActiveLantern;
    this.investigateTimer = saved.investigateTimer;
    this.searchPhase = saved.searchPhase;
    this.lastSeenPos = saved.lastSeenPos;
    this.investigatingPos = saved.investigatingPos;
    this.peerPauseTimer = saved.peerPauseTimer;
    this.peerLookTarget = saved.peerLookTarget;
    this.idleGlanceTimer = saved.idleGlanceTimer;
    this.idleGlanceOffset = saved.idleGlanceOffset;
    this.peerGreetCooldown = saved.peerGreetCooldown;
    this.playerGreetCooldown = saved.playerGreetCooldown;
    this.murmurCooldown = saved.murmurCooldown;
    this.speechTimer = saved.speechTimer;
    this.walkFrame = saved.walkFrame;
    this.walkAnimTimer = saved.walkAnimTimer;
    this.speechBubble.setText(saved.speech);
    this.path = saved.path.map(([gx, gy]) => ({ gx, gy }));
  }

  public resetForRun(): void {
    this.idleGlanceOffset = 0;
    this.idleGlanceTimer = 2.5 + Math.random() * 3.5;
    this.murmurCooldown = 6 + Math.random() * 14;
    this.playerGreetCooldown = 5 + Math.random() * 8;
    this.peerGreetCooldown = 8 + Math.random() * 10;
    this.resetAlert();
    this.blockedRetryTimer = 0;
    this.peerPauseTimer = 0;
    this.peerLookTarget = null;
    this.speechTimer = 0;
    this.walkFrame = 0;
    this.walkAnimTimer = 0;
    this.activeWork = 'idle';
  }

  public setLabelsVisible(visible: boolean): void {
    this.labelsVisible = visible;
    this.nameLabel.setVisible(visible);
  }

  public getLanternWorldPos(): { x: number; y: number } {
    return { x: this.lanternSprite.x, y: this.lanternSprite.y };
  }

  public update(dt: number, deltaMs: number, ctx: MonkWorldContext): void {
    // Temporizadores de vida cotidiana (murmullos, saludos y pausa al cruzarse)
    if (this.speechTimer > 0) {
      this.speechTimer = Math.max(0, this.speechTimer - dt);
    }
    if (this.murmurCooldown > 0) this.murmurCooldown -= dt;
    if (this.playerGreetCooldown > 0) this.playerGreetCooldown -= dt;
    if (this.peerGreetCooldown > 0) this.peerGreetCooldown -= dt;

    if (this.peerPauseTimer > 0) {
      this.peerPauseTimer = Math.max(0, this.peerPauseTimer - dt);
      if (this.peerLookTarget && this.state === 'RUTINA' && !this.isSleeping &&
          !(ctx.peers && ctx.playerRestricted && ctx.playerFloor === this.floor &&
            Math.hypot(ctx.playerGx - this.gx, ctx.playerGy - this.gy) <= this.getDetectionRange(ctx))) {
        this.lookAt(this.peerLookTarget.gx, this.peerLookTarget.gy, dt * 8);
        this.walkFrame = 0;
        this.syncVisuals(ctx);
        return;
      }
    }

    // 1. Determina alcance visual actual (día vs noche luz/sombra)
    const range = this.getDetectionRange(ctx);

    // 2. Farol nocturno del monje (apagado mientras duerme)
    const wantsToSleep = this.shouldSleepAt(ctx.currentGameHour);
    if (wantsToSleep !== this.headingToBed && this.state === 'RUTINA') {
      this.headingToBed = wantsToSleep;
      this.path = [];
      this.waitTimer = 0;
      // Escalonar la salida de las celdas tras el despertar común de las 05:30.
      this.blockedRetryTimer = !wantsToSleep && ctx.peers ? ctx.peers.indexOf(this) * .85 : 0;
    }
    if (this.isSleeping && (!wantsToSleep || this.state !== 'RUTINA')) {
      this.isSleeping = false;
      this.path = [];
    }
    this.carriesActiveLantern =
      !this.isSleeping && this.def.carriesLanternAtNight && ctx.torchIntensity > 0.65;

    // 3. Percepción del jugador (solo en la misma planta, zona restringida y sin escolta/cooldown)
    const sameFloor = this.floor === ctx.playerFloor;
    const canDetect =
      sameFloor && ctx.playerRestricted && !ctx.escortInProgress && ctx.escortCooldown <= 0;

    if (!sameFloor && (this.state === 'SOSPECHA' || this.state === 'ALERTA')) {
      this.state = 'RUTINA';
      this.alertMeter = 0;
      this.lastSeenPos = null;
      this.investigatingPos = null;
      this.path = [];
    }

    if (this.isSleeping) {
      this.walkFrame = 0;
      this.alertMeter = Math.max(
        0,
        this.alertMeter - dt * ctx.stealth.detection.suspicionDecayPerSecond
      );
      const wakeRadius = ctx.stealth.vision.sleepLanternWakeRadiusTiles ?? 1.85;
      const distToPlayer = Math.hypot(ctx.playerGx - this.gx, ctx.playerGy - this.gy);
      if (
        canDetect &&
        ctx.playerLanternOn &&
        distToPlayer <= wakeRadius &&
        this.hasLineOfSight(ctx.playerGx, ctx.playerGy, ctx)
      ) {
        this.isSleeping = false;
        this.state = 'SOSPECHA';
        this.alertMeter = Math.max(this.alertMeter, 0.35);
        this.lastSeenPos = { gx: ctx.playerGx, gy: ctx.playerGy };
        this.investigateTimer = ctx.stealth.detection.investigateDurationSeconds;
        this.investigatingPos = null;
        this.path = [];
        ctx.onSuspicionTriggered(this);
      }
      this.syncVisuals(ctx);
      return;
    }

    const seesPlayer = canDetect && this.canSeePoint(ctx.playerGx, ctx.playerGy, range, ctx);

    if (this.state === 'ESCOLTA') {
      // Durante la escolta, la escena coordina al monje y al jugador hacia la celda
      this.updateEscortWalk(dt, deltaMs, ctx);
    } else if (this.state === 'ALERTA') {
      if (!seesPlayer) {
        this.state = 'SOSPECHA';
        this.alertMeter = Math.min(this.alertMeter, 0.7);
      } else {
        this.lastSeenPos = { gx: ctx.playerGx, gy: ctx.playerGy };
        this.alertHoldTimer -= dt;
        this.lookAt(ctx.playerGx, ctx.playerGy, dt * 8);
        if (this.alertHoldTimer <= 0) ctx.onTriggerEscort(this);
      }
    } else {
      if (seesPlayer) {
        const wasRoutine = this.state === 'RUTINA';
        this.lastSeenPos = { gx: ctx.playerGx, gy: ctx.playerGy };
        this.investigateTimer = ctx.stealth.detection.investigateDurationSeconds;
        this.investigatingPos = null;
        this.path = [];
        this.state = 'SOSPECHA';
        if (wasRoutine) {
          ctx.onSuspicionTriggered(this);
        }
        this.lookAt(ctx.playerGx, ctx.playerGy, dt * 6);
        const rate = 1 / Math.max(0.4, ctx.stealth.detection.reactionMarginSeconds);
        this.alertMeter = Math.min(1, this.alertMeter + dt * rate);

        if (this.alertMeter >= 1) {
          this.state = 'ALERTA';
          this.alertHoldTimer = 0.55;
          this.path = [];
          ctx.onSuspicionTriggered(this);
        }
      } else if (this.state === 'SOSPECHA') {
        if (this.lastSeenPos && sameFloor) {
          if (!this.investigatingPos) {
            const bounds = ctx.getFloorBounds(this.floor);
            this.path = findGridPath(
              { gx: this.gx, gy: this.gy },
              this.lastSeenPos,
              bounds.width,
              bounds.height,
              (tx, ty) => ctx.isWalkableOnFloor(this.floor, tx, ty, this)
            );
            this.investigatingPos = { ...this.lastSeenPos };
            this.searchPhase = (ctx.time * 0.004) % (2 * Math.PI);
          }

          this.searchPhase = (this.searchPhase + dt * 4) % (2 * Math.PI);
          if (this.canFollowPath(ctx)) {
            this.followPathStep(dt, deltaMs, this.def.speed * 0.92, 0.12);
            this.alertMeter = Math.max(
              0,
              this.alertMeter - dt * ctx.stealth.detection.suspicionDecayPerSecond * 0.5
            );
          } else {
            this.walkFrame = 0;
            this.investigateTimer = Math.max(0, this.investigateTimer - dt);
            this.facingAngle = normalizeAngle(
              this.facingAngle + Math.sin(this.searchPhase) * dt * 1.4
            );
            this.facingOctant = gridVectorToScreenOctant(
              Math.cos(this.facingAngle),
              Math.sin(this.facingAngle)
            );
            this.alertMeter = Math.max(
              0,
              this.alertMeter - dt * ctx.stealth.detection.suspicionDecayPerSecond
            );
            if (this.investigateTimer <= 0 && this.alertMeter <= 0.01) {
              this.state = 'RUTINA';
              this.lastSeenPos = null;
              this.investigatingPos = null;
              this.path = [];
            }
          }
        } else {
          this.alertMeter = Math.max(
            0,
            this.alertMeter - dt * ctx.stealth.detection.suspicionDecayPerSecond
          );
          if (this.alertMeter <= 0.01) {
            this.state = 'RUTINA';
            this.investigatingPos = null;
          }
        }
      } else {
        this.alertMeter = Math.max(
          0,
          this.alertMeter - dt * ctx.stealth.detection.suspicionDecayPerSecond
        );
        if (wantsToSleep && this.def.sleepWindow) {
          this.updateSleepWalk(dt, deltaMs, ctx);
        } else {
          this.updateRoutineMovement(dt, deltaMs, ctx);
          this.updateAmbientSocialLife(dt, ctx);
        }
      }
    }

    this.syncVisuals(ctx);
  }

  public startEscortPath(
    target: GridPoint,
    width: number,
    height: number,
    isWalkable: (x: number, y: number) => boolean
  ): void {
    this.isSleeping = false;
    this.state = 'ESCOLTA';
    this.path = findGridPath({ gx: this.gx, gy: this.gy }, target, width, height, isWalkable);
  }

  public isEscortComplete(): boolean {
    return this.state === 'ESCOLTA' && this.path.length === 0;
  }

  private updateEscortWalk(dt: number, deltaMs: number, ctx: MonkWorldContext): void {
    const target = this.path[this.path.length - 1];
    if (!this.canFollowPath(ctx)) {
      if (target) {
        const { width, height } = ctx.getFloorBounds(this.floor);
        this.path = findGridPath(this, target, width, height,
          (x, y) => ctx.isWalkableOnFloor(this.floor, x, y));
      }
      if (!this.canFollowPath(ctx)) {
        this.walkFrame = 0;
        return;
      }
    }
    const next = this.path[0];
    const dx = next.gx - this.gx;
    const dy = next.gy - this.gy;
    const dist = Math.hypot(dx, dy);
    const speed = this.def.speed * 1.45;

    if (dist < 0.12) {
      this.path.shift();
    } else {
      const step = Math.min(dist, speed * dt);
      this.gx += (dx / dist) * step;
      this.gy += (dy / dist) * step;
      this.facingAngle = Math.atan2(dy, dx);
      this.facingOctant = gridVectorToScreenOctant(dx, dy);
      this.advanceWalkAnim(deltaMs);
    }
  }

  private moveToward(
    targetFloor: FloorId,
    targetGx: number,
    targetGy: number,
    speed: number,
    dt: number,
    deltaMs: number,
    ctx: MonkWorldContext
  ): 'arrived' | 'moving' | 'blocked' {
    if (this.floor !== targetFloor) {
      const stair = nextStair(ctx.stairs, this.floor, targetFloor);
      if (!stair) return 'blocked';

      const distToStair = Math.hypot(stair.fromGx - this.gx, stair.fromGy - this.gy);
      if (distToStair < 0.28) {
        if (ctx.peers?.some(other => other !== this && other.def.id !== 'monje_prueba_a62' &&
          other.floor === stair.toFloor &&
          Math.hypot(other.gx - stair.toGx, other.gy - stair.toGy) < .65)) return 'moving';
        this.floor = stair.toFloor;
        this.gx = stair.toGx;
        this.gy = stair.toGy;
        this.path = [];
        return 'moving';
      }

      if (this.path.length === 0) {
        const bounds = ctx.getFloorBounds(this.floor);
        this.path = findGridPath(
          { gx: this.gx, gy: this.gy },
          { gx: stair.fromGx, gy: stair.fromGy },
          bounds.width,
          bounds.height,
          (tx, ty) => ctx.isWalkableOnFloor(this.floor, tx, ty, this)
        );
        if (this.path.length === 0) {
          return 'blocked';
        }
      }

      if (this.canFollowPath(ctx)) this.advanceRoutine(dt, deltaMs, speed, ctx);
      return 'moving';
    }

    const distToGoal = Math.hypot(targetGx - this.gx, targetGy - this.gy);
    if (distToGoal < 0.16) {
      return 'arrived';
    }

    if (this.path.length === 0) {
      if (!ctx.isWalkableOnFloor(this.floor, Math.floor(targetGx), Math.floor(targetGy), this)) {
        return 'blocked';
      }
      const bounds = ctx.getFloorBounds(this.floor);
      this.path = findGridPath(
        { gx: this.gx, gy: this.gy },
        { gx: targetGx, gy: targetGy },
        bounds.width,
        bounds.height,
        (tx, ty) => ctx.isWalkableOnFloor(this.floor, tx, ty, this)
      );
      if (this.path.length === 0) {
        return 'blocked';
      }
    }

    if (this.canFollowPath(ctx)) this.advanceRoutine(dt, deltaMs, speed, ctx);
    return 'moving';
  }

  private advanceRoutine(dt: number, deltaMs: number, speed: number, ctx: MonkWorldContext): void {
    const next = this.path[0];
    const distance = Math.hypot(next.gx - this.gx, next.gy - this.gy);
    if (ctx.peers && distance >= .1) {
      const step = Math.min(1, speed * dt / distance);
      const x = this.gx + (next.gx - this.gx) * step;
      const y = this.gy + (next.gy - this.gy) * step;
      const blocker = ctx.peers.find(p => p !== this && p.def.id !== 'monje_prueba_a62' &&
        p.floor === this.floor &&
        Math.hypot(p.gx - x, p.gy - y) < Math.min(.62, Math.hypot(p.gx - this.gx, p.gy - this.gy)));
      if (blocker) {
        this.walkFrame = 0;
        this.yieldPassage(ctx, blocker);
        return;
      }
    }
    this.followPathStep(dt, deltaMs, speed, .1);
  }

  // Desvío local de un quinto de losa. Conservar el resto del itinerario.
  private yieldPassage(ctx: MonkWorldContext, blocker: MonkAgent): void {
    this.blockedRetryTimer = .18;
    const ahead = blocker.path[0];
    // En una fila, aguardar el paso del anterior sin intentar adelantarlo.
    if (ahead && Math.hypot(ahead.gx - blocker.gx, ahead.gy - blocker.gy) > .1 &&
        (ahead.gx - blocker.gx) * (blocker.gx - this.gx) +
        (ahead.gy - blocker.gy) * (blocker.gy - this.gy) > .04 &&
        blocker.blockedRetryTimer <= 0) return;
    const peers = ctx.peers!.filter(p => p !== this && p.floor === this.floor);
    const left = Math.floor(this.gx) - 3;
    const top = Math.floor(this.gy) - 3;
    const local = (p: GridPoint) => ({ gx: (p.gx - left) * 5, gy: (p.gy - top) * 5 });
    const world = (p: GridPoint) => ({ gx: p.gx / 5 + left, gy: p.gy / 5 + top });
    const free = (x: number, y: number) => {
      const { gx, gy } = world({ gx: x + .5, gy: y + .5 });
      return ctx.isWalkableOnFloor(this.floor, Math.floor(gx), Math.floor(gy)) &&
        peers.every(p => Math.hypot(p.gx - gx, p.gy - gy) >= .73);
    };
    for (let i = this.path.length - 1; i >= 0; i--) {
      const goal = local(this.path[i]);
      if (goal.gx < 0 || goal.gy < 0 || goal.gx >= 35 || goal.gy >= 35 ||
          !free(Math.floor(goal.gx), Math.floor(goal.gy))) continue;
      const path = findGridPath(local(this), goal, 35, 35, free);
      if (path.length) {
        this.path.splice(0, i + 1, ...path.map(world));
        return;
      }
    }
    // En un encuentro frontal, dejar libre el centro al que viene de frente.
    this.path = [];
    const dx = blocker.gx - this.gx;
    const dy = blocker.gy - this.gy;
    for (const [x, y] of [[-dy, dx], [dy, -dx], [-dx, -dy]]) {
      const gx = this.gx + x * .65;
      const gy = this.gy + y * .65;
      if (free(Math.floor((gx - left) * 5), Math.floor((gy - top) * 5)) &&
          peers.every(p => Math.hypot(p.gx - gx, p.gy - gy) > .62)) {
        this.path.push({ gx, gy });
        break;
      }
    }
  }

  private canFollowPath(ctx: MonkWorldContext): boolean {
    const next = this.path[0];
    if (!next) return false;
    const x = Math.floor(this.gx);
    const y = Math.floor(this.gy);
    const nx = Math.floor(next.gx);
    const ny = Math.floor(next.gy);
    const walkable = (tx: number, ty: number) => ctx.isWalkableOnFloor(this.floor, tx, ty);
    if (walkable(nx, ny) && (x === nx || y === ny || (walkable(nx, y) && walkable(x, ny)))) return true;
    this.path = [];
    return false;
  }

  private updateSleepWalk(dt: number, deltaMs: number, ctx: MonkWorldContext): void {
    const sw = this.def.sleepWindow;
    if (!sw) return;

    if (this.blockedRetryTimer > 0) {
      this.blockedRetryTimer = Math.max(0, this.blockedRetryTimer - dt);
      this.walkFrame = 0;
      return;
    }

    const targetFloor: FloorId = sw.floor ?? 0;
    const status = this.moveToward(targetFloor, sw.gx, sw.gy, this.def.speed, dt, deltaMs, ctx);
    if (status === 'arrived') {
      this.isSleeping = true;
      this.path = [];
      this.walkFrame = 0;
      this.carriesActiveLantern = false;
      this.facingOctant = sw.facing;
      this.facingAngle = screenOctantToGridAngle(sw.facing);
    } else if (status === 'blocked') {
      this.blockedRetryTimer = 1.5;
      this.walkFrame = 0;
    }
  }

  private updateRoutineMovement(dt: number, deltaMs: number, ctx: MonkWorldContext): void {
    if (!this.currentRoutine || this.currentRoutine.waypoints.length === 0) {
      this.walkFrame = 0;
      return;
    }

    if (this.blockedRetryTimer > 0) {
      this.blockedRetryTimer = Math.max(0, this.blockedRetryTimer - dt);
      this.walkFrame = 0;
      return;
    }

    const wp = this.currentRoutine.waypoints[this.waypointIndex % this.currentRoutine.waypoints.length];
    const targetFloor: FloorId = wp.floor ?? 0;
    const status = this.moveToward(targetFloor, wp.gx, wp.gy, this.def.speed, dt, deltaMs, ctx);

    if (status === 'arrived') {
      this.path = [];
      this.walkFrame = 0;
      if (wp.facing !== undefined) {
        // Completar los últimos píxeles de aproximación al teclado.
        if (wp.fixedFacing) {
          const step = Math.min(1, this.def.speed * dt / Math.max(.001, Math.hypot(wp.gx-this.gx, wp.gy-this.gy)));
          this.gx += (wp.gx-this.gx)*step;
          this.gy += (wp.gy-this.gy)*step;
        }
        // Miradas sutiles naturales hacia los lados mientras espera de día
        if (!ctx.isNight && !wp.fixedFacing) {
          this.idleGlanceTimer -= dt;
          if (this.idleGlanceTimer <= 0) {
            this.idleGlanceTimer = 3.2 + Math.random() * 3.4;
            this.idleGlanceOffset =
              this.idleGlanceOffset === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0;
          }
        } else {
          this.idleGlanceOffset = 0;
        }
        const glanceOct = (wp.facing + this.idleGlanceOffset + 8) % 8;
        const targetAngle = screenOctantToGridAngle(glanceOct);
        const diff = normalizeAngle(targetAngle - this.facingAngle);
        this.facingAngle = normalizeAngle(this.facingAngle + diff * Math.min(1, dt * 5));
        this.facingOctant = glanceOct;
      }
      this.waitTimer += dt;
      if (this.waitTimer >= wp.waitSeconds) {
        this.waitTimer = 0;
        this.waypointIndex = (this.waypointIndex + 1) % this.currentRoutine.waypoints.length;
      }
    } else if (status === 'blocked') {
      this.blockedRetryTimer = 1.5;
      this.walkFrame = 0;
      this.waypointIndex = (this.waypointIndex + 1) % this.currentRoutine.waypoints.length;
    }
  }

  private followPathStep(
    dt: number,
    deltaMs: number,
    speed: number,
    arrivalThreshold: number
  ): void {
    const next = this.path[0];
    if (!next) {
      this.walkFrame = 0;
      return;
    }
    const dx = next.gx - this.gx;
    const dy = next.gy - this.gy;
    const dist = Math.hypot(dx, dy);

    if (dist < arrivalThreshold) {
      this.path.shift();
    } else {
      const step = Math.min(dist, speed * dt);
      this.gx += (dx / dist) * step;
      this.gy += (dy / dist) * step;
      const targetAngle = Math.atan2(dy, dx);
      const diff = normalizeAngle(targetAngle - this.facingAngle);
      this.facingAngle = normalizeAngle(this.facingAngle + diff * Math.min(1, dt * 9));
      this.facingOctant = gridVectorToScreenOctant(dx, dy);
      this.advanceWalkAnim(deltaMs);
    }
  }

  private advanceWalkAnim(deltaMs: number): void {
    this.walkAnimTimer += deltaMs;
    if (this.walkAnimTimer >= 135) {
      this.walkAnimTimer = 0;
      this.walkFrame = (this.walkFrame + 1) % 4;
    }
  }

  public sayBrief(text: string, durationSeconds = 2.8): void {
    this.speechBubble.setText(text);
    this.speechTimer = durationSeconds;
  }

  public canGreetPeer(): boolean {
    return (
      this.state === 'RUTINA' &&
      !this.isSleeping &&
      this.peerGreetCooldown <= 0 &&
      this.peerPauseTimer <= 0 &&
      this.speechTimer <= 0
    );
  }

  public triggerPeerGreeting(otherGx: number, otherGy: number, line: string, pauseSeconds = 1.1): void {
    this.peerGreetCooldown = 34 + Math.random() * 14;
    this.peerPauseTimer = pauseSeconds;
    this.peerLookTarget = { gx: otherGx, gy: otherGy };
    this.sayBrief(line, 2.4);
  }

  private updateAmbientSocialLife(dt: number, ctx: MonkWorldContext): void {
    if (this.floor !== ctx.playerFloor || this.state !== 'RUTINA' || this.isSleeping) return;
    const distToPlayer = Math.hypot(ctx.playerGx - this.gx, ctx.playerGy - this.gy);

    const voice = dialogues.monks[this.def.id as keyof typeof dialogues.monks]?.ambient;
    if (!voice) return;

    // 1. Saludo o mirada recelosa cuando el protagonista pasa cerca de día en zona permitida
    if (!ctx.isNight && !ctx.playerRestricted && distToPlayer < 2.5 && this.playerGreetCooldown <= 0 && this.speechTimer <= 0) {
      this.playerGreetCooldown = 26 + Math.random() * 14;
      this.lookAt(ctx.playerGx, ctx.playerGy, Math.min(1, dt * 18 + 0.6));
      if (ctx.globalSuspicion >= 40) {
        const wary = [voice.wary, '¿Qué buscas por aquí?', 'No te demores, Álvar.'];
        this.sayBrief(wary[Math.floor(Math.random() * wary.length)], 2.6);
      } else {
        const greets = [voice.greeting, 'Dios te guarde.', 'Buen día, Álvar.'];
        this.sayBrief(greets[Math.floor(Math.random() * greets.length)], 2.4);
      }
      return;
    }

    // 2. Murmullo espontáneo de oficio, misa o refectorio cuando está cerca de la cámara
    if (distToPlayer < 13.5 && this.murmurCooldown <= 0 && this.speechTimer <= 0) {
      const room = ctx.roomAt(this.floor, this.gx, this.gy);
      this.murmurCooldown = 14 + Math.random() * 14;
      const inChurch = room !== undefined ? room === 'iglesia' || room === 'coro' :
        this.floor === 0 && this.gx >= 41 && this.gx <= 57 && this.gy >= 16 && this.gy <= 26;
      const inRefectory = room !== undefined ? room === 'comedor' :
        this.floor === 1 && this.gx >= 16 && this.gx <= 28 && this.gy >= 11 && this.gy <= 21;

      if (inChurch && (ctx.slotId === 'laudes' || ctx.slotId === 'visperas')) {
        if (this.def.id === 'prior') {
          const massLines = ['Dominus vobiscum...', 'Oremus, hermanos.', 'In nomine Patris...'];
          this.sayBrief(massLines[Math.floor(Math.random() * massLines.length)], 3.0);
          return;
        }
        if (this.def.id === 'monaguillo') {
          const acoLines = ['Et cum spiritu tuo.', 'Amén.', 'Gloria in excelsis...'];
          this.sayBrief(acoLines[Math.floor(Math.random() * acoLines.length)], 2.6);
          return;
        }
      }

      if (ctx.slotId === 'sexta' && inRefectory) {
        if (this.def.id === 'prior') {
          const pulpitLines = ['Podéis comer, hermanos.', 'Escuchad la lectura de hoy...', 'Comed en silencio y gratitud.'];
          this.sayBrief(pulpitLines[Math.floor(Math.random() * pulpitLines.length)], 3.0);
          return;
        }
        if (this.def.id === 'cocinero') {
          const serveLines = ['Aquí tenéis el caldo caliente.', 'Pan recién horneado, hermanos.', 'Buen provecho, hermanos.'];
          this.sayBrief(serveLines[Math.floor(Math.random() * serveLines.length)], 2.8);
          return;
        }
      }

      const pool = ctx.isNight
        ? dialogues.nightMurmurs
        : voice.murmurs;
      this.sayBrief(pool[Math.floor(Math.random() * pool.length)], 2.9);
    }
  }

  private lookAt(tx: number, ty: number, lerpFactor: number): void {
    const dx = tx - this.gx;
    const dy = ty - this.gy;
    if (Math.hypot(dx, dy) < 0.01) return;
    const target = Math.atan2(dy, dx);
    const diff = normalizeAngle(target - this.facingAngle);
    this.facingAngle = normalizeAngle(this.facingAngle + diff * Math.min(1, lerpFactor));
    this.facingOctant = gridVectorToScreenOctant(Math.cos(this.facingAngle), Math.sin(this.facingAngle));
  }

  private canSeePoint(px: number, py: number, maxRange: number, ctx: MonkWorldContext): boolean {
    const dx = px - this.gx;
    const dy = py - this.gy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRange) return false;

    const halfFovRad = Phaser.Math.DegToRad(ctx.stealth.vision.fovDegrees * 0.5);
    const angleToTarget = Math.atan2(dy, dx);
    const angleDiff = Math.abs(normalizeAngle(angleToTarget - this.facingAngle));

    const inPeripheral = dist <= ctx.stealth.vision.peripheralRadiusTiles;
    if (!inPeripheral && angleDiff > halfFovRad) return false;

    return this.hasLineOfSight(px, py, ctx);
  }

  private getDetectionRange(ctx: MonkWorldContext): number {
    const vision = ctx.stealth.vision;
    if (!ctx.isNight) return vision.dayRangeTiles;
    const range = ctx.playerInLight ? vision.nightLitRangeTiles : vision.nightShadowRangeTiles;
    return range + (ctx.playerLanternOn ? vision.lanternBonusTiles : 0);
  }

  public hasLineOfSight(tx: number, ty: number, ctx: MonkWorldContext): boolean {
    return firstBlockingFraction(this, { gx: tx, gy: ty },
      (x, y) => ctx.blocksSightOnFloor(this.floor, x, y)) === null;
  }

  public computeVisionPolygon(ctx: MonkWorldContext, rays = 16): GridPoint[] {
    if (this.isSleeping || this.floor !== ctx.playerFloor) return [];
    const halfFov = Phaser.Math.DegToRad(ctx.stealth.vision.fovDegrees * 0.5);
    const range = this.getDetectionRange(ctx);
    const peripheral = Math.min(range, ctx.stealth.vision.peripheralRadiusTiles);
    const points: GridPoint[] = [];
    const ray = (angle: number, distance: number) => {
      const dx = Math.cos(this.facingAngle + angle) * distance;
      const dy = Math.sin(this.facingAngle + angle) * distance;
      const fraction = firstBlockingFraction(this, { gx: this.gx + dx, gy: this.gy + dy },
        (x, y) => ctx.blocksSightOnFloor(this.floor, x, y));
      const limit = fraction === null ? 1 : Math.max(0, fraction - 0.001);
      points.push({ gx: this.gx + dx * limit, gy: this.gy + dy * limit });
    };
    for (let i = 0; i <= rays; i++) ray(-halfFov + 2 * halfFov * i / rays, range);
    for (let i = 0; i <= rays; i++) ray(halfFov + (2 * Math.PI - 2 * halfFov) * i / rays, peripheral);
    return points;
  }

  public syncVisuals(ctx: MonkWorldContext): void {
    this.reading = this.dining = false;
    this.seatedAtDesk = false;
    const onPlayerFloor = this.floor === ctx.playerFloor;
    if (!onPlayerFloor) {
      this.sprite.setVisible(false);
      this.nameLabel.setVisible(false);
      this.statusBadge.setVisible(false);
      this.speechBubble.setVisible(false);
      this.traySprite.setVisible(false);
      this.lanternSprite.setVisible(false);
      this.lanternGlow.setAlpha(0);
      this.activeWork = 'idle';
      return;
    }

    this.sprite.setVisible(true);
    this.nameLabel.setVisible(this.labelsVisible);

    const iso = gridToIso(this.gx, this.gy);
    let sx = Math.round(iso.x);
    let sy = Math.round(iso.y);

    // Poses contextuales y trabajo activo cuando el monje está estacionario en rutina
    const isIdleRoutine =
      this.state === 'RUTINA' && !this.isSleeping && this.path.length === 0 && this.peerPauseTimer <= 0;
    let poseScaleY = 1;
    let poseAngle = 0;
    this.activeWork = 'idle';

    if (isIdleRoutine) {
      const room = ctx.roomAt(this.floor, this.gx, this.gy);
      const t = performance.now() * 0.0024 + this.posePhase;
      const inRefectory = room !== undefined ? room === 'comedor' :
        this.floor === 1 && this.gx >= 15 && this.gx <= 29 && this.gy >= 10 && this.gy <= 22;
      const inKitchen = room !== undefined ? room === 'cocina' :
        this.floor === 1 && this.gx >= 29 && this.gy >= 10 && this.gy <= 22;
      const inChurch = room !== undefined ? room === 'iglesia' || room === 'coro' :
        this.floor === 0 && this.gx >= 48 && this.gx <= 68 && this.gy >= 15 && this.gy <= 27;
      const inStudy = room !== undefined ? room === 'scriptorium' || room.startsWith('biblioteca') :
        this.floor === 0 && ((this.gx >= 54 && this.gx <= 68 && this.gy <= 15) || this.gx >= 68);
      const inBotica = room !== undefined ? room === 'botica' :
        this.floor === 0 && this.gx >= 33 && this.gx <= 48 && this.gy >= 15 && this.gy <= 27;
      const inGarden = room !== undefined ? room === 'jardin' || room === 'patio' :
        this.floor === 0 &&
        ((this.gx <= 32 && this.gy <= 8.5) || (this.gx >= 45 && this.gx <= 54 && this.gy >= 6.5 && this.gy <= 15));
      const inOrchard = room !== undefined ? room === 'huerto' :
        this.floor === 0 && this.gx <= 29 && this.gy > 7.5 && this.gy <= 15.5;
      const inStables = room !== undefined ? room === 'caballerizas' :
        this.floor === 0 && this.gx >= 11 && this.gx <= 29 && this.gy >= 17;

      const seatedOnBench = ctx.isBenchAt(this.floor, Math.floor(this.gx), Math.floor(this.gy));
      if (inRefectory) {
        this.activeWork = 'dining';
        poseScaleY = seatedOnBench ? 0.84 + Math.sin(t * 1.5) * 0.015 : 0.96;
        poseAngle = seatedOnBench ? Math.sin(t * 1.2) * 2.0 : 0;
        if (seatedOnBench) sy += 3;
      } else if (inChurch) {
        if (this.def.id === 'organista') {
          const keyboard = this.currentRoutine?.waypoints[0];
          const atKeys = !keyboard?.fixedFacing || Math.hypot(this.gx-keyboard.gx,this.gy-keyboard.gy) < .3;
          this.activeWork = atKeys ? 'playing_organ' : 'inspecting';
          poseScaleY = 0.94 + Math.sin(t * 3.8) * 0.02;
          poseAngle = Math.sin(t * 2.8) * 2.4;
          sy += 1;
        } else if (this.def.id === 'novicio_coro_1' || this.def.id === 'novicio_coro_2') {
          this.activeWork = 'singing';
          poseScaleY = 0.97 + Math.sin(t * 2.2) * 0.025;
          poseAngle = Math.sin(t * 1.6) * 2.8;
        } else {
          this.activeWork = 'praying';
          poseScaleY = seatedOnBench ? 0.85 + Math.sin(t * 0.9) * 0.012 : 0.96 + Math.sin(t * 0.8) * 0.015;
          poseAngle = 2.2 + Math.sin(t * 0.7) * 1.2;
          if (seatedOnBench) sy += 3;
        }
      } else if (inStudy) {
        const wp = this.currentRoutine?.waypoints[this.waypointIndex];
        const desk = room === 'scriptorium' && wp && deskAt(Math.floor(wp.gx)-1,Math.floor(wp.gy)-1);
        if (wp && desk && Math.hypot(wp.gx-this.gx,wp.gy-this.gy) < .17 &&
          ((desk === 'copy' && this.def.id === 'copista') || (desk === 'paint' && this.def.id === 'iluminador'))) {
          // Alinear la pose con el asiento al llegar dentro de la tolerancia de marcha.
          const seat = gridToIso(wp.gx,wp.gy);
          sx = seat.x;
          sy = seat.y - 16;
          this.seatedAtDesk = true;
        }
        if (this.def.id === 'copista') {
          this.activeWork = 'copying';
          poseScaleY = 0.85 + Math.sin(t * 2.2) * 0.015;
          poseAngle = -2.2 + Math.sin(t * 2.8) * 1.6;
          sy += 3;
        } else if (this.def.id === 'iluminador') {
          this.activeWork = 'illuminating';
          poseScaleY = 0.85 + Math.sin(t * 1.9) * 0.015;
          poseAngle = 2.0 + Math.sin(t * 2.4) * 1.8;
          sy += 3;
        } else if (this.def.id === 'bibliotecario') {
          this.activeWork = 'cataloging';
          poseScaleY = 0.96 + Math.sin(t * 1.1) * 0.015;
          poseAngle = Math.sin(t * 1.2) * 2.0;
        } else {
          this.activeWork = 'studying';
          poseScaleY = 0.95 + Math.sin(t * 1.3) * 0.012;
          poseAngle = -2.0 + Math.sin(t * 1.5) * 1.3;
        }
      } else if (this.def.id === 'celador') {
        this.activeWork = 'inspecting';
        poseScaleY = 0.97 + Math.sin(t * 1.6) * 0.015;
        poseAngle = Math.sin(t * 1.6) * 2.5;
      } else if (inKitchen) {
        this.activeWork = 'cooking';
        poseScaleY = 0.96 + Math.sin(t * 2.2) * 0.025;
        poseAngle = Math.sin(t * 2.4) * 3.5;
      } else if (inGarden && this.def.id === 'jardinero') {
        // Jardinero podando y cuidando setos/árboles con movimiento rítmico
        this.activeWork = 'gardening';
        poseScaleY = 0.93 + Math.sin(t * 2.0) * 0.03;
        poseAngle = Math.sin(t * 2.0) * 4.5;
      } else if (inOrchard && this.def.id === 'hortelano') {
        // Hortelano labrando bancales con vaivén de azada
        this.activeWork = 'farming';
        poseScaleY = 0.91 + Math.sin(t * 2.4) * 0.04;
        poseAngle = 3.0 + Math.sin(t * 2.4) * 5.0;
      } else if (inStables && this.def.id === 'mozo') {
        // Mozo de cuadras atendiendo caballos y sacos de grano
        this.activeWork = 'stables';
        poseScaleY = 0.93 + Math.sin(t * 2.1) * 0.03;
        poseAngle = Math.sin(t * 2.1) * 4.2;
      } else if (inBotica && this.def.id === 'boticario') {
        // Boticario removiendo tinturas y frascos
        this.activeWork = 'apothecary';
        poseScaleY = 0.96 + Math.sin(t * 1.8) * 0.02;
        poseAngle = Math.sin(t * 1.8) * 2.6;
      } else {
        poseScaleY = 0.99 + Math.sin(t * 0.9) * 0.015;
      }
    }

    if (this.isSleeping) {
      // Sprite dedicado acostado y arropado bajo manta con respiración pausada
      const sleepBreath = Math.sin(performance.now() * 0.0014 + this.posePhase) * 0.015;
      poseScaleY = 1 + sleepBreath;
      poseAngle = 0;
      sy += 2;
    }

    const usesWorkPose =
      !this.isSleeping &&
      (this.activeWork === 'playing_organ' ||
        this.activeWork === 'copying' ||
        this.activeWork === 'illuminating' ||
        this.activeWork === 'cooking' ||
        this.activeWork === 'apothecary' ||
        this.activeWork === 'gardening' ||
        this.activeWork === 'farming' ||
        this.activeWork === 'stables');

    let spriteTex = `monk_${this.def.visualKey}_${this.facingOctant}_${this.walkFrame}`;
    if (this.isSleeping) {
      spriteTex = `monk_${this.def.visualKey}_sleep`;
    } else if (usesWorkPose) {
      const workSpeedMs = this.activeWork === 'playing_organ' ? 220 : 340;
      const workFrame = Math.floor(performance.now() / workSpeedMs) % 2;
      spriteTex = this.activeWork === 'playing_organ' && this.currentRoutine?.waypoints[0]?.fixedFacing
        ? `c3_keyboard_${workFrame}`
        : `monk_${this.def.visualKey}_${this.facingOctant}_work${workFrame}`;
    }

    const post = this.currentRoutine?.waypoints[0];
    if (ctx.slotId === 'sexta' && this.floor === 0 && post?.fixedFacing && this.def.id !== 'cocinero' &&
        this.state === 'RUTINA' && Math.hypot(this.gx-post.gx, this.gy-post.gy) < .3) {
      const anchor = gridToIso(post.gx,post.gy);
      sx = anchor.x;
      sy = anchor.y;
      poseScaleY = 1;
      poseAngle = 0;
      if (this.def.id === 'prior') {
        this.reading = true;
        sy -= 22;
        spriteTex = 'monk_prior_2_0';
      } else {
        this.dining = true;
        if (post.gx < 42) { sx -= 8; sy += 4; }
        const lift = Math.max(0, Math.sin(performance.now() * .00165 + this.posePhase)) ** 3;
        spriteTex = 'c3_diner_' + this.def.visualKey + '_' + Math.round(lift * 3);
      }
    }
    this.sprite.setPosition(sx, sy);
    this.sprite.setScale(1, poseScaleY);
    this.sprite.setAngle(poseAngle);
    this.sprite.setTexture(spriteTex);
    this.sprite.setDepth(isoDepth(this.gx, this.gy, this.isSleeping ? 9 : 8));
    this.sprite.setAlpha(this.isSleeping ? 0.96 : 1);

    this.nameLabel.setPosition(sx, sy - 42);

    if (this.state === 'SOSPECHA') {
      const pct = Math.round(this.alertMeter * 100);
      const text = this.alertMeter <= 0.05 && this.investigateTimer > 0 ? '?' : `? ${pct}%`;
      this.statusBadge.setText(text);
      this.statusBadge.setColor('#ffd166');
      this.statusBadge.setPosition(sx, sy - 54);
      this.statusBadge.setVisible(true);
    } else if (this.state === 'ALERTA' || this.state === 'ESCOLTA') {
      this.statusBadge.setText('!');
      this.statusBadge.setColor('#ff5e5b');
      this.statusBadge.setPosition(sx, sy - 54);
      this.statusBadge.setVisible(true);
    } else if (this.isSleeping) {
      this.statusBadge.setText('Zzz');
      this.statusBadge.setColor('#a8c8ff');
      this.statusBadge.setPosition(sx, sy - 54);
      this.statusBadge.setVisible(true);
    } else {
      this.statusBadge.setVisible(false);
    }

    if (this.speechTimer > 0) {
      const bubbleY = this.statusBadge.visible ? sy - 64 : sy - 52;
      this.speechBubble.setPosition(sx, bubbleY);
      this.speechBubble.setAlpha(Math.min(0.88, this.speechTimer * 1.6));
      this.speechBubble.setVisible(true);
    } else {
      this.speechBubble.setVisible(false);
    }

    // Accesorio de oficio en mano (bandeja del Cocinero, pluma, pincel, códice o llaves)
    const carryingFood =
      this.def.id === 'cocinero' &&
      ctx.slotId === 'sexta' &&
      !this.isSleeping &&
      this.state === 'RUTINA';

    let handPropTex: string | null = null;
    if (carryingFood) {
      handPropTex = 'food_tray';
    } else if (this.activeWork === 'copying') {
      handPropTex = this.seatedAtDesk ? 'c3_copy_hand' : 'work_quill';
    } else if (this.activeWork === 'illuminating') {
      handPropTex = this.seatedAtDesk ? 'c3_paint_hand' : 'work_brush';
    } else if (this.activeWork === 'cataloging') {
      handPropTex = 'work_codex';
    } else if (this.activeWork === 'playing_organ') {
      handPropTex = 'work_music';
    } else if (this.activeWork === 'singing') {
      handPropTex = 'work_choir';
    } else if (this.activeWork === 'inspecting' && !this.carriesActiveLantern) {
      handPropTex = 'work_keys';
    }

    if (handPropTex) {
      const tRad = (this.facingOctant * Math.PI) / 4;
      const tBob = this.walkFrame === 1 || this.walkFrame === 3 ? -1 : 0;
      const isMusic = this.activeWork === 'playing_organ' || this.activeWork === 'singing';
      const workJitter =
        this.activeWork === 'copying' || this.activeWork === 'illuminating'
          ? Math.sin(performance.now() * 0.012 + this.posePhase) * 2
          : isMusic
            ? Math.sin(performance.now() * 0.006 + this.posePhase) * 2.2
            : this.activeWork === 'inspecting'
              ? Math.sin(performance.now() * 0.007 + this.posePhase) * 1.5
              : 0;
      const musicFloatY = isMusic ? -26 + Math.sin(performance.now() * 0.005 + this.posePhase) * 3 : 0;
      const tx = Math.round(sx + Math.cos(tRad) * (isMusic ? 6 : 9) + workJitter);
      const ty = Math.round(sy - 16 + Math.sin(tRad) * 3 + tBob + musicFloatY);
      this.traySprite.setTexture(handPropTex);
      this.traySprite.setPosition(this.seatedAtDesk ? Math.round(sx + 11 + workJitter * .5) : tx,
        this.seatedAtDesk ? sy - 26 : ty);
      this.traySprite.setDepth(isoDepth(this.gx, this.gy, 10));
      this.traySprite.setVisible(true);
    } else {
      this.traySprite.setVisible(false);
    }

    // Farol nocturno del monje
    const rad = (this.facingOctant * Math.PI) / 4;
    const bob = this.walkFrame === 1 || this.walkFrame === 3 ? -1 : 0;
    const lx = Math.round(sx + Math.cos(rad) * 10);
    const ly = Math.round(sy - 14 + Math.sin(rad) * 3 + bob);
    const lanternInFront = this.facingOctant >= 0 && this.facingOctant <= 4;

    this.lanternSprite.setPosition(lx, ly);
    this.lanternSprite.setDepth(isoDepth(this.gx, this.gy, lanternInFront ? 9 : 7));
    this.lanternSprite.setTexture(`lantern_${ctx.flameFrame}`);
    this.lanternSprite.setVisible(this.carriesActiveLantern);

    this.lanternGlow.setPosition(lx, ly);
    if (this.carriesActiveLantern) {
      const flicker = 0.94 + 0.06 * Math.sin(ctx.time * 0.01 + this.gx);
      this.lanternGlow.setAlpha(
        Math.min(0.24, ctx.stealth.npcLantern.glowStrength * 0.78) * ctx.torchIntensity * flicker
      );
    } else {
      this.lanternGlow.setAlpha(0);
    }
  }
}
