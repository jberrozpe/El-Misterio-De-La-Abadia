import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const rows = JSON.parse(readFileSync('data/abbey_c3.json', 'utf8')).floors[0].floorRows;
const sheets = await page.evaluate((rows) => {
  const canvas = document.createElement('canvas'),
    c = canvas.getContext('2d');
  const { sin, cos, abs, min, max, floor, round, hypot } = Math;
  let seed = 1310;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[floor(r() * a.length)];
  const dot = (x, y, color, w = 1, h = 1) => {
    c.fillStyle = color;
    c.fillRect(floor(x), floor(y), w, h);
  };
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      let a = floor(w * Math.sqrt(1 - (i * i) / h / h));
      dot(x - a, y + i, color, 2 * a + 1);
    }
  }
  const clamp = (x) => max(0, min(1, x));
  canvas.width = 1344;
  canvas.height = 736;
  c.translate(1568, -704);
  const rgb = (a, b, d, t) => 'rgb(' + round(a + t) + ',' + round(b + t) + ',' + round(d + t) + ')';
  const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
  const bend = (u) => 36.5 + 3 * smooth((u - 15.5) / 8);
  const point = (u, v) => [32 * (u - v), 16 * (u + v)];
  const line = (x, y, X, Y, col, w = 1) => {
    const l = max(1, abs(X - x), abs(Y - y));
    for (let i = 0; i <= l; i++) dot(x + ((X - x) * i) / l, y + ((Y - y) * i) / l, col, w, w);
  };
  // Tierra en la misma proyección que el camposanto. El desgaste se abre ante la puerta.
  for (let y = 704; y < 1440; y++)
    for (let x = -1568; x < -224; x++) {
      const u = x / 64 + y / 32,
        v = y / 32 - x / 64,
        b = v - 46;
      const m = sin(x / 19 + y / 13) + cos(y / 8 - x / 29) + 0.5 * sin(y / 3 + x / 5);
      const n = m + 0.45 * sin(x / 3 + y / 4) + 0.35 * cos(y / 2 - x / 7) + r() * 0.65;
      const a =
        b >= 0
          ? smooth((u - 10) / 4) * smooth((37 - u) / 3)
          : smooth((v - 34.9 + n * 0.26) / 1.4) * smooth((u - 12.8) * 1.8) * smooth((24.25 - u) * 4);
      if (!a) continue;
      c.globalAlpha = a;
      const d = abs(v - bend(u) + 0.085 * m) / (1 + 0.34 * sin((u - 15) * 0.4) ** 2);
      const dirt = smooth(2.15 - d * 1.58 + n * 0.2 + 0.54 * smooth((u - 22) / 2));
      const t = m * 3 + n * 2 + r() * 10 - 4 + (r() < 0.045 ? r() * 36 - 18 : 0);
      if (b < 0) {
        const shade =
          -28 *
          max(
            clamp(1.7 - abs(u - 12.5)) * smooth(abs(v - 36.5) - 0.65),
            clamp(u - 23.1) * smooth(abs(v - 39.5) - 0.6),
          );
        const rut = 6 * sin(d * 10 + m * 0.45) * dirt + 6 * cos(x / 39 + y / 14);
        dot(x, y, rgb(98 + 49 * dirt, 92 + 24 * dirt, 60 + 27 * dirt, t + shade + rut));
        if (r() < 0.017 * (1 - dirt)) {
          dot(x, y, '#2c221b66', 5);
          for (let i = 0; i < 4; i++)
            dot(x + r() * 5, y - 1 - r() * 2, pick(['#766933', '#c2a756', '#878044', '#514627']), 1, 2);
        } else if (r() < 0.011) {
          dot(x, y, '#55302566', 3);
          dot(x, y - 1, '#e5c59577', 2);
        }
      } else {
        // Lejanía en franjas de rastrojos, barbecho y lindes, con bruma violácea.
        const k = y + x * 0.12 + sin(x / 72) * 14 + sin(x / 21) * 3;
        const field = floor((k + floor((x + y * 0.6) / 144) * 12) / 23);
        const far = smooth((b - 2.1 + 0.23 * n) / 2.8);
        const f = sin(field * 17 + floor((x + y * 0.6) / 144) * 7);
        const rock = sin(x / 6 + y / 17) + sin(x / 20 - y / 8);
        const l = t + rock * 6 - 18 * smooth(b * 2) + 7 * cos(b * 5);
        dot(x, y, rgb(97, 85, 56, l));
        if (far) {
          c.globalAlpha = a * far;
          dot(
            x,
            y,
            rgb(
              115 + f * 16,
              104 + f * 9,
              85 - f * 4,
              t * 0.44 + sin(x / 54) * 4 + 4 * cos(k * 1.6 + x * 0.43),
            ),
          );
        }
      }
    }
  c.globalAlpha = 1;
  for (let i = 0; i < 1900; i++) {
    const x = -1450 + r() * 1100,
      y = round(805 + floor(r() * 9) * 61 - x * 0.12 + sin(x / 68) * 18 + r() ** 3 * 29);
    if (y / 32 - x / 64 < 50 || x / 64 + y / 32 < 14 || x / 64 + y / 32 > 34) continue;
    const h = 2 + floor(r() * 6);
    const mist = clamp((y / 32 - x / 64 - 49) / 2);
    c.globalAlpha = mist * 0.78;
    oval(x + 3, y, h + 4, 2, '#443a3c88');
    dot(x, y - h, '#453938', 1, h);
    oval(x, y - h - 2, h, ceilHalf(h), '#403933');
    for (let j = 0; j < 24; j++) {
      const dx = round(sin(x * j + 17) * h),
        dy = round(cos(y * j + 9) * h * 0.65);
      dot(x + dx, y - h + dy - 3, dy > 0 ? '#51493d' : dx > 0 ? '#666039' : '#84794c', 3, 2);
    }
    c.globalAlpha = 1;
  }
  // Manchas de paja y hojas a sotavento, pequeñas lascas con cara iluminada.
  function stone(x, y, w) {
    const h = max(2, floor(w * 0.56));
    oval(x + 2, y, w + 2, ceilHalf(h), '#291e20aa');
    for (let i = 0; i < h; i++) {
      const left = x - w + floor(i * 0.64),
        right = x + w - floor(i * 0.25);
      dot(left, y - i, '#554542', right - left);
      dot(left, y - i, '#816852', w - i * 0.5);
      dot(left + 1, y - i, '#ad906a', 2);
    }
    oval(x + 1, y - h, w - floor(h * 0.55), ceilHalf(h), '#b29874');
    dot(x - w * 0.5, y - h - 1, '#d7bb88', w);
  }
  function ceilHalf(h) {
    return Math.ceil(h / 2);
  }
  function tuft(x, y, h, rust) {
    oval(x, y, h, ceilHalf(h / 3), '#2d2225aa');
    for (let i = 0; i < h * 4; i++) {
      const dx = (r() - 0.5) * h * 2,
        dy = r() * h;
      const p = rust
        ? ['#563323', '#834228', '#ad6229', '#d39640']
        : ['#403723', '#645627', '#96803c', '#c7aa56'];
      line(x + dx * 0.6, y, x + dx, y - dy, p[floor(r() * 2)]);
      dot(x + dx, y - dy, p[2 + floor(r() * 2)], 2);
    }
  }
  for (let i = 0; i < 74; i++) {
    const u = 13.25 + r() * 10.45,
      v = 36 + r() * 9.8;
    if (abs(v - bend(u)) < 1.6) continue;
    const [x, y] = point(u, v);
    for (let j = 0; j < 14; j++) {
      const X = x + r() * 26 - 13,
        Y = y + r() * 12 - 6;
      dot(X, Y, '#49312277', 3, 2);
      dot(X, Y - 1, pick(['#ac692d', '#ce8e38', '#9b7a39', '#dbad59']), 2);
    }
    if (i % 3 === 0) tuft(x, y, 3 + floor(r() * 4), false);
  }
  // Pisadas discontinuas de suela y talón.
  for (let i = 0; i < 34; i++) {
    const u = 14.9 + i * 0.26,
      v = bend(u) + sin(i * 0.28) * 0.24 + (i % 2 ? 0.13 : -0.13);
    const [x, y] = point(u, v);
    if (r() < 0.34) continue;
    c.globalAlpha = 0.16 + r() * 0.27;
    oval(x, y, 2, 1, '#512f1b');
    dot(x - 2, y - 2, '#432318', 3, 2);
    dot(x - 1, y + 2, '#ebc48e', 3);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 880; i++) {
    const u = 12.8 + r() * 20,
      v = 46.15 + r() * (3.92 + 0.48 * sin(u * 2));
    const [x, y] = point(u, v);
    if (i % 9 === 0) stone(x, y, 3 + floor(r() * 10));
    else tuft(x, y, 3 + floor(r() * 10), r() < 0.2);
  }
  for (let i = 0; i < 170; i++) {
    const [x, y] = point(13 + i * 0.112, 46.13 + r() * 0.28);
    if (i % 7 === 0) stone(x, y, 4 + floor(r() * 6));
    else tuft(x, y, 4 + floor(r() * 5), r() < 0.15);
  }
  for (const [u, v] of [
    [16, 49.9],
    [20.7, 48.9],
    [24.1, 50.2],
    [30, 49],
  ]) {
    const [x, y] = point(u, v);
    for (let i = 0; i < 96; i++) {
      const dx = r() * 86 - 43,
        dy = r() * 20 - 10;
      if (i % 5 === 0) tuft(x + dx, y + dy, 4 + floor(r() * 6), r() < 0.3);
      else dot(x + dx, y + dy, pick(['#e3a042', '#a45321', '#ad8738']), 2);
    }
  }
  const ground = canvas.toDataURL();
  // Dos robles y una encina. Ramas trazadas desde la horquilla, copas por planos.
  canvas.width = 432;
  canvas.height = 128;
  const palettes = [
    ['#392422', '#562b20', '#80381e', '#a34b21', '#c36a24', '#e59632', '#ffd05a'],
    ['#252422', '#343323', '#444421', '#595a2b', '#767136', '#979045', '#bfa55a'],
    ['#372222', '#552621', '#74291d', '#903922', '#b24923', '#da712a', '#f6a442'],
  ];
  for (let id = 0; id < 3; id++) {
    const x = 72 + 144 * id,
      y = 119,
      p = palettes[id];
    oval(x + 8, y, 42, 8, '#25182455');
    oval(x, y, 17, 5, '#241822aa');
    function branch(ax, ay, bx, by, w) {
      for (let j = 0; j < 4; j++)
        line(
          x + ax - w / 2 + j * 0.25,
          y + ay,
          x + bx - w / 2 + j * 0.25,
          y + by,
          ['#26191d', '#493029', '#68442d', '#996039'][j],
          max(1, floor(w * [1, 0.74, 0.43, 0.16][j])),
        );
    }
    for (let j = -2; j <= 2; j++) branch(0, -9, j * 6, -3 + abs(j), 4);
    branch(0, -6, -4, -27, 10);
    branch(-4, -27, 3, -54, 8);
    const crowns =
      id === 1
        ? [
            [-37, -51],
            [37, -47],
            [-23, -65],
            [8, -70],
            [31, -60],
            [-6, -52],
            [16, -46],
          ]
        : [
            [-38, -61],
            [31, -66],
            [-21, -83],
            [18, -88],
            [0, -97],
            [5, -68],
            [-14, -57],
            [32, -49],
          ];
    for (const [a, b] of crowns) {
      const tip = b + (id === 2 ? a * 0.35 : 0);
      branch(-2, -30, a * 0.68, tip + 19, 5);
      branch(a * 0.68, tip + 19, a, tip, 3);
      branch(a * 0.68, tip + 19, a - 11, tip + 4, 2);
    }
    for (const [a, b] of crowns) {
      for (let j = 0; j < 64; j++) {
        const angle = r() * 6.28,
          dist = Math.sqrt(r()),
          dx = cos(angle) * dist * 22,
          dy = sin(angle) * dist * 14;
        const X = x + a + dx,
          Y = y + b + dy + (id === 2 ? a * 0.35 : 0);
        const light = clamp(0.42 - dy / 35 - dx / 87 + r() * 0.24);
        oval(round(X), round(Y), 6, 5, p[floor(light * 3)]);
        for (let k = 0; k < 52; k++) {
          const ox = r() * 14 - 7,
            oy = r() * 11 - 7;
          const tone = floor(clamp(light * 0.65 - oy / 18 + r() * 0.32) * 6);
          dot(X + ox, Y + oy, p[tone], 1 + floor(r() * 3), 1 + floor(r() * 2));
        }
      }
    }
  }
  const trees = canvas.toDataURL();
  // Red de servicio. La máscara del mapa deja intactos interiores, cultivos y camposanto.
  canvas.width = 1792;
  canvas.height = 1248;
  c.translate(1312, 192);
  seed = 54131;
  const path = (u, v) => rows[floor(v)]?.[floor(u)] === 'd';
  const axis = (v) => 23 - 5.8 * smooth((v - 23.4) / 10) + 0.11 * sin(v * 1.6);
  function distance(u, v) {
    const lateral = abs(u - axis(v)) / (1 + 0.33 * smooth((v - 24) / 3));
    const north = abs(v - 12 + 0.1 * sin(u * 1.4));
    const west = abs(u - 1.6 + 0.06 * cos(v)) * 1.64;
    const cross = abs(v - 25.45 + 0.16 * cos(u * 0.6));
    const gate = abs(v - bend(u)) / (1 + 0.34 * sin((u - 15) * 0.4) ** 2);
    return min(
      max(north, u - 23),
      max(west, 12 - v, v - 25.5),
      max(cross, u - axis(v)),
      max(lateral, 12 - v, v - 36.5),
      max(gate, 34 - v),
      max(min(abs(u - 7.5), abs(u - 17.5)) * 1.3, 12 - v, v - 13),
      max(min(abs(v - 14.5), abs(v - 16.5), abs(v - 21.5)), 22 - u),
    );
  }
  for (let y = 128; y < 1056; y++)
    for (let x = -992; x < 480; x++) {
      const u = (x + 0.5) / 64 + (y + 0.5) / 32,
        v = (y + 0.5) / 32 - (x + 0.5) / 64;
      if (v > 38 || !path(u, v)) continue;
      const m = sin(x / 19 + y / 13) + cos(y / 8 - x / 29) + 0.5 * sin(y / 3 + x / 5);
      const n = m + 0.45 * sin(x / 3 + y / 4) + 0.35 * cos(y / 2 - x / 7) + r() * 0.65;
      const d = distance(u, v);
      const dirt = smooth(2.12 - 1.67 * d + n * 0.22);
      const narrow = v < 24;
      const shade =
        -29 *
        max(
          ...[
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].map(([du, dv]) => {
            const a = u + du * 0.34,
              b = v + dv * 0.34;
            if (rows[floor(b)]?.[floor(a)] !== 'S') return 0;
            return clamp(1 - (du ? abs(u - round(u)) : abs(v - round(v))) / 0.34);
          }),
        );
      const rut = 6 * sin(d * 10 + m * 0.45) * dirt + 6 * cos(x / 39 + y / 14);
      const t = m * 3 + n * 2 + r() * 10 - 4 + (r() < 0.045 ? r() * 36 - 18 : 0) + rut + shade;
      c.globalAlpha = smooth((38 - v) / 1.8);
      dot(x, y, rgb(98 + 49 * dirt, 92 + 24 * dirt, 60 + 27 * dirt, t));
      if (r() < 0.017 * (1 - dirt)) {
        dot(x, y, '#2c221b66', 5);
        for (let j = 0; j < 4; j++)
          dot(x + r() * 5, y - 1 - r() * 2, pick(['#766933', '#c2a756', '#878044', '#514627']), 1, 2);
      } else if (r() < 0.011) {
        dot(x, y, '#55302566', 3);
        dot(x, y - 1, '#e5c59577', 2);
      }
      if (narrow && abs(d - 0.41) < 0.055 && sin(v * 3 + u * 2) + r() > 0.2) dot(x, y, '#4a2d2125', 2);
    }
  c.globalAlpha = 1;
  // Hojas acumuladas contra los muros y matas bajas en las orillas.
  for (let i = 0; i < 1300; i++) {
    const u = 1 + r() * 23,
      v = 11 + r() * 25;
    if (!path(u, v) || distance(u, v) < 0.76) continue;
    const [x, y] = point(u, v);
    for (let j = 0; j < 13; j++) {
      const X = x + r() * 22 - 11,
        Y = y + r() * 12 - 6;
      if (!path(X / 64 + Y / 32, Y / 32 - X / 64)) continue;
      dot(X, Y, '#49312277', 3, 2);
      dot(X, Y - 1, pick(['#ac692d', '#ce8e38', '#9b7a39', '#dbad59']), 2);
    }
    if (i % 4 === 0) tuft(x, y, 3 + floor(r() * 4), false);
  }
  for (let i = 0; i < 240; i++) {
    const v = 11 + r() * 16;
    const [x, y] = point(0.83 + r() * 0.21, v);
    if (i % 11 === 0) stone(x, y, 3 + floor(r() * 5));
    else tuft(x, y, 4 + floor(r() * 7), r() < 0.17);
  }
  // Huellas de paso y pequeñas herraduras abiertas a la salida de las caballerizas.
  for (let i = 0; i < 145; i++) {
    const t = i * 0.26;
    const u = i < 48 ? axis(24 + t) : i < 97 ? 23 : 7.5 + (i - 97) * 0.26;
    const v = i < 48 ? 24 + t : i < 97 ? 12 + (i - 48) * 0.26 : 12;
    if (r() < 0.38) continue;
    const [x, y] = point(u + (i % 2 ? 0.12 : -0.12), v + 0.17 * cos(i * 0.9));
    const dx = i < 97 ? 1 : -1;
    c.globalAlpha = 0.18 + r() * 0.24;
    oval(x, y, 2, 1, '#512f1b');
    dot(x + dx * 2, y - 2, '#432318', 3, 2);
    dot(x - 1, y + 2, '#ebc48e', 3);
  }
  for (let i = 0; i < 9; i++) {
    const [x, y] = point(7.5 - i * 0.36, 12.1 + (i % 2 ? 0.24 : -0.12));
    c.globalAlpha = 0.4;
    for (let k = 0; k < 12; k++) dot(x + 4 * cos(k * 0.38), y + 3 * sin(k * 0.38), '#543722', 2);
  }
  // Cerrar la cuña entre las dos láminas de vegetación al mirar al oeste a 2×.
  for (let y = -192; y < 576; y++)
    for (let x = -1312; x < 0; x++) {
      const u = x / 64 + y / 32,
        v = y / 32 - x / 64;
      const wave = sin(x / 33 + y / 13) + cos(x / 14 - y / 22);
      const a = smooth((-u - 0.35 + wave * 0.21) / 2.3) * smooth((v - 7) / 3) * smooth((34 - v) / 3);
      if (!a) continue;
      c.globalAlpha = a;
      const far = smooth((-u - 3 + wave * 0.34) / 4);
      const tone = wave * 5 + r() * 9 + sin(y / 4 + x / 11) * 3 + sin(y / 19) * 9;
      dot(x, y, rgb(62 + far * 46, 60 + far * 39, 39 + far * 41, tone));
    }
  for (let i = 0; i < 3300; i++) {
    const u = -0.45 - r() * 10,
      v = 8 + r() * 25;
    const [x, y] = point(u, v);
    c.globalAlpha =
      smooth(-u / 2) * smooth((v - 8) / 3) * smooth((33 - v) / 3) * (0.9 - 0.65 * smooth((-u - 3) / 4));
    if (u < -5) {
      if (sin(y / 14 + x / 23) < 0.4) continue;
      oval(x, y, 7, 3, '#433829');
      oval(x - 2, y - 2, 5, 3, '#636134');
    } else tuft(x, y, 3 + floor(r() * 9), r() < 0.21);
  }
  return [ground, trees, canvas.toDataURL()];
}, rows);
await browser.close();
for (const [i, name] of ['meseta', 'arboles', 'caminos'].entries())
  writeFileSync('assets/' + name + '-c3.png', Buffer.from(sheets[i].split(',')[1], 'base64'));
