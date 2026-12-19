import * as kitchen from './KitchenArt';
import { cellDesigns, detail } from './CellArt';
import Phaser from 'phaser';
import type { FloorMapData, ZoneData } from '../types';
import { zoneAt } from './abbeyMap';
import { gridToIso, isoDepth } from './iso';
import * as art from './C3Materials';
import * as church from './ChurchArt';
import * as study from './ScriptoriumArt';
import * as tower from './TowerArt';

type Image = Phaser.GameObjects.Image;
type WallPart = { progress: number; step: number; lowering: boolean; mounts: Image[]; sprite: Image; high: string; low: string; frame: (height: number) => string };
type Painter = (context: CanvasRenderingContext2D) => void;

export class C3Art {
  private fronts = new Map<ZoneData, WallPart[]>();
  private walls = new Map<string, WallPart>();
  private moving = new Set<WallPart>();
  private floors = new Map<ZoneData, Image[]>();
  private interiors: Array<{ sprite: Image; zone: ZoneData; level: number }> = [];
  private cellDoors = new Map<Image, ZoneData>();
  private doorWalls = new Map<Image, WallPart>();
  private active?: ZoneData;
  private sun: Image[] = [];
  private windows: Image[] = [];
  private dividerArt = new Map<ZoneData, Image[]>();
  private gardenDoor?: Image;
  private kitchenDaylight?: Image;
  private night = false;
  private eveningGlass?: Image;
  private reflections: Image[] = [];
  private studyGlass: Image[] = [];
  // A.6.7 · Piezas del mecanismo del estante sur y de la cancela de la Cámara.
  public shelfClosed?: Image;
  public shelfOpening?: Image;
  public shelfLeaf?: Image;
  public cryptGate?: Image;
  public cryptGateOpen?: Image;
  public cryptLatch?: Image;

  constructor(
    private scene: Phaser.Scene,
    private floor: FloorMapData,
  ) {}

