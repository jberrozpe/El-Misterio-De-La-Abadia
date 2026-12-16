import { field } from './C3Materials';
type Canvas = CanvasRenderingContext2D;

function brush(c: Canvas) {
  function r(x: number, y: number, w: number, h: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function oval(x: number, y: number, a: number, b: number, color: string) {
    for (let i = -b; i <= b; i++) {
      const d = Math.round(a * Math.sqrt(1 - (i / (b + 0.3)) ** 2));
      r(x - d, y + i, 2 * d + 1, 1, color);
    }
  }
  function line(x: number, y: number, u: number, v: number, color: string) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    for (let i = 0; i <= n; i++) r(x + ((u - x) * i) / n, y + ((v - y) * i) / n, 1, 1, color);
  }
  return { r, oval, line };
}
const archAxis = -10;
const ink = '#241722',
  gold = '#ffc575',
  iron = '#51404a';

// Cara del muro a 2:1. Las brasas y los reflejos solo colorean el dibujo.
export function hearth(c: Canvas) {
  const { r, oval, line } = brush(c);
  // Aureola sobre la mampostería, contenida en la textura de cada tramo.
  for (let x = -210; x <= 146; x++) {
    const y = Math.floor(x / 2);
    for (let j = 0; j < 82; j++) {
      const d = Math.hypot(x, j * 1.14);
      const flare = Math.max(0, 1 - d / 110);
      const lamp = Math.max(0, 1 - Math.hypot(x + 192, j - 51) / 72);
      const age = field(x, j, 7) * 0.54 + field(x, j, 2) * 0.27 + field(x, j, 18) * 0.19;
      const dirt = Math.max(0, 0.35 - j * 0.022) + Math.max(0, age - 0.55) * 0.63;
      const wx = x + j * 0.04;
      const grime = wx > -186 && wx < -98 && j < 24 ? 0.28 : 0;
      r(x, y - j, 1, 1, 'rgba(24,16,34,' + Math.min(0.7, dirt + grime + 0.12) + ')');
      if (age < 0.34 && j < 64) r(x, y - j, 1, 1, age < 0.26 ? '#e7bf8e39' : '#e0bb9322');
      if (flare + lamp > 0)
        r(x, y - j, 1, 1, 'rgba(255,144,47,' + (0.65 * flare * flare + 0.42 * lamp * lamp) + ')');
    }
  }
  // Fondo de ladrillo refractario. El frente de cantería se monta en otra capa.
  for (let x = -42; x <= 42; x++) {
    const y = Math.floor(x / 2);
    for (let j = 0; j <= 56; j++) {
      const row = Math.floor(j / 7);
      const u = (x + 64 + (row % 2) * 8) % 16;
      const d = Math.hypot((x + 5) * 0.56, j * 0.84);
      const value = Math.max(
        0,
        Math.floor(6 - d * 0.18 + 0.45 * Math.sin(row * 7 + Math.floor((x + 64 + (row % 2) * 8) / 16))),
      );
      const soot = ['#180f18', '#26121a', '#37181c', '#58201b', '#862919', '#be4319', '#ee711b'];
      r(x, y - j, 1, 1, u === 0 || j % 7 === 0 ? '#200f18' : soot[Math.min(6, value)]);
      if (j % 7 === 1 && d < 29 && u > 1) r(x, y - j, 1, 1, '#ffb13a30');
    }
  }
  // Ristra de ajos y haces de hierbas secándose.
  for (const x of [-111, -103, 62, 73, 81]) {
    const y = Math.floor(x / 2) - (x < 0 ? 65 : 48);
    r(x, y, 2, 14, '#483022');
    for (let i = 0; i < 6; i++) {
      const u = x + (i % 2 ? 2 : -2),
        v = y + 10 + i * 3;
      if (x === 62 || x === -103) {
        oval(u, v, 3, 3, '#562e24');
        oval(u - 1, v - 1, 2, 2, '#ca965f');
        r(u - 2, v - 2, 2, 2, '#ffe9b2');
      } else {
        line(x, y + 7, u + (i % 2 ? 4 : -4), v + 6, '#393329');
        line(x, y + 7, u + (i % 2 ? 3 : -3), v + 5, i % 3 ? '#798044' : '#a29c4d');
      }
    }
    r(x - 2, y + 7, 6, 2, gold);
  }
  for (let x = 53; x < 103; x++) {
    r(x, x / 2 - 51, 1, 6, '#492629');
    r(x, x / 2 - 51, 1, 2, '#c68648');
  }
  c.save();
  c.translate(0, -17);
  // Barra con ganchos. Las sombras separan los mangos del muro.
  for (let x = -119; x <= -55; x++) {
    const y = Math.floor(x / 2) - 48;
    r(x, y + 3, 1, 7, '#27141c78');
    r(x, y, 1, 6, ink);
    r(x, y + 1, 1, 1, '#e1a061');
    r(x, y + 2, 1, 2, x % 11 ? '#79442b' : '#512025');
    if (x % 17 === 0) r(x, y + 3, 1, 1, gold);
  }
  for (const x of [-111, -103, -91, -75, -62]) {
    const y = Math.floor(x / 2) - 45;
    oval(x, y, 2, 2, ink);
    r(x - 1, y - 1, 2, 1, '#ffe2a3');
    if (x < -95) continue;
    r(x + 3, y + 3, 3, 22, '#25131f77');
    r(x - 1, y + 1, 3, 22, ink);
    r(x - 1, y + 4, 1, 16, x === -75 ? '#f0aa54' : '#b89a84');
    r(x, y + 3, 1, 10, '#753c25');
    r(x - 1, y + 12, 3, 1, gold);
    const b = y + 24;
    oval(x + 3, b + 2, 7, 6, '#25131e66');
    if (x === -91) {
      oval(x, b, 8, 8, ink);
      oval(x, b - 1, 7, 7, '#e3964b');
      oval(x + 1, b - 1, 6, 6, '#823827');
      oval(x + 2, b, 5, 5, '#aa4925');
      oval(x + 3, b + 1, 3, 3, '#da7937');
      line(x - 5, b - 4, x - 2, b - 7, '#fff2a1');
      line(x + 1, b + 6, x + 5, b + 3, gold);
      r(x - 4, b - 3, 2, 1, '#ffd680');
    } else if (x === -75) {
      for (let j = 0; j < 12; j++) {
        const w = Math.min(5, 2 + j);
        r(x - w, b + j - 6, 2 * w, 1, ink);
        r(x - w + 1, b + j - 6, 2 * w - 3, 1, j === 11 ? '#814326' : '#ce8445');
        r(x - 1, b + j - 6, 1, 1, '#ffd084');
      }
    } else {
      oval(x, b, 6, 6, ink);
      oval(x, b - 1, 5, 5, '#ad9280');
      oval(x + 1, b, 4, 4, '#705658');
      line(x - 4, b - 3, x - 1, b - 5, '#ffdea2');
      for (let j = -2; j <= 2; j += 2) for (let k = -2; k <= 2; k += 2) r(x + j, b + k, 1, 1, ink);
    }
  }
  c.restore();
}

