import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const sheets = await page.evaluate(() => {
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
  canvas.width = 1728;
  canvas.height = 1280;
  c.translate(1952, -64);
  // Superficie continua en coordenadas del mundo. El camino se divide ante la cuarta fila.
  for (let y = 64; y < 1344; y++)
    for (let x = -1952; x < -224; x++) {
      const u = x / 64 + y / 32,
        v = y / 32 - x / 64;
      const n = sin(x / 19 + y / 13) + cos(y / 8 - x / 29) + 0.5 * sin(y / 3 + x / 5);
      const edge = min(u - 1, 46 - v),
        end = edge < 0 ? min(v - 15, 26 - u) : min(v - 27, 13 - u);
      const bank = clamp(end * 2) * clamp((edge + 10) / 2);
      const approach = clamp(min(22 - u, 7 - abs(v - 36.5)) * 0.65 + n * 0.14 - 0.5);
      const alpha = max(bank, approach * clamp(u - 11));
      if (!alpha) continue;
      const d = abs(v - 36.5) - min(0.65, max(0, 12 - u) * 0.48);
      const passage = min(abs(u - 10.8), abs(abs(v - 36.5) - 1));
      const wear = clamp(1.1 - passage * 1.6 + n * .15) * clamp(min(u - 1, 12 - u, edge, v - 28));
      const dirt = max(.64 * wear, clamp(2.1 - abs(d) * 1.8 + n * 0.23 + r() * 0.45) * clamp((u - 8) / 3));
      const shade = edge < 0 ? -34 + 10 * n : -25 * max(clamp(29 - v),clamp(1 - abs(u - 12.5)) * clamp(abs(v - 36.5) - 0.4));
      const t = round(shade + n * 3 + r() * 8 + (r() < 0.04 ? r() * 39 - 21 : 0));
      c.globalAlpha = alpha;
      dot(
        x,
        y,
        'rgb(' +
          round(98 + 45 * dirt + t) +
          ',' +
          round(92 + 22 * dirt + t) +
          ',' +
          round(60 + 28 * dirt + t) +
          ')',
      );
      if (r() < 0.034 * (1 - dirt)) {
        dot(x, y, '#342c2566', 4);
        for (let j = 0; j < 3; j++)
          dot(
            x + r() * 4,
            y - r() * 2,
            pick(['#868046', '#a99a60', '#746939', '#454327']),
            1,
            1 + floor(r() * 3),
          );
      } else if (r() < 0.009) {
        dot(x, y, '#46302277', 3);
        dot(x, y - 1, '#d7bc9177', 2);
      }
    }
  c.globalAlpha = 1;
  // Matas de tomillo y hojas retenidas al pie del lindero.
  for (let i = 0; i < 5600; i++) {
    const u = -7 + r() * 33,
      v = 15 + r() * 39;
    if (u > 1 && v < 46) continue;
    const x = (u - v) * 32,
      y = (u + v) * 16;
    c.globalAlpha = clamp(min(v - 15, 26 - u) * .5);
    oval(x, y, 12, 5, '#26242499');
    const rust = r() < 0.17;
    for (let j = 0; j < 90; j++) {
      let a = r() * 6.28,
        b = r() * 10,
        h = r() * 6;
      dot(
        x + cos(a) * b,
        y + sin(a) * b * 0.45 - h,
        (rust ? ['#442d29', '#68402b', '#94542d', '#b87738'] : ['#292b24', '#41412b', '#575633', '#787342'])[
          floor(h * 0.66)
        ],
        2,
        2,
      );
    }
  }
  c.globalAlpha = 1;
  // Albardilla irregular y baja, inmediatamente fuera de las casillas jugables.
  for (const side of [-1, 1])
    for (let i = 0; i < (side < 0 ? 588 : 368); i += 2) {
      let x = -1440 + i,
        y = 752 + side * (i / 2 + 6),
        joint = i % 22 === 0;
      dot(x, y, '#372e2c99', 2, 5);
      dot(x, y - 6, joint ? '#534337' : pick(['#786354', '#675649', '#71604f']), 2, 7);
      dot(x, y - 10, joint ? '#766558' : pick(['#af9876', '#a18c70', '#a89274']), 2, 5);
      dot(x, y - 6, joint ? '#54473a' : '#c3ab84', 2);
    }
  c.globalAlpha = 1;
  for (let i = 0; i < 550; i++) {
    const u = 12.5 + r() * 0.95,
      v = 30.5 + r() * 12;
    if (abs(v - 36.5) < 0.85) continue;
    c.globalAlpha = clamp(5.8 - abs(v - 36.5));
    dot((u - v) * 32, (u + v) * 16, pick(['#50392a', '#b47636', '#87502a', '#aea04d']), 2, 1);
  }
  c.globalAlpha = 1;
  block(-1440, 758, 9, 10, -16);
  block(-1440, 748, 10, 3, 2);
  const ground = canvas.toDataURL();
  canvas.width = 192;
  canvas.height = 160;
  // Tallado por caras. El canto inferior se oscurece donde se deposita la humedad.
  function block(x, y, w, h, light = 0) {
    for (let i = -w; i < w; i++) {
      const k = floor(abs(i + 0.5) / 2),
        base = y - k;
      for (let j = 0; j < h + w - 2 * k; j++) {
        const top = j >= h,
          t = round(
            light +
              (top ? 42 : i < 0 ? 0 : -36) +
              r() * 13 +
              (r() < 0.09 ? -24 : 0) +
              (j === h - 1 ? 23 : j === 0 ? -37 : 0),
          );
        dot(x + i, base - j, 'rgb(' + (148 + t) + ',' + (128 + t) + ',' + (105 + t) + ')');
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = 24 + 48 * i;
    oval(x, 42, 19, 7, '#251d2177');
    oval(x, 42, 13, 5, '#271d21aa');
    block(x, 46, 12, 4, -18);
    // Estelas sin inscripción, con hombros rebajados y bisel de distinto desgaste.
    const h = [19, 22, 18, 21][i];
    for (let j = -10; j < 10; j++) {
      const b = 41 - floor(abs(j + 6) / 2),
        rise = round((i % 2 ? 3 : 5) * Math.sqrt(1 - (j * j) / 100));
      for (let k = 0; k < h + rise; k++) {
        const l = round(
          (j < -6 ? -48 : 16) +
            (k >= h + rise - 2 ? 58 : k === h + rise - 3 || j === -6 ? 30 : 0) +
            r() * 14 +
            (r() < 0.085 ? -26 : 0) -
            max(0, 9 - k) * 7,
        );
        dot(x + j, b - k, 'rgb(' + (157 + l) + ',' + (142 + l) + ',' + (121 + l) + ')');
      }
    }
    for (let j = 0; j < 44; j++)
      dot(x + r() * 25 - 13, 41 + r() * 7, pick(['#46412b', '#78713e', '#a18b4f', '#563b29']), 1, 2);
  }
  for (const open of [false, true]) {
    c.save();
    c.translate(open ? 144 : 48, 136);
    seed = 371;
    for (let j = -20; j < 20; j++) {
      const y = -floor(j / 2);
      dot(j, y - 6, '#665446', 1, 14);
      for (let k = -6; k < 7; k++)
        if ((j - k + 33) % 16 && k !== 0) dot(j, y + k, pick(['#ab9274', '#aa957c', '#b09b81', '#a68e77']));
    }
    for (const s of [-1, 1]) {
      const x = s * 21,
        y = -s * 10;
      oval(x, y + 1, 14, 6, '#211d2099');
      block(x, y + 5, 11, 6, -21);
      for (let i = 0; i < 5; i++) block(x, y - 2 - i * 8, 8, 8, i * 3 - 8);
      block(x, y - 42, 10, 3, -12);
      block(x, y - 45, 12, 4, 3);
      block(x, y - 49, 9, 3, 6);
      for (let j = 0; j < 20; j++)
        dot(x - 7 + r() * 12, y - 4 - r() * 9, pick(['#635839', '#706442', '#463b34']));
      for (let i = 0; i <= 16; i++) {
        const a = s * (16 - i),
          b = -floor(a / 2);
        const u = open ? s * 16 - i : a,
          v = open ? -s * 8 - floor(i / 2) : b;
        if (i % 4 === 0) {
          dot(u - 1, v - 36, '#211e21', 3, 35);
          dot(u, v - 36, '#555053', 1, 34);
          dot(u - 1, v - 37, '#99836a');
          dot(u, v - 39, '#252328', 1, 3);
        }
        for (const z of [6, 27, 32]) {
          dot(u, v - z, '#211d20', 1, 3);
          dot(u, v - z, '#645853');
          if (i % 4 === 0) dot(u, v - z + 1, '#b39870');
        }
        if (i === 0)
          for (const z of [6, 27]) {
            dot(u - 3, v - z - 1, '#272325', 7, 5);
            dot(u - 2, v - z, '#907357', 4);
          }
      }
    }
    if (!open) {
      dot(-5, -21, '#261e20', 10, 7);
      dot(-4, -20, '#745340', 8, 4);
      dot(-3, -20, '#c19964', 6);
      dot(0, -19, '#211d20', 1, 3);
    }
    c.restore();
  }
  return [ground, canvas.toDataURL()];
});
await browser.close();
for (const [i, name] of ['tierra', 'piedra'].entries())
  writeFileSync('assets/cementerio-' + name + '.png', Buffer.from(sheets[i].split(',')[1], 'base64'));
