import { cellDesigns, detail } from './CellArt';
import Phaser from 'phaser';
import type { FloorMapData, ZoneData } from '../types';
import { zoneAt } from './abbeyMap';
import { gridToIso, isoDepth } from './iso';
import * as art from './C3Materials';

type Image = Phaser.GameObjects.Image;
type WallPart = { sprite: Image; high: string; low: string; frame: (height: number) => string };
type Painter = (context: CanvasRenderingContext2D) => void;

export class C3Art {
  private fronts = new Map<ZoneData, WallPart[]>();
  private moving = new Map<ZoneData, { progress: number; step: number }>();
  private floors = new Map<ZoneData, Image[]>();
  private interiors: Array<{ sprite: Image; zone: ZoneData; level: number }> = [];
  private doors = new Map<Image, ZoneData>();
  private active?: ZoneData;
  private sun: Image[] = [];
  private windows: Image[] = [];
  private dividerArt = new Map<ZoneData, Image[]>();
  private night = false;

  constructor(
    private scene: Phaser.Scene,
    private floor: FloorMapData,
  ) {}

  // Reutilizar módulos a escala nativa, incluso al cambiar de planta o de zoom.
  private texture(id: string, w: number, h: number, paint: Painter) {
    const key = 'c3_' + id;
    const textures = this.scene.textures;
    if (!textures.exists(key)) {
      const canvas = textures.createCanvas(key, w, h)!;
      paint(canvas.context);
      canvas.refresh();
      canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    return key;
  }

  // El tapiz de 17 × 15 losas incluye las sombras de contacto y los reflejos
  // continuos entre tramos. Solo sustituye el dibujo de suelo de C3.
  inCloister(x: number, y: number) {
    return this.floor.id === 0 && x >= 37 && x <= 53 && y >= 18 && y <= 32;
  }

  // El recorte de primer plano necesita una textura independiente por módulo.
  private piece(atlas: string, cx: number, cy: number, width: number, height: number) {
    return this.texture(atlas + '_' + cx + '_' + cy, width, height, (c) => {
      const sheet = this.scene.textures.get(atlas).getSourceImage() as HTMLImageElement;
      c.drawImage(sheet, cx - width / 2, cy, width, height, 0, 0, width, height);
    });
  }

  arcade(column: Image, x: number, y: number, addSpan: (sprite: Image, gx: number, gy: number) => void) {
    if (!this.inCloister(x, y)) return;
    const horizontal = y === 21 || y === 29;
    const vertical = x === 40 || x === 50;
    const corner = horizontal && vertical;
    const type = corner ? 2 : vertical ? 1 : 0;
    const variant = (x + y) % 4 < 2 ? 0 : 3;
    // Los cuatro machones incluyen el encuentro de las dos cubiertas.
    const height = corner ? 160 : 96;
    column.setTexture(this.piece('c3-arcade', 64 + 128 * (type + variant), 160 - height, 64, height))
      .setOrigin(0.5, (height - 16) / height);

    // Cada pareja de apoyos comparte un vano. La losa intermedia queda libre.
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      if (this.floor.structureRows[y + dy * 2]?.[x + dx * 2] !== 'A') continue;
      const gx = x + dx + 0.5, gy = y + dy + 0.5;
      const pos = gridToIso(gx, gy);
      // La última fila del atlas acorta el arranque o el final del arco
      // hasta la cara del machón. Los cuatro lados llevan la misma teja.
      const endCorner = dx ? x + 2 === 50 : y + 2 === 29;
      const tile = dy + 2 * (corner ? 0 : endCorner ? 1 : (x + y) % 3);
      const key = this.piece('c3-arcade', 64 + 128 * tile, corner || endCorner ? 272 : 160, 96, 112);
      const span = this.scene.add.image(pos.x, pos.y, key).setOrigin(0.5, 140 / 112).setDepth(isoDepth(gx, gy, 12));
      addSpan(span, gx, gy);
    }
  }

  pavement(x: number, y: number, code: string, fallback: string) {
    if (code !== 'C' && code !== 'S') return fallback;
    const clay = code === 'C';
    const u = x % 6,
      v = (y + 5) % 6;
    return this.texture(code + u + v, 64, 36, (c) => art.pavement(c, u, v, clay));
  }