export function table(c: Canvas, bread: boolean) {
  c.translate(36, 48);
  const { r, oval, line } = brush(c);
  oval(-3, 4, 30, 13, '#23132052');
  oval(0, 2, 27, 11, '#20122060');
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) line(0, 7 + j, side * 21, -4 + j, j === 0 ? '#c6793a' : '#562a24');
    for (let j = 0; j < 3; j++) line(side * 3, -1 + j, side * 16, -12 + j, j === 0 ? '#d08745' : '#653323');
  }
  for (const [x, y] of [
    [-21, 0],
    [21, 0],
    [0, 11],
  ]) {
    oval(x, y + 1, 6, 2, '#23131d69');
    r(x - 3, y - 17, 7, 18, ink);
    r(x - 2, y - 17, 3, 16, '#86452b');
    r(x - 2, y - 16, 1, 15, '#bf6839');
    r(x + 1, y - 16, 2, 15, '#542629');
    for (const z of [-8, -3]) {
      r(x - 3, y + z, 7, 2, '#401c1f');
      r(x - 3, y + z, 4, 1, '#d78a4e');
    }
    r(x - 1, y - 7, 1, 1, gold);
  }
  // Faldón encajado entre los montantes.
  for (let x = -22; x <= 22; x++) {
    const y = -6 - Math.floor(Math.abs(x) / 2);
    r(x, y, 1, 9, ink);
    r(x, y + 3, 1, 4, x < 0 ? '#75311d' : '#4e2321');
    r(x, y + 7, 1, 1, x < 0 ? '#bc6d36' : '#874129');
    if (Math.abs(x) % 15 === 3) r(x, y + 5, 1, 1, '#d18b53');
  }
  for (let x = -29; x <= 29; x++) {
    const h = 15 - Math.floor(Math.abs(x) / 2);
    r(x, -19 - h, 1, 2 * h + 5, ink);
    r(x, -18 + h, 1, 3, x < 0 ? '#80412b' : '#51282a');
    for (let j = -h; j < h; j++) {
      r(x, -19 + j, 1, 1, woodGrain(x, j, bread));
    }
    r(x, -20 + h, 1, 1, x < 0 ? '#dc9853' : '#b16b3a');
    if (Math.abs(x) % 11 === 4) r(x, -18 + h, 1, 2, '#381c1c');
  }
  // Lienzo doblado sobre el canto del tablero y orillo teñido.
  for (let i = 0; i < 12; i++) {
    const x = (bread ? 1 : -1) * (3 + i),
      y = -5 - Math.floor(Math.abs(x) / 2);
    r(x, y, 1, 11 + (i % 3), '#45212a');
    r(x, y, 1, 10 + (i % 3), i % 4 === 0 ? '#9e795c' : '#d5af80');
    r(x, y + 7 + (i % 3), 1, 1, '#89392b');
    for (let j = 0; j < 11; j++) r(x + (bread ? -j : j), y - j / 2, 1, 2, i === 2 ? '#9c4231' : '#f3d09a');
  }
  // Sombra de la vajilla, arrugas y costura en el canto del paño.
  for (let i = 0; i < 12; i++) {
    const x = (bread ? 1 : -1) * (3 + i),
      y = -5 - Math.floor(Math.abs(x) / 2);
    if (i % 4 === 0) r(x, y + 1, 1, 6, '#53232a6e');
    if (i % 4 === 2) r(x, y + 1, 1, 6, '#fff2bb');
    r(x, y + 9 + (i % 3), 1, 1, i % 2 ? '#f7d293' : '#86503a');
  }
  oval(8, -21, 10, 4, '#29162274');
  // Tabla de amasar, harina en las juntas y base de la hogaza.
  if (bread) {
    for (let i = -16; i < 0; i++) {
      const y = -21 - Math.floor((i + 16) / 2);
      r(i, y, 1, 8, '#5e271d');
      r(i, y, 1, 6, '#cf8744');
      if (i % 3) r(i, y + 4, 1, 1, '#efd2a1');
    }
  }
  // Las sombras se concentran debajo del borde y la grasa oscurece la veta.
  for (let x = -18; x <= 18; x++) {
    const y = -18 - Math.floor(Math.abs(x) / 2);
    if (field(x, 21, 4) > 0.53) r(x, y, 1, 1, '#48232b4d');
  }
  // Cuenco torneado y borde de barro vidriado.
  oval(7, -24, 8, 5, '#4e2020');
  oval(7, -26, 8, 4, '#ca6431');
  oval(7, -27, 8, 3, gold);
  oval(7, -27, 6, 2, '#782e20');
  for (let i = 0; i < 4; i++) oval(4 + i * 2, -27 + (i % 2), 1, 1, bread ? '#ffde97' : '#92a14c');
  line(1, -25, 6, -23, '#713421');
  line(6, -23, 13, -25, '#a04726');
  line(2, -24, 5, -23, '#f1ab5b');
  if (!bread) {
    // Hojas recién cortadas por encima del borde.
    for (const [x, y] of [
      [4, -28],
      [7, -30],
      [10, -28],
    ]) {
      oval(x, y, 2, 2, '#34502d');
      line(x - 1, y - 2, x + 1, y + 1, '#a5bb5a');
    }
  }
  oval(-9, -22, 9, 4, '#5a2921');
  if (bread) {
    oval(-9, -23, 9, 6, '#49211a');
    oval(-9, -24, 8, 5, '#aa4b20');
    oval(-10, -25, 7, 4, '#df8530');
    oval(-11, -26, 5, 3, '#f5ba5d');
    for (let x = -14; x < -5; x += 3) line(x, -27, x + 2, -25, '#9b4d24');
  } else {
    for (let x = -14; x < -5; x += 4) {
      oval(x, -24, 2, 3, '#d48748');
      r(x - 1, -26, 2, 2, '#ffe7ac');
      line(x, -27, x - 3, -32, '#698344');
      line(x, -27, x + 1, -33, '#a4a559');
    }
  }
  if (bread) {
    oval(-1, -33, 6, 6, '#53232a');
    oval(-2, -34, 5, 5, '#b45129');
    r(-5, -41, 7, 7, '#a64625');
    oval(-2, -41, 5, 2, gold);
    oval(-2, -41, 3, 1, ink);
    r(-5, -37, 2, 5, '#f5964a');
    line(3, -39, 6, -36, gold);
    line(6, -36, 3, -32, gold);
  } else {
    for (let j = 0; j < 3; j++) {
      oval(14 + j * 3, -21 + j, 2, 2, '#913622');
      r(13 + j * 3, -22 + j, 2, 1, '#ff9942');
      line(14 + j * 3, -22 + j, 16 + j * 4, -29 + j, '#778443');
    }
  }
  if (bread) {
    for (let x = -15; x < -3; x += 2) r(x, -23 + Math.floor(Math.cos(x * 2)), 1, 1, '#ffc860');
    line(-14, -29, -9, -30, '#ffecad');
    line(-16, -23, -10, -20, '#a35724');
    for (let i = 0; i < 3; i++) {
      const x = -14 + i * 4;
      line(x, -27, x + 2, -25, '#9b4824');
      line(x, -28, x + 2, -26, '#ffe193');
    }
    line(-6, -34, -2, -32, '#ffcd76');
    line(-2, -32, 3, -34, '#f8a146');
    r(-5, -38, 2, 2, '#ffdd8d');
  } else {
    // Bulbos y raíces, con sombra al pie.
    for (const [x, y] of [
      [-13, -24],
      [-8, -23],
      [-4, -25],
    ]) {
      oval(x, y + 2, 3, 2, '#743022');
      oval(x, y, 3, 3, '#b36333');
      oval(x - 1, y, 2, 2, '#e99746');
      r(x - 2, y - 2, 2, 1, '#ffe392');
      line(x, y + 3, x + 2, y + 5, '#ffce87');
      line(x, y - 2, x - 3, y - 9, '#496139');
      line(x, y - 2, x + 1, y - 7, '#bdc259');
    }
  }
  line(-5, -14, 8, -20, ink);
  line(-5, -15, 3, -19, '#fff0c1');
  line(4, -19, 9, -21, '#48262a');
  r(6, -20, 1, 1, gold);
  for (let i = 0; i < 8; i++) r(i - 10, -18 + (i % 3), 1, 1, '#ffe6ad');
}

