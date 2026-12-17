import Phaser from 'phaser';
import type { GameplayConfig, ScreenPoint } from '../types';

type Image = Phaser.GameObjects.Image;
type Canvas = Phaser.Textures.CanvasTexture;
type Cut = { original: Phaser.Textures.Texture; canvas: Canvas; x: number; y: number; strength: number; gate: number; worker?: ScreenPoint };

// Una ventana común en coordenadas isométricas. Cada pieza conserva su orden,
// su tinte y el alfa independiente que indica la proximidad de otros monjes.
export class ForegroundCutaway {
  private active = new Map<Image, Cut>();
  private free: Canvas[] = [];
  private serial = 0;

  /** Textura original aunque el recorte temporal haya sustituido la activa. */
  originalKey(sprite: Image): string {
    return this.active.get(sprite)?.original.key ?? sprite.texture.key;
  }

  private release(sprite: Image, cut: Cut): void {
    if (sprite.texture === cut.canvas) sprite.setTexture(cut.original.key);
    this.free.push(cut.canvas);
    this.active.delete(sprite);
  }

  update(objects: Image[], player: Image, gate: Image | undefined, config: GameplayConfig['occlusion'],
         workers?: ReadonlyMap<Image, ScreenPoint>): void {
    const { screenMarginX: rx, screenMarginTop: top, screenMarginBottom: bottom, fadedAlpha } = config;
    const ry = (top + bottom) / 2;
    const px = Math.round(player.x);
    const py = Math.round(player.y) + bottom - ry;
    const reveal = gate ? Math.min(1, Math.max(0, (100 - Math.hypot(px - gate.x, player.y - gate.y)) / 54)) : 0;
    const minDepth = reveal && gate ? Math.min(player.depth - 70, gate.depth) : player.depth - 70;
    for (const [sprite, cut] of this.active) {
      if (!sprite.visible || sprite.texture !== cut.canvas || (sprite.depth < minDepth && !workers?.has(sprite))) this.release(sprite, cut);
    }

    for (const sprite of objects) {
      const worker = workers?.get(sprite);
      if (!sprite.visible || (sprite.depth < minDepth && !worker)) continue;
      const x = px - Math.round(sprite.x - sprite.displayOriginX);
      const y = py - Math.round(sprite.y - sprite.displayOriginY);
      const { width, height } = sprite;
      // Anticipar el cruce de profundidad para no cortar de golpe en las esquinas.
      const strength = Math.min(1, Math.max(0, 1 + (sprite.depth - player.depth) / 70));
      const body = strength > 0 && x > -rx && x < width + rx && y > -ry && y < height + ry;
      const entrance = gate && reveal && sprite.depth > gate.depth &&
        Math.abs(gate.x - sprite.x) < width / 2 + 44 &&
        Math.abs(gate.y - 14 - sprite.y) < height + 36 ? reveal : 0;
      let cut = this.active.get(sprite);
      if (!body && !entrance && !worker) {
        if (cut) this.release(sprite, cut);
        continue;
      }
      if (!cut) {
        const index = this.free.findIndex(c => c.width === width && c.height === height);
        const canvas = index >= 0 ? this.free.splice(index, 1)[0] :
          sprite.scene.textures.createCanvas('foreground-' + this.serial++, width, height);
        if (!canvas) continue;
        if (index < 0) canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
        cut = { original: sprite.texture, canvas, x: NaN, y: NaN, strength: NaN, gate: 0 };
        this.active.set(sprite, cut);
        sprite.setTexture(canvas.key);
      }
      if (cut.x === x && cut.y === y && cut.gate === entrance && cut.strength === strength &&
          cut.worker?.x === worker?.x && cut.worker?.y === worker?.y) continue;
      cut.worker = worker;
      cut.strength = strength;
      cut.x = x;
      cut.y = y;
      cut.gate = entrance;
      const ctx = cut.canvas.context;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(cut.original.getSourceImage() as HTMLCanvasElement, 0, 0);
      if (worker) {
        this.clearOval(ctx, x + Math.round(worker.x) - px, y + Math.round(worker.y) - 16 - py, 15, 26, 0.8);
      }
      if (body) {
        // En el vano estrecho se mantienen las dos jambas como referencia.
        const doorway = cut.original.key.startsWith('cemetery_gate_') || cut.original.key.startsWith('c3_c3-stone_') && width === 96;
        const altar = cut.original.key === 'c3_retablo';
        // Los armarios del Archivo son estrechos y se solapan mucho: un
        // recorte ceñido a cabeza, pies y losa inmediata evita vaciar media
        // estantería. Las piezas recuperan su textura al salir del recorte.
        const towerPress = cut.original.key.startsWith('c3_torre_estante_') ||
          cut.original.key.startsWith('c3_torre_atril_') ||
          cut.original.key.startsWith('c3_torre_mesa_') ||
          cut.original.key.startsWith('c3_torre_tramo_') ||
          cut.original.key.startsWith('c3_camara_');
        this.clearOval(ctx, x, y, towerPress ? 32 : doorway ? 18 : altar ? 28 : rx,
          towerPress ? 44 : doorway ? 33 : altar ? 35 : ry, strength * (1 - fadedAlpha));
        // Conservar un trozo continuo de suelo entre las sandalias y la grada.
        if (altar) this.clearOval(ctx, x, y + ry - bottom, 24, 17, strength);
      }
      if (gate && entrance) {
        this.clearOval(ctx, x + gate.x - px, y + gate.y - 14 - py, 44, 36, entrance * 0.96);
      }
      cut.canvas.refresh();
    }
  }

  private clearOval(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, amount: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0.57, 0, 0, 1);
    gradient.addColorStop(0, 'black');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = amount;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
}