  shadeFloor(sprite: Image, x: number, y: number) {
    const room = zoneAt(this.floor, x + 0.5, y + 0.5);
    if (!room?.id.startsWith('celda')) return;
    const tiles = this.floors.get(room) ?? [];
    tiles.push(sprite.setTint(0x514b5d));
    this.floors.set(room, tiles);
  }

  wall(sprite: Image, x: number, y: number, mask: number, portal = false) {
    const stone = this.floor.id === 0;
    const gallery = stone && !portal && (
      (x === 36 && y >= 17 && y <= 32) || (y === 17 && x >= 37 && x <= 53)
    );
    const u = x % 6,
      v = (y + 5) % 6;
    const key = (height: number) =>
      this.texture([gallery ? 'gallery' : stone, u, v, mask, portal, height].join('_'), 64, 116, (c) =>
        art.wall(c, u, v, mask, portal, height, stone, gallery),
      );
    const high = portal && (stone || mask !== 10) ? sprite.texture.key : key(84);
    sprite.setTexture(high);
    for (const zone of this.floor.zones) {
      const right = Math.floor(zone.maxGx) + 1,
        front = Math.floor(zone.maxGy) + 1;
      if (x < zone.minGx - 1 || x > right || y < zone.minGy - 1 || y > front || (x !== right && y !== front))
        continue;
      const list = this.fronts.get(zone) ?? [];
      list.push({ sprite, high, low: key(16), frame: key });
      this.fronts.set(zone, list);
    }
  }

  door(sprite: Image, x: number, y: number) {
    const room = [y - 1, y + 1].map((row) => zoneAt(this.floor, x, row)).find((z) => z?.id.startsWith('celda'));
    if (room?.id.startsWith('celda') && this.floor.id > 0) {
      this.doors.set(sprite, room);
      const source = sprite.texture.getSourceImage() as HTMLCanvasElement;
      sprite.setTexture(this.texture('acceso_' + room.id, 64, 116, (c) => detail(c, room.id, 'door', source)));
    }
  }

  doorOpacity(sprite: Image) {
    return this.active && this.doors.get(sprite) === this.active ? 0.28 : 1;
  }

  furniture(sprite: Image, x: number, y: number, code: string, extended: boolean) {
    if (this.inCloister(x, y)) {
      if (code === 'j') {
        sprite.setTexture(this.piece('c3-garden', x < 45 ? 72 : 216, 0, 144, 160)).setOrigin(0.5, 136 / 160);
      } else if (code === 'n') {
        sprite.setTexture(this.piece('c3-garden', 328, 56, 72, 104)).setOrigin(0.5, 80 / 104);
      } else if (code === 'p') {
        sprite.setTexture(this.piece('c3-garden', x < 45 ? 402 : 474, 96, 64, 64)).setOrigin(0.5, 40 / 64);
      }
      return;
    }
    const zone = zoneAt(this.floor, x + 0.5, y + 0.5);
    if (!zone?.id.startsWith('celda')) return;
    if (cellDesigns[zone.id] && (code === 'B' || code === 'D')) {
      const bed = code === 'B';
      sprite
        .setTexture(
          this.texture(zone.id + '_' + code, bed ? 80 : 72, bed ? 74 : 82, (c) =>
            detail(c, zone.id, code, this.scene.textures.get('c3-furniture').getSourceImage() as HTMLImageElement),
          ),
        )
        .setOrigin(0.5, bed ? 45 / 74 : 51 / 82);
    } else if (extended && (code === 'B' || code === 'D')) {
      const bed = code === 'B';
      sprite
        .setTexture(
          this.texture(code, 104, 92, (c) => {
            c.drawImage(
              this.scene.textures.get('c3-furniture').getSourceImage() as HTMLImageElement,
              bed ? 0 : 104,
              0,
              104,
              92,
              0,
              0,
              104,
              92,
            );
          }),
        )
        .setScale(1)
        .setOrigin(0.5, (bed ? 58 : 56) / 92);
    } else if (code === 'u') {
      sprite.setTexture(this.texture('chest', 64, 56, art.chest)).setOrigin(0.5, 40 / 56);
    }
    this.interiors.push({ sprite, zone, level: 1 });
  }