// Desgaste en coordenadas del mundo. Solo se tiñe el enlosado de cocina.
export function reflection(c: Canvas, x: number, y: number) {
  const tile = c.getImageData(0, 0, 64, 36);
  const data = tile.data;
  for (let i = 0; i < 64; i++) {
    const h = Math.ceil(Math.min(i + 1, 64 - i) / 2);
    for (let j = -h; j < h; j++) {
      const u = x + 0.5 + (i - 31.5) / 64 + (j + 0.5) / 32,
        v = y + 0.5 - (i - 31.5) / 64 + (j + 0.5) / 32;
      const a = u * 32,
        b = v * 32;
      const mottle = field(a, b, 6) * 0.52 + field(a, b, 2) * 0.3 + field(a, b, 18) * 0.18;
      const pore = field(a, b, 1);
      const edge = Math.min(v - 2, 7 - v, u - 25, 36 - u);
      const wear = (mottle - 0.5) * 38 + (pore - 0.5) * 10 + (pore > 0.94 ? 10 : 0);
      const contact = Math.max(0, 0.45 - edge * 0.6);
      const fire = Math.max(0, 1 - Math.hypot((u - 31.5) * 0.8, v - 1.94) / 4.5);
      const lamp = Math.max(0, 1 - Math.hypot(u - 25.7, v - 1.9) / 3.7);
      const glow = fire * fire + 0.54 * lamp * lamp;
      // Penumbra detrás del pilar y bajo los tableros, proyectada desde las brasas.
      const shade = (dx: number, dy: number, w: number, h: number) =>
        Math.max(0, Math.min(1, (1 - Math.max(Math.abs(dx) / w, Math.abs(dy) / h)) * 5));
      const pillar =
        v > 4.4
          ? Math.max(0, 1 - Math.abs(u - 30.5 + 0.43 * (v - 4.5)) * 1.65) * Math.max(0, 1 - (v - 4.5) * 0.4)
          : 0;
      const blocked = Math.max(
        pillar * 0.72,
        shade(u - 33.63, v - 5.8, 0.61, 0.8) * 0.72,
        shade(u - 27.65, v - 4.83, 0.63, 0.77) * 0.6,
        shade(u - 25.32, v - 3, 0.45, 0.79) * 0.68,
        shade(u - 27.12, v - 2.23, 1.56, 0.36) * 0.76,
        shade(u - 33.76, v - 2.68, 0.56, 0.47) * 0.65,
      );
      const k = ((j + 16) * 64 + i) * 4;
      const reflectance = Math.max(0.2, Math.min(1.2, (data[k] - 32) / 80));
      const lit = glow * (0.36 + 0.7 * reflectance) * (1 - blocked);
      const base = 0.89 - contact * 0.68 - blocked * 0.39;
      data[k] = (data[k] + wear) * base + lit * 191 + 2;
      data[k + 1] = (data[k + 1] + wear) * base + lit * 86;
      data[k + 2] = (data[k + 2] + wear) * base + lit * 13 + 6;
    }
  }
  c.putImageData(tile, 0, 0);
}

// Luz pintada en el suelo. Solo se ve con el acceso del jardín abierto de día.
export function gardenLight(c: Canvas) {
  const { r } = brush(c);
  for (let x = 0; x < 160; x++)
    for (let y = 0; y < 112; y++) {
      const u = (x - 32) / 64 + (y - 16) / 32,
        v = (y - 16) / 32 - (x - 32) / 64;
      const gap = Math.abs(v - 0.18 * u);
      if (u < 0 || u > 4 || gap > 0.65) continue;
      const shade = u > 2 && v < 0.48 && v > -0.48 ? 0.15 : 1;
      const intensity = Math.min(1, (4 - u) * 0.7) * Math.min(1, (0.65 - gap) * 8) * shade;
      r(x, y, 1, 1, 'rgba(255,214,129,' + intensity * (gap < 0.36 ? 0.38 : 0.22) + ')');
    }
}

// Tablones paralelos: la veta sigue el largo de la pieza y se abre en los nudos.
function woodGrain(x: number, y: number, light: boolean) {
  const u = x + 2 * y,
    v = 2 * y - x + 128,
    t = v % 13;
  const knot = Math.sin(u * 0.085) * 0.75 + Math.sin(u * 0.29 + v * 0.45) * 0.26;
  const veteado = Math.sin(t * 2.7 + knot * 2) + Math.cos(u * 0.17 + v * 0.7) * 0.4;
  if (t <= 1) return '#542a23';
  if (t === 2) return light ? '#edb36f' : '#c8844a';
  if (veteado > 1.16) return light ? '#df9f53' : '#ba723e';
  const honey = ['#95512d', '#ad6132', '#c27a3c', '#ce8746'];
  const oak = ['#743920', '#894126', '#9d512d', '#ab6136'];
  const index = Math.max(0, (Math.floor(v / 13) % 2) + 1 + (veteado < -0.86 ? -1 : veteado > 0.72 ? 1 : 0));
  return (light ? honey : oak)[index];
}