  // Reutilizar módulos a escala nativa, incluso al cambiar de planta o de zoom.
  private texture(id: string, w: number, h: number, paint: Painter) {
    const key = 'c3_' + id;
    const textures = this.scene.textures;
    if (!textures.exists(key)) {
      // Pintar y leer los píxeles antes de registrar la textura. Así WebGL
      // recibe el módulo terminado una sola vez, nunca el lienzo en blanco.
      const source = Phaser.Display.Canvas.CanvasPool.create(textures, w, h, Phaser.CANVAS, true);
      paint(source.getContext('2d', { willReadFrequently: true })!);
      // Son piezas inmutables. Mantener el lienzo original para clics y
      // recortes sin duplicar su RGBA en el búfer editable de CanvasTexture.
      const texture = textures.create(key, source)!;
      texture.add('__BASE', 0, 0, 0, w, h);
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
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
    if (this.floor.style === 'tower') {
      const finish: tower.TowerFinish = this.floor.id === 6 ? 'crypt'
        : this.floor.id === 5 ? 'obs' : this.floor.id === 4 ? 'aula' : 'base';
      return this.texture(`twfloor_${finish}_${x}_${y}`, 64, 36,
        (c) => tower.towerFloor(c, x, y, finish));
    }
    if (this.floor.id === 0 && code === 'S') {
      const enlace = zoneAt(this.floor, x + 0.5, y + 0.5)?.id;
      if (enlace === 'galeria_enlace' || enlace === 'galeria_enlace_umbral') {
        return this.texture('twfloor_gal_' + x + '_' + y, 64, 36,
          (c) => tower.towerFloor(c, x, y, 'gallery'));
      }
    }
    const room = this.floor.id === 0 && (this.floor.style ?? 'abbey') === 'abbey'
      ? zoneAt(this.floor,x+.5,y+.5)?.id : undefined;
    if (room === 'cocina') return this.texture('kfloor_'+x+'_'+y,64,36,c=>{
      art.pavement(c, x, y, false, tile => kitchen.reflection(tile, x, y));
    });
    if (room === 'scriptorium' && code === 'I') code = 'S';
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
    const stone = this.floor.id === 0 || this.floor.style === 'tower';
    const cemetery = stone && !portal && (
      (x === 12 && y >= 27 && y <= 45) || (y === 27 && x >= 1 && x < 12)
    );
    const gallery = stone && !portal && (
      (x === 36 && y >= 17 && y <= 32) || (y === 17 && x >= 37 && x <= 53)
    );
    const u = x % 6,
      v = (y + 5) % 6;
    // A.6.5 · La Torre y su Galería de enlace reciben su propio acabado
    // procedural (coordenadas del mundo) sobre la misma geometría de C3.
    const towerFinish: tower.TowerFinish | null = this.floor.style === 'tower'
      ? (this.floor.id === 6 ? 'crypt' : this.floor.id === 5 ? 'obs' : this.floor.id === 4 ? 'aula' : 'base')
      : (this.floor.id === 0 && x >= 70 && x <= 74 && y >= 9 && y <= 31) ? 'gallery' : null;
    const key = (height: number) =>
      towerFinish
        ? this.texture(['tw', towerFinish, this.floor.id, u, v, mask, portal, height].join('_'), 64, 116, (c) =>
            tower.towerWall(c, x, y, mask, portal, height, u, v, towerFinish),
          )
        : this.texture([cemetery ? 'cemetery' : gallery ? 'gallery' : stone, u, v, mask, portal, height].join('_'), 64, 116, (c) =>
            art.wall(c, u, v, mask, portal, cemetery ? Math.round(16 + (height - 16) * 32 / 68) : height, stone, gallery || cemetery, cemetery),
          );
    const lancet = stone && !portal && !towerFinish && y === 33 && church.lights.includes(x);
    // La chimenea comparte profundidad, recorte y retirada con cada sillar.
    const fire = stone && !portal && y === 1 && x >= 25 && x <= 35;
    const high = fire ? this.texture('fire_'+x,64,116,c=>{
      art.wall(c,u,v,mask,false,84,true);
      c.globalCompositeOperation = 'source-atop';
      c.translate(32-32*(x-31),103-16*(x-31));
      kitchen.hearth(c);
      kitchen.hams(c);
    }) : lancet ? this.texture('lancet_' + x, 64, 116, c => {
      art.wall(c, u, v, mask, false, 84, true);
      church.lancet(c, x % 6);
    }) : portal && (stone || mask !== 10) ? sprite.texture.key : key(84);
    sprite.setTexture(high);
    // A.6.5 · Todo muro queda registrado por casilla (aunque no sea frente de
    // ninguna zona) para poder montarle ventanas y, en el Observatorio, abrir
    // la caja de la escalera al pisar su rellano.
    const ownTile = x + ',' + y;
    if (!this.walls.has(ownTile)) {
      this.walls.set(ownTile, { sprite, high, low: key(16), frame: key, progress: 0, step: 0, lowering: false, mounts: [] });
    }
    for (const zone of this.floor.zones) {
      const right = Math.floor(zone.maxGx) + 1,
        front = Math.floor(zone.maxGy) + 1;
      // En las celdas del ala sur la cama queda tras la esquina y el tramo contiguo.
      const bedBehindCorner = zone.id.startsWith('celda') &&
        this.floor.structureRows[front - 2]?.[right - 2] === 'B';
      const bedEnd = bedBehindCorner && y === front && x === right + 1;
      if (x < zone.minGx - 1 || (x > right && !bedEnd) || y < zone.minGy - 1 || y > front || (x !== right && y !== front))
        continue;
      // En los extremos, el límite de la zona puede cruzar un muro lateral
      // continuo (miradores) que no pertenece al frente que se retira.
      if (!portal && ((mask === 5 && x !== right) || (mask === 10 && y !== front))) continue;
      // Conservar el apoyo cuando otra rama del muro sigue en alto.
      const lowerCorner = x === right && y === front &&
        (mask === 9 || (bedBehindCorner && mask === 11));
      if (!portal && (mask & 5) && (mask & 10) && !lowerCorner) continue;
      const tile = x + ',' + y;
      // Cada tramo conserva una sola altura aunque pertenezca a dos zonas.
      const part = this.walls.get(tile);
      if (!part) continue;
      const list = this.fronts.get(zone) ?? [];
      list.push(part);
      this.fronts.set(zone, list);
    }
  }

  wallOpacity(x: number, y: number) {
    const part = this.walls.get(Math.floor(x) + ',' + Math.floor(y));
    return part ? Math.max(0, 1 - part.step / 6) : 1;
  }

  private mount(sprite: Image, x: number, y: number) {
    const part = this.walls.get(x + ',' + y);
    if (!part) return;
    part.mounts.push(sprite);
    for (const [zone, parts] of this.fronts) {
      if (!parts.includes(part)) continue;
      const items = this.dividerArt.get(zone) ?? [];
      items.push(sprite);
      this.dividerArt.set(zone, items);
    }
  }

  door(sprite: Image, x: number, y: number) {
    const wall = this.walls.get(x + ',' + y);
    if (wall) this.doorWalls.set(sprite, wall);
    if (this.floor.id === 0 && x === 24 && y === 4) this.gardenDoor = sprite;
    const room = [y - 1, y + 1].map((row) => zoneAt(this.floor, x, row)).find((z) => z?.id.startsWith('celda'));
    if (room?.id.startsWith('celda') && this.floor.id > 0) {
      this.cellDoors.set(sprite, room);
      const source = sprite.texture.getSourceImage() as HTMLCanvasElement;
      sprite.setTexture(this.texture('acceso_' + room.id, 64, 116, (c) => detail(c, room.id, 'door', source)));
    }
  }

  doorOpacity(sprite: Image) {
    if (this.active && this.cellDoors.get(sprite) === this.active) return 0.28;
    const wall = this.doorWalls.get(sprite);
    return wall ? Phaser.Math.Linear(1, 0.28, wall.step / 17) : 1;
  }

  cemeteryGate(sprite: Image, open: boolean) {
    sprite.setTexture(this.piece('c3-stone', open ? 144 : 48, 64, 96, 96)).setOrigin(0.5, 72 / 96);
  }

  furniture(sprite: Image, x: number, y: number, code: string, extended: boolean) {
    if (this.floor.id === 0 && code === 'v' && x >= 3 && x <= 9 && y >= 30 && y <= 42) {
      const variant = ((x - 3) / 2 + [1, 3, 2, 0, 3, 1, 2][(y - 30) / 2]) % 4;
      sprite.setTexture(this.piece('c3-stone', 24 + 48 * variant, 0, 48, 56));
      return;
    }
    if (this.floor.id === 0 && x >= 1 && x < 24 && y >= 1 && y < 11) {
      if (code === 'j') {
        sprite.setTexture(this.piece('c3-garden', 72, 0, 144, 160)).setOrigin(0.5, 136 / 160);
      } else if (code === 'p') {
        sprite.setTexture(this.piece('c3-garden', 216, 96, 64, 64)).setOrigin(0.5, 44 / 64);
      } else if (code === 'c') {
        const variant = (x + y) % 4;
        sprite.setTexture(this.piece('c3-beds', 36 + 72 * variant, 0, 72, 56)).setOrigin(0.5, 34 / 56);
      }
      return;
    }
    if (this.floor.id === 0 && code === 'V' && x === 30 && y === 4) {
      sprite.setTexture(this.texture('kitchenPier',72,116,kitchen.pier));
      return;
    }
    if (this.floor.id === 0 && code === 'b' && y === 2 && (x === 25 || x === 33)) {
      if (x === 25) {
        // Frente hacia el este. El fondo queda pegado al muro del jardín.
        sprite.setTexture(this.texture('pantry',72,112,kitchen.cupboard)).setOrigin(57/72,87/112)
          .setPosition(sprite.x+4,sprite.y+2);
      }
      else sprite.setTexture(this.texture('harvest',68,80,kitchen.basket)).setOrigin(28/68,58/80);
      return;
    }
    if (this.floor.id === 0 && code === 'w' && zoneAt(this.floor,x+.5,y+.5)?.id === 'cocina') {
      sprite.setTexture(this.texture('prep_'+x,72,68,c=>kitchen.table(c,x===33))).setOrigin(.5,48/68);
      return;
    }
    if (this.floor.id === 0 && zoneAt(this.floor,x+.5,y+.5)?.id === 'scriptorium') {
      const desk = study.deskAt(x,y);
      if (code === 'H') {
        sprite.setTexture(this.texture('shelf_'+x+'_'+y,72,126,
          c => study.shelves(c, x, y))).setOrigin(.5,105/126);
      } else if (code === 'L') {
        sprite.setTexture(this.texture('lectern_'+y,88,96,
          c => study.lectern(c,y===22))).setOrigin(.5,68/96);
      } else if (code === 'T' && desk) {
        sprite.setTexture(this.texture('desk_'+desk+'_'+y,88,96,
          c => study.desk(c,desk === 'paint',y === 20))).setOrigin(.5,52/96);
      } else if (code === 'T') {
        sprite.setTexture(this.texture('documents_'+y,96,96,
          c => study.documentTable(c,y===28))).setOrigin(.5,64/96);
      }
      return;
    }
    if (this.floor.style === 'tower' && (this.floor.id === 4 || this.floor.id === 5 || this.floor.id === 6)) {
      // A.6.5 · Aula y Observatorio: mesas de castaño y de piedra, estante sur
      // y los dos tramos de la escalera mayor con su medallón solar tallado.
      if (this.floor.id === 4) {
        if (code === 'T') {
          sprite.setTexture(this.texture('torre_aula_tabla_' + (((x * 3 + y * 5) % 4) + 4) % 4, 76, 88,
            (c) => tower.readingTable(c, x, y))).setOrigin(0.5, 64 / 88);
          return;
        }
      } else if (this.floor.id === 5) {
        if (code === 'T') {
          if (x === 8 && y === 9) {
            // Mesa de las horas: una sola pieza de piedra de dos losas.
            sprite.setTexture(this.texture('torre_mesa_horas', 200, 128, tower.hoursTable))
              .setOrigin(0.5, 84 / 128)
              .setPosition(sprite.x + 16, sprite.y + 8);
            sprite.setDepth(isoDepth(9.0, 9.6, 9));
          } else {
            // La segunda losa de la mesa ya está pintada en la pieza doble.
            sprite.setTexture(this.texture('torre_mesa_hueco', 2, 2, () => undefined)).setVisible(false);
          }
          return;
        }
        if (code === 'H') {
          sprite.setTexture(this.texture('torre_estante_sur', 72, 92, tower.southShelf)).setOrigin(0.5, 76 / 92);
          return;
        }
      } else {
        // A.6.6 · Soportes y plinto central vacío de la Cámara. Las cuatro
        // losas del plinto se dibujan como una sola pieza de piedra.
        if (code === 'V') {
          const central = x >= 7 && x <= 8 && y >= 5 && y <= 6;
          if (central) {
            if (x === 8 && y === 6) {
              sprite.setTexture(this.texture('camara_plinto', 188, 150, tower.cryptDais))
                .setOrigin(94 / 188, 112 / 150)
                .setPosition(sprite.x, sprite.y - 16)
                .setDepth(isoDepth(8, 6, 10));
            } else {
              sprite.setTexture(this.texture('camara_plinto_hueco', 2, 2, () => undefined)).setVisible(false);
            }
          } else {
            const variant = (x > 7 ? 1 : 0) + (y > 5 ? 2 : 0);
            sprite.setTexture(this.texture('camara_pier_' + variant, 80, 118,
              (c) => tower.cryptPier(c, variant))).setOrigin(40 / 80, 102 / 118);
          }
          return;
        }
      }
      if (code === '>' || code === '<') {
        const key = 'torre_tramo_' + this.floor.id + '_' + (code === '>' ? 'sube' : 'baja');
        sprite.setTexture(this.texture(key, 96, 112,
          (c) => tower.stairFlight(c, code === '>' ? 'up' : 'down', this.floor.id === 4 ? 'aula' : 'base'))).setOrigin(0.5, 92 / 112);
        return;
      }
    }
    if (this.floor.id === 3) {
      if (code === '>') {
        sprite.setTexture(this.texture('torre_tramo_3_sube', 96, 112,
          (c) => tower.stairFlight(c, 'up'))).setOrigin(0.5, 92 / 112);
        return;
      }
      const zone = zoneAt(this.floor, x + 0.5, y + 0.5)?.id;
      if (zone === 'torre_vestibulo' && code === 'L' && x === 3 && y === 8) {
        sprite.setTexture(this.texture('torre_atril_plano', 88, 96,
          (c) => tower.lectern(c, 'plan'))).setOrigin(0.5, 68 / 96);
        return;
      }
      if (zone === 'torre_archivo') {
        if (code === 'H') {
          const route = this.floor.wayfinding?.route ?? [];
          const gilded = route.some(([rx, ry]) => Math.abs(rx - x) + Math.abs(ry - y) === 1);
          sprite.setTexture(this.texture('torre_estante_' + x + '_' + y, 72, 92,
            (c) => tower.archiveShelf(c, x, y, gilded))).setOrigin(0.5, 76 / 92);
          return;
        }
        if (code === 'L') {
          const south = x === 13 && y === 8;
          const variant = (x * 3 + y) % 3;
          const mode = south ? 'south' as const : 'ordinary' as const;
          sprite.setTexture(this.texture('torre_atril_' + mode + '_' + variant, 88, 96,
            (c) => tower.lectern(c, mode, variant))).setOrigin(0.5, 68 / 96);
          return;
        }
      }
    }
    if (code === 'H') return;
    if ((code === 'X' || code === 'V' || code === 'U') && zoneAt(this.floor, x + .5, y + .5)?.id === 'iglesia') {
      if (code === 'X') {
        const height = 232 + church.retabloLift;
        sprite.setTexture(this.texture('retablo', 192, height, church.altarpiece)).setOrigin(.5,(height-52)/height);
      } else if (code === 'U') {
        const variant = (x-42)/2+(y===41?3:0);
        sprite.setPosition(sprite.x-church.pewSetback, sprite.y-church.pewSetback/2);
        sprite.setTexture(this.texture('choirBench'+variant, 112, 90, c => church.pew(c, variant))).setOrigin(.5,60/90);
      } else {
        sprite.setTexture(this.texture('pier', 64, 116, church.pier));
      }
      return;
    }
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

  private diningLayers: { image: Image; keys: string[]; lectern: boolean }[] = [];

  private decorateRefectory(objects: Image[]) {
    const atlas = 'c3-refectory';
    const layer = (x: number, y: number, depth: number, ox: number, oy: number,
                   keys: string[], lectern = false) => {
      const p = gridToIso(x,y);
      const image = this.scene.add.image(p.x,p.y,keys[0]).setDepth(depth);
      image.setOrigin(ox/image.width,oy/image.height);
      objects.push(image);
      if (keys.length > 1) this.diningLayers.push({image,keys,lectern});
    };
    const hours = [0,1,2]; // día, Sexta, noche
    layer(40.5,3.5,-1480,343,225,hours.map(i=>this.piece(atlas,480,i*512,960,512)));
    for (const x of [42.5,48.5])
      layer(x,4.5,isoDepth(x,4.5,12),48,116,[this.piece(atlas,240,1920,96,132)]);
    layer(39,3,isoDepth(39,3,7),48,76,[0,1].map(i=>this.piece(atlas,48+i*96,1920,96,112)),true);
    [39,44,50].forEach((a,i)=>{
      for (const row of [0,1]) {
        const x = a+.5, y = 4.5+row+(i===0?.25:0);
        layer(x,y,isoDepth(x,y,-56),36,56,
          hours.map(h=>this.piece(atlas,96+192*(2*i+row),1536+128*h,192,128)));
      }
    });
    const sheet = this.scene.textures.get(atlas).getSourceImage() as HTMLImageElement;
    const habits = ['', 'scribe','apothecary','illuminator','','gardener','farmer','',
      'stablehand','acolyte','organist','novice','novice_alt'];
    habits.forEach((key,id)=>{
      if (!key) return;
      for (let frame=0;frame<4;frame++)
        this.texture('diner_'+key+'_'+frame,48,44,c=>{
          c.drawImage(sheet,id*48+(frame>=2?624:0),2052+44*(frame%2),48,44,0,0,48,44);
        });
    });
  }

  decorate(objects: Image[]) {
    if (this.floor.id === 0) {
      // Tapia fuera de la fila transitable. Las plantas conservan su propia profundidad.
      objects.push(this.scene.add.image(-704, -256, 'c3-access').setOrigin(0).setDepth(-1500));
      objects.push(this.scene.add.image(-1952, 64, 'c3-earth').setOrigin(0).setDepth(-1500));
      objects.push(this.scene.add.image(-1568, 704, 'c3-plateau').setOrigin(0).setDepth(-1499));
      objects.push(this.scene.add.image(-1312, -192, 'c3-paths').setOrigin(0).setDepth(-1498));
      // Raíces fuera de C3. Las copas terminan antes de la última fila pisable.
      for (const [u, v, frame] of [
        [-1.4, 13, 1], [-.65, 17.6, 0], [-1.9, 22.1, 2], [-.7, 26.4, 1],
        [16, 49.9, 2], [20.7, 48.9, 1], [24.1, 50.2, 0], [30, 49, 1],
      ]) {
        const { x, y } = gridToIso(u, v);
        objects.push(this.scene.add.image(Math.round(x), Math.round(y), 'c3-trees', frame)
          .setOrigin(.5, 119 / 128).setDepth(-1497));
      }
      // Franjas estrechas para que el jugador pueda pasar delante de cada tramo del muro.
      const alongWall = (name:string, gx:number, gy:number, left:number, right:number,
                         offset:number, paint:Painter) => {
        const pos = gridToIso(gx,gy);
        // Resolver una sola vez el volumen íntegro antes de separar las franjas de profundidad.
        const panel = document.createElement('canvas');
        panel.width = right-left;
        panel.height = 192;
        const context = panel.getContext('2d')!;
        context.translate(-left,120);
        paint(context);
        for (let dx=left; dx<right; dx+=8) {
          const key = this.texture(name+dx,8,192,c=>{
            c.drawImage(panel,dx-left,0,8,192,0,0,8,192);
          });
          objects.push(this.scene.add.image(pos.x+dx,pos.y+offset,key).setOrigin(0,120/192)
            .setDepth(isoDepth(gx+dx/32,2.85,0)));
        }
      };
      alongWall('workbench_',25.875,1.66,-24,88,0,kitchen.workbench);
      alongWall('arch_',31.5,1.5,-64,56,3,kitchen.surround);
      const threshold = gridToIso(25,4.5);
      this.kitchenDaylight = this.scene.add.image(threshold.x,threshold.y,
        this.texture('gardenBounce',160,112,kitchen.gardenLight))
        .setOrigin(32/160,16/112).setDepth(-1510).setAlpha(0);
      objects.push(this.kitchenDaylight);
      this.decorateStudy(objects);
      this.decorateRefectory(objects);
      this.texture('copy_hand',24,32,c => study.writingHand(c,false));
      this.texture('paint_hand',24,32,c => study.writingHand(c,true));
      // Vista de espaldas al teclado. La mano lejana queda detrás del hábito.
      for (const frame of [0,1]) {
        this.texture('keyboard_'+frame,32,44,c => {
          c.drawImage(this.scene.textures.get('monk_organist_5_work'+frame).getSourceImage() as HTMLCanvasElement,0,0);
          c.fillStyle='#191623';
          c.fillRect(4,18+frame,8,6);
          c.fillStyle='#49415a';
          c.fillRect(5,18+frame,6,3);
          c.fillStyle='#e7bb87';
          c.fillRect(1+frame,17+frame,4,3);
        });
      }
      const organ = gridToIso(36.65, 36.5);
      // Cada tramo de caja se apoya en su propia sección del muro oeste.
      const cabinet = this.texture('organ', 160, 192, church.organ);
      for (const [left, right, y] of [[0, 33, 38.5], [33, 64, 37.5], [64, 160, 36.5]]) {
        const part = this.piece(cabinet, (left+right)/2, 0, right-left, 192);
        objects.push(this.scene.add.image(organ.x-68+left, organ.y, part)
          .setOrigin(0,148/192).setDepth(isoDepth(36.65,y,12)));
      }
      for (const x of [39, 43, 47, 51]) {
        const p = gridToIso(x+.5,33.5);
        objects.push(this.scene.add.image(p.x,p.y,this.texture('banner'+(x%8),64,116,c => church.banner(c,x%8===3)))
          .setOrigin(.5,100/116).setDepth(isoDepth(x+.5,33.5,15)));
      }
      const centerAisle = gridToIso(45.5, 39.5);
      objects.push(this.scene.add.image(centerAisle.x, centerAisle.y,
        this.texture('aisle', 896, 448, church.aisle)).setDepth(-1501));
      for (const x of [40.5, 50.5]) {
        const p = gridToIso(x, 39.5);
        const rise = x===40.5 ? 78 : 0;
        const key = rise ? 'ogive_west' : 'ogive';
        objects.push(this.scene.add.image(p.x, p.y, this.texture(key, 240, 272+rise, c => church.pointed(c,rise)))
          .setOrigin(.5, 1).setDepth(isoDepth(x, 42.5, 13)));
      }
      const nave = gridToIso(44, 39.5);
      objects.push(this.scene.add.image(nave.x, nave.y, this.texture('runner', 480, 240, church.runner)).setDepth(-1500));
      const east = gridToIso(52.5, 33.5);
      this.eveningGlass = this.scene.add.image(east.x, east.y,
        this.texture('vespers', 288, 128, church.vespers)).setOrigin(260/288, 16/128)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(-1498).setAlpha(0);
      objects.push(this.eveningGlass);
      const reflection = this.texture('reflection', 128, 80, church.reflection);
      for (const x of church.lights) {
        const p = gridToIso(x + .5, 35.5);
        const light = this.scene.add.image(p.x, p.y, reflection).setDepth(-1499);
        this.reflections.push(light);
        objects.push(light);
      }
      const center = gridToIso(45.5, 25.5);
      objects.push(this.scene.add.image(center.x, center.y, 'c3-cloister').setDepth(-1500));
    }
    if (this.floor.id === 0 && this.floor.zones.some((z) => z.id === 'galeria_enlace')) {
      this.decorateGallery(objects);
    }
    if (this.floor.style === 'tower') {
      this.decorateTower(objects);
      return;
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

  // A.6.5 · acabado definitivo de la Torre y su enlace. Las ventanas se montan
  // en su tramo de muro (mount) para bajar y volver con él, nunca suspendidas.
  private towerGlass: { image: Image; day: string; night: string }[] = [];

  private towerWindow(objects: Image[], gx: number, gy: number, day: string, night: string) {
    const p = gridToIso(gx + 0.5, gy + 0.5);
    const image = this.scene.add.image(p.x, p.y, day)
      .setOrigin(0.5, 100 / 116)
      .setDepth(isoDepth(gx + 0.5, gy + 0.5, 14));
    objects.push(image);
    this.mount(image, gx, gy);
    this.towerGlass.push({ image, day, night });
    return image;
  }

  private decorateTower(objects: Image[]) {
    if (this.floor.id === 3) {
      // El arco de madera es el umbral reconocible del Archivo. Queda como
      // marco exento: la hoja y su cerradura siguen siendo las del juego.
      const archPos = gridToIso(10.5, 5.5);
      const arch = this.scene.add.image(archPos.x, archPos.y,
        this.texture('torre_arco_bajo', 64, 116, tower.lowArch))
        .setOrigin(0.5, 100 / 116)
        .setDepth(isoDepth(10.5, 5.5, 12));
      objects.push(arch);

      // Calle de consulta (A.6.4): pavimento cálido con sol de paso en los
      // hitos. Las ramas de servicio conservan la piedra fría. Son capas
      // estáticas: no cambian colisiones, luces, horarios ni interacción.
      const wayfinding = this.floor.wayfinding;
      const suns = new Map((wayfinding?.sunStations ?? []).map((sun) => [`${sun.gx},${sun.gy}`, sun]));
      for (const [x, y] of wayfinding?.route ?? []) {
        const p = gridToIso(x + 0.5, y + 0.5);
        const rays = suns.get(`${x},${y}`)?.rays ?? 0;
        const tile = this.scene.add.image(p.x, p.y,
          this.texture('torre_calle_' + x + '_' + y, 64, 36, (c) => tower.archiveWayTile(c, x, y, rays)))
          .setOrigin(0.5, 16 / 36)
          .setDepth(-1990 + (x + y));
        objects.push(tile);
      }

      const ladderPos = gridToIso(16.05, 4.55);
      const ladder = this.scene.add.image(ladderPos.x, ladderPos.y,
        this.texture('torre_escala_mano', 44, 128, tower.ladder))
        .setOrigin(0.5, 122 / 128)
        .setDepth(isoDepth(16.05, 4.55, 50));
      objects.push(ladder);
      // Saeteras estrechas en el muro de poniente del Vestíbulo: la luz entra
      // en haces finos y recuerda que la base es la planta de sillería gruesa.
      const slitDay = this.texture('torre_pb_saetera_dia', 64, 116, (c) => tower.towerSlit(c, false));
      const slitNight = this.texture('torre_pb_saetera_noche', 64, 116, (c) => tower.towerSlit(c, true));
      for (const y of [3, 5, 13, 15]) this.towerWindow(objects, 0, y, slitDay, slitNight);
      return;
    }
    if (this.floor.id === 4 || this.floor.id === 5) {
      const cold = this.floor.id === 5;
      const prefix = cold ? 'torre_obs' : 'torre_aula';
      const day = this.texture(prefix + '_vidrio_dia', 64, 116, (c) => tower.towerLancet(c, false, cold));
      const night = this.texture(prefix + '_vidrio_noche', 64, 116, (c) => tower.towerLancet(c, true, cold));
      // Lancetas geminadas al norte (x 2–3 y 6–7) y al este (y 2–3 y 6–7),
      // siempre en el muro exterior: al otro lado sólo hay cielo y meseta.
      for (const x of [2, 3, 6, 7]) this.towerWindow(objects, x, 0, day, night);
      // El par oriental se acerca a la boca de la escalera: así la luz del
      // este entra en el encuadre de llegada desde el rellano.
      for (const y of [2, 3, 7, 8]) this.towerWindow(objects, 17, y, day, night);
      // Manchas de luz fría junto a las ventanas, sin efecto de juego.
      const pool = this.texture('torre_luz_fria_' + (cold ? 'obs' : 'aula'), 92, 44,
        (c) => tower.coldPool(c, 44, 20));
      for (const [gx, gy] of [[3.0, 2.2], [6.9, 2.4], [13.2, 3.0], [13.0, 7.1]]) {
        const p = gridToIso(gx, gy);
        objects.push(this.scene.add.image(p.x, p.y, pool)
          .setOrigin(0.5, 0.5).setDepth(-1688 + (gx + gy)));
      }
      // Al pisar el rellano, los paños de la caja bajan y dejan ver la altura.
      this.openLandingWalls();
    }
    if (this.floor.id === 6) {
      this.decorateCrypt(objects);
      return;
    }
    if (this.floor.id !== 5) return;
    // Cerchas de castaño: una sola capa de techo, por detrás de muros y muebles.
    const roof = this.texture('torre_techo_cerchas', 900, 424, tower.observatoryRoof);
    objects.push(this.scene.add.image(-320, -30, roof).setOrigin(0, 0).setDepth(-1600));
    // Óculo cenital sobre la Mesa de las horas y su charco de luz fría.
    const oculoDia = this.texture('torre_oculo_dia', 160, 126, (c) => tower.oculus(c, false));
    const oculoNoche = this.texture('torre_oculo_noche', 160, 126, (c) => tower.oculus(c, true));
    const oculo = this.scene.add.image(-16, 252, oculoDia)
      .setOrigin(0.5, 62 / 126)
      .setDepth(-1590);
    objects.push(oculo);
    this.towerGlass.push({ image: oculo, day: oculoDia, night: oculoNoche });
    objects.push(this.scene.add.image(-16, 298,
      this.texture('torre_oculo_charco', 150, 76, (c) => tower.coldPool(c, 73, 35)))
      .setOrigin(0.5, 0.5).setDepth(-1680));

    // A.6.7 · Estante sur (3,16): la pieza cerrada es la aprobada en A.6.5.
    // La boca y la hoja liberada se construyen ya, ocultas, para que el
    // mecanismo pueda abrirse y restaurarse sin reconstruir la planta.
    const shelf = objects.find((item) => item.texture.key === 'c3_torre_estante_sur');
    if (shelf) {
      this.shelfClosed = shelf;
      const p = gridToIso(3.5, 16.5);
      this.shelfOpening = this.scene.add.image(p.x, p.y,
        this.texture('torre_estante_sur_abierto', 72, 92, tower.southShelfOpening))
        .setOrigin(0.5, 76 / 92).setDepth(Math.max(0, shelf.depth - 12)).setVisible(false);
      objects.push(this.shelfOpening);
      this.shelfLeaf = this.scene.add.image(p.x, p.y,
        this.texture('torre_estante_sur_hoja', 48, 88, tower.southShelfLeaf))
        .setOrigin(40 / 48, 78 / 88).setDepth(Math.max(1, shelf.depth - 4)).setVisible(false);
      objects.push(this.shelfLeaf);
    }
  }

  // A.6.6 · Cámara de Seshat: bóveda baja, nervios, arco de salida de la
  // escalera, peldaños, cancela y pestillo mural. Todo es arte inerte; las
  // escaleras y los pestillos activos siguen fuera de A.6.6.
  private decorateCrypt(objects: Image[]) {
    const vault = this.texture('camara_boveda', 900, 520, tower.cryptVault);
    objects.push(this.scene.add.image(-450, -10, vault).setOrigin(0, 0).setDepth(-1600));

    const archPos = gridToIso(3.5, 10.5);
    objects.push(this.scene.add.image(archPos.x, archPos.y,
      this.texture('camara_arco_bajo', 68, 116, tower.cryptLowArch))
      .setOrigin(0.5, 102 / 116).setDepth(isoDepth(3.5, 10.5, 13)));

    const stairPos = gridToIso(3.4, 13.6);
    objects.push(this.scene.add.image(stairPos.x, stairPos.y,
      this.texture('camara_peldanos', 168, 150, tower.cryptStairs))
      .setOrigin(84 / 168, 120 / 150).setDepth(-1482));

    const gate = this.scene.add.image(gridToIso(5.5, 13.5).x, gridToIso(5.5, 13.5).y,
      this.texture('camara_cancela', 72, 116, tower.cryptGate))
      .setOrigin(0.5, 108 / 116).setDepth(isoDepth(5.5, 13.5, 18));
    objects.push(gate);
    this.mount(gate, 5, 13);
    this.cryptGate = gate;
    const gateOpen = this.scene.add.image(gate.x, gate.y,
      this.texture('camara_cancela_abierta', 72, 116, (c) => tower.cryptGate(c, true)))
      .setOrigin(0.5, 108 / 116).setDepth(gate.depth).setVisible(false);
    objects.push(gateOpen);
    this.cryptGateOpen = gateOpen;

    const latch = this.scene.add.image(gridToIso(5.42, 12.15).x, gridToIso(5.42, 12.15).y,
      this.texture('camara_pestillo', 42, 42, tower.cryptLatch))
      .setOrigin(0.5, 0.5).setDepth(isoDepth(5.42, 12.15, 18));
    objects.push(latch);
    this.mount(latch, 5, 12);
    this.cryptLatch = latch;

    // La escalera comparte los paños exteriores que ya bajan en la Cámara,
    // pero no retira el muro interior x5 que sostiene cancela y pestillo.
    const chamber = this.floor.zones.find((zone) => zone.id === 'torre_camara_seshat');
    const stairs = this.floor.zones.find((zone) => zone.id === 'torre_escalera_secreta');
    if (chamber && stairs) this.fronts.set(stairs, [...(this.fronts.get(chamber) ?? [])]);
  }

  // Galería de enlace: arcos abiertos al otoño al poniente, lancetas al este y
  // vigas de castaño encima. Todo el conjunto vive en planta 0, sin tocar su
  // lógica ni las rutas que ya pasaban por ella.
  private decorateGallery(objects: Image[]) {
    const arcsDay = [0, 1, 2].map((v) => this.texture('torre_gal_arco_dia_' + v, 64, 116,
      (c) => tower.galleryArc(c, false, v)));
    const arcsNight = [0, 1, 2].map((v) => this.texture('torre_gal_arco_noche_' + v, 64, 116,
      (c) => tower.galleryArc(c, true, v)));
    const ys = [12, 15, 18, 21, 24, 27];
    ys.forEach((y, i) => this.towerWindow(objects, 70, y, arcsDay[i % 3], arcsNight[i % 3]));
    const day = this.texture('torre_gal_vidrio_dia', 64, 116, (c) => tower.towerLancet(c, false, false));
    const night = this.texture('torre_gal_vidrio_noche', 64, 116, (c) => tower.towerLancet(c, true, false));
    for (const y of [13, 17, 21, 25]) this.towerWindow(objects, 74, y, day, night);
    // Los tramos de cubierta se leen en el remate de madera de los muros y en
    // las cornisas de los arcos; no se añaden vigas flotantes sobre el suelo.
  }

  // En la segunda altura la caja de la escalera es la boca del rellano: sus
  // cuatro paños bajan con la misma transición de 17 pasos al pisar el
  // rellano ampliado y vuelven a subir al entrar en la nave del Observatorio.
  // Así se ve el óculo desde la llegada; el estante sur queda fuera de eje y
  // detrás del paño meridional, que sigue alto mientras se está en el rellano.
  private openLandingWalls() {
    if (this.floor.id !== 4 && this.floor.id !== 5) return;
    const zone = this.floor.zones.find((z) => z.id === (this.floor.id === 5 ? 'torre_rellano_alto' : 'torre_rellano'));
    if (!zone) return;
    const list = this.fronts.get(zone) ?? [];
    const add = (x: number, y: number) => {
      const part = this.walls.get(x + ',' + y);
      if (part && !list.includes(part)) list.push(part);
    };
    for (let y = 10; y <= 16; y++) if (y !== 12) add(10, y);
    for (let x = 10; x <= 16; x++) add(x, 9);
    this.fronts.set(zone, list);
  }
  private decorateStudy(objects: Image[]) {
    const room = this.floor.zones.find(z => z.id === 'scriptorium');
    if (!room) return;
    const center = gridToIso(60.5,25.5);
    objects.push(this.scene.add.image(center.x,center.y,
      this.texture('study_floor',832,416,study.floorDetail)).setDepth(-1510));
    const beam = this.texture('study_beam',272,148,study.lightThroughGlass);
    const glass = this.texture('study_day',64,116,c => study.lancet(c,false));
    this.texture('study_night',64,116,c => study.lancet(c,true));
    for (const y of study.westWindows) {
      const wall = gridToIso(54.5,y+.5);
      const window = this.scene.add.image(wall.x,wall.y,glass).setOrigin(.5,100/116)
        .setDepth(isoDepth(54.5,y+.5,14));
      const light = this.scene.add.image(wall.x-7,wall.y-11.5,beam)
        .setOrigin(0,0).setDepth(-1509);
      this.studyGlass.push(window);
      this.reflections.push(light);
      objects.push(window,light);
    }
    const shade = this.texture('study_shadow',128,64,study.shadow);
    for(let y=room.minGy;y<room.maxGy;y++) for(let x=room.minGx;x<room.maxGx;x++) {
      const code=this.floor.structureRows[y][x];
      if(!['H','T','L'].includes(code)) continue;
      const p=gridToIso(x+.5,y+.5);
      objects.push(this.scene.add.image(p.x,p.y+5,shade).setDepth(-1508));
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
      // Las celdas con acceso al norte tienen la fachada al sur.
      const south = this.floor.doors.some(d => d.zoneB === room.id && d.gy < room.minGy);
      const row = south ? Math.floor(room.maxGy) + 1 : room.minGy - 1;
      const offset = row - (room.minGy - 1);
      const onFacade = (key: string, x: number, rise: number, base: number) => {
        const along = Math.abs(x);
        const sprite = place(key, x - offset * 32, along / 2 + offset * 16 - rise, base,
          depth + 100 * (offset + Math.ceil((along + 12) / 32)) + 15).setFlipX(x > 0);
        this.mount(sprite, room.minGx - 1 + Math.round(Math.max(0, x) / 32),
          row + Math.round(Math.max(0, -x) / 32));
        return sprite;
      };
      this.windows.push(onFacade(this.texture('day', 40, 62, c => art.windowStone(c, false)), wx, 16, 51));
      // El brazo de la cruz debe quedar por delante de la junta entre tramos.
      const crossOffset = wx < 0 ? 38 : 80;
      const cross = place('wall_cross', -crossOffset, crossOffset / 2 - 26, 24,
        depth + 100 * Math.ceil((crossOffset + 8) / 32) + 15).setFlipX(true);
      this.mount(cross, room.minGx - 1, room.minGy - 1 + Math.round(crossOffset / 32));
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
        const key = this.texture('peg_' + room.id, 58, 80, (c) => detail(c, room.id, 'rack'));
        if (accessory === 'rack') {
          const peg = place(key, -40, 20, 79, depth + 215).setFlipX(true);
          this.mount(peg, room.minGx - 1, room.minGy);
        } else {
          const peg = place(key, south ? 122 : 82, south ? 61 : 41, 79, depth + (south ? 470 : 399));
          this.mount(peg, room.minGx + (south ? 3 : 2), room.minGy - 1);
        }
      }
      if (accessory === 'rack' || accessory === 'shutter')
        onFacade(this.shutter(), wx + 40, 0, 100);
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
    for (const part of this.fronts.get(zone) ?? []) {
      part.lowering = entering;
      this.moving.add(part);
    }
  }

  update(x: number, y: number, night: boolean, dt: number, vespers: boolean,
         meal: boolean, reading: boolean) {
    for (const {image,keys,lectern} of this.diningLayers) {
      const key = keys[lectern ? Number(reading) : night ? 2 : Number(meal)];
      if (image.texture.key !== key) image.setTexture(key);
    }
    if (this.gardenDoor && this.kitchenDaylight)
      this.kitchenDaylight.setAlpha(!night && !this.gardenDoor.visible ? (meal ? 1 : .65) : 0);
    this.eveningGlass?.setAlpha(vespers ? 1 : 0);
    const room = zoneAt(this.floor, x, y);
    for (const window of this.studyGlass) window.setVisible(room?.id !== 'claustro');
    if (this.active !== room) {
      if (this.active) this.transition(this.active, false);
      if (room) this.transition(room, true);
      this.active = room;
    }
    // El recorrido completo dura 340 ms. Al invertir el paso en el umbral,
    // continuar desde la altura actual y reutilizar las texturas de la hilada.
    const delta = Math.min(dt, 0.048) / 0.34;
    for (const part of this.moving) {
      part.progress = Phaser.Math.Clamp(part.progress + (part.lowering ? delta : -delta), 0, 1);
      const step = Math.round(part.progress * 17);
      if (step !== part.step) {
        part.step = step;
        for (const sprite of part.mounts) sprite.setAlpha(Math.max(0, 1 - step / 6));
        part.sprite.setTexture(step === 0 ? part.high : step === 17 ? part.low : part.frame(84 - 4 * step));
      }
      if (part.progress === (part.lowering ? 1 : 0)) this.moving.delete(part);
    }
    if (night !== this.night) {
      for (const window of this.studyGlass) window.setTexture(night ? 'c3_study_night' : 'c3_study_day');
      for (const glass of this.towerGlass) glass.image.setTexture(night ? glass.night : glass.day);
      for (const light of this.reflections) light.setAlpha(night ? 0 : 1);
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