  decorate(objects: Image[]) {
    if (this.floor.id === 0) {
      const center = gridToIso(45.5, 25.5);
      objects.push(this.scene.add.image(center.x, center.y, 'c3-cloister').setDepth(-1500));
    }
    const room = this.floor.zones.find((z) => z.id === 'celda');
    // Compartir los tonos de la sillería con las arcadas, jambas y pilares.
    for (const sprite of objects) {
      const key = sprite.texture.key;
      const floor = /^floor_(church|scriptorium|botica|library|warehouse|dining)_/.test(key);
      const wood = /^(pew|desk|bed|copy_table|lectern|bookshelf|dining_table|apothecary_table)/.test(key);
      if (!floor && !wood && !/^(arch_|cloister_corner|pillar_corner|church_pillar|door_|wall_top_cap)/.test(key))
        continue;
      const source = sprite.texture.getSourceImage() as HTMLCanvasElement;
      sprite.setTexture(
        this.texture('stone_' + key, source.width, source.height, (c) => {
          c.drawImage(source, 0, 0);
          const pixels = c.getImageData(0, 0, source.width, source.height);
          const rgba = pixels.data;
          for (let i = 0; i < rgba.length; i += 4) {
            if (!rgba[i + 3]) continue;
            const grain = ((i * 13 + (i >> 5)) % 17) - 8;
            if (floor || wood) {
              // Respetar los dameros y la veta originales. El desgaste sigue las tablas.
              const x = (i / 4) % source.width,
                y = Math.floor(i / 4 / source.width);
              const wear =
                grain * 0.65 + Math.sin((x + y * (x < source.width / 2 ? -2 : 2)) * 1.8) * (wood ? 7 : 3);
              rgba[i] = rgba[i] * 0.92 + wear + 6;
              rgba[i + 1] = rgba[i + 1] * 0.81 + wear;
              rgba[i + 2] = rgba[i + 2] * 0.81 + wear + 3;
              continue;
            }
            const light = rgba[i + 1] * 0.83 + grain;
            rgba[i] = light + 18;
            rgba[i + 1] = light - 4;
            rgba[i + 2] = light * 0.84 + 6;
          }
          c.putImageData(pixels, 0, 0);
        }),
      );
    }
    // Las jambas con relieve conservan el acabado al abandonar su estancia.
    for (const parts of this.fronts.values()) {
      for (const part of parts) part.high = part.sprite.texture.key;
    }
    if (this.floor.id === 0) return;
    this.texture('night', 40, 62, (c) => art.windowStone(c, true));
    for (const cell of this.floor.zones) {
      const design = cellDesigns[cell.id];
      if (!design && cell !== room) continue;
      this.decorateCell(cell, objects);
    }
  }
  private decorateCell(room: ZoneData, objects: Image[]) {
    const origin = gridToIso(room.minGx - 0.5, room.minGy - 0.5);
    const depth = isoDepth(room.minGx - 0.5, room.minGy - 0.5);
    const place = (key: string, x: number, y: number, base: number, layer: number) => {
      const image = this.scene.add.image(origin.x + x, origin.y + y, key);
      image.setOrigin(0.5, base / image.height).setDepth(layer);
      objects.push(image);
      this.interiors.push({ sprite: image, zone: room, level: 1 });
      return image;
    };
    const design = cellDesigns[room.id];
    if (design) {
      const [wx, accessory] = design;
      place(
        this.texture('edge', 480, 320, (c) => art.shadow(c, true)),
        0,
        0,
        96,
        -1000,
      );
      this.windows.push(
        place(
          this.texture('day', 40, 62, (c) => art.windowStone(c, false)),
          wx,
          -wx / 2 - 16,
          51,
          depth - wx * 3 + 80,
        ),
      );
      // La pared izquierda baja al entrar en la celda contigua.
      const neighbor = zoneAt(this.floor, room.minGx - 2, room.minGy);
      const mounted = [this.windows[this.windows.length - 1]];
      if (neighbor?.id.startsWith('celda')) this.dividerArt.set(neighbor, mounted);
      const backDoor = this.floor.doors.some(d => d.zoneB === room.id && d.gy < room.minGy);
      const left = wx < -67 || backDoor;
      const crossX = wx < -67 ? -38 : backDoor ? -103 : 46;
      const cross = place('wall_cross', crossX, Math.abs(crossX) / 2 - 26, 24,
        depth + (crossX === -103 ? 380 : 180)).setFlipX(left);
      if (left) mounted.push(cross);
      if (accessory === 'books') place(this.texture('books', 48, 80, art.books), 51, 34, 100, depth + 233);
      if (accessory === 'books' || accessory === 'plant')
        place(
          this.texture('mat' + accessory, 88, 48, (c) => detail(c, room.id, 'mat')),
          40,
          103,
          24,
          -998,
        );
      if (accessory === 'rack' || accessory === 'cloth' || accessory === 'rope') {
        place(
          this.texture('peg_' + room.id, 58, 80, (c) => detail(c, room.id, 'rack')),
          backDoor ? 122 : 82,
          backDoor ? 61 : 41,
          79,
          depth + (backDoor ? 470 : 399),
        );
      }
      if (accessory === 'rack' || accessory === 'shutter')
        mounted.push(place(this.shutter(), wx - 40, -wx / 2 + 20, 100, depth - wx * 3 + 190));
      return;
    }
    place(this.texture('shadow', 480, 320, art.shadow), 0, 0, 96, -1000);
    this.sun.push(place(this.texture('sun', 480, 320, art.daylight), 0, 0, 96, -999));
    this.windows.push(
      place(
        this.texture('day', 40, 62, (c) => art.windowStone(c, false)),
        -55,
        12,
        51,
        depth + 228,
      ),
    );
    this.sun.push(place(this.texture('beam', 104, 113, art.lightCone), -55, 12, 45, depth + 229));
    place('wall_cross', -22, -16, 24, depth + 130).setFlipX(true);
    place(this.shutter(), -96, 48, 100, depth + 325);
    place(this.texture('taper', 14, 24, art.taper), 117, 90, 20, depth + 576);
    place(this.texture('books', 48, 80, art.books), 119, 68, 100, depth + 428);
  }