// Despensa. Proyección de los cantos de castaño en unidades de medio píxel de altura.
function joinery(c: Canvas) {
  const { r, line, oval } = brush(c);
  function block(x: number, y: number, w: number, d: number, h: number, light = false) {
    for (let i = -d; i < w; i++) {
      const a = Math.floor(Math.abs(i) / 2),
        b = Math.floor(Math.min(w - i / 2, d + i / 2));
      const side = i >= w - d;
      const edge = side ? w - i - 1 : i + d;
      r(x + i, y + a, 1, b - a + h + 1, ink);
      for (let j = a + 1; j < b; j++) {
        r(x + i, y + j, 1, 1, woodGrain(i, j, light));
      }
      for (let j = 0; j < h; j++) {
        const v = Math.sin(edge * 0.35 + j * 6.35) + Math.sin(j * 0.12 + edge * 2);
        r(
          x + i,
          y + b + j,
          1,
          1,
          j === 0
            ? side
              ? '#a56535'
              : gold
            : j === h - 1
              ? ink
              : side
                ? v > 1
                  ? '#723621'
                  : '#462129'
                : v > 1
                  ? '#a7562b'
                  : v < -0.8
                    ? '#663121'
                    : '#834028',
        );
      }
    }
  }
  function pot(x: number, y: number, glaze: boolean) {
    oval(x + 2, y, 7, 3, '#2412207f');
    oval(x, y, 6, 2, '#2414219c');
    oval(x, y - 5, 5, 6, ink);
    oval(x, y - 6, 4, 5, glaze ? '#476358' : '#a84422');
    oval(x - 2, y - 7, 2, 4, glaze ? '#859863' : '#d87631');
    r(x - 3, y - 9, 1, 3, '#ffde90');
    r(x - 3, y - 13, 7, 5, glaze ? '#3d4c42' : '#8c3520');
    oval(x, y - 13, 4, 2, gold);
    oval(x, y - 13, 3, 1, ink);
    line(x - 4, y - 6, x, y - 5, glaze ? '#c5c37e' : '#ffb34e');
    line(x, y - 5, x + 4, y - 6, glaze ? '#968651' : '#b36934');
    r(x - 3, y - 9, 1, 2, '#ffefc0');
    line(x + 3, y - 11, x + 6, y - 9, gold);
    line(x + 6, y - 9, x + 4, y - 5, '#ba6c37');
  }
  function cheese(x: number, y: number) {
    oval(x, y, 8, 3, ink);
    for (let j = 1; j <= 6; j++) oval(x, y - j, 8, 3, j === 6 ? '#ffdb83' : j === 5 ? '#ffe9a7' : '#bd6c28');
    for (let j = -6; j <= 6; j += 3) r(x + j, y - 4, 1, 3, '#7c3d216b');
    line(x, y - 6, x + 6, y - 5, '#ad6829');
    line(x, y - 6, x + 2, y - 4, '#ae6325');
    for (const [i, j] of [
      [-4, -6],
      [2, -7],
      [-2, -5],
      [4, -6],
    ])
      r(x + i, y + j, 1, 1, '#c8822d');
    for (let i = -5; i < 5; i += 3) r(x + i, y - 2, 1, 1, gold);
  }
  function cabbage(x: number, y: number) {
    oval(x, y, 8, 3, '#241820a0');
    for (const [a, b, size] of [
      [0, -6, 6],
      [-4, -3, 4],
      [4, -3, 4],
      [0, -2, 4],
    ]) {
      oval(x + a, y + b, size, size, '#26392e');
      oval(x + a, y + b - 1, size - 1, size - 1, a === 0 ? '#87973e' : '#647538');
      line(x + a - 2, y + b - size + 2, x + a + 1, y + b + 1, '#bcc667');
      line(x + a, y + b, x + a + 2, y + b - 2, '#98ab54');
      r(x + a - 2, y + b - size + 1, 3, 1, '#eee293');
    }
  }
  return { r, line, oval, block, pot, cheese, cabbage };
}

export function cupboard(c: Canvas) {
  c.translate(36, 89);
  c.scale(-1, 1);
  const { block, oval, line, r, pot, cheese } = joinery(c);
  oval(-2, 1, 30, 12, '#20132178');
  // Trasera entablada, montantes, tres entrepaños y una puerta baja.
  block(-3, -68, 31, 5, 64);
  for (let i = 0; i < 30; i++) r(i - 7, -69 + i / 2, 1, 58, i % 6 === 0 ? '#190f19' : '#39202a');
  block(23, -60, 5, 19, 60);
  block(-3, -73, 4, 20, 68);
  block(-4, -24, 32, 20, 17);
  for (const h of [-25, -47]) {
    block(-3, h, 31, 20, 4);
    if (h === -47) {
      pot(-14, h + 9, false);
      pot(-4, h + 14, true);
      pot(6, h + 19, false);
    } else if (h === -25) {
      cheese(-11, h + 11);
      cheese(-11, h + 5);
    }
  }

  for (let i = 0; i < 28; i++) {
    const y = -13 + i / 2;
    r(-22 + i, y, 1, 14, i % 7 === 0 ? ink : i % 7 === 1 ? '#bb6a39' : '#78331e');
  }
  for (const a of [-21, -8]) {
    for (let i = 0; i < 12; i++) {
      const v = -12 + Math.floor((a + 22 + i) / 2);
      r(a + i, v, 1, 12, ink);
      r(a + i, v + 1, 1, 10, i === 0 ? '#512328' : i === 11 ? '#daa25c' : '#793720');
      if (i > 1 && i < 10) {
        r(a + i, v + 2, 1, 8, '#49202a');
        r(a + i, v + 3, 1, 6, i % 4 ? '#9d532c' : '#77341f');
        r(a + i, v + 9, 1, 1, '#e59750');
      }
    }
  }
  // Vajilla de perfil. El canto de cada plato asoma bajo el siguiente.
  for (let j = 0; j < 4; j++) {
    oval(0, -10 - j * 2, 6, 2, ink);
    oval(0, -11 - j * 2, 6, 2, j % 2 ? '#b76136' : '#d78340');
    line(-5, -11 - j * 2, -1, -10 - j * 2, '#ffce87');
  }
  oval(0, -17, 6, 2, '#ffb25f');
  oval(0, -17, 5, 1, '#672a22');
  r(-4, -17, 2, 1, '#ffdd9b');
  for (const x of [-21, 1])
    for (const y of [-12, -3]) {
      line(x, y + (x + 21) / 2, x + 4, y + (x + 25) / 2, ink);
      r(x + 1, y + (x + 21) / 2, 1, 1, gold);
    }
  oval(-8, 0, 2, 2, ink);
  r(-9, -1, 2, 2, gold);
  for (const x of [-23, 7]) {
    const y = -62 + (x + 23) / 2;
    r(x, y, 4, 50, ink);
    r(x + 1, y, 2, 49, '#98502b');
    r(x + 1, y, 1, 47, '#d28449');
    for (const z of [1, 23, 45]) {
      r(x - 1, y + z, 6, 3, '#4a211e');
      r(x - 1, y + z, 6, 1, gold);
    }
  }
  // Bocallave, bisagras y dos travesaños vistos de canto.
  r(-10, -5, 4, 7, ink);
  r(-9, -4, 2, 2, '#dd9b4e');
  r(-9, 0, 1, 1, gold);
  for (const z of [-34, -13])
    for (let i = 0; i < 30; i++) {
      const y = z + Math.floor(i / 2);
      r(-22 + i, y, 1, 2, '#461f1d');
      r(-22 + i, y, 1, 1, i % 12 ? '#c37840' : '#f8bc6d');
    }
  // Ajuste de luz en la trasera y en los estantes de la alacena.
  for (const z of [-38, -17]) {
    for (let i = 0; i < 27; i++) {
      const y = z + Math.floor(i / 2);
      r(i - 19, y, 1, 4, '#200f1c47');
      r(i - 19, y + 6, 1, 1, '#ffbd6440');
    }
  }
  // Costado en sombra con dos cuarterones, travesaños y clavos.
  for (let i = 0; i < 19; i++) {
    const x = 9 + i,
      y = -49 - Math.floor(i / 2);
    r(x, y, 1, 65, ink);
    for (let j = 1; j < 63; j++) {
      const stile = i < 3 || i > 15,
        rail = j < 4 || j > 58 || Math.abs(j - 37) < 2;
      const knot = Math.sin(2 * i + Math.sin(j * 0.19)) + 0.6 * Math.sin(i * 7 + j * 0.24);
      r(
        x,
        y + j,
        1,
        1,
        stile || rail
          ? i === 1 || j === 36 || j === 58
            ? '#a6572b'
            : '#623024'
          : i === 3 || j === 4 || j === 39
            ? '#311622'
            : i === 15 || j === 35 || j === 57
              ? '#995025'
              : knot > 0.95
                ? '#733623'
                : '#4c2422',
      );
    }
    if (i === 2 || i === 16) for (const j of [3, 37, 60]) r(x, y + j, 1, 1, '#efa65a');
  }
  block(-4, -75, 34, 22, 4);
  block(-4, -78, 36, 23, 3, true);
  for (let i = 0; i < 34; i++) {
    const y = -62 + Math.floor(i / 2);
    r(i - 26, y, 1, 3, ink);
    r(i - 26, y, 1, 1, i % 4 ? '#e49545' : '#87472a');
    if (i % 4 === 1) r(i - 26, y + 1, 1, 1, '#ffdf93');
  }
}

export function basket(c: Canvas) {
  c.translate(34, 58);
  const { oval, line, r, cabbage } = joinery(c);
  oval(0, 0, 28, 12, '#25151e69');
  for (let j = 0; j < 17; j++) {
    const w = 17 + Math.floor(j / 3);
    oval(0, -j, w, 8, ink);
    for (let x = -w + 1; x < w; x++) {
      const y = Math.floor(8 * Math.sqrt(1 - (x / w) ** 2));
      r(
        x,
        y - j,
        1,
        2,
        j % 4 === 0 ? '#65341e' : (x + 2 * Math.floor(j / 4) + 32) % 5 < 2 ? '#d59046' : '#995428',
      );
    }
  }
  oval(0, -17, 22, 9, '#e2a858');
  oval(0, -17, 20, 7, '#482323');
  for (let i = 0; i < 5; i++) {
    const x = i * 3 - 3;
    line(x, -18, x + 7, -40 + i, '#485d32');
    line(x + 1, -18, x + 8, -42 + i, '#899142');
    line(x, -18, x + 3, -29, '#fff2b1');
    line(x + 1, -18, x + 4, -28, '#cacf77');
  }
  cabbage(-10, -16);
  cabbage(5, -13);
  for (const [x, y] of [
    [11, -20],
    [16, -18],
    [13, -14],
  ]) {
    oval(x, y, 3, 3, '#98452a');
    oval(x - 1, y - 1, 2, 2, '#ec923c');
    r(x - 1, y - 5, 1, 2, '#73914d');
  }
  line(-18, -12, -12, -10, gold);
  line(10, -10, 18, -13, gold);
}

// La cara de trabajo termina en y=2,19. Se dibuja en tramos para ordenar a Álvar por profundidad.
export function workbench(c: Canvas) {
  const { block, oval, line, r, pot, cheese, cabbage } = joinery(c);
  for (let i = -16; i < 80; i++) {
    r(i, Math.floor(i / 2) + 5, 1, 14, '#170f2059');
    r(i, Math.floor(i / 2) + 9, 1, 5, '#160d1744');
  }
  for (const i of [3, 75]) {
    block(i, -18 + i / 2, 5, 4, 19);
    block(i - 11, -12 + i / 2, 5, 5, 19);
    block(i - 11, 4 + i / 2, 5, 5, 3, true);
  }
  // Estante inferior y espigas de los soportes.
  block(3, -4, 76, 13, 3);
  for (const i of [1, 73]) {
    for (let j = 0; j < 3; j++)
      line(i - 10, i / 2 - 1 + j, i - 1, i / 2 - 13 + j, j === 0 ? '#c37840' : '#5f2e21');
  }
  block(-10, -7, 79, 3, 3);
  block(1, -16, 81, 15, 5);
  block(0, -20, 84, 17, 4, true);
  for (const x of [-11, 61]) {
    const y = -8 + Math.floor((x + 11) / 2);
    r(x, y, 4, 6, ink);
    r(x + 1, y + 1, 2, 2, gold);
  }
  for (let x = -12; x <= 62; x++) {
    const y = Math.floor(x / 2) + 3;
    r(x, y, 1, 2, '#31151d');
    r(x, y + 2, 1, 1, '#b26637');
    if ((x + 12) % 17 === 3) r(x, y, 1, 1, '#ffc774');
  }
  // Paño oscuro de lino doblado sobre el extremo de la mesa.
  for (let i = 0; i < 10; i++) {
    const y = -3 + Math.floor((i + 11) / 2);
    r(i + 11, y, 1, 10, '#341d21');
    r(i + 11, y, 1, 9, i % 3 ? '#ac7556' : '#dbac7a');
    r(i + 11, y + 7, 1, 1, '#69322c');
    for (let j = 0; j <= 9; j++) r(i + 11 + j, y - j / 2, 1, 2, i === 2 ? '#81402d' : '#deb07c');
  }
  // Cortes y brillo de uso en el canto del tablero.
  for (let i = 0; i < 76; i++) {
    const x = i - 13,
      y = Math.floor(x / 2) - 3;
    if (field(i, 8, 2) > 0.72) r(x, y, 1, 1, '#ffdea2');
    if (i % 13 === 2) line(x, y - 1, x + 2, y - 2, '#572a21');
  }
  // Los alimentos dejan una sombra corta sobre las tablas.
  for (const [x, y, w] of [
    [10, -5, 9],
    [22, -1, 9],
    [57, 16, 10],
    [69, 20, 10],
  ])
    oval(x + 1, y, w, 4, '#29152291');
  pot(-5, -11, true);
  cheese(8, -7);
  // Cuña cortada con una cara de pasta pálida y corteza en sombra.
  for (let i = 0; i < 8; i++) {
    const y = -5 + Math.floor(i * 0.5);
    r(7 + i, y, 1, 4, '#6e321f');
    r(7 + i, y, 1, 3, '#e28e30');
    r(7 + i, y - Math.floor((7 - i) * 0.5), 1, 1 + Math.floor((7 - i) * 0.5), '#ffe9a7');
  }
  // Escudilla con garbanzos junto a la tabla de cortar.
  oval(21, -2, 7, 3, ink);
  oval(21, -4, 7, 4, '#a54423');
  oval(21, -6, 8, 3, gold);
  oval(21, -6, 6, 2, '#673022');
  for (const [x, y] of [
    [17, -7],
    [20, -8],
    [23, -7],
    [26, -6],
    [19, -5],
    [22, -5],
  ]) {
    oval(x, y, 1, 1, '#c68435');
    r(x - 1, y - 1, 2, 1, '#ffe196');
  }
  for (let i = 0; i < 9; i++) r(23 + i, Math.floor(i / 2) - 5 + ((i * 7) % 5), 1, 1, '#f9d895');
  block(34, -5, 21, 11, 2, true);
  line(32, 3, 46, 6, ink);
  line(32, 2, 41, 4, '#ffe4ab');
  for (let i = 0; i < 3; i++) {
    oval(38 + i * 4, -1 + i * 2, 2, 2, '#a04c2b');
    r(37 + i * 4, -2 + i * 2, 2, 2, '#fff0bb');
  }
  cabbage(55, 16);
  for (let i = 0; i < 3; i++) {
    const x = 52 + i * 3,
      y = 12 + i;
    line(x - 2, y - 5, x, y, '#bdda75');
    line(x - 1, y - 2, x + 2, y - 4, '#84a545');
  }
  for (let i = 0; i < 4; i++) {
    const x = 64 + i * 3,
      y = 18 + i;
    oval(x, y, 3, 3, '#9b5234');
    oval(x, y - 1, 2, 2, '#ffe6a4');
    line(x, y - 3, x + 4, y - 10, '#456334');
    line(x, y - 3, x + 6, y - 8, '#94a749');
  }
}