  private shutter() {
    return this.texture('shutter', 64, 116, (c) =>
      art.shutter((u, v, color) => {
        c.fillStyle = color;
        c.fillRect(63 - u, Math.floor(v), 1, 1);
      }),
    );
  }
  private transition(zone: ZoneData, entering: boolean) {
    for (const tile of this.floors.get(zone) ?? []) tile.setTint(entering ? 0xffffff : 0x514b5d);
    if (this.floor.id > 0 && zone.id.startsWith('celda')) {
      if (!this.moving.has(zone)) {
        this.moving.set(zone, { progress: entering ? 0 : 1, step: entering ? 0 : 17 });
      }
    } else {
      for (const part of this.fronts.get(zone) ?? []) part.sprite.setTexture(entering ? part.low : part.high);
    }
  }

  update(x: number, y: number, night: boolean, dt: number) {
    const room = zoneAt(this.floor, x, y);
    if (this.active !== room) {
      if (this.active) this.transition(this.active, false);
      if (room) this.transition(room, true);
      this.active = room;
    }
    // El ensayo recorre 68 píxeles en 340 ms. Al invertir el paso en el umbral,
    // continuar desde la altura actual y reutilizar las texturas de la hilada.
    for (const [zone, motion] of this.moving) {
      const delta = Math.min(dt, 0.048) / 0.34;
      motion.progress = Phaser.Math.Clamp(motion.progress + (zone === room ? delta : -delta), 0, 1);
      const step = Math.round(motion.progress * 17);
      if (step !== motion.step) {
        motion.step = step;
        for (const sprite of this.dividerArt.get(zone) ?? []) sprite.setAlpha(Math.max(0, 1 - step / 6));
        for (const part of this.fronts.get(zone) ?? []) {
          part.sprite.setTexture(step === 0 ? part.high : step === 17 ? part.low : part.frame(84 - 4 * step));
        }
      }
      if (motion.progress === (zone === room ? 1 : 0)) this.moving.delete(zone);
    }
    if (night !== this.night) {
      for (const window of this.windows) window.setTexture(night ? 'c3_night' : 'c3_day');
      this.night = night;
    }
    for (const item of this.interiors) {
      const target = room === item.zone ? 1 : 0.53;
      item.level += (target - item.level) * Math.min(1, dt * 9);
      const tone = Math.round(255 * item.level);
      item.sprite.setTint(tone * 0x010101);
      if (this.sun.includes(item.sprite)) item.sprite.setAlpha(night ? 0 : item.level);
    }
  }
}