export function hams(c: Canvas) {
  const { r, line } = brush(c);
  for (let i = 84; i < 125; i++) {
    const y = i / 2 - 67;
    r(i, y, 1, 5, ink);
    r(i, y, 1, 1, gold);
    r(i, y + 1, 1, 2, '#99532b');
  }
  for (const [x, len, tilt] of [
    [89, 1, -1],
    [104, 0.85, 1],
    [121, 1.08, -1],
  ]) {
    const y = Math.floor(x / 2) - 65;
    line(x, y, x - 3, y + 10, '#dca366');
    line(x, y, x + 2, y + 10, '#ffcb78');
    r(x - 2, y + 6, 4, 6, ink);
    r(x - 1, y + 7, 1, 3, '#996455');
    for (let j = 0; j < 32; j++) {
      const a = x + Math.round(tilt * Math.sin(j / 9) * 3),
        b = y + 10 + Math.floor(j * len);
      const w = Math.round(j < 10 ? 2 + j * 0.2 : 8 * Math.sqrt(Math.max(0, 1 - ((j - 20) / 12) ** 2)));
      r(a - w, b, 2 * w + 1, 2, ink);
      for (let k = 1 - w; k < w; k++) {
        const tone = k / w + Math.sin(j * 0.5) * 0.12;
        r(
          a + k,
          b,
          1,
          1,
          tone < -0.64
            ? '#ffd18a'
            : tone < -0.34
              ? '#d38344'
              : tone < 0.3
                ? j % 7 === 0
                  ? '#aa4425'
                  : '#913424'
                : tone < 0.65
                  ? '#692123'
                  : '#411825',
        );
      }
    }
    for (let j = 0; j < 2; j++) line(x - 2, y + 11 + j * 2, x + 4, y + 12 + j * 2, gold);
    for (let j = 9; j < 29; j++) {
      const u = x + Math.round(tilt * Math.sin(j / 9) * 3),
        v = y + 10 + Math.floor(j * len);
      const curve = Math.round(2 * Math.sin(j * 0.26));
      r(u - 2 + curve, v, 1, 1, j % 4 ? '#d88549' : '#efa75a');
      if (j > 15) r(u + 3 + curve, v, 1, 1, '#671c24');
    }
    line(x - 3, y + 12, x + 1, y + 17, '#e4a957');
    line(x + 3, y + 13, x - 2, y + 18, '#ffce7e');
  }
}

// Frente adelantado. La vuelta de la jamba y el intradós se ven desde la derecha.
export function surround(c: Canvas) {
  const { r, line, oval } = brush(c);
  const sandstone = ['#805141', '#9f6849', '#b27a55', '#c68e60', '#deaa76', '#eaba87'];
  const noise = (x: number, y: number) => Math.sin(x * 5.31 + y * 73.9) + Math.cos(x * 1.41 - y * 0.89);
  // Contacto de los zócalos con el suelo y sombra arrojada hacia la galería.
  for (const a of [-46, 31])
    for (let x = a - 23; x <= a + 15; x++) {
      const lo = Math.max(0, a - x),
        hi = Math.min(23, a + 15 - x);
      if (hi > lo) r(x, Math.floor(x / 2) + 4 + lo, 1, hi - lo + 2, '#170f1c84');
    }
  // Losa del hogar: cara superior, canto partido y contacto con el suelo.
  for (let x = -57; x <= 45; x++) {
    const y = Math.floor(x / 2),
      b = Math.min(16, 45 - x),
      a = Math.max(2, -42 - x);
    if (b < a) continue;
    r(x, y + a, 1, b - a + 9, '#1b101c62');
    r(x, y + a, 1, b - a + 5, ink);
    for (let j = a; j <= b; j++) {
      const seam = (x + j + 56) % 18;
      r(
        x,
        y + j,
        1,
        1,
        seam === 0
          ? '#532b29'
          : seam === 1
            ? '#e09555'
            : j === b
              ? '#ffbf6b'
              : Math.abs(x + 8) < 28 && j < 10
                ? '#642b20'
                : noise(x, j) > 0.7
                  ? '#bf7140'
                  : '#955033',
      );
    }
    r(x, y + b + 1, 1, 3, x > 29 ? '#492333' : (x + 57) % 18 === 0 ? '#391b20' : '#743b2a');
  }
  embers(c);
  // Los tizones se solapan sobre el borde de la lumbre.
  for (const x of [-30, -19, -6, 9, 16]) {
    const y = Math.floor(x / 2) + 7;
    line(x - 4, y + 1, x + 5, y - 3, ink);
    line(x - 4, y, x + 5, y - 4, '#a33919');
    oval(x - 4, y, 2, 1, '#441820');
    r(x - 5, y, 2, 1, '#ea5622');
    r(x + 1, y - 3, 2, 1, '#ffb838');
  }
  c.save();
  c.translate(archAxis, 0);
  kettle(c);
  c.restore();
  // Cada píxel se resuelve desde la sala hacia el muro. Los sillares, las
  // impostas y los zócalos comparten un mismo apoyo, sin tapas superpuestas.
  // u recorre el muro, v avanza hacia la sala y z mide la altura sobre la losa.
  // Proyección 2:1: x = u - v, y = floor(x/2) + v - z.
  function stoneAt(u: number, v: number, z: number) {
    const a = Math.abs(u),
      side = u > 0;
    const front = (depth: number) => v === depth;
    const patina = noise(u + v, z) * 0.52 + 2.35 * (field(u + v, z, 3) - 0.45);
    const chipped = patina > 1.45;
    // Las dos vigas tienen un retorno de madera a testa en el extremo derecho.
    if (z >= 56) {
      const cornice = z >= 64,
        depth = cornice ? 15 : 13,
        width = cornice ? 47 : 46;
      if (a > width || v > depth || z > 68) return;
      if (z === 68) return patina > 1 ? '#dc9654' : v % 6 === 0 ? '#683024' : '#965330';
      if (!front(depth)) return z === 64 ? '#9e5632' : z === 56 ? '#261321' : '#4a2421';
      if (z === 56 || z === 63) return '#2b171b';
      if (z === 67 || z === 62) return chipped ? '#a5572b' : '#f3aa5b';
      const vein = Math.sin(z * 1.65 + Math.sin(u * 0.13) * 0.66) * 0.52 + field(u * 0.26, z, 1.3) - 0.47;
      return vein > 0.44 ? '#934823' : vein < -0.4 ? '#562825' : '#743223';
    }
    const foot = z <= 4,
      capital = z >= 28 && z <= 34;
    if (foot || capital) {
      const course = foot ? z + 4 : z - 28;
      const inset = course === 0 || course === 5 ? 1 : 0;
      const depth = (foot ? 17 : 14) - inset;
      if (a < 31 + inset || a > 46 - inset || v > depth) return;
      if (z === 4 || z === 34) {
        const umbra = a >= 33 && a <= 44 && v < 12;
        if (umbra) return patina > 0.4 ? '#a5623c' : '#82402b';
        if (a === 46 || v === depth) return '#f9c57c';
        return chipped ? '#c2794b' : patina < -0.4 ? '#c38453' : '#d99d63';
      }
      if (z === -4 || course === 5 || course === 0) return '#321a20';
      if (!front(depth))
        return side ? (course === 3 ? '#85503d' : '#563033') : course === 3 ? '#ffc068' : '#a44927';
      if (course === 4 || course === 2) return chipped ? '#ab5837' : course === 4 ? '#874827' : '#e9a160';
      return course === 1 ? '#663325' : patina > 0.7 ? '#b96d39' : '#914827';
    }
    if (v > 10 || a > 43) return;
    if (z < 35) {
      if (a < 34) return;
      const course = (z - 4) % 8;
      if (!front(10)) {
        if (side)
          return course === 0 ? '#281923' : course === 1 ? '#7b5043' : chipped ? '#70473c' : '#583333';
        return course === 0 ? '#682116' : v < 4 ? '#85351f' : v < 8 ? '#ba5126' : '#f48539';
      }
      if (course === 0 || a === 43) return '#4a2725';
      if (course === 1 || a === 34) return chipped ? '#bb6a38' : '#f6ae57';
      if (z > 25 || z === 5) return '#673727';
      return sandstone[1 + (Math.floor(z / 8) % 2) + Number(patina > 0.75) + Number(a < 37)];
    }
    // El hueco corta todo el espesor de la bóveda y deja visible el intradós.
    const rise = 35 + Math.round(11 * (1 - (a / 34) ** 2));
    if (a < 34 && z < rise) return;
    const ring = z - rise;
    const joint = Math.floor(48 + (u * 42) / (42 + Math.max(0, ring))) % 10;
    if (!front(10)) {
      if (a === 43) return z % 8 === 0 ? '#35202a' : '#553132';
      return joint === 0 ? '#31151b' : v < 4 ? '#301520' : v < 8 ? '#602719' : '#9e4320';
    }
    if (a <= 4) return a === 4 ? '#643022' : a === 3 ? '#fbd08a' : '#d99c57';
    if (ring < 9) {
      if (joint === 0 || ring === 8) return '#4e2625';
      if (joint === 1 || ring === 0) return '#ffca76';
      return sandstone[2 + Number(patina > 0.7) + Number(Math.floor((u + 45) / 10) % 2)];
    }
    if (z >= 53) return '#43232a';
    return z % 8 === 0 || (u + 48 + Math.floor(z / 8) * 9) % 15 === 0
      ? '#462224'
      : chipped
        ? '#905337'
        : '#73412d';
  }
  for (let x = -63; x <= 47; x++) {
    const y = Math.floor(x / 2);
    for (let k = -68; k <= 21; k++) {
      for (let v = Math.min(17, k + 68); v >= Math.max(0, k - 4); v--) {
        const color = stoneAt(x + v, v, v - k);
        if (color) {
          r(x, y + k, 1, 1, color);
          break;
        }
      }
    }
  }
  oval(archAxis, -39, 3, 2, ink);
  r(archAxis - 2, -40, 3, 1, gold);
  r(archAxis - 1, -39, 2, 4, iron);
  r(archAxis - 1, -38, 1, 3, '#ecab70');
  // Resplandor de la boca, limitado a su propio relieve.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  for (let x = -56; x <= 40; x++) {
    const y = Math.floor(x / 2);
    for (let j = -50; j < 18; j++) {
      const distance = Math.hypot((x + 10) * 0.77, j * 1.08);
      const energy = Math.max(0, 1 - distance / 48);
      const hot = Math.abs(x + 10) > 15 || j > 0;
      if (energy > 0) r(x, y + j, 1, 1, 'rgba(255,105,14,' + energy * (hot ? 0.3 : 0.085) + ')');
    }
  }
  c.restore();
  // La banda de cal se abre hacia la embocadura sobre la viga.
  for (let x = -58; x <= 43; x++) {
    const bottom = Math.floor(x / 2) - 57 - Math.max(0, x - 31);
    const top = Math.floor(x / 2) - 82 + Math.max(0, Math.abs(x + 3) - 22) * 0.69;
    for (let j = Math.floor(top); j < bottom; j++) {
      const u = j - x / 2;
      const n =
        2.7 * (field(x, u, 8) * 0.52 + field(x, u, 2) * 0.24 + field(x, u, 14) * 0.24 - 0.5) +
        noise(x, j) * 0.09;
      const side = x > 16 + Math.floor((j - top) * 0.72);
      const shade = j >= bottom - 2 || x < -53 || n < -0.85;
      r(
        x,
        j,
        1,
        1,
        j === Math.floor(top)
          ? ink
          : side
            ? n > 0.3
              ? '#885744'
              : '#684036'
            : shade
              ? '#a36b41'
              : n > 0.85
                ? '#ffe2a1'
                : n < -0.65
                  ? '#b57c51'
                  : n < 0
                    ? '#bc875b'
                    : '#d5a878',
      );
    }
    if (top < bottom) r(x, bottom, 1, 1, '#774127');
  }
  // Cal saltada en la unión de la campana con el madero.
  for (let x = -49; x < 28; x++) {
    const y = Math.floor(x / 2) - 58;
    const stain = field(x, 12, 4) * field(x, 18, 8);
    for (let j = 0; j < stain * 13; j++)
      if (field(x, j, 1) > 0.25) r(x, y - j, 1, 1, j < stain * 8 ? '#67332199' : '#8c4a3180');
  }
  // Arista encalada de la campana y hollín sobre el dintel.
  for (let i = 0; i < 22; i++) {
    const x = 16 + Math.floor(i * 0.69);
    r(x, Math.floor(x / 2) - 81 + i, 1, 2, '#f1cb8d');
  }
  // Fisuras de la cal en el arranque de la embocadura.
  for (const [a, b] of [
    [-36, -87],
    [11, -76],
    [-12, -82],
  ]) {
    for (let j = 0; j < 8; j++) {
      const x = a + Math.floor(1.7 * Math.sin(j * 0.73));
      r(x, b + j, 1, 1, '#6c372d89');
      r(x + 1, b + j, 1, 1, '#ffdf995f');
    }
  }
  for (const x of [-52, -41, 18, 29]) {
    const y = Math.floor(x / 2) - 54;
    r(x, y, 5, 10, ink);
    r(x + 1, y, 2, 9, iron);
    r(x + 1, y + 2, 2, 1, '#f3bf80');
    r(x + 1, y + 6, 2, 1, '#ba8359');
  }
}

function embers(c: Canvas) {
  const { r, line } = brush(c);
  for (let i = -29; i <= 30; i++) {
    const x = i + archAxis,
      y = Math.floor(x / 2) + 7;
    const flame =
      6 +
      Math.floor(
        4 * Math.sin(i * 0.65) ** 2 + 7 * Math.cos(i * 0.24 + 0.5) ** 4 + 5 * Math.sin(i * 1.22) ** 8,
      );
    for (let j = 0; j < flame; j++) {
      const t = j / flame;
      r(
        x + Math.sin(j * 0.33 + i * 0.04) * j * 0.13,
        y - j,
        1,
        1,
        t < 0.18 ? '#fff5b0' : t < 0.42 ? '#ffd044' : t < 0.72 ? '#ff7719' : '#c53c15',
      );
    }
    if (i % 7 === 0) r(x + 1, y - flame - 3, 1, 2, '#ffb83b');
    if (i % 4 === 0) line(x - 1, y + 1, x + 1, y, '#962416');
  }
}

// Eje local de la clave, el gancho, el asa y las dos elipses de la boca.
function kettle(c: Canvas) {
  const { r, line, oval } = brush(c);
  for (let y = -43; y <= -30; y += 4) {
    oval(0, y, 2, 3, ink);
    oval(0, y, 1, 2, '#886659');
    r(0, y - 1, 1, 3, '#20121c');
    r(1, y, 1, 2, '#d98545');
    r(-1, y - 2, 1, 2, '#efb86d');
  }
  for (let x = -12; x <= 12; x++) {
    const y = -29 + Math.floor(11 * (1 - Math.sqrt(1 - (x / 12) ** 2)));
    r(x, y, 1, Math.abs(x) > 10 ? 5 : 3, ink);
    r(x, y, 1, 1, x < 2 ? '#f4bb7d' : '#857074');
  }
  // Panza abombada con luz del rescoldo por debajo y reflejo frío a la izquierda.
  for (let j = 0; j <= 16; j++) {
    const w = Math.round(Math.sqrt(1 - ((j - 6) / 11) ** 2) * 13);
    for (let x = -w; x <= w; x++) {
      const p = x / w,
        edge = Math.abs(x) === w;
      const hot = j + Math.floor(5 * p * p);
      const glow = hot > 16 ? '#ffaf3d' : hot > 14 ? '#bf4822' : hot > 12 ? '#74282a' : '';
      const steel =
        p < -0.84
          ? '#893e31'
          : p < -0.55
            ? '#8a6e66'
            : p < -0.25
              ? '#51414b'
              : p > 0.86
                ? '#943522'
                : p > 0.15
                  ? '#211827'
                  : '#352634';
      r(x, j - 17, 1, 1, edge ? ink : glow || steel);
    }
  }
  for (let x = -12; x <= 12; x++) {
    const y = -8 - Math.floor((x * x) / 39);
    r(x, y, 1, 2, '#160e18');
    r(x, y, 1, 1, x < -4 ? '#a8826b' : '#623b32');
    if (x % 5 === 0) r(x, y, 1, 1, '#fac17a');
  }
  oval(0, -17, 14, 5, ink);
  oval(0, -18, 13, 4, '#b77950');
  oval(0, -18, 12, 3, '#2d151c');
  oval(0, -17, 10, 2, '#96401c');
  for (const x of [-7, -2, 4, 6]) r(x, -18 + (x % 3), 2, 1, '#eda03f');
  for (const x of [-12, 12]) {
    oval(x, -15, 2, 2, ink);
    r(x - 1, -16, 2, 2, '#916656');
    r(x - 1, -16, 1, 1, gold);
  }
  line(-10, -19, -6, -21, '#ffe4a0');
  for (let j = 0; j < 12; j++)
    for (const x of [-5, 4])
      r(x + Math.sin(j * 0.59) * 1.6, -21 - j, 2, 1, j < 7 ? '#fff4cd61' : '#fff4cd28');
}

export function pier(c: Canvas) {
  c.translate(36, 100);
  const { r, oval, line } = brush(c);
  const stone = [
    '#372632',
    '#523941',
    '#684948',
    '#806059',
    '#997566',
    '#b18e79',
    '#cfa887',
    '#ebca9d',
    '#ffdea0',
  ];
  function face(x: number, j: number) {
    const variation =
      Math.sin(x * 0.56 + j * 0.17) + Math.cos(j * 0.46 - x * 0.71) + Math.sin(x * 11 + j * 17);
    return variation > 1.92 ? 1 : variation < -2 ? -1 : 0;
  }
  function ring(y: number, w: number, h: number, bevel: boolean) {
    for (let x = -w; x <= w; x++) {
      const k = Math.abs(x),
        d = Math.round(bevel ? w * 0.5 - k * 0.5 : Math.sqrt(w * w - x * x) * 0.48);
      const value = x < 0 ? 5 : 3;
      r(x, y - d, 1, 2 * d + h + 1, stone[0]);
      for (let j = -d + 1; j < d; j++) r(x, y + j, 1, 1, stone[5 + face(x, j)]);
      r(x, y + d, 1, 1, stone[x < 0 ? 7 : 5]);
      for (let j = 1; j < h; j++) r(x, y + d + j, 1, 1, stone[value + face(x, j)]);
    }
  }
  oval(-3, 1, 25, 12, '#2013215e');
  oval(-1, 1, 20, 9, '#2313209b');
  ring(-6, 21, 6, true);
  ring(-9, 17, 4, false);
  ring(-12, 15, 3, false);
  // Cinco tambores, caras de luz y de sombra y juntas curvas.
  for (let x = -11; x <= 11; x++) {
    const shift = Math.round(Math.sqrt(121 - x * x) * 0.44);
    for (let j = 0; j < 50; j++) {
      const y = -62 + j + shift;
      const fluting = x === -10 || x === -5 || x === 3 || x === 9;
      const shade =
        x === -11 || x === 11 ? 0 : x < -9 ? 3 : x < -5 ? 6 : x < 0 ? 5 : x < 5 ? 4 : x < 9 ? 2 : 3;
      const t = (j + 1) % 10;
      const wear = face(x, y) + (j < 5 ? -1 : 0);
      const tone = t === 0 ? 1 : t === 1 ? shade + 1 : shade + wear - (fluting ? 1 : 0);
      r(x, y, 1, 1, stone[Math.max(0, Math.min(8, tone))]);
    }
  }
  // Reflejo de las brasas en las caras orientadas hacia el hogar.
  c.save();
  c.globalCompositeOperation = 'source-atop';
  for (let j = -62; j < 8; j++) {
    for (let i = 2; i < 21; i++) {
      const amount = Math.max(0, 1 - Math.abs(j + 17) / 49) * Math.min(1, (i - 2) / 11);
      r(i, j, 1, 1, 'rgba(255,135,44,' + amount * 0.45 + ')');
    }
  }
  c.restore();
  c.translate(0, 10);
  ring(-73, 13, 3, false);
  ring(-76, 14, 3, false);
  // Hojas talladas bajo el ábaco y escocia de la basa.
  for (let x = -17; x <= 17; x++) {
    const y = -85 + Math.floor((17 - Math.abs(x)) * 0.5);
    r(x, y, 1, 8, x < 0 ? stone[2] : stone[1]);
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 5,
      y = -72 - Math.abs(i) * 2;
    const side = i > 0 ? 1 : 0;
    for (let j = 0; j < 9; j++) {
      const u = x - Math.sign(x) * Math.floor((8 - j) * 0.4);
      r(u - 2, y - j, 4, 1, stone[3 - side]);
      r(u - 1, y - j, 1, 1, stone[6 - side]);
      if (j === 6 || j === 7) r(u, y - j, 2, 1, stone[7 - side]);
    }
  }
  ring(-86, 17, 3, true);
  ring(-89, 19, 3, true);
  // Nervios y pequeños lóbulos, bajo el vuelo de la losa.
  for (const sign of [-1, 1])
    for (const offset of [2, 7, 12]) {
      const x = sign * offset,
        y = -73 - Math.floor(offset / 2);
      const v = sign < 0 ? 7 : 5;
      line(x, y, x + 2 * sign, y - 5, stone[1]);
      line(x - sign, y - 1, x + sign, y - 5, stone[v]);
      r(x + sign, y - 6, 2, 2, stone[v - 1]);
      r(x + sign, y - 6, 1, 1, stone[v + 1]);
    }
  for (const s of [-1, 1]) {
    line(0, -83, s * 13, -89, stone[3]);
    line(0, -84, s * 11, -89, stone[6]);
  }
}
