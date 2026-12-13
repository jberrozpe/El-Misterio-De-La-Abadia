(() => {
  // <define:PARAM>
  var define_PARAM_default = { speed: 4.15, collisionRadius: 0.27, cornerNudgeStrength: 0.35, stepSoundIntervalMs: 300, keyboardMode: "corridors" };

  // ../Hito A.5.3.3.c - C3 revisada/luz.js
  function pixel(c, x, y, color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), 1, 1);
  }
  function windowStone(c, night) {
    for (let x = -19; x <= 19; x++) for (let z2 = -3; z2 < 49; z2++) {
      const v = Math.max(0, z2 - 29), r = Math.hypot(x, v * 0.88), dx = x - 4;
      let color;
      if (z2 < 2) color = z2 === 1 ? "#ffd18c" : z2 === 0 ? "#d29659" : z2 === -3 ? "#583835" : "#936149";
      else if (r > 16) continue;
      else if (r >= 11) {
        const seam = v ? Math.atan2(v * 0.88, x) * 7 / Math.PI % 1 < 0.072 : z2 % 10 === 0;
        color = seam ? "#583b39" : r > 15 ? "#765044" : r < 12 ? "#d6a276" : z2 % 10 === 9 ? "#d2a176" : (Math.floor(z2 / 10) + 1) % 2 ? "#a87858" : "#b28464";
      } else if (Math.hypot(dx, Math.max(0, z2 - 28)) < 7.3) {
        color = night ? z2 > 26 ? "#293763" : z2 > 13 ? "#50659d" : "#7a83aa" : z2 > 24 ? "#b8d5ef" : z2 > 13 ? "#f9e6cd" : "#fff9ce";
        if (z2 < 8 + 3 * Math.sin(x / 2)) color = night ? "#192240" : "#ad8b70";
        if (dx === -1 || z2 === 22) color = night ? "#171626" : "#6d4031";
        if (dx === 0 && !night) color = "#ffe199";
      } else color = night ? "#463343" : r > 9 ? "#9c5e40" : x < 0 ? z2 % 10 === 0 ? "#b37349" : "#ffb65f" : "#ffde88";
      pixel(c, x + 20, 51 - z2 - x / 2, color);
    }
  }
  function shadow(c) {
    c.translate(240, 96);
    const area = (x, y, w, h, alpha) => {
      for (let i = -w; i <= w; i++) for (let j = -h; j <= h; j++) {
        const d = Math.abs(i / w) + Math.abs(j / h);
        if (d < 1) pixel(c, x + i, y + j, "rgba(28,16,30," + alpha * Math.min(1, (1 - d) * 3) + ")");
      }
    };
    for (let x = -173; x <= 173; x++) for (let y = 8; y < 184; y++) {
      const u = y + x / 2, v = y - x / 2, d = Math.min(u - 8, v - 8, 184 - u, 184 - v);
      if (d < 0 || d > 22) continue;
      pixel(c, x, y, "rgba(34,21,34," + 0.56 * Math.pow(1 - d / 22, 1.7) + ")");
    }
    area(84, 75, 60, 30, 0.43);
    area(85, 75, 48, 23, 0.32);
    area(-44, 60, 52, 27, 0.52);
    area(-36, 77, 24, 12, 0.46);
    area(-124, 98, 33, 16, 0.55);
    for (const [x, y] of [[37, 65], [94, 94], [123, 79], [-85, 63], [-59, 76], [-12, 52], [-51, 78], [-26, 77], [-38, 84]]) area(x, y, 8, 4, 0.43);
    for (let u = -21; u < 21; u++) for (let v = -10; v < 10; v++) {
      const x = 41 + u - v, y = 98 + Math.floor((u + v) / 2);
      let k = Math.abs(u), color;
      if (k > 18) {
        if (v % 3 === 0) continue;
        color = "#784533";
      } else if (k > 16 || k === 13) color = v % 2 ? "#843e32" : "#6a302d";
      else if (k === 16 || k === 14) color = "#bc8350";
      else color = ["#86522f", "#996436", "#a47040", "#ac7745", "#935e33"][Math.abs((u + v * 3) % 5)];
      if (v === 9 || v === -10) color = "#61392d";
      pixel(c, x, y, color);
    }
  }
  function daylight(c) {
    c.translate(240, 96);
    for (let x = -116; x < 86; x++) for (let y = 25; y < 162; y++) {
      const along = (x + 55) * 0.5 + (y - 55), across = x + 55 - (y - 55) * 0.84;
      const side = Math.abs(across), fall = Math.max(0, 1 - Math.abs(along - 58) / 84);
      const haze = fall * Math.max(0, 1 - side / 61);
      if (haze > 0) pixel(c, x, y, "rgba(255,176,87," + 0.17 * haze + ")");
      const s = y - 0.38 * x;
      if (side > 28 || s < 91 || s > 128 || Math.abs(s - 108) < 1.9 || Math.abs(across) < 3 || Math.abs(across) > 24) continue;
      let a = 0.56 * Math.min(1, (s - 91) / 3, (128 - s) / 4, (24 - side) / 2, (side - 3) / 2);
      if (y < 85 && x < -18) a *= 0.35;
      if ((y + x / 2) % 16 < 1 || (y - x / 2) % 16 < 1) a *= 0.54;
      pixel(c, x, y, "rgba(255,200,119," + a + ")");
    }
  }
  function lightCone(c) {
    for (let x = 0; x < 104; x++) for (let y = 0; y < 113; y++) {
      const q = x - 39 - (y - 45) * 0.38, d = Math.abs(q);
      if (y < 45 || d > 15 + y * 0.11 || y > 95 + Math.abs(q) * 0.4) continue;
      const alpha = (1 - (y - 45) / 65) * (d < 2 ? 0.08 : 0.36);
      pixel(c, x, y, "rgba(255,185,87," + alpha + ")");
    }
  }
  function jug(c) {
    const ash = ["#261b24", "#40232a", "#5a2e2a", "#754132", "#96503a", "#b26943", "#dc925e"];
    for (let y = 0; y < 16; y++) {
      const half = [4, 4, 3, 3, 4, 5, 6, 6, 6, 6, 6, 5, 5, 4, 4, 3][y];
      for (let x = -half; x <= half; x++) {
        let t = x === -half || x === half || y === 15 ? 0 : x < -half + 2 ? 3 : x < 0 ? 5 : x < 2 ? 4 : x < 4 ? 3 : 2;
        if (y === 0 || y === 4) t = 2;
        if (y === 1 && Math.abs(x) < 4) t = 1;
        if (y === 2) t = 5;
        if (y > 6 && y < 10 && x === -3) t = 6;
        pixel(c, 30 + x, y + 1, ash[t]);
      }
    }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
      const r = Math.hypot((x - 1) * 1.25, y - 3.5);
      if (r >= 2.2 && r < 4) pixel(c, 34 + x, 5 + y, r > 3 ? "#422028" : "#a35c3a");
    }
  }
  function books(c) {
    const put = (x, y, k) => pixel(c, x, y, k);
    for (let x = 0; x < 38; x++) {
      const y = 44 + Math.floor(x / 2);
      for (let j = 0; j < 13; j++) put(x, y + j, "#24142166");
      if (x >= 5 && x < 9 || x >= 27 && x < 31) {
        for (let j = 0; j < 10; j++) put(x, y + j, j === 9 ? "#251922" : x % 3 ? "#57302a" : "#381e24");
      }
      for (let n = 0; n < 9; n++) put(x + 3, y + n, n === 0 || n === 8 ? "#231623" : n === 5 ? "#b56b40" : n < 5 ? "#773e2a" : "#492325");
    }
    const covers = ["#603332", "#663b28", "#583026", "#633039", "#463131"];
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 4, y = 48 + 2 * i, h = [15, 13, 16, 12, 13][i];
      for (let j = 0; j < 10; j++) for (let n = 0; n < h; n++) {
        const spine = j <= 3;
        put(x + j, y - n - (spine ? 0 : Math.floor((j - 3) / 2)), j === 0 || j === 9 || n === 0 ? "#281923" : n === h - 1 ? "#ba8856" : n === h - 2 ? "#362027" : spine && (n === 3 || n === h - 5) ? "#ae7648" : spine ? covers[i] : "#351f24");
      }
      for (let j = 0; j < 9; j++) for (let v = 0; v <= 2; v++) {
        put(x + j, y - h + 1 - Math.floor(j / 2) + v, v === 1 ? "#bd915c" : "#45232a");
      }
    }
    for (let x = -4; x <= 4; x++) for (let y = 0; y < 8; y++)
      put(34 + x, 60 - y - Math.floor(Math.abs(x) / 3), y === 7 ? "#bc7943" : y === 6 ? "#321e20" : x < 0 ? "#82492b" : "#4a2720");
    for (let x = -3; x <= 3; x++) put(34 + x, 52, "#331e20");
  }

  // m:phaser
  var phaser_default = window.Phaser;

  // m:art
  function brush(ctx2) {
    return (x, y, color) => {
      ctx2.fillStyle = color;
      ctx2.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    };
  }
  function field(x, y, scale) {
    const u = x / scale, v = y / scale;
    const i = Math.floor(u), j = Math.floor(v);
    const sample = (a, b) => {
      let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
      n = Math.imul(n ^ n >>> 13, 1274126177);
      return ((n ^ n >>> 16) >>> 0) / 4294967296;
    };
    const row = (b) => sample(i, b) * (1 - u + i) + sample(i + 1, b) * (u - i);
    return row(j) * (1 - v + j) + row(j + 1) * (v - j);
  }
  var mod = (x, m) => (x % m + m) % m;
  var stone = ["#49353a", "#594143", "#71504b", "#845e50", "#986e56", "#b38462", "#ca9b75", "#e5b68b"];
  var oak = ["#211722", "#33202a", "#43272a", "#57312d", "#693b31", "#814836", "#985738", "#b9784a"];
  var lime = ["#674644", "#876050", "#a87960", "#b08a72", "#bc9885", "#c6a392", "#cdab98", "#d6b49f"];
  var shade = ["#53393e", "#754f46", "#926550", "#997463", "#a27e70", "#ae8a7b", "#b79283", "#c19b88"];
  function pavement(ctx2, gx, gy, clay) {
    const put = brush(ctx2);
    const palette = clay ? ["#48343c", "#594149", "#644f50", "#725957", "#795f5b", "#846961", "#907469", "#9d8172", "#b49881"] : ["#352c36", "#493e48", "#56484c", "#625557", "#705e5c", "#786961", "#897469", "#968275", "#ad9582"];
    for (let x = 0; x < 64; x++) {
      const h = Math.ceil(Math.min(x + 1, 64 - x) / 2);
      for (let y = 16 - h; y < 16 + h; y++) {
        const u = 32 * gx + y - 16 + (x + 0.5) / 2, v = 32 * gy + y + 16 - (x + 0.5) / 2;
        const size = clay ? 16 : 24, row = Math.floor(v / size), w = clay ? 16 : 32, a = u + (clay ? 0 : row % 2 * 14);
        const col = Math.floor(a / w), i = mod(a, w), j = mod(v, size);
        const grain = field(u, v, 2), cloud = field(u, v, 7), piece = field(col + 67, row, 1);
        const chip = grain * 0.6 + field(u, v, 3) * 0.4;
        const edge = Math.min(i, j), split = !clay && piece < 0.16 && Math.abs(i - 16) < 0.6;
        let tone = Math.floor(2.5 + piece * 1.6 + cloud * 1.9 + grain * 0.95);
        if (edge < 1 || split || edge < 2 && chip < 0.22) tone = chip < 0.33 ? 0 : chip > 0.65 ? 3 : 1;
        else if (edge < 2 && chip > 0.3) tone += chip > 0.68 ? 2 : 1;
        else if (Math.min(w - i, size - j) < 1.6 && chip < 0.52) tone--;
        if (clay && Math.min(u, v, 224 - u, 224 - v) < 39) tone--;
        put(x, y, palette[Math.min(8, Math.max(0, tone))]);
      }
      for (let i = 0; i < 4; i++) put(x, 16 + h + i, palette[i === 0 ? 2 : 1]);
    }
  }
  function timber(t, z2) {
    const n = field(t / 5, z2 + Math.sin(t / 8) * 0.5, 1.4);
    return oak[z2 === 0 || z2 === 8 ? 0 : z2 === 7 ? 5 : z2 === 1 ? 1 : Math.floor(1.35 + n * 4 + 0.55 * Math.sin(z2 * 3 + t / 9))];
  }
  function plaster(t, z2, dark, plane) {
    const s = t + plane * 67 + (dark ? 351 : 0);
    const speck = field(s, z2, 1.45), bloom = field(s, z2, 5), age = field(s, z2, 13);
    const wear = age * 0.48 + bloom * 0.3 + speck * 0.22 - Math.max(0, 23 - z2, z2 - 62) * 8e-3;
    if (z2 >= 75) return timber(t, z2 - 75);
    const joint = mod(t + Math.floor(z2 / 10) * 11, 23);
    if (z2 < 10 || wear < 0.208) {
      let value = Math.floor(2.7 + field(Math.floor((t + Math.floor(z2 / 10) * 11) / 23), Math.floor(z2 / 10), 1) * 1.8 + speck);
      if (joint === 0 || z2 % 10 === 0) value = 1;
      else if (joint === 1 || z2 % 10 === 9) value++;
      return stone[Math.max(0, value - (dark ? 1 : 0))];
    }
    const raw = wear < 0.295 ? 1 : wear < 0.351 ? 2 : wear < 0.37 ? 6 : Math.floor(3.55 + age * 1.4 + bloom * 1.4 + speck);
    const shadow2 = z2 > 68 ? Math.floor((z2 - 67) / 2) : z2 < 15 ? 1 : 0;
    return (dark ? shade : lime)[Math.max(0, Math.min(7, raw - shadow2))];
  }
  function wall(ctx2, gx, gy, mask, portal = false, height = 84) {
    const put = brush(ctx2);
    function block(u, v, endU, endV) {
      for (let x = u - endV; x < endU - v; x++) {
        const dark = x >= endU - endV;
        const front = Math.min(2 * endV + x, 2 * endU - x - 1);
        const back = Math.max(2 * v + x, 2 * u - x - 1);
        const base = 84 + Math.floor(front / 2);
        const t = dark ? gy * 32 + endU - x - 1 : gx * 32 + endV + x;
        const span = 32 * ((dark ? window.lab.h : window.lab.w) + 1);
        const r = mod(t - 16, span);
        const dist2 = Math.min(r, span - r);
        for (let z2 = 0; z2 < height; z2++) {
          let color = plaster(t, z2, dark, dark ? gx : gy);
          if (dist2 <= 12 && z2 < 76) {
            const grain = field(t, z2 / 7, 1.45);
            color = oak[dist2 === 12 ? 0 : dist2 === 11 ? 5 : Math.floor((dark ? 1.4 : 2) + grain * 2.7)];
          } else if (dist2 < 31 && z2 < 76 && z2 >= 39 + dist2 && z2 <= 47 + dist2)
            color = timber(t, z2 - 39 - dist2);
          else if (dist2 === 13 && z2 < 75) color = stone[0];
          else if (dark && gx === 0 && t > 93 && t < 115 && z2 > 32 && z2 < 60) {
            const crack = 94 + Math.floor((60 - z2) / 3 + 6 * field(24, z2, 5));
            if (t === crack || z2 > 46 && z2 < 53 && t === crack + z2 - 46)
              color = dark ? shade[1] : lime[2];
          }
          if (dist2 <= 16 && z2 < 75 && gx === 0 && gy === 0) {
            let value = dark ? 3 : 5;
            if (z2 % 10 === 0 || dist2 === 16) value = 1;
            else if (z2 % 10 === 9 || dist2 === 15) value++;
            else if (field(t, z2, 3) < 0.33) value--;
            color = stone[value];
          }
          if (portal && !dark) {
            const dx = x + 9;
            const radius = Math.hypot(dx, Math.max(0, (z2 - 34) * 0.72));
            if (radius < 11) {
              if (z2 > 33 && radius > 8) put(32 + x, base - z2, stone[0]);
              continue;
            }
            if (radius < 16) {
              const joint = z2 > 34 ? mod(Math.atan2((z2 - 34) * 0.72, dx) * 7 / Math.PI, 1) < 0.085 : z2 % 11 === 0;
              color = stone[joint ? 1 : radius < 12 ? 2 : radius > 15 ? 6 : 4 + Math.floor(z2 / 11) % 2];
            }
          }
          put(32 + x, base - z2, color);
        }
        for (let y = Math.floor(back / 2) + (84 - height); y <= base - height; y++) {
          const uWorld = gx * 32 + y + x / 2;
          const vWorld = gy * 32 + y - x / 2;
          const along = mask === 5 ? vWorld : uWorld;
          const across = mask === 5 ? uWorld : vWorld;
          const grain = field(along / 6, across, 1.65);
          put(32 + x, y, y === base - height ? oak[4] : oak[Math.floor(1.45 + grain * 3.2)]);
        }
      }
    }
    if (height < 50 && portal) {
      block(0, 7, 5, 25);
      block(27, 7, 32, 25);
      return;
    }
    if (portal) {
      for (let i = 0; i < 10; i++) {
        for (let z2 = 0; z2 < 42; z2++) {
          const iron = z2 % 16 < 3 && z2 > 10;
          put(12 + i, 99 - Math.floor(i / 2) - z2, iron ? i % 7 === 2 && z2 % 16 === 1 ? "#c8b090" : "#332933" : z2 >= 37 ? oak[1] : timber(z2, i % 6 + 1));
        }
      }
    }
    if (mask === 10) block(0, 7, 32, 25);
    else if (mask === 5) block(7, 0, 25, 32);
    else {
      if (mask & 1) block(7, 0, 25, 7);
      if (mask & 8) block(0, 7, 7, 25);
      block(7, 7, 25, 25);
      if (mask & 2) block(25, 7, 32, 25);
      if (mask & 4) block(7, 25, 25, 32);
    }
    if (!window.lab.alt && gx === 3 && gy === 0) shutter(put);
  }
  function joinery(ctx2, center, ground) {
    const put = brush(ctx2);
    function box(u, v, w, d, low, high, colors = oak, light = 0) {
      for (let x = u - v - d; x < u + w - v; x++) {
        const side = x >= u + w - v - d;
        const front = Math.floor(Math.min(2 * (v + d) + x, 2 * (u + w) - x - 1) / 2);
        const back = Math.floor(Math.max(2 * v + x, 2 * u - x - 1) / 2);
        const edge = x === u - v - d || x === u + w - v - 1 || x === u + w - v - d;
        for (let z2 = low; z2 < high; z2++) {
          const grain = field(x, z2 / 4, 2);
          const tone = edge || z2 === low ? 0 : z2 === high - 1 ? 4 : 2 + Math.floor(grain * 3);
          put(center + x, ground + front - z2, colors[Math.max(0, tone + light - (side ? 1 : 0))]);
        }
        for (let y = back; y <= front; y++) {
          const grain = field((y - x / 2) * 2, x / 5, 2);
          const tone = colors === flax ? y === front ? 4 : 5 : y === front ? 6 : y === back ? 2 : 3 + Math.floor(3 * grain);
          put(center + x, ground + y - high, colors[Math.min(7, tone + light)]);
        }
      }
    }
    return { put, box };
  }
  var flax = ["#634644", "#866254", "#a78066", "#bc9778", "#d4b28e", "#ebcfaa", "#f3dfb9", "#fff1d2"];
  var wool = ["#421f2c", "#592331", "#712733", "#852c36", "#97373b", "#a74541", "#b95146", "#d77d55"];
  function bed(ctx2) {
    const { put, box } = joinery(ctx2, 32, 40);
    box(-17, -11, 36, 23, 0, 1, Array(8).fill("#24192577"));
    box(-16, -9, 3, 19, 4, 23);
    box(-17, -10, 3, 21, 21, 24);
    for (const v of [-12, 8]) box(-18, v, 4, 4, 0, 28);
    box(-15, -10, 31, 20, 4, 10);
    box(-15, -10, 31, 20, 10, 14, flax);
    box(-14, -7, 7, 14, 14, 16, flax);
    box(-13, -6, 5, 12, 16, 17, flax);
    box(-5, -11, 21, 23, 6, 15, wool);
    box(-6, -11, 4, 23, 6, 16, flax);
    for (let i = 0; i < 17; i++) {
      const x = 19 + i, y = 40 + Math.floor((11 + i) / 2);
      put(x, y - 8, i % 6 === 0 ? "#a85636" : "#dc9051");
      if (i % 6 === 1) {
        for (let z2 = 9; z2 <= 14; z2++) put(x, y - z2, wool[2]);
        for (let j = 0; j < 17; j++) put(x + j, y - 15 - Math.ceil(j / 2), wool[j < 9 ? 3 : 4]);
      }
    }
    box(15, -10, 3, 20, 4, 13);
    box(15, -10, 3, 20, 13, 15);
    for (const v of [-12, 8]) box(14, v, 4, 4, 0, 18);
  }
  function desk(ctx2) {
    const { box, put } = joinery(ctx2, 32, 36);
    box(-11, -9, 25, 20, 0, 1, Array(8).fill("#20172766"));
    for (const u of [-11, 8]) {
      for (const v of [-9, 6]) box(u, v, 3, 3, 0, 16);
      box(u, -8, 2, 16, 4, 6);
    }
    box(-11, -9, 22, 18, 11, 16);
    for (let i = 0; i < 4; i++) box(-12, -10 + i * 5, 24, 5, 16, 18);
    box(-8, -5, 4, 4, 18, 22, ["#191723", "#2e2430", "#373042", "#463446", "#553940", "#736059", "#9a7954", "#c69b61"]);
    for (let i = 0; i < 10; i++) {
      const x = 29 + Math.floor(i / 2);
      put(x, 10 - i, "#593934");
      if (i > 2) {
        put(x + 1, 10 - i, flax[6]);
        put(x + 2, 10 - i, flax[4]);
      }
    }
    for (let x = -8; x <= 8; x++) {
      const h = Math.min(8 - Math.abs(x), 3);
      for (let y = -h; y <= h; y++)
        put(33 + x, 20 + y, y === h || y === 1 - Math.floor(Math.abs(x) / 2) ? flax[3] : flax[7]);
    }
    for (const x of [32, 33, 34]) {
      put(x, 21, "#862128");
      put(x, 22, "#66202a");
    }
    put(33, 21, "#ed5a32");
    for (const u of [-4, 3]) for (const v of [10, 17]) box(u, v, 2, 2, 0, 9);
    box(-5, 9, 11, 11, 8, 10);
  }
  function windowArch(ctx2) {
    const put = brush(ctx2);
    for (let x = -15; x <= 15; x++) {
      for (let z2 = 0; z2 < 44; z2++) {
        const dy = Math.max(0, z2 - 26);
        const r = Math.hypot(x, dy * 0.85);
        if (r > 14.5) continue;
        const joint = dy ? mod(Math.atan2(dy * 0.85, x) * 7 / Math.PI, 1) < 0.09 : z2 % 9 === 0;
        const glass = Math.hypot(x + 3, dy) < 7;
        const color = r > 10 ? stone[joint ? 2 : r > 13 ? 6 : 5] : glass ? z2 === 22 || x === -3 ? "#aa7349" : z2 > 18 ? "#fff3c6" : "#ffda88" : r > 9 ? stone[1] : stone[x > 2 ? 3 : 4];
        put(16 + x, 43 + Math.floor(x / 2) - z2, z2 < 3 ? stone[z2 === 2 ? 7 : 3] : color);
      }
    }
  }
  function shutter(put) {
    for (let x = 14; x < 28; x++) {
      const height = 28 + Math.floor(Math.sqrt(169 - (27 - x) ** 2));
      for (let z2 = 2; z2 < height; z2++) {
        const iron = z2 === 10 || z2 === 25;
        const color = iron ? x % 5 === 1 ? "#ab9481" : "#413842" : z2 === 9 || z2 === 24 || z2 === 2 || z2 === height - 1 ? oak[0] : x === 27 ? oak[1] : timber(z2, (x - 14) % 5);
        put(x - 8, 62 + Math.floor(x / 2) - z2, color);
      }
    }
  }

  // m:factory
  function createPixelCanvas(scene, key, width, height, draw) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, width, height);
    if (!tex) return;
    const ctx2 = tex.getContext();
    ctx2.imageSmoothingEnabled = false;
    draw(ctx2);
    tex.refresh();
    tex.setFilter(phaser_default.Textures.FilterMode.NEAREST);
  }
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function drawIsoDiamond(ctx2, cx2, topY, fill, stroke) {
    ctx2.beginPath();
    ctx2.moveTo(cx2, topY);
    ctx2.lineTo(cx2 + 32, topY + 16);
    ctx2.lineTo(cx2, topY + 32);
    ctx2.lineTo(cx2 - 32, topY + 16);
    ctx2.closePath();
    ctx2.fillStyle = fill;
    ctx2.fill();
    if (stroke) {
      ctx2.strokeStyle = stroke;
      ctx2.lineWidth = 1;
      ctx2.stroke();
    }
  }
  function fillIsoDiamondPixels(ctx2, cx2, topY, fill) {
    ctx2.beginPath();
    ctx2.moveTo(cx2, topY);
    ctx2.lineTo(cx2 + 32, topY + 16);
    ctx2.lineTo(cx2, topY + 32);
    ctx2.lineTo(cx2 - 32, topY + 16);
    ctx2.closePath();
    ctx2.fillStyle = fill;
    ctx2.fill();
  }
  function drawSlabThickness(ctx2, edgeLeft, edgeRight) {
    ctx2.beginPath();
    ctx2.moveTo(0, 16);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(32, 36);
    ctx2.lineTo(0, 20);
    ctx2.closePath();
    ctx2.fillStyle = edgeLeft;
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 32);
    ctx2.lineTo(64, 16);
    ctx2.lineTo(64, 20);
    ctx2.lineTo(32, 36);
    ctx2.closePath();
    ctx2.fillStyle = edgeRight;
    ctx2.fill();
  }
  function isoDiamondPoint(u, v) {
    return {
      x: Math.round(32 + (u - v) * 30),
      y: Math.round(1 + (u + v) * 15)
    };
  }
  function drawCloisterSlabVariant(ctx2, variant) {
    const palettes = [
      { base: "#a4957a", light: "#b8a98d", mid: "#9c8d72", dark: "#8c7e65", grout: "#635745", edgeL: "#736754", edgeR: "#5b5142" },
      { base: "#a09176", light: "#b4a589", mid: "#98896f", dark: "#897b62", grout: "#5f5442", edgeL: "#716552", edgeR: "#594f40" },
      { base: "#a8997e", light: "#bcad91", mid: "#a09176", dark: "#908269", grout: "#665a47", edgeL: "#766a56", edgeR: "#5d5344" },
      { base: "#9e8f74", light: "#b2a387", mid: "#96876d", dark: "#877960", grout: "#5c5140", edgeL: "#6e6250", edgeR: "#564c3e" }
    ];
    const p = palettes[variant % palettes.length];
    const rand = makeRng(101 + variant * 97);
    drawSlabThickness(ctx2, p.edgeL, p.edgeR);
    fillIsoDiamondPixels(ctx2, 32, 0, p.base);
    const subCenters = [
      { cx: 32, ty: 1, col: variant === 0 ? p.light : p.base },
      { cx: 17, ty: 8.5, col: variant === 2 ? p.mid : p.base },
      { cx: 47, ty: 8.5, col: variant === 1 ? p.dark : p.mid },
      { cx: 32, ty: 16, col: variant === 3 ? p.light : p.mid }
    ];
    for (const s of subCenters) {
      ctx2.beginPath();
      ctx2.moveTo(s.cx, s.ty);
      ctx2.lineTo(s.cx + 15, s.ty + 7.5);
      ctx2.lineTo(s.cx, s.ty + 15);
      ctx2.lineTo(s.cx - 15, s.ty + 7.5);
      ctx2.closePath();
      ctx2.fillStyle = s.col;
      ctx2.fill();
    }
    ctx2.strokeStyle = p.light;
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(3, 16);
    ctx2.lineTo(32, 1.5);
    ctx2.lineTo(61, 16);
    ctx2.stroke();
    ctx2.strokeStyle = p.grout;
    ctx2.beginPath();
    if (variant % 2 === 0) {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(16, 24);
    } else {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(32, 16);
      ctx2.moveTo(38, 13);
      ctx2.lineTo(22, 21);
    }
    ctx2.stroke();
    for (let i = 0; i < 32; i++) {
      const pt = isoDiamondPoint(rand(), rand());
      ctx2.fillStyle = i % 3 === 0 ? p.light : i % 3 === 1 ? p.dark : p.mid;
      ctx2.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
    }
    if (variant === 1 || variant === 2) {
      const sx = variant === 1 ? 24 : 38;
      const sy = variant === 1 ? 13 : 11;
      ctx2.fillStyle = p.grout;
      ctx2.fillRect(sx, sy, 2, 1);
      ctx2.fillRect(sx + 2, sy + 1, 2, 1);
    }
    const stainCol = variant % 2 === 0 ? "rgba(86, 72, 50, 0.30)" : "rgba(96, 104, 70, 0.28)";
    for (let i = 0; i < 2; i++) {
      const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
      ctx2.fillStyle = stainCol;
      ctx2.fillRect(pt.x - 4, pt.y - 1, 9, 3);
      ctx2.fillRect(pt.x - 2, pt.y - 2, 5, 1);
    }
    if (variant === 0 || variant === 3) {
      ctx2.fillStyle = "rgba(214, 200, 168, 0.35)";
      ctx2.fillRect(26, 13, 12, 3);
      ctx2.fillRect(29, 11, 6, 2);
    }
    if (variant === 1 || variant === 3) {
      ctx2.fillStyle = "#56673a";
      ctx2.fillRect(17, 12, 2, 1);
      ctx2.fillRect(46, 12, 2, 1);
      ctx2.fillRect(31, 22, 3, 1);
      ctx2.fillStyle = "#6f8348";
      ctx2.fillRect(18, 12, 1, 1);
    }
    if (variant === 2) {
      ctx2.fillStyle = p.grout;
      ctx2.fillRect(40, 20, 3, 1);
      ctx2.fillRect(42, 21, 2, 1);
      ctx2.fillRect(43, 19, 1, 1);
      ctx2.fillStyle = p.light;
      ctx2.fillRect(39, 19, 2, 1);
    }
    ctx2.strokeStyle = "rgba(40, 32, 22, 0.35)";
    ctx2.beginPath();
    ctx2.moveTo(5, 19);
    ctx2.lineTo(32, 31);
    ctx2.lineTo(59, 19);
    ctx2.stroke();
  }
  function drawPathCobbleVariant(ctx2, variant) {
    const rand = makeRng(307 + variant * 131);
    drawSlabThickness(ctx2, "#736752", "#5b5140");
    fillIsoDiamondPixels(ctx2, 32, 0, "#786a53");
    ctx2.save();
    ctx2.beginPath();
    ctx2.moveTo(32, 0);
    ctx2.lineTo(64, 16);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(0, 16);
    ctx2.closePath();
    ctx2.clip();
    for (let i = 0; i < 28; i++) {
      const pt = isoDiamondPoint(rand(), rand());
      ctx2.fillStyle = i % 2 === 0 ? "#685b47" : "#887960";
      ctx2.fillRect(pt.x, pt.y, 2, 1);
    }
    const stoneColors = ["#afa082", "#a19274", "#bbb094", "#96876b", "#a8997b"];
    const grids = [
      [
        { u: 0.08, v: 0.14, ru: 0.22, rv: 0.2 },
        { u: 0.45, v: 0.12, ru: 0.21, rv: 0.18 },
        { u: 0.84, v: 0.16, ru: 0.22, rv: 0.2 },
        { u: 0.18, v: 0.48, ru: 0.22, rv: 0.2 },
        { u: 0.56, v: 0.46, ru: 0.24, rv: 0.21 },
        { u: 0.9, v: 0.52, ru: 0.2, rv: 0.22 },
        { u: 0.1, v: 0.84, ru: 0.21, rv: 0.2 },
        { u: 0.48, v: 0.82, ru: 0.22, rv: 0.2 },
        { u: 0.82, v: 0.86, ru: 0.22, rv: 0.2 }
      ],
      [
        { u: 0.16, v: 0.1, ru: 0.24, rv: 0.18 },
        { u: 0.58, v: 0.16, ru: 0.22, rv: 0.2 },
        { u: 0.92, v: 0.14, ru: 0.2, rv: 0.2 },
        { u: 0.08, v: 0.46, ru: 0.2, rv: 0.22 },
        { u: 0.42, v: 0.48, ru: 0.23, rv: 0.2 },
        { u: 0.78, v: 0.48, ru: 0.22, rv: 0.22 },
        { u: 0.22, v: 0.84, ru: 0.23, rv: 0.2 },
        { u: 0.62, v: 0.84, ru: 0.22, rv: 0.2 },
        { u: 0.94, v: 0.82, ru: 0.18, rv: 0.2 }
      ],
      [
        { u: 0.12, v: 0.18, ru: 0.21, rv: 0.21 },
        { u: 0.48, v: 0.1, ru: 0.23, rv: 0.19 },
        { u: 0.82, v: 0.2, ru: 0.22, rv: 0.21 },
        { u: 0.24, v: 0.52, ru: 0.23, rv: 0.2 },
        { u: 0.64, v: 0.5, ru: 0.22, rv: 0.2 },
        { u: 0.96, v: 0.46, ru: 0.18, rv: 0.22 },
        { u: 0.06, v: 0.82, ru: 0.2, rv: 0.2 },
        { u: 0.44, v: 0.86, ru: 0.23, rv: 0.2 },
        { u: 0.8, v: 0.84, ru: 0.22, rv: 0.2 }
      ],
      [
        { u: 0.06, v: 0.12, ru: 0.2, rv: 0.2 },
        { u: 0.38, v: 0.16, ru: 0.22, rv: 0.2 },
        { u: 0.74, v: 0.12, ru: 0.24, rv: 0.2 },
        { u: 0.16, v: 0.5, ru: 0.21, rv: 0.21 },
        { u: 0.52, v: 0.44, ru: 0.23, rv: 0.2 },
        { u: 0.86, v: 0.54, ru: 0.22, rv: 0.21 },
        { u: 0.14, v: 0.86, ru: 0.22, rv: 0.2 },
        { u: 0.54, v: 0.82, ru: 0.22, rv: 0.2 },
        { u: 0.88, v: 0.84, ru: 0.2, rv: 0.2 }
      ]
    ];
    const stones = grids[variant % grids.length];
    stones.forEach((st, idx) => {
      const pTop = isoDiamondPoint(st.u - st.ru * 0.7, st.v - st.rv * 0.7);
      const pRight = isoDiamondPoint(st.u + st.ru * 0.7, st.v - st.rv * 0.7);
      const pBot = isoDiamondPoint(st.u + st.ru * 0.7, st.v + st.rv * 0.7);
      const pLeft = isoDiamondPoint(st.u - st.ru * 0.7, st.v + st.rv * 0.7);
      ctx2.fillStyle = "#524736";
      ctx2.beginPath();
      ctx2.moveTo(pTop.x, pTop.y + 1);
      ctx2.lineTo(pRight.x + 1, pRight.y + 1);
      ctx2.lineTo(pBot.x + 1, pBot.y + 1);
      ctx2.lineTo(pLeft.x, pLeft.y + 1);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = stoneColors[(idx + variant * 2) % stoneColors.length];
      ctx2.beginPath();
      ctx2.moveTo(pTop.x, pTop.y);
      ctx2.lineTo(pRight.x, pRight.y);
      ctx2.lineTo(pBot.x, pBot.y);
      ctx2.lineTo(pLeft.x, pLeft.y);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = "#c8ba9e";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(pLeft.x + 1, pLeft.y);
      ctx2.lineTo(pTop.x, pTop.y);
      ctx2.lineTo(pRight.x - 1, pRight.y);
      ctx2.stroke();
    });
    for (let i = 0; i < 6; i++) {
      const pt = isoDiamondPoint(0.1 + rand() * 0.8, 0.1 + rand() * 0.8);
      ctx2.fillStyle = i % 2 === 0 ? "#5b6c36" : "#465428";
      ctx2.fillRect(pt.x, pt.y, 2, 1);
    }
    ctx2.restore();
  }
  function drawGardenGrassVariant(ctx2, variant) {
    const rand = makeRng(509 + variant * 149);
    drawSlabThickness(ctx2, "#464e2b", "#353b20");
    fillIsoDiamondPixels(ctx2, 32, 0, "#4d5f2e");
    for (let i = 0; i < 12; i++) {
      const pt = isoDiamondPoint(0.1 + rand() * 0.8, 0.1 + rand() * 0.8);
      ctx2.fillStyle = i % 3 === 0 ? "#415226" : i % 3 === 1 ? "#5b6f36" : "#5e5239";
      ctx2.fillRect(pt.x - 2, pt.y - 1, 4, 2);
    }
    for (let i = 0; i < 36; i++) {
      const pt = isoDiamondPoint(0.06 + rand() * 0.88, 0.06 + rand() * 0.88);
      ctx2.fillStyle = i % 4 === 0 ? "#748b45" : i % 4 === 1 ? "#617739" : "#3b4a21";
      ctx2.fillRect(pt.x, pt.y, 1, 2);
      if (i % 3 === 0) {
        ctx2.fillRect(pt.x + 2, pt.y - 1, 1, 2);
      }
    }
    if (variant === 1 || variant === 3) {
      for (let i = 0; i < 3; i++) {
        const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
        ctx2.fillStyle = variant === 1 ? "#e2dac0" : "#9c86bd";
        ctx2.fillRect(pt.x, pt.y, 1, 1);
        ctx2.fillRect(pt.x + 1, pt.y + 1, 1, 1);
      }
    }
    for (let i = 0; i < 4; i++) {
      const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
      ctx2.fillStyle = "#2f3d1b";
      ctx2.fillRect(pt.x - 1, pt.y, 5, 2);
      ctx2.fillStyle = "#6d8a3e";
      ctx2.fillRect(pt.x, pt.y - 1, 1, 2);
      ctx2.fillRect(pt.x + 2, pt.y - 2, 1, 3);
      ctx2.fillStyle = "#8fa650";
      ctx2.fillRect(pt.x + 2, pt.y - 2, 1, 1);
    }
    if (variant === 2) {
      const pt = isoDiamondPoint(0.28 + rand() * 0.42, 0.28 + rand() * 0.42);
      ctx2.fillStyle = "rgba(206, 220, 232, 0.42)";
      ctx2.beginPath();
      ctx2.ellipse(pt.x, pt.y + 1, 5.5, 2.4, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "rgba(238, 244, 250, 0.55)";
      ctx2.beginPath();
      ctx2.ellipse(pt.x - 1, pt.y, 3.2, 1.4, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    if (variant === 3) {
      const pt = isoDiamondPoint(0.4 + rand() * 0.2, 0.4 + rand() * 0.2);
      ctx2.fillStyle = "#6b5638";
      ctx2.fillRect(pt.x - 3, pt.y, 7, 2);
      ctx2.fillStyle = "#85704c";
      ctx2.fillRect(pt.x - 2, pt.y, 3, 1);
      ctx2.fillStyle = "#a8a08c";
      ctx2.fillRect(pt.x + 2, pt.y + 1, 2, 1);
    }
  }
  function drawSoilFieldVariant(ctx2, variant) {
    const rand = makeRng(701 + variant * 173);
    drawSlabThickness(ctx2, "#473624", "#36281a");
    fillIsoDiamondPixels(ctx2, 32, 0, "#5c452e");
    ctx2.save();
    ctx2.beginPath();
    ctx2.moveTo(32, 0);
    ctx2.lineTo(64, 16);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(0, 16);
    ctx2.closePath();
    ctx2.clip();
    for (let s = 0; s < 4; s++) {
      const u0 = 0.125 + s * 0.25;
      const pA = isoDiamondPoint(u0, 0);
      const pMid = isoDiamondPoint(u0 + (rand() - 0.5) * 0.04, 0.5);
      const pB = isoDiamondPoint(u0, 1);
      ctx2.strokeStyle = "#42301f";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(pA.x, pA.y);
      ctx2.quadraticCurveTo(pMid.x, pMid.y, pB.x, pB.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#75593c";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(pA.x + 2, pA.y - 1);
      ctx2.quadraticCurveTo(pMid.x + 2, pMid.y - 1, pB.x + 2, pB.y - 1);
      ctx2.stroke();
    }
    if (variant === 1 || variant === 3) {
      const hPt = isoDiamondPoint(0.3 + rand() * 0.4, 0.3 + rand() * 0.4);
      ctx2.fillStyle = "rgba(42, 30, 18, 0.32)";
      ctx2.beginPath();
      ctx2.ellipse(hPt.x, hPt.y, 7, 3.2, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    for (let i = 0; i < 32; i++) {
      const pt = isoDiamondPoint(0.08 + rand() * 0.84, 0.08 + rand() * 0.84);
      ctx2.fillStyle = i % 6 === 0 ? "#94856c" : i % 3 === 0 ? "#3d2c1b" : "#785b3f";
      ctx2.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
    }
    if (variant === 2) {
      for (let b = 0; b < 3; b++) {
        const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
        ctx2.fillStyle = "#5c7d36";
        ctx2.fillRect(pt.x, pt.y - 1, 1, 2);
        ctx2.fillStyle = "#7ea34d";
        ctx2.fillRect(pt.x + 1, pt.y - 2, 1, 1);
      }
    }
    ctx2.restore();
  }
  function drawStrawStableVariant(ctx2, variant) {
    const rand = makeRng(881 + variant * 193);
    drawSlabThickness(ctx2, "#54432a", "#40321f");
    fillIsoDiamondPixels(ctx2, 32, 0, "#6a5235");
    ctx2.save();
    ctx2.beginPath();
    ctx2.moveTo(32, 0);
    ctx2.lineTo(64, 16);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(0, 16);
    ctx2.closePath();
    ctx2.clip();
    for (let i = 0; i < 6; i++) {
      const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
      ctx2.fillStyle = i % 2 === 0 ? "rgba(68, 49, 29, 0.45)" : "rgba(128, 99, 58, 0.35)";
      ctx2.beginPath();
      ctx2.ellipse(pt.x, pt.y, 5 + rand() * 4, 2.2 + rand() * 1.4, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    const strawColors = ["#c49d4b", "#d9b562", "#a6823b", "#8f6e30"];
    const strawCount = 40 + variant % 2 * 10;
    for (let i = 0; i < strawCount; i++) {
      const pt = isoDiamondPoint(0.04 + rand() * 0.92, 0.04 + rand() * 0.92);
      const angle = rand() < 0.5 ? 0.46 : -0.46;
      const len = 3 + rand() * 3.5;
      ctx2.strokeStyle = "rgba(42, 30, 16, 0.38)";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(pt.x, pt.y + 1);
      ctx2.lineTo(pt.x + Math.cos(angle) * len, pt.y + 1 + Math.sin(angle) * len);
      ctx2.stroke();
      ctx2.strokeStyle = strawColors[Math.floor(rand() * strawColors.length)];
      ctx2.beginPath();
      ctx2.moveTo(pt.x, pt.y);
      ctx2.lineTo(pt.x + Math.cos(angle) * len, pt.y + Math.sin(angle) * len);
      ctx2.stroke();
    }
    ctx2.restore();
  }
  function drawWarehouseSlabVariant(ctx2, variant) {
    const rand = makeRng(991 + variant * 211);
    drawSlabThickness(ctx2, "#6a5a44", "#4e4232");
    fillIsoDiamondPixels(ctx2, 32, 0, variant % 2 === 0 ? "#9a8a6e" : "#8f7f65");
    ctx2.fillStyle = variant % 2 === 0 ? "#a8966f" : "#a08e6a";
    ctx2.beginPath();
    ctx2.moveTo(32, 1);
    ctx2.lineTo(47, 8.5);
    ctx2.lineTo(32, 16);
    ctx2.lineTo(17, 8.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#85735a";
    ctx2.beginPath();
    ctx2.moveTo(32, 16);
    ctx2.lineTo(47, 23.5);
    ctx2.lineTo(32, 31);
    ctx2.lineTo(17, 23.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "rgba(74, 61, 44, 0.72)";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    if (variant === 0) {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(16, 24);
    } else if (variant === 1) {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(32, 16);
    } else if (variant === 2) {
      ctx2.moveTo(48, 8);
      ctx2.lineTo(16, 24);
    } else {
      ctx2.moveTo(20, 10);
      ctx2.lineTo(34, 17);
      ctx2.lineTo(38, 20);
    }
    ctx2.stroke();
    ctx2.strokeStyle = "rgba(208, 188, 142, 0.35)";
    ctx2.beginPath();
    ctx2.moveTo(4, 16);
    ctx2.lineTo(32, 2);
    ctx2.lineTo(60, 16);
    ctx2.stroke();
    for (let i = 0; i < 30; i++) {
      const pt = isoDiamondPoint(0.08 + rand() * 0.84, 0.08 + rand() * 0.84);
      ctx2.fillStyle = i % 3 === 0 ? "#c2ae84" : "#5e4f3c";
      ctx2.fillRect(pt.x, pt.y, 2, 1);
    }
    if (variant === 1 || variant === 3) {
      for (let i = 0; i < 12; i++) {
        const pt = isoDiamondPoint(0.2 + rand() * 0.6, 0.2 + rand() * 0.6);
        ctx2.fillStyle = "#bfb18e";
        ctx2.fillRect(pt.x, pt.y, 1, 1);
      }
    }
    const subTones = ["rgba(105, 92, 74, 0.42)", "rgba(84, 73, 58, 0.36)", "rgba(132, 118, 96, 0.32)"];
    for (let i = 0; i < 3; i++) {
      const pt = isoDiamondPoint(0.18 + rand() * 0.64, 0.18 + rand() * 0.64);
      ctx2.fillStyle = subTones[(i + variant) % subTones.length];
      ctx2.beginPath();
      ctx2.ellipse(pt.x, pt.y, 4.5, 2.1, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.fillStyle = "rgba(58, 68, 40, 0.48)";
    for (let i = 0; i < 3; i++) {
      const pt = isoDiamondPoint(0.12 + rand() * 0.76, 0.12 + rand() * 0.76);
      ctx2.fillRect(pt.x, pt.y, 2, 1);
    }
    if (variant === 1) {
      ctx2.strokeStyle = "rgba(45, 40, 34, 0.7)";
      ctx2.beginPath();
      ctx2.moveTo(24, 14);
      ctx2.lineTo(28, 17);
      ctx2.lineTo(31, 16);
      ctx2.lineTo(35, 19);
      ctx2.stroke();
    }
  }
  function drawIsoSlab(ctx2, opts) {
    drawSlabThickness(ctx2, opts.edgeLeft, opts.edgeRight);
    drawIsoDiamond(ctx2, 32, 0, opts.top, opts.grout);
    if (opts.checker || opts.terracotta) {
      const subFillA = opts.topDark;
      const subFillB = opts.topLight;
      const drawSub = (cx2, ty, color) => {
        ctx2.beginPath();
        ctx2.moveTo(cx2, ty);
        ctx2.lineTo(cx2 + 15, ty + 7.5);
        ctx2.lineTo(cx2, ty + 15);
        ctx2.lineTo(cx2 - 15, ty + 7.5);
        ctx2.closePath();
        ctx2.fillStyle = color;
        ctx2.fill();
      };
      drawSub(32, 1, subFillB);
      drawSub(32, 16, subFillB);
      drawSub(17, 8.5, subFillA);
      drawSub(47, 8.5, subFillA);
    }
    ctx2.strokeStyle = opts.topLight;
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(3, 16);
    ctx2.lineTo(32, 2);
    ctx2.lineTo(61, 16);
    ctx2.stroke();
    const layoutMode = Math.abs(opts.seed) % 4;
    ctx2.strokeStyle = opts.grout;
    ctx2.globalAlpha = 0.65;
    ctx2.beginPath();
    if (layoutMode === 0) {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(16, 24);
    } else if (layoutMode === 1) {
      ctx2.moveTo(16, 8);
      ctx2.lineTo(48, 24);
      ctx2.moveTo(48, 8);
      ctx2.lineTo(32, 16);
    } else if (layoutMode === 2) {
      ctx2.moveTo(48, 8);
      ctx2.lineTo(16, 24);
      ctx2.moveTo(32, 16);
      ctx2.lineTo(48, 24);
    } else {
      ctx2.moveTo(22, 11);
      ctx2.lineTo(31, 15);
      ctx2.lineTo(35, 19);
    }
    ctx2.stroke();
    ctx2.globalAlpha = 1;
    if (layoutMode === 2 || layoutMode === 3) {
      ctx2.fillStyle = layoutMode === 2 ? "rgba(20, 16, 12, 0.08)" : "rgba(255, 246, 224, 0.06)";
      ctx2.beginPath();
      ctx2.ellipse(layoutMode === 2 ? 26 : 38, 16, 9, 4.5, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    const rand = makeRng(opts.seed);
    for (let i = 0; i < 42; i++) {
      const u = rand();
      const v = rand();
      const px = Math.floor(32 + (u - v) * 28);
      const py = Math.floor(2 + (u + v) * 14);
      ctx2.fillStyle = opts.speckles[i % opts.speckles.length];
      ctx2.fillRect(px, py, i % 3 === 0 ? 2 : 1, 1);
    }
    if (opts.moss) {
      for (let i = 0; i < 16; i++) {
        const u = rand();
        const v = rand();
        const px = Math.floor(32 + (u - v) * 24);
        const py = Math.floor(4 + (u + v) * 12);
        ctx2.fillStyle = i % 2 === 0 ? "#66753b" : "#4a5a2c";
        ctx2.fillRect(px, py, 2, 2);
      }
    }
  }
  function drawTileAmbientOcclusion(ctx2, side) {
    ctx2.save();
    if (side === "ne") {
      ctx2.translate(64, 0);
      ctx2.scale(-1, 1);
    }
    const grad = ctx2.createLinearGradient(12, 6, 26, 20);
    grad.addColorStop(0, "rgba(14, 10, 7, 0.34)");
    grad.addColorStop(0.5, "rgba(14, 10, 7, 0.14)");
    grad.addColorStop(1, "rgba(14, 10, 7, 0)");
    ctx2.fillStyle = grad;
    ctx2.beginPath();
    ctx2.moveTo(0, 16);
    ctx2.lineTo(32, 0);
    ctx2.lineTo(42, 5);
    ctx2.lineTo(10, 21);
    ctx2.closePath();
    ctx2.fill();
    ctx2.restore();
  }
  function drawStoneThreshold(ctx2, axis) {
    ctx2.save();
    if (axis === "y") {
      ctx2.translate(64, 0);
      ctx2.scale(-1, 1);
    }
    for (let step = 0; step < 3; step++) {
      const ox = 10 + step * 7;
      const oy = 13 + step * 3.5;
      ctx2.strokeStyle = "#473c2e";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(ox + 1, oy + 1.5);
      ctx2.lineTo(ox + 23, oy - 9.5);
      ctx2.stroke();
      ctx2.strokeStyle = "#d4c5a8";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(ox, oy);
      ctx2.lineTo(ox + 22, oy - 11);
      ctx2.stroke();
      ctx2.fillStyle = "#e5d8bc";
      ctx2.fillRect(ox + 8, oy - 5, 5, 1);
    }
    ctx2.restore();
  }
  var WALL_THICK_HALF = 0.28;
  var WALL_HEIGHT = 84;
  function isoWallPt(u, v, z2) {
    return {
      x: 32 + (u - v) * 32,
      y: 84 + (u + v) * 16 - z2
    };
  }
  function fillIsoQuad(ctx2, p0, p1, p2, p3, color) {
    ctx2.beginPath();
    ctx2.moveTo(p0.x, p0.y);
    ctx2.lineTo(p1.x, p1.y);
    ctx2.lineTo(p2.x, p2.y);
    ctx2.lineTo(p3.x, p3.y);
    ctx2.closePath();
    ctx2.fillStyle = color;
    ctx2.fill();
  }
  function wallFacePt(face2, t, fixed, z2) {
    const p = face2 === "L" ? isoWallPt(t, fixed, z2) : isoWallPt(fixed, t, z2);
    return { x: Math.round(p.x), y: Math.round(p.y) };
  }
  function drawWallFaceDecor(ctx2, rand, u0, u1, v0, v1, z0, z1, plastered, variant) {
    const faces = [
      { face: "L", a: u0, b: u1, fixed: v1, lit: true },
      { face: "R", a: v0, b: v1, fixed: u1, lit: false }
    ];
    const zLo = z0 + (z0 === 0 ? 5 : 1);
    const zHi = z1 - (z1 >= WALL_HEIGHT - 1 ? 8 : 1);
    if (zHi - zLo < 6) return;
    for (const f of faces) {
      const span = f.b - f.a;
      if (span < 0.08) continue;
      const pxSpan = Math.max(2, Math.round(span * 32));
      const grains = Math.round(pxSpan * 0.9);
      for (let i = 0; i < grains; i++) {
        const t = f.a + rand() * span;
        const z2 = zLo + rand() * (zHi - zLo);
        const p = wallFacePt(f.face, t, f.fixed, z2);
        const k = rand();
        ctx2.fillStyle = f.lit ? k < 0.4 ? "#b9aa89" : k < 0.8 ? "#5e5240" : "#9c8c6c" : k < 0.4 ? "#7d705a" : k < 0.8 ? "#3a3226" : "#665a47";
        ctx2.fillRect(p.x, p.y, 1, 1);
      }
      const streaks = Math.max(1, Math.round(pxSpan / 10));
      for (let i = 0; i < streaks; i++) {
        const t = f.a + (0.08 + rand() * 0.84) * span;
        const len = 6 + Math.floor(rand() * 16);
        const zTop = zHi - rand() * 3;
        const p = wallFacePt(f.face, t, f.fixed, zTop);
        ctx2.fillStyle = plastered ? "rgba(88, 78, 58, 0.45)" : f.lit ? "rgba(40, 34, 24, 0.40)" : "rgba(22, 18, 12, 0.42)";
        ctx2.fillRect(p.x, p.y, 1, len);
        if (rand() < 0.45) {
          ctx2.fillStyle = "rgba(78, 96, 44, 0.55)";
          ctx2.fillRect(p.x, p.y, 1, Math.max(2, Math.floor(len * 0.4)));
        }
      }
      if (z0 === 0) {
        const bands = [
          [5, 9, "rgba(24, 20, 12, 0.20)"],
          [9, 13, "rgba(24, 20, 12, 0.12)"],
          [13, 17, "rgba(24, 20, 12, 0.06)"]
        ];
        for (const [za, zb, col] of bands) {
          for (let c = 0; c < pxSpan; c++) {
            const t = f.a + (c + 0.5) / 32;
            const p = wallFacePt(f.face, t, f.fixed, za);
            ctx2.fillStyle = col;
            ctx2.fillRect(p.x, p.y - (zb - za), 1, zb - za);
          }
        }
      }
      const wantPatch = variant % 2 === 1 ? rand() < 0.55 : rand() < 0.22;
      if (wantPatch && !plastered) {
        const wPx = 8 + Math.floor(rand() * 7);
        if (wPx + 4 <= pxSpan) {
          const tStart = f.a + (2 + rand() * (pxSpan - wPx - 4)) / 32;
          const zBase = zLo + 8 + rand() * Math.max(1, zHi - zLo - 30);
          const profile = [];
          let h = 6 + Math.floor(rand() * 4);
          for (let c = 0; c < wPx; c++) {
            h += Math.floor(rand() * 3) - 1;
            const edge = Math.min(c, wPx - 1 - c);
            profile.push(Math.max(2, Math.min(h, 4 + edge * 2)));
          }
          for (let c = 0; c < wPx; c++) {
            const t = tStart + c / 32;
            const hh = profile[c];
            const p = wallFacePt(f.face, t, f.fixed, zBase);
            ctx2.fillStyle = f.lit ? "rgba(30, 24, 16, 0.55)" : "rgba(14, 11, 7, 0.55)";
            ctx2.fillRect(p.x, p.y - hh + 1, 1, hh + 1);
            ctx2.fillStyle = f.lit ? "#b8a684" : "#8f836a";
            ctx2.fillRect(p.x, p.y - hh, 1, hh);
            ctx2.fillStyle = f.lit ? "#cdbc98" : "#a09478";
            ctx2.fillRect(p.x, p.y - hh, 1, Math.max(1, Math.floor(hh / 3)));
            if (c % 3 === 1) {
              ctx2.fillStyle = f.lit ? "#8f7e5e" : "#6f6450";
              ctx2.fillRect(p.x, p.y - Math.floor(hh / 2), 1, 1);
            }
            if (c % 4 === 0 && zBase < 40) {
              ctx2.fillStyle = "rgba(76, 94, 42, 0.7)";
              ctx2.fillRect(p.x, p.y - 1, 1, 2);
            }
          }
        }
      }
    }
  }
  function drawIsoWallPrism(ctx2, u0, u1, v0, v1, z0, z1, opts) {
    const plastered = opts.plastered ?? false;
    const variant = opts.variant ?? 0;
    const drawTop = opts.drawTop ?? true;
    const drawAO = opts.drawAO ?? z0 === 0;
    const drawCornice = opts.drawCornice ?? z1 >= WALL_HEIGHT - 1;
    const rand = makeRng((plastered ? 901 : 503) + variant * 137 + Math.round((u0 * 17 + v0 * 31) * 10));
    if (drawAO) {
      const pad = 0.05;
      fillIsoQuad(
        ctx2,
        isoWallPt(Math.max(0, u0 - pad), Math.max(0, v0 - pad), 0),
        isoWallPt(Math.min(1, u1 + pad), Math.max(0, v0 - pad), 0),
        isoWallPt(Math.min(1, u1 + pad), Math.min(1, v1 + pad), 0),
        isoWallPt(Math.max(0, u0 - pad), Math.min(1, v1 + pad), 0),
        "rgba(18, 13, 9, 0.34)"
      );
    }
    const flTL = isoWallPt(u0, v1, z1);
    const flTR = isoWallPt(u1, v1, z1);
    const flBR = isoWallPt(u1, v1, z0);
    const flBL = isoWallPt(u0, v1, z0);
    fillIsoQuad(ctx2, flTL, flTR, flBR, flBL, plastered ? "#c8bea8" : "#85775e");
    const frTL = isoWallPt(u1, v0, z1);
    const frTR = isoWallPt(u1, v1, z1);
    const frBR = isoWallPt(u1, v1, z0);
    const frBL = isoWallPt(u1, v0, z0);
    fillIsoQuad(ctx2, frTL, frTR, frBR, frBL, plastered ? "#9c927d" : "#594e3c");
    if (plastered) {
      const plinthTop = Math.min(z1, 24);
      if (z0 < plinthTop) {
        fillIsoQuad(
          ctx2,
          isoWallPt(u0, v1, plinthTop),
          isoWallPt(u1, v1, plinthTop),
          flBR,
          flBL,
          "#7e7159"
        );
        fillIsoQuad(
          ctx2,
          isoWallPt(u1, v0, plinthTop),
          isoWallPt(u1, v1, plinthTop),
          frBR,
          frBL,
          "#574c3b"
        );
        ctx2.strokeStyle = "#473e30";
        ctx2.lineWidth = 1;
        const pA = isoWallPt(u0, v1, plinthTop);
        const pB = isoWallPt(u1, v1, plinthTop);
        const pC = isoWallPt(u1, v0, plinthTop);
        ctx2.beginPath();
        ctx2.moveTo(pA.x, pA.y);
        ctx2.lineTo(pB.x, pB.y);
        ctx2.lineTo(pC.x, pC.y);
        ctx2.stroke();
      }
      const spanU = Math.max(0.1, u1 - u0);
      const spanV = Math.max(0.1, v1 - v0);
      const chipCount = Math.max(3, Math.round(12 * (spanU + spanV)));
      for (let i = 0; i < chipCount; i++) {
        const z2 = z0 + 26 + rand() * Math.max(4, z1 - z0 - 34);
        if (z2 >= z1 - 6) continue;
        if (i % 2 === 0 && spanU > 0.15) {
          const pu = u0 + 0.06 + rand() * (spanU - 0.12);
          const pt = isoWallPt(pu, v1, z2);
          ctx2.fillStyle = "#b0a48b";
          ctx2.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
        } else if (spanV > 0.15) {
          const pv = v0 + 0.06 + rand() * (spanV - 0.12);
          const pt = isoWallPt(u1, pv, z2);
          ctx2.fillStyle = "#877c66";
          ctx2.fillRect(Math.round(pt.x), Math.round(pt.y), 3, 2);
        }
      }
    } else {
      const leftTones = ["#948569", "#87785e", "#9e8f72", "#7d6f56"];
      const rightTones = ["#635744", "#584d3c", "#6c5f4a", "#4f4536"];
      const courseH = 10;
      const minRow = Math.floor(z0 / courseH);
      const maxRow = Math.ceil(z1 / courseH);
      for (let row = minRow; row < maxRow; row++) {
        const rz0 = Math.max(z0, row * courseH);
        const rz1 = Math.min(z1, (row + 1) * courseH);
        if (rz1 - rz0 < 2) continue;
        const segU = row % 2 === 0 ? [0, 0.34, 0.68, 1] : [0, 0.2, 0.52, 0.82, 1];
        for (let b = 0; b < segU.length - 1; b++) {
          const bu0 = Math.max(u0, segU[b]);
          const bu1 = Math.min(u1, segU[b + 1]);
          if (bu1 - bu0 < 0.04) continue;
          const col = leftTones[(row * 3 + b + variant) % leftTones.length];
          fillIsoQuad(
            ctx2,
            isoWallPt(bu0, v1, rz1),
            isoWallPt(bu1, v1, rz1),
            isoWallPt(bu1, v1, rz0),
            isoWallPt(bu0, v1, rz0),
            col
          );
          const hlA = isoWallPt(bu0 + 0.02, v1, rz1 - 1);
          const hlB = isoWallPt(bu1 - 0.02, v1, rz1 - 1);
          ctx2.strokeStyle = "#b0a081";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(hlA.x, hlA.y);
          ctx2.lineTo(hlB.x, hlB.y);
          ctx2.stroke();
          if (bu1 < u1 - 0.01) {
            const jT = isoWallPt(bu1, v1, rz1);
            const jB = isoWallPt(bu1, v1, rz0);
            ctx2.strokeStyle = "#383024";
            ctx2.beginPath();
            ctx2.moveTo(jT.x, jT.y);
            ctx2.lineTo(jB.x, jB.y);
            ctx2.stroke();
          }
        }
        const segV = row % 2 === 0 ? [0, 0.34, 0.68, 1] : [0, 0.22, 0.54, 0.84, 1];
        for (let b = 0; b < segV.length - 1; b++) {
          const bv0 = Math.max(v0, segV[b]);
          const bv1 = Math.min(v1, segV[b + 1]);
          if (bv1 - bv0 < 0.04) continue;
          const col = rightTones[(row * 5 + b + variant) % rightTones.length];
          fillIsoQuad(
            ctx2,
            isoWallPt(u1, bv0, rz1),
            isoWallPt(u1, bv1, rz1),
            isoWallPt(u1, bv1, rz0),
            isoWallPt(u1, bv0, rz0),
            col
          );
          const hlA = isoWallPt(u1, bv0 + 0.02, rz1 - 1);
          const hlB = isoWallPt(u1, bv1 - 0.02, rz1 - 1);
          ctx2.strokeStyle = "#756752";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(hlA.x, hlA.y);
          ctx2.lineTo(hlB.x, hlB.y);
          ctx2.stroke();
          if (bv1 < v1 - 0.01) {
            const jT = isoWallPt(u1, bv1, rz1);
            const jB = isoWallPt(u1, bv1, rz0);
            ctx2.strokeStyle = "#2d261c";
            ctx2.beginPath();
            ctx2.moveTo(jT.x, jT.y);
            ctx2.lineTo(jB.x, jB.y);
            ctx2.stroke();
          }
        }
        if (rz1 < z1 - 1) {
          const mL = isoWallPt(u0, v1, rz1);
          const mM = isoWallPt(u1, v1, rz1);
          const mR = isoWallPt(u1, v0, rz1);
          ctx2.strokeStyle = "#383024";
          ctx2.lineWidth = 1;
          ctx2.beginPath();
          ctx2.moveTo(mL.x, mL.y);
          ctx2.lineTo(mM.x, mM.y);
          ctx2.lineTo(mR.x, mR.y);
          ctx2.stroke();
        }
      }
      if (z0 === 0) {
        const mossN = variant === 1 ? 10 : 5;
        for (let i = 0; i < mossN; i++) {
          const lift = 1 + Math.floor(rand() * 11);
          const pt = i % 2 === 0 ? isoWallPt(u0 + rand() * (u1 - u0), v1, lift) : isoWallPt(u1, v0 + rand() * (v1 - v0), lift);
          ctx2.fillStyle = i % 3 === 0 ? "#5c6b39" : "#434f28";
          ctx2.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
        }
      }
    }
    drawWallFaceDecor(ctx2, rand, u0, u1, v0, v1, z0, z1, plastered, variant);
    if (z0 === 0) {
      fillIsoQuad(
        ctx2,
        isoWallPt(u0, v1, 4),
        isoWallPt(u1, v1, 4),
        flBR,
        flBL,
        "rgba(18, 13, 9, 0.36)"
      );
      fillIsoQuad(
        ctx2,
        isoWallPt(u1, v0, 4),
        isoWallPt(u1, v1, 4),
        frBR,
        frBL,
        "rgba(18, 13, 9, 0.38)"
      );
    }
    if (drawCornice) {
      fillIsoQuad(
        ctx2,
        isoWallPt(u0, v1, z1 - 4),
        isoWallPt(u1, v1, z1 - 4),
        isoWallPt(u1, v1, z1 - 7),
        isoWallPt(u0, v1, z1 - 7),
        "rgba(18, 13, 9, 0.32)"
      );
      fillIsoQuad(
        ctx2,
        isoWallPt(u1, v0, z1 - 4),
        isoWallPt(u1, v1, z1 - 4),
        isoWallPt(u1, v1, z1 - 7),
        isoWallPt(u1, v0, z1 - 7),
        "rgba(18, 13, 9, 0.32)"
      );
      fillIsoQuad(
        ctx2,
        flTL,
        flTR,
        isoWallPt(u1, v1, z1 - 4),
        isoWallPt(u0, v1, z1 - 4),
        plastered ? "#b0a48c" : "#a6977b"
      );
      fillIsoQuad(
        ctx2,
        frTL,
        frTR,
        isoWallPt(u1, v1, z1 - 4),
        isoWallPt(u1, v0, z1 - 4),
        plastered ? "#877d69" : "#736751"
      );
    }
    if (drawTop) {
      const t0 = isoWallPt(u0, v0, z1);
      const t1 = isoWallPt(u1, v0, z1);
      const t2 = isoWallPt(u1, v1, z1);
      const t3 = isoWallPt(u0, v1, z1);
      fillIsoQuad(ctx2, t0, t1, t2, t3, plastered ? "#bfb49c" : "#b2a488");
      ctx2.strokeStyle = plastered ? "#dcd3be" : "#cfc2a6";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(t3.x, t3.y);
      ctx2.lineTo(t0.x, t0.y);
      ctx2.lineTo(t1.x, t1.y);
      ctx2.stroke();
      ctx2.strokeStyle = plastered ? "#8c826e" : "#786b54";
      ctx2.beginPath();
      ctx2.moveTo(t1.x, t1.y);
      ctx2.lineTo(t2.x, t2.y);
      ctx2.lineTo(t3.x, t3.y);
      ctx2.stroke();
      if (u1 - u0 > 0.45) {
        const m0 = isoWallPt((u0 + u1) * 0.5, v0, z1);
        const m1 = isoWallPt((u0 + u1) * 0.5, v1, z1);
        ctx2.strokeStyle = "rgba(60, 52, 40, 0.38)";
        ctx2.beginPath();
        ctx2.moveTo(m0.x, m0.y);
        ctx2.lineTo(m1.x, m1.y);
        ctx2.stroke();
      } else if (v1 - v0 > 0.45) {
        const m0 = isoWallPt(u0, (v0 + v1) * 0.5, z1);
        const m1 = isoWallPt(u1, (v0 + v1) * 0.5, z1);
        ctx2.strokeStyle = "rgba(60, 52, 40, 0.38)";
        ctx2.beginPath();
        ctx2.moveTo(m0.x, m0.y);
        ctx2.lineTo(m1.x, m1.y);
        ctx2.stroke();
      }
    }
  }
  function drawAutoTiledWall(ctx2, mask, plastered, variant = 0) {
    const a = 0.5 - WALL_THICK_HALF;
    const b = 0.5 + WALL_THICK_HALF;
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;
    if ((hasE || hasW) && !hasN && !hasS) {
      const u0 = hasW ? 0 : a;
      const u1 = hasE ? 1 : b;
      drawIsoWallPrism(ctx2, u0, u1, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: true });
      ctx2.strokeStyle = "#d6cab0";
      ctx2.lineWidth = 1;
      const nL = isoWallPt(u0, a, WALL_HEIGHT);
      const nR = isoWallPt(u1, a, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(nL.x, nL.y);
      ctx2.lineTo(nR.x, nR.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#524838";
      const sL = isoWallPt(u0, b, WALL_HEIGHT);
      const sR = isoWallPt(u1, b, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(sL.x, sL.y);
      ctx2.lineTo(sR.x, sR.y);
      ctx2.stroke();
      return;
    }
    if ((hasN || hasS) && !hasE && !hasW) {
      const v0 = hasN ? 0 : a;
      const v1 = hasS ? 1 : b;
      drawIsoWallPrism(ctx2, a, b, v0, v1, 0, WALL_HEIGHT, { plastered, variant, drawTop: true });
      ctx2.strokeStyle = "#d6cab0";
      ctx2.lineWidth = 1;
      const wT = isoWallPt(a, v0, WALL_HEIGHT);
      const wB = isoWallPt(a, v1, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(wT.x, wT.y);
      ctx2.lineTo(wB.x, wB.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#524838";
      const eT = isoWallPt(b, v0, WALL_HEIGHT);
      const eB = isoWallPt(b, v1, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(eT.x, eT.y);
      ctx2.lineTo(eB.x, eB.y);
      ctx2.stroke();
      return;
    }
    if (hasN) drawIsoWallPrism(ctx2, a, b, 0, a, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
    if (hasW) drawIsoWallPrism(ctx2, 0, a, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
    drawIsoWallPrism(ctx2, a, b, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
    if (hasE) drawIsoWallPrism(ctx2, b, 1, a, b, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
    if (hasS) drawIsoWallPrism(ctx2, a, b, b, 1, 0, WALL_HEIGHT, { plastered, variant, drawTop: false });
    const topCol = plastered ? "#bfb49c" : "#b2a488";
    if (hasN) fillIsoQuad(ctx2, isoWallPt(a, 0, WALL_HEIGHT), isoWallPt(b, 0, WALL_HEIGHT), isoWallPt(b, a, WALL_HEIGHT), isoWallPt(a, a, WALL_HEIGHT), topCol);
    if (hasW) fillIsoQuad(ctx2, isoWallPt(0, a, WALL_HEIGHT), isoWallPt(a, a, WALL_HEIGHT), isoWallPt(a, b, WALL_HEIGHT), isoWallPt(0, b, WALL_HEIGHT), topCol);
    fillIsoQuad(ctx2, isoWallPt(a, a, WALL_HEIGHT), isoWallPt(b, a, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), isoWallPt(a, b, WALL_HEIGHT), topCol);
    if (hasE) fillIsoQuad(ctx2, isoWallPt(b, a, WALL_HEIGHT), isoWallPt(1, a, WALL_HEIGHT), isoWallPt(1, b, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), topCol);
    if (hasS) fillIsoQuad(ctx2, isoWallPt(a, b, WALL_HEIGHT), isoWallPt(b, b, WALL_HEIGHT), isoWallPt(b, 1, WALL_HEIGHT), isoWallPt(a, 1, WALL_HEIGHT), topCol);
    ctx2.strokeStyle = "#d6cab0";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    if (!hasN) {
      const p1 = isoWallPt(a, a, WALL_HEIGHT);
      const p2 = isoWallPt(b, a, WALL_HEIGHT);
      ctx2.moveTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
    }
    if (!hasW) {
      const p1 = isoWallPt(a, a, WALL_HEIGHT);
      const p2 = isoWallPt(a, b, WALL_HEIGHT);
      ctx2.moveTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
    }
    if (hasW) {
      const p1 = isoWallPt(0, a, WALL_HEIGHT);
      const p2 = isoWallPt(a, a, WALL_HEIGHT);
      ctx2.moveTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
    }
    if (hasE) {
      const p1 = isoWallPt(b, a, WALL_HEIGHT);
      const p2 = isoWallPt(1, a, WALL_HEIGHT);
      ctx2.moveTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
    }
    if (hasN) {
      const p1 = isoWallPt(a, 0, WALL_HEIGHT);
      const p2 = isoWallPt(a, a, WALL_HEIGHT);
      ctx2.moveTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
    }
    ctx2.stroke();
  }
  function drawLibraryCarpetVariant(ctx2, variant) {
    const rand = makeRng(211 + variant * 83);
    drawSlabThickness(ctx2, "#4f191d", "#3b1215");
    fillIsoDiamondPixels(ctx2, 32, 0, "#78252c");
    const motifs = [
      { u: 0.5, v: 0.5 },
      { u: 0.25, v: 0.25 },
      { u: 0.75, v: 0.25 },
      { u: 0.25, v: 0.75 },
      { u: 0.75, v: 0.75 }
    ];
    for (const m of motifs) {
      const pt = isoDiamondPoint(m.u, m.v);
      ctx2.fillStyle = "#631c22";
      ctx2.fillRect(pt.x - 3, pt.y - 1, 6, 3);
      ctx2.fillStyle = "#8f323a";
      ctx2.fillRect(pt.x - 2, pt.y, 4, 1);
    }
    const c = isoDiamondPoint(0.5, 0.5);
    ctx2.fillStyle = "#c49645";
    ctx2.fillRect(c.x - 1, c.y, 2, 1);
    if (variant % 2 === 0) {
      ctx2.fillStyle = "#e0ba67";
      ctx2.fillRect(c.x, c.y - 1, 1, 3);
    }
    for (let i = 0; i < 42; i++) {
      const pt = isoDiamondPoint(0.05 + rand() * 0.9, 0.05 + rand() * 0.9);
      ctx2.fillStyle = i % 3 === 0 ? "#641d23" : i % 3 === 1 ? "#8c3139" : "#702229";
      ctx2.fillRect(pt.x, pt.y, i % 4 === 0 ? 2 : 1, 1);
    }
  }
  function drawIsoDoor(ctx2, axis, mode, plastered = false) {
    const a = 0.5 - WALL_THICK_HALF;
    const b = 0.5 + WALL_THICK_HALF;
    const impostZ = 34;
    const wallBaseCol = plastered ? axis === "x" ? "#c8bea8" : "#9c927d" : axis === "x" ? "#85775e" : "#594e3c";
    const intradosCol = "#382f23";
    const drawOakLeaf = (u0, u1, v0, v1) => {
      const leafMain = plastered ? "#274736" : "#694225";
      const leafShade = plastered ? "#1b3326" : "#472c18";
      const leafTop = plastered ? "#345c46" : "#7d502e";
      fillIsoQuad(ctx2, isoWallPt(u0, v1, 38), isoWallPt(u1, v1, 38), isoWallPt(u1, v1, 2), isoWallPt(u0, v1, 2), leafMain);
      fillIsoQuad(ctx2, isoWallPt(u1, v0, 38), isoWallPt(u1, v1, 38), isoWallPt(u1, v1, 2), isoWallPt(u1, v0, 2), leafShade);
      fillIsoQuad(ctx2, isoWallPt(u0, v0, 38), isoWallPt(u1, v0, 38), isoWallPt(u1, v1, 38), isoWallPt(u0, v1, 38), leafTop);
      ctx2.strokeStyle = "#181a1f";
      ctx2.lineWidth = 1.5;
      for (const hz of [11, 23, 33]) {
        const hA = isoWallPt(u1, v0 + 0.03, hz);
        const hB = isoWallPt(u1, v1 - 0.03, hz);
        ctx2.beginPath();
        ctx2.moveTo(hA.x, hA.y);
        ctx2.lineTo(hB.x, hB.y);
        ctx2.stroke();
      }
    };
    const sampleArch = (uStart, uEnd, t0, t1, rise, steps) => {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const t = t0 + (t1 - t0) * f;
        const u = uStart + (uEnd - uStart) * f;
        const z2 = impostZ + rise * Math.sin(Math.PI * t);
        pts.push({ u, z: z2 });
      }
      return pts;
    };
    if (axis === "x") {
      const hasStartJamb = mode === "single" || mode === "start";
      const hasEndJamb = mode === "single" || mode === "end";
      if (hasStartJamb) {
        drawIsoWallPrism(ctx2, 0, 0.16, a, b, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
        drawOakLeaf(0.16, 0.23, 0.08, 0.48);
      }
      if (hasEndJamb) {
        if (mode === "end") {
          drawOakLeaf(0.77, 0.84, 0.08, 0.48);
        }
        drawIsoWallPrism(ctx2, 0.84, 1, a, b, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
      }
      const archPts = mode === "single" ? sampleArch(0.16, 0.84, 0, 1, 16, 10) : mode === "start" ? sampleArch(0.16, 1, 0, 0.5, 18, 8) : mode === "end" ? sampleArch(0, 0.84, 0.5, 1, 18, 8) : [{ u: 0, z: 52 }, { u: 1, z: 52 }];
      for (let i = 0; i < archPts.length - 1; i++) {
        const p0 = archPts[i];
        const p1 = archPts[i + 1];
        fillIsoQuad(
          ctx2,
          isoWallPt(p0.u, a, p0.z),
          isoWallPt(p1.u, a, p1.z),
          isoWallPt(p1.u, b, p1.z),
          isoWallPt(p0.u, b, p0.z),
          intradosCol
        );
      }
      ctx2.beginPath();
      const topL = isoWallPt(0, b, WALL_HEIGHT);
      const topR = isoWallPt(1, b, WALL_HEIGHT);
      ctx2.moveTo(topL.x, topL.y);
      ctx2.lineTo(topR.x, topR.y);
      if (hasEndJamb) {
        const jR = isoWallPt(1, b, impostZ);
        ctx2.lineTo(jR.x, jR.y);
      }
      for (let i = archPts.length - 1; i >= 0; i--) {
        const pt = isoWallPt(archPts[i].u, b, archPts[i].z);
        ctx2.lineTo(pt.x, pt.y);
      }
      if (hasStartJamb) {
        const jL = isoWallPt(0, b, impostZ);
        ctx2.lineTo(jL.x, jL.y);
      }
      ctx2.closePath();
      ctx2.fillStyle = wallBaseCol;
      ctx2.fill();
      for (let i = 0; i < archPts.length - 1; i++) {
        const p0 = archPts[i];
        const p1 = archPts[i + 1];
        const col = i % 2 === 0 ? "#b5a689" : "#7b6e57";
        fillIsoQuad(
          ctx2,
          isoWallPt(p0.u, b, p0.z + 4),
          isoWallPt(p1.u, b, p1.z + 4),
          isoWallPt(p1.u, b, p1.z),
          isoWallPt(p0.u, b, p0.z),
          col
        );
      }
      drawIsoWallPrism(ctx2, 0, 1, a, b, 64, WALL_HEIGHT, {
        plastered,
        variant: 0,
        drawTop: true,
        drawAO: false,
        drawCornice: true
      });
      ctx2.strokeStyle = "#383024";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      archPts.forEach((p, idx) => {
        const sp = isoWallPt(p.u, b, p.z);
        if (idx === 0) ctx2.moveTo(sp.x, sp.y);
        else ctx2.lineTo(sp.x, sp.y);
      });
      ctx2.stroke();
      ctx2.strokeStyle = "#d6cab0";
      const nL = isoWallPt(0, a, WALL_HEIGHT);
      const nR = isoWallPt(1, a, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(nL.x, nL.y);
      ctx2.lineTo(nR.x, nR.y);
      ctx2.stroke();
    } else {
      const hasStartJamb = mode === "single" || mode === "start";
      const hasEndJamb = mode === "single" || mode === "end";
      if (hasStartJamb) {
        drawIsoWallPrism(ctx2, a, b, 0, 0.16, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
        drawOakLeaf(0.08, 0.48, 0.16, 0.23);
      }
      if (hasEndJamb) {
        if (mode === "end") {
          drawOakLeaf(0.08, 0.48, 0.77, 0.84);
        }
        drawIsoWallPrism(ctx2, a, b, 0.84, 1, 0, impostZ, { plastered, variant: 0, drawTop: false, drawCornice: false });
      }
      const archPts = mode === "single" ? sampleArch(0.16, 0.84, 0, 1, 16, 10) : mode === "start" ? sampleArch(0.16, 1, 0, 0.5, 18, 8) : mode === "end" ? sampleArch(0, 0.84, 0.5, 1, 18, 8) : [{ u: 0, z: 52 }, { u: 1, z: 52 }];
      for (let i = 0; i < archPts.length - 1; i++) {
        const p0 = archPts[i];
        const p1 = archPts[i + 1];
        fillIsoQuad(
          ctx2,
          isoWallPt(a, p0.u, p0.z),
          isoWallPt(a, p1.u, p1.z),
          isoWallPt(b, p1.u, p1.z),
          isoWallPt(b, p0.u, p0.z),
          intradosCol
        );
      }
      ctx2.beginPath();
      const topL = isoWallPt(b, 0, WALL_HEIGHT);
      const topR = isoWallPt(b, 1, WALL_HEIGHT);
      ctx2.moveTo(topL.x, topL.y);
      ctx2.lineTo(topR.x, topR.y);
      if (hasEndJamb) {
        const jR = isoWallPt(b, 1, impostZ);
        ctx2.lineTo(jR.x, jR.y);
      }
      for (let i = archPts.length - 1; i >= 0; i--) {
        const pt = isoWallPt(b, archPts[i].u, archPts[i].z);
        ctx2.lineTo(pt.x, pt.y);
      }
      if (hasStartJamb) {
        const jL = isoWallPt(b, 0, impostZ);
        ctx2.lineTo(jL.x, jL.y);
      }
      ctx2.closePath();
      ctx2.fillStyle = wallBaseCol;
      ctx2.fill();
      for (let i = 0; i < archPts.length - 1; i++) {
        const p0 = archPts[i];
        const p1 = archPts[i + 1];
        const col = i % 2 === 0 ? "#85775e" : "#4f4536";
        fillIsoQuad(
          ctx2,
          isoWallPt(b, p0.u, p0.z + 4),
          isoWallPt(b, p1.u, p1.z + 4),
          isoWallPt(b, p1.u, p1.z),
          isoWallPt(b, p0.u, p0.z),
          col
        );
      }
      drawIsoWallPrism(ctx2, a, b, 0, 1, 64, WALL_HEIGHT, {
        plastered,
        variant: 0,
        drawTop: true,
        drawAO: false,
        drawCornice: true
      });
      ctx2.strokeStyle = "#2d261c";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      archPts.forEach((p, idx) => {
        const sp = isoWallPt(b, p.u, p.z);
        if (idx === 0) ctx2.moveTo(sp.x, sp.y);
        else ctx2.lineTo(sp.x, sp.y);
      });
      ctx2.stroke();
      ctx2.strokeStyle = "#d6cab0";
      const wT = isoWallPt(a, 0, WALL_HEIGHT);
      const wB = isoWallPt(a, 1, WALL_HEIGHT);
      ctx2.beginPath();
      ctx2.moveTo(wT.x, wT.y);
      ctx2.lineTo(wB.x, wB.y);
      ctx2.stroke();
    }
  }
  var CLOISTER_A = 0.3125;
  var CLOISTER_B = 0.6875;
  var CLOISTER_PARAPET_H = 16;
  var CLOISTER_COL_Z = 44;
  var CLOISTER_WALL_H = 70;
  function cloisterPt(u, v, z2) {
    return {
      x: 32 + (u - v) * 32,
      y: 72 + (u + v) * 16 - z2
    };
  }
  function drawCloisterColumnAt(ctx2, u, v, zBot, zTop, radius = 3.5) {
    const bot = cloisterPt(u, v, zBot);
    const top = cloisterPt(u, v, zTop);
    const cx2 = Math.round(bot.x);
    const by = Math.round(bot.y);
    const ty = Math.round(top.y);
    const h = Math.max(8, by - ty);
    const r = Math.round(radius);
    const drawIsoCap = (cy2, rx, ry, thick, topC, leftC, rightC) => {
      ctx2.beginPath();
      ctx2.moveTo(cx2, cy2 - ry);
      ctx2.lineTo(cx2 + rx, cy2);
      ctx2.lineTo(cx2, cy2 + ry);
      ctx2.lineTo(cx2 - rx, cy2);
      ctx2.closePath();
      ctx2.fillStyle = topC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(cx2 - rx, cy2);
      ctx2.lineTo(cx2, cy2 + ry);
      ctx2.lineTo(cx2, cy2 + ry + thick);
      ctx2.lineTo(cx2 - rx, cy2 + thick);
      ctx2.closePath();
      ctx2.fillStyle = leftC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(cx2, cy2 + ry);
      ctx2.lineTo(cx2 + rx, cy2);
      ctx2.lineTo(cx2 + rx, cy2 + thick);
      ctx2.lineTo(cx2, cy2 + ry + thick);
      ctx2.closePath();
      ctx2.fillStyle = rightC;
      ctx2.fill();
    };
    drawIsoCap(by - 2, r + 2.5, (r + 2.5) * 0.5, 2.5, "#b5a584", "#85775c", "#574e3c");
    const fGrad = ctx2.createLinearGradient(cx2 - r, 0, cx2 + r, 0);
    fGrad.addColorStop(0, "#787266");
    fGrad.addColorStop(0.28, "#e3ddd0");
    fGrad.addColorStop(0.65, "#999284");
    fGrad.addColorStop(1, "#4a453c");
    ctx2.fillStyle = fGrad;
    ctx2.fillRect(cx2 - r, ty, r * 2, h - 2);
    ctx2.beginPath();
    ctx2.ellipse(cx2, by - 2, r, r * 0.45, 0, 0, Math.PI);
    ctx2.fill();
    ctx2.strokeStyle = "rgba(64, 58, 48, 0.55)";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.ellipse(cx2, ty + Math.floor(h * 0.5), r, r * 0.4, 0, 0, Math.PI);
    ctx2.stroke();
    drawIsoCap(ty - 1, r + 1.6, (r + 1.6) * 0.5, 2.2, "#c4b188", "#917f5c", "#61543c");
    drawIsoCap(ty - 4, r + 2.8, (r + 2.8) * 0.5, 2.5, "#e0cfa6", "#ad9970", "#736447");
  }
  function drawCloisterSpandrelStones(ctx2, axis, s0, s1, zBot, zTop) {
    const face2 = CLOISTER_B;
    ctx2.strokeStyle = axis === "x" ? "rgba(54, 45, 34, 0.42)" : "rgba(38, 31, 22, 0.45)";
    ctx2.lineWidth = 1;
    for (let z2 = zBot + 8; z2 < zTop - 2; z2 += 9) {
      const p0 = axis === "x" ? cloisterPt(s0, face2, z2) : cloisterPt(face2, s0, z2);
      const p1 = axis === "x" ? cloisterPt(s1, face2, z2) : cloisterPt(face2, s1, z2);
      ctx2.beginPath();
      ctx2.moveTo(p0.x, p0.y);
      ctx2.lineTo(p1.x, p1.y);
      ctx2.stroke();
    }
    const mid = (s0 + s1) * 0.5;
    const v0 = axis === "x" ? cloisterPt(mid, face2, zBot + 8) : cloisterPt(face2, mid, zBot + 8);
    const v1 = axis === "x" ? cloisterPt(mid, face2, zBot + 17) : cloisterPt(face2, mid, zBot + 17);
    ctx2.beginPath();
    ctx2.moveTo(v0.x, v0.y);
    ctx2.lineTo(v1.x, v1.y);
    ctx2.stroke();
  }
  function drawCloisterCorner(ctx2, connectSouth, connectNorth, connectEast = false, connectWest = false) {
    const a = CLOISTER_A;
    const b = CLOISTER_B;
    const pH = CLOISTER_PARAPET_H;
    const colZ = CLOISTER_COL_Z;
    const h = CLOISTER_WALL_H;
    fillIsoQuad(
      ctx2,
      cloisterPt((connectWest ? 0 : a) - 0.04, (connectNorth ? 0 : a) - 0.04, 0),
      cloisterPt((connectEast ? 1 : b) + 0.04, (connectNorth ? 0 : a) - 0.04, 0),
      cloisterPt((connectEast ? 1 : b) + 0.04, (connectSouth ? 1 : b) + 0.04, 0),
      cloisterPt((connectWest ? 0 : a) - 0.04, (connectSouth ? 1 : b) + 0.04, 0),
      "rgba(18, 13, 9, 0.30)"
    );
    if (connectWest) {
      fillIsoQuad(ctx2, cloisterPt(0, b, pH), cloisterPt(a, b, pH), cloisterPt(a, b, 0), cloisterPt(0, b, 0), "#8c7d62");
      fillIsoQuad(ctx2, cloisterPt(0, a, pH), cloisterPt(a, a, pH), cloisterPt(a, b, pH), cloisterPt(0, b, pH), "#c2b393");
      fillIsoQuad(ctx2, cloisterPt(0, b, h), cloisterPt(a, b, h), cloisterPt(a, b, colZ), cloisterPt(0, b, colZ), "#998b70");
      drawCloisterSpandrelStones(ctx2, "x", 0, a, colZ, h);
      fillIsoQuad(ctx2, cloisterPt(0, a, h), cloisterPt(a, a, h), cloisterPt(a, b, h), cloisterPt(0, b, h), "#d4dde6");
    }
    if (connectNorth) {
      fillIsoQuad(ctx2, cloisterPt(b, 0, pH), cloisterPt(b, a, pH), cloisterPt(b, a, 0), cloisterPt(b, 0, 0), "#695d48");
      fillIsoQuad(ctx2, cloisterPt(a, 0, pH), cloisterPt(b, 0, pH), cloisterPt(b, a, pH), cloisterPt(a, a, pH), "#c2b393");
      fillIsoQuad(ctx2, cloisterPt(b, 0, h), cloisterPt(b, a, h), cloisterPt(b, a, colZ), cloisterPt(b, 0, colZ), "#786b54");
      drawCloisterSpandrelStones(ctx2, "y", 0, a, colZ, h);
      fillIsoQuad(ctx2, cloisterPt(a, 0, h), cloisterPt(b, 0, h), cloisterPt(b, a, h), cloisterPt(a, a, h), "#d4dde6");
    }
    if (connectEast) {
      fillIsoQuad(ctx2, cloisterPt(a, b, pH), cloisterPt(1.03, b, pH), cloisterPt(1.03, b, 0), cloisterPt(a, b, 0), "#8c7d62");
      fillIsoQuad(ctx2, cloisterPt(b + 0.03, b, pH - 4), cloisterPt(0.97, b, pH - 4), cloisterPt(0.97, b, 3), cloisterPt(b + 0.03, b, 3), "#332a1f");
      for (const uBal of [0.76, 0.89]) {
        const bp = cloisterPt(uBal, b, pH - 4);
        ctx2.fillStyle = "#b8a888";
        ctx2.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
      }
      fillIsoQuad(ctx2, cloisterPt(a, a, pH), cloisterPt(1.03, a, pH), cloisterPt(1.03, b, pH), cloisterPt(a, b, pH), "#c2b393");
    }
    if (connectSouth) {
      fillIsoQuad(ctx2, cloisterPt(b, b, pH), cloisterPt(b, 1.03, pH), cloisterPt(b, 1.03, 0), cloisterPt(b, b, 0), "#695d48");
      fillIsoQuad(ctx2, cloisterPt(b, b + 0.03, pH - 4), cloisterPt(b, 0.97, pH - 4), cloisterPt(b, 0.97, 3), cloisterPt(b, b + 0.03, 3), "#292118");
      for (const vBal of [0.76, 0.89]) {
        const bp = cloisterPt(b, vBal, pH - 4);
        ctx2.fillStyle = "#998b70";
        ctx2.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
      }
      fillIsoQuad(ctx2, cloisterPt(a, a, pH), cloisterPt(b, a, pH), cloisterPt(b, 1.03, pH), cloisterPt(a, 1.03, pH), "#c2b393");
    }
    drawCloisterColumnAt(ctx2, 0.5, 0.5, pH, colZ, 4);
    if (connectEast) {
      const eTop0 = cloisterPt(b, b, h);
      const eTop1 = cloisterPt(1.03, b, h);
      const eSpr0 = cloisterPt(b, b, colZ);
      const eSpr1 = cloisterPt(1.03, b, colZ);
      const ePeak = cloisterPt(0.85, b, colZ + 18);
      const eBack0 = cloisterPt(b, a, colZ);
      const eBack1 = cloisterPt(1.03, a, colZ);
      const eBackPeak = cloisterPt(0.85, a, colZ + 18);
      ctx2.beginPath();
      ctx2.moveTo(eSpr0.x, eSpr0.y);
      ctx2.quadraticCurveTo(ePeak.x, ePeak.y, eSpr1.x, eSpr1.y);
      ctx2.lineTo(eBack1.x, eBack1.y);
      ctx2.quadraticCurveTo(eBackPeak.x, eBackPeak.y, eBack0.x, eBack0.y);
      ctx2.closePath();
      ctx2.fillStyle = "#3a3125";
      ctx2.fill();
      ctx2.save();
      ctx2.beginPath();
      ctx2.moveTo(eTop0.x, eTop0.y);
      ctx2.lineTo(eTop1.x, eTop1.y);
      ctx2.lineTo(eSpr1.x, eSpr1.y);
      ctx2.quadraticCurveTo(ePeak.x, ePeak.y, eSpr0.x, eSpr0.y);
      ctx2.closePath();
      ctx2.fillStyle = "#998b70";
      ctx2.fill();
      ctx2.clip();
      drawCloisterSpandrelStones(ctx2, "x", b, 1.03, colZ, h);
      ctx2.restore();
      ctx2.strokeStyle = "#3e3528";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(eSpr0.x, eSpr0.y);
      ctx2.quadraticCurveTo(ePeak.x, ePeak.y, eSpr1.x, eSpr1.y);
      ctx2.stroke();
    }
    if (connectSouth) {
      const sTop0 = cloisterPt(b, b, h);
      const sTop1 = cloisterPt(b, 1.03, h);
      const sSpr0 = cloisterPt(b, b, colZ);
      const sSpr1 = cloisterPt(b, 1.03, colZ);
      const sPeak = cloisterPt(b, 0.85, colZ + 18);
      const sBack0 = cloisterPt(a, b, colZ);
      const sBack1 = cloisterPt(a, 1.03, colZ);
      const sBackPeak = cloisterPt(a, 0.85, colZ + 18);
      ctx2.beginPath();
      ctx2.moveTo(sSpr0.x, sSpr0.y);
      ctx2.quadraticCurveTo(sPeak.x, sPeak.y, sSpr1.x, sSpr1.y);
      ctx2.lineTo(sBack1.x, sBack1.y);
      ctx2.quadraticCurveTo(sBackPeak.x, sBackPeak.y, sBack0.x, sBack0.y);
      ctx2.closePath();
      ctx2.fillStyle = "#2b231a";
      ctx2.fill();
      ctx2.save();
      ctx2.beginPath();
      ctx2.moveTo(sTop0.x, sTop0.y);
      ctx2.lineTo(sTop1.x, sTop1.y);
      ctx2.lineTo(sSpr1.x, sSpr1.y);
      ctx2.quadraticCurveTo(sPeak.x, sPeak.y, sSpr0.x, sSpr0.y);
      ctx2.closePath();
      ctx2.fillStyle = "#786b54";
      ctx2.fill();
      ctx2.clip();
      drawCloisterSpandrelStones(ctx2, "y", b, 1.03, colZ, h);
      ctx2.restore();
      ctx2.strokeStyle = "#332b20";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(sSpr0.x, sSpr0.y);
      ctx2.quadraticCurveTo(sPeak.x, sPeak.y, sSpr1.x, sSpr1.y);
      ctx2.stroke();
    }
    if (!connectSouth) {
      fillIsoQuad(ctx2, cloisterPt(a, b, h), cloisterPt(b, b, h), cloisterPt(b, b, colZ), cloisterPt(a, b, colZ), "#998b70");
    }
    if (!connectEast) {
      fillIsoQuad(ctx2, cloisterPt(b, a, h), cloisterPt(b, b, h), cloisterPt(b, b, colZ), cloisterPt(b, a, colZ), "#786b54");
    }
    fillIsoQuad(ctx2, cloisterPt(a, a, h), cloisterPt(b, a, h), cloisterPt(b, b, h), cloisterPt(a, b, h), "#d4dde6");
    fillIsoQuad(ctx2, cloisterPt(a + 0.05, a + 0.05, h), cloisterPt(b - 0.05, a + 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), cloisterPt(a + 0.05, b - 0.05, h), "#ebf1f6");
    if (connectEast) {
      fillIsoQuad(ctx2, cloisterPt(b, a, h), cloisterPt(1.03, a, h), cloisterPt(1.03, b, h), cloisterPt(b, b, h), "#d4dde6");
      fillIsoQuad(ctx2, cloisterPt(b - 0.05, a + 0.05, h), cloisterPt(1.02, a + 0.05, h), cloisterPt(1.02, b - 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), "#ebf1f6");
    }
    if (connectSouth) {
      fillIsoQuad(ctx2, cloisterPt(a, b, h), cloisterPt(b, b, h), cloisterPt(b, 1.03, h), cloisterPt(a, 1.03, h), "#d4dde6");
      fillIsoQuad(ctx2, cloisterPt(a + 0.05, b - 0.05, h), cloisterPt(b - 0.05, b - 0.05, h), cloisterPt(b - 0.05, 1.02, h), cloisterPt(a + 0.05, 1.02, h), "#ebf1f6");
    }
    ctx2.strokeStyle = "#4f4536";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    const cTop = cloisterPt(b, b, h);
    const cCol = cloisterPt(b, b, colZ);
    const cParTop = cloisterPt(b, b, pH);
    const cParBot = cloisterPt(b, b, 0);
    ctx2.moveTo(cTop.x, cTop.y);
    ctx2.lineTo(cCol.x, cCol.y);
    ctx2.moveTo(cParTop.x, cParTop.y);
    ctx2.lineTo(cParBot.x, cParBot.y);
    if (connectEast) {
      const cE = cloisterPt(1, b, h);
      ctx2.moveTo(cTop.x, cTop.y);
      ctx2.lineTo(cE.x, cE.y);
    }
    if (connectSouth) {
      const cS = cloisterPt(b, 1, h);
      ctx2.moveTo(cTop.x, cTop.y);
      ctx2.lineTo(cS.x, cS.y);
    }
    ctx2.stroke();
  }
  function drawCloisterArch(ctx2, axis, closedEnd = false, openEntry = false) {
    const a = CLOISTER_A;
    const b = CLOISTER_B;
    const pH = CLOISTER_PARAPET_H;
    const colZ = CLOISTER_COL_Z;
    const h = CLOISTER_WALL_H;
    const isX = axis === "x";
    const pt = (s, t, z2) => isX ? cloisterPt(s, t, z2) : cloisterPt(t, s, z2);
    const faceCol = isX ? "#998b70" : "#786b54";
    const parapetCol = isX ? "#8c7d62" : "#695d48";
    const intradosCol = isX ? "#3a3125" : "#2b231a";
    const nicheCol = isX ? "#332a1f" : "#261f17";
    const balCol = isX ? "#b8a888" : "#96886c";
    if (!openEntry) {
      fillIsoQuad(ctx2, pt(0, a - 0.04, 0), pt(1, a - 0.04, 0), pt(1, b + 0.05, 0), pt(0, b + 0.05, 0), "rgba(18, 13, 9, 0.30)");
      fillIsoQuad(ctx2, pt(0, b, pH), pt(1, b, pH), pt(1, b, 0), pt(0, b, 0), parapetCol);
      fillIsoQuad(ctx2, pt(0.08, b, pH - 4), pt(0.92, b, pH - 4), pt(0.92, b, 3), pt(0.08, b, 3), nicheCol);
      for (const sBal of [0.22, 0.41, 0.59, 0.78]) {
        const bp = pt(sBal, b, pH - 4);
        ctx2.fillStyle = balCol;
        ctx2.fillRect(Math.round(bp.x) - 1, Math.round(bp.y), 3, 9);
        ctx2.fillStyle = isX ? "#d4c5a3" : "#b3a384";
        ctx2.fillRect(Math.round(bp.x) - 1, Math.round(bp.y) + 1, 1, 6);
      }
      fillIsoQuad(ctx2, pt(0, a, pH), pt(1, a, pH), pt(1, b, pH), pt(0, b, pH), "#c2b393");
      if (closedEnd) {
        const endCapCol = isX ? "#695d48" : "#8c7d62";
        fillIsoQuad(ctx2, pt(1, a, pH), pt(1, b, pH), pt(1, b, 0), pt(1, a, 0), endCapCol);
        ctx2.strokeStyle = "#4f4536";
        ctx2.lineWidth = 1;
        ctx2.beginPath();
        const eTopA = pt(1, a, pH);
        const eTopB = pt(1, b, pH);
        const eBotB = pt(1, b, 0);
        ctx2.moveTo(eTopA.x, eTopA.y);
        ctx2.lineTo(eTopB.x, eTopB.y);
        ctx2.lineTo(eBotB.x, eBotB.y);
        ctx2.stroke();
      }
    }
    const colBot = openEntry ? 0 : pH;
    if (isX) {
      drawCloisterColumnAt(ctx2, 0.14, 0.56, colBot, colZ, 3.2);
      drawCloisterColumnAt(ctx2, 0.86, 0.56, colBot, colZ, 3.2);
    } else {
      drawCloisterColumnAt(ctx2, 0.56, 0.14, colBot, colZ, 3.2);
      drawCloisterColumnAt(ctx2, 0.56, 0.86, colBot, colZ, 3.2);
    }
    const steps = 10;
    const archPts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const s = 0.14 + 0.72 * f;
      const z2 = colZ + 16 * Math.sin(Math.PI * f);
      archPts.push({ s, z: z2 });
    }
    for (let i = 1; i < archPts.length - 2; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      fillIsoQuad(ctx2, pt(p0.s, a, p0.z), pt(p1.s, a, p1.z), pt(p1.s, b, p1.z), pt(p0.s, b, p0.z), intradosCol);
    }
    ctx2.save();
    ctx2.beginPath();
    const topL = pt(0, b, h);
    const topR = pt(1, b, h);
    const impR = pt(1, b, colZ);
    const impL = pt(0, b, colZ);
    ctx2.moveTo(topL.x, topL.y);
    ctx2.lineTo(topR.x, topR.y);
    ctx2.lineTo(impR.x, impR.y);
    for (let i = archPts.length - 1; i >= 0; i--) {
      const ap = pt(archPts[i].s, b, archPts[i].z);
      ctx2.lineTo(ap.x, ap.y);
    }
    ctx2.lineTo(impL.x, impL.y);
    ctx2.closePath();
    ctx2.fillStyle = faceCol;
    ctx2.fill();
    ctx2.clip();
    drawCloisterSpandrelStones(ctx2, axis, 0, 1, colZ, h);
    ctx2.restore();
    for (let i = 0; i < archPts.length - 1; i++) {
      const p0 = archPts[i];
      const p1 = archPts[i + 1];
      const isKeystone = i === 4 || i === 5;
      const col = isKeystone ? isX ? "#c9ba9b" : "#a89a7e" : i % 2 === 0 ? isX ? "#b5a689" : "#94866c" : isX ? "#7d7059" : "#635845";
      fillIsoQuad(
        ctx2,
        pt(p0.s, b, p0.z + (isKeystone ? 5 : 4)),
        pt(p1.s, b, p1.z + (isKeystone ? 5 : 4)),
        pt(p1.s, b, p1.z),
        pt(p0.s, b, p0.z),
        col
      );
    }
    ctx2.strokeStyle = "#382f23";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    archPts.forEach((p, idx) => {
      const sp = pt(p.s, b, p.z);
      if (idx === 0) ctx2.moveTo(sp.x, sp.y);
      else ctx2.lineTo(sp.x, sp.y);
    });
    ctx2.stroke();
    fillIsoQuad(ctx2, pt(0, a, h), pt(1, a, h), pt(1, b, h), pt(0, b, h), "#d4dde6");
    fillIsoQuad(ctx2, pt(0.02, a + 0.05, h), pt(0.98, a + 0.05, h), pt(0.98, b - 0.05, h), pt(0.02, b - 0.05, h), "#ebf1f6");
    ctx2.strokeStyle = "#4f4536";
    ctx2.beginPath();
    ctx2.moveTo(topL.x, topL.y);
    ctx2.lineTo(topR.x, topR.y);
    ctx2.stroke();
  }
  function drawBed(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(32, 43, 25, 11, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#382213";
    ctx2.beginPath();
    ctx2.moveTo(16, 18);
    ctx2.lineTo(36, 8);
    ctx2.lineTo(36, 24);
    ctx2.lineTo(16, 34);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#6b4326";
    ctx2.beginPath();
    ctx2.moveTo(18, 19);
    ctx2.lineTo(34, 11);
    ctx2.lineTo(34, 23);
    ctx2.lineTo(18, 31);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#825330";
    ctx2.fillRect(15, 14, 3, 18);
    ctx2.fillRect(35, 5, 3, 17);
    ctx2.beginPath();
    ctx2.moveTo(6, 31);
    ctx2.lineTo(34, 45);
    ctx2.lineTo(58, 33);
    ctx2.lineTo(30, 19);
    ctx2.closePath();
    ctx2.fillStyle = "#613d22";
    ctx2.fill();
    ctx2.fillStyle = "#472c18";
    ctx2.beginPath();
    ctx2.moveTo(6, 31);
    ctx2.lineTo(34, 45);
    ctx2.lineTo(34, 52);
    ctx2.lineTo(6, 38);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#2e1b0e";
    ctx2.beginPath();
    ctx2.moveTo(34, 45);
    ctx2.lineTo(58, 33);
    ctx2.lineTo(58, 40);
    ctx2.lineTo(34, 52);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#5c3920";
    ctx2.fillRect(33, 41, 3, 11);
    ctx2.fillRect(55, 29, 3, 11);
    ctx2.beginPath();
    ctx2.moveTo(10, 29);
    ctx2.lineTo(34, 41);
    ctx2.lineTo(54, 31);
    ctx2.lineTo(30, 19);
    ctx2.closePath();
    ctx2.fillStyle = "#9c784b";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(18, 33);
    ctx2.lineTo(34, 41);
    ctx2.lineTo(54, 31);
    ctx2.lineTo(38, 23);
    ctx2.closePath();
    ctx2.fillStyle = "#7c2b2c";
    ctx2.fill();
    ctx2.strokeStyle = "#cfa759";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(20, 32);
    ctx2.lineTo(40, 22);
    ctx2.stroke();
    ctx2.strokeStyle = "#541b1c";
    ctx2.beginPath();
    ctx2.moveTo(28, 36);
    ctx2.lineTo(47, 27);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(16, 25);
    ctx2.lineTo(28, 31);
    ctx2.lineTo(40, 25);
    ctx2.lineTo(28, 19);
    ctx2.closePath();
    ctx2.fillStyle = "#ebe2cc";
    ctx2.fill();
    ctx2.fillStyle = "#bfb295";
    ctx2.beginPath();
    ctx2.moveTo(20, 23);
    ctx2.lineTo(29, 18.5);
    ctx2.lineTo(35, 21.5);
    ctx2.lineTo(26, 26);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#f8f3e6";
    ctx2.beginPath();
    ctx2.moveTo(20, 22);
    ctx2.lineTo(29, 17.5);
    ctx2.lineTo(34, 20);
    ctx2.lineTo(25, 24.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#d6cab0";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(22.5, 22.5);
    ctx2.lineTo(31.5, 18);
    ctx2.stroke();
  }
  function drawDesk(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 42, 19, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#472c18";
    ctx2.fillRect(41, 35, 2, 8);
    ctx2.fillRect(49, 35, 2, 8);
    ctx2.fillStyle = "#754b2c";
    ctx2.beginPath();
    ctx2.moveTo(40, 34);
    ctx2.lineTo(46, 31);
    ctx2.lineTo(52, 34);
    ctx2.lineTo(46, 37);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#382213";
    ctx2.fillRect(15, 27, 4, 15);
    ctx2.fillRect(43, 27, 4, 15);
    ctx2.fillRect(29, 34, 4, 14);
    ctx2.beginPath();
    ctx2.moveTo(12, 23);
    ctx2.lineTo(31, 33);
    ctx2.lineTo(50, 23);
    ctx2.lineTo(31, 13);
    ctx2.closePath();
    ctx2.fillStyle = "#805330";
    ctx2.fill();
    ctx2.strokeStyle = "#382314";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.strokeStyle = "#6b4325";
    ctx2.beginPath();
    ctx2.moveTo(18, 23);
    ctx2.lineTo(36, 17);
    ctx2.moveTo(22, 26);
    ctx2.lineTo(42, 20);
    ctx2.stroke();
    ctx2.fillStyle = "#54351e";
    ctx2.beginPath();
    ctx2.moveTo(12, 23);
    ctx2.lineTo(31, 33);
    ctx2.lineTo(31, 37);
    ctx2.lineTo(12, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#3b2414";
    ctx2.beginPath();
    ctx2.moveTo(31, 33);
    ctx2.lineTo(50, 23);
    ctx2.lineTo(50, 27);
    ctx2.lineTo(31, 37);
    ctx2.closePath();
    ctx2.fill();
    const drawIsoBook = (bx, by, coverC, shadeC) => {
      ctx2.fillStyle = "#e3d6b8";
      ctx2.beginPath();
      ctx2.moveTo(bx - 5, by + 1);
      ctx2.lineTo(bx, by + 3.5);
      ctx2.lineTo(bx + 5, by + 1);
      ctx2.lineTo(bx + 5, by + 3);
      ctx2.lineTo(bx, by + 5.5);
      ctx2.lineTo(bx - 5, by + 3);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = coverC;
      ctx2.beginPath();
      ctx2.moveTo(bx, by - 2);
      ctx2.lineTo(bx + 5, by + 0.5);
      ctx2.lineTo(bx, by + 3);
      ctx2.lineTo(bx - 5, by + 0.5);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = shadeC;
      ctx2.lineWidth = 1;
      ctx2.stroke();
    };
    drawIsoBook(32, 16, "#6e2326", "#3d1214");
    drawIsoBook(31, 13, "#2d4766", "#18283b");
    ctx2.fillStyle = "#f2e6ca";
    ctx2.beginPath();
    ctx2.moveTo(17, 23);
    ctx2.lineTo(25, 19);
    ctx2.lineTo(33, 23);
    ctx2.lineTo(25, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#9c8a6a";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(21, 22.5);
    ctx2.lineTo(27, 19.5);
    ctx2.moveTo(23, 24);
    ctx2.lineTo(29, 21);
    ctx2.stroke();
    ctx2.fillStyle = "#b32d29";
    ctx2.beginPath();
    ctx2.arc(28.5, 24, 1.4, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#202229";
    ctx2.beginPath();
    ctx2.ellipse(36.5, 23.5, 2, 1.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.strokeStyle = "#f5f0e2";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(36.5, 22.5);
    ctx2.lineTo(39, 16.5);
    ctx2.stroke();
  }
  function drawBookshelf(ctx2, variant = 0) {
    const h = 70;
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 90, 25, 10, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(4, 18);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(32, 32 + h);
    ctx2.lineTo(4, 18 + h);
    ctx2.closePath();
    ctx2.fillStyle = "#5c3b23";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 32);
    ctx2.lineTo(60, 18);
    ctx2.lineTo(60, 18 + h);
    ctx2.lineTo(32, 32 + h);
    ctx2.closePath();
    ctx2.fillStyle = "#3d2616";
    ctx2.fill();
    ctx2.fillStyle = "#734b2e";
    ctx2.fillRect(4, 18, 3, h);
    ctx2.fillRect(30, 32, 4, h);
    ctx2.fillStyle = "#2b1a0e";
    ctx2.fillRect(57, 18, 3, h);
    const bookColors = ["#8c2b2c", "#c79a46", "#2e4e6e", "#6d472c", "#cbb98d", "#496641", "#5a2e45", "#a65c2e"];
    for (let shelf2 = 0; shelf2 < 5; shelf2++) {
      const yOff = 6 + shelf2 * 12;
      ctx2.fillStyle = "#201209";
      ctx2.beginPath();
      ctx2.moveTo(7, 19 + yOff);
      ctx2.lineTo(29, 30 + yOff);
      ctx2.lineTo(29, 38 + yOff);
      ctx2.lineTo(7, 27 + yOff);
      ctx2.closePath();
      ctx2.fill();
      for (let i = 0; i < 6; i++) {
        const bx = 9 + i * 3;
        const by = 20 + Math.floor(i * 1.5) + yOff;
        if (variant === 1 && shelf2 === 2 && i >= 4) {
          ctx2.fillStyle = "#e5d8b8";
          ctx2.fillRect(bx, by + 3, 3, 2);
          ctx2.fillRect(bx + 1, by + 5, 3, 2);
          ctx2.fillStyle = "#a32e2e";
          ctx2.fillRect(bx + 1, by + 3, 1, 2);
          continue;
        }
        if (variant === 2 && shelf2 === 1 && i === 3) {
          ctx2.fillStyle = "#cfa44c";
          ctx2.fillRect(bx, by + 1, 3, 1);
          ctx2.fillRect(bx, by + 6, 3, 1);
          ctx2.fillStyle = "#d8e6f0";
          ctx2.fillRect(bx + 1, by + 2, 1, 4);
          continue;
        }
        ctx2.fillStyle = bookColors[(shelf2 * 5 + i + variant * 3) % bookColors.length];
        const bookH = i % 3 === 0 ? 8 : 7;
        ctx2.fillRect(bx, by + (8 - bookH), 2, bookH);
        if (i % 2 === 0) {
          ctx2.fillStyle = "#e0c06c";
          ctx2.fillRect(bx, by + 2, 2, 1);
        }
      }
      ctx2.fillStyle = "#170d06";
      ctx2.beginPath();
      ctx2.moveTo(35, 30 + yOff);
      ctx2.lineTo(57, 19 + yOff);
      ctx2.lineTo(57, 27 + yOff);
      ctx2.lineTo(35, 38 + yOff);
      ctx2.closePath();
      ctx2.fill();
      for (let i = 0; i < 6; i++) {
        const bx = 37 + i * 3;
        const by = 29 - Math.floor(i * 1.5) + yOff;
        ctx2.fillStyle = bookColors[(shelf2 * 3 + i + 2 + variant) % bookColors.length];
        ctx2.fillRect(bx, by, 2, 7);
      }
    }
    drawIsoDiamond(ctx2, 32, 2, "#6b4528", "#24150a");
    ctx2.beginPath();
    ctx2.moveTo(32, 5);
    ctx2.lineTo(54, 16);
    ctx2.lineTo(32, 27);
    ctx2.lineTo(10, 16);
    ctx2.closePath();
    ctx2.fillStyle = "#57361e";
    ctx2.fill();
    ctx2.strokeStyle = "#9e6c46";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(6, 17);
    ctx2.lineTo(32, 4);
    ctx2.lineTo(58, 17);
    ctx2.stroke();
    if (variant === 1) {
      ctx2.fillStyle = "#8c2b2c";
      ctx2.fillRect(26, 13, 8, 4);
      ctx2.fillStyle = "#e0d3b4";
      ctx2.fillRect(27, 16, 6, 1);
    } else if (variant === 2) {
      ctx2.fillStyle = "#e0d3b4";
      ctx2.fillRect(28, 14, 9, 3);
      ctx2.fillStyle = "#a83232";
      ctx2.fillRect(32, 14, 2, 3);
    }
  }
  function drawCopyTable(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 41, 22, 9, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#3b2414";
    ctx2.fillRect(42, 34, 3, 9);
    ctx2.fillRect(50, 30, 3, 9);
    ctx2.beginPath();
    ctx2.moveTo(39, 32);
    ctx2.lineTo(48, 27);
    ctx2.lineTo(54, 30);
    ctx2.lineTo(45, 35);
    ctx2.closePath();
    ctx2.fillStyle = "#7a5030";
    ctx2.fill();
    ctx2.fillStyle = "#382314";
    ctx2.fillRect(11, 27, 4, 15);
    ctx2.fillRect(41, 27, 4, 15);
    ctx2.fillRect(27, 35, 4, 14);
    ctx2.strokeStyle = "#4f321d";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(14, 37);
    ctx2.lineTo(29, 44);
    ctx2.lineTo(42, 37);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(9, 20);
    ctx2.lineTo(30, 32);
    ctx2.lineTo(50, 21);
    ctx2.lineTo(29, 9);
    ctx2.closePath();
    ctx2.fillStyle = "#8c5e3a";
    ctx2.fill();
    ctx2.strokeStyle = "#3d2717";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#5c3d24";
    ctx2.beginPath();
    ctx2.moveTo(9, 20);
    ctx2.lineTo(30, 32);
    ctx2.lineTo(30, 37);
    ctx2.lineTo(9, 25);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#402917";
    ctx2.beginPath();
    ctx2.moveTo(30, 32);
    ctx2.lineTo(50, 21);
    ctx2.lineTo(50, 26);
    ctx2.lineTo(30, 37);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#6e4729";
    ctx2.beginPath();
    ctx2.moveTo(22, 13);
    ctx2.lineTo(30, 9);
    ctx2.lineTo(45, 16);
    ctx2.lineTo(37, 20);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "rgba(20, 14, 8, 0.32)";
    ctx2.beginPath();
    ctx2.moveTo(16, 22);
    ctx2.lineTo(26, 17);
    ctx2.lineTo(35, 21.5);
    ctx2.lineTo(25, 26.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#f5ebd0";
    ctx2.beginPath();
    ctx2.moveTo(15, 21);
    ctx2.lineTo(25, 16);
    ctx2.lineTo(34, 20.5);
    ctx2.lineTo(24, 25.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#8c7a5b";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(20, 18.5);
    ctx2.lineTo(29, 23);
    ctx2.stroke();
    ctx2.fillStyle = "#a82c2a";
    ctx2.fillRect(19, 20, 3, 2);
    ctx2.fillStyle = "#e6ba4c";
    ctx2.fillRect(19, 20, 2, 1);
    ctx2.fillStyle = "#1f212b";
    ctx2.beginPath();
    ctx2.ellipse(35.5, 18.5, 2, 1.3, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9e2a28";
    ctx2.beginPath();
    ctx2.ellipse(39.5, 17.5, 2, 1.3, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.strokeStyle = "#f7f2e6";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(35.5, 17.5);
    ctx2.lineTo(38, 11);
    ctx2.stroke();
    ctx2.fillStyle = "#e6d8b5";
    ctx2.beginPath();
    ctx2.ellipse(31, 13, 3.2, 1.4, 0.45, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawLectern(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 43, 13, 5, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawBaseDiamond = (cy2, rx, ry, h, topC, leftC, rightC) => {
      ctx2.beginPath();
      ctx2.moveTo(32, cy2 - ry);
      ctx2.lineTo(32 + rx, cy2);
      ctx2.lineTo(32, cy2 + ry);
      ctx2.lineTo(32 - rx, cy2);
      ctx2.closePath();
      ctx2.fillStyle = topC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(32 - rx, cy2);
      ctx2.lineTo(32, cy2 + ry);
      ctx2.lineTo(32, cy2 + ry + h);
      ctx2.lineTo(32 - rx, cy2 + h);
      ctx2.closePath();
      ctx2.fillStyle = leftC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(32, cy2 + ry);
      ctx2.lineTo(32 + rx, cy2);
      ctx2.lineTo(32 + rx, cy2 + h);
      ctx2.lineTo(32, cy2 + ry + h);
      ctx2.closePath();
      ctx2.fillStyle = rightC;
      ctx2.fill();
    };
    drawBaseDiamond(39, 11, 5, 3, "#754e2e", "#59391f", "#3d2513");
    drawBaseDiamond(36.5, 8, 3.8, 2.5, "#8c5f38", "#684427", "#472d18");
    ctx2.fillStyle = "#754e2e";
    ctx2.fillRect(29, 19, 6, 17);
    ctx2.fillStyle = "#3f2816";
    ctx2.fillRect(33, 19, 2, 17);
    ctx2.fillStyle = "#96683e";
    ctx2.beginPath();
    ctx2.ellipse(32, 28, 4.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(18, 16);
    ctx2.lineTo(32, 23);
    ctx2.lineTo(32, 26);
    ctx2.lineTo(18, 19);
    ctx2.closePath();
    ctx2.fillStyle = "#4f331c";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 23);
    ctx2.lineTo(46, 16);
    ctx2.lineTo(46, 19);
    ctx2.lineTo(32, 26);
    ctx2.closePath();
    ctx2.fillStyle = "#362112";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(18, 16);
    ctx2.lineTo(32, 23);
    ctx2.lineTo(46, 16);
    ctx2.lineTo(32, 9);
    ctx2.closePath();
    ctx2.fillStyle = "#825733";
    ctx2.fill();
    ctx2.strokeStyle = "#3b2514";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(22, 16);
    ctx2.lineTo(32, 11);
    ctx2.lineTo(42, 16);
    ctx2.lineTo(32, 21);
    ctx2.closePath();
    ctx2.fillStyle = "#f2e8ce";
    ctx2.fill();
    ctx2.strokeStyle = "#7d6c52";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(27, 13.5);
    ctx2.lineTo(37, 18.5);
    ctx2.stroke();
    ctx2.fillStyle = "#9e2c2c";
    ctx2.fillRect(26, 15, 3, 2);
    ctx2.fillStyle = "#c9a145";
    ctx2.fillRect(26, 15, 1, 1);
    ctx2.fillStyle = "#a83232";
    ctx2.fillRect(32, 20, 2, 4);
  }
  function drawHerbRack(ctx2, variant = 0) {
    const h = 70;
    ctx2.fillStyle = "rgba(16, 12, 8, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(32, 90, 25, 10, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(4, 18);
    ctx2.lineTo(32, 32);
    ctx2.lineTo(32, 32 + h);
    ctx2.lineTo(4, 18 + h);
    ctx2.closePath();
    ctx2.fillStyle = "#5c3821";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 32);
    ctx2.lineTo(60, 18);
    ctx2.lineTo(60, 18 + h);
    ctx2.lineTo(32, 32 + h);
    ctx2.closePath();
    ctx2.fillStyle = "#3b2314";
    ctx2.fill();
    ctx2.fillStyle = "#73482b";
    ctx2.fillRect(4, 18, 3, h);
    ctx2.fillRect(30, 32, 4, h);
    ctx2.fillStyle = "#26150b";
    ctx2.fillRect(57, 18, 3, h);
    for (let shelf2 = 0; shelf2 < 3; shelf2++) {
      const yOff = 6 + shelf2 * 15;
      ctx2.fillStyle = "#21120a";
      ctx2.beginPath();
      ctx2.moveTo(7, 19 + yOff);
      ctx2.lineTo(29, 30 + yOff);
      ctx2.lineTo(29, 42 + yOff);
      ctx2.lineTo(7, 31 + yOff);
      ctx2.closePath();
      ctx2.fill();
      for (let i = 0; i < 4; i++) {
        const bx = 9 + i * 5;
        const by = 20 + Math.floor(i * 2.5) + yOff;
        if ((shelf2 + i + variant) % 2 === 0) {
          ctx2.fillStyle = "#f2ede0";
          ctx2.fillRect(bx, by + 2, 5, 8);
          ctx2.fillStyle = "#d4ccb8";
          ctx2.fillRect(bx + 3, by + 2, 2, 8);
          ctx2.fillStyle = shelf2 % 2 === 0 ? "#2f6b8c" : "#4a853c";
          ctx2.fillRect(bx + 1, by + 4, 3, 3);
          ctx2.fillStyle = "#e0b84c";
          ctx2.fillRect(bx + 2, by + 5, 1, 1);
          ctx2.fillStyle = "#b5a890";
          ctx2.fillRect(bx + 1, by, 3, 2);
        } else {
          const isAmber = (i + shelf2 + variant) % 3 === 0;
          ctx2.fillStyle = isAmber ? "#9c5624" : "#1f7a38";
          ctx2.fillRect(bx + 1, by + 2, 4, 8);
          ctx2.fillRect(bx + 2, by, 2, 2);
          ctx2.fillStyle = isAmber ? "#e39954" : "#6be084";
          ctx2.fillRect(bx + 1, by + 3, 1, 4);
        }
      }
      ctx2.fillStyle = "#170d06";
      ctx2.beginPath();
      ctx2.moveTo(35, 30 + yOff);
      ctx2.lineTo(57, 19 + yOff);
      ctx2.lineTo(57, 31 + yOff);
      ctx2.lineTo(35, 42 + yOff);
      ctx2.closePath();
      ctx2.fill();
      for (let i = 0; i < 4; i++) {
        const bx = 37 + i * 5;
        const by = 29 - Math.floor(i * 2.5) + yOff;
        if ((shelf2 + i + variant) % 2 === 1) {
          ctx2.fillStyle = "#e6e0d0";
          ctx2.fillRect(bx, by + 2, 4, 8);
          ctx2.fillStyle = "#4e7d40";
          ctx2.fillRect(bx + 1, by + 4, 2, 3);
          ctx2.fillStyle = "#a89c85";
          ctx2.fillRect(bx + 1, by + 1, 2, 1);
        } else {
          ctx2.fillStyle = (i + variant) % 2 === 0 ? "#246b36" : "#854624";
          ctx2.fillRect(bx + 1, by + 2, 3, 8);
          ctx2.fillStyle = (i + variant) % 2 === 0 ? "#59bd70" : "#c47945";
          ctx2.fillRect(bx + 1, by + 3, 1, 3);
        }
      }
    }
    for (let d = 0; d < 2; d++) {
      const dy = 54 + d * 8;
      ctx2.strokeStyle = "#26160c";
      ctx2.beginPath();
      ctx2.moveTo(7, 19 + dy);
      ctx2.lineTo(29, 30 + dy);
      ctx2.stroke();
      ctx2.fillStyle = "#e0b858";
      ctx2.fillRect(17, 23 + dy, 2, 2);
    }
    drawIsoDiamond(ctx2, 32, 2, "#6b4226", "#24140a");
    ctx2.beginPath();
    ctx2.moveTo(32, 5);
    ctx2.lineTo(54, 16);
    ctx2.lineTo(32, 27);
    ctx2.lineTo(10, 16);
    ctx2.closePath();
    ctx2.fillStyle = "#54331d";
    ctx2.fill();
    ctx2.fillStyle = "#f0eadb";
    ctx2.fillRect(28, 9, 6, 7);
    ctx2.fillStyle = "#3c7a48";
    ctx2.fillRect(29, 11, 4, 2);
    ctx2.fillStyle = "#9c2628";
    ctx2.fillRect(36, 13, 6, 4);
    if (variant === 1) {
      ctx2.fillStyle = "#247a3b";
      ctx2.fillRect(22, 11, 4, 6);
    }
  }
  function drawApothecaryTable(ctx2, variant = 0) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 41, 21, 8.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#382415";
    ctx2.fillRect(12, 27, 4, 16);
    ctx2.fillRect(48, 27, 4, 16);
    ctx2.fillRect(30, 35, 4, 14);
    ctx2.beginPath();
    ctx2.moveTo(8, 23);
    ctx2.lineTo(32, 35);
    ctx2.lineTo(56, 23);
    ctx2.lineTo(32, 11);
    ctx2.closePath();
    ctx2.fillStyle = "#826343";
    ctx2.fill();
    ctx2.strokeStyle = "#382a1d";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#57402b";
    ctx2.beginPath();
    ctx2.moveTo(8, 23);
    ctx2.lineTo(32, 35);
    ctx2.lineTo(32, 39);
    ctx2.lineTo(8, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#3d2c1d";
    ctx2.beginPath();
    ctx2.moveTo(32, 35);
    ctx2.lineTo(56, 23);
    ctx2.lineTo(56, 27);
    ctx2.lineTo(32, 39);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#f2ede0";
    ctx2.fillRect(15, 14, 6, 9);
    ctx2.fillStyle = "#32678c";
    ctx2.fillRect(16, 17, 4, 3);
    ctx2.fillStyle = "#b5a992";
    ctx2.fillRect(16, 12, 4, 2);
    ctx2.fillStyle = "#1f7a38";
    ctx2.fillRect(23, 13, 5, 9);
    ctx2.fillRect(24, 10, 3, 3);
    ctx2.fillStyle = "#73e88c";
    ctx2.fillRect(24, 15, 1, 4);
    ctx2.fillStyle = "#bf6f2c";
    ctx2.fillRect(31, 11, 8, 10);
    ctx2.fillStyle = "#e89e54";
    ctx2.fillRect(32, 12, 3, 6);
    ctx2.fillStyle = "#a35b20";
    ctx2.fillRect(33, 8, 4, 3);
    ctx2.fillRect(37, 9, 6, 2);
    ctx2.fillRect(42, 11, 2, 5);
    ctx2.fillStyle = "#6da8ba";
    ctx2.fillRect(41, 16, 5, 6);
    ctx2.fillStyle = "#bce6f2";
    ctx2.fillRect(42, 17, 2, 2);
    if (variant === 0) {
      ctx2.fillStyle = "#8f9499";
      ctx2.fillRect(29, 24, 7, 5);
      ctx2.fillStyle = "#c4c9cf";
      ctx2.fillRect(30, 23, 5, 2);
      ctx2.fillStyle = "#d4c3a3";
      ctx2.fillRect(34, 21, 2, 4);
    } else {
      ctx2.fillStyle = "#f2e8ce";
      ctx2.fillRect(25, 22, 12, 7);
      ctx2.fillStyle = "#3b7d42";
      ctx2.fillRect(27, 24, 3, 3);
      ctx2.fillStyle = "#9c5624";
      ctx2.fillRect(39, 22, 4, 6);
    }
  }
  function drawChurchPew(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(32, 38, 22, 9, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#4f331e";
    ctx2.beginPath();
    ctx2.moveTo(27, 39);
    ctx2.lineTo(52, 26);
    ctx2.lineTo(54, 28);
    ctx2.lineTo(29, 41);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#332012";
    ctx2.beginPath();
    ctx2.moveTo(29, 41);
    ctx2.lineTo(54, 28);
    ctx2.lineTo(54, 33);
    ctx2.lineTo(29, 46);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(13, 26);
    ctx2.lineTo(38, 13);
    ctx2.lineTo(47, 18);
    ctx2.lineTo(22, 31);
    ctx2.closePath();
    ctx2.fillStyle = "#734c2d";
    ctx2.fill();
    ctx2.fillStyle = "#422a18";
    ctx2.beginPath();
    ctx2.moveTo(22, 31);
    ctx2.lineTo(47, 18);
    ctx2.lineTo(47, 27);
    ctx2.lineTo(22, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#5c3b22";
    ctx2.beginPath();
    ctx2.moveTo(10, 24);
    ctx2.lineTo(22, 31);
    ctx2.lineTo(22, 40);
    ctx2.lineTo(10, 33);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(10, 14);
    ctx2.lineTo(35, 1.5);
    ctx2.lineTo(35, 15.5);
    ctx2.lineTo(10, 28);
    ctx2.closePath();
    ctx2.fillStyle = "#7d5332";
    ctx2.fill();
    ctx2.strokeStyle = "#332012";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.strokeStyle = "#4f331d";
    for (let p = 0; p < 3; p++) {
      const x0 = 13 + p * 7;
      const y0 = 15 - p * 3.5;
      ctx2.beginPath();
      ctx2.moveTo(x0, y0);
      ctx2.lineTo(x0 + 5, y0 - 2.5);
      ctx2.lineTo(x0 + 5, y0 + 5.5);
      ctx2.lineTo(x0, y0 + 8);
      ctx2.closePath();
      ctx2.stroke();
    }
    ctx2.beginPath();
    ctx2.moveTo(10, 14);
    ctx2.lineTo(35, 1.5);
    ctx2.lineTo(38, 3);
    ctx2.lineTo(13, 15.5);
    ctx2.closePath();
    ctx2.fillStyle = "#a8754a";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(13, 15.5);
    ctx2.lineTo(38, 3);
    ctx2.lineTo(38, 16.5);
    ctx2.lineTo(13, 29);
    ctx2.closePath();
    ctx2.fillStyle = "#634127";
    ctx2.fill();
    ctx2.strokeStyle = "#3d2616";
    ctx2.lineWidth = 1;
    for (let p = 0; p < 3; p++) {
      const x0 = 15 + p * 7.2;
      const y0 = 16.5 - p * 3.6;
      ctx2.beginPath();
      ctx2.moveTo(x0, y0);
      ctx2.lineTo(x0 + 5.2, y0 - 2.6);
      ctx2.lineTo(x0 + 5.2, y0 + 5.2);
      ctx2.lineTo(x0, y0 + 7.8);
      ctx2.closePath();
      ctx2.stroke();
    }
  }
  function drawChurchPillar(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(32, 101, 16, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(18, 96);
    ctx2.lineTo(32, 89);
    ctx2.lineTo(46, 96);
    ctx2.lineTo(32, 103);
    ctx2.closePath();
    ctx2.fillStyle = "#8f8776";
    ctx2.fill();
    ctx2.strokeStyle = "#363129";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(18, 96);
    ctx2.lineTo(32, 103);
    ctx2.lineTo(32, 107);
    ctx2.lineTo(18, 100);
    ctx2.closePath();
    ctx2.fillStyle = "#736c5e";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 103);
    ctx2.lineTo(46, 96);
    ctx2.lineTo(46, 100);
    ctx2.lineTo(32, 107);
    ctx2.closePath();
    ctx2.fillStyle = "#524d42";
    ctx2.fill();
    const drawRoundRing = (cy2, rx, ry, height) => {
      const grad = ctx2.createLinearGradient(32 - rx, cy2, 32 + rx, cy2);
      grad.addColorStop(0, "#787266");
      grad.addColorStop(0.28, "#cfc7b6");
      grad.addColorStop(0.55, "#9b9384");
      grad.addColorStop(0.84, "#4d483f");
      grad.addColorStop(1, "#5e584e");
      ctx2.fillStyle = grad;
      ctx2.beginPath();
      ctx2.ellipse(32, cy2 + height, rx, ry, 0, 0, Math.PI);
      ctx2.lineTo(32 - rx, cy2);
      ctx2.ellipse(32, cy2, rx, ry, 0, Math.PI, Math.PI * 2);
      ctx2.closePath();
      ctx2.fill();
      ctx2.strokeStyle = "#38342d";
      ctx2.lineWidth = 1;
      ctx2.stroke();
      ctx2.fillStyle = "#b8b09e";
      ctx2.beginPath();
      ctx2.ellipse(32, cy2, rx, ry, 0, 0, Math.PI * 2);
      ctx2.fill();
    };
    drawRoundRing(92, 13, 5, 4);
    drawRoundRing(88, 11, 4, 3);
    const shaftLeft = 22;
    const shaftWidth = 20;
    const shaftTop = 24;
    const shaftBottom = 88;
    const shaftGrad = ctx2.createLinearGradient(shaftLeft, 0, shaftLeft + shaftWidth, 0);
    shaftGrad.addColorStop(0, "#736e63");
    shaftGrad.addColorStop(0.18, "#a69f90");
    shaftGrad.addColorStop(0.34, "#cfc8b8");
    shaftGrad.addColorStop(0.55, "#9c9587");
    shaftGrad.addColorStop(0.82, "#575249");
    shaftGrad.addColorStop(0.94, "#45413a");
    shaftGrad.addColorStop(1, "#5e594f");
    ctx2.fillStyle = shaftGrad;
    ctx2.beginPath();
    ctx2.moveTo(shaftLeft, shaftTop);
    ctx2.lineTo(shaftLeft, shaftBottom);
    ctx2.ellipse(32, shaftBottom, 10, 4, 0, Math.PI, 0, true);
    ctx2.lineTo(shaftLeft + shaftWidth, shaftTop);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#36322b";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(shaftLeft, shaftTop);
    ctx2.lineTo(shaftLeft, shaftBottom);
    ctx2.moveTo(shaftLeft + shaftWidth, shaftTop);
    ctx2.lineTo(shaftLeft + shaftWidth, shaftBottom);
    ctx2.stroke();
    const flutes = [
      { x: 25, light: "rgba(235, 228, 212, 0.25)", dark: "rgba(42, 38, 32, 0.28)" },
      { x: 29, light: "rgba(245, 238, 222, 0.30)", dark: "rgba(42, 38, 32, 0.24)" },
      { x: 34, light: "rgba(220, 212, 195, 0.14)", dark: "rgba(36, 32, 26, 0.32)" },
      { x: 38, light: "rgba(180, 172, 156, 0.08)", dark: "rgba(28, 25, 20, 0.36)" }
    ];
    for (const f of flutes) {
      ctx2.fillStyle = f.dark;
      ctx2.fillRect(f.x, shaftTop + 2, 1, shaftBottom - shaftTop - 2);
      ctx2.fillStyle = f.light;
      ctx2.fillRect(f.x + 1, shaftTop + 2, 1, shaftBottom - shaftTop - 2);
    }
    for (const ry of [40, 56, 72]) {
      ctx2.strokeStyle = "rgba(40, 36, 30, 0.65)";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.ellipse(32, ry, 10, 3.5, 0, 0.1, Math.PI - 0.1);
      ctx2.stroke();
      ctx2.strokeStyle = "rgba(230, 222, 205, 0.32)";
      ctx2.beginPath();
      ctx2.ellipse(32, ry + 1, 9.5, 3.2, 0, 0.15, Math.PI * 0.75);
      ctx2.stroke();
    }
    drawRoundRing(24, 11, 4, 2);
    const capGrad = ctx2.createLinearGradient(19, 14, 45, 14);
    capGrad.addColorStop(0, "#7a7365");
    capGrad.addColorStop(0.32, "#cfc6b3");
    capGrad.addColorStop(0.6, "#9c9382");
    capGrad.addColorStop(0.9, "#4f4a40");
    capGrad.addColorStop(1, "#615b4f");
    ctx2.fillStyle = capGrad;
    ctx2.beginPath();
    ctx2.moveTo(19, 15);
    ctx2.lineTo(22, 24);
    ctx2.ellipse(32, 24, 10, 3.5, 0, Math.PI, 0, true);
    ctx2.lineTo(45, 15);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#38342d";
    ctx2.stroke();
    const leaves = [21, 25, 30, 35, 40];
    leaves.forEach((lx, idx) => {
      ctx2.fillStyle = idx < 3 ? "#ded5c1" : "#807868";
      ctx2.fillRect(lx, 17, 2, 5);
      ctx2.fillStyle = idx < 3 ? "#f0e8d5" : "#9c9382";
      ctx2.fillRect(lx, 16, 2, 2);
    });
    ctx2.beginPath();
    ctx2.moveTo(32, 8);
    ctx2.lineTo(46, 15);
    ctx2.lineTo(32, 22);
    ctx2.lineTo(18, 15);
    ctx2.closePath();
    ctx2.fillStyle = "#bfb39a";
    ctx2.fill();
    ctx2.strokeStyle = "#453f34";
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(18, 15);
    ctx2.lineTo(32, 22);
    ctx2.lineTo(32, 24);
    ctx2.lineTo(18, 17);
    ctx2.closePath();
    ctx2.fillStyle = "#8f8572";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 22);
    ctx2.lineTo(46, 15);
    ctx2.lineTo(46, 17);
    ctx2.lineTo(32, 24);
    ctx2.closePath();
    ctx2.fillStyle = "#635c4e";
    ctx2.fill();
  }
  function drawAltar(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.44)";
    ctx2.beginPath();
    ctx2.ellipse(56, 88, 48, 21, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 62);
    ctx2.lineTo(104, 86);
    ctx2.lineTo(56, 110);
    ctx2.lineTo(8, 86);
    ctx2.closePath();
    ctx2.fillStyle = "#968b78";
    ctx2.fill();
    ctx2.strokeStyle = "#3d372e";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(8, 86);
    ctx2.lineTo(56, 110);
    ctx2.lineTo(56, 112);
    ctx2.lineTo(8, 89);
    ctx2.closePath();
    ctx2.fillStyle = "#736a5b";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 110);
    ctx2.lineTo(104, 86);
    ctx2.lineTo(104, 89);
    ctx2.lineTo(56, 112);
    ctx2.closePath();
    ctx2.fillStyle = "#544d42";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 56);
    ctx2.lineTo(96, 76);
    ctx2.lineTo(56, 96);
    ctx2.lineTo(16, 76);
    ctx2.closePath();
    ctx2.fillStyle = "#a39884";
    ctx2.fill();
    ctx2.strokeStyle = "#474036";
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(16, 76);
    ctx2.lineTo(56, 96);
    ctx2.lineTo(56, 102);
    ctx2.lineTo(16, 82);
    ctx2.closePath();
    ctx2.fillStyle = "#7d7363";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 96);
    ctx2.lineTo(96, 76);
    ctx2.lineTo(96, 82);
    ctx2.lineTo(56, 102);
    ctx2.closePath();
    ctx2.fillStyle = "#5c5448";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(20, 48);
    ctx2.lineTo(56, 66);
    ctx2.lineTo(56, 92);
    ctx2.lineTo(20, 74);
    ctx2.closePath();
    ctx2.fillStyle = "#786e5d";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 66);
    ctx2.lineTo(92, 48);
    ctx2.lineTo(92, 74);
    ctx2.lineTo(56, 92);
    ctx2.closePath();
    ctx2.fillStyle = "#595144";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(24, 52);
    ctx2.lineTo(54, 67);
    ctx2.lineTo(54, 88);
    ctx2.lineTo(24, 73);
    ctx2.closePath();
    ctx2.fillStyle = "#8f2428";
    ctx2.fill();
    ctx2.fillStyle = "#e6be60";
    ctx2.fillRect(37.5, 61, 3, 17);
    ctx2.beginPath();
    ctx2.moveTo(32, 64);
    ctx2.lineTo(46, 71);
    ctx2.lineTo(46, 74);
    ctx2.lineTo(32, 67);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(58, 67);
    ctx2.lineTo(88, 52);
    ctx2.lineTo(88, 73);
    ctx2.lineTo(58, 88);
    ctx2.closePath();
    ctx2.fillStyle = "#6e1c20";
    ctx2.fill();
    ctx2.fillStyle = "#c9a149";
    ctx2.fillRect(71.5, 61, 3, 17);
    ctx2.beginPath();
    ctx2.moveTo(66, 71);
    ctx2.lineTo(80, 64);
    ctx2.lineTo(80, 67);
    ctx2.lineTo(66, 74);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 29);
    ctx2.lineTo(94, 48);
    ctx2.lineTo(56, 67);
    ctx2.lineTo(18, 48);
    ctx2.closePath();
    ctx2.fillStyle = "#f2ead6";
    ctx2.fill();
    ctx2.strokeStyle = "#8f7d5d";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(18, 48);
    ctx2.lineTo(56, 67);
    ctx2.lineTo(56, 73);
    ctx2.lineTo(18, 54);
    ctx2.closePath();
    ctx2.fillStyle = "#e0d6bd";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(56, 67);
    ctx2.lineTo(94, 48);
    ctx2.lineTo(94, 54);
    ctx2.lineTo(56, 73);
    ctx2.closePath();
    ctx2.fillStyle = "#c2b699";
    ctx2.fill();
    ctx2.fillStyle = "#472c18";
    ctx2.fillRect(38, 12, 36, 26);
    ctx2.fillStyle = "#664023";
    ctx2.fillRect(40, 14, 32, 22);
    ctx2.fillStyle = "#852428";
    ctx2.fillRect(44, 17, 24, 18);
    ctx2.strokeStyle = "#d9b252";
    ctx2.lineWidth = 1;
    ctx2.strokeRect(43.5, 16.5, 25, 19);
    ctx2.fillStyle = "#9c7830";
    ctx2.fillRect(50, 39, 12, 4);
    ctx2.fillStyle = "#f5d273";
    ctx2.fillRect(55, 8, 3, 33);
    ctx2.fillRect(46, 16, 21, 3);
    ctx2.fillStyle = "#fff0b3";
    ctx2.fillRect(56, 9, 1, 28);
    for (const cx2 of [36, 76]) {
      ctx2.fillStyle = "#8f6b29";
      ctx2.beginPath();
      ctx2.ellipse(cx2, 45, 4.5, 2, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#d4ab4e";
      ctx2.fillRect(cx2 - 1.5, 36, 3, 9);
      ctx2.fillStyle = "#f5d678";
      ctx2.fillRect(cx2 - 1, 36, 1, 9);
      ctx2.fillStyle = "#f7f1e1";
      ctx2.fillRect(cx2 - 1, 28, 2, 8);
      ctx2.fillStyle = "#ff921c";
      ctx2.beginPath();
      ctx2.ellipse(cx2, 25.5, 1.8, 2.8, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#fff9c4";
      ctx2.beginPath();
      ctx2.ellipse(cx2, 26, 0.9, 1.5, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.fillStyle = "#8c2226";
    ctx2.beginPath();
    ctx2.moveTo(40, 47);
    ctx2.lineTo(47, 43.5);
    ctx2.lineTo(54, 47);
    ctx2.lineTo(47, 50.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#f5ecd4";
    ctx2.beginPath();
    ctx2.moveTo(41, 45.5);
    ctx2.lineTo(47, 42.5);
    ctx2.lineTo(53, 45.5);
    ctx2.lineTo(47, 48.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#9e2e2b";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(44, 44);
    ctx2.lineTo(50, 47);
    ctx2.stroke();
    ctx2.fillStyle = "#9c7830";
    ctx2.beginPath();
    ctx2.ellipse(65, 50.5, 3.2, 1.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillRect(64, 46, 2, 4.5);
    ctx2.fillStyle = "#f0cc70";
    ctx2.beginPath();
    ctx2.ellipse(65, 44.5, 3.4, 2.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#fff3bf";
    ctx2.fillRect(63.5, 43.5, 1.2, 2);
    ctx2.fillRect(63, 47, 3, 2);
  }
  function drawLockedDoor(ctx2) {
    drawAutoTiledWall(ctx2, 5, false, 0);
    const a = 0.5 - WALL_THICK_HALF;
    const b = 0.5 + WALL_THICK_HALF;
    fillIsoQuad(
      ctx2,
      isoWallPt(b, 0.14, 52),
      isoWallPt(b, 0.86, 52),
      isoWallPt(b, 0.86, 2),
      isoWallPt(b, 0.14, 2),
      "#254233"
    );
    ctx2.strokeStyle = "rgba(14, 28, 20, 0.55)";
    ctx2.lineWidth = 1;
    for (const vTab of [0.32, 0.5, 0.68]) {
      const t0 = isoWallPt(b, vTab, 2);
      const t1 = isoWallPt(b, vTab, 52);
      ctx2.beginPath();
      ctx2.moveTo(t0.x, t0.y);
      ctx2.lineTo(t1.x, t1.y);
      ctx2.stroke();
    }
    const pL = isoWallPt(b, 0.14, 52);
    const pM = isoWallPt(b, 0.5, 62);
    const pR = isoWallPt(b, 0.86, 52);
    const cL = isoWallPt(b, 0.24, 59);
    const cR = isoWallPt(b, 0.76, 59);
    ctx2.strokeStyle = "#9e9075";
    ctx2.lineWidth = 3;
    ctx2.beginPath();
    ctx2.moveTo(pL.x, pL.y);
    ctx2.quadraticCurveTo(cL.x, cL.y, pM.x, pM.y);
    ctx2.quadraticCurveTo(cR.x, cR.y, pR.x, pR.y);
    ctx2.stroke();
    ctx2.strokeStyle = "#383024";
    ctx2.lineWidth = 1.5;
    ctx2.stroke();
    ctx2.strokeStyle = "#181b1f";
    ctx2.lineWidth = 1.8;
    for (const hz of [16, 36]) {
      const hA = isoWallPt(b, 0.18, hz);
      const hB = isoWallPt(b, 0.82, hz);
      ctx2.beginPath();
      ctx2.moveTo(hA.x, hA.y);
      ctx2.lineTo(hB.x, hB.y);
      ctx2.stroke();
      for (const vr of [0.24, 0.42, 0.58, 0.76]) {
        const rp = isoWallPt(b, vr, hz);
        ctx2.fillStyle = "#5c6470";
        ctx2.fillRect(Math.round(rp.x), Math.round(rp.y) - 1, 1.5, 1.5);
      }
    }
    const seal = isoWallPt(b, 0.5, 27);
    ctx2.fillStyle = "#9e772b";
    ctx2.beginPath();
    ctx2.ellipse(seal.x, seal.y, 3.2, 4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f2cc68";
    ctx2.beginPath();
    ctx2.ellipse(seal.x - 0.5, seal.y - 0.5, 2.2, 3, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#332510";
    ctx2.fillRect(Math.round(seal.x) - 0.5, Math.round(seal.y) - 1, 1, 2.5);
    const sealL = isoWallPt(a, 0.5, 58);
    ctx2.fillStyle = "#d9b152";
    ctx2.fillRect(Math.round(sealL.x) - 1, Math.round(sealL.y) - 2, 3, 3);
  }
  function drawStairsUp(ctx2) {
    const dy = 36;
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 58 + dy, 25, 11, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#7d705a";
    ctx2.beginPath();
    ctx2.moveTo(32, 54);
    ctx2.lineTo(60, 68);
    ctx2.lineTo(60, 26);
    ctx2.lineTo(32, 12);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#b5a689";
    ctx2.beginPath();
    ctx2.moveTo(32, 12);
    ctx2.lineTo(60, 26);
    ctx2.lineTo(63, 24);
    ctx2.lineTo(35, 10);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#3d362b";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#a89a7e";
    ctx2.beginPath();
    ctx2.moveTo(35, 56);
    ctx2.lineTo(35, 27);
    ctx2.quadraticCurveTo(46, 11, 57, 43);
    ctx2.lineTo(57, 67);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#15110e";
    ctx2.beginPath();
    ctx2.moveTo(38, 57);
    ctx2.lineTo(38, 30);
    ctx2.quadraticCurveTo(46, 17, 54, 44);
    ctx2.lineTo(54, 65);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#383024";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(38, 57);
    ctx2.lineTo(38, 30);
    ctx2.quadraticCurveTo(46, 17, 54, 44);
    ctx2.lineTo(54, 65);
    ctx2.stroke();
    ctx2.fillStyle = "#cfc1a3";
    ctx2.fillRect(44, 20, 5, 6);
    ctx2.fillStyle = "#5e5341";
    ctx2.beginPath();
    ctx2.moveTo(8, 56 + dy);
    ctx2.lineTo(32, 68 + dy);
    ctx2.lineTo(58, 55 + dy);
    ctx2.lineTo(58, 28 + dy);
    ctx2.lineTo(36, 17 + dy);
    ctx2.lineTo(8, 44 + dy);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#84735b";
    ctx2.beginPath();
    ctx2.moveTo(1, 96);
    ctx2.lineTo(13, 90);
    ctx2.lineTo(36, 101);
    ctx2.lineTo(24, 108);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#443a2d";
    ctx2.stroke();
    for (let i = 0; i < 5; i++) {
      const x = 10 + i * 7;
      const y = 52 + dy - i * 8;
      ctx2.fillStyle = "#c4b698";
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(x + 20, y + 10);
      ctx2.lineTo(x + 27, y + 6);
      ctx2.lineTo(x + 7, y - 4);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = "#d8cbb0";
      ctx2.fillRect(x + 11, y + 2, 5, 2);
      ctx2.fillStyle = "#eddfbc";
      for (let k = 0; k < 10; k++) ctx2.fillRect(x + 2 * k, y + k - 1, 2, 1);
      ctx2.fillStyle = "#685b47";
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(x + 20, y + 10);
      ctx2.lineTo(x + 20, y + 15);
      ctx2.lineTo(x, y + 5);
      ctx2.closePath();
      ctx2.fill();
    }
    ctx2.strokeStyle = "#b5a689";
    ctx2.lineWidth = 3;
    ctx2.beginPath();
    ctx2.moveTo(8, 43 + dy);
    ctx2.lineTo(36, 15 + dy);
    ctx2.stroke();
    ctx2.strokeStyle = "#2d2f36";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(8, 41 + dy);
    ctx2.lineTo(36, 13 + dy);
    ctx2.stroke();
  }
  function drawStairsDown(ctx2) {
    drawIsoDiamond(ctx2, 32, 24, "#14100d", "#5c5140");
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 5;
      const y = 34 + i * 2.5;
      const shade2 = i === 0 ? "#cfc0a1" : i === 1 ? "#ab9c7e" : i === 2 ? "#85775e" : i === 3 ? "#5e5342" : "#3d352a";
      ctx2.fillStyle = shade2;
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(x + 20, y - 10);
      ctx2.lineTo(x + 24, y - 8);
      ctx2.lineTo(x + 4, y + 2);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillStyle = "#2b241c";
      ctx2.fillRect(x + 2, y + 1, 3, 1);
      ctx2.fillStyle = i < 2 ? "#f0dcb0" : "#a79270";
      for (let k = 0; k < 10; k++) ctx2.fillRect(x + k * 2, Math.round(y) - k, 2, 1);
    }
    ctx2.fillStyle = "#8f8168";
    ctx2.beginPath();
    ctx2.moveTo(4, 38);
    ctx2.lineTo(32, 24);
    ctx2.lineTo(32, 18);
    ctx2.lineTo(4, 32);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#6e624e";
    ctx2.beginPath();
    ctx2.moveTo(32, 24);
    ctx2.lineTo(60, 38);
    ctx2.lineTo(60, 32);
    ctx2.lineTo(32, 18);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#1d2026";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(6, 22);
    ctx2.lineTo(32, 9);
    ctx2.lineTo(58, 22);
    ctx2.stroke();
    ctx2.lineWidth = 1.5;
    for (let b = 0; b <= 6; b++) {
      const t = b / 6;
      const bxL = 8 + t * 24;
      const byL = 31 - t * 12;
      ctx2.beginPath();
      ctx2.moveTo(bxL, byL);
      ctx2.lineTo(bxL, byL - 10);
      ctx2.stroke();
      const bxR = 32 + t * 24;
      const byR = 19 + t * 12;
      ctx2.beginPath();
      ctx2.moveTo(bxR, byR);
      ctx2.lineTo(bxR, byR - 10);
      ctx2.stroke();
    }
    ctx2.fillStyle = "#b5a689";
    ctx2.fillRect(30, 8, 4, 14);
    ctx2.fillStyle = "#786b54";
    ctx2.fillRect(32, 9, 2, 13);
  }
  function drawHearth(ctx2) {
    drawAutoTiledWall(ctx2, 10, false, 0);
    const b = 0.5 + WALL_THICK_HALF;
    fillIsoQuad(
      ctx2,
      isoWallPt(0.08, b + 0.12, 42),
      isoWallPt(0.92, b + 0.12, 42),
      isoWallPt(0.8, b, 76),
      isoWallPt(0.2, b, 76),
      "#8c7e65"
    );
    fillIsoQuad(
      ctx2,
      isoWallPt(0.08, b + 0.12, 37),
      isoWallPt(0.92, b + 0.12, 37),
      isoWallPt(0.92, b + 0.12, 42),
      isoWallPt(0.08, b + 0.12, 42),
      "#b5a689"
    );
    fillIsoQuad(
      ctx2,
      isoWallPt(0.14, b, 36),
      isoWallPt(0.86, b, 36),
      isoWallPt(0.86, b, 1),
      isoWallPt(0.14, b, 1),
      "#1c120c"
    );
    fillIsoQuad(
      ctx2,
      isoWallPt(0.2, b, 24),
      isoWallPt(0.8, b, 24),
      isoWallPt(0.8, b, 2),
      isoWallPt(0.2, b, 2),
      "rgba(180, 62, 18, 0.28)"
    );
    const fPt = isoWallPt(0.5, b, 7);
    const fx = Math.round(fPt.x);
    const fy = Math.round(fPt.y);
    ctx2.strokeStyle = "#472814";
    ctx2.lineWidth = 3;
    ctx2.beginPath();
    ctx2.moveTo(fx - 9, fy + 3);
    ctx2.lineTo(fx + 8, fy - 1);
    ctx2.moveTo(fx - 7, fy - 1);
    ctx2.lineTo(fx + 9, fy + 3);
    ctx2.stroke();
    ctx2.fillStyle = "#d93d14";
    ctx2.beginPath();
    ctx2.moveTo(fx - 8, fy + 2);
    ctx2.quadraticCurveTo(fx - 9, fy - 6, fx - 3, fy - 11);
    ctx2.quadraticCurveTo(fx, fy - 16, fx + 2, fy - 10);
    ctx2.quadraticCurveTo(fx + 8, fy - 7, fx + 7, fy + 2);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#ff991f";
    ctx2.beginPath();
    ctx2.moveTo(fx - 5, fy + 1);
    ctx2.quadraticCurveTo(fx - 4, fy - 8, fx, fy - 12);
    ctx2.quadraticCurveTo(fx + 4, fy - 7, fx + 4, fy + 1);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#fff5b3";
    ctx2.beginPath();
    ctx2.ellipse(fx, fy - 3, 2.5, 3.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    const cPt = isoWallPt(0.5, b, 24);
    ctx2.fillStyle = "#1f2128";
    ctx2.fillRect(Math.round(cPt.x), Math.round(cPt.y) - 11, 2, 8);
    ctx2.beginPath();
    ctx2.arc(Math.round(cPt.x) + 1, Math.round(cPt.y) - 1, 6, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#525763";
    ctx2.fillRect(Math.round(cPt.x) - 2, Math.round(cPt.y) - 4, 3, 2);
    ctx2.fillStyle = "rgba(255, 140, 32, 0.45)";
    ctx2.beginPath();
    ctx2.arc(Math.round(cPt.x) + 1, Math.round(cPt.y) + 2, 4, 0.2, Math.PI - 0.2);
    ctx2.fill();
    const pPt = isoWallPt(0.88, b + 0.04, 24);
    ctx2.fillStyle = "#b8682b";
    ctx2.fillRect(Math.round(pPt.x) - 2, Math.round(pPt.y), 4, 5);
    ctx2.fillStyle = "#e39652";
    ctx2.fillRect(Math.round(pPt.x) - 1, Math.round(pPt.y) + 1, 2, 2);
    const wPt = isoWallPt(0.08, b + 0.08, 6);
    ctx2.fillStyle = "#5c3a20";
    ctx2.fillRect(Math.round(wPt.x) - 3, Math.round(wPt.y) - 4, 7, 5);
    ctx2.fillStyle = "#a67d4c";
    ctx2.fillRect(Math.round(wPt.x) - 2, Math.round(wPt.y) - 3, 3, 2);
    ctx2.fillRect(Math.round(wPt.x) + 1, Math.round(wPt.y) - 1, 2, 2);
  }
  function drawCropBed(ctx2, variant = 0) {
    ctx2.fillStyle = "rgba(18, 13, 9, 0.34)";
    ctx2.beginPath();
    ctx2.moveTo(8, 32);
    ctx2.lineTo(32, 44);
    ctx2.lineTo(56, 32);
    ctx2.lineTo(32, 20);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(8, 25);
    ctx2.lineTo(32, 37);
    ctx2.lineTo(32, 43);
    ctx2.lineTo(8, 31);
    ctx2.closePath();
    ctx2.fillStyle = "#6b482b";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(32, 37);
    ctx2.lineTo(56, 25);
    ctx2.lineTo(56, 31);
    ctx2.lineTo(32, 43);
    ctx2.closePath();
    ctx2.fillStyle = "#4a311d";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(8, 25);
    ctx2.lineTo(32, 13);
    ctx2.lineTo(56, 25);
    ctx2.lineTo(32, 37);
    ctx2.closePath();
    ctx2.fillStyle = "#825a37";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(12, 25);
    ctx2.lineTo(32, 15);
    ctx2.lineTo(52, 25);
    ctx2.lineTo(32, 35);
    ctx2.closePath();
    ctx2.fillStyle = "#3c2a1a";
    ctx2.fill();
    ctx2.fillStyle = "#dce4ec";
    ctx2.fillRect(28, 13, 8, 2);
    if (variant === 0) {
      const cabbages = [
        [23, 22],
        [35, 20],
        [19, 26],
        [31, 26],
        [43, 25],
        [29, 31]
      ];
      for (const [x, y] of cabbages) {
        ctx2.fillStyle = "#264733";
        ctx2.fillRect(x - 3, y - 1, 7, 5);
        ctx2.fillStyle = "#447858";
        ctx2.fillRect(x - 2, y - 2, 5, 4);
        ctx2.fillStyle = "#82b595";
        ctx2.fillRect(x - 1, y - 2, 3, 2);
      }
    } else if (variant === 1) {
      for (const [x, y] of [[20, 23], [32, 19], [44, 24], [30, 29]]) {
        ctx2.fillStyle = "#5c3c22";
        ctx2.fillRect(x, y - 12, 2, 13);
        ctx2.fillStyle = "#d4e0d2";
        ctx2.fillRect(x - 2, y - 3, 2, 4);
        ctx2.fillStyle = "#4c7a3b";
        ctx2.fillRect(x - 3, y - 8, 4, 5);
        ctx2.fillStyle = "#7bb064";
        ctx2.fillRect(x - 2, y - 9, 2, 3);
      }
      ctx2.strokeStyle = "#9c8359";
      ctx2.beginPath();
      ctx2.moveTo(20, 14);
      ctx2.lineTo(32, 10);
      ctx2.lineTo(44, 15);
      ctx2.stroke();
    } else {
      for (const [x, y] of [[22, 24], [32, 21], [28, 29]]) {
        ctx2.fillStyle = "#335927";
        ctx2.fillRect(x - 2, y - 4, 5, 5);
        ctx2.fillStyle = "#6da352";
        ctx2.fillRect(x - 1, y - 6, 3, 4);
      }
      ctx2.fillStyle = "#5c3c22";
      ctx2.fillRect(42, 22, 7, 8);
      ctx2.fillStyle = "#252830";
      ctx2.fillRect(42, 24, 7, 1);
      ctx2.fillRect(42, 28, 7, 1);
      ctx2.fillStyle = "#4c86a8";
      ctx2.fillRect(43, 22, 5, 2);
      ctx2.strokeStyle = "#75502f";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(15, 27);
      ctx2.lineTo(25, 11);
      ctx2.stroke();
      ctx2.fillStyle = "#6d7480";
      ctx2.fillRect(12, 26, 6, 3);
    }
  }
  function drawFountain(ctx2) {
    const cx2 = 44;
    ctx2.fillStyle = "rgba(16, 13, 9, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 56, 36, 16, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawOctagon = (y, rx, ry, fill, stroke) => {
      ctx2.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + Math.PI / 8;
        const px = cx2 + Math.cos(a) * rx;
        const py = y + Math.sin(a) * ry;
        if (i === 0) ctx2.moveTo(px, py);
        else ctx2.lineTo(px, py);
      }
      ctx2.closePath();
      ctx2.fillStyle = fill;
      ctx2.fill();
      if (stroke) {
        ctx2.strokeStyle = stroke;
        ctx2.lineWidth = 1;
        ctx2.stroke();
      }
    };
    drawOctagon(54, 34, 16, "#6e6452", "#3d362b");
    drawOctagon(51, 34, 16, "#9c8f77", "#4a4236");
    const facet = (a0, a1, col) => {
      const x0 = cx2 + Math.cos(a0) * 28;
      const y0 = 39 + Math.sin(a0) * 13;
      const x1 = cx2 + Math.cos(a1) * 28;
      const y1 = 39 + Math.sin(a1) * 13;
      ctx2.beginPath();
      ctx2.moveTo(x0, y0);
      ctx2.lineTo(x1, y1);
      ctx2.lineTo(x1, y1 + 11);
      ctx2.lineTo(x0, y0 + 11);
      ctx2.closePath();
      ctx2.fillStyle = col;
      ctx2.fill();
      ctx2.strokeStyle = "#3d362b";
      ctx2.lineWidth = 1;
      ctx2.stroke();
    };
    facet(Math.PI * 0.875, Math.PI * 0.625, "#8c7f68");
    facet(Math.PI * 0.625, Math.PI * 0.375, "#756a57");
    facet(Math.PI * 0.375, Math.PI * 0.125, "#544b3d");
    drawOctagon(39, 28, 13, "#b8aa90", "#4a4236");
    ctx2.fillStyle = "#485b2c";
    ctx2.fillRect(cx2 - 22, 52, 7, 3);
    ctx2.fillRect(cx2 + 8, 54, 8, 3);
    ctx2.fillStyle = "#e0e8f0";
    ctx2.fillRect(cx2 - 14, 27, 10, 2);
    ctx2.fillRect(cx2 + 6, 28, 7, 2);
    drawOctagon(39, 21, 9.5, "#244d66");
    ctx2.strokeStyle = "#4f91b5";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.ellipse(cx2, 39, 15, 6.5, 0, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.strokeStyle = "#7ec8e8";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 39, 9, 4, 0, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.fillStyle = "#d4f4ff";
    ctx2.fillRect(cx2 - 11, 37, 5, 1);
    ctx2.fillRect(cx2 + 5, 41, 6, 1);
    ctx2.fillStyle = "#595042";
    ctx2.fillRect(cx2 - 4, 15, 8, 24);
    ctx2.fillStyle = "#9c8f78";
    ctx2.fillRect(cx2 - 4, 15, 4, 24);
    ctx2.fillStyle = "#6e6350";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 25, 11, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#c4b69b";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 23, 12, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#5da9cf";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 23, 9, 3, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#6e6350";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 15.5, 6.5, 2.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#d4c6ab";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 14, 7, 2.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#7ec8e8";
    ctx2.beginPath();
    ctx2.ellipse(cx2, 14, 4.5, 1.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b5e8fc";
    ctx2.fillRect(cx2 - 1, 6, 2, 8);
    ctx2.fillStyle = "#eefbff";
    ctx2.fillRect(cx2 - 1, 5, 1, 5);
    ctx2.strokeStyle = "#93d8f2";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(cx2 - 10, 24);
    ctx2.quadraticCurveTo(cx2 - 14, 30, cx2 - 12, 38);
    ctx2.moveTo(cx2 + 10, 24);
    ctx2.quadraticCurveTo(cx2 + 14, 30, cx2 + 12, 38);
    ctx2.stroke();
    ctx2.fillStyle = "#e0f7ff";
    ctx2.fillRect(cx2 - 14, 38, 4, 2);
    ctx2.fillRect(cx2 + 10, 38, 4, 2);
  }
  function drawGardenBush(ctx2) {
    const rand = makeRng(443);
    ctx2.fillStyle = "rgba(16, 14, 10, 0.34)";
    ctx2.beginPath();
    ctx2.ellipse(32, 38, 16, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#3b2919";
    ctx2.fillRect(30, 33, 4, 4);
    const blobs = [
      { x: 24, y: 29, r: 9, c: "#1f3317" },
      { x: 40, y: 29, r: 9, c: "#1b2b14" },
      { x: 32, y: 24, r: 12, c: "#28401e" },
      { x: 29, y: 21, r: 9, c: "#3b5d2a" }
    ];
    for (const b of blobs) {
      ctx2.fillStyle = b.c;
      ctx2.beginPath();
      ctx2.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx2.fill();
    }
    for (let i = 0; i < 42; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * 13;
      const px = Math.round(31 + Math.cos(a) * d);
      const py = Math.round(25 + Math.sin(a) * d * 0.72);
      ctx2.fillStyle = py < 21 ? "#6b9143" : py < 27 ? "#4a6e2f" : "#2c451e";
      ctx2.fillRect(px, py, 2, 2);
    }
    ctx2.fillStyle = "#9e88c2";
    ctx2.fillRect(25, 19, 2, 1);
    ctx2.fillRect(35, 22, 2, 1);
    ctx2.fillRect(29, 26, 2, 1);
  }
  function drawGrainSacks(ctx2, variant = 0) {
    ctx2.fillStyle = "rgba(18, 13, 9, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 39, 19, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawBurlapSack = (x, y, w, h, openGrain = false) => {
      const cx2 = x + w / 2;
      const cy2 = y + h * 0.58;
      ctx2.fillStyle = "#382a1a";
      ctx2.beginPath();
      ctx2.ellipse(cx2, cy2, w * 0.56, h * 0.52, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#7d663f";
      ctx2.beginPath();
      ctx2.ellipse(cx2, cy2, w * 0.5, h * 0.46, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#a88d5c";
      ctx2.beginPath();
      ctx2.ellipse(cx2 - 1.5, cy2 - 1, w * 0.36, h * 0.36, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#c4a875";
      ctx2.beginPath();
      ctx2.ellipse(cx2 - 2.5, cy2 - 2, w * 0.2, h * 0.22, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.strokeStyle = "#5c4628";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.arc(cx2, cy2 + 1, w * 0.36, 0.2, Math.PI - 0.2);
      ctx2.stroke();
      if (openGrain) {
        ctx2.fillStyle = "#e0be62";
        ctx2.beginPath();
        ctx2.ellipse(cx2, y + 1, w * 0.36, 2.8, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.fillStyle = "#f5dc8a";
        ctx2.beginPath();
        ctx2.ellipse(cx2 - 1, y + 0.5, w * 0.22, 1.5, 0, 0, Math.PI * 2);
        ctx2.fill();
      } else {
        ctx2.fillStyle = "#4f3a20";
        ctx2.fillRect(cx2 - w * 0.22, y - 1, w * 0.44, 2);
        ctx2.fillStyle = "#c4a875";
        ctx2.beginPath();
        ctx2.ellipse(cx2, y - 2.5, w * 0.24, 2, 0, 0, Math.PI * 2);
        ctx2.fill();
      }
    };
    if (variant === 0) {
      drawBurlapSack(15, 25, 14, 14, false);
      drawBurlapSack(31, 27, 15, 13, false);
      drawBurlapSack(23, 18, 13, 12, false);
    } else if (variant === 1) {
      drawBurlapSack(16, 23, 16, 16, true);
      drawBurlapSack(34, 26, 13, 13, false);
      ctx2.fillStyle = "#e0be62";
      ctx2.fillRect(14, 40, 8, 2);
      ctx2.strokeStyle = "#6b4728";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(28, 22);
      ctx2.lineTo(39, 10);
      ctx2.stroke();
    } else {
      drawBurlapSack(16, 25, 14, 14, false);
      const drawAmphora = (cx2, cy2) => {
        ctx2.fillStyle = "#3d2013";
        ctx2.beginPath();
        ctx2.ellipse(cx2, cy2 - 2, 6, 7.5, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.fillStyle = "#8f4f33";
        ctx2.beginPath();
        ctx2.ellipse(cx2, cy2 - 2, 5, 6.5, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.fillStyle = "#b56c4a";
        ctx2.beginPath();
        ctx2.ellipse(cx2 - 1.5, cy2 - 3.5, 2.2, 4, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.fillStyle = "#6b3a24";
        ctx2.fillRect(cx2 - 2.5, cy2 - 11, 5, 3.5);
        ctx2.fillStyle = "#3d2013";
        ctx2.beginPath();
        ctx2.ellipse(cx2, cy2 - 11, 3, 1.3, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.strokeStyle = "#6b3a24";
        ctx2.lineWidth = 1.2;
        ctx2.beginPath();
        ctx2.arc(cx2 - 4.5, cy2 - 6.5, 2, Math.PI * 0.5, Math.PI * 1.5);
        ctx2.stroke();
        ctx2.beginPath();
        ctx2.arc(cx2 + 4.5, cy2 - 6.5, 2, -Math.PI * 0.5, Math.PI * 0.5);
        ctx2.stroke();
      };
      drawAmphora(38, 35);
      drawAmphora(46, 32);
    }
  }
  function drawBarrelCrate(ctx2, variant = 0) {
    ctx2.fillStyle = "rgba(18, 13, 9, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 39, 20, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    if (variant === 0) {
      ctx2.fillStyle = "#3d2514";
      ctx2.fillRect(17, 30, 4, 10);
      ctx2.fillRect(39, 36, 4, 9);
      ctx2.save();
      ctx2.translate(31, 25);
      ctx2.rotate(0.42);
      ctx2.fillStyle = "#2d1c0f";
      ctx2.beginPath();
      ctx2.ellipse(0, 0, 17, 10, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#6b4426";
      ctx2.beginPath();
      ctx2.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#946138";
      ctx2.beginPath();
      ctx2.ellipse(0, -2.5, 14, 4.5, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.strokeStyle = "#252830";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(-8, -8);
      ctx2.quadraticCurveTo(-5, 0, -8, 8);
      ctx2.moveTo(8, -8);
      ctx2.quadraticCurveTo(11, 0, 8, 8);
      ctx2.stroke();
      ctx2.fillStyle = "#4d301a";
      ctx2.beginPath();
      ctx2.ellipse(14, 0, 3.5, 7, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#d4af52";
      ctx2.fillRect(15, 0, 4, 2);
      ctx2.restore();
    } else if (variant === 1) {
      const drawVBarrel = (x, y) => {
        ctx2.fillStyle = "#2d1c0f";
        ctx2.fillRect(x, y, 14, 18);
        ctx2.fillStyle = "#6b4426";
        ctx2.fillRect(x + 1, y + 1, 12, 16);
        ctx2.fillStyle = "#916038";
        ctx2.fillRect(x + 2, y + 1, 5, 16);
        ctx2.fillStyle = "#52331b";
        ctx2.beginPath();
        ctx2.ellipse(x + 7, y + 18, 7, 2.8, 0, 0, Math.PI);
        ctx2.fill();
        ctx2.fillStyle = "#8c5d37";
        ctx2.beginPath();
        ctx2.ellipse(x + 7, y, 7, 2.8, 0, 0, Math.PI * 2);
        ctx2.fill();
        ctx2.strokeStyle = "#362112";
        ctx2.lineWidth = 1;
        ctx2.stroke();
        ctx2.strokeStyle = "#252830";
        ctx2.lineWidth = 1.8;
        for (const ay of [y + 5, y + 13]) {
          ctx2.beginPath();
          ctx2.ellipse(x + 7, ay, 7, 2.2, 0, 0, Math.PI);
          ctx2.stroke();
        }
      };
      drawVBarrel(15, 20);
      drawVBarrel(33, 22);
      ctx2.fillStyle = "#9e5c3a";
      ctx2.beginPath();
      ctx2.ellipse(22, 16, 3.2, 4, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#c47b54";
      ctx2.fillRect(20.5, 13, 1.5, 4);
    } else {
      const drawCrate = (x, y) => {
        ctx2.beginPath();
        ctx2.moveTo(x, y);
        ctx2.lineTo(x + 10, y - 5);
        ctx2.lineTo(x + 20, y);
        ctx2.lineTo(x + 10, y + 5);
        ctx2.closePath();
        ctx2.fillStyle = "#9e6f44";
        ctx2.fill();
        ctx2.beginPath();
        ctx2.moveTo(x, y);
        ctx2.lineTo(x + 10, y + 5);
        ctx2.lineTo(x + 10, y + 16);
        ctx2.lineTo(x, y + 11);
        ctx2.closePath();
        ctx2.fillStyle = "#754e2d";
        ctx2.fill();
        ctx2.beginPath();
        ctx2.moveTo(x + 10, y + 5);
        ctx2.lineTo(x + 20, y);
        ctx2.lineTo(x + 20, y + 11);
        ctx2.lineTo(x + 10, y + 16);
        ctx2.closePath();
        ctx2.fillStyle = "#4e331c";
        ctx2.fill();
        ctx2.strokeStyle = "#332010";
        ctx2.lineWidth = 1;
        ctx2.beginPath();
        ctx2.moveTo(x + 1, y + 1);
        ctx2.lineTo(x + 9, y + 15);
        ctx2.moveTo(x + 11, y + 15);
        ctx2.lineTo(x + 19, y + 1);
        ctx2.stroke();
      };
      drawCrate(14, 24);
      drawCrate(30, 26);
      drawCrate(22, 13);
    }
  }
  function drawStableManger(ctx2, variant = 0) {
    ctx2.fillStyle = "rgba(18, 13, 9, 0.34)";
    ctx2.beginPath();
    ctx2.ellipse(32, 38, 18, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#3b2413";
    ctx2.fillRect(15, 30, 3, 10);
    ctx2.fillRect(46, 30, 3, 10);
    ctx2.fillRect(30, 36, 3, 8);
    ctx2.beginPath();
    ctx2.moveTo(12, 24);
    ctx2.lineTo(36, 36);
    ctx2.lineTo(36, 28);
    ctx2.lineTo(12, 16);
    ctx2.closePath();
    ctx2.fillStyle = "#6b4528";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 36);
    ctx2.lineTo(50, 29);
    ctx2.lineTo(50, 21);
    ctx2.lineTo(36, 28);
    ctx2.closePath();
    ctx2.fillStyle = "#472d19";
    ctx2.fill();
    if (variant === 0) {
      ctx2.beginPath();
      ctx2.moveTo(14, 17);
      ctx2.lineTo(28, 11);
      ctx2.lineTo(48, 21);
      ctx2.lineTo(36, 28);
      ctx2.closePath();
      ctx2.fillStyle = "#b58d38";
      ctx2.fill();
      ctx2.fillStyle = "#dbb356";
      ctx2.fillRect(20, 14, 16, 6);
      ctx2.fillStyle = "#f0cf78";
      ctx2.fillRect(24, 13, 9, 3);
    } else {
      ctx2.beginPath();
      ctx2.moveTo(15, 17);
      ctx2.lineTo(29, 11);
      ctx2.lineTo(47, 20);
      ctx2.lineTo(35, 27);
      ctx2.closePath();
      ctx2.fillStyle = "#2e5d7a";
      ctx2.fill();
      ctx2.fillStyle = "#6eb4d9";
      ctx2.fillRect(24, 17, 10, 2);
      ctx2.fillRect(30, 20, 6, 1);
      ctx2.fillStyle = "#5c3c22";
      ctx2.fillRect(46, 32, 7, 8);
      ctx2.fillStyle = "#252830";
      ctx2.fillRect(46, 34, 7, 1);
      ctx2.fillRect(46, 38, 7, 1);
    }
  }
  function drawStableHorse(ctx2, variant = 0, animFrame = 0) {
    const pal = variant === 0 ? { dark: "#452613", mid: "#6e3f20", light: "#8f5730", hi: "#b07144", mane: "#1f130c", saddle: "#4a3220" } : { dark: "#54575c", mid: "#84888f", light: "#adb2ba", hi: "#cfd4dc", mane: "#383a3e", saddle: "#5c3c24" };
    ctx2.fillStyle = "rgba(18, 13, 9, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(31, 45, 18, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = pal.dark;
    ctx2.fillRect(18, 30, 4, 14);
    ctx2.fillRect(24, 32, 4, 14);
    ctx2.fillRect(35, 33, 4, 14);
    ctx2.fillRect(40, 31, 4, 14);
    ctx2.fillStyle = pal.mid;
    ctx2.fillRect(19, 31, 2, 10);
    ctx2.fillRect(36, 34, 2, 10);
    ctx2.fillStyle = "#1c1510";
    ctx2.fillRect(18, 43, 4, 2);
    ctx2.fillRect(24, 45, 4, 2);
    ctx2.fillRect(35, 46, 4, 2);
    ctx2.fillRect(40, 44, 4, 2);
    ctx2.fillStyle = pal.dark;
    ctx2.beginPath();
    ctx2.ellipse(30, 27, 14, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = pal.mid;
    ctx2.beginPath();
    ctx2.ellipse(30, 26, 13, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = pal.light;
    ctx2.beginPath();
    ctx2.ellipse(29, 23, 10, 4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = pal.hi;
    ctx2.fillRect(24, 21, 9, 2);
    ctx2.fillStyle = pal.saddle;
    ctx2.fillRect(25, 20, 9, 6);
    ctx2.fillStyle = "#2b1d12";
    ctx2.fillRect(29, 26, 2, 8);
    ctx2.fillStyle = "#c4a052";
    ctx2.fillRect(29, 29, 2, 2);
    const headDrop = animFrame === 1 ? 3 : 0;
    const tailShift = animFrame === 1 ? -2 : 0;
    if (variant === 1) {
      ctx2.beginPath();
      ctx2.moveTo(37, 23);
      ctx2.lineTo(48, 29 + headDrop);
      ctx2.lineTo(46, 35 + headDrop);
      ctx2.lineTo(35, 28);
      ctx2.closePath();
      ctx2.fillStyle = pal.mid;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(46, 29 + headDrop);
      ctx2.lineTo(52, 36 + headDrop);
      ctx2.lineTo(49, 41 + headDrop);
      ctx2.lineTo(44, 37 + headDrop);
      ctx2.closePath();
      ctx2.fillStyle = pal.light;
      ctx2.fill();
      ctx2.fillStyle = pal.dark;
      ctx2.fillRect(46, 27 + headDrop, 2, 3);
      ctx2.fillStyle = "#1c1510";
      ctx2.fillRect(48, 34 + headDrop, 2, 2);
      ctx2.fillStyle = pal.mane;
      ctx2.fillRect(39, 23 + Math.floor(headDrop * 0.5), 6, 4);
      ctx2.fillRect(14 + tailShift, 24, 4, 11);
      ctx2.fillRect(13 + tailShift, 31, 3, 6);
    } else {
      ctx2.beginPath();
      ctx2.moveTo(36, 24);
      ctx2.lineTo(40, 12 + headDrop);
      ctx2.lineTo(45, 13 + headDrop);
      ctx2.lineTo(42, 27);
      ctx2.closePath();
      ctx2.fillStyle = pal.mid;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(40, 11 + headDrop);
      ctx2.lineTo(47, 10 + headDrop);
      ctx2.lineTo(51, 16 + headDrop);
      ctx2.lineTo(46, 18 + headDrop);
      ctx2.lineTo(40, 15 + headDrop);
      ctx2.closePath();
      ctx2.fillStyle = pal.light;
      ctx2.fill();
      ctx2.fillStyle = pal.dark;
      ctx2.fillRect(41, 8 + headDrop, 2, 3);
      ctx2.fillStyle = "#1c1510";
      ctx2.fillRect(45, 12 + headDrop, 2, 2);
      ctx2.fillRect(50, 15 + headDrop, 1, 2);
      ctx2.fillStyle = pal.mane;
      ctx2.fillRect(36, 11 + Math.floor(headDrop * 0.5), 4, 10);
      ctx2.fillRect(14 + tailShift, 24, 4, 11);
      ctx2.fillRect(13 + tailShift, 31, 3, 6);
    }
  }
  function drawDiningTable(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.34)";
    ctx2.beginPath();
    ctx2.ellipse(32, 42, 24, 10, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#382212";
    ctx2.fillRect(13, 28, 4, 15);
    ctx2.fillRect(47, 28, 4, 15);
    ctx2.fillRect(30, 35, 4, 15);
    ctx2.fillStyle = "#52351e";
    ctx2.beginPath();
    ctx2.moveTo(2, 22);
    ctx2.lineTo(36, 39);
    ctx2.lineTo(36, 44);
    ctx2.lineTo(2, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#3b2514";
    ctx2.beginPath();
    ctx2.moveTo(36, 39);
    ctx2.lineTo(62, 26);
    ctx2.lineTo(62, 31);
    ctx2.lineTo(36, 44);
    ctx2.closePath();
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(2, 22);
    ctx2.lineTo(28, 9);
    ctx2.lineTo(62, 26);
    ctx2.lineTo(36, 39);
    ctx2.closePath();
    ctx2.fillStyle = "#704b2d";
    ctx2.fill();
    ctx2.strokeStyle = "#362213";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    const drawPlate = (px, py) => {
      ctx2.fillStyle = "#5c636b";
      ctx2.beginPath();
      ctx2.ellipse(px, py, 5, 2.5, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#d4dbe0";
      ctx2.beginPath();
      ctx2.ellipse(px, py - 0.5, 4, 2, 0, 0, Math.PI * 2);
      ctx2.fill();
    };
    drawPlate(16, 22);
    drawPlate(32, 30);
    drawPlate(46, 24);
    drawPlate(30, 16);
    ctx2.fillStyle = "#9e5d38";
    ctx2.fillRect(23, 18, 4, 6);
    ctx2.fillStyle = "#c47b4e";
    ctx2.fillRect(24, 19, 2, 4);
    ctx2.fillStyle = "#c78c3e";
    ctx2.fillRect(36, 22, 6, 3);
    ctx2.fillStyle = "#e0ab5c";
    ctx2.fillRect(37, 21, 4, 2);
    ctx2.fillStyle = "#1f2126";
    ctx2.fillRect(31, 22, 4, 2);
    ctx2.fillStyle = "#f2ead4";
    ctx2.fillRect(32, 16, 2, 6);
    ctx2.fillStyle = "#ffbe42";
    ctx2.fillRect(32, 13, 2, 3);
  }
  function drawRefectoryBench(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.34)";
    ctx2.beginPath();
    ctx2.ellipse(32, 36, 18, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#382314";
    ctx2.fillRect(15, 25, 4, 11);
    ctx2.fillRect(41, 37, 4, 10);
    ctx2.strokeStyle = "#2e1b0e";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(17, 32);
    ctx2.lineTo(43, 44);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(10, 24);
    ctx2.lineTo(22, 18);
    ctx2.lineTo(52, 33);
    ctx2.lineTo(40, 39);
    ctx2.closePath();
    ctx2.fillStyle = "#7a5130";
    ctx2.fill();
    ctx2.strokeStyle = "#362112";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#4f331d";
    ctx2.beginPath();
    ctx2.moveTo(10, 24);
    ctx2.lineTo(40, 39);
    ctx2.lineTo(40, 42);
    ctx2.lineTo(10, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#362112";
    ctx2.beginPath();
    ctx2.moveTo(40, 39);
    ctx2.lineTo(52, 33);
    ctx2.lineTo(52, 36);
    ctx2.lineTo(40, 42);
    ctx2.closePath();
    ctx2.fill();
  }
  function drawKitchenTable(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(32, 43, 22, 9, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#3b2414";
    ctx2.fillRect(11, 28, 4, 17);
    ctx2.fillRect(49, 28, 4, 17);
    ctx2.fillRect(30, 36, 4, 15);
    ctx2.beginPath();
    ctx2.moveTo(8, 24);
    ctx2.lineTo(32, 36);
    ctx2.lineTo(56, 24);
    ctx2.lineTo(32, 12);
    ctx2.closePath();
    ctx2.fillStyle = "#96714c";
    ctx2.fill();
    ctx2.strokeStyle = "#3d2817";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#63472d";
    ctx2.beginPath();
    ctx2.moveTo(8, 24);
    ctx2.lineTo(32, 36);
    ctx2.lineTo(32, 41);
    ctx2.lineTo(8, 29);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#47321e";
    ctx2.beginPath();
    ctx2.moveTo(32, 36);
    ctx2.lineTo(56, 24);
    ctx2.lineTo(56, 29);
    ctx2.lineTo(32, 41);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#9e6224";
    ctx2.beginPath();
    ctx2.ellipse(20, 23, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#e6ad5e";
    ctx2.beginPath();
    ctx2.ellipse(19.5, 22, 3.6, 1.9, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f0e8d5";
    ctx2.beginPath();
    ctx2.ellipse(28, 26, 3.5, 1.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9e531e";
    ctx2.beginPath();
    ctx2.ellipse(35.5, 21, 5, 2.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b56328";
    ctx2.fillRect(31, 14, 9, 7);
    ctx2.fillStyle = "#e69852";
    ctx2.fillRect(32, 15, 3.5, 5.5);
    ctx2.fillStyle = "#3d2312";
    ctx2.beginPath();
    ctx2.ellipse(35.5, 14, 4.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#3d7d47";
    ctx2.beginPath();
    ctx2.ellipse(45, 22, 3.5, 2.6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#73bd7a";
    ctx2.beginPath();
    ctx2.ellipse(44.5, 21, 2.2, 1.6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9c5c38";
    ctx2.beginPath();
    ctx2.ellipse(31.5, 28, 4, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawCobweb(ctx2) {
    ctx2.strokeStyle = "rgba(215, 212, 200, 0.36)";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(1, 1);
    ctx2.lineTo(22, 4);
    ctx2.moveTo(1, 1);
    ctx2.lineTo(18, 16);
    ctx2.moveTo(1, 1);
    ctx2.lineTo(10, 22);
    ctx2.moveTo(1, 1);
    ctx2.lineTo(3, 21);
    ctx2.moveTo(7, 2);
    ctx2.quadraticCurveTo(6, 6, 2, 7);
    ctx2.moveTo(13, 3);
    ctx2.quadraticCurveTo(11, 11, 3, 13);
    ctx2.moveTo(19, 4);
    ctx2.quadraticCurveTo(15, 15, 4, 19);
    ctx2.stroke();
  }
  function drawWallCross(ctx2) {
    const wPt = (u, z2) => ({
      x: 12 + u,
      y: 16 + u * 0.5 - z2
    });
    const quad = (u0, u1, z0, z1, col) => {
      const a = wPt(u0, z1);
      const b = wPt(u1, z1);
      const c = wPt(u1, z0);
      const d = wPt(u0, z0);
      ctx2.fillStyle = col;
      ctx2.beginPath();
      ctx2.moveTo(a.x, a.y);
      ctx2.lineTo(b.x, b.y);
      ctx2.lineTo(c.x, c.y);
      ctx2.lineTo(d.x, d.y);
      ctx2.closePath();
      ctx2.fill();
    };
    quad(-1, 3, -12, 11, "rgba(35, 28, 20, 0.35)");
    quad(-7, 9, 1, 5, "rgba(35, 28, 20, 0.35)");
    quad(-2, 2, -11, 12, "#4a2f1a");
    quad(-8, 8, 2, 6, "#4a2f1a");
    quad(-2, 0.5, -10, 12, "#855a36");
    quad(-8, 7, 3.5, 6, "#855a36");
  }
  function drawGalleryWindow(ctx2) {
    const wPt = (u, z2) => ({
      x: 4 + u * 24,
      y: 34 + u * 12 - z2
    });
    const bL = wPt(0.12, 0);
    const bR = wPt(0.88, 0);
    const sL = wPt(0.12, 20);
    const sR = wPt(0.88, 20);
    const apex = wPt(0.5, 30);
    ctx2.fillStyle = "#3b3329";
    ctx2.beginPath();
    ctx2.moveTo(bL.x, bL.y);
    ctx2.lineTo(bR.x, bR.y);
    ctx2.lineTo(sR.x, sR.y);
    ctx2.quadraticCurveTo(wPt(0.85, 27).x, wPt(0.85, 27).y, apex.x, apex.y);
    ctx2.quadraticCurveTo(wPt(0.15, 27).x, wPt(0.15, 27).y, sL.x, sL.y);
    ctx2.closePath();
    ctx2.fill();
    const gBL = wPt(0.2, 2);
    const gBR = wPt(0.8, 2);
    const gSL = wPt(0.2, 19);
    const gSR = wPt(0.8, 19);
    const gApex = wPt(0.5, 28);
    ctx2.fillStyle = "#4f5c6e";
    ctx2.beginPath();
    ctx2.moveTo(gBL.x, gBL.y);
    ctx2.lineTo(gBR.x, gBR.y);
    ctx2.lineTo(gSR.x, gSR.y);
    ctx2.quadraticCurveTo(wPt(0.76, 25).x, wPt(0.76, 25).y, gApex.x, gApex.y);
    ctx2.quadraticCurveTo(wPt(0.24, 25).x, wPt(0.24, 25).y, gSL.x, gSL.y);
    ctx2.closePath();
    ctx2.fill();
    fillIsoQuad(ctx2, wPt(0.24, 18), wPt(0.52, 21), wPt(0.42, 6), wPt(0.24, 8), "rgba(205, 224, 245, 0.26)");
    fillIsoQuad(ctx2, wPt(0.08, 2), wPt(0.92, 2), wPt(0.92, -1), wPt(0.08, -1), "#b8ad97");
    ctx2.strokeStyle = "#24272e";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    const pM0 = wPt(0.5, 2);
    const pM1 = wPt(0.5, 27);
    ctx2.moveTo(pM0.x, pM0.y);
    ctx2.lineTo(pM1.x, pM1.y);
    const pH0 = wPt(0.2, 11);
    const pH1 = wPt(0.8, 11);
    ctx2.moveTo(pH0.x, pH0.y);
    ctx2.lineTo(pH1.x, pH1.y);
    ctx2.stroke();
  }
  function drawStainedGlassWindow(ctx2) {
    const wPt = (u, z2) => ({
      x: 4 + u * 24,
      y: 44 + u * 12 - z2
    });
    const bL = wPt(0, 0);
    const bR = wPt(1, 0);
    const sL = wPt(0, 28);
    const sR = wPt(1, 28);
    const apex = wPt(0.5, 42);
    ctx2.fillStyle = "#383024";
    ctx2.beginPath();
    ctx2.moveTo(bL.x, bL.y);
    ctx2.lineTo(bR.x, bR.y);
    ctx2.lineTo(sR.x, sR.y);
    ctx2.quadraticCurveTo(wPt(0.9, 38).x, wPt(0.9, 38).y, apex.x, apex.y);
    ctx2.quadraticCurveTo(wPt(0.1, 38).x, wPt(0.1, 38).y, sL.x, sL.y);
    ctx2.closePath();
    ctx2.fill();
    fillIsoQuad(ctx2, wPt(0.12, 16), wPt(0.46, 16), wPt(0.46, 3), wPt(0.12, 3), "#244e8a");
    fillIsoQuad(ctx2, wPt(0.16, 14), wPt(0.42, 14), wPt(0.42, 5), wPt(0.16, 5), "#3c78bf");
    fillIsoQuad(ctx2, wPt(0.54, 16), wPt(0.88, 16), wPt(0.88, 3), wPt(0.54, 3), "#2c7a5c");
    fillIsoQuad(ctx2, wPt(0.58, 14), wPt(0.84, 14), wPt(0.84, 5), wPt(0.58, 5), "#52b38a");
    fillIsoQuad(ctx2, wPt(0.12, 28), wPt(0.46, 28), wPt(0.46, 18), wPt(0.12, 18), "#942828");
    fillIsoQuad(ctx2, wPt(0.16, 26), wPt(0.42, 26), wPt(0.42, 20), wPt(0.16, 20), "#cf4a44");
    fillIsoQuad(ctx2, wPt(0.54, 28), wPt(0.88, 28), wPt(0.88, 18), wPt(0.54, 18), "#c78c2e");
    fillIsoQuad(ctx2, wPt(0.58, 26), wPt(0.84, 26), wPt(0.84, 20), wPt(0.58, 20), "#f0ca65");
    fillIsoQuad(ctx2, wPt(0.24, 34), wPt(0.76, 34), wPt(0.76, 29), wPt(0.24, 29), "#e0b048");
    fillIsoQuad(ctx2, wPt(0.38, 39), wPt(0.62, 39), wPt(0.62, 34), wPt(0.38, 34), "#bf3a36");
    ctx2.strokeStyle = "#1b1712";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    for (const lz of [9, 17, 23, 29]) {
      const pA = wPt(0.12, lz);
      const pB = wPt(0.88, lz);
      ctx2.moveTo(pA.x, pA.y);
      ctx2.lineTo(pB.x, pB.y);
    }
    const mBot = wPt(0.5, 2);
    const mTop = wPt(0.5, 34);
    ctx2.moveTo(mBot.x, mBot.y);
    ctx2.lineTo(mTop.x, mTop.y);
    ctx2.stroke();
  }
  function drawRomanesqueWindow(ctx2) {
    const wPt = (u, z2) => ({
      x: 4 + u * 24,
      y: 38 + u * 12 - z2
    });
    const bL = wPt(0.08, 0);
    const bR = wPt(0.92, 0);
    const sL = wPt(0.08, 19);
    const sR = wPt(0.92, 19);
    const apex = wPt(0.5, 31);
    ctx2.fillStyle = "#473e31";
    ctx2.beginPath();
    ctx2.moveTo(bL.x, bL.y);
    ctx2.lineTo(bR.x, bR.y);
    ctx2.lineTo(sR.x, sR.y);
    ctx2.quadraticCurveTo(wPt(0.84, 29).x, wPt(0.84, 29).y, apex.x, apex.y);
    ctx2.quadraticCurveTo(wPt(0.16, 29).x, wPt(0.16, 29).y, sL.x, sL.y);
    ctx2.closePath();
    ctx2.fill();
    fillIsoQuad(ctx2, wPt(0.04, 2), wPt(0.96, 2), wPt(0.96, 0), wPt(0.04, 0), "#9e9078");
    fillIsoQuad(ctx2, wPt(0.18, 20), wPt(0.45, 20), wPt(0.45, 3), wPt(0.18, 3), "#9c834c");
    fillIsoQuad(ctx2, wPt(0.22, 18), wPt(0.41, 18), wPt(0.41, 5), wPt(0.22, 5), "#e3c984");
    fillIsoQuad(ctx2, wPt(0.55, 20), wPt(0.82, 20), wPt(0.82, 3), wPt(0.55, 3), "#9c834c");
    fillIsoQuad(ctx2, wPt(0.59, 18), wPt(0.78, 18), wPt(0.78, 5), wPt(0.59, 5), "#e3c984");
    fillIsoQuad(ctx2, wPt(0.45, 21), wPt(0.55, 21), wPt(0.55, 2), wPt(0.45, 2), "#8c7e68");
    fillIsoQuad(ctx2, wPt(0.32, 27), wPt(0.68, 27), wPt(0.68, 22), wPt(0.32, 22), "#d6ba76");
  }
  function drawScriptoriumStainedGlass(ctx2) {
    const wPt = (u, z2) => ({
      x: 4 + u * 48,
      y: 50 + u * 24 - z2
    });
    const bL = wPt(0, 0);
    const bR = wPt(1, 0);
    const sL = wPt(0, 34);
    const sR = wPt(1, 34);
    const apex = wPt(0.5, 48);
    ctx2.fillStyle = "#362e23";
    ctx2.beginPath();
    ctx2.moveTo(bL.x, bL.y);
    ctx2.lineTo(bR.x, bR.y);
    ctx2.lineTo(sR.x, sR.y);
    ctx2.quadraticCurveTo(wPt(0.9, 44).x, wPt(0.9, 44).y, apex.x, apex.y);
    ctx2.quadraticCurveTo(wPt(0.1, 44).x, wPt(0.1, 44).y, sL.x, sL.y);
    ctx2.closePath();
    ctx2.fill();
    fillIsoQuad(ctx2, wPt(0, 2), wPt(1, 2), wPt(1, 0), wPt(0, 0), "#9c8d73");
    const panes = [
      { u0: 0.08, u1: 0.32, dark: "#275796", bright: "#5298e8" },
      { u0: 0.38, u1: 0.62, dark: "#c78c2e", bright: "#fae082" },
      { u0: 0.68, u1: 0.92, dark: "#2e8061", bright: "#5ec99d" }
    ];
    for (const p of panes) {
      fillIsoQuad(ctx2, wPt(p.u0, 32), wPt(p.u1, 32), wPt(p.u1, 3), wPt(p.u0, 3), p.dark);
      fillIsoQuad(ctx2, wPt(p.u0 + 0.03, 30), wPt(p.u1 - 0.03, 30), wPt(p.u1 - 0.03, 5), wPt(p.u0 + 0.03, 5), p.bright);
    }
    fillIsoQuad(ctx2, wPt(0.26, 40), wPt(0.74, 40), wPt(0.74, 34), wPt(0.26, 34), "#e8b954");
    fillIsoQuad(ctx2, wPt(0.38, 45), wPt(0.62, 45), wPt(0.62, 39), wPt(0.38, 39), "#cf4a44");
    fillIsoQuad(ctx2, wPt(0.33, 33), wPt(0.37, 33), wPt(0.37, 2), wPt(0.33, 2), "#695d4a");
    fillIsoQuad(ctx2, wPt(0.63, 33), wPt(0.67, 33), wPt(0.67, 2), wPt(0.63, 2), "#695d4a");
    ctx2.strokeStyle = "#1b1712";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    for (const lz of [11, 19, 27, 34]) {
      const pA = wPt(0.08, lz);
      const pB = wPt(0.92, lz);
      ctx2.moveTo(pA.x, pA.y);
      ctx2.lineTo(pB.x, pB.y);
    }
    ctx2.stroke();
  }
  function drawCloisterStatue(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.42)";
    ctx2.beginPath();
    ctx2.ellipse(36, 93, 25, 11, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 76);
    ctx2.lineTo(59, 87);
    ctx2.lineTo(36, 98);
    ctx2.lineTo(13, 87);
    ctx2.closePath();
    ctx2.fillStyle = "#9c927f";
    ctx2.fill();
    ctx2.strokeStyle = "#3d372e";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(13, 87);
    ctx2.lineTo(36, 98);
    ctx2.lineTo(36, 102);
    ctx2.lineTo(13, 91);
    ctx2.closePath();
    ctx2.fillStyle = "#756d5e";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 98);
    ctx2.lineTo(59, 87);
    ctx2.lineTo(59, 91);
    ctx2.lineTo(36, 102);
    ctx2.closePath();
    ctx2.fillStyle = "#544e43";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 70);
    ctx2.lineTo(52, 78);
    ctx2.lineTo(36, 86);
    ctx2.lineTo(20, 78);
    ctx2.closePath();
    ctx2.fillStyle = "#ada38e";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(20, 78);
    ctx2.lineTo(36, 86);
    ctx2.lineTo(36, 90);
    ctx2.lineTo(20, 82);
    ctx2.closePath();
    ctx2.fillStyle = "#827968";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 86);
    ctx2.lineTo(52, 78);
    ctx2.lineTo(52, 82);
    ctx2.lineTo(36, 90);
    ctx2.closePath();
    ctx2.fillStyle = "#5e574a";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(24, 57);
    ctx2.lineTo(36, 63);
    ctx2.lineTo(36, 82);
    ctx2.lineTo(24, 76);
    ctx2.closePath();
    ctx2.fillStyle = "#918775";
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(36, 63);
    ctx2.lineTo(48, 57);
    ctx2.lineTo(48, 76);
    ctx2.lineTo(36, 82);
    ctx2.closePath();
    ctx2.fillStyle = "#696153";
    ctx2.fill();
    ctx2.fillStyle = "#595246";
    ctx2.fillRect(28, 64, 5, 11);
    ctx2.fillStyle = "#474137";
    ctx2.fillRect(39, 64, 5, 11);
    ctx2.beginPath();
    ctx2.moveTo(36, 50);
    ctx2.lineTo(50, 57);
    ctx2.lineTo(36, 64);
    ctx2.lineTo(22, 57);
    ctx2.closePath();
    ctx2.fillStyle = "#c4b9a1";
    ctx2.fill();
    ctx2.strokeStyle = "#474137";
    ctx2.stroke();
    ctx2.fillStyle = "#4a4339";
    ctx2.fillRect(34, 6, 5, 48);
    ctx2.fillStyle = "#c9beaa";
    ctx2.fillRect(34, 6, 3, 47);
    ctx2.beginPath();
    ctx2.moveTo(22, 12);
    ctx2.lineTo(50, 25);
    ctx2.lineTo(50, 30);
    ctx2.lineTo(22, 17);
    ctx2.closePath();
    ctx2.fillStyle = "#b5aa94";
    ctx2.fill();
    ctx2.strokeStyle = "#474137";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#c7a450";
    ctx2.fillRect(34, 17, 4, 4);
    ctx2.fillStyle = "#dce4ec";
    ctx2.fillRect(24, 75, 12, 2);
    ctx2.fillStyle = "#4b5c2e";
    ctx2.fillRect(17, 87, 6, 2);
    ctx2.fillRect(45, 86, 5, 2);
    ctx2.beginPath();
    ctx2.moveTo(30, 56);
    ctx2.lineTo(29, 44);
    ctx2.quadraticCurveTo(31, 38, 36, 38);
    ctx2.quadraticCurveTo(41, 38, 43, 44);
    ctx2.lineTo(42, 56);
    ctx2.closePath();
    ctx2.fillStyle = "#b5ab96";
    ctx2.fill();
    ctx2.fillStyle = "#ded5c1";
    ctx2.fillRect(31, 41, 4, 14);
    ctx2.fillStyle = "#7a7263";
    ctx2.fillRect(37, 40, 4, 15);
    ctx2.fillStyle = "#5c5549";
    ctx2.fillRect(39, 42, 2, 13);
    ctx2.beginPath();
    ctx2.arc(36, 34, 4.5, 0, Math.PI * 2);
    ctx2.fillStyle = "#cfc5b0";
    ctx2.fill();
    ctx2.fillStyle = "#736b5c";
    ctx2.fillRect(37, 31, 3, 6);
    ctx2.fillStyle = "#e6decb";
    ctx2.fillRect(34, 43, 3, 4);
  }
  function drawClosedDoorLeaf(ctx2, axis, mode) {
    const leafMain = "#5c3920";
    const leafShade = "#3d2514";
    const leafTop = "#704729";
    const iron = "#1a1e24";
    const ironHi = "#47505e";
    const h = 42;
    const drawPanel = (u0, u1, v0, v1) => {
      fillIsoQuad(ctx2, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), leafMain);
      fillIsoQuad(ctx2, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), leafShade);
      fillIsoQuad(ctx2, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), leafTop);
      ctx2.strokeStyle = "rgba(28, 16, 8, 0.45)";
      ctx2.lineWidth = 1;
      for (let k = 1; k <= 3; k++) {
        const f = k / 4;
        const pBot = axis === "x" ? isoWallPt(u0 + (u1 - u0) * f, v1, 1) : isoWallPt(u1, v0 + (v1 - v0) * f, 1);
        const pTop = axis === "x" ? isoWallPt(u0 + (u1 - u0) * f, v1, h - 1) : isoWallPt(u1, v0 + (v1 - v0) * f, h - 1);
        ctx2.beginPath();
        ctx2.moveTo(pBot.x, pBot.y);
        ctx2.lineTo(pTop.x, pTop.y);
        ctx2.stroke();
      }
      for (const hz of [10, 24, 36]) {
        const pA = axis === "x" ? isoWallPt(u0 + 0.03, v1, hz) : isoWallPt(u1, v0 + 0.03, hz);
        const pB = axis === "x" ? isoWallPt(u1 - 0.03, v1, hz) : isoWallPt(u1, v1 - 0.03, hz);
        ctx2.strokeStyle = iron;
        ctx2.lineWidth = 2.5;
        ctx2.beginPath();
        ctx2.moveTo(pA.x, pA.y);
        ctx2.lineTo(pB.x, pB.y);
        ctx2.stroke();
        ctx2.strokeStyle = ironHi;
        ctx2.lineWidth = 1;
        ctx2.beginPath();
        ctx2.moveTo(pA.x, pA.y - 1);
        ctx2.lineTo(pB.x, pB.y - 1);
        ctx2.stroke();
      }
      const lockU = axis === "x" ? mode === "start" ? 0.88 : mode === "end" ? 0.12 : 0.72 : 0.56;
      const lockV = axis === "y" ? mode === "start" ? 0.88 : mode === "end" ? 0.12 : 0.72 : 0.56;
      const lp = isoWallPt(lockU, lockV, 20);
      ctx2.strokeStyle = "#c9a653";
      ctx2.lineWidth = 1.5;
      ctx2.beginPath();
      ctx2.arc(lp.x, lp.y, 2.5, 0, Math.PI * 2);
      ctx2.stroke();
    };
    if (axis === "x") {
      const u0 = mode === "single" || mode === "start" ? 0.16 : 0;
      const u1 = mode === "single" || mode === "end" ? 0.84 : 1;
      drawPanel(u0, u1, 0.42, 0.58);
    } else {
      const v0 = mode === "single" || mode === "start" ? 0.16 : 0;
      const v1 = mode === "single" || mode === "end" ? 0.84 : 1;
      drawPanel(0.42, 0.58, v0, v1);
    }
  }
  function drawArmillarySphere(ctx2) {
    ctx2.fillStyle = "rgba(14, 10, 7, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(24, 53, 14, 6, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawPed = (cy2, rx, ry, h, topC, leftC, rightC) => {
      ctx2.beginPath();
      ctx2.moveTo(24, cy2 - ry);
      ctx2.lineTo(24 + rx, cy2);
      ctx2.lineTo(24, cy2 + ry);
      ctx2.lineTo(24 - rx, cy2);
      ctx2.closePath();
      ctx2.fillStyle = topC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(24 - rx, cy2);
      ctx2.lineTo(24, cy2 + ry);
      ctx2.lineTo(24, cy2 + ry + h);
      ctx2.lineTo(24 - rx, cy2 + h);
      ctx2.closePath();
      ctx2.fillStyle = leftC;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(24, cy2 + ry);
      ctx2.lineTo(24 + rx, cy2);
      ctx2.lineTo(24 + rx, cy2 + h);
      ctx2.lineTo(24, cy2 + ry + h);
      ctx2.closePath();
      ctx2.fillStyle = rightC;
      ctx2.fill();
    };
    drawPed(48, 11, 5, 4, "#704a2b", "#52341c", "#362110");
    drawPed(34, 7, 3.5, 14, "#7d5432", "#5c3b20", "#3d2614");
    drawPed(32, 9, 4.5, 2.5, "#996a3e", "#6e4928", "#4a3019");
    ctx2.strokeStyle = "#9e772b";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.arc(24, 21, 10, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.strokeStyle = "#f2ce72";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.ellipse(24, 21, 10, 4.2, -0.35, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.ellipse(24, 21, 4.5, 10, 0.25, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.strokeStyle = "#d4aa4c";
    ctx2.lineWidth = 1.2;
    ctx2.beginPath();
    ctx2.moveTo(18, 12);
    ctx2.lineTo(30, 30);
    ctx2.stroke();
    ctx2.fillStyle = "#c49638";
    ctx2.beginPath();
    ctx2.arc(24, 21, 3, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#fff0b8";
    ctx2.fillRect(22.5, 19.5, 1.5, 1.5);
  }
  function drawChurchOrgan(ctx2) {
    const ox = 42;
    const oy = 114;
    const pt = (u, v, z2) => ({
      x: ox + (u - v) * 28,
      y: oy + (u + v) * 14 - z2
    });
    const quad = (p0, p1, p2, p3, fill, stroke) => {
      ctx2.beginPath();
      ctx2.moveTo(p0.x, p0.y);
      ctx2.lineTo(p1.x, p1.y);
      ctx2.lineTo(p2.x, p2.y);
      ctx2.lineTo(p3.x, p3.y);
      ctx2.closePath();
      ctx2.fillStyle = fill;
      ctx2.fill();
      if (stroke) {
        ctx2.strokeStyle = stroke;
        ctx2.lineWidth = 1;
        ctx2.stroke();
      }
    };
    const box = (u0, u1, v0, v1, z0, z1, topC, frontC, sideC) => {
      quad(pt(u1, v0, z1), pt(u1, v1, z1), pt(u1, v1, z0), pt(u1, v0, z0), frontC, "#291a0e");
      quad(pt(u0, v1, z1), pt(u1, v1, z1), pt(u1, v1, z0), pt(u0, v1, z0), sideC, "#291a0e");
      quad(pt(u0, v0, z1), pt(u1, v0, z1), pt(u1, v1, z1), pt(u0, v1, z1), topC, "#291a0e");
    };
    ctx2.fillStyle = "rgba(14, 10, 7, 0.44)";
    ctx2.beginPath();
    ctx2.ellipse(ox + 2, oy + 4, 34, 15, 0, 0, Math.PI * 2);
    ctx2.fill();
    box(-0.35, 0.35, -0.95, 0.95, 0, 34, "#7d522f", "#633f22", "#422915");
    box(0.35, 0.62, -0.52, 0.52, 18, 28, "#8c5d36", "#5c3a1f", "#3d2513");
    quad(pt(0.38, -0.46, 28.5), pt(0.56, -0.46, 28.5), pt(0.56, 0.46, 28.5), pt(0.38, 0.46, 28.5), "#f0e8d5", "#362618");
    for (let i = -3; i <= 3; i++) {
      const v = i * 0.12;
      const k0 = pt(0.4, v, 29);
      const k1 = pt(0.48, v, 29);
      ctx2.strokeStyle = "#1f1b18";
      ctx2.lineWidth = 1.6;
      ctx2.beginPath();
      ctx2.moveTo(k0.x, k0.y);
      ctx2.lineTo(k1.x, k1.y);
      ctx2.stroke();
    }
    box(-0.35, 0.28, -0.98, 0.98, 34, 42, "#96653b", "#734a28", "#4d3019");
    box(-0.35, 0.32, -0.98, -0.82, 42, 92, "#96653b", "#6b4424", "#472c17");
    quad(pt(-0.1, -0.86, 92), pt(-0.1, 0.86, 92), pt(-0.1, 0.86, 42), pt(-0.1, -0.86, 42), "#24180f");
    const pipeCount = 13;
    for (let i = 0; i < pipeCount; i++) {
      const t = i / (pipeCount - 1);
      const v = -0.82 + t * 1.64;
      const edgeDist = Math.abs(t - 0.5) * 2;
      const h = 36 + (edgeDist > 0.55 ? 18 * (edgeDist - 0.3) : 20 * (1 - edgeDist));
      const pFoot = pt(0.24, v, 42);
      const pMouth = pt(0.24, v, 48);
      const pTop = pt(0.24, v, 42 + h);
      ctx2.strokeStyle = "#5c584e";
      ctx2.lineWidth = 2;
      ctx2.beginPath();
      ctx2.moveTo(pFoot.x, pFoot.y);
      ctx2.lineTo(pMouth.x, pMouth.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#3d3a33";
      ctx2.lineWidth = 4.2;
      ctx2.beginPath();
      ctx2.moveTo(pMouth.x, pMouth.y);
      ctx2.lineTo(pTop.x, pTop.y);
      ctx2.stroke();
      ctx2.strokeStyle = i % 3 === 0 ? "#d9bc73" : "#b8bec7";
      ctx2.lineWidth = 2.6;
      ctx2.beginPath();
      ctx2.moveTo(pMouth.x, pMouth.y);
      ctx2.lineTo(pTop.x, pTop.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#f5f2e6";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(pMouth.x - 0.8, pMouth.y);
      ctx2.lineTo(pTop.x - 0.8, pTop.y);
      ctx2.stroke();
      ctx2.fillStyle = "#241c14";
      ctx2.fillRect(Math.round(pMouth.x) - 1, Math.round(pMouth.y) - 1, 2, 2);
    }
    box(-0.35, 0.34, 0.82, 0.98, 42, 92, "#96653b", "#6b4424", "#472c17");
    box(-0.36, 0.36, -1.02, 1.02, 92, 98, "#b58642", "#7a5029", "#52341a");
    const cBase = pt(0.18, 0, 98);
    ctx2.fillStyle = "#e8c364";
    ctx2.fillRect(cBase.x - 1, cBase.y - 12, 2, 12);
    ctx2.fillRect(cBase.x - 4, cBase.y - 9, 8, 2);
  }
  function drawGardenFence(ctx2, axis) {
    const drawPost = (u0, u1, v0, v1, h) => {
      fillIsoQuad(ctx2, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), "#7a593b");
      fillIsoQuad(ctx2, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), "#523a25");
      fillIsoQuad(ctx2, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), "#9c7550");
    };
    const drawRail = (u0, u1, v0, v1, z0, z1) => {
      fillIsoQuad(ctx2, isoWallPt(u0, v1, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u0, v1, z0), "#6b4d33");
      fillIsoQuad(ctx2, isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u1, v0, z0), "#4a3422");
      fillIsoQuad(ctx2, isoWallPt(u0, v0, z1), isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u0, v1, z1), "#8a6645");
    };
    if (axis === "x") {
      drawIsoWallPrism(ctx2, 0, 1, 0.36, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: true, drawCornice: false });
      drawRail(0, 1, 0.43, 0.57, 14, 18);
      drawRail(0, 1, 0.43, 0.57, 23, 27);
      drawPost(0.05, 0.2, 0.4, 0.6, 31);
      drawPost(0.8, 0.95, 0.4, 0.6, 31);
      for (const u of [0.12, 0.88]) {
        for (const z2 of [16, 25]) {
          const hp = isoWallPt(u, 0.6, z2);
          ctx2.fillStyle = "#24201c";
          ctx2.fillRect(Math.round(hp.x) - 1, Math.round(hp.y) - 1, 2, 2);
        }
      }
    } else {
      drawIsoWallPrism(ctx2, 0.36, 0.64, 0, 1, 0, 8, { variant: 0, drawTop: true, drawAO: true, drawCornice: false });
      drawRail(0.43, 0.57, 0, 1, 14, 18);
      drawRail(0.43, 0.57, 0, 1, 23, 27);
      drawPost(0.4, 0.6, 0.05, 0.2, 31);
      drawPost(0.4, 0.6, 0.8, 0.95, 31);
      for (const v of [0.12, 0.88]) {
        for (const z2 of [16, 25]) {
          const hp = isoWallPt(0.6, v, z2);
          ctx2.fillStyle = "#24201c";
          ctx2.fillRect(Math.round(hp.x) - 1, Math.round(hp.y) - 1, 2, 2);
        }
      }
    }
  }
  function drawGardenFenceCorner(ctx2, southArm) {
    const drawPost = (u0, u1, v0, v1, h) => {
      fillIsoQuad(ctx2, isoWallPt(u0, v1, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u0, v1, 0), "#7a593b");
      fillIsoQuad(ctx2, isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u1, v1, 0), isoWallPt(u1, v0, 0), "#523a25");
      fillIsoQuad(ctx2, isoWallPt(u0, v0, h), isoWallPt(u1, v0, h), isoWallPt(u1, v1, h), isoWallPt(u0, v1, h), "#9c7550");
    };
    const drawRail = (u0, u1, v0, v1, z0, z1) => {
      fillIsoQuad(ctx2, isoWallPt(u0, v1, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u0, v1, z0), "#6b4d33");
      fillIsoQuad(ctx2, isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u1, v1, z0), isoWallPt(u1, v0, z0), "#4a3422");
      fillIsoQuad(ctx2, isoWallPt(u0, v0, z1), isoWallPt(u1, v0, z1), isoWallPt(u1, v1, z1), isoWallPt(u0, v1, z1), "#8a6645");
    };
    drawIsoWallPrism(ctx2, 0.36, 1, 0.36, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
    if (southArm) {
      drawIsoWallPrism(ctx2, 0.36, 0.64, 0.36, 1, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
      drawRail(0.43, 0.57, 0.5, 1, 14, 18);
      drawRail(0.43, 0.57, 0.5, 1, 23, 27);
    } else {
      drawIsoWallPrism(ctx2, 0.36, 0.64, 0, 0.64, 0, 8, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
      drawRail(0.43, 0.57, 0, 0.5, 14, 18);
      drawRail(0.43, 0.57, 0, 0.5, 23, 27);
    }
    drawRail(0.5, 1, 0.43, 0.57, 14, 18);
    drawRail(0.5, 1, 0.43, 0.57, 23, 27);
    drawPost(0.36, 0.64, 0.36, 0.64, 34);
  }
  function drawMedievalGate(ctx2) {
    ctx2.save();
    ctx2.translate(16, 8);
    ctx2.fillStyle = "rgba(14, 11, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(32, 100, 36, 14, 0, 0, Math.PI * 2);
    ctx2.fill();
    const a = 0.26;
    const b = 0.74;
    drawIsoWallPrism(ctx2, a, b, -0.5, -0.18, 0, 66, { variant: 0, drawTop: true, drawAO: true, drawCornice: true });
    drawIsoWallPrism(ctx2, a + 0.06, b - 0.06, -0.46, -0.22, 66, 74, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
    ctx2.strokeStyle = "#1b1f26";
    ctx2.lineWidth = 2;
    for (let i = 1; i <= 7; i++) {
      const v = -0.18 + 1.36 * i / 8;
      const bot = isoWallPt(0.5, v, 2);
      const top = isoWallPt(0.5, v, 46);
      ctx2.beginPath();
      ctx2.moveTo(bot.x, bot.y);
      ctx2.lineTo(top.x, top.y);
      ctx2.stroke();
      ctx2.strokeStyle = "#4e5869";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(bot.x - 1, bot.y);
      ctx2.lineTo(top.x - 1, top.y);
      ctx2.stroke();
      ctx2.fillStyle = "#1b1f26";
      ctx2.fillRect(Math.round(top.x) - 1, Math.round(top.y) - 3, 3, 3);
      ctx2.fillStyle = "#7c8799";
      ctx2.fillRect(Math.round(top.x), Math.round(top.y) - 4, 1, 2);
      ctx2.strokeStyle = "#1b1f26";
      ctx2.lineWidth = 2;
    }
    for (const hz of [12, 29, 44]) {
      const pA = isoWallPt(0.5, -0.18, hz);
      const pB = isoWallPt(0.5, 1.18, hz);
      ctx2.strokeStyle = "#1b1f26";
      ctx2.lineWidth = 2.5;
      ctx2.beginPath();
      ctx2.moveTo(pA.x, pA.y);
      ctx2.lineTo(pB.x, pB.y);
      ctx2.stroke();
    }
    drawIsoWallPrism(ctx2, a, b, -0.2, 1.2, 48, 60, { variant: 0, drawTop: true, drawAO: false, drawCornice: true });
    drawIsoWallPrism(ctx2, a, b, 1.18, 1.5, 0, 66, { variant: 0, drawTop: true, drawAO: true, drawCornice: true });
    drawIsoWallPrism(ctx2, a + 0.06, b - 0.06, 1.22, 1.46, 66, 74, { variant: 0, drawTop: true, drawAO: false, drawCornice: false });
    ctx2.restore();
  }
  function drawEntranceColumn(ctx2) {
    ctx2.fillStyle = "rgba(14, 11, 8, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(24, 73, 14, 6, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawIsoDiamondSlab = (cy2, rx, ry, h, topCol, leftCol, rightCol) => {
      ctx2.beginPath();
      ctx2.moveTo(24, cy2 - ry);
      ctx2.lineTo(24 + rx, cy2);
      ctx2.lineTo(24, cy2 + ry);
      ctx2.lineTo(24 - rx, cy2);
      ctx2.closePath();
      ctx2.fillStyle = topCol;
      ctx2.fill();
      ctx2.strokeStyle = "#363028";
      ctx2.lineWidth = 1;
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(24 - rx, cy2);
      ctx2.lineTo(24, cy2 + ry);
      ctx2.lineTo(24, cy2 + ry + h);
      ctx2.lineTo(24 - rx, cy2 + h);
      ctx2.closePath();
      ctx2.fillStyle = leftCol;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(24, cy2 + ry);
      ctx2.lineTo(24 + rx, cy2);
      ctx2.lineTo(24 + rx, cy2 + h);
      ctx2.lineTo(24, cy2 + ry + h);
      ctx2.closePath();
      ctx2.fillStyle = rightCol;
      ctx2.fill();
    };
    drawIsoDiamondSlab(67, 13, 6.5, 5, "#9e9481", "#787060", "#544e43");
    drawIsoDiamondSlab(63, 10, 5, 4, "#b3a893", "#877e6d", "#5f584c");
    const grad = ctx2.createLinearGradient(17, 0, 31, 0);
    grad.addColorStop(0, "#6e6658");
    grad.addColorStop(0.28, "#d9d0bd");
    grad.addColorStop(0.62, "#8a806f");
    grad.addColorStop(1, "#474137");
    ctx2.fillStyle = grad;
    ctx2.fillRect(17, 22, 14, 41);
    ctx2.beginPath();
    ctx2.ellipse(24, 63, 7, 3.2, 0, 0, Math.PI);
    ctx2.fill();
    ctx2.fillStyle = "rgba(38, 33, 26, 0.35)";
    ctx2.fillRect(20, 23, 1, 39);
    ctx2.fillRect(24, 23, 1, 39);
    ctx2.fillRect(28, 23, 1, 39);
    ctx2.fillRect(17, 36, 14, 1);
    ctx2.fillRect(17, 50, 14, 1);
    drawIsoDiamondSlab(19, 10.5, 5.2, 4, "#b8ad97", "#8c8270", "#61594d");
    drawIsoDiamondSlab(14, 13, 6.5, 4, "#d1c7b2", "#998f7c", "#6b6355");
  }
  function drawCatholicStatue(ctx2) {
    ctx2.fillStyle = "rgba(14, 11, 8, 0.42)";
    ctx2.beginPath();
    ctx2.ellipse(32, 83, 21, 9, 0, 0, Math.PI * 2);
    ctx2.fill();
    const drawIsoBlock = (cy2, rx, ry, h, topCol, leftCol, rightCol) => {
      ctx2.beginPath();
      ctx2.moveTo(32, cy2 - ry);
      ctx2.lineTo(32 + rx, cy2);
      ctx2.lineTo(32, cy2 + ry);
      ctx2.lineTo(32 - rx, cy2);
      ctx2.closePath();
      ctx2.fillStyle = topCol;
      ctx2.fill();
      ctx2.strokeStyle = "#383229";
      ctx2.lineWidth = 1;
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(32 - rx, cy2);
      ctx2.lineTo(32, cy2 + ry);
      ctx2.lineTo(32, cy2 + ry + h);
      ctx2.lineTo(32 - rx, cy2 + h);
      ctx2.closePath();
      ctx2.fillStyle = leftCol;
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(32, cy2 + ry);
      ctx2.lineTo(32 + rx, cy2);
      ctx2.lineTo(32 + rx, cy2 + h);
      ctx2.lineTo(32, cy2 + ry + h);
      ctx2.closePath();
      ctx2.fillStyle = rightCol;
      ctx2.fill();
    };
    drawIsoBlock(75, 19, 9, 5, "#9e9480", "#756d5e", "#524c41");
    drawIsoBlock(55, 13, 6.5, 20, "#ada38e", "#857b69", "#5c5548");
    drawIsoBlock(52, 15, 7.5, 3, "#c7bda6", "#948a76", "#696153");
    ctx2.strokeStyle = "#a87d28";
    ctx2.lineWidth = 3;
    ctx2.beginPath();
    ctx2.arc(32, 20, 8, 0, Math.PI * 2);
    ctx2.stroke();
    ctx2.strokeStyle = "#f5d47a";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.arc(32, 20, 8, Math.PI * 1.05, Math.PI * 1.95);
    ctx2.stroke();
    const robeGrad = ctx2.createLinearGradient(23, 0, 41, 0);
    robeGrad.addColorStop(0, "#787061");
    robeGrad.addColorStop(0.32, "#e3dac6");
    robeGrad.addColorStop(0.68, "#9e9482");
    robeGrad.addColorStop(1, "#544e43");
    ctx2.fillStyle = robeGrad;
    ctx2.beginPath();
    ctx2.moveTo(25, 29);
    ctx2.lineTo(39, 29);
    ctx2.lineTo(41, 52);
    ctx2.lineTo(23, 52);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#332d25";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.strokeStyle = "rgba(54, 48, 39, 0.55)";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(27, 32);
    ctx2.lineTo(34, 44);
    ctx2.moveTo(26, 40);
    ctx2.lineTo(36, 50);
    ctx2.stroke();
    ctx2.fillStyle = "#c9bfaa";
    ctx2.beginPath();
    ctx2.ellipse(32, 29, 8, 3.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#e6decb";
    ctx2.beginPath();
    ctx2.arc(32, 21, 4.5, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#8c8270";
    ctx2.beginPath();
    ctx2.arc(33.5, 21.5, 3, -Math.PI / 2, Math.PI / 2);
    ctx2.fill();
    ctx2.fillStyle = "#6e3a24";
    ctx2.fillRect(24, 34, 5, 7);
    ctx2.fillStyle = "#d9b55b";
    ctx2.fillRect(25, 35, 3, 5);
    ctx2.fillStyle = "#6e521e";
    ctx2.fillRect(40, 17, 3, 35);
    ctx2.fillStyle = "#f0cb69";
    ctx2.fillRect(41, 17, 1, 35);
    ctx2.fillRect(38, 21, 7, 2);
  }
  function drawGargoyle(ctx2) {
    ctx2.fillStyle = "rgba(15, 11, 8, 0.48)";
    ctx2.beginPath();
    ctx2.ellipse(31, 44, 14, 6, -0.32, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#201b15";
    ctx2.beginPath();
    ctx2.moveTo(28, 25);
    ctx2.lineTo(46, 16);
    ctx2.lineTo(46, 33);
    ctx2.lineTo(28, 42);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#665d4f";
    ctx2.beginPath();
    ctx2.moveTo(29, 26);
    ctx2.lineTo(45, 18);
    ctx2.lineTo(45, 32);
    ctx2.lineTo(29, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#a89d88";
    ctx2.beginPath();
    ctx2.moveTo(29, 26);
    ctx2.lineTo(45, 18);
    ctx2.lineTo(45, 22);
    ctx2.lineTo(29, 30);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#474036";
    ctx2.beginPath();
    ctx2.moveTo(29, 36);
    ctx2.lineTo(45, 28);
    ctx2.lineTo(45, 32);
    ctx2.lineTo(29, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#201b15";
    ctx2.lineWidth = 4;
    ctx2.beginPath();
    ctx2.moveTo(35, 24);
    ctx2.quadraticCurveTo(43, 27, 40, 34);
    ctx2.stroke();
    ctx2.strokeStyle = "#7d7463";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(35, 24);
    ctx2.quadraticCurveTo(43, 27, 40, 34);
    ctx2.stroke();
    ctx2.fillStyle = "#201b15";
    ctx2.beginPath();
    ctx2.moveTo(28, 22);
    ctx2.lineTo(40, 3);
    ctx2.lineTo(48, 8);
    ctx2.lineTo(43, 14);
    ctx2.lineTo(45, 19);
    ctx2.lineTo(36, 24);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#4a4338";
    ctx2.beginPath();
    ctx2.moveTo(29, 21);
    ctx2.lineTo(40, 5);
    ctx2.lineTo(46, 9);
    ctx2.lineTo(41, 14);
    ctx2.lineTo(43, 18);
    ctx2.lineTo(35, 22);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#786f5f";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(31, 20);
    ctx2.lineTo(40, 6);
    ctx2.moveTo(32, 20);
    ctx2.lineTo(44, 11);
    ctx2.stroke();
    ctx2.fillStyle = "#201b15";
    ctx2.beginPath();
    ctx2.moveTo(37, 21);
    ctx2.quadraticCurveTo(26, 17, 15, 24);
    ctx2.lineTo(17, 34);
    ctx2.quadraticCurveTo(27, 33, 37, 28);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#807666";
    ctx2.beginPath();
    ctx2.moveTo(36, 22);
    ctx2.quadraticCurveTo(26, 18, 16, 24);
    ctx2.lineTo(18, 32);
    ctx2.quadraticCurveTo(27, 31, 36, 27);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#c4b9a3";
    ctx2.fillRect(19, 20, 12, 2);
    ctx2.fillRect(21, 19, 2, 1);
    ctx2.fillRect(25, 19, 2, 1);
    ctx2.fillRect(29, 19, 2, 1);
    ctx2.fillStyle = "#4d463b";
    for (let rx = 20; rx <= 30; rx += 3) {
      ctx2.fillRect(rx, 25, 2, 5);
    }
    ctx2.fillStyle = "#201b15";
    ctx2.fillRect(28, 28, 7, 8);
    ctx2.fillStyle = "#736a5b";
    ctx2.fillRect(29, 29, 5, 6);
    ctx2.fillStyle = "#201b15";
    ctx2.fillRect(17, 31, 7, 9);
    ctx2.fillStyle = "#918775";
    ctx2.fillRect(18, 32, 5, 7);
    ctx2.fillStyle = "#b8ad97";
    ctx2.fillRect(18, 32, 2, 6);
    ctx2.fillStyle = "#2b261f";
    ctx2.fillRect(17, 39, 2, 3);
    ctx2.fillRect(20, 39, 2, 3);
    ctx2.fillRect(23, 38, 2, 3);
    ctx2.fillStyle = "#201b15";
    ctx2.beginPath();
    ctx2.moveTo(23, 22);
    ctx2.lineTo(30, 4);
    ctx2.lineTo(41, 9);
    ctx2.lineTo(36, 16);
    ctx2.lineTo(38, 21);
    ctx2.lineTo(31, 25);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#6b6253";
    ctx2.beginPath();
    ctx2.moveTo(24, 21);
    ctx2.lineTo(30, 6);
    ctx2.lineTo(39, 10);
    ctx2.lineTo(34, 16);
    ctx2.lineTo(36, 20);
    ctx2.lineTo(30, 23);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#bfb49e";
    ctx2.beginPath();
    ctx2.moveTo(24, 21);
    ctx2.lineTo(30, 6);
    ctx2.lineTo(32, 8);
    ctx2.lineTo(26, 21);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#332d25";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(26, 20);
    ctx2.lineTo(37, 11);
    ctx2.moveTo(27, 21);
    ctx2.lineTo(35, 16);
    ctx2.moveTo(28, 22);
    ctx2.lineTo(35, 20);
    ctx2.stroke();
    ctx2.fillStyle = "#201b15";
    ctx2.beginPath();
    ctx2.moveTo(18, 20);
    ctx2.lineTo(7, 23);
    ctx2.lineTo(4, 29);
    ctx2.lineTo(11, 33);
    ctx2.lineTo(19, 30);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#998f7c";
    ctx2.beginPath();
    ctx2.moveTo(17, 21);
    ctx2.lineTo(8, 24);
    ctx2.lineTo(6, 28);
    ctx2.lineTo(17, 29);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#ccc1aa";
    ctx2.fillRect(9, 23, 7, 2);
    ctx2.fillStyle = "#201b15";
    ctx2.fillRect(14, 15, 3, 6);
    ctx2.fillRect(16, 12, 4, 4);
    ctx2.fillStyle = "#756c5c";
    ctx2.fillRect(15, 16, 2, 4);
    ctx2.fillRect(17, 13, 2, 3);
    ctx2.fillStyle = "#1c1712";
    ctx2.fillRect(10, 25, 2, 2);
    ctx2.fillRect(6, 28, 6, 3);
    ctx2.fillStyle = "#e0d6c1";
    ctx2.fillRect(7, 28, 1, 2);
    ctx2.fillRect(10, 28, 1, 2);
  }
  function drawTapestry(ctx2, variant = 0) {
    const wPt = (u, z2) => ({
      x: 4 + u * 24,
      y: 42 + u * 12 - z2
    });
    const rodL = wPt(0, 36);
    const rodR = wPt(1, 36);
    ctx2.strokeStyle = "#252930";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.moveTo(rodL.x, rodL.y);
    ctx2.lineTo(rodR.x, rodR.y);
    ctx2.stroke();
    const mainColors = ["#7a2226", "#244573", "#234d36", "#5e283b"];
    const innerColors = ["#992e33", "#315d99", "#2f6647", "#7d364f"];
    const v = (variant % 4 + 4) % 4;
    const mainColor = mainColors[v];
    const innerColor = innerColors[v];
    fillIsoQuad(ctx2, wPt(0.08, 35), wPt(0.92, 35), wPt(0.92, 4), wPt(0.08, 4), mainColor);
    fillIsoQuad(ctx2, wPt(0.16, 32), wPt(0.84, 32), wPt(0.84, 8), wPt(0.16, 8), innerColor);
    if (v === 2) {
      fillIsoQuad(ctx2, wPt(0.36, 26), wPt(0.64, 26), wPt(0.58, 19), wPt(0.42, 19), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.46, 19), wPt(0.54, 19), wPt(0.54, 13), wPt(0.46, 13), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.34, 13), wPt(0.66, 13), wPt(0.66, 10), wPt(0.34, 10), "#f5e096");
    } else if (v === 3) {
      fillIsoQuad(ctx2, wPt(0.5, 29), wPt(0.72, 20), wPt(0.5, 11), wPt(0.28, 20), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.5, 25), wPt(0.62, 20), wPt(0.5, 15), wPt(0.38, 20), "#7d364f");
      fillIsoQuad(ctx2, wPt(0.46, 22), wPt(0.54, 22), wPt(0.54, 18), wPt(0.46, 18), "#f5e096");
    } else {
      fillIsoQuad(ctx2, wPt(0.45, 29), wPt(0.55, 29), wPt(0.55, 11), wPt(0.45, 11), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.28, 23), wPt(0.72, 23), wPt(0.72, 19), wPt(0.28, 19), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.46, 22), wPt(0.54, 22), wPt(0.54, 20), wPt(0.46, 20), "#f5e096");
    }
    ctx2.strokeStyle = "#cfa84e";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    for (let u = 0.12; u <= 0.88; u += 0.12) {
      const f0 = wPt(u, 4);
      const f1 = wPt(u, 0);
      ctx2.moveTo(f0.x, f0.y);
      ctx2.lineTo(f1.x, f1.y);
    }
    ctx2.stroke();
  }
  function drawMonkPainting(ctx2, variant = 0) {
    const wPt = (u, z2) => ({
      x: 3 + u * 22,
      y: 30 + u * 11 - z2
    });
    fillIsoQuad(ctx2, wPt(0, 26), wPt(1, 26), wPt(1, 0), wPt(0, 0), "#3b2818");
    fillIsoQuad(ctx2, wPt(0.08, 24), wPt(0.92, 24), wPt(0.92, 2), wPt(0.08, 2), "#b89242");
    const v = (variant % 4 + 4) % 4;
    if (v === 2) {
      fillIsoQuad(ctx2, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), "#1a243d");
      fillIsoQuad(ctx2, wPt(0.62, 20), wPt(0.76, 20), wPt(0.76, 16), wPt(0.62, 16), "#f2df9b");
      fillIsoQuad(ctx2, wPt(0.2, 12), wPt(0.8, 12), wPt(0.8, 4), wPt(0.2, 4), "#2d2926");
      fillIsoQuad(ctx2, wPt(0.38, 17), wPt(0.58, 17), wPt(0.58, 11), wPt(0.38, 11), "#3b3530");
      fillIsoQuad(ctx2, wPt(0.46, 14), wPt(0.52, 14), wPt(0.52, 10), wPt(0.46, 10), "#f0b854");
    } else if (v === 3) {
      fillIsoQuad(ctx2, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), "#241c18");
      fillIsoQuad(ctx2, wPt(0.3, 21), wPt(0.7, 21), wPt(0.7, 13), wPt(0.3, 13), "#d9b55b");
      fillIsoQuad(ctx2, wPt(0.26, 13), wPt(0.74, 13), wPt(0.78, 4), wPt(0.22, 4), "#7a262c");
      fillIsoQuad(ctx2, wPt(0.52, 13), wPt(0.74, 13), wPt(0.78, 4), wPt(0.52, 4), "#54181d");
      fillIsoQuad(ctx2, wPt(0.38, 20), wPt(0.62, 20), wPt(0.62, 14), wPt(0.38, 14), "#e8c4a0");
      fillIsoQuad(ctx2, wPt(0.46, 10), wPt(0.54, 10), wPt(0.54, 5), wPt(0.46, 5), "#f5d98c");
    } else {
      fillIsoQuad(ctx2, wPt(0.14, 22), wPt(0.86, 22), wPt(0.86, 4), wPt(0.14, 4), "#1f1a16");
      const robeColor = v === 0 ? "#6e4c32" : "#cfc5b0";
      const robeShade = v === 0 ? "#4d3320" : "#9c927f";
      fillIsoQuad(ctx2, wPt(0.28, 13), wPt(0.72, 13), wPt(0.76, 4), wPt(0.24, 4), robeColor);
      fillIsoQuad(ctx2, wPt(0.52, 13), wPt(0.72, 13), wPt(0.76, 4), wPt(0.52, 4), robeShade);
      fillIsoQuad(ctx2, wPt(0.38, 20), wPt(0.62, 20), wPt(0.62, 14), wPt(0.38, 14), "#e0b894");
      fillIsoQuad(ctx2, wPt(0.36, 21), wPt(0.64, 21), wPt(0.64, 19), wPt(0.36, 19), "#4a3525");
      fillIsoQuad(ctx2, wPt(0.42, 10), wPt(0.58, 10), wPt(0.58, 6), wPt(0.42, 6), "#c9a149");
    }
  }
  function drawKitchenCupboard(ctx2) {
    const pt = (u, v, z2) => ({
      x: 32 + (u - v) * 32,
      y: 72 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    const u0 = 0.22;
    const u1 = 0.72;
    const v0 = 0.06;
    const v1 = 0.94;
    const h = 64;
    fillIsoQuad(ctx2, pt(u0 - 0.05, v0 - 0.03, 0), pt(u1 + 0.08, v0 - 0.03, 0), pt(u1 + 0.08, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), "rgba(16, 12, 8, 0.36)");
    isoBox(u0, u1, v0, v1, 0, h, "#785233", "#472d18", "#5e3d22");
    fillIsoQuad(ctx2, pt(u1, v0 + 0.08, h - 6), pt(u1, v1 - 0.08, h - 6), pt(u1, v1 - 0.08, 8), pt(u1, v0 + 0.08, 8), "#21140b");
    for (const bz of [18, 33, 48]) {
      isoBox(u1 - 0.04, u1 + 0.06, v0 + 0.05, v1 - 0.05, bz - 1.5, bz + 1.5, "#996c43", "#52341b", "#6e492a");
    }
    isoBox(u1 - 0.04, u1 + 0.05, 0.16, 0.3, 50, 57, "#e07b51", "#8f4428", "#b85c38");
    isoBox(u1 - 0.02, u1 + 0.03, 0.2, 0.26, 57, 60, "#eb946e", "#a35132", "#c96c44");
    isoBox(u1 - 0.04, u1 + 0.05, 0.38, 0.52, 50, 56, "#65996e", "#385c3f", "#4d7a55");
    isoBox(u1 - 0.05, u1 + 0.05, 0.62, 0.84, 50, 55, "#f5da8c", "#b5923d", "#d9b55b");
    isoBox(u1 - 0.05, u1 + 0.05, 0.16, 0.42, 35, 40, "#edc272", "#9e6b29", "#c98e40");
    isoBox(u1 - 0.05, u1 + 0.05, 0.52, 0.78, 35, 42, "#f0a668", "#994e20", "#cf783c");
    isoBox(u1 - 0.04, u1 + 0.05, 0.18, 0.36, 20, 27, "#b5a692", "#695d4d", "#8c7e6b");
    isoBox(u1 - 0.04, u1 + 0.05, 0.46, 0.68, 20, 26, "#d4744e", "#7d3b21", "#a85332");
    isoBox(u0 - 0.03, u1 + 0.04, v0 - 0.02, v1 + 0.02, h - 1, h + 3, "#966b43", "#4f321b", "#6b4628");
  }
  function drawKitchenPrepTable(ctx2) {
    const pt = (u, v, z2) => ({
      x: 72 + (u - v) * 32,
      y: 46 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    const u0 = -0.55;
    const u1 = 1.55;
    const v0 = 0.22;
    const v1 = 0.78;
    const h = 16;
    fillIsoQuad(ctx2, pt(u0 - 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), "rgba(16, 12, 8, 0.34)");
    isoBox(u0 + 0.14, u1 - 0.14, v1 - 0.1, v1 - 0.02, 3, 5, "#664327", "#422915", "#331f10");
    for (const lu of [u0 + 0.1, 0.45, u1 - 0.18]) {
      isoBox(lu, lu + 0.1, v0 + 0.04, v1 - 0.02, 0, h, "#6e492c", "#4d301a", "#362112");
    }
    isoBox(u0, u1, v0, v1, h, h + 4, "#8c603a", "#634126", "#452b16");
    fillIsoQuad(ctx2, pt(u0 + 0.05, 0.44, h + 4.2), pt(u1 - 0.05, 0.44, h + 4.2), pt(u1 - 0.05, 0.48, h + 4.2), pt(u0 + 0.05, 0.48, h + 4.2), "#7a5230");
    isoBox(-0.4, -0.02, 0.3, 0.68, h + 4, h + 6, "#c49662", "#8f673c", "#73502b");
    isoBox(-0.32, -0.12, 0.38, 0.58, h + 6, h + 10, "#edc272", "#b37d32", "#8f6122");
    isoBox(-0.1, 0.04, 0.52, 0.62, h + 6, h + 7, "#dfe4ec", "#9aa3b0", "#77808c");
    isoBox(0.18, 0.48, 0.32, 0.64, h + 4, h + 8, "#cf7550", "#8f4428", "#6e321b");
    isoBox(0.23, 0.43, 0.37, 0.59, h + 8, h + 9.5, "#faf5e8", "#dfd7c5", "#c4bca9");
    isoBox(0.5, 0.64, 0.42, 0.54, h + 4, h + 6, "#d9b17a", "#9c7848", "#7d5e34");
    isoBox(0.7, 0.9, 0.34, 0.56, h + 4, h + 9, "#72ad58", "#427031", "#315723");
    isoBox(0.94, 1.08, 0.44, 0.62, h + 4, h + 7, "#f08b46", "#b85c24", "#8f4316");
    isoBox(1.16, 1.4, 0.34, 0.62, h + 4, h + 11, "#f0a668", "#a85928", "#7d3e18");
    isoBox(1.2, 1.36, 0.38, 0.58, h + 11, h + 11.5, "#2b1b12", "#2b1b12", "#2b1b12");
    isoBox(1.42, 1.52, 0.46, 0.6, h + 4, h + 10, "#bcc5d1", "#7d8694", "#5c6470");
  }
  function drawKitchenPots(ctx2) {
    const pt = (u, v, z2) => ({
      x: 24 + (u - v) * 18,
      y: 28 + (u + v) * 9 - z2
    });
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(24, 37, 18, 7.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    fillIsoQuad(ctx2, pt(0.05, 0.55, 5), pt(0.45, 0.55, 5), pt(0.45, 0.85, 5), pt(0.05, 0.85, 5), "#755032");
    fillIsoQuad(ctx2, pt(0.05, 0.85, 5), pt(0.45, 0.85, 5), pt(0.45, 0.85, 0), pt(0.05, 0.85, 0), "#543820");
    fillIsoQuad(ctx2, pt(0.45, 0.55, 5), pt(0.45, 0.85, 5), pt(0.45, 0.85, 0), pt(0.45, 0.55, 0), "#cfa97a");
    ctx2.fillStyle = "#994e20";
    ctx2.strokeStyle = "#381e0d";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.ellipse(27, 29, 8.5, 6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.stroke();
    ctx2.fillStyle = "#cf773c";
    ctx2.fillRect(20, 22, 14, 8);
    ctx2.fillStyle = "#f2ae72";
    ctx2.fillRect(22, 23, 3, 6);
    ctx2.fillStyle = "#e69658";
    ctx2.beginPath();
    ctx2.ellipse(27, 22, 7, 3.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.stroke();
    ctx2.fillStyle = "#241810";
    ctx2.beginPath();
    ctx2.ellipse(27, 22, 4.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9e7047";
    ctx2.fillRect(29, 13, 2, 9);
    ctx2.fillStyle = "#8f4428";
    ctx2.beginPath();
    ctx2.ellipse(15, 31, 5.5, 4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.stroke();
    ctx2.fillStyle = "#bf6440";
    ctx2.beginPath();
    ctx2.ellipse(15, 28, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawTableFeast(ctx2) {
    ctx2.beginPath();
    ctx2.moveTo(6, 12);
    ctx2.lineTo(14, 8);
    ctx2.lineTo(42, 22);
    ctx2.lineTo(34, 26);
    ctx2.closePath();
    ctx2.fillStyle = "#e6decb";
    ctx2.fill();
    ctx2.strokeStyle = "#b5aa95";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    for (const [px, py] of [
      [15, 14],
      [33, 23]
    ]) {
      ctx2.fillStyle = "rgba(20, 14, 10, 0.32)";
      ctx2.beginPath();
      ctx2.ellipse(px + 1, py + 1.5, 5, 2.5, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#7a4d28";
      ctx2.beginPath();
      ctx2.ellipse(px, py, 5, 2.5, 0, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillStyle = "#b87d3b";
      ctx2.beginPath();
      ctx2.ellipse(px, py - 0.5, 3.2, 1.5, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.fillStyle = "#5a636e";
    ctx2.fillRect(21, 10, 5, 7);
    ctx2.fillStyle = "#aeb8c4";
    ctx2.fillRect(22, 10, 2, 7);
    ctx2.beginPath();
    ctx2.ellipse(23.5, 10, 2.5, 1.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9e6828";
    ctx2.beginPath();
    ctx2.ellipse(28, 19, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#d49a45";
    ctx2.beginPath();
    ctx2.ellipse(27.5, 18.2, 3.4, 1.8, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawRefectorySideboard(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(24, 57, 20, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.beginPath();
    ctx2.moveTo(6, 28);
    ctx2.lineTo(24, 37);
    ctx2.lineTo(24, 60);
    ctx2.lineTo(6, 51);
    ctx2.closePath();
    ctx2.fillStyle = "#6b4527";
    ctx2.fill();
    ctx2.strokeStyle = "#2e1c0f";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.strokeStyle = "#3d2514";
    ctx2.beginPath();
    ctx2.moveTo(15, 33);
    ctx2.lineTo(15, 55);
    ctx2.stroke();
    ctx2.fillStyle = "#c9a653";
    ctx2.fillRect(13, 43, 1.5, 2);
    ctx2.fillRect(16, 44, 1.5, 2);
    ctx2.beginPath();
    ctx2.moveTo(24, 37);
    ctx2.lineTo(42, 28);
    ctx2.lineTo(42, 51);
    ctx2.lineTo(24, 60);
    ctx2.closePath();
    ctx2.fillStyle = "#472d18";
    ctx2.fill();
    ctx2.strokeStyle = "#2e1c0f";
    ctx2.stroke();
    ctx2.beginPath();
    ctx2.moveTo(24, 18);
    ctx2.lineTo(43, 27.5);
    ctx2.lineTo(24, 37);
    ctx2.lineTo(5, 27.5);
    ctx2.closePath();
    ctx2.fillStyle = "#855934";
    ctx2.fill();
    ctx2.strokeStyle = "#382212";
    ctx2.stroke();
    for (const [jx, jy] of [
      [16, 22],
      [30, 21]
    ]) {
      ctx2.fillStyle = "#636d78";
      ctx2.fillRect(jx, jy, 4, 7);
      ctx2.fillStyle = "#b8c2cf";
      ctx2.fillRect(jx + 1, jy, 1.5, 7);
      ctx2.beginPath();
      ctx2.ellipse(jx + 2, jy, 2, 1, 0, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.fillStyle = "#cfc5b0";
    ctx2.beginPath();
    ctx2.ellipse(24, 28, 5, 2.4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#ebe3d1";
    ctx2.beginPath();
    ctx2.ellipse(24, 26.5, 4.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawChurchCenser(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(16, 45, 10, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#6e521e";
    ctx2.beginPath();
    ctx2.ellipse(16, 43, 7, 3.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b58d38";
    ctx2.beginPath();
    ctx2.ellipse(16, 41.5, 5.5, 2.4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#785a22";
    ctx2.fillRect(14, 20, 4, 21);
    ctx2.fillStyle = "#e8c468";
    ctx2.fillRect(15, 20, 1.5, 21);
    ctx2.fillStyle = "#c49b40";
    ctx2.beginPath();
    ctx2.ellipse(16, 30, 3.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#8c6927";
    ctx2.beginPath();
    ctx2.ellipse(16, 17, 6, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f0cc70";
    ctx2.beginPath();
    ctx2.ellipse(14.8, 16, 3.2, 2.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b88f37";
    ctx2.beginPath();
    ctx2.moveTo(11, 15);
    ctx2.lineTo(16, 8);
    ctx2.lineTo(21, 15);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "rgba(220, 224, 232, 0.45)";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(16, 8);
    ctx2.quadraticCurveTo(13, 5, 17, 2);
    ctx2.stroke();
  }
  function drawHolyWaterFont(ctx2) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(18, 41, 12, 5.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#635b4e";
    ctx2.beginPath();
    ctx2.ellipse(18, 39, 9, 4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9c927f";
    ctx2.beginPath();
    ctx2.ellipse(18, 37.5, 8, 3.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    const grad = ctx2.createLinearGradient(14, 0, 22, 0);
    grad.addColorStop(0, "#6b6355");
    grad.addColorStop(0.35, "#cfc5b0");
    grad.addColorStop(1, "#4f493e");
    ctx2.fillStyle = grad;
    ctx2.fillRect(14, 23, 8, 15);
    ctx2.fillStyle = "#6e6658";
    ctx2.beginPath();
    ctx2.ellipse(18, 22, 10, 5.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b8ad96";
    ctx2.beginPath();
    ctx2.ellipse(18, 19.5, 11, 5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.strokeStyle = "#474137";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#336b91";
    ctx2.beginPath();
    ctx2.ellipse(18, 19.5, 8, 3.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9ad8f5";
    ctx2.fillRect(14, 18.5, 4, 1);
  }
  function drawMedicalShelf(ctx2) {
    const pt = (u, v, z2) => ({
      x: 32 + (u - v) * 32,
      y: 72 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    const u0 = 0.22;
    const u1 = 0.72;
    const v0 = 0.06;
    const v1 = 0.94;
    const h = 64;
    fillIsoQuad(ctx2, pt(u0 - 0.05, v0 - 0.03, 0), pt(u1 + 0.08, v0 - 0.03, 0), pt(u1 + 0.08, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), "rgba(16, 12, 8, 0.36)");
    isoBox(u0, u1, v0, v1, 0, h, "#6e492c", "#3d2614", "#54351c");
    fillIsoQuad(ctx2, pt(u1, v0 + 0.08, h - 6), pt(u1, v1 - 0.08, h - 6), pt(u1, v1 - 0.08, 8), pt(u1, v0 + 0.08, 8), "#1c120b");
    for (const bz of [18, 33, 48]) {
      isoBox(u1 - 0.04, u1 + 0.06, v0 + 0.05, v1 - 0.05, bz - 1.5, bz + 1.5, "#8c603a", "#4d301a", "#634126");
    }
    for (const sv of [0.22, 0.5]) {
      isoBox(u1 - 0.03, u1 + 0.05, sv, sv + 0.16, 50, 57, "#ebe3cf", "#b5ac98", "#cfc6b2");
      fillIsoQuad(ctx2, pt(u1 + 0.05, sv + 0.03, 55), pt(u1 + 0.05, sv + 0.07, 55), pt(u1 + 0.05, sv + 0.07, 53), pt(u1 + 0.05, sv + 0.03, 53), "#241c18");
      fillIsoQuad(ctx2, pt(u1 + 0.05, sv + 0.1, 55), pt(u1 + 0.05, sv + 0.14, 55), pt(u1 + 0.05, sv + 0.14, 53), pt(u1 + 0.05, sv + 0.1, 53), "#241c18");
    }
    isoBox(u1 - 0.03, u1 + 0.04, 0.72, 0.84, 50, 58, "#8ec2c9", "#4a7a82", "#649ba3");
    isoBox(u1 - 0.04, u1 + 0.05, 0.16, 0.38, 35, 40, "#f5efe0", "#cfc7b6", "#e0d8c8");
    isoBox(u1 - 0.03, u1 + 0.04, 0.44, 0.56, 35, 42, "#5ca87d", "#33694b", "#448761");
    isoBox(u1 - 0.04, u1 + 0.05, 0.64, 0.84, 35, 41, "#8f2428", "#5c1518", "#731b1f");
    isoBox(u1 - 0.04, u1 + 0.05, 0.18, 0.38, 20, 25, "#c4b89f", "#8a7f6b", "#a39782");
    isoBox(u1 - 0.03, u1 + 0.04, 0.46, 0.62, 20, 27, "#d49a45", "#8f6122", "#b37d32");
    isoBox(u1 - 0.03, u1 + 0.04, 0.7, 0.84, 20, 26, "#9aa3b0", "#5e6673", "#77808c");
    isoBox(u0 - 0.03, u1 + 0.04, v0 - 0.02, v1 + 0.02, h - 1, h + 3, "#8c603a", "#4a2e18", "#634126");
  }
  function drawMedicalCot(ctx2) {
    const pt = (u, v, z2) => ({
      x: 38 + (u - v) * 32,
      y: 26 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    fillIsoQuad(ctx2, pt(-0.2, 0.16, 0), pt(1.2, 0.16, 0), pt(1.2, 0.84, 0), pt(-0.2, 0.84, 0), "rgba(16, 12, 8, 0.34)");
    for (const lu of [-0.1, 1]) {
      isoBox(lu, lu + 0.1, 0.22, 0.78, 0, 12, "#6e492c", "#4d301a", "#362112");
    }
    isoBox(-0.15, 1.15, 0.2, 0.8, 10, 14, "#7d5432", "#52341b", "#3d2614");
    isoBox(-0.1, 1.1, 0.24, 0.76, 14, 18, "#f2eee4", "#cfc8b8", "#b5ae9e");
    isoBox(0.65, 1.08, 0.24, 0.76, 18, 20, "#6e4842", "#4f322d", "#3b2420");
    isoBox(-0.08, 0.16, 0.28, 0.72, 18, 21, "#faf7f0", "#ded8ca", "#c4beb0");
  }
  function drawMedicalTable(ctx2) {
    const pt = (u, v, z2) => ({
      x: 32 + (u - v) * 32,
      y: 26 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    fillIsoQuad(ctx2, pt(0.06, 0.16, 0), pt(0.94, 0.16, 0), pt(0.94, 0.84, 0), pt(0.06, 0.84, 0), "rgba(16, 12, 8, 0.32)");
    for (const lu of [0.12, 0.78]) {
      isoBox(lu, lu + 0.08, 0.22, 0.78, 0, 15, "#6e492c", "#4d301a", "#362112");
    }
    isoBox(0.08, 0.92, 0.18, 0.82, 15, 19, "#8c603a", "#634126", "#452b16");
    isoBox(0.16, 0.56, 0.26, 0.72, 19, 20.5, "#d4dce6", "#8d97a6", "#69727d");
    const b0 = pt(0.22, 0.34, 21), b1 = pt(0.46, 0.34, 21);
    ctx2.strokeStyle = "#363d47";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(b0.x, b0.y);
    ctx2.lineTo(b1.x, b1.y);
    ctx2.stroke();
    const b2 = pt(0.24, 0.48, 21), b3 = pt(0.5, 0.48, 21);
    ctx2.beginPath();
    ctx2.moveTo(b2.x, b2.y);
    ctx2.lineTo(b3.x, b3.y);
    ctx2.stroke();
    isoBox(0.18, 0.26, 0.31, 0.38, 20.5, 22, "#6e492c", "#472d18", "#331f10");
    isoBox(0.2, 0.28, 0.45, 0.52, 20.5, 22, "#6e492c", "#472d18", "#331f10");
    isoBox(0.62, 0.84, 0.28, 0.48, 19, 23, "#f5efe0", "#cfc7b6", "#b5ae9e");
    isoBox(0.64, 0.82, 0.56, 0.74, 19, 25, "#cf4a44", "#8f2428", "#6b181b");
    isoBox(0.69, 0.77, 0.61, 0.69, 25, 27, "#e67e78", "#b53a36", "#872420");
  }
  function drawAlchemyLongTable(ctx2) {
    const pt = (u, v, z2) => ({
      x: 96 + (u - v) * 32,
      y: 54 + (u + v) * 16 - z2
    });
    const isoBox = (bu0, bu1, bv0, bv1, bz0, bz1, topC, swC, seC) => {
      fillIsoQuad(ctx2, pt(bu0, bv1, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu0, bv1, bz0), swC);
      fillIsoQuad(ctx2, pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu1, bv1, bz0), pt(bu1, bv0, bz0), seC);
      fillIsoQuad(ctx2, pt(bu0, bv0, bz1), pt(bu1, bv0, bz1), pt(bu1, bv1, bz1), pt(bu0, bv1, bz1), topC);
    };
    const u0 = -0.95;
    const u1 = 2.25;
    const v0 = 0.22;
    const v1 = 0.78;
    const h = 16;
    fillIsoQuad(ctx2, pt(u0 - 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v0 - 0.04, 0), pt(u1 + 0.05, v1 + 0.04, 0), pt(u0 - 0.05, v1 + 0.04, 0), "rgba(16, 12, 8, 0.34)");
    isoBox(u0 + 0.14, u1 - 0.14, v1 - 0.1, v1 - 0.02, 3, 5, "#5c3b21", "#3b2413", "#29180c");
    for (const lu of [u0 + 0.1, 0.15, 1.05, u1 - 0.18]) {
      isoBox(lu, lu + 0.1, v0 + 0.04, v1 - 0.02, 0, h, "#6e492c", "#4d301a", "#362112");
    }
    isoBox(u0, u1, v0, v1, h, h + 4, "#7d5432", "#593b22", "#3d2614");
    isoBox(-0.62, -0.32, 0.34, 0.66, h + 4, h + 11, "#d98448", "#994e20", "#753914");
    const bulbPos = pt(-0.47, 0.5, h + 15);
    ctx2.fillStyle = "#8ad0d9";
    ctx2.strokeStyle = "#2d5961";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.arc(bulbPos.x, bulbPos.y, 7, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.stroke();
    ctx2.fillStyle = "#dff7fa";
    ctx2.beginPath();
    ctx2.arc(bulbPos.x - 2, bulbPos.y - 2, 2.2, 0, Math.PI * 2);
    ctx2.fill();
    const recPos = pt(-0.08, 0.5, h + 8);
    ctx2.strokeStyle = "#d98448";
    ctx2.lineWidth = 2.5;
    ctx2.beginPath();
    ctx2.moveTo(bulbPos.x, bulbPos.y - 7);
    ctx2.quadraticCurveTo((bulbPos.x + recPos.x) * 0.5, bulbPos.y - 16, recPos.x, recPos.y - 5);
    ctx2.stroke();
    ctx2.fillStyle = "#4ad484";
    ctx2.strokeStyle = "#1d5e38";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.arc(recPos.x, recPos.y, 5, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.stroke();
    isoBox(0.32, 0.56, 0.36, 0.6, h + 4, h + 6, "#b89242", "#7d6126", "#5e481a");
    const scBase = pt(0.44, 0.48, h + 6);
    const scTop = pt(0.44, 0.48, h + 19);
    const scL = pt(0.26, 0.48, h + 18);
    const scR = pt(0.62, 0.48, h + 18);
    ctx2.strokeStyle = "#e6c265";
    ctx2.lineWidth = 1.5;
    ctx2.beginPath();
    ctx2.moveTo(scBase.x, scBase.y);
    ctx2.lineTo(scTop.x, scTop.y);
    ctx2.moveTo(scL.x, scL.y);
    ctx2.lineTo(scR.x, scR.y);
    ctx2.moveTo(scL.x, scL.y);
    ctx2.lineTo(scL.x, scL.y + 6);
    ctx2.moveTo(scR.x, scR.y);
    ctx2.lineTo(scR.x, scR.y + 6);
    ctx2.stroke();
    ctx2.fillStyle = "#c9a149";
    ctx2.fillRect(scL.x - 3, scL.y + 6, 6, 2);
    ctx2.fillRect(scR.x - 3, scR.y + 6, 6, 2);
    isoBox(0.84, 1.04, 0.38, 0.6, h + 4, h + 10, "#aba292", "#756e61", "#575146");
    isoBox(1.18, 1.32, 0.34, 0.5, h + 4, h + 12, "#e05852", "#942828", "#6b181b");
    isoBox(1.36, 1.48, 0.44, 0.58, h + 4, h + 11, "#5298e8", "#275796", "#1b3e6e");
    isoBox(1.56, 1.84, 0.32, 0.66, h + 4, h + 6.5, "#f2ead6", "#cfc5b0", "#aba18c");
  }
  function drawCloisterTree(ctx2, variant = 0) {
    const rand = makeRng(777 + variant * 197);
    const lean = variant === 1 ? -2 : variant === 2 ? 2 : 0;
    ctx2.fillStyle = "rgba(16, 14, 10, 0.40)";
    ctx2.beginPath();
    ctx2.ellipse(28, 69, 21, 7.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "rgba(16, 14, 10, 0.22)";
    ctx2.beginPath();
    ctx2.ellipse(34, 70, 22, 8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#2a1b11";
    ctx2.fillRect(18, 67, 20, 2);
    ctx2.fillRect(19, 65, 4, 3);
    ctx2.fillRect(33, 65, 4, 3);
    ctx2.fillStyle = "#2a1b11";
    ctx2.fillRect(22 + lean, 38, 12, 29);
    ctx2.fillStyle = "#4a3320";
    ctx2.fillRect(23 + lean, 38, 7, 29);
    ctx2.fillStyle = "#6d4e32";
    ctx2.fillRect(24 + lean, 39, 3, 27);
    ctx2.fillStyle = "#4a5a2a";
    ctx2.fillRect(31 + lean, 52, 2, 5);
    ctx2.fillStyle = "#332214";
    ctx2.fillRect(14 + lean, 33, 10, 4);
    ctx2.fillRect(32 + lean, 32, 10, 4);
    const lobes = variant === 1 ? [
      { x: 27, y: 24, r: 15 },
      { x: 15, y: 29, r: 11 },
      { x: 39, y: 28, r: 9 },
      { x: 24, y: 12, r: 11 },
      { x: 35, y: 17, r: 10 }
    ] : variant === 2 ? [
      { x: 29, y: 26, r: 15 },
      { x: 18, y: 22, r: 11 },
      { x: 42, y: 29, r: 11 },
      { x: 31, y: 11, r: 12 },
      { x: 13, y: 31, r: 8 }
    ] : [
      { x: 28, y: 27, r: 16 },
      { x: 15, y: 31, r: 10 },
      { x: 41, y: 31, r: 10 },
      { x: 20, y: 20, r: 11 },
      { x: 36, y: 20, r: 11 },
      { x: 28, y: 13, r: 11 }
    ];
    for (const lb of lobes) {
      ctx2.fillStyle = "#121d0d";
      ctx2.beginPath();
      ctx2.arc(lb.x, lb.y + 2, lb.r, 0, Math.PI * 2);
      ctx2.fill();
    }
    for (const lb of lobes) {
      ctx2.fillStyle = "#1e3015";
      ctx2.beginPath();
      ctx2.arc(lb.x - 1, lb.y, lb.r - 2, 0, Math.PI * 2);
      ctx2.fill();
    }
    for (let i = 0; i < 240; i++) {
      const lb = lobes[Math.floor(rand() * lobes.length)];
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * lb.r * 0.94;
      const px = Math.round(lb.x + Math.cos(a) * d);
      const py = Math.round(lb.y + Math.sin(a) * d * 0.85);
      const nw = (lb.x - px) * 0.5 + (lb.y - py) * 0.9;
      const k = rand();
      ctx2.fillStyle = nw > 6 ? k < 0.5 ? "#5b7333" : "#6c853c" : nw > 1 ? k < 0.5 ? "#3e5724" : "#4a662b" : nw > -5 ? k < 0.5 ? "#293d19" : "#1f3013" : "#14210c";
      ctx2.fillRect(px, py, k < 0.3 ? 3 : 2, 2);
    }
    for (const lb of lobes) {
      if (lb.y <= 22) {
        ctx2.fillStyle = "rgba(185, 198, 212, 0.82)";
        ctx2.beginPath();
        ctx2.ellipse(lb.x, lb.y - lb.r + 3.5, lb.r * 0.52, 2.4, -0.1, Math.PI, 0);
        ctx2.fill();
        ctx2.fillStyle = "#eef4fa";
        ctx2.beginPath();
        ctx2.ellipse(lb.x - 1, lb.y - lb.r + 2.8, lb.r * 0.4, 1.6, -0.1, Math.PI, 0);
        ctx2.fill();
      }
    }
    ctx2.fillStyle = "#0d1609";
    for (const [x, y] of [[18, 35], [24, 37], [34, 36], [40, 35]]) {
      ctx2.fillRect(x, y, 3, 2);
    }
  }
  var PROTAGONIST_PALETTE = {
    robeMain: "#ebe2cc",
    robeShade: "#c4b597",
    scapular: "#6e563e",
    belt: "#4d3724",
    hood: "#dfd4bc",
    hoodBack: "#b8a88a",
    hair: "#5c3a21",
    skin: "#ecc5a0",
    skinShade: "#c79a74",
    beltItem: "pouch",
    dirDot: "#f2d28b"
  };
  var MONK_PALETTES = {
    librarian: {
      robeMain: "#5d2b38",
      robeShade: "#3b1822",
      scapular: "#a68247",
      belt: "#d6b267",
      hood: "#4f222e",
      hoodBack: "#36151e",
      hair: "#4a433e",
      skin: "#e0b794",
      skinShade: "#b88b67",
      beard: "#5c544e",
      accent: "#e2c278",
      glasses: true,
      beltItem: "scroll",
      dirDot: "#e6b86a"
    },
    scribe: {
      robeMain: "#8c6644",
      robeShade: "#63462c",
      scapular: "#d4c29e",
      belt: "#3d2c1f",
      hood: "#7d5a3b",
      hoodBack: "#573d25",
      hair: "#4a311d",
      skin: "#ecc5a0",
      skinShade: "#c79a74",
      accent: "#f0e6cc",
      beltItem: "scroll",
      dirDot: "#d8c29a"
    },
    warden: {
      robeMain: "#3e4652",
      robeShade: "#262c36",
      scapular: "#2d333d",
      belt: "#963434",
      hood: "#353c47",
      hoodBack: "#20252e",
      hair: "#362e29",
      skin: "#dfb591",
      skinShade: "#b58763",
      beard: "#362e29",
      accent: "#e8c462",
      keyRing: true,
      rimLight: true,
      dirDot: "#e06c5a"
    },
    apothecary: {
      robeMain: "#365740",
      robeShade: "#233b2a",
      scapular: "#c7b895",
      belt: "#543c26",
      hood: "#2e4a36",
      hoodBack: "#1f3325",
      hair: "#695747",
      skin: "#e8c29e",
      skinShade: "#bf926b",
      beard: "#786554",
      accent: "#5be07c",
      beltItem: "vial",
      dirDot: "#8ee0a2"
    },
    illuminator: {
      robeMain: "#344c70",
      robeShade: "#21324d",
      scapular: "#dcd0b6",
      belt: "#4b3629",
      hood: "#2b4060",
      hoodBack: "#1c2a40",
      hair: "#784e26",
      skin: "#ecc5a0",
      skinShade: "#c49872",
      accent: "#d6453a",
      beltItem: "palette",
      dirDot: "#7ca8e6"
    },
    prior: {
      robeMain: "#26252c",
      robeShade: "#15141a",
      scapular: "#8c2832",
      belt: "#d9b55c",
      hood: "#201f26",
      hoodBack: "#121117",
      hair: "#dcd6cb",
      skin: "#e8c19d",
      skinShade: "#c49670",
      beard: "#e6e0d5",
      accent: "#f5d478",
      pectoralCross: true,
      rimLight: true,
      beltItem: "rosary",
      dirDot: "#f0cf75"
    },
    gardener: {
      robeMain: "#4d6135",
      robeShade: "#344522",
      scapular: "#7a5f3b",
      belt: "#47331e",
      hood: "#42542d",
      hoodBack: "#2c381d",
      hair: "#5c4128",
      skin: "#e0b68e",
      skinShade: "#b88b63",
      beard: "#5c4128",
      accent: "#8bc45a",
      hat: "hood",
      beltItem: "pouch",
      dirDot: "#a3d472"
    },
    farmer: {
      robeMain: "#7d5a3b",
      robeShade: "#573d27",
      scapular: "#b59a6e",
      belt: "#473320",
      hood: "#6b4d32",
      hoodBack: "#4a3421",
      hair: "#4a3420",
      skin: "#dfa97c",
      skinShade: "#b37d52",
      beard: "#4a3420",
      accent: "#d9b055",
      hat: "straw",
      beltItem: "pouch",
      dirDot: "#d9b566"
    },
    cook: {
      robeMain: "#47413c",
      robeShade: "#2e2a26",
      scapular: "#f2ece0",
      belt: "#6e5236",
      hood: "#3d3833",
      hoodBack: "#292522",
      hair: "#543d2a",
      skin: "#ecc29b",
      skinShade: "#c7966d",
      accent: "#d9c8a9",
      hat: "cook",
      apron: true,
      beltItem: "towel",
      dirDot: "#f0e6d2"
    },
    stablehand: {
      robeMain: "#5c402b",
      robeShade: "#3d291b",
      scapular: "#8c6943",
      belt: "#2b1c12",
      hood: "#4f3624",
      hoodBack: "#362417",
      hair: "#3d2817",
      skin: "#dfa97e",
      skinShade: "#b37e56",
      accent: "#c29b5b",
      shortTunic: true,
      beltItem: "pouch",
      dirDot: "#c9a66b"
    },
    acolyte: {
      robeMain: "#782a32",
      robeShade: "#521a20",
      scapular: "#f2ece0",
      belt: "#cfa855",
      hood: "#662229",
      hoodBack: "#47161b",
      hair: "#734d28",
      skin: "#f2cda9",
      skinShade: "#cfa37c",
      accent: "#f5d98c",
      isYouth: true,
      apron: true,
      beltItem: "rosary",
      dirDot: "#f5d98c"
    },
    organist: {
      robeMain: "#2d293b",
      robeShade: "#1c1926",
      scapular: "#463f59",
      belt: "#d9b55b",
      hood: "#242030",
      hoodBack: "#171420",
      hair: "#9c968b",
      skin: "#ebd0b3",
      skinShade: "#c2a280",
      beard: "#8c867c",
      accent: "#e8c364",
      rimLight: true,
      beltItem: "music",
      dirDot: "#e8c364"
    },
    novice: {
      robeMain: "#4a4339",
      robeShade: "#302b24",
      scapular: "#e8e0cf",
      belt: "#8a6f47",
      hood: "#3d372e",
      hoodBack: "#29241e",
      hair: "#6b4726",
      skin: "#f0ccaa",
      skinShade: "#cca27c",
      accent: "#d9ccb4",
      isYouth: true,
      beltItem: "music",
      dirDot: "#d9ccb4"
    },
    novice_alt: {
      robeMain: "#52463a",
      robeShade: "#362e25",
      scapular: "#dfd5c0",
      belt: "#7a5e3b",
      hood: "#42382e",
      hoodBack: "#2c251e",
      hair: "#3d2817",
      skin: "#e8c09c",
      skinShade: "#c29670",
      accent: "#cbbda2",
      isYouth: true,
      beltItem: "music",
      dirDot: "#cbbda2"
    }
  };
  function drawMonasticCharacter(ctx2, dir, stepFrame, palette, showDirDot, workPose) {
    const yOff = palette.isYouth ? 3 : 0;
    const bob = workPose !== void 0 ? 0 : stepFrame === 1 || stepFrame === 3 ? -1 : 0;
    const sway = workPose !== void 0 ? 0 : stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0;
    const facingLeft = dir === 3 || dir === 4 || dir === 5;
    const facingRight = dir === 0 || dir === 1 || dir === 7;
    const facingBack = dir === 5 || dir === 6 || dir === 7;
    const isSideProfile = dir === 0 || dir === 4;
    ctx2.fillStyle = "rgba(14, 10, 7, 0.24)";
    ctx2.beginPath();
    ctx2.ellipse(16, 40, isSideProfile ? 8.5 : palette.isYouth ? 9 : 11, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "rgba(14, 10, 7, 0.38)";
    ctx2.beginPath();
    ctx2.ellipse(16, 39.5, isSideProfile ? 6 : palette.isYouth ? 6.5 : 8, 3, 0, 0, Math.PI * 2);
    ctx2.fill();
    const stride = stepFrame === 1 ? 1 : stepFrame === 3 ? -1 : 0;
    const leftFootY = stepFrame === 1 ? 37 : stepFrame === 3 ? 39 : 38;
    const rightFootY = stepFrame === 3 ? 37 : stepFrame === 1 ? 39 : 38;
    const leftFootX = isSideProfile ? 13 + stride * 2 : 11 + (facingLeft ? -stride : stride);
    const rightFootX = isSideProfile ? 15 - stride * 2 : 17 + (facingRight ? -stride : stride);
    ctx2.fillStyle = "#241a12";
    ctx2.fillRect(leftFootX, leftFootY, 4, 2);
    ctx2.fillRect(rightFootX, rightFootY, 4, 2);
    if (palette.shortTunic) {
      ctx2.fillStyle = "#332b24";
      ctx2.fillRect(leftFootX, 33 + bob, 4, 5);
      ctx2.fillRect(rightFootX, 33 + bob, 4, 5);
    }
    const bodyTop = 16 + yOff + bob;
    const bodyBottom = palette.shortTunic ? 34 + bob : 38 + bob;
    const bodyH = bodyBottom - bodyTop;
    const stoutBonus = palette.hat === "cook" ? 1 : 0;
    const sideNarrow = isSideProfile ? 1 : 0;
    const halfWTop = Math.max(4, (palette.isYouth ? 5 : 6) + stoutBonus - sideNarrow);
    const halfWBot = Math.max(6, (palette.isYouth ? 7 : 8) + stoutBonus - sideNarrow);
    ctx2.fillStyle = "#191410";
    ctx2.beginPath();
    ctx2.moveTo(16 - halfWTop, bodyTop + 1);
    ctx2.lineTo(16 + halfWTop, bodyTop + 1);
    ctx2.lineTo(16 + halfWBot + 1, bodyBottom);
    ctx2.lineTo(16 - halfWBot - 1, bodyBottom);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillRect(16 - halfWTop - 1, bodyTop + 2, (halfWTop + 1) * 2, 5);
    ctx2.fillStyle = palette.robeMain;
    ctx2.beginPath();
    ctx2.moveTo(16 - halfWTop + 1, bodyTop + 2);
    ctx2.lineTo(16 + halfWTop - 1, bodyTop + 2);
    ctx2.lineTo(16 + halfWBot, bodyBottom - 1);
    ctx2.lineTo(16 - halfWBot, bodyBottom - 1);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = palette.robeShade;
    ctx2.beginPath();
    ctx2.moveTo(17, bodyTop + 2);
    ctx2.lineTo(16 + halfWTop - 1, bodyTop + 2);
    ctx2.lineTo(16 + halfWBot, bodyBottom - 1);
    ctx2.lineTo(16, bodyBottom - 1);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = palette.rimLight ? "rgba(218, 224, 236, 0.24)" : "rgba(255, 245, 224, 0.14)";
    ctx2.fillRect(16 - halfWTop + 1, bodyTop + 3, 2, Math.max(4, bodyH - 6));
    if (palette.rimLight) {
      ctx2.fillStyle = "rgba(225, 230, 242, 0.28)";
      ctx2.fillRect(16 - halfWTop, bodyTop + 2, 1, Math.max(5, bodyH - 4));
    }
    ctx2.fillStyle = "rgba(14, 10, 7, 0.25)";
    ctx2.fillRect(16 - halfWBot, bodyBottom - 2, halfWBot * 2, 1);
    ctx2.fillStyle = "rgba(18, 12, 8, 0.30)";
    ctx2.fillRect(13 + sway, bodyTop + 11, 1, Math.max(4, bodyH - 13));
    ctx2.fillRect(18 - sway, bodyTop + 11, 1, Math.max(4, bodyH - 13));
    ctx2.fillStyle = "rgba(255, 244, 220, 0.12)";
    ctx2.fillRect(12 + sway, bodyTop + 11, 1, Math.max(4, bodyH - 14));
    const scapX = isSideProfile ? facingRight ? 15 : 13 : 13;
    const scapW = isSideProfile ? 4 : 6;
    if (palette.apron) {
      ctx2.fillStyle = palette.scapular;
      ctx2.fillRect(isSideProfile ? 13 : 11, bodyTop + 4, isSideProfile ? 6 : 10, Math.min(14, bodyH - 6));
      ctx2.fillStyle = "rgba(20, 16, 12, 0.16)";
      ctx2.fillRect(isSideProfile ? 17 : 19, bodyTop + 4, 2, Math.min(14, bodyH - 6));
    } else {
      ctx2.fillStyle = palette.scapular;
      ctx2.fillRect(scapX, bodyTop + 3, scapW, Math.max(6, bodyH - 5));
      ctx2.fillStyle = "rgba(18, 12, 8, 0.16)";
      ctx2.fillRect(scapX + scapW - 1, bodyTop + 3, 1, Math.max(6, bodyH - 5));
    }
    ctx2.fillStyle = palette.hood;
    ctx2.fillRect(16 - halfWTop, bodyTop + 1, halfWTop * 2, 3);
    ctx2.fillStyle = palette.hoodBack;
    ctx2.fillRect(16 - halfWTop + 2, bodyTop + 4, (halfWTop - 2) * 2, 2);
    ctx2.fillRect(14, bodyTop + 6, 4, 1);
    const sleeveY = bodyTop + 5;
    const drawSleeve = (sx, sy, shaded) => {
      ctx2.fillStyle = "#191410";
      ctx2.fillRect(sx - 1, sy, 5, 8);
      ctx2.fillStyle = shaded ? palette.robeShade : palette.robeMain;
      ctx2.fillRect(sx, sy, 4, 7);
      ctx2.fillStyle = palette.robeShade;
      ctx2.fillRect(sx, sy + 5, 4, 2);
      ctx2.fillStyle = "#1f1813";
      ctx2.fillRect(sx + 1, sy + 6, 2, 1);
    };
    const skin = palette.skin ?? "#ecc5a0";
    const skinShade = palette.skinShade ?? "#cfa47e";
    if (workPose !== void 0) {
      const liftL = workPose === 0 ? -2 : 0;
      const liftR = workPose === 1 ? -2 : 0;
      const armY = bodyTop + 4;
      if (isSideProfile) {
        const extX = facingRight ? 18 : 9;
        ctx2.fillStyle = "#191410";
        ctx2.fillRect(extX - 1, armY + liftL, 6, 6);
        ctx2.fillStyle = facingLeft ? palette.robeShade : palette.robeMain;
        ctx2.fillRect(extX, armY + 1 + liftL, 4, 4);
        ctx2.fillStyle = skin;
        ctx2.fillRect(facingRight ? extX + 4 : extX - 1, armY + 2 + liftL, 2, 2);
      } else {
        const lx = 16 - halfWTop - 1;
        const rx = 16 + halfWTop - 3;
        ctx2.fillStyle = "#191410";
        ctx2.fillRect(lx - 1, armY + liftL, 5, 6);
        ctx2.fillRect(rx - 1, armY + liftR, 5, 6);
        ctx2.fillStyle = palette.robeMain;
        ctx2.fillRect(lx, armY + 1 + liftL, 4, 4);
        ctx2.fillStyle = palette.robeShade;
        ctx2.fillRect(rx, armY + 1 + liftR, 4, 4);
        if (!facingBack) {
          ctx2.fillStyle = skin;
          ctx2.fillRect(lx + 1, armY + 4 + liftL, 2, 2);
          ctx2.fillRect(rx + 1, armY + 4 + liftR, 2, 2);
        }
      }
    } else if (isSideProfile) {
      const frontSx = facingRight ? 15 : 13;
      drawSleeve(frontSx, sleeveY + sway, facingLeft);
      ctx2.fillStyle = skin;
      ctx2.fillRect(frontSx + (facingRight ? 2 : 0), sleeveY + 7 + sway, 2, 2);
    } else {
      drawSleeve(16 - halfWTop - 2, sleeveY + sway, false);
      drawSleeve(16 + halfWTop - 2, sleeveY - sway, true);
      if (!facingBack) {
        ctx2.fillStyle = skin;
        ctx2.fillRect(16 - halfWTop - 1, sleeveY + 7 + sway, 2, 2);
        ctx2.fillRect(16 + halfWTop - 1, sleeveY + 7 - sway, 2, 2);
      }
    }
    const beltY = bodyTop + 10;
    ctx2.fillStyle = palette.belt;
    ctx2.fillRect(16 - halfWTop, beltY, halfWTop * 2, 2);
    ctx2.fillRect(15, beltY + 2, 2, 4);
    if (palette.pectoralCross && !facingBack) {
      ctx2.fillStyle = "#f5d478";
      ctx2.fillRect(15, bodyTop + 5, 2, 5);
      ctx2.fillRect(14, bodyTop + 6, 4, 1);
    }
    const itemX = facingLeft ? 10 : 19;
    if (palette.keyRing) {
      ctx2.fillStyle = "#f0cc66";
      ctx2.fillRect(facingLeft ? 10 : 20, beltY + 1, 2, 4);
      ctx2.fillRect(facingLeft ? 9 : 21, beltY + 4, 2, 1);
    } else if (palette.beltItem === "scroll") {
      ctx2.fillStyle = "#efe5cc";
      ctx2.fillRect(itemX, beltY + 1, 3, 4);
      ctx2.fillStyle = "#7a3028";
      ctx2.fillRect(itemX, beltY + 2, 3, 1);
    } else if (palette.beltItem === "vial") {
      ctx2.fillStyle = "#b59260";
      ctx2.fillRect(itemX + 1, beltY + 1, 1, 1);
      ctx2.fillStyle = "#52c973";
      ctx2.fillRect(itemX, beltY + 2, 3, 3);
      ctx2.fillStyle = "#b6f5c6";
      ctx2.fillRect(itemX, beltY + 2, 1, 1);
    } else if (palette.beltItem === "palette") {
      ctx2.fillStyle = "#8f6942";
      ctx2.fillRect(itemX, beltY + 1, 3, 3);
      ctx2.fillStyle = "#d6453a";
      ctx2.fillRect(itemX, beltY + 1, 1, 1);
      ctx2.fillStyle = "#4e84c9";
      ctx2.fillRect(itemX + 2, beltY + 2, 1, 1);
    } else if (palette.beltItem === "rosary") {
      ctx2.fillStyle = "#e8c468";
      ctx2.fillRect(itemX + 1, beltY + 1, 1, 4);
      ctx2.fillRect(itemX, beltY + 4, 3, 1);
    } else if (palette.beltItem === "pouch") {
      ctx2.fillStyle = "#5c4028";
      ctx2.fillRect(itemX, beltY + 1, 3, 3);
      ctx2.fillStyle = "#85603e";
      ctx2.fillRect(itemX, beltY + 1, 3, 1);
    } else if (palette.beltItem === "towel") {
      ctx2.fillStyle = "#f2ead8";
      ctx2.fillRect(itemX, beltY + 1, 2, 4);
      ctx2.fillStyle = "#cfc3ac";
      ctx2.fillRect(itemX + 1, beltY + 2, 1, 3);
    } else if (palette.beltItem === "music") {
      ctx2.fillStyle = "#f4ebd4";
      ctx2.fillRect(itemX, beltY + 1, 3, 3);
      ctx2.fillStyle = "#4a3d2e";
      ctx2.fillRect(itemX, beltY + 2, 3, 1);
    }
    const headY = 5 + yOff + bob;
    ctx2.fillStyle = skinShade;
    ctx2.fillRect(14, headY + 10, 4, 2);
    ctx2.fillStyle = "#191410";
    ctx2.fillRect(11, headY + 1, 10, 10);
    ctx2.fillRect(12, headY, 8, 12);
    if (palette.hat === "straw") {
      ctx2.fillStyle = "#4a3518";
      ctx2.fillRect(8, headY + 3, 16, 2);
      ctx2.fillStyle = "#d4b063";
      ctx2.fillRect(9, headY + 2, 14, 2);
      ctx2.fillRect(12, headY - 1, 8, 3);
      ctx2.fillStyle = "#7a4b24";
      ctx2.fillRect(12, headY + 1, 8, 1);
    } else if (palette.hat === "cook") {
      ctx2.fillStyle = "#f5efe2";
      ctx2.fillRect(11, headY - 1, 10, 4);
      ctx2.fillStyle = "#d9d0be";
      ctx2.fillRect(11, headY + 2, 10, 1);
    } else if (palette.hat === "hood") {
      ctx2.fillStyle = palette.hood;
      ctx2.fillRect(11, headY, 10, 5);
      ctx2.fillStyle = palette.hoodBack;
      ctx2.fillRect(11, headY + 1, 2, 8);
      ctx2.fillRect(19, headY + 1, 2, 8);
    } else {
      ctx2.fillStyle = palette.hair;
      ctx2.fillRect(12, headY + 1, 8, 4);
      ctx2.fillStyle = skin;
      ctx2.fillRect(14, headY + 1, 4, 2);
    }
    if (!facingBack) {
      let faceX = 13;
      if (facingLeft) faceX = 12;
      if (facingRight) faceX = 14;
      ctx2.fillStyle = skin;
      ctx2.fillRect(faceX, headY + 4, 6, 6);
      ctx2.fillStyle = skinShade;
      ctx2.fillRect(faceX + 4, headY + 5, 2, 5);
      ctx2.fillRect(faceX + (facingLeft ? 1 : facingRight ? 4 : 2), headY + 6, 1, 2);
      if (palette.beard) {
        ctx2.fillStyle = palette.beard;
        ctx2.fillRect(faceX, headY + 8, 6, 3);
        if (palette.pectoralCross) {
          ctx2.fillRect(faceX + 1, headY + 11, 4, 2);
        }
      }
      ctx2.fillStyle = "#211812";
      if (dir === 2) {
        ctx2.fillRect(14, headY + 5, 1, 2);
        ctx2.fillRect(17, headY + 5, 1, 2);
      } else if (facingLeft) {
        ctx2.fillRect(13, headY + 5, 1, 2);
        ctx2.fillRect(15, headY + 5, 1, 2);
      } else if (facingRight) {
        ctx2.fillRect(16, headY + 5, 1, 2);
        ctx2.fillRect(18, headY + 5, 1, 2);
      }
      if (palette.glasses) {
        ctx2.fillStyle = "#d4b468";
        ctx2.fillRect(faceX + 1, headY + 5, 4, 1);
        ctx2.fillStyle = "rgba(220, 238, 255, 0.55)";
        ctx2.fillRect(faceX + 1, headY + 6, 1, 1);
        ctx2.fillRect(faceX + 4, headY + 6, 1, 1);
      }
    } else {
      if (palette.hat === "hood") {
        ctx2.fillStyle = palette.hood;
        ctx2.fillRect(11, headY + 1, 10, 10);
        ctx2.fillStyle = palette.hoodBack;
        ctx2.fillRect(16, headY + 1, 5, 10);
      } else if (!palette.hat) {
        ctx2.fillStyle = palette.hair;
        ctx2.fillRect(12, headY + 2, 8, 6);
        if (!palette.shortTunic) {
          ctx2.fillStyle = skin;
          ctx2.fillRect(14, headY + 1, 4, 2);
        }
      }
      ctx2.fillStyle = palette.hoodBack;
      ctx2.fillRect(11, bodyTop + 2, 10, 5);
      ctx2.fillRect(13, bodyTop + 7, 6, 2);
      ctx2.fillStyle = "rgba(14, 10, 7, 0.28)";
      ctx2.fillRect(13, bodyTop + 9, 6, 1);
    }
    if (showDirDot) {
      const rad = dir * Math.PI / 4;
      const ix = Math.round(16 + Math.cos(rad) * 11);
      const iy = Math.round(39 + Math.sin(rad) * 5);
      ctx2.fillStyle = palette.dirDot;
      ctx2.fillRect(ix - 1, iy - 1, 2, 2);
    }
  }
  function drawSleepingMonk(ctx2, palette) {
    const skin = palette.skin ?? "#ecc5a0";
    const skinShade = palette.skinShade ?? "#cfa47e";
    ctx2.fillStyle = "rgba(14, 10, 7, 0.28)";
    ctx2.beginPath();
    ctx2.ellipse(17, 34, 12, 5, 0.25, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#191410";
    ctx2.fillRect(5, 20, 9, 8);
    ctx2.fillRect(6, 19, 7, 10);
    ctx2.fillStyle = palette.hair;
    ctx2.fillRect(6, 20, 7, 4);
    ctx2.fillStyle = skin;
    ctx2.fillRect(8, 20, 3, 2);
    ctx2.fillStyle = skin;
    ctx2.fillRect(7, 23, 6, 4);
    ctx2.fillStyle = skinShade;
    ctx2.fillRect(7, 26, 6, 1);
    ctx2.fillStyle = "#241a12";
    ctx2.fillRect(8, 24, 2, 1);
    ctx2.fillRect(11, 24, 2, 1);
    if (palette.beard) {
      ctx2.fillStyle = palette.beard;
      ctx2.fillRect(8, 26, 5, 2);
    }
    ctx2.fillStyle = "#191410";
    ctx2.fillRect(12, 22, 5, 7);
    ctx2.fillStyle = palette.robeMain;
    ctx2.fillRect(13, 23, 3, 5);
    ctx2.fillStyle = "#191410";
    ctx2.beginPath();
    ctx2.moveTo(13, 23);
    ctx2.lineTo(27, 29);
    ctx2.lineTo(26, 37);
    ctx2.lineTo(10, 31);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#6b5844";
    ctx2.beginPath();
    ctx2.moveTo(14, 24);
    ctx2.lineTo(26, 29.5);
    ctx2.lineTo(25, 36);
    ctx2.lineTo(11, 30.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#524233";
    ctx2.beginPath();
    ctx2.moveTo(13, 28);
    ctx2.lineTo(25.5, 33);
    ctx2.lineTo(25, 36);
    ctx2.lineTo(11, 30.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#ddd2bc";
    ctx2.beginPath();
    ctx2.moveTo(13.5, 23.5);
    ctx2.lineTo(16.5, 24.8);
    ctx2.lineTo(14, 30.5);
    ctx2.lineTo(11.5, 29.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "rgba(255, 244, 220, 0.16)";
    ctx2.fillRect(16, 26, 7, 1);
    ctx2.fillStyle = "rgba(18, 12, 8, 0.25)";
    ctx2.fillRect(15, 29, 8, 1);
  }
  function drawTorchSprite(ctx2, frame) {
    ctx2.fillStyle = "#222228";
    ctx2.fillRect(7, 13, 2, 11);
    ctx2.fillRect(4, 12, 8, 2);
    ctx2.fillStyle = "#525260";
    ctx2.fillRect(6, 11, 4, 2);
    ctx2.fillStyle = "#ff9d3b";
    ctx2.fillRect(6, 12, 4, 1);
    const lean = frame === 0 ? -1 : 1;
    ctx2.fillStyle = "#ff5412";
    ctx2.beginPath();
    ctx2.moveTo(8, 12);
    ctx2.quadraticCurveTo(4, 9, 8 + lean, 2);
    ctx2.quadraticCurveTo(12, 9, 8, 12);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#ffba2e";
    ctx2.beginPath();
    ctx2.moveTo(8, 11);
    ctx2.quadraticCurveTo(5.5, 9, 8 + lean * 0.6, 4.5);
    ctx2.quadraticCurveTo(10.5, 9, 8, 11);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#fff9c4";
    ctx2.beginPath();
    ctx2.ellipse(8, 9.5, 1.3, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawCandleSprite(ctx2, frame) {
    ctx2.fillStyle = "#755826";
    ctx2.beginPath();
    ctx2.ellipse(6, 15, 4.5, 2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#d4ad58";
    ctx2.beginPath();
    ctx2.ellipse(6, 14, 3.6, 1.4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f2ead6";
    ctx2.fillRect(5, 7, 2, 7);
    ctx2.fillStyle = "#d9cfb6";
    ctx2.fillRect(4, 9, 1, 3);
    const lean = frame === 0 ? -0.6 : 0.7;
    ctx2.fillStyle = "#ff921c";
    ctx2.beginPath();
    ctx2.moveTo(6, 7.5);
    ctx2.quadraticCurveTo(3.8, 5.5, 6 + lean, 1.8);
    ctx2.quadraticCurveTo(8.2, 5.5, 6, 7.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#fff9c4";
    ctx2.beginPath();
    ctx2.ellipse(6, 5.8, 1, 1.6, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawFloorCandelabraSprite(ctx2, frame) {
    ctx2.fillStyle = "rgba(16, 12, 8, 0.36)";
    ctx2.beginPath();
    ctx2.ellipse(8, 31, 6, 2.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.strokeStyle = "#23252b";
    ctx2.lineWidth = 1.6;
    ctx2.beginPath();
    ctx2.moveTo(8, 26);
    ctx2.lineTo(3, 31);
    ctx2.moveTo(8, 26);
    ctx2.lineTo(13, 31);
    ctx2.moveTo(8, 26);
    ctx2.lineTo(8, 32);
    ctx2.stroke();
    ctx2.fillStyle = "#23252b";
    ctx2.fillRect(7, 14, 2, 13);
    ctx2.fillStyle = "#525866";
    ctx2.fillRect(7, 15, 1, 12);
    ctx2.fillStyle = "#8f6c30";
    ctx2.beginPath();
    ctx2.ellipse(8, 14, 4.5, 1.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#e0ba67";
    ctx2.beginPath();
    ctx2.ellipse(8, 13.3, 3.6, 1.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f0e7d0";
    ctx2.fillRect(6, 7, 4, 6);
    ctx2.fillStyle = "#d4c9ad";
    ctx2.fillRect(9, 8, 1, 5);
    const lean = frame === 0 ? -0.8 : 0.8;
    ctx2.fillStyle = "#ff8414";
    ctx2.beginPath();
    ctx2.moveTo(8, 7.5);
    ctx2.quadraticCurveTo(5, 5.2, 8 + lean, 1);
    ctx2.quadraticCurveTo(11, 5.2, 8, 7.5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#fff8bf";
    ctx2.beginPath();
    ctx2.ellipse(8, 5.4, 1.2, 1.9, 0, 0, Math.PI * 2);
    ctx2.fill();
  }
  function drawLanternSprite(ctx2, frame) {
    ctx2.fillStyle = "#23201c";
    ctx2.fillRect(5, 1, 2, 1);
    ctx2.fillRect(4, 2, 4, 2);
    ctx2.fillStyle = "#7a6338";
    ctx2.fillRect(3, 4, 6, 1);
    ctx2.fillStyle = "#2b2620";
    ctx2.fillRect(3, 5, 1, 6);
    ctx2.fillRect(8, 5, 1, 6);
    ctx2.fillStyle = frame === 0 ? "#f5aa38" : "#ffc454";
    ctx2.fillRect(4, 5, 4, 6);
    ctx2.fillStyle = "#fff8c7";
    ctx2.fillRect(5, 6 + (frame === 1 ? 1 : 0), 2, 3);
    ctx2.fillStyle = "#23201c";
    ctx2.fillRect(3, 11, 6, 2);
    ctx2.fillStyle = "#7a6338";
    ctx2.fillRect(4, 11, 4, 1);
  }
  function drawWorkQuill(ctx2) {
    ctx2.fillStyle = "#382a1e";
    ctx2.fillRect(2, 9, 2, 2);
    ctx2.fillStyle = "#f5f0e2";
    ctx2.fillRect(3, 7, 2, 2);
    ctx2.fillRect(4, 5, 3, 3);
    ctx2.fillRect(6, 3, 3, 3);
    ctx2.fillRect(8, 1, 2, 2);
    ctx2.fillStyle = "#d4cbb8";
    ctx2.fillRect(5, 6, 2, 2);
  }
  function drawWorkBrush(ctx2) {
    ctx2.fillStyle = "#d63e36";
    ctx2.fillRect(2, 8, 3, 3);
    ctx2.fillStyle = "#f5d061";
    ctx2.fillRect(4, 7, 2, 2);
    ctx2.fillStyle = "#6b4223";
    ctx2.fillRect(5, 5, 2, 2);
    ctx2.fillRect(6, 3, 2, 2);
    ctx2.fillRect(8, 1, 2, 2);
  }
  function drawWorkCodex(ctx2) {
    ctx2.fillStyle = "#5e1a20";
    ctx2.fillRect(1, 3, 12, 8);
    ctx2.fillStyle = "#f5ecd4";
    ctx2.fillRect(2, 2, 4, 7);
    ctx2.fillRect(8, 2, 4, 7);
    ctx2.fillStyle = "#9e2e2b";
    ctx2.fillRect(3, 4, 2, 2);
    ctx2.fillStyle = "#7d6e54";
    ctx2.fillRect(9, 4, 2, 1);
    ctx2.fillRect(9, 6, 2, 1);
  }
  function drawWorkKeys(ctx2) {
    ctx2.fillStyle = "#cfa03e";
    ctx2.fillRect(4, 1, 4, 3);
    ctx2.fillStyle = "#1f1a14";
    ctx2.fillRect(5, 2, 2, 1);
    ctx2.fillStyle = "#f2cc63";
    ctx2.fillRect(5, 4, 2, 6);
    ctx2.fillRect(7, 7, 2, 1);
    ctx2.fillRect(7, 9, 2, 1);
    ctx2.fillStyle = "#d9b04a";
    ctx2.fillRect(3, 5, 1, 5);
    ctx2.fillRect(2, 8, 2, 1);
  }
  function drawWorkMusic(ctx2) {
    ctx2.fillStyle = "#241a0d";
    ctx2.fillRect(2, 8, 5, 4);
    ctx2.fillRect(8, 6, 5, 4);
    ctx2.fillRect(5, 2, 2, 9);
    ctx2.fillRect(11, 1, 2, 8);
    ctx2.fillRect(5, 1, 8, 3);
    ctx2.fillStyle = "#f5d26b";
    ctx2.fillRect(3, 9, 3, 2);
    ctx2.fillRect(9, 7, 3, 2);
    ctx2.fillRect(6, 2, 1, 8);
    ctx2.fillRect(12, 2, 1, 6);
    ctx2.fillRect(6, 2, 7, 2);
    ctx2.fillStyle = "#fff6cf";
    ctx2.fillRect(6, 2, 6, 1);
  }
  function drawWorkChoir(ctx2) {
    ctx2.fillStyle = "#241a0d";
    ctx2.fillRect(3, 8, 6, 5);
    ctx2.fillRect(7, 2, 2, 9);
    ctx2.fillRect(8, 2, 4, 4);
    ctx2.fillRect(10, 4, 3, 3);
    ctx2.fillStyle = "#f5d26b";
    ctx2.fillRect(4, 9, 4, 3);
    ctx2.fillRect(8, 3, 1, 7);
    ctx2.fillRect(9, 3, 2, 2);
    ctx2.fillRect(10, 5, 2, 1);
    ctx2.fillStyle = "#fff6cf";
    ctx2.fillRect(4, 9, 2, 1);
    ctx2.fillRect(8, 3, 2, 1);
  }
  function drawFoodTray(ctx2) {
    ctx2.fillStyle = "#382213";
    ctx2.beginPath();
    ctx2.ellipse(8, 8.2, 7.2, 3.2, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#8c5e36";
    ctx2.beginPath();
    ctx2.ellipse(8, 7.5, 6.4, 2.6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#9c5c38";
    ctx2.beginPath();
    ctx2.ellipse(5.5, 6.5, 3, 1.8, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#edb955";
    ctx2.beginPath();
    ctx2.ellipse(5.5, 5.8, 2.1, 1, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#bd7b32";
    ctx2.beginPath();
    ctx2.ellipse(11.2, 6.8, 2.6, 1.7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#f0be6e";
    ctx2.beginPath();
    ctx2.ellipse(11, 6.2, 1.8, 1, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "rgba(248, 242, 232, 0.78)";
    ctx2.fillRect(5, 2, 1, 2);
    ctx2.fillRect(6, 1, 1, 2);
  }
  function drawClueMarker(ctx2, discovered) {
    ctx2.fillStyle = discovered ? "rgba(180, 172, 154, 0.35)" : "rgba(245, 200, 90, 0.32)";
    ctx2.beginPath();
    ctx2.arc(7, 7, 6, 0, Math.PI * 2);
    ctx2.fill();
    const drawStar = (outer, inner, fill) => {
      ctx2.fillStyle = fill;
      ctx2.beginPath();
      ctx2.moveTo(7, 7 - outer);
      ctx2.lineTo(7 + inner, 7 - inner);
      ctx2.lineTo(7 + outer, 7);
      ctx2.lineTo(7 + inner, 7 + inner);
      ctx2.lineTo(7, 7 + outer);
      ctx2.lineTo(7 - inner, 7 + inner);
      ctx2.lineTo(7 - outer, 7);
      ctx2.lineTo(7 - inner, 7 - inner);
      ctx2.closePath();
      ctx2.fill();
    };
    drawStar(6.4, 2.2, discovered ? "#4d483f" : "#2b1e0e");
    drawStar(5.4, 1.8, discovered ? "#a8a090" : "#f2c557");
    drawStar(3.2, 1, discovered ? "#ded8c8" : "#fff8d4");
  }
  function drawLightGlow(ctx2) {
    const grad = ctx2.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, "rgba(255, 220, 140, 0.92)");
    grad.addColorStop(0.28, "rgba(255, 168, 72, 0.45)");
    grad.addColorStop(0.58, "rgba(240, 118, 38, 0.12)");
    grad.addColorStop(1, "rgba(220, 100, 30, 0)");
    ctx2.fillStyle = grad;
    ctx2.fillRect(0, 0, 128, 128);
  }
  function generatePrototypeTextures(scene) {
    createPixelCanvas(scene, "pilot_bed", 64, 56, bed);
    createPixelCanvas(scene, "pilot_desk", 64, 52, desk);
    createPixelCanvas(scene, "pilot_window", 32, 52, windowArch);
    createPixelCanvas(scene, "pilot_door", 64, 116, (ctx2) => wall(ctx2, 2, 5, 10, true));
    createPixelCanvas(
      scene,
      "floor_cell",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#9c8d74",
        topLight: "#b8a98d",
        topDark: "#877961",
        edgeLeft: "#6e624e",
        edgeRight: "#574d3d",
        grout: "#5c5242",
        speckles: ["#b3a488", "#80725b", "#6c604c"],
        seed: 11
      })
    );
    for (let v = 0; v < 4; v++) {
      createPixelCanvas(scene, `floor_cloister_${v}`, 64, 36, (ctx2) => drawCloisterSlabVariant(ctx2, v));
      createPixelCanvas(scene, `floor_path_${v}`, 64, 36, (ctx2) => drawPathCobbleVariant(ctx2, v));
      createPixelCanvas(scene, `floor_garden_${v}`, 64, 36, (ctx2) => drawGardenGrassVariant(ctx2, v));
      createPixelCanvas(scene, `floor_soil_${v}`, 64, 36, (ctx2) => drawSoilFieldVariant(ctx2, v));
      createPixelCanvas(scene, `floor_straw_${v}`, 64, 36, (ctx2) => drawStrawStableVariant(ctx2, v));
      createPixelCanvas(scene, `floor_warehouse_${v}`, 64, 36, (ctx2) => drawWarehouseSlabVariant(ctx2, v));
    }
    createPixelCanvas(scene, "floor_cloister", 64, 36, (ctx2) => drawCloisterSlabVariant(ctx2, 0));
    createPixelCanvas(scene, "floor_path", 64, 36, (ctx2) => drawPathCobbleVariant(ctx2, 0));
    createPixelCanvas(scene, "floor_garden", 64, 36, (ctx2) => drawGardenGrassVariant(ctx2, 0));
    createPixelCanvas(scene, "floor_soil", 64, 36, (ctx2) => drawSoilFieldVariant(ctx2, 0));
    createPixelCanvas(scene, "floor_straw", 64, 36, (ctx2) => drawStrawStableVariant(ctx2, 0));
    createPixelCanvas(scene, "floor_warehouse", 64, 36, (ctx2) => drawWarehouseSlabVariant(ctx2, 0));
    createPixelCanvas(scene, "tile_ao_nw", 64, 36, (ctx2) => drawTileAmbientOcclusion(ctx2, "nw"));
    createPixelCanvas(scene, "tile_ao_ne", 64, 36, (ctx2) => drawTileAmbientOcclusion(ctx2, "ne"));
    for (let v = 0; v < 4; v++) {
      createPixelCanvas(
        scene,
        `floor_scriptorium_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#8c6347" : "#855e43",
          topLight: "#a17556",
          topDark: "#755037",
          edgeLeft: "#5c3f2b",
          edgeRight: "#473020",
          grout: "#4d3525",
          speckles: ["#ad8161", "#694730", "#966d4e"],
          seed: 97 + v * 41,
          terracotta: true
        })
      );
      createPixelCanvas(
        scene,
        `floor_botica_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#a89674" : "#9e8d6d",
          topLight: "#c2b08a",
          topDark: "#8c7c5e",
          edgeLeft: "#6e6048",
          edgeRight: "#574b37",
          grout: "#5c503c",
          speckles: ["#bfb08c", "#7a6c50", "#8f8262"],
          seed: 131 + v * 53,
          terracotta: true
        })
      );
      createPixelCanvas(
        scene,
        `floor_church_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#7f7c78" : "#797672",
          topLight: "#96928c",
          topDark: "#6b6864",
          edgeLeft: "#575450",
          edgeRight: "#454340",
          grout: "#4c4946",
          speckles: ["#9e9a93", "#615e5a", "#87837d"],
          seed: 163 + v * 61,
          checker: true
        })
      );
      createPixelCanvas(
        scene,
        `floor_library_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#6e523e" : "#694e3b",
          topLight: "#82634c",
          topDark: "#594130",
          edgeLeft: "#473426",
          edgeRight: "#38281d",
          grout: "#3d2c20",
          speckles: ["#8a6a52", "#523b2b", "#755742"],
          seed: 191 + v * 71,
          terracotta: true
        })
      );
      createPixelCanvas(
        scene,
        `floor_library_carpet_${v}`,
        64,
        36,
        (ctx2) => drawLibraryCarpetVariant(ctx2, v)
      );
    }
    createPixelCanvas(
      scene,
      "floor_scriptorium",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#8a6246",
        topLight: "#9e7355",
        topDark: "#734f36",
        edgeLeft: "#5c3f2b",
        edgeRight: "#473020",
        grout: "#4d3525",
        speckles: ["#ad8161", "#694730", "#966d4e"],
        seed: 97,
        terracotta: true
      })
    );
    createPixelCanvas(
      scene,
      "floor_botica",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#9c7852",
        topLight: "#b38d64",
        topDark: "#856442",
        edgeLeft: "#6b4f33",
        edgeRight: "#543d26",
        grout: "#59422b",
        speckles: ["#ba966d", "#735538", "#8f6c47"],
        seed: 131,
        terracotta: true
      })
    );
    createPixelCanvas(
      scene,
      "floor_church",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#7f7c78",
        topLight: "#96928c",
        topDark: "#6b6864",
        edgeLeft: "#575450",
        edgeRight: "#454340",
        grout: "#4c4946",
        speckles: ["#9e9a93", "#615e5a", "#87837d"],
        seed: 163,
        checker: true
      })
    );
    createPixelCanvas(
      scene,
      "floor_library",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#6e523e",
        topLight: "#82634c",
        topDark: "#594130",
        edgeLeft: "#473426",
        edgeRight: "#38281d",
        grout: "#3d2c20",
        speckles: ["#8a6a52", "#523b2b", "#755742"],
        seed: 191,
        terracotta: true
      })
    );
    createPixelCanvas(scene, "floor_library_carpet", 64, 36, (ctx2) => drawLibraryCarpetVariant(ctx2, 0));
    for (let m = 0; m < 16; m++) {
      createPixelCanvas(scene, `wall_stone_v0_m${m}`, 64, 116, (ctx2) => drawAutoTiledWall(ctx2, m, false, 0));
      createPixelCanvas(scene, `wall_stone_v1_m${m}`, 64, 116, (ctx2) => drawAutoTiledWall(ctx2, m, false, 1));
      createPixelCanvas(scene, `wall_plaster_m${m}`, 64, 116, (ctx2) => drawAutoTiledWall(ctx2, m, true, 0));
      createPixelCanvas(scene, `wall_plaster_v0_m${m}`, 64, 116, (ctx2) => drawAutoTiledWall(ctx2, m, true, 0));
      createPixelCanvas(scene, `wall_plaster_v1_m${m}`, 64, 116, (ctx2) => drawAutoTiledWall(ctx2, m, true, 1));
    }
    for (const mode of ["single", "start", "end", "bridge"]) {
      createPixelCanvas(scene, `door_x_${mode}`, 64, 116, (ctx2) => drawIsoDoor(ctx2, "x", mode, false));
      createPixelCanvas(scene, `door_y_${mode}`, 64, 116, (ctx2) => drawIsoDoor(ctx2, "y", mode, false));
      createPixelCanvas(scene, `door_plaster_x_${mode}`, 64, 116, (ctx2) => drawIsoDoor(ctx2, "x", mode, true));
      createPixelCanvas(scene, `door_plaster_y_${mode}`, 64, 116, (ctx2) => drawIsoDoor(ctx2, "y", mode, true));
    }
    for (let v = 0; v < 4; v++) {
      createPixelCanvas(
        scene,
        `floor_cell_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#9c8d74" : "#96876f",
          topLight: "#b5a68a",
          topDark: "#857760",
          edgeLeft: "#6e624e",
          edgeRight: "#574d3d",
          grout: "#5c5242",
          speckles: ["#b3a488", "#80725b", "#6c604c"],
          seed: 11 + v * 37
        })
      );
      createPixelCanvas(
        scene,
        `floor_dining_${v}`,
        64,
        36,
        (ctx2) => drawIsoSlab(ctx2, {
          top: v % 2 === 0 ? "#8c5e3f" : "#85583b",
          topLight: "#a6734e",
          topDark: "#734b30",
          edgeLeft: "#5c3c26",
          edgeRight: "#472e1d",
          grout: "#4d3320",
          speckles: ["#b37e58", "#664129", "#996846"],
          seed: 307 + v * 43,
          terracotta: true
        })
      );
    }
    createPixelCanvas(
      scene,
      "floor_dining",
      64,
      36,
      (ctx2) => drawIsoSlab(ctx2, {
        top: "#8c5e3f",
        topLight: "#a6734e",
        topDark: "#734b30",
        edgeLeft: "#5c3c26",
        edgeRight: "#472e1d",
        grout: "#4d3320",
        speckles: ["#b37e58", "#664129", "#996846"],
        seed: 307,
        terracotta: true
      })
    );
    createPixelCanvas(scene, "step_x", 64, 36, (ctx2) => drawStoneThreshold(ctx2, "x"));
    createPixelCanvas(scene, "step_y", 64, 36, (ctx2) => drawStoneThreshold(ctx2, "y"));
    createPixelCanvas(scene, "wall_top_cap_stone", 64, 116, (ctx2) => {
      fillIsoQuad(ctx2, isoWallPt(0.76, 0.76, WALL_HEIGHT), isoWallPt(1.24, 0.76, WALL_HEIGHT), isoWallPt(1.24, 1.24, WALL_HEIGHT), isoWallPt(0.76, 1.24, WALL_HEIGHT), "#b2a488");
    });
    createPixelCanvas(scene, "wall_top_cap_plaster", 64, 116, (ctx2) => {
      fillIsoQuad(ctx2, isoWallPt(0.76, 0.76, WALL_HEIGHT), isoWallPt(1.24, 0.76, WALL_HEIGHT), isoWallPt(1.24, 1.24, WALL_HEIGHT), isoWallPt(0.76, 1.24, WALL_HEIGHT), "#bfb49c");
    });
    createPixelCanvas(scene, "wall_stone", 64, 116, (ctx2) => drawAutoTiledWall(ctx2, 10, false, 0));
    createPixelCanvas(scene, "wall_plaster", 64, 116, (ctx2) => drawAutoTiledWall(ctx2, 10, true, 0));
    createPixelCanvas(scene, "locked_door", 64, 116, drawLockedDoor);
    createPixelCanvas(scene, "stairs_up", 64, 112, drawStairsUp);
    createPixelCanvas(scene, "stairs_down", 64, 64, drawStairsDown);
    createPixelCanvas(scene, "hearth", 64, 116, drawHearth);
    createPixelCanvas(scene, "cloister_corner_se", 64, 104, (ctx2) => drawCloisterCorner(ctx2, true, false, true, false));
    createPixelCanvas(scene, "cloister_corner_sw", 64, 104, (ctx2) => drawCloisterCorner(ctx2, true, false, false, true));
    createPixelCanvas(scene, "cloister_corner_ne", 64, 104, (ctx2) => drawCloisterCorner(ctx2, false, true, true, false));
    createPixelCanvas(scene, "cloister_corner_nw", 64, 104, (ctx2) => drawCloisterCorner(ctx2, false, true, false, true));
    createPixelCanvas(scene, "cloister_corner_s", 64, 104, (ctx2) => drawCloisterCorner(ctx2, true, false, false, false));
    createPixelCanvas(scene, "cloister_corner_n", 64, 104, (ctx2) => drawCloisterCorner(ctx2, false, true, false, false));
    createPixelCanvas(scene, "pillar_corner", 64, 104, (ctx2) => drawCloisterCorner(ctx2, true, true, false, false));
    createPixelCanvas(scene, "arch_x", 64, 104, (ctx2) => drawCloisterArch(ctx2, "x", false, false));
    createPixelCanvas(scene, "arch_y", 64, 104, (ctx2) => drawCloisterArch(ctx2, "y", false, false));
    createPixelCanvas(scene, "arch_x_cap", 64, 104, (ctx2) => drawCloisterArch(ctx2, "x", true, false));
    createPixelCanvas(scene, "arch_y_cap", 64, 104, (ctx2) => drawCloisterArch(ctx2, "y", true, false));
    createPixelCanvas(scene, "arch_entry_x", 64, 104, (ctx2) => drawCloisterArch(ctx2, "x", false, true));
    createPixelCanvas(scene, "arch_entry_y", 64, 104, (ctx2) => drawCloisterArch(ctx2, "y", false, true));
    createPixelCanvas(scene, "stained_glass", 32, 60, drawStainedGlassWindow);
    createPixelCanvas(scene, "romanesque_window", 32, 52, drawRomanesqueWindow);
    createPixelCanvas(scene, "scriptorium_stained_glass", 56, 76, drawScriptoriumStainedGlass);
    createPixelCanvas(scene, "wall_cross", 24, 32, drawWallCross);
    createPixelCanvas(scene, "gallery_window", 32, 48, drawGalleryWindow);
    createPixelCanvas(scene, "cobweb", 24, 24, drawCobweb);
    createPixelCanvas(scene, "cloister_tree", 56, 76, (ctx2) => drawCloisterTree(ctx2, 0));
    createPixelCanvas(scene, "cloister_tree_0", 56, 76, (ctx2) => drawCloisterTree(ctx2, 0));
    createPixelCanvas(scene, "cloister_tree_1", 56, 76, (ctx2) => drawCloisterTree(ctx2, 1));
    createPixelCanvas(scene, "cloister_tree_2", 56, 76, (ctx2) => drawCloisterTree(ctx2, 2));
    createPixelCanvas(scene, "cloister_statue", 72, 108, drawCloisterStatue);
    createPixelCanvas(scene, "tapestry_0", 32, 52, (ctx2) => drawTapestry(ctx2, 0));
    createPixelCanvas(scene, "tapestry_1", 32, 52, (ctx2) => drawTapestry(ctx2, 1));
    createPixelCanvas(scene, "tapestry_2", 32, 52, (ctx2) => drawTapestry(ctx2, 2));
    createPixelCanvas(scene, "tapestry_3", 32, 52, (ctx2) => drawTapestry(ctx2, 3));
    createPixelCanvas(scene, "monk_painting_0", 28, 38, (ctx2) => drawMonkPainting(ctx2, 0));
    createPixelCanvas(scene, "monk_painting_1", 28, 38, (ctx2) => drawMonkPainting(ctx2, 1));
    createPixelCanvas(scene, "monk_painting_2", 28, 38, (ctx2) => drawMonkPainting(ctx2, 2));
    createPixelCanvas(scene, "monk_painting_3", 28, 38, (ctx2) => drawMonkPainting(ctx2, 3));
    createPixelCanvas(scene, "kitchen_cupboard", 64, 104, drawKitchenCupboard);
    createPixelCanvas(scene, "kitchen_prep_table", 144, 84, drawKitchenPrepTable);
    createPixelCanvas(scene, "kitchen_pots", 48, 48, drawKitchenPots);
    createPixelCanvas(scene, "table_feast", 48, 36, drawTableFeast);
    createPixelCanvas(scene, "refectory_sideboard", 48, 68, drawRefectorySideboard);
    createPixelCanvas(scene, "church_censer", 32, 52, drawChurchCenser);
    createPixelCanvas(scene, "holy_water_font", 36, 48, drawHolyWaterFont);
    createPixelCanvas(scene, "medical_shelf", 64, 104, drawMedicalShelf);
    createPixelCanvas(scene, "medical_cot", 76, 56, drawMedicalCot);
    createPixelCanvas(scene, "medical_table", 64, 56, drawMedicalTable);
    createPixelCanvas(scene, "alchemy_long_table", 192, 96, drawAlchemyLongTable);
    for (const mode of ["single", "start", "end"]) {
      createPixelCanvas(scene, `closed_door_x_${mode}`, 64, 116, (ctx2) => drawClosedDoorLeaf(ctx2, "x", mode));
      createPixelCanvas(scene, `closed_door_y_${mode}`, 64, 116, (ctx2) => drawClosedDoorLeaf(ctx2, "y", mode));
    }
    createPixelCanvas(scene, "armillary_sphere", 48, 64, drawArmillarySphere);
    createPixelCanvas(scene, "church_organ", 84, 136, drawChurchOrgan);
    createPixelCanvas(scene, "garden_fence_x", 64, 116, (ctx2) => drawGardenFence(ctx2, "x"));
    createPixelCanvas(scene, "garden_fence_y", 64, 116, (ctx2) => drawGardenFence(ctx2, "y"));
    createPixelCanvas(scene, "garden_fence_corner_nw", 64, 116, (ctx2) => drawGardenFenceCorner(ctx2, true));
    createPixelCanvas(scene, "garden_fence_corner_sw", 64, 116, (ctx2) => drawGardenFenceCorner(ctx2, false));
    createPixelCanvas(scene, "medieval_gate", 96, 128, drawMedievalGate);
    createPixelCanvas(scene, "entrance_column", 48, 84, drawEntranceColumn);
    createPixelCanvas(scene, "catholic_statue", 64, 96, drawCatholicStatue);
    createPixelCanvas(scene, "gargoyle", 56, 56, drawGargoyle);
    createPixelCanvas(scene, "bed", 64, 56, drawBed);
    createPixelCanvas(scene, "desk", 64, 52, drawDesk);
    createPixelCanvas(scene, "bookshelf", 64, 104, (ctx2) => drawBookshelf(ctx2, 0));
    createPixelCanvas(scene, "bookshelf_1", 64, 104, (ctx2) => drawBookshelf(ctx2, 1));
    createPixelCanvas(scene, "bookshelf_2", 64, 104, (ctx2) => drawBookshelf(ctx2, 2));
    createPixelCanvas(scene, "copy_table", 64, 52, drawCopyTable);
    createPixelCanvas(scene, "lectern", 64, 58, drawLectern);
    createPixelCanvas(scene, "herb_rack", 64, 104, (ctx2) => drawHerbRack(ctx2, 0));
    createPixelCanvas(scene, "herb_rack_1", 64, 104, (ctx2) => drawHerbRack(ctx2, 1));
    createPixelCanvas(scene, "apothecary_table", 64, 52, (ctx2) => drawApothecaryTable(ctx2, 0));
    createPixelCanvas(scene, "apothecary_table_1", 64, 52, (ctx2) => drawApothecaryTable(ctx2, 1));
    createPixelCanvas(scene, "pew", 64, 52, drawChurchPew);
    createPixelCanvas(scene, "church_pillar", 64, 116, drawChurchPillar);
    createPixelCanvas(scene, "altar", 112, 112, drawAltar);
    createPixelCanvas(scene, "crop_bed", 64, 48, (ctx2) => drawCropBed(ctx2, 0));
    createPixelCanvas(scene, "crop_bed_0", 64, 48, (ctx2) => drawCropBed(ctx2, 0));
    createPixelCanvas(scene, "crop_bed_1", 64, 48, (ctx2) => drawCropBed(ctx2, 1));
    createPixelCanvas(scene, "crop_bed_2", 64, 48, (ctx2) => drawCropBed(ctx2, 2));
    createPixelCanvas(scene, "fountain", 88, 74, drawFountain);
    createPixelCanvas(scene, "garden_bush", 64, 52, drawGardenBush);
    createPixelCanvas(scene, "grain_sacks", 64, 52, (ctx2) => drawGrainSacks(ctx2, 0));
    createPixelCanvas(scene, "grain_sacks_0", 64, 52, (ctx2) => drawGrainSacks(ctx2, 0));
    createPixelCanvas(scene, "grain_sacks_1", 64, 52, (ctx2) => drawGrainSacks(ctx2, 1));
    createPixelCanvas(scene, "grain_sacks_2", 64, 52, (ctx2) => drawGrainSacks(ctx2, 2));
    createPixelCanvas(scene, "barrel_crate", 64, 52, (ctx2) => drawBarrelCrate(ctx2, 0));
    createPixelCanvas(scene, "barrel_crate_0", 64, 52, (ctx2) => drawBarrelCrate(ctx2, 0));
    createPixelCanvas(scene, "barrel_crate_1", 64, 52, (ctx2) => drawBarrelCrate(ctx2, 1));
    createPixelCanvas(scene, "barrel_crate_2", 64, 52, (ctx2) => drawBarrelCrate(ctx2, 2));
    createPixelCanvas(scene, "stable_manger", 64, 52, (ctx2) => drawStableManger(ctx2, 0));
    createPixelCanvas(scene, "stable_manger_0", 64, 52, (ctx2) => drawStableManger(ctx2, 0));
    createPixelCanvas(scene, "stable_manger_1", 64, 52, (ctx2) => drawStableManger(ctx2, 1));
    createPixelCanvas(scene, "stable_horse", 64, 58, (ctx2) => drawStableHorse(ctx2, 0, 0));
    createPixelCanvas(scene, "stable_horse_0", 64, 58, (ctx2) => drawStableHorse(ctx2, 0, 0));
    createPixelCanvas(scene, "stable_horse_0_b", 64, 58, (ctx2) => drawStableHorse(ctx2, 0, 1));
    createPixelCanvas(scene, "stable_horse_1", 64, 58, (ctx2) => drawStableHorse(ctx2, 1, 0));
    createPixelCanvas(scene, "stable_horse_1_b", 64, 58, (ctx2) => drawStableHorse(ctx2, 1, 1));
    createPixelCanvas(scene, "dining_table", 64, 56, drawDiningTable);
    createPixelCanvas(scene, "refectory_bench", 64, 48, drawRefectoryBench);
    createPixelCanvas(scene, "kitchen_table", 64, 56, drawKitchenTable);
    for (let dir = 0; dir < 8; dir++) {
      for (let frame = 0; frame < 4; frame++) {
        createPixelCanvas(
          scene,
          `player_${dir}_${frame}`,
          32,
          44,
          (ctx2) => drawMonasticCharacter(ctx2, dir, frame, PROTAGONIST_PALETTE, false)
        );
      }
    }
    Object.keys(MONK_PALETTES).forEach((role) => {
      const pal = MONK_PALETTES[role];
      createPixelCanvas(scene, `monk_${role}_sleep`, 32, 44, (ctx2) => drawSleepingMonk(ctx2, pal));
      for (let dir = 0; dir < 8; dir++) {
        for (let frame = 0; frame < 4; frame++) {
          createPixelCanvas(
            scene,
            `monk_${role}_${dir}_${frame}`,
            32,
            44,
            (ctx2) => drawMonasticCharacter(ctx2, dir, frame, pal, false)
          );
        }
        createPixelCanvas(
          scene,
          `monk_${role}_${dir}_work0`,
          32,
          44,
          (ctx2) => drawMonasticCharacter(ctx2, dir, 0, pal, false, 0)
        );
        createPixelCanvas(
          scene,
          `monk_${role}_${dir}_work1`,
          32,
          44,
          (ctx2) => drawMonasticCharacter(ctx2, dir, 0, pal, false, 1)
        );
      }
    });
    createPixelCanvas(scene, "torch_0", 16, 26, (ctx2) => drawTorchSprite(ctx2, 0));
    createPixelCanvas(scene, "torch_1", 16, 26, (ctx2) => drawTorchSprite(ctx2, 1));
    createPixelCanvas(scene, "candle_0", 12, 18, (ctx2) => drawCandleSprite(ctx2, 0));
    createPixelCanvas(scene, "candle_1", 12, 18, (ctx2) => drawCandleSprite(ctx2, 1));
    createPixelCanvas(scene, "floor_candelabra_0", 16, 34, (ctx2) => drawFloorCandelabraSprite(ctx2, 0));
    createPixelCanvas(scene, "floor_candelabra_1", 16, 34, (ctx2) => drawFloorCandelabraSprite(ctx2, 1));
    createPixelCanvas(scene, "lantern_0", 12, 16, (ctx2) => drawLanternSprite(ctx2, 0));
    createPixelCanvas(scene, "lantern_1", 12, 16, (ctx2) => drawLanternSprite(ctx2, 1));
    createPixelCanvas(scene, "food_tray", 16, 12, drawFoodTray);
    createPixelCanvas(scene, "work_quill", 12, 12, drawWorkQuill);
    createPixelCanvas(scene, "work_brush", 12, 12, drawWorkBrush);
    createPixelCanvas(scene, "work_codex", 14, 12, drawWorkCodex);
    createPixelCanvas(scene, "work_keys", 12, 12, drawWorkKeys);
    createPixelCanvas(scene, "work_music", 14, 14, drawWorkMusic);
    createPixelCanvas(scene, "work_choir", 14, 14, drawWorkChoir);
    createPixelCanvas(scene, "clue_marker_new", 14, 14, (ctx2) => drawClueMarker(ctx2, false));
    createPixelCanvas(scene, "clue_marker_seen", 14, 14, (ctx2) => drawClueMarker(ctx2, true));
    createPixelCanvas(scene, "light_glow", 128, 128, drawLightGlow);
    createPixelCanvas(scene, "canopy_bed", 64, 84, drawCanopyBed);
    createPixelCanvas(scene, "brazier", 48, 52, drawBrazier);
    createPixelCanvas(scene, "kneeler", 48, 48, drawKneeler);
    createPixelCanvas(scene, "cemetery_wall", 64, 72, drawCemeteryWall);
    createPixelCanvas(scene, "cemetery_gate_closed", 64, 80, (ctx2) => drawCemeteryGate(ctx2, false));
    createPixelCanvas(scene, "cemetery_gate_open", 64, 80, (ctx2) => drawCemeteryGate(ctx2, true));
    for (let v = 0; v < 3; v++) {
      createPixelCanvas(scene, `tombstone_${v}`, 48, 56, (ctx2) => drawTombstone(ctx2, v));
    }
    createPixelCanvas(scene, "cenotaph", 64, 88, drawCenotaph);
    createPixelCanvas(scene, "wooden_cross", 40, 56, drawWoodenCross);
    createPixelCanvas(scene, "dungeon_cot", 64, 56, drawDungeonCot);
    createPixelCanvas(scene, "wall_ring", 24, 28, drawWallRing);
    createPixelCanvas(scene, "clay_pitcher", 32, 36, drawClayPitcher);
    createPixelCanvas(scene, "iron_grate", 40, 48, drawIronGrate);
    createPixelCanvas(scene, "iron_door_y_single", 64, 116, drawIronDoorY);
  }
  function drawCanopyBed(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.28)";
    ctx2.beginPath();
    ctx2.ellipse(32, 68, 25, 12, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#4a2b18";
    ctx2.beginPath();
    ctx2.moveTo(10, 58);
    ctx2.lineTo(32, 47);
    ctx2.lineTo(54, 58);
    ctx2.lineTo(32, 70);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#381f10";
    ctx2.beginPath();
    ctx2.moveTo(10, 58);
    ctx2.lineTo(32, 70);
    ctx2.lineTo(32, 76);
    ctx2.lineTo(10, 64);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#2d180c";
    ctx2.beginPath();
    ctx2.moveTo(32, 70);
    ctx2.lineTo(54, 58);
    ctx2.lineTo(54, 64);
    ctx2.lineTo(32, 76);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#7c1e24";
    ctx2.beginPath();
    ctx2.moveTo(13, 55);
    ctx2.lineTo(32, 45);
    ctx2.lineTo(51, 55);
    ctx2.lineTo(32, 66);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#c8a048";
    ctx2.lineWidth = 1;
    ctx2.stroke();
    ctx2.fillStyle = "#e8dec8";
    ctx2.beginPath();
    ctx2.moveTo(22, 51);
    ctx2.lineTo(32, 46);
    ctx2.lineTo(40, 50);
    ctx2.lineTo(30, 55);
    ctx2.closePath();
    ctx2.fill();
    const posts = [
      [13, 22, 13, 62],
      [32, 13, 32, 50],
      [51, 22, 51, 62],
      [32, 32, 32, 72]
    ];
    ctx2.fillStyle = "#4e2e1a";
    for (const [x1, y1, , y2] of posts) {
      ctx2.fillRect(x1 - 1, y1, 3, y2 - y1);
      ctx2.fillStyle = "#6c4226";
      ctx2.fillRect(x1 - 1, y1, 1, y2 - y1);
      ctx2.fillStyle = "#4e2e1a";
    }
    ctx2.fillStyle = "#63151b";
    ctx2.fillRect(14, 24, 5, 32);
    ctx2.fillRect(46, 24, 5, 32);
    ctx2.fillStyle = "#8b242c";
    ctx2.fillRect(15, 25, 2, 30);
    ctx2.fillRect(47, 25, 2, 30);
    ctx2.fillStyle = "#6e1920";
    ctx2.beginPath();
    ctx2.moveTo(11, 22);
    ctx2.lineTo(32, 11);
    ctx2.lineTo(53, 22);
    ctx2.lineTo(32, 33);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#d4af56";
    ctx2.lineWidth = 1.5;
    ctx2.stroke();
  }
  function drawBrazier(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.32)";
    ctx2.beginPath();
    ctx2.ellipse(24, 42, 14, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#25262b";
    ctx2.fillRect(16, 28, 3, 14);
    ctx2.fillRect(29, 28, 3, 14);
    ctx2.fillRect(23, 30, 2, 14);
    ctx2.fillStyle = "#32343b";
    ctx2.beginPath();
    ctx2.ellipse(24, 27, 12, 6, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#1f2126";
    ctx2.beginPath();
    ctx2.ellipse(24, 25, 10, 4.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#b83814";
    ctx2.beginPath();
    ctx2.ellipse(24, 24, 8, 3.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#ff8826";
    ctx2.fillRect(20, 22, 8, 3);
    ctx2.fillStyle = "#ffd25a";
    ctx2.fillRect(22, 21, 4, 2);
  }
  function drawKneeler(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.28)";
    ctx2.beginPath();
    ctx2.ellipse(24, 38, 14, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#533924";
    ctx2.beginPath();
    ctx2.moveTo(12, 34);
    ctx2.lineTo(24, 28);
    ctx2.lineTo(36, 34);
    ctx2.lineTo(24, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#3b2718";
    ctx2.fillRect(12, 34, 24, 4);
    ctx2.fillStyle = "#48301d";
    ctx2.fillRect(20, 14, 14, 18);
    ctx2.fillStyle = "#63442b";
    ctx2.beginPath();
    ctx2.moveTo(18, 15);
    ctx2.lineTo(27, 10);
    ctx2.lineTo(37, 15);
    ctx2.lineTo(28, 20);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#2b1b10";
    ctx2.fillRect(26, 20, 2, 7);
    ctx2.fillRect(24, 22, 6, 2);
  }
  function drawCemeteryWall(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.24)";
    ctx2.beginPath();
    ctx2.moveTo(2, 54);
    ctx2.lineTo(34, 38);
    ctx2.lineTo(62, 52);
    ctx2.lineTo(30, 68);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#676c70";
    ctx2.beginPath();
    ctx2.moveTo(4, 38);
    ctx2.lineTo(36, 54);
    ctx2.lineTo(36, 68);
    ctx2.lineTo(4, 52);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#7c8286";
    ctx2.beginPath();
    ctx2.moveTo(4, 38);
    ctx2.lineTo(12, 34);
    ctx2.lineTo(44, 50);
    ctx2.lineTo(36, 54);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#51565a";
    ctx2.beginPath();
    ctx2.moveTo(36, 54);
    ctx2.lineTo(44, 50);
    ctx2.lineTo(44, 64);
    ctx2.lineTo(36, 68);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#3f4448";
    ctx2.lineWidth = 1;
    ctx2.beginPath();
    ctx2.moveTo(14, 43);
    ctx2.lineTo(14, 57);
    ctx2.moveTo(25, 49);
    ctx2.lineTo(25, 63);
    ctx2.stroke();
    ctx2.fillStyle = "#4a5a44";
    ctx2.fillRect(10, 41, 4, 2);
    ctx2.fillRect(28, 52, 5, 2);
  }
  function drawCemeteryGate(ctx2, open2) {
    for (const [x, y] of [[22, 56], [35, 62]]) {
      ctx2.fillStyle = "#ae9f83";
      ctx2.strokeStyle = "#594f40";
      ctx2.lineWidth = 1;
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(x + 15, y - 8);
      ctx2.lineTo(x + 27, y - 2);
      ctx2.lineTo(x + 12, y + 6);
      ctx2.closePath();
      ctx2.fill();
      ctx2.stroke();
      ctx2.fillStyle = "#d2c4a4";
      ctx2.fillRect(x + 10, y - 2, 6, 1);
    }
    const drawPillar = (x, y) => {
      ctx2.fillStyle = "#6d7276";
      ctx2.fillRect(x, y, 8, 32);
      ctx2.fillStyle = "#848a8e";
      ctx2.fillRect(x - 1, y - 3, 10, 4);
      ctx2.fillStyle = "#4e5357";
      ctx2.fillRect(x + 5, y, 3, 32);
      ctx2.fillStyle = "#403c36";
      ctx2.fillRect(x - 2, y - 5, 12, 3);
      ctx2.fillStyle = "#d0bf98";
      ctx2.fillRect(x - 2, y - 6, 11, 2);
      ctx2.fillRect(x + 1, y - 9, 5, 3);
      ctx2.fillRect(x, y + 2, 1, 26);
    };
    drawPillar(8, 28);
    drawPillar(48, 44);
    if (!open2) {
      ctx2.strokeStyle = "#1c1f24";
      ctx2.lineWidth = 2;
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const bx = Math.round(16 + t * 32);
        const by = Math.round(32 + t * 16);
        ctx2.beginPath();
        ctx2.moveTo(bx, by);
        ctx2.lineTo(bx, by + 28);
        ctx2.stroke();
        ctx2.fillStyle = "#2d3138";
        ctx2.fillRect(bx - 1, by - 3, 2, 3);
      }
      ctx2.beginPath();
      ctx2.moveTo(16, 38);
      ctx2.lineTo(48, 54);
      ctx2.moveTo(16, 54);
      ctx2.lineTo(48, 70);
      ctx2.stroke();
    } else {
      ctx2.strokeStyle = "#1c1f24";
      ctx2.lineWidth = 2;
      for (const bx of [16, 20, 44, 48]) {
        const by = bx < 30 ? 30 : 44;
        ctx2.beginPath();
        ctx2.moveTo(bx, by);
        ctx2.lineTo(bx, by + 26);
        ctx2.stroke();
      }
    }
  }
  function drawTombstone(ctx2, variant) {
    ctx2.fillStyle = "rgba(20, 24, 22, 0.45)";
    ctx2.beginPath();
    ctx2.ellipse(24, 44, 15, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#434038";
    ctx2.beginPath();
    ctx2.ellipse(24, 42, 12, 5, 0, 0, Math.PI * 2);
    ctx2.fill();
    const tilt = variant === 1 ? -1 : variant === 2 ? 1 : 0;
    const topY = variant === 2 ? 18 : 15;
    ctx2.fillStyle = "#73787c";
    ctx2.beginPath();
    ctx2.moveTo(17 + tilt, 40);
    ctx2.lineTo(17 + tilt, topY + 4);
    ctx2.quadraticCurveTo(24 + tilt, topY - 2, 31 + tilt, topY + 4);
    ctx2.lineTo(31 + tilt, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#53585c";
    ctx2.fillRect(29 + tilt, topY + 4, 3, 40 - (topY + 4));
    ctx2.fillStyle = "#8b9196";
    ctx2.fillRect(17 + tilt, topY + 4, 2, 34 - topY);
    if (variant !== 0) {
      ctx2.fillStyle = "#556450";
      ctx2.fillRect(19 + tilt, 34, 4, 3);
    }
  }
  function drawCenotaph(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.34)";
    ctx2.beginPath();
    ctx2.ellipse(32, 74, 24, 11, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#63686e";
    ctx2.beginPath();
    ctx2.moveTo(10, 64);
    ctx2.lineTo(32, 53);
    ctx2.lineTo(54, 64);
    ctx2.lineTo(32, 75);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#4d5257";
    ctx2.beginPath();
    ctx2.moveTo(10, 64);
    ctx2.lineTo(32, 75);
    ctx2.lineTo(32, 81);
    ctx2.lineTo(10, 70);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#3f4449";
    ctx2.beginPath();
    ctx2.moveTo(32, 75);
    ctx2.lineTo(54, 64);
    ctx2.lineTo(54, 70);
    ctx2.lineTo(32, 81);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#7a8086";
    ctx2.fillRect(20, 26, 24, 36);
    ctx2.fillStyle = "#5c6166";
    ctx2.fillRect(36, 26, 8, 36);
    ctx2.fillStyle = "#8f959b";
    ctx2.fillRect(18, 22, 28, 5);
    ctx2.fillStyle = "#7f858b";
    ctx2.fillRect(30, 8, 4, 15);
    ctx2.fillRect(25, 13, 14, 4);
  }
  function drawWoodenCross(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.28)";
    ctx2.beginPath();
    ctx2.ellipse(20, 46, 9, 4, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#5b4634";
    ctx2.fillRect(18, 14, 4, 32);
    ctx2.fillRect(11, 21, 18, 4);
    ctx2.fillStyle = "#423224";
    ctx2.fillRect(21, 14, 1, 32);
    ctx2.fillRect(11, 24, 18, 1);
  }
  function drawDungeonCot(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.38)";
    ctx2.beginPath();
    ctx2.ellipse(32, 42, 22, 10, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#473626";
    ctx2.beginPath();
    ctx2.moveTo(12, 34);
    ctx2.lineTo(32, 24);
    ctx2.lineTo(52, 34);
    ctx2.lineTo(32, 44);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#33261a";
    ctx2.beginPath();
    ctx2.moveTo(12, 34);
    ctx2.lineTo(32, 44);
    ctx2.lineTo(32, 49);
    ctx2.lineTo(12, 39);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#291e14";
    ctx2.beginPath();
    ctx2.moveTo(32, 44);
    ctx2.lineTo(52, 34);
    ctx2.lineTo(52, 39);
    ctx2.lineTo(32, 49);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#8b7b52";
    ctx2.beginPath();
    ctx2.moveTo(15, 32);
    ctx2.lineTo(32, 24);
    ctx2.lineTo(48, 32);
    ctx2.lineTo(31, 40);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = "#595854";
    ctx2.beginPath();
    ctx2.moveTo(22, 35);
    ctx2.lineTo(36, 28);
    ctx2.lineTo(48, 34);
    ctx2.lineTo(34, 41);
    ctx2.closePath();
    ctx2.fill();
  }
  function drawWallRing(ctx2) {
    ctx2.fillStyle = "#2a2d32";
    ctx2.fillRect(8, 6, 8, 8);
    ctx2.fillStyle = "#4a4f56";
    ctx2.fillRect(9, 7, 2, 2);
    ctx2.strokeStyle = "#3b4047";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.arc(12, 17, 5, 0, Math.PI * 2);
    ctx2.stroke();
  }
  function drawClayPitcher(ctx2) {
    ctx2.fillStyle = "rgba(0,0,0,0.3)";
    ctx2.beginPath();
    ctx2.ellipse(16, 29, 7, 3.5, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#8c5334";
    ctx2.beginPath();
    ctx2.ellipse(16, 22, 6, 7, 0, 0, Math.PI * 2);
    ctx2.fill();
    ctx2.fillStyle = "#a86945";
    ctx2.fillRect(12, 18, 3, 7);
    ctx2.fillStyle = "#754328";
    ctx2.fillRect(13, 12, 6, 5);
    ctx2.strokeStyle = "#754328";
    ctx2.lineWidth = 2;
    ctx2.beginPath();
    ctx2.arc(21, 19, 3, -Math.PI / 2, Math.PI / 2);
    ctx2.stroke();
  }
  function drawIronGrate(ctx2) {
    ctx2.fillStyle = "#0c0d10";
    ctx2.fillRect(8, 8, 24, 30);
    ctx2.strokeStyle = "#393e45";
    ctx2.lineWidth = 2;
    ctx2.strokeRect(8, 8, 24, 30);
    ctx2.fillStyle = "#4e545c";
    for (const bx of [13, 19, 25]) {
      ctx2.fillRect(bx, 9, 2, 28);
    }
    ctx2.fillRect(9, 18, 22, 2);
    ctx2.fillRect(9, 28, 22, 2);
  }
  function drawIronDoorY(ctx2) {
    ctx2.fillStyle = "#202328";
    ctx2.beginPath();
    ctx2.moveTo(16, 46);
    ctx2.lineTo(48, 62);
    ctx2.lineTo(48, 108);
    ctx2.lineTo(16, 92);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#464c54";
    ctx2.lineWidth = 2;
    ctx2.stroke();
    ctx2.fillStyle = "#0d0f12";
    ctx2.beginPath();
    ctx2.moveTo(22, 56);
    ctx2.lineTo(42, 66);
    ctx2.lineTo(42, 82);
    ctx2.lineTo(22, 72);
    ctx2.closePath();
    ctx2.fill();
    ctx2.strokeStyle = "#5c646e";
    ctx2.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const x = Math.round(22 + t * 20);
      const y = Math.round(56 + t * 10);
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(x, y + 16);
      ctx2.stroke();
    }
    ctx2.fillStyle = "#6f7782";
    ctx2.fillRect(36, 86, 6, 4);
  }

  // ../Hito A.5.3.3.c - C3 revisada/data/mapa.json
  var mapa_default = { levels: [{ tiles: { "-22,12": "#", "-21,12": "#", "-20,12": "#", "-19,12": "#", "-18,12": "#", "-17,12": "+", "-16,12": "#", "-15,12": "#", "-14,12": "#", "-13,12": "#", "-12,12": "#", "-22,13": "#", "-21,13": "k", "-20,13": "k", "-19,13": "k", "-18,13": "k", "-17,13": "k", "-16,13": "k", "-15,13": "k", "-14,13": "k", "-13,13": "k", "-12,13": "#", "-22,14": "#", "-21,14": "k", "-20,14": "k", "-19,14": "k", "-18,14": "k", "-17,14": "k", "-16,14": "k", "-15,14": "k", "-14,14": "k", "-13,14": "k", "-12,14": "#", "-22,15": "#", "-21,15": "k", "-20,15": "k", "-19,15": "k", "-18,15": "k", "-17,15": "k", "-16,15": "k", "-15,15": "k", "-14,15": "k", "-13,15": "k", "-12,15": "#", "-22,16": "#", "-21,16": "k", "-20,16": "k", "-19,16": "k", "-18,16": "k", "-17,16": "k", "-16,16": "k", "-15,16": "k", "-14,16": "k", "-13,16": "k", "-12,16": "+", "-22,17": "#", "-21,17": "k", "-20,17": "k", "-19,17": "k", "-18,17": "k", "-17,17": "k", "-16,17": "k", "-15,17": "k", "-14,17": "k", "-13,17": "k", "-12,17": "#", "-22,18": "#", "-21,18": "k", "-20,18": "k", "-19,18": "k", "-18,18": "k", "-17,18": "k", "-16,18": "k", "-15,18": "k", "-14,18": "k", "-13,18": "k", "-12,18": "#", "-22,19": "#", "-21,19": "k", "-20,19": "k", "-19,19": "k", "-18,19": "k", "-17,19": "k", "-16,19": "k", "-15,19": "k", "-14,19": "k", "-13,19": "k", "-12,19": "#", "-22,20": "#", "-21,20": "k", "-20,20": "k", "-19,20": "k", "-18,20": "k", "-17,20": "k", "-16,20": "k", "-15,20": "k", "-14,20": "k", "-13,20": "k", "-12,20": "#", "-22,21": "#", "-21,21": "k", "-20,21": "k", "-19,21": "k", "-18,21": "k", "-17,21": "k", "-16,21": "k", "-15,21": "k", "-14,21": "k", "-13,21": "k", "-12,21": "#", "-22,22": "#", "-21,22": "#", "-20,22": "#", "-19,22": "#", "-18,22": "#", "-17,22": "#", "-16,22": "#", "-15,22": "#", "-14,22": "#", "-13,22": "#", "-12,22": "#", "-11,12": "#", "-10,12": "#", "-9,12": "#", "-8,12": "#", "-7,12": "+", "-6,12": "#", "-5,12": "#", "-4,12": "#", "-3,12": "#", "-11,13": "k", "-10,13": "k", "-9,13": "k", "-8,13": "k", "-7,13": "k", "-6,13": "k", "-5,13": "k", "-4,13": "k", "-3,13": "#", "-11,14": "k", "-10,14": "k", "-9,14": "k", "-8,14": "k", "-7,14": "k", "-6,14": "k", "-5,14": "k", "-4,14": "k", "-3,14": "#", "-11,15": "k", "-10,15": "k", "-9,15": "k", "-8,15": "k", "-7,15": "k", "-6,15": "k", "-5,15": "k", "-4,15": "k", "-3,15": "+", "-11,16": "k", "-10,16": "k", "-9,16": "k", "-8,16": "k", "-7,16": "k", "-6,16": "k", "-5,16": "k", "-4,16": "k", "-3,16": "#", "-11,17": "k", "-10,17": "k", "-9,17": "#", "-8,17": "#", "-7,17": "#", "-6,17": "+", "-5,17": "#", "-4,17": "#", "-3,17": "#", "-11,18": "k", "-10,18": "k", "-9,18": "#", "-8,18": "t", "-7,18": "t", "-6,18": "t", "-5,18": "t", "-4,18": "t", "-3,18": "#", "-11,19": "k", "-10,19": "k", "-9,19": "#", "-8,19": "t", "-7,19": "t", "-6,19": "t", "-5,19": "t", "-4,19": "t", "-3,19": "#", "-11,20": "k", "-10,20": "k", "-9,20": "#", "-8,20": "t", "-7,20": "t", "-6,20": "t", "-5,20": "t", "-4,20": "t", "-3,20": "#", "-11,21": "k", "-10,21": "k", "-9,21": "#", "-8,21": "t", "-7,21": "t", "-6,21": "t", "-5,21": "t", "-4,21": "t", "-3,21": "#", "-11,22": "#", "-10,22": "#", "-9,22": "#", "-8,22": "#", "-7,22": "#", "-6,22": "#", "-5,22": "#", "-4,22": "#", "-3,22": "#", "0,16": "#", "1,16": "#", "2,16": "#", "3,16": "#", "4,16": "#", "5,16": "#", "6,16": "#", "7,16": "#", "8,16": "#", "9,16": "#", "10,16": "#", "11,16": "#", "12,16": "#", "13,16": "#", "14,16": "#", "15,16": "+", "16,16": "#", "17,16": "#", "18,16": "#", "19,16": "#", "20,16": "#", "21,16": "#", "22,16": "#", "23,16": "+", "24,16": "#", "25,16": "#", "26,16": "#", "27,16": "#", "28,16": "#", "29,16": "#", "30,16": "#", "31,16": "#", "32,16": "#", "33,16": "#", "34,16": "#", "35,16": "#", "36,16": "#", "37,16": "#", "38,16": "#", "39,16": "+", "40,16": "#", "41,16": "#", "42,16": "#", "0,17": "#", "1,17": "i", "2,17": "i", "3,17": "i", "4,17": "i", "5,17": "i", "6,17": "i", "7,17": "i", "8,17": "i", "9,17": "i", "10,17": "i", "11,17": "i", "12,17": "#", "13,17": "g", "14,17": "g", "15,17": "g", "16,17": "g", "17,17": "g", "18,17": "g", "19,17": "g", "20,17": "g", "21,17": "g", "22,17": "g", "23,17": "g", "24,17": "g", "25,17": "g", "26,17": "g", "27,17": "g", "28,17": "g", "29,17": "g", "30,17": "#", "31,17": "i", "32,17": "i", "33,17": "i", "34,17": "i", "35,17": "i", "36,17": "i", "37,17": "i", "38,17": "i", "39,17": "i", "40,17": "i", "41,17": "i", "42,17": "#", "0,18": "#", "1,18": "i", "2,18": "i", "3,18": "i", "4,18": "i", "5,18": "i", "6,18": "i", "7,18": "i", "8,18": "i", "9,18": "i", "10,18": "i", "11,18": "i", "12,18": "#", "13,18": "g", "14,18": "g", "15,18": "g", "16,18": "g", "17,18": "g", "18,18": "g", "19,18": "g", "20,18": "g", "21,18": "g", "22,18": "g", "23,18": "g", "24,18": "g", "25,18": "g", "26,18": "g", "27,18": "g", "28,18": "g", "29,18": "g", "30,18": "#", "31,18": "i", "32,18": "i", "33,18": "i", "34,18": "i", "35,18": "i", "36,18": "i", "37,18": "i", "38,18": "i", "39,18": "i", "40,18": "i", "41,18": "i", "42,18": "#", "0,19": "#", "1,19": "i", "2,19": "i", "3,19": "i", "4,19": "i", "5,19": "i", "6,19": "i", "7,19": "i", "8,19": "i", "9,19": "i", "10,19": "i", "11,19": "i", "12,19": "+", "13,19": "g", "14,19": "g", "15,19": "g", "16,19": "g", "17,19": "g", "18,19": "g", "19,19": "g", "20,19": "g", "21,19": "g", "22,19": "g", "23,19": "g", "24,19": "g", "25,19": "g", "26,19": "g", "27,19": "g", "28,19": "g", "29,19": "g", "30,19": "+", "31,19": "i", "32,19": "i", "33,19": "i", "34,19": "i", "35,19": "i", "36,19": "i", "37,19": "i", "38,19": "i", "39,19": "i", "40,19": "i", "41,19": "i", "42,19": "#", "0,20": "+", "1,20": "i", "2,20": "i", "3,20": "i", "4,20": "i", "5,20": "i", "6,20": "i", "7,20": "i", "8,20": "i", "9,20": "i", "10,20": "i", "11,20": "i", "12,20": "#", "13,20": "g", "14,20": "g", "15,20": "g", "16,20": "o", "17,20": "o", "18,20": "o", "19,20": "o", "20,20": "o", "21,20": "o", "22,20": "o", "23,20": "o", "24,20": "o", "25,20": "o", "26,20": "o", "27,20": "g", "28,20": "g", "29,20": "g", "30,20": "#", "31,20": "i", "32,20": "i", "33,20": "i", "34,20": "i", "35,20": "i", "36,20": "i", "37,20": "i", "38,20": "i", "39,20": "i", "40,20": "i", "41,20": "i", "42,20": "#", "0,21": "#", "1,21": "i", "2,21": "i", "3,21": "i", "4,21": "i", "5,21": "i", "6,21": "i", "7,21": "i", "8,21": "i", "9,21": "i", "10,21": "i", "11,21": "i", "12,21": "#", "13,21": "g", "14,21": "g", "15,21": "g", "16,21": "o", "17,21": "o", "18,21": "o", "19,21": "o", "20,21": "o", "21,21": "o", "22,21": "o", "23,21": "o", "24,21": "o", "25,21": "o", "26,21": "o", "27,21": "g", "28,21": "g", "29,21": "g", "30,21": "#", "31,21": "i", "32,21": "i", "33,21": "i", "34,21": "i", "35,21": "i", "36,21": "i", "37,21": "i", "38,21": "i", "39,21": "i", "40,21": "i", "41,21": "i", "42,21": "#", "0,22": "#", "1,22": "i", "2,22": "i", "3,22": "i", "4,22": "i", "5,22": "i", "6,22": "i", "7,22": "i", "8,22": "i", "9,22": "i", "10,22": "i", "11,22": "i", "12,22": "#", "13,22": "g", "14,22": "g", "15,22": "g", "16,22": "o", "17,22": "o", "18,22": "o", "19,22": "o", "20,22": "o", "21,22": "o", "22,22": "o", "23,22": "o", "24,22": "o", "25,22": "o", "26,22": "o", "27,22": "g", "28,22": "g", "29,22": "g", "30,22": "#", "31,22": "i", "32,22": "i", "33,22": "i", "34,22": "i", "35,22": "i", "36,22": "i", "37,22": "i", "38,22": "i", "39,22": "i", "40,22": "i", "41,22": "i", "42,22": "#", "0,23": "#", "1,23": "#", "2,23": "#", "3,23": "#", "4,23": "#", "5,23": "#", "6,23": "+", "7,23": "#", "8,23": "#", "9,23": "#", "10,23": "#", "11,23": "#", "12,23": "#", "13,23": "g", "14,23": "g", "15,23": "g", "16,23": "o", "17,23": "o", "18,23": "o", "19,23": "o", "20,23": "o", "21,23": "o", "22,23": "o", "23,23": "o", "24,23": "o", "25,23": "o", "26,23": "o", "27,23": "g", "28,23": "g", "29,23": "g", "30,23": "#", "31,23": "i", "32,23": "i", "33,23": "i", "34,23": "i", "35,23": "i", "36,23": "i", "37,23": "i", "38,23": "i", "39,23": "i", "40,23": "i", "41,23": "i", "42,23": "#", "0,24": "#", "1,24": "i", "2,24": "i", "3,24": "i", "4,24": "i", "5,24": "i", "6,24": "i", "7,24": "i", "8,24": "i", "9,24": "i", "10,24": "i", "11,24": "i", "12,24": "#", "13,24": "g", "14,24": "g", "15,24": "g", "16,24": "o", "17,24": "o", "18,24": "o", "19,24": "o", "20,24": "o", "21,24": "o", "22,24": "o", "23,24": "o", "24,24": "o", "25,24": "o", "26,24": "o", "27,24": "g", "28,24": "g", "29,24": "g", "30,24": "#", "31,24": "i", "32,24": "i", "33,24": "i", "34,24": "i", "35,24": "i", "36,24": "i", "37,24": "i", "38,24": "i", "39,24": "i", "40,24": "i", "41,24": "i", "42,24": "#", "0,25": "#", "1,25": "i", "2,25": "i", "3,25": "i", "4,25": "i", "5,25": "i", "6,25": "i", "7,25": "i", "8,25": "i", "9,25": "i", "10,25": "i", "11,25": "i", "12,25": "#", "13,25": "g", "14,25": "g", "15,25": "g", "16,25": "o", "17,25": "o", "18,25": "o", "19,25": "o", "20,25": "o", "21,25": "o", "22,25": "o", "23,25": "o", "24,25": "o", "25,25": "o", "26,25": "o", "27,25": "g", "28,25": "g", "29,25": "g", "30,25": "#", "31,25": "i", "32,25": "i", "33,25": "i", "34,25": "i", "35,25": "i", "36,25": "i", "37,25": "i", "38,25": "i", "39,25": "i", "40,25": "i", "41,25": "i", "42,25": "#", "0,26": "#", "1,26": "i", "2,26": "i", "3,26": "i", "4,26": "i", "5,26": "i", "6,26": "i", "7,26": "i", "8,26": "i", "9,26": "i", "10,26": "i", "11,26": "i", "12,26": "#", "13,26": "g", "14,26": "g", "15,26": "g", "16,26": "o", "17,26": "o", "18,26": "o", "19,26": "o", "20,26": "o", "21,26": "o", "22,26": "o", "23,26": "o", "24,26": "o", "25,26": "o", "26,26": "o", "27,26": "g", "28,26": "g", "29,26": "g", "30,26": "#", "31,26": "i", "32,26": "i", "33,26": "i", "34,26": "i", "35,26": "i", "36,26": "i", "37,26": "i", "38,26": "i", "39,26": "i", "40,26": "i", "41,26": "i", "42,26": "#", "0,27": "#", "1,27": "i", "2,27": "i", "3,27": "i", "4,27": "i", "5,27": "i", "6,27": "i", "7,27": "i", "8,27": "i", "9,27": "i", "10,27": "i", "11,27": "i", "12,27": "#", "13,27": "g", "14,27": "g", "15,27": "g", "16,27": "o", "17,27": "o", "18,27": "o", "19,27": "o", "20,27": "o", "21,27": "o", "22,27": "o", "23,27": "o", "24,27": "o", "25,27": "o", "26,27": "o", "27,27": "g", "28,27": "g", "29,27": "g", "30,27": "#", "31,27": "i", "32,27": "i", "33,27": "i", "34,27": "i", "35,27": "i", "36,27": "i", "37,27": "i", "38,27": "i", "39,27": "i", "40,27": "i", "41,27": "i", "42,27": "#", "0,28": "#", "1,28": "i", "2,28": "i", "3,28": "i", "4,28": "i", "5,28": "i", "6,28": "i", "7,28": "i", "8,28": "i", "9,28": "i", "10,28": "i", "11,28": "i", "12,28": "+", "13,28": "g", "14,28": "g", "15,28": "g", "16,28": "o", "17,28": "o", "18,28": "o", "19,28": "o", "20,28": "o", "21,28": "o", "22,28": "o", "23,28": "o", "24,28": "o", "25,28": "o", "26,28": "o", "27,28": "g", "28,28": "g", "29,28": "g", "30,28": "#", "31,28": "i", "32,28": "i", "33,28": "i", "34,28": "i", "35,28": "i", "36,28": "i", "37,28": "i", "38,28": "i", "39,28": "i", "40,28": "i", "41,28": "i", "42,28": "#", "0,29": "#", "1,29": "i", "2,29": "i", "3,29": "i", "4,29": "i", "5,29": "i", "6,29": "i", "7,29": "i", "8,29": "i", "9,29": "i", "10,29": "i", "11,29": "i", "12,29": "#", "13,29": "g", "14,29": "g", "15,29": "g", "16,29": "g", "17,29": "g", "18,29": "g", "19,29": "g", "20,29": "g", "21,29": "g", "22,29": "g", "23,29": "g", "24,29": "g", "25,29": "g", "26,29": "g", "27,29": "g", "28,29": "g", "29,29": "g", "30,29": "+", "31,29": "i", "32,29": "i", "33,29": "i", "34,29": "i", "35,29": "i", "36,29": "i", "37,29": "i", "38,29": "i", "39,29": "i", "40,29": "i", "41,29": "i", "42,29": "+", "0,30": "#", "1,30": "i", "2,30": "i", "3,30": "i", "4,30": "i", "5,30": "i", "6,30": "i", "7,30": "i", "8,30": "i", "9,30": "i", "10,30": "i", "11,30": "i", "12,30": "#", "13,30": "g", "14,30": "g", "15,30": "g", "16,30": "g", "17,30": "g", "18,30": "g", "19,30": "g", "20,30": "g", "21,30": "g", "22,30": "g", "23,30": "g", "24,30": "g", "25,30": "g", "26,30": "g", "27,30": "g", "28,30": "g", "29,30": "g", "30,30": "#", "31,30": "i", "32,30": "i", "33,30": "i", "34,30": "i", "35,30": "i", "36,30": "i", "37,30": "i", "38,30": "i", "39,30": "i", "40,30": "i", "41,30": "i", "42,30": "#", "0,31": "#", "1,31": "i", "2,31": "i", "3,31": "i", "4,31": "i", "5,31": "i", "6,31": "i", "7,31": "i", "8,31": "i", "9,31": "i", "10,31": "i", "11,31": "i", "12,31": "#", "13,31": "g", "14,31": "g", "15,31": "g", "16,31": "g", "17,31": "g", "18,31": "g", "19,31": "g", "20,31": "g", "21,31": "g", "22,31": "g", "23,31": "g", "24,31": "g", "25,31": "g", "26,31": "g", "27,31": "g", "28,31": "g", "29,31": "g", "30,31": "#", "31,31": "i", "32,31": "i", "33,31": "i", "34,31": "i", "35,31": "i", "36,31": "i", "37,31": "i", "38,31": "i", "39,31": "i", "40,31": "i", "41,31": "i", "42,31": "#", "0,32": "#", "1,32": "#", "2,32": "#", "3,32": "#", "4,32": "#", "5,32": "#", "6,32": "#", "7,32": "#", "8,32": "#", "9,32": "#", "10,32": "#", "11,32": "#", "12,32": "#", "13,32": "#", "14,32": "#", "15,32": "#", "16,32": "+", "17,32": "#", "18,32": "#", "19,32": "#", "20,32": "#", "21,32": "#", "22,32": "#", "23,32": "#", "24,32": "#", "25,32": "#", "26,32": "+", "27,32": "#", "28,32": "#", "29,32": "#", "30,32": "#", "31,32": "#", "32,32": "#", "33,32": "#", "34,32": "#", "35,32": "#", "36,32": "+", "37,32": "#", "38,32": "#", "39,32": "#", "40,32": "#", "41,32": "#", "42,32": "#", "0,33": "#", "1,33": "i", "2,33": "i", "3,33": "i", "4,33": "i", "5,33": "i", "6,33": "i", "7,33": "i", "8,33": "i", "9,33": "i", "10,33": "i", "11,33": "i", "12,33": "#", "13,33": "i", "14,33": "i", "15,33": "i", "16,33": "i", "17,33": "i", "18,33": "i", "19,33": "i", "20,33": "i", "21,33": "i", "22,33": "i", "23,33": "i", "24,33": "i", "25,33": "i", "26,33": "i", "27,33": "i", "28,33": "i", "29,33": "i", "30,33": "#", "31,33": "i", "32,33": "i", "33,33": "i", "34,33": "i", "35,33": "i", "36,33": "i", "37,33": "i", "38,33": "i", "39,33": "i", "40,33": "i", "41,33": "i", "42,33": "#", "0,34": "#", "1,34": "i", "2,34": "i", "3,34": "i", "4,34": "i", "5,34": "i", "6,34": "i", "7,34": "i", "8,34": "i", "9,34": "i", "10,34": "i", "11,34": "i", "12,34": "#", "13,34": "i", "14,34": "i", "15,34": "i", "16,34": "i", "17,34": "i", "18,34": "i", "19,34": "i", "20,34": "i", "21,34": "i", "22,34": "i", "23,34": "i", "24,34": "i", "25,34": "i", "26,34": "i", "27,34": "i", "28,34": "i", "29,34": "i", "30,34": "#", "31,34": "i", "32,34": "i", "33,34": "i", "34,34": "i", "35,34": "i", "36,34": "i", "37,34": "i", "38,34": "i", "39,34": "i", "40,34": "i", "41,34": "i", "42,34": "#", "0,35": "#", "1,35": "i", "2,35": "i", "3,35": "i", "4,35": "i", "5,35": "i", "6,35": "i", "7,35": "i", "8,35": "i", "9,35": "i", "10,35": "i", "11,35": "i", "12,35": "#", "13,35": "i", "14,35": "i", "15,35": "i", "16,35": "i", "17,35": "i", "18,35": "i", "19,35": "i", "20,35": "i", "21,35": "i", "22,35": "i", "23,35": "i", "24,35": "i", "25,35": "i", "26,35": "i", "27,35": "i", "28,35": "i", "29,35": "i", "30,35": "#", "31,35": "i", "32,35": "i", "33,35": "i", "34,35": "i", "35,35": "i", "36,35": "i", "37,35": "i", "38,35": "i", "39,35": "i", "40,35": "i", "41,35": "i", "42,35": "#", "0,36": "#", "1,36": "i", "2,36": "i", "3,36": "i", "4,36": "i", "5,36": "i", "6,36": "i", "7,36": "i", "8,36": "i", "9,36": "i", "10,36": "i", "11,36": "i", "12,36": "#", "13,36": "i", "14,36": "i", "15,36": "i", "16,36": "i", "17,36": "i", "18,36": "i", "19,36": "i", "20,36": "i", "21,36": "i", "22,36": "i", "23,36": "i", "24,36": "i", "25,36": "i", "26,36": "i", "27,36": "i", "28,36": "i", "29,36": "i", "30,36": "#", "31,36": "i", "32,36": "i", "33,36": "i", "34,36": "i", "35,36": "i", "36,36": "i", "37,36": "i", "38,36": "i", "39,36": "i", "40,36": "i", "41,36": "i", "42,36": "#", "0,37": "#", "1,37": "i", "2,37": "i", "3,37": "i", "4,37": "i", "5,37": "i", "6,37": "i", "7,37": "i", "8,37": "i", "9,37": "i", "10,37": "i", "11,37": "i", "12,37": "#", "13,37": "i", "14,37": "i", "15,37": "i", "16,37": "i", "17,37": "i", "18,37": "i", "19,37": "i", "20,37": "i", "21,37": "i", "22,37": "i", "23,37": "i", "24,37": "i", "25,37": "i", "26,37": "i", "27,37": "i", "28,37": "i", "29,37": "i", "30,37": "#", "31,37": "i", "32,37": "i", "33,37": "i", "34,37": "i", "35,37": "i", "36,37": "i", "37,37": "i", "38,37": "i", "39,37": "i", "40,37": "i", "41,37": "i", "42,37": "#", "0,38": "+", "1,38": "i", "2,38": "i", "3,38": "i", "4,38": "i", "5,38": "i", "6,38": "i", "7,38": "i", "8,38": "i", "9,38": "i", "10,38": "i", "11,38": "i", "12,38": "+", "13,38": "i", "14,38": "i", "15,38": "i", "16,38": "i", "17,38": "i", "18,38": "i", "19,38": "i", "20,38": "i", "21,38": "i", "22,38": "i", "23,38": "i", "24,38": "i", "25,38": "i", "26,38": "i", "27,38": "i", "28,38": "i", "29,38": "i", "30,38": "+", "31,38": "i", "32,38": "i", "33,38": "i", "34,38": "i", "35,38": "i", "36,38": "i", "37,38": "i", "38,38": "i", "39,38": "i", "40,38": "i", "41,38": "i", "42,38": "#", "0,39": "#", "1,39": "i", "2,39": "i", "3,39": "i", "4,39": "i", "5,39": "i", "6,39": "i", "7,39": "i", "8,39": "i", "9,39": "i", "10,39": "i", "11,39": "i", "12,39": "#", "13,39": "i", "14,39": "i", "15,39": "i", "16,39": "i", "17,39": "i", "18,39": "i", "19,39": "i", "20,39": "i", "21,39": "i", "22,39": "i", "23,39": "i", "24,39": "i", "25,39": "i", "26,39": "i", "27,39": "i", "28,39": "i", "29,39": "i", "30,39": "#", "31,39": "i", "32,39": "i", "33,39": "i", "34,39": "i", "35,39": "i", "36,39": "i", "37,39": "i", "38,39": "i", "39,39": "i", "40,39": "i", "41,39": "i", "42,39": "#", "0,40": "#", "1,40": "i", "2,40": "i", "3,40": "i", "4,40": "i", "5,40": "i", "6,40": "i", "7,40": "i", "8,40": "i", "9,40": "i", "10,40": "i", "11,40": "i", "12,40": "#", "13,40": "i", "14,40": "i", "15,40": "i", "16,40": "i", "17,40": "i", "18,40": "i", "19,40": "i", "20,40": "i", "21,40": "i", "22,40": "i", "23,40": "i", "24,40": "i", "25,40": "i", "26,40": "i", "27,40": "i", "28,40": "i", "29,40": "i", "30,40": "#", "31,40": "i", "32,40": "i", "33,40": "i", "34,40": "i", "35,40": "i", "36,40": "i", "37,40": "i", "38,40": "i", "39,40": "i", "40,40": "i", "41,40": "i", "42,40": "#", "0,41": "#", "1,41": "i", "2,41": "i", "3,41": "i", "4,41": "i", "5,41": "i", "6,41": "i", "7,41": "i", "8,41": "i", "9,41": "i", "10,41": "i", "11,41": "i", "12,41": "#", "13,41": "i", "14,41": "i", "15,41": "i", "16,41": "i", "17,41": "i", "18,41": "i", "19,41": "i", "20,41": "i", "21,41": "i", "22,41": "i", "23,41": "i", "24,41": "i", "25,41": "i", "26,41": "i", "27,41": "i", "28,41": "i", "29,41": "i", "30,41": "#", "31,41": "i", "32,41": "i", "33,41": "i", "34,41": "i", "35,41": "i", "36,41": "i", "37,41": "i", "38,41": "i", "39,41": "i", "40,41": "i", "41,41": "i", "42,41": "#", "0,42": "#", "1,42": "i", "2,42": "i", "3,42": "i", "4,42": "i", "5,42": "i", "6,42": "i", "7,42": "i", "8,42": "i", "9,42": "i", "10,42": "i", "11,42": "i", "12,42": "#", "13,42": "i", "14,42": "i", "15,42": "i", "16,42": "i", "17,42": "i", "18,42": "i", "19,42": "i", "20,42": "i", "21,42": "i", "22,42": "i", "23,42": "i", "24,42": "i", "25,42": "i", "26,42": "i", "27,42": "i", "28,42": "i", "29,42": "i", "30,42": "#", "31,42": "i", "32,42": "i", "33,42": "i", "34,42": "i", "35,42": "i", "36,42": "i", "37,42": "i", "38,42": "i", "39,42": "i", "40,42": "i", "41,42": "i", "42,42": "#", "0,43": "#", "1,43": "i", "2,43": "i", "3,43": "i", "4,43": "i", "5,43": "i", "6,43": "i", "7,43": "i", "8,43": "i", "9,43": "i", "10,43": "i", "11,43": "i", "12,43": "#", "13,43": "i", "14,43": "i", "15,43": "i", "16,43": "i", "17,43": "i", "18,43": "i", "19,43": "i", "20,43": "i", "21,43": "i", "22,43": "i", "23,43": "i", "24,43": "i", "25,43": "i", "26,43": "i", "27,43": "i", "28,43": "i", "29,43": "i", "30,43": "#", "31,43": "i", "32,43": "i", "33,43": "i", "34,43": "i", "35,43": "i", "36,43": "i", "37,43": "i", "38,43": "i", "39,43": "i", "40,43": "i", "41,43": "i", "42,43": "#", "0,44": "#", "1,44": "#", "2,44": "#", "3,44": "#", "4,44": "#", "5,44": "#", "6,44": "#", "7,44": "#", "8,44": "#", "9,44": "#", "10,44": "#", "11,44": "#", "12,44": "#", "13,44": "#", "14,44": "#", "15,44": "#", "16,44": "#", "17,44": "#", "18,44": "#", "19,44": "#", "20,44": "#", "21,44": "#", "22,44": "#", "23,44": "#", "24,44": "#", "25,44": "#", "26,44": "#", "27,44": "#", "28,44": "#", "29,44": "#", "30,44": "#", "31,44": "#", "32,44": "#", "33,44": "#", "34,44": "#", "35,44": "#", "36,44": "#", "37,44": "#", "38,44": "#", "39,44": "#", "40,44": "#", "41,44": "#", "42,44": "#", "0,0": "#", "1,0": "#", "2,0": "#", "3,0": "#", "4,0": "#", "5,0": "#", "6,0": "#", "7,0": "#", "8,0": "#", "9,0": "#", "10,0": "#", "11,0": "#", "12,0": "#", "13,0": "#", "14,0": "#", "15,0": "#", "16,0": "#", "17,0": "#", "18,0": "#", "19,0": "#", "20,0": "#", "21,0": "#", "22,0": "#", "23,0": "#", "24,0": "#", "25,0": "#", "26,0": "#", "27,0": "#", "28,0": "#", "29,0": "#", "30,0": "#", "31,0": "#", "32,0": "#", "33,0": "#", "34,0": "#", "35,0": "#", "36,0": "#", "37,0": "#", "38,0": "#", "39,0": "#", "40,0": "#", "41,0": "#", "42,0": "#", "0,1": "#", "1,1": "k", "2,1": "k", "3,1": "k", "4,1": "k", "5,1": "k", "6,1": "k", "7,1": "k", "8,1": "k", "9,1": "k", "10,1": "k", "11,1": "k", "12,1": "#", "13,1": "k", "14,1": "k", "15,1": "k", "16,1": "k", "17,1": "k", "18,1": "k", "19,1": "k", "20,1": "k", "21,1": "k", "22,1": "k", "23,1": "k", "24,1": "k", "25,1": "k", "26,1": "k", "27,1": "k", "28,1": "k", "29,1": "k", "30,1": "#", "31,1": "h", "32,1": "h", "33,1": "h", "34,1": "h", "35,1": "h", "36,1": "#", "37,1": "h", "38,1": "h", "39,1": "h", "40,1": "h", "41,1": "h", "42,1": "#", "0,2": "#", "1,2": "k", "2,2": "k", "3,2": "k", "4,2": "k", "5,2": "k", "6,2": "k", "7,2": "k", "8,2": "k", "9,2": "k", "10,2": "k", "11,2": "k", "12,2": "#", "13,2": "k", "14,2": "k", "15,2": "k", "16,2": "k", "17,2": "k", "18,2": "k", "19,2": "k", "20,2": "k", "21,2": "k", "22,2": "k", "23,2": "k", "24,2": "k", "25,2": "k", "26,2": "k", "27,2": "k", "28,2": "k", "29,2": "k", "30,2": "#", "31,2": "h", "32,2": "h", "33,2": "h", "34,2": "h", "35,2": "h", "36,2": "#", "37,2": "h", "38,2": "h", "39,2": "h", "40,2": "h", "41,2": "h", "42,2": "#", "0,3": "+", "1,3": "k", "2,3": "k", "3,3": "k", "4,3": "k", "5,3": "k", "6,3": "k", "7,3": "k", "8,3": "k", "9,3": "k", "10,3": "k", "11,3": "k", "12,3": "+", "13,3": "k", "14,3": "k", "15,3": "k", "16,3": "k", "17,3": "k", "18,3": "k", "19,3": "k", "20,3": "k", "21,3": "k", "22,3": "k", "23,3": "k", "24,3": "k", "25,3": "k", "26,3": "k", "27,3": "k", "28,3": "k", "29,3": "k", "30,3": "#", "31,3": "h", "32,3": "h", "33,3": "h", "34,3": "h", "35,3": "h", "36,3": "#", "37,3": "h", "38,3": "h", "39,3": "h", "40,3": "h", "41,3": "h", "42,3": "#", "0,4": "#", "1,4": "k", "2,4": "k", "3,4": "k", "4,4": "k", "5,4": "k", "6,4": "k", "7,4": "k", "8,4": "k", "9,4": "k", "10,4": "k", "11,4": "k", "12,4": "#", "13,4": "k", "14,4": "k", "15,4": "k", "16,4": "k", "17,4": "k", "18,4": "k", "19,4": "k", "20,4": "k", "21,4": "k", "22,4": "k", "23,4": "k", "24,4": "k", "25,4": "k", "26,4": "k", "27,4": "k", "28,4": "k", "29,4": "k", "30,4": "#", "31,4": "h", "32,4": "h", "33,4": "h", "34,4": "h", "35,4": "h", "36,4": "#", "37,4": "h", "38,4": "h", "39,4": "h", "40,4": "h", "41,4": "h", "42,4": "#", "0,5": "#", "1,5": "k", "2,5": "k", "3,5": "k", "4,5": "k", "5,5": "k", "6,5": "k", "7,5": "k", "8,5": "k", "9,5": "k", "10,5": "k", "11,5": "k", "12,5": "#", "13,5": "k", "14,5": "k", "15,5": "k", "16,5": "k", "17,5": "k", "18,5": "k", "19,5": "k", "20,5": "k", "21,5": "k", "22,5": "k", "23,5": "k", "24,5": "k", "25,5": "k", "26,5": "k", "27,5": "k", "28,5": "k", "29,5": "k", "30,5": "#", "31,5": "h", "32,5": "h", "33,5": "h", "34,5": "h", "35,5": "h", "36,5": "#", "37,5": "h", "38,5": "h", "39,5": "h", "40,5": "h", "41,5": "h", "42,5": "#", "0,6": "#", "1,6": "#", "2,6": "#", "3,6": "#", "4,6": "#", "5,6": "#", "6,6": "+", "7,6": "#", "8,6": "#", "9,6": "#", "10,6": "#", "11,6": "#", "12,6": "#", "13,6": "#", "14,6": "#", "15,6": "#", "16,6": "#", "17,6": "#", "18,6": "#", "19,6": "#", "20,6": "#", "21,6": "+", "22,6": "#", "23,6": "#", "24,6": "#", "25,6": "#", "26,6": "#", "27,6": "#", "28,6": "#", "29,6": "#", "30,6": "#", "31,6": "#", "32,6": "#", "33,6": "+", "34,6": "#", "35,6": "#", "36,6": "#", "37,6": "#", "38,6": "#", "39,6": "+", "40,6": "#", "41,6": "#", "42,6": "#", "0,7": "#", "1,7": "g", "2,7": "g", "3,7": "g", "4,7": "g", "5,7": "g", "6,7": "g", "7,7": "g", "8,7": "g", "9,7": "g", "10,7": "g", "11,7": "g", "12,7": "g", "13,7": "g", "14,7": "g", "15,7": "g", "16,7": "g", "17,7": "g", "18,7": "g", "19,7": "g", "20,7": "g", "21,7": "g", "22,7": "g", "23,7": "g", "24,7": "g", "25,7": "g", "26,7": "g", "27,7": "g", "28,7": "g", "29,7": "g", "30,7": "g", "31,7": "g", "32,7": "g", "33,7": "g", "34,7": "g", "35,7": "g", "36,7": "g", "37,7": "g", "38,7": "g", "39,7": "g", "40,7": "g", "41,7": "g", "42,7": "#", "0,8": "+", "1,8": "g", "2,8": "g", "3,8": "g", "4,8": "g", "5,8": "g", "6,8": "g", "7,8": "g", "8,8": "g", "9,8": "g", "10,8": "g", "11,8": "g", "12,8": "g", "13,8": "g", "14,8": "g", "15,8": "g", "16,8": "g", "17,8": "g", "18,8": "g", "19,8": "g", "20,8": "g", "21,8": "g", "22,8": "g", "23,8": "g", "24,8": "g", "25,8": "g", "26,8": "g", "27,8": "g", "28,8": "g", "29,8": "g", "30,8": "g", "31,8": "g", "32,8": "g", "33,8": "g", "34,8": "g", "35,8": "g", "36,8": "g", "37,8": "g", "38,8": "g", "39,8": "g", "40,8": "g", "41,8": "g", "42,8": "#", "0,9": "#", "1,9": "g", "2,9": "g", "3,9": "g", "4,9": "g", "5,9": "g", "6,9": "g", "7,9": "g", "8,9": "g", "9,9": "g", "10,9": "g", "11,9": "g", "12,9": "g", "13,9": "g", "14,9": "g", "15,9": "g", "16,9": "g", "17,9": "g", "18,9": "g", "19,9": "g", "20,9": "g", "21,9": "g", "22,9": "g", "23,9": "g", "24,9": "g", "25,9": "g", "26,9": "g", "27,9": "g", "28,9": "g", "29,9": "g", "30,9": "g", "31,9": "g", "32,9": "g", "33,9": "g", "34,9": "g", "35,9": "g", "36,9": "g", "37,9": "g", "38,9": "g", "39,9": "g", "40,9": "g", "41,9": "g", "42,9": "#", "0,10": "#", "1,10": "#", "2,10": "#", "3,10": "#", "4,10": "#", "5,10": "#", "6,10": "+", "7,10": "#", "8,10": "#", "9,10": "#", "10,10": "#", "11,10": "#", "12,10": "#", "13,10": "g", "14,10": "g", "15,10": "g", "16,10": "g", "17,10": "#", "18,10": "#", "19,10": "#", "20,10": "#", "21,10": "#", "22,10": "#", "23,10": "+", "24,10": "#", "25,10": "#", "26,10": "#", "27,10": "#", "28,10": "#", "29,10": "#", "30,10": "#", "31,10": "#", "32,10": "#", "33,10": "#", "34,10": "#", "35,10": "+", "36,10": "#", "37,10": "#", "38,10": "#", "39,10": "+", "40,10": "#", "41,10": "#", "42,10": "#", "0,11": "#", "1,11": "k", "2,11": "k", "3,11": "k", "4,11": "k", "5,11": "k", "6,11": "k", "7,11": "k", "8,11": "k", "9,11": "k", "10,11": "k", "11,11": "k", "12,11": "#", "13,11": "g", "14,11": "g", "15,11": "g", "16,11": "g", "17,11": "s", "18,11": "#", "19,11": "i", "20,11": "i", "21,11": "i", "22,11": "i", "23,11": "i", "24,11": "i", "25,11": "i", "26,11": "i", "27,11": "i", "28,11": "i", "29,11": "i", "30,11": "#", "31,11": "h", "32,11": "h", "33,11": "h", "34,11": "h", "35,11": "h", "36,11": "h", "37,11": "#", "38,11": "h", "39,11": "h", "40,11": "h", "41,11": "h", "42,11": "#", "0,12": "#", "1,12": "k", "2,12": "k", "3,12": "k", "4,12": "k", "5,12": "k", "6,12": "k", "7,12": "k", "8,12": "k", "9,12": "k", "10,12": "k", "11,12": "k", "12,12": "#", "13,12": "s", "14,12": "s", "15,12": "s", "16,12": "s", "17,12": "s", "18,12": "#", "19,12": "i", "20,12": "i", "21,12": "i", "22,12": "i", "23,12": "i", "24,12": "i", "25,12": "i", "26,12": "i", "27,12": "i", "28,12": "i", "29,12": "i", "30,12": "#", "31,12": "h", "32,12": "h", "33,12": "h", "34,12": "h", "35,12": "h", "36,12": "h", "37,12": "#", "38,12": "h", "39,12": "h", "40,12": "h", "41,12": "h", "42,12": "#", "0,13": "+", "1,13": "k", "2,13": "k", "3,13": "k", "4,13": "k", "5,13": "k", "6,13": "k", "7,13": "k", "8,13": "k", "9,13": "k", "10,13": "k", "11,13": "k", "12,13": "#", "13,13": "s", "14,13": "s", "15,13": "s", "16,13": "s", "17,13": "s", "18,13": "#", "19,13": "i", "20,13": "i", "21,13": "i", "22,13": "i", "23,13": "i", "24,13": "i", "25,13": "i", "26,13": "i", "27,13": "i", "28,13": "i", "29,13": "i", "30,13": "#", "31,13": "h", "32,13": "h", "33,13": "h", "34,13": "h", "35,13": "h", "36,13": "h", "37,13": "+", "38,13": "h", "39,13": "h", "40,13": "h", "41,13": "h", "42,13": "#", "0,14": "#", "1,14": "k", "2,14": "k", "3,14": "k", "4,14": "k", "5,14": "k", "6,14": "k", "7,14": "k", "8,14": "k", "9,14": "k", "10,14": "k", "11,14": "k", "12,14": "#", "13,14": "s", "14,14": "s", "15,14": "s", "16,14": "s", "17,14": "s", "18,14": "#", "19,14": "i", "20,14": "i", "21,14": "i", "22,14": "i", "23,14": "i", "24,14": "i", "25,14": "i", "26,14": "i", "27,14": "i", "28,14": "i", "29,14": "i", "30,14": "#", "31,14": "h", "32,14": "h", "33,14": "h", "34,14": "h", "35,14": "h", "36,14": "h", "37,14": "#", "38,14": "h", "39,14": "h", "40,14": "h", "41,14": "h", "42,14": "#", "0,15": "#", "1,15": "k", "2,15": "k", "3,15": "k", "4,15": "k", "5,15": "k", "6,15": "k", "7,15": "k", "8,15": "k", "9,15": "k", "10,15": "k", "11,15": "k", "12,15": "#", "13,15": "s", "14,15": "s", "15,15": "s", "16,15": "s", "17,15": "s", "18,15": "#", "19,15": "i", "20,15": "i", "21,15": "i", "22,15": "i", "23,15": "i", "24,15": "i", "25,15": "i", "26,15": "i", "27,15": "i", "28,15": "i", "29,15": "i", "30,15": "#", "31,15": "h", "32,15": "h", "33,15": "h", "34,15": "h", "35,15": "h", "36,15": "h", "37,15": "#", "38,15": "h", "39,15": "h", "40,15": "h", "41,15": "h", "42,15": "#", "43,27": "#", "44,27": "#", "45,27": "#", "46,27": "#", "47,27": "#", "43,28": "t", "44,28": "t", "45,28": "t", "46,28": "t", "47,28": "#", "43,29": "t", "44,29": "t", "45,29": "t", "46,29": "t", "47,29": "#", "43,30": "t", "44,30": "t", "45,30": "t", "46,30": "t", "47,30": "#", "43,31": "#", "44,31": "t", "45,31": "t", "46,31": "t", "47,31": "#", "43,32": "#", "44,32": "t", "45,32": "t", "46,32": "t", "47,32": "#", "43,33": "#", "44,33": "t", "45,33": "t", "46,33": "t", "47,33": "#", "43,34": "#", "44,34": "t", "45,34": "t", "46,34": "t", "47,34": "#", "43,35": "#", "44,35": "t", "45,35": "t", "46,35": "t", "47,35": "#", "43,36": "#", "44,36": "t", "45,36": "t", "46,36": "t", "47,36": "#", "43,37": "#", "44,37": "t", "45,37": "t", "46,37": "t", "47,37": "#", "43,38": "#", "44,38": "t", "45,38": "t", "46,38": "t", "47,38": "#", "43,39": "#", "44,39": "t", "45,39": "t", "46,39": "t", "47,39": "#", "43,40": "#", "44,40": "t", "45,40": "t", "46,40": "t", "47,40": "#", "43,41": "#", "44,41": "t", "45,41": "t", "46,41": "t", "47,41": "t", "43,42": "#", "44,42": "t", "45,42": "t", "46,42": "t", "47,42": "#", "43,43": "#", "44,43": "#", "45,43": "#", "46,43": "#", "47,43": "#", "48,34": "#", "49,34": "#", "50,34": "#", "51,34": "#", "52,34": "#", "53,34": "#", "54,34": "#", "55,34": "#", "56,34": "#", "57,34": "#", "58,34": "#", "59,34": "#", "60,34": "#", "61,34": "#", "62,34": "#", "63,34": "#", "64,34": "#", "65,34": "#", "66,34": "#", "67,34": "#", "48,35": "#", "49,35": "t", "50,35": "t", "51,35": "t", "52,35": "t", "53,35": "t", "54,35": "t", "55,35": "t", "56,35": "t", "57,35": "t", "58,35": "t", "59,35": "t", "60,35": "t", "61,35": "t", "62,35": "t", "63,35": "t", "64,35": "t", "65,35": "t", "66,35": "#", "67,35": "#", "48,36": "#", "49,36": "t", "50,36": "t", "51,36": "t", "52,36": "t", "53,36": "t", "54,36": "t", "55,36": "t", "56,36": "t", "57,36": "t", "58,36": "t", "59,36": "t", "60,36": "t", "61,36": "t", "62,36": "t", "63,36": "t", "64,36": "t", "65,36": "t", "66,36": "#", "67,36": "#", "48,37": "#", "49,37": "t", "50,37": "t", "51,37": "t", "52,37": "t", "53,37": "t", "54,37": "t", "55,37": "t", "56,37": "t", "57,37": "t", "58,37": "t", "59,37": "t", "60,37": "t", "61,37": "t", "62,37": "t", "63,37": "t", "64,37": "t", "65,37": "t", "66,37": "#", "67,37": "#", "48,38": "#", "49,38": "t", "50,38": "t", "51,38": "t", "52,38": "t", "53,38": "t", "54,38": "t", "55,38": "t", "56,38": "t", "57,38": "t", "58,38": "t", "59,38": "t", "60,38": "t", "61,38": "t", "62,38": "t", "63,38": "t", "64,38": "t", "65,38": "t", "66,38": "#", "67,38": "#", "48,39": "#", "49,39": "t", "50,39": "t", "51,39": "t", "52,39": "t", "53,39": "t", "54,39": "t", "55,39": "t", "56,39": "t", "57,39": "t", "58,39": "t", "59,39": "t", "60,39": "t", "61,39": "t", "62,39": "t", "63,39": "t", "64,39": "t", "65,39": "t", "66,39": "#", "67,39": "#", "48,40": "#", "49,40": "t", "50,40": "t", "51,40": "t", "52,40": "t", "53,40": "t", "54,40": "t", "55,40": "t", "56,40": "t", "57,40": "t", "58,40": "t", "59,40": "t", "60,40": "t", "61,40": "t", "62,40": "t", "63,40": "t", "64,40": "t", "65,40": "t", "66,40": "#", "67,40": "#", "48,41": "+", "49,41": "t", "50,41": "t", "51,41": "t", "52,41": "t", "53,41": "t", "54,41": "t", "55,41": "t", "56,41": "t", "57,41": "t", "58,41": "t", "59,41": "t", "60,41": "t", "61,41": "t", "62,41": "t", "63,41": "t", "64,41": "t", "65,41": "t", "66,41": "#", "67,41": "#", "48,42": "#", "49,42": "t", "50,42": "t", "51,42": "t", "52,42": "t", "53,42": "t", "54,42": "t", "55,42": "t", "56,42": "t", "57,42": "t", "58,42": "t", "59,42": "t", "60,42": "t", "61,42": "t", "62,42": "t", "63,42": "t", "64,42": "t", "65,42": "t", "66,42": "#", "67,42": "#", "48,43": "#", "49,43": "t", "50,43": "t", "51,43": "t", "52,43": "t", "53,43": "t", "54,43": "t", "55,43": "t", "56,43": "t", "57,43": "t", "58,43": "t", "59,43": "t", "60,43": "t", "61,43": "t", "62,43": "t", "63,43": "t", "64,43": "t", "65,43": "t", "66,43": "#", "67,43": "#", "48,44": "#", "49,44": "t", "50,44": "t", "51,44": "t", "52,44": "t", "53,44": "t", "54,44": "t", "55,44": "t", "56,44": "t", "57,44": "t", "58,44": "t", "59,44": "t", "60,44": "t", "61,44": "t", "62,44": "t", "63,44": "t", "64,44": "t", "65,44": "t", "66,44": "#", "67,44": "#", "48,45": "#", "49,45": "t", "50,45": "t", "51,45": "t", "52,45": "t", "53,45": "t", "54,45": "t", "55,45": "t", "56,45": "t", "57,45": "t", "58,45": "t", "59,45": "t", "60,45": "t", "61,45": "t", "62,45": "t", "63,45": "t", "64,45": "t", "65,45": "t", "66,45": "#", "67,45": "#", "48,46": "#", "49,46": "t", "50,46": "t", "51,46": "t", "52,46": "t", "53,46": "t", "54,46": "t", "55,46": "t", "56,46": "t", "57,46": "t", "58,46": "t", "59,46": "t", "60,46": "t", "61,46": "t", "62,46": "t", "63,46": "t", "64,46": "t", "65,46": "t", "66,46": "#", "67,46": "#", "48,47": "#", "49,47": "t", "50,47": "t", "51,47": "t", "52,47": "t", "53,47": "t", "54,47": "t", "55,47": "t", "56,47": "t", "57,47": "t", "58,47": "t", "59,47": "t", "60,47": "t", "61,47": "t", "62,47": "t", "63,47": "t", "64,47": "t", "65,47": "t", "66,47": "#", "67,47": "#", "48,48": "#", "49,48": "t", "50,48": "t", "51,48": "t", "52,48": "t", "53,48": "t", "54,48": "t", "55,48": "t", "56,48": "t", "57,48": "t", "58,48": "t", "59,48": "t", "60,48": "t", "61,48": "t", "62,48": "t", "63,48": "t", "64,48": "t", "65,48": "t", "66,48": "#", "67,48": "#", "48,49": "#", "49,49": "t", "50,49": "t", "51,49": "t", "52,49": "t", "53,49": "t", "54,49": "t", "55,49": "t", "56,49": "t", "57,49": "t", "58,49": "t", "59,49": "t", "60,49": "t", "61,49": "t", "62,49": "t", "63,49": "t", "64,49": "t", "65,49": "t", "66,49": "#", "67,49": "#", "48,50": "#", "49,50": "t", "50,50": "t", "51,50": "t", "52,50": "t", "53,50": "t", "54,50": "t", "55,50": "t", "56,50": "t", "57,50": "t", "58,50": "t", "59,50": "t", "60,50": "t", "61,50": "t", "62,50": "t", "63,50": "t", "64,50": "t", "65,50": "t", "66,50": "#", "67,50": "#", "48,51": "#", "49,51": "t", "50,51": "t", "51,51": "t", "52,51": "t", "53,51": "t", "54,51": "t", "55,51": "t", "56,51": "t", "57,51": "t", "58,51": "t", "59,51": "t", "60,51": "t", "61,51": "t", "62,51": "t", "63,51": "t", "64,51": "t", "65,51": "t", "66,51": "t", "67,51": "#", "48,52": "#", "49,52": "t", "50,52": "t", "51,52": "t", "52,52": "t", "53,52": "t", "54,52": "t", "55,52": "t", "56,52": "t", "57,52": "t", "58,52": "t", "59,52": "t", "60,52": "t", "61,52": "t", "62,52": "t", "63,52": "t", "64,52": "t", "65,52": "t", "66,52": "t", "67,52": "#", "48,53": "#", "49,53": "t", "50,53": "t", "51,53": "#", "52,53": "#", "53,53": "#", "54,53": "#", "55,53": "#", "56,53": "#", "57,53": "#", "58,53": "#", "59,53": "#", "60,53": "#", "61,53": "#", "62,53": "#", "63,53": "+", "64,53": "+", "65,53": "#", "66,53": "#", "67,53": "#", "48,54": "#", "49,54": "t", "50,54": "t", "51,54": "#", "52,54": "t", "53,54": "t", "54,54": "t", "55,54": "t", "56,54": "t", "57,54": "t", "58,54": "t", "59,54": "t", "60,54": "t", "61,54": "t", "62,54": "t", "63,54": "t", "64,54": "t", "65,54": "t", "66,54": "t", "67,54": "#", "48,55": "#", "49,55": "t", "50,55": "t", "51,55": "#", "52,55": "t", "53,55": "t", "54,55": "t", "55,55": "t", "56,55": "t", "57,55": "t", "58,55": "t", "59,55": "t", "60,55": "t", "61,55": "t", "62,55": "t", "63,55": "t", "64,55": "t", "65,55": "t", "66,55": "t", "67,55": "#", "48,56": "#", "49,56": "t", "50,56": "t", "51,56": "#", "52,56": "t", "53,56": "t", "54,56": "t", "55,56": "t", "56,56": "t", "57,56": "t", "58,56": "t", "59,56": "t", "60,56": "t", "61,56": "t", "62,56": "t", "63,56": "t", "64,56": "t", "65,56": "t", "66,56": "t", "67,56": "#", "48,57": "#", "49,57": "t", "50,57": "t", "51,57": "#", "52,57": "t", "53,57": "t", "54,57": "t", "55,57": "t", "56,57": "t", "57,57": "t", "58,57": "t", "59,57": "t", "60,57": "t", "61,57": "t", "62,57": "t", "63,57": "t", "64,57": "t", "65,57": "t", "66,57": "t", "67,57": "#", "48,58": "#", "49,58": "t", "50,58": "t", "51,58": "#", "52,58": "t", "53,58": "t", "54,58": "t", "55,58": "t", "56,58": "t", "57,58": "t", "58,58": "t", "59,58": "t", "60,58": "t", "61,58": "t", "62,58": "t", "63,58": "t", "64,58": "t", "65,58": "t", "66,58": "t", "67,58": "#", "48,59": "#", "49,59": "t", "50,59": "t", "51,59": "#", "52,59": "t", "53,59": "t", "54,59": "t", "55,59": "t", "56,59": "t", "57,59": "t", "58,59": "t", "59,59": "t", "60,59": "t", "61,59": "t", "62,59": "t", "63,59": "t", "64,59": "t", "65,59": "t", "66,59": "t", "67,59": "#", "48,60": "#", "49,60": "t", "50,60": "t", "51,60": "#", "52,60": "t", "53,60": "t", "54,60": "t", "55,60": "t", "56,60": "t", "57,60": "t", "58,60": "t", "59,60": "t", "60,60": "t", "61,60": "t", "62,60": "t", "63,60": "t", "64,60": "t", "65,60": "t", "66,60": "t", "67,60": "#", "48,61": "#", "49,61": "#", "50,61": "#", "51,61": "#", "52,61": "#", "53,61": "#", "54,61": "#", "55,61": "#", "56,61": "#", "57,61": "#", "58,61": "#", "59,61": "#", "60,61": "#", "61,61": "#", "62,61": "#", "63,61": "#", "64,61": "#", "65,61": "#", "66,61": "#", "67,61": "#", "-23,0": "j", "-23,1": "j", "-23,2": "j", "-23,3": "j", "-23,4": "j", "-23,5": "u", "-23,6": "u", "-23,7": "u", "-23,8": "u", "-23,9": "u", "-23,10": "r", "-23,11": "r", "-23,12": "r", "-23,13": "r", "-23,14": "r", "-23,15": "r", "-23,16": "r", "-23,17": "r", "-23,18": "r", "-23,19": "r", "-23,20": "r", "-23,21": "r", "-23,22": "r", "-23,23": "r", "-23,24": "r", "-23,25": "r", "-23,26": "#", "-23,27": "e", "-23,28": "e", "-23,29": "e", "-23,30": "e", "-23,31": "e", "-23,32": "e", "-23,33": "e", "-23,34": "e", "-23,35": "e", "-23,36": "e", "-23,37": "e", "-23,38": "e", "-23,39": "e", "-23,40": "e", "-23,41": "e", "-23,42": "e", "-23,43": "e", "-23,44": "e", "-22,0": "j", "-22,1": "j", "-22,2": "j", "-22,3": "j", "-22,4": "j", "-22,5": "u", "-22,6": "u", "-22,7": "u", "-22,8": "u", "-22,9": "u", "-22,10": "r", "-22,11": "r", "-22,23": "r", "-22,24": "r", "-22,25": "r", "-22,26": "#", "-22,27": "e", "-22,28": "e", "-22,29": "e", "-22,30": "e", "-22,31": "e", "-22,32": "e", "-22,33": "e", "-22,34": "e", "-22,35": "e", "-22,36": "e", "-22,37": "e", "-22,38": "e", "-22,39": "e", "-22,40": "e", "-22,41": "e", "-22,42": "e", "-22,43": "e", "-22,44": "e", "-21,0": "j", "-21,1": "j", "-21,2": "j", "-21,3": "j", "-21,4": "j", "-21,5": "u", "-21,6": "u", "-21,7": "u", "-21,8": "u", "-21,9": "u", "-21,10": "r", "-21,11": "r", "-21,23": "r", "-21,24": "r", "-21,25": "r", "-21,26": "#", "-21,27": "e", "-21,28": "e", "-21,29": "e", "-21,30": "e", "-21,31": "e", "-21,32": "e", "-21,33": "e", "-21,34": "e", "-21,35": "e", "-21,36": "e", "-21,37": "e", "-21,38": "e", "-21,39": "e", "-21,40": "e", "-21,41": "e", "-21,42": "e", "-21,43": "e", "-21,44": "e", "-20,0": "j", "-20,1": "j", "-20,2": "j", "-20,3": "j", "-20,4": "j", "-20,5": "u", "-20,6": "u", "-20,7": "u", "-20,8": "u", "-20,9": "u", "-20,10": "r", "-20,11": "r", "-20,23": "r", "-20,24": "r", "-20,25": "r", "-20,26": "#", "-20,27": "e", "-20,28": "e", "-20,29": "e", "-20,30": "e", "-20,31": "e", "-20,32": "e", "-20,33": "e", "-20,34": "e", "-20,35": "e", "-20,36": "e", "-20,37": "e", "-20,38": "e", "-20,39": "e", "-20,40": "e", "-20,41": "e", "-20,42": "e", "-20,43": "e", "-20,44": "e", "-19,0": "j", "-19,1": "j", "-19,2": "j", "-19,3": "j", "-19,4": "j", "-19,5": "u", "-19,6": "u", "-19,7": "u", "-19,8": "u", "-19,9": "u", "-19,10": "r", "-19,11": "r", "-19,23": "r", "-19,24": "r", "-19,25": "r", "-19,26": "#", "-19,27": "e", "-19,28": "e", "-19,29": "e", "-19,30": "e", "-19,31": "e", "-19,32": "e", "-19,33": "e", "-19,34": "e", "-19,35": "e", "-19,36": "e", "-19,37": "e", "-19,38": "e", "-19,39": "e", "-19,40": "e", "-19,41": "e", "-19,42": "e", "-19,43": "e", "-19,44": "e", "-18,0": "j", "-18,1": "j", "-18,2": "j", "-18,3": "j", "-18,4": "j", "-18,5": "u", "-18,6": "u", "-18,7": "u", "-18,8": "u", "-18,9": "u", "-18,10": "r", "-18,11": "r", "-18,23": "r", "-18,24": "r", "-18,25": "r", "-18,26": "#", "-18,27": "e", "-18,28": "e", "-18,29": "e", "-18,30": "e", "-18,31": "e", "-18,32": "e", "-18,33": "e", "-18,34": "e", "-18,35": "e", "-18,36": "e", "-18,37": "e", "-18,38": "e", "-18,39": "e", "-18,40": "e", "-18,41": "e", "-18,42": "e", "-18,43": "e", "-18,44": "e", "-17,0": "j", "-17,1": "j", "-17,2": "j", "-17,3": "j", "-17,4": "j", "-17,5": "u", "-17,6": "u", "-17,7": "u", "-17,8": "u", "-17,9": "u", "-17,10": "r", "-17,11": "r", "-17,23": "r", "-17,24": "r", "-17,25": "r", "-17,26": "#", "-17,27": "e", "-17,28": "e", "-17,29": "e", "-17,30": "e", "-17,31": "e", "-17,32": "e", "-17,33": "e", "-17,34": "e", "-17,35": "e", "-17,36": "e", "-17,37": "e", "-17,38": "e", "-17,39": "e", "-17,40": "e", "-17,41": "e", "-17,42": "e", "-17,43": "e", "-17,44": "e", "-16,0": "j", "-16,1": "j", "-16,2": "j", "-16,3": "j", "-16,4": "j", "-16,5": "u", "-16,6": "u", "-16,7": "u", "-16,8": "u", "-16,9": "u", "-16,10": "r", "-16,11": "r", "-16,23": "r", "-16,24": "r", "-16,25": "r", "-16,26": "#", "-16,27": "e", "-16,28": "e", "-16,29": "e", "-16,30": "e", "-16,31": "e", "-16,32": "e", "-16,33": "e", "-16,34": "e", "-16,35": "e", "-16,36": "e", "-16,37": "e", "-16,38": "e", "-16,39": "e", "-16,40": "e", "-16,41": "e", "-16,42": "e", "-16,43": "e", "-16,44": "e", "-15,0": "j", "-15,1": "j", "-15,2": "j", "-15,3": "j", "-15,4": "j", "-15,5": "u", "-15,6": "u", "-15,7": "u", "-15,8": "u", "-15,9": "u", "-15,10": "r", "-15,11": "r", "-15,23": "r", "-15,24": "r", "-15,25": "r", "-15,26": "#", "-15,27": "e", "-15,28": "e", "-15,29": "e", "-15,30": "e", "-15,31": "e", "-15,32": "e", "-15,33": "e", "-15,34": "e", "-15,35": "e", "-15,36": "e", "-15,37": "e", "-15,38": "e", "-15,39": "e", "-15,40": "e", "-15,41": "e", "-15,42": "e", "-15,43": "e", "-15,44": "e", "-14,0": "j", "-14,1": "j", "-14,2": "j", "-14,3": "j", "-14,4": "j", "-14,5": "u", "-14,6": "u", "-14,7": "u", "-14,8": "u", "-14,9": "u", "-14,10": "r", "-14,11": "r", "-14,23": "r", "-14,24": "r", "-14,25": "r", "-14,26": "#", "-14,27": "e", "-14,28": "e", "-14,29": "e", "-14,30": "e", "-14,31": "e", "-14,32": "e", "-14,33": "e", "-14,34": "e", "-14,35": "e", "-14,36": "e", "-14,37": "e", "-14,38": "e", "-14,39": "e", "-14,40": "e", "-14,41": "e", "-14,42": "e", "-14,43": "e", "-14,44": "e", "-13,0": "j", "-13,1": "j", "-13,2": "j", "-13,3": "j", "-13,4": "j", "-13,5": "u", "-13,6": "u", "-13,7": "u", "-13,8": "u", "-13,9": "u", "-13,10": "r", "-13,11": "r", "-13,23": "r", "-13,24": "r", "-13,25": "r", "-13,26": "#", "-13,27": "e", "-13,28": "e", "-13,29": "e", "-13,30": "e", "-13,31": "e", "-13,32": "e", "-13,33": "e", "-13,34": "e", "-13,35": "e", "-13,36": "e", "-13,37": "e", "-13,38": "e", "-13,39": "e", "-13,40": "e", "-13,41": "e", "-13,42": "e", "-13,43": "e", "-13,44": "e", "-12,0": "j", "-12,1": "j", "-12,2": "j", "-12,3": "j", "-12,4": "j", "-12,5": "u", "-12,6": "u", "-12,7": "u", "-12,8": "u", "-12,9": "u", "-12,10": "r", "-12,11": "r", "-12,23": "r", "-12,24": "r", "-12,25": "r", "-12,26": "#", "-12,27": "#", "-12,28": "#", "-12,29": "#", "-12,30": "#", "-12,31": "#", "-12,32": "#", "-12,33": "#", "-12,34": "#", "-12,35": "+", "-12,36": "#", "-12,37": "#", "-12,38": "#", "-12,39": "#", "-12,40": "#", "-12,41": "#", "-12,42": "#", "-12,43": "#", "-12,44": "#", "-11,0": "j", "-11,1": "j", "-11,2": "j", "-11,3": "j", "-11,4": "j", "-11,5": "u", "-11,6": "u", "-11,7": "u", "-11,8": "u", "-11,9": "u", "-11,10": "r", "-11,11": "r", "-11,23": "r", "-11,24": "r", "-11,25": "r", "-11,26": "r", "-11,27": "r", "-11,28": "r", "-11,29": "r", "-11,30": "r", "-11,31": "r", "-11,32": "r", "-11,33": "r", "-11,34": "r", "-11,35": "r", "-11,36": "r", "-11,37": "r", "-11,38": "r", "-11,39": "r", "-11,40": "r", "-11,41": "r", "-11,42": "r", "-11,43": "r", "-11,44": "r", "-10,0": "j", "-10,1": "j", "-10,2": "j", "-10,3": "j", "-10,4": "j", "-10,5": "u", "-10,6": "u", "-10,7": "u", "-10,8": "u", "-10,9": "u", "-10,10": "r", "-10,11": "r", "-10,23": "r", "-10,24": "r", "-10,25": "r", "-10,26": "r", "-10,27": "r", "-10,28": "r", "-10,29": "r", "-10,30": "r", "-10,31": "r", "-10,32": "r", "-10,33": "r", "-10,34": "r", "-10,35": "r", "-10,36": "r", "-10,37": "r", "-10,38": "r", "-10,39": "r", "-10,40": "r", "-10,41": "r", "-10,42": "r", "-10,43": "r", "-10,44": "r", "-9,0": "j", "-9,1": "j", "-9,2": "j", "-9,3": "j", "-9,4": "j", "-9,5": "u", "-9,6": "u", "-9,7": "u", "-9,8": "u", "-9,9": "u", "-9,10": "r", "-9,11": "r", "-9,23": "r", "-9,24": "r", "-9,25": "r", "-9,26": "r", "-9,27": "r", "-9,28": "r", "-9,29": "r", "-9,30": "r", "-9,31": "r", "-9,32": "r", "-9,33": "r", "-9,34": "r", "-9,35": "r", "-9,36": "r", "-9,37": "r", "-9,38": "r", "-9,39": "r", "-9,40": "r", "-9,41": "r", "-9,42": "r", "-9,43": "r", "-9,44": "r", "-8,0": "j", "-8,1": "j", "-8,2": "j", "-8,3": "j", "-8,4": "j", "-8,5": "u", "-8,6": "u", "-8,7": "u", "-8,8": "u", "-8,9": "u", "-8,10": "r", "-8,11": "r", "-8,23": "r", "-8,24": "r", "-8,25": "r", "-8,26": "r", "-8,27": "r", "-8,28": "r", "-8,29": "r", "-8,30": "r", "-8,31": "r", "-8,32": "r", "-8,33": "r", "-8,34": "r", "-8,35": "r", "-8,36": "r", "-8,37": "r", "-8,38": "r", "-8,39": "r", "-8,40": "r", "-8,41": "r", "-8,42": "r", "-8,43": "r", "-8,44": "r", "-7,0": "j", "-7,1": "j", "-7,2": "j", "-7,3": "j", "-7,4": "j", "-7,5": "u", "-7,6": "u", "-7,7": "u", "-7,8": "u", "-7,9": "u", "-7,10": "r", "-7,11": "r", "-7,23": "r", "-7,24": "r", "-7,25": "r", "-7,26": "r", "-7,27": "r", "-7,28": "r", "-7,29": "r", "-7,30": "r", "-7,31": "r", "-7,32": "r", "-7,33": "r", "-7,34": "r", "-7,35": "r", "-7,36": "r", "-7,37": "r", "-7,38": "r", "-7,39": "r", "-7,40": "r", "-7,41": "r", "-7,42": "r", "-7,43": "r", "-7,44": "r", "-6,0": "j", "-6,1": "j", "-6,2": "j", "-6,3": "j", "-6,4": "j", "-6,5": "u", "-6,6": "u", "-6,7": "u", "-6,8": "u", "-6,9": "u", "-6,10": "r", "-6,11": "r", "-6,23": "r", "-6,24": "r", "-6,25": "r", "-6,26": "r", "-6,27": "r", "-6,28": "r", "-6,29": "r", "-6,30": "r", "-6,31": "r", "-6,32": "r", "-6,33": "r", "-6,34": "r", "-6,35": "r", "-6,36": "r", "-6,37": "r", "-6,38": "r", "-6,39": "r", "-6,40": "r", "-6,41": "r", "-6,42": "r", "-6,43": "r", "-6,44": "r", "-5,0": "j", "-5,1": "j", "-5,2": "j", "-5,3": "j", "-5,4": "j", "-5,5": "u", "-5,6": "u", "-5,7": "u", "-5,8": "u", "-5,9": "u", "-5,10": "r", "-5,11": "r", "-5,23": "r", "-5,24": "r", "-5,25": "r", "-5,26": "r", "-5,27": "r", "-5,28": "r", "-5,29": "r", "-5,30": "r", "-5,31": "r", "-5,32": "r", "-5,33": "r", "-5,34": "r", "-5,35": "r", "-5,36": "r", "-5,37": "r", "-5,38": "r", "-5,39": "r", "-5,40": "r", "-5,41": "r", "-5,42": "r", "-5,43": "r", "-5,44": "r", "-4,0": "j", "-4,1": "j", "-4,2": "j", "-4,3": "j", "-4,4": "j", "-4,5": "u", "-4,6": "u", "-4,7": "u", "-4,8": "u", "-4,9": "u", "-4,10": "r", "-4,11": "r", "-4,23": "r", "-4,24": "r", "-4,25": "r", "-4,26": "r", "-4,27": "r", "-4,28": "r", "-4,29": "r", "-4,30": "r", "-4,31": "r", "-4,32": "r", "-4,33": "r", "-4,34": "r", "-4,35": "r", "-4,36": "r", "-4,37": "r", "-4,38": "r", "-4,39": "r", "-4,40": "r", "-4,41": "r", "-4,42": "r", "-4,43": "r", "-4,44": "r", "-3,0": "j", "-3,1": "j", "-3,2": "j", "-3,3": "j", "-3,4": "j", "-3,5": "u", "-3,6": "u", "-3,7": "u", "-3,8": "u", "-3,9": "u", "-3,10": "r", "-3,11": "r", "-3,23": "r", "-3,24": "r", "-3,25": "r", "-3,26": "r", "-3,27": "r", "-3,28": "r", "-3,29": "r", "-3,30": "r", "-3,31": "r", "-3,32": "r", "-3,33": "r", "-3,34": "r", "-3,35": "r", "-3,36": "r", "-3,37": "r", "-3,38": "r", "-3,39": "r", "-3,40": "r", "-3,41": "r", "-3,42": "r", "-3,43": "r", "-3,44": "r", "-2,0": "j", "-2,1": "j", "-2,2": "j", "-2,3": "j", "-2,4": "j", "-2,5": "u", "-2,6": "u", "-2,7": "u", "-2,8": "u", "-2,9": "u", "-2,10": "r", "-2,11": "r", "-2,12": "r", "-2,13": "r", "-2,14": "r", "-2,15": "r", "-2,16": "r", "-2,17": "r", "-2,18": "r", "-2,19": "r", "-2,20": "r", "-2,21": "r", "-2,22": "r", "-2,23": "r", "-2,24": "r", "-2,25": "r", "-2,26": "r", "-2,27": "r", "-2,28": "r", "-2,29": "r", "-2,30": "r", "-2,31": "r", "-2,32": "r", "-2,33": "r", "-2,34": "r", "-2,35": "r", "-2,36": "r", "-2,37": "r", "-2,38": "r", "-2,39": "r", "-2,40": "r", "-2,41": "r", "-2,42": "r", "-2,43": "r", "-2,44": "r", "-1,0": "j", "-1,1": "j", "-1,2": "j", "-1,3": "j", "-1,4": "j", "-1,5": "u", "-1,6": "u", "-1,7": "u", "-1,8": "u", "-1,9": "u", "-1,10": "r", "-1,11": "r", "-1,12": "r", "-1,13": "r", "-1,14": "r", "-1,15": "r", "-1,16": "r", "-1,17": "r", "-1,18": "r", "-1,19": "r", "-1,20": "r", "-1,21": "r", "-1,22": "r", "-1,23": "r", "-1,24": "r", "-1,25": "r", "-1,26": "r", "-1,27": "r", "-1,28": "r", "-1,29": "r", "-1,30": "r", "-1,31": "r", "-1,32": "r", "-1,33": "r", "-1,34": "r", "-1,35": "r", "-1,36": "r", "-1,37": "r", "-1,38": "r", "-1,39": "r", "-1,40": "r", "-1,41": "r", "-1,42": "r", "-1,43": "r", "-1,44": "r" }, doors: ["-17,12", "-12,16", "-7,12", "-3,15", "-6,17", "6,23", "12,19", "12,28", "0,20", "30,19", "30,29", "36,32", "12,38", "30,38", "0,38", "16,32", "26,32", "0,8", "12,3", "6,6", "21,6", "6,10", "15,16", "23,10", "23,16", "35,10", "33,6", "39,6", "0,3", "0,13", "37,13", "39,10", "39,16", "42,29", "48,41", "63,53", "64,53", "-12,35"], rooms: [[-9, 17, -3, 22, "Calabozo"], [37, 10, 42, 16, "Paso de servicio"], [30, 0, 36, 6, "Cardenal"], [36, 0, 42, 6, "Inquisidor"], [12, 10, 18, 16, "Rellano"], [30, 10, 37, 16, "Hospeder\xEDa"], [43, 27, 47, 43, "Pasaje oriental"], [0, 0, 12, 6, "Cocina"], [0, 10, 12, 16, "Despensa"], [18, 10, 30, 16, "Sala capitular"], [16, 20, 26, 28, "Patio"], [0, 16, 12, 23, "Botica"], [-12, 12, -3, 22, "Almac\xE9n"], [-22, 12, -12, 22, "Cuadras"], [0, 23, 12, 32, "Enfermer\xEDa"], [12, 0, 30, 6, "Refectorio"], [51, 53, 67, 61, "Sala Secreta"], [0, 32, 12, 44, "Capilla"], [30, 32, 42, 44, "Sacrist\xEDa"], [-24, -1, 0, 5, "Jard\xEDn"], [-24, 4, 0, 10, "Huerto"], [0, 6, 42, 10, "Galer\xEDa baja"], [48, 34, 67, 44, "Biblioteca"], [48, 43, 67, 53, "Galer\xEDa de la Biblioteca"], [30, 16, 42, 32, "Scriptorium"], [12, 32, 30, 44, "Iglesia"], [-24, 26, -12, 45, "Cementerio"], [12, 16, 30, 32, "Claustro"]] }, { tiles: { "0,0": "#", "1,0": "#", "2,0": "#", "3,0": "#", "4,0": "#", "5,0": "#", "6,0": "#", "7,0": "#", "8,0": "#", "9,0": "#", "10,0": "#", "11,0": "#", "12,0": "#", "13,0": "#", "14,0": "#", "15,0": "#", "16,0": "#", "17,0": "#", "18,0": "#", "19,0": "#", "20,0": "#", "21,0": "#", "22,0": "#", "23,0": "#", "24,0": "#", "25,0": "#", "26,0": "#", "27,0": "#", "28,0": "#", "29,0": "#", "30,0": "#", "31,0": "#", "32,0": "#", "33,0": "#", "34,0": "#", "35,0": "#", "36,0": "#", "37,0": "#", "38,0": "#", "39,0": "#", "40,0": "#", "41,0": "#", "42,0": "#", "0,1": "#", "1,1": "n", "2,1": "n", "3,1": "n", "4,1": "n", "5,1": "n", "6,1": "#", "7,1": "d", "8,1": "d", "9,1": "d", "10,1": "d", "11,1": "d", "12,1": "#", "13,1": "d", "14,1": "d", "15,1": "d", "16,1": "d", "17,1": "d", "18,1": "#", "19,1": "d", "20,1": "d", "21,1": "d", "22,1": "d", "23,1": "d", "24,1": "#", "25,1": "d", "26,1": "d", "27,1": "d", "28,1": "d", "29,1": "d", "30,1": "#", "31,1": "d", "32,1": "d", "33,1": "d", "34,1": "d", "35,1": "d", "36,1": "#", "37,1": "d", "38,1": "d", "39,1": "d", "40,1": "d", "41,1": "d", "42,1": "#", "0,2": "#", "1,2": "n", "2,2": "n", "3,2": "n", "4,2": "n", "5,2": "n", "6,2": "#", "7,2": "d", "8,2": "d", "9,2": "d", "10,2": "d", "11,2": "d", "12,2": "#", "13,2": "d", "14,2": "d", "15,2": "d", "16,2": "d", "17,2": "d", "18,2": "#", "19,2": "d", "20,2": "d", "21,2": "d", "22,2": "d", "23,2": "d", "24,2": "#", "25,2": "d", "26,2": "d", "27,2": "d", "28,2": "d", "29,2": "d", "30,2": "#", "31,2": "d", "32,2": "d", "33,2": "d", "34,2": "d", "35,2": "d", "36,2": "#", "37,2": "d", "38,2": "d", "39,2": "d", "40,2": "d", "41,2": "d", "42,2": "#", "0,3": "#", "1,3": "n", "2,3": "n", "3,3": "n", "4,3": "n", "5,3": "n", "6,3": "#", "7,3": "d", "8,3": "d", "9,3": "d", "10,3": "d", "11,3": "d", "12,3": "#", "13,3": "d", "14,3": "d", "15,3": "d", "16,3": "d", "17,3": "d", "18,3": "#", "19,3": "d", "20,3": "d", "21,3": "d", "22,3": "d", "23,3": "d", "24,3": "#", "25,3": "d", "26,3": "d", "27,3": "d", "28,3": "d", "29,3": "d", "30,3": "#", "31,3": "d", "32,3": "d", "33,3": "d", "34,3": "d", "35,3": "d", "36,3": "#", "37,3": "d", "38,3": "d", "39,3": "d", "40,3": "d", "41,3": "d", "42,3": "#", "0,4": "#", "1,4": "n", "2,4": "n", "3,4": "n", "4,4": "n", "5,4": "n", "6,4": "#", "7,4": "d", "8,4": "d", "9,4": "d", "10,4": "d", "11,4": "d", "12,4": "#", "13,4": "d", "14,4": "d", "15,4": "d", "16,4": "d", "17,4": "d", "18,4": "#", "19,4": "d", "20,4": "d", "21,4": "d", "22,4": "d", "23,4": "d", "24,4": "#", "25,4": "d", "26,4": "d", "27,4": "d", "28,4": "d", "29,4": "d", "30,4": "#", "31,4": "d", "32,4": "d", "33,4": "d", "34,4": "d", "35,4": "d", "36,4": "#", "37,4": "d", "38,4": "d", "39,4": "d", "40,4": "d", "41,4": "d", "42,4": "#", "0,5": "#", "1,5": "n", "2,5": "n", "3,5": "n", "4,5": "n", "5,5": "n", "6,5": "#", "7,5": "d", "8,5": "d", "9,5": "d", "10,5": "d", "11,5": "d", "12,5": "#", "13,5": "d", "14,5": "d", "15,5": "d", "16,5": "d", "17,5": "d", "18,5": "#", "19,5": "d", "20,5": "d", "21,5": "d", "22,5": "d", "23,5": "d", "24,5": "#", "25,5": "d", "26,5": "d", "27,5": "d", "28,5": "d", "29,5": "d", "30,5": "#", "31,5": "d", "32,5": "d", "33,5": "d", "34,5": "d", "35,5": "d", "36,5": "#", "37,5": "d", "38,5": "d", "39,5": "d", "40,5": "d", "41,5": "d", "42,5": "#", "0,6": "#", "1,6": "#", "2,6": "+", "3,6": "#", "4,6": "#", "5,6": "#", "6,6": "#", "7,6": "#", "8,6": "+", "9,6": "#", "10,6": "#", "11,6": "#", "12,6": "#", "13,6": "#", "14,6": "+", "15,6": "#", "16,6": "#", "17,6": "#", "18,6": "#", "19,6": "#", "20,6": "+", "21,6": "#", "22,6": "#", "23,6": "#", "24,6": "#", "25,6": "#", "26,6": "+", "27,6": "#", "28,6": "#", "29,6": "#", "30,6": "#", "31,6": "#", "32,6": "+", "33,6": "#", "34,6": "#", "35,6": "#", "36,6": "#", "37,6": "#", "38,6": "+", "39,6": "#", "40,6": "#", "41,6": "#", "42,6": "#", "0,7": "#", "1,7": "g", "2,7": "g", "3,7": "g", "4,7": "g", "5,7": "g", "6,7": "g", "7,7": "g", "8,7": "g", "9,7": "g", "10,7": "g", "11,7": "g", "12,7": "g", "13,7": "g", "14,7": "g", "15,7": "g", "16,7": "g", "17,7": "g", "18,7": "g", "19,7": "g", "20,7": "g", "21,7": "g", "22,7": "g", "23,7": "g", "24,7": "g", "25,7": "g", "26,7": "g", "27,7": "g", "28,7": "g", "29,7": "g", "30,7": "g", "31,7": "g", "32,7": "g", "33,7": "g", "34,7": "g", "35,7": "g", "36,7": "g", "37,7": "g", "38,7": "g", "39,7": "g", "40,7": "g", "41,7": "g", "42,7": "#", "0,8": "#", "1,8": "g", "2,8": "g", "3,8": "g", "4,8": "g", "5,8": "g", "6,8": "g", "7,8": "g", "8,8": "g", "9,8": "g", "10,8": "g", "11,8": "g", "12,8": "g", "13,8": "g", "14,8": "g", "15,8": "g", "16,8": "g", "17,8": "g", "18,8": "g", "19,8": "g", "20,8": "g", "21,8": "g", "22,8": "g", "23,8": "g", "24,8": "g", "25,8": "g", "26,8": "g", "27,8": "g", "28,8": "g", "29,8": "g", "30,8": "g", "31,8": "g", "32,8": "g", "33,8": "g", "34,8": "g", "35,8": "g", "36,8": "g", "37,8": "g", "38,8": "g", "39,8": "g", "40,8": "g", "41,8": "g", "42,8": "#", "0,9": "#", "1,9": "g", "2,9": "g", "3,9": "g", "4,9": "g", "5,9": "g", "6,9": "g", "7,9": "g", "8,9": "g", "9,9": "g", "10,9": "g", "11,9": "g", "12,9": "g", "13,9": "g", "14,9": "g", "15,9": "g", "16,9": "g", "17,9": "g", "18,9": "g", "19,9": "g", "20,9": "g", "21,9": "g", "22,9": "g", "23,9": "g", "24,9": "g", "25,9": "g", "26,9": "g", "27,9": "g", "28,9": "g", "29,9": "g", "30,9": "g", "31,9": "g", "32,9": "g", "33,9": "g", "34,9": "g", "35,9": "g", "36,9": "g", "37,9": "g", "38,9": "g", "39,9": "g", "40,9": "g", "41,9": "g", "42,9": "#", "0,10": "#", "1,10": "g", "2,10": "g", "3,10": "g", "4,10": "g", "5,10": "#", "6,10": "#", "7,10": "#", "8,10": "#", "9,10": "#", "10,10": "#", "11,10": "#", "12,10": "#", "13,10": "g", "14,10": "g", "15,10": "g", "16,10": "g", "17,10": "#", "18,10": "#", "19,10": "#", "20,10": "+", "21,10": "#", "22,10": "#", "23,10": "#", "24,10": "#", "25,10": "#", "26,10": "+", "27,10": "#", "28,10": "#", "29,10": "#", "30,10": "#", "31,10": "#", "32,10": "+", "33,10": "#", "34,10": "#", "35,10": "#", "36,10": "#", "37,10": "#", "38,10": "#", "39,10": "+", "40,10": "#", "41,10": "#", "42,10": "#", "0,11": "#", "1,11": "g", "2,11": "g", "3,11": "g", "4,11": "g", "5,11": "#", "6,11": "k", "7,11": "k", "8,11": "k", "9,11": "k", "10,11": "k", "11,11": "k", "12,11": "#", "13,11": "g", "14,11": "g", "15,11": "g", "16,11": "g", "17,11": "s", "18,11": "#", "19,11": "d", "20,11": "d", "21,11": "d", "22,11": "d", "23,11": "d", "24,11": "#", "25,11": "d", "26,11": "d", "27,11": "d", "28,11": "d", "29,11": "d", "30,11": "#", "31,11": "d", "32,11": "d", "33,11": "d", "34,11": "d", "35,11": "d", "36,11": "#", "37,11": "s", "38,11": "i", "39,11": "i", "40,11": "i", "41,11": "i", "42,11": "#", "0,12": "#", "1,12": "#", "2,12": "#", "3,12": "+", "4,12": "#", "5,12": "#", "6,12": "k", "7,12": "k", "8,12": "k", "9,12": "k", "10,12": "k", "11,12": "k", "12,12": "#", "13,12": "s", "14,12": "s", "15,12": "s", "16,12": "s", "17,12": "s", "18,12": "#", "19,12": "d", "20,12": "d", "21,12": "d", "22,12": "d", "23,12": "d", "24,12": "#", "25,12": "d", "26,12": "d", "27,12": "d", "28,12": "d", "29,12": "d", "30,12": "#", "31,12": "d", "32,12": "d", "33,12": "d", "34,12": "d", "35,12": "d", "36,12": "#", "37,12": "s", "38,12": "i", "39,12": "i", "40,12": "i", "41,12": "i", "42,12": "#", "0,13": "#", "1,13": "k", "2,13": "k", "3,13": "k", "4,13": "k", "5,13": "k", "6,13": "k", "7,13": "k", "8,13": "k", "9,13": "k", "10,13": "k", "11,13": "k", "12,13": "#", "13,13": "s", "14,13": "s", "15,13": "s", "16,13": "s", "17,13": "s", "18,13": "#", "19,13": "d", "20,13": "d", "21,13": "d", "22,13": "d", "23,13": "d", "24,13": "#", "25,13": "d", "26,13": "d", "27,13": "d", "28,13": "d", "29,13": "d", "30,13": "#", "31,13": "d", "32,13": "d", "33,13": "d", "34,13": "d", "35,13": "d", "36,13": "#", "37,13": "s", "38,13": "i", "39,13": "i", "40,13": "i", "41,13": "i", "42,13": "#", "0,14": "#", "1,14": "k", "2,14": "k", "3,14": "k", "4,14": "k", "5,14": "k", "6,14": "k", "7,14": "k", "8,14": "k", "9,14": "k", "10,14": "k", "11,14": "k", "12,14": "#", "13,14": "s", "14,14": "s", "15,14": "s", "16,14": "s", "17,14": "s", "18,14": "#", "19,14": "d", "20,14": "d", "21,14": "d", "22,14": "d", "23,14": "d", "24,14": "#", "25,14": "d", "26,14": "d", "27,14": "d", "28,14": "d", "29,14": "d", "30,14": "#", "31,14": "d", "32,14": "d", "33,14": "d", "34,14": "d", "35,14": "d", "36,14": "#", "37,14": "s", "38,14": "i", "39,14": "i", "40,14": "i", "41,14": "i", "42,14": "#", "0,15": "#", "1,15": "k", "2,15": "k", "3,15": "k", "4,15": "k", "5,15": "k", "6,15": "k", "7,15": "k", "8,15": "k", "9,15": "k", "10,15": "k", "11,15": "k", "12,15": "#", "13,15": "s", "14,15": "s", "15,15": "s", "16,15": "s", "17,15": "s", "18,15": "#", "19,15": "d", "20,15": "d", "21,15": "d", "22,15": "d", "23,15": "d", "24,15": "#", "25,15": "d", "26,15": "d", "27,15": "d", "28,15": "d", "29,15": "d", "30,15": "#", "31,15": "d", "32,15": "d", "33,15": "d", "34,15": "d", "35,15": "d", "36,15": "#", "37,15": "s", "38,15": "i", "39,15": "i", "40,15": "i", "41,15": "i", "42,15": "#", "0,16": "#", "1,16": "#", "2,16": "#", "3,16": "#", "4,16": "#", "5,16": "#", "6,16": "#", "7,16": "#", "8,16": "#", "9,16": "#", "10,16": "#", "11,16": "#", "12,16": "#", "13,16": "#", "14,16": "#", "15,16": "#", "16,16": "#", "17,16": "#", "18,16": "#", "19,16": "#", "20,16": "#", "21,16": "#", "22,16": "#", "23,16": "#", "24,16": "#", "25,16": "#", "26,16": "#", "27,16": "#", "28,16": "#", "29,16": "#", "30,16": "#", "31,16": "#", "32,16": "#", "33,16": "#", "34,16": "#", "35,16": "#", "36,16": "#", "37,16": "#", "38,16": "#", "39,16": "#", "40,16": "#", "41,16": "#", "42,16": "#" }, doors: ["2,6", "8,6", "14,6", "20,6", "26,6", "32,6", "38,6", "20,10", "26,10", "32,10", "39,10", "3,12"], rooms: [[0, 9, 5, 12, "Mirador"], [0, 0, 6, 6, "Celda \xB7 Novicio"], [6, 0, 12, 6, "Celda \xB7 Prior"], [12, 0, 18, 6, "Celda \xB7 Celador"], [18, 0, 24, 6, "Celda \xB7 Copista"], [24, 0, 30, 6, "Celda \xB7 Boticario"], [30, 0, 36, 6, "Celda \xB7 Iluminador"], [36, 0, 42, 6, "Celda \xB7 Monaguillo"], [18, 10, 24, 16, "Celda \xB7 Cocinero"], [24, 10, 30, 16, "Celda \xB7 Jardinero"], [30, 10, 36, 16, "Celda \xB7 Hortelano"], [36, 10, 42, 16, "Escalera de servicio"], [12, 10, 18, 16, "Rellano"], [0, 10, 12, 16, "Roper\xEDa"], [0, 6, 42, 10, "Galer\xEDa de celdas"]] }, { tiles: { "0,0": "#", "1,0": "#", "2,0": "#", "3,0": "#", "4,0": "#", "5,0": "#", "6,0": "#", "7,0": "#", "8,0": "#", "9,0": "#", "10,0": "#", "11,0": "#", "12,0": "#", "13,0": "#", "14,0": "#", "15,0": "#", "16,0": "#", "17,0": "#", "18,0": "#", "0,1": "#", "1,1": "d", "2,1": "d", "3,1": "d", "4,1": "d", "5,1": "d", "6,1": "#", "7,1": "d", "8,1": "d", "9,1": "d", "10,1": "d", "11,1": "d", "12,1": "#", "13,1": "d", "14,1": "d", "15,1": "d", "16,1": "d", "17,1": "d", "18,1": "#", "0,2": "#", "1,2": "d", "2,2": "d", "3,2": "d", "4,2": "d", "5,2": "d", "6,2": "#", "7,2": "d", "8,2": "d", "9,2": "d", "10,2": "d", "11,2": "d", "12,2": "#", "13,2": "d", "14,2": "d", "15,2": "d", "16,2": "d", "17,2": "d", "18,2": "#", "0,3": "#", "1,3": "d", "2,3": "d", "3,3": "d", "4,3": "d", "5,3": "d", "6,3": "#", "7,3": "d", "8,3": "d", "9,3": "d", "10,3": "d", "11,3": "d", "12,3": "#", "13,3": "d", "14,3": "d", "15,3": "d", "16,3": "d", "17,3": "d", "18,3": "#", "0,4": "#", "1,4": "d", "2,4": "d", "3,4": "d", "4,4": "d", "5,4": "d", "6,4": "#", "7,4": "d", "8,4": "d", "9,4": "d", "10,4": "d", "11,4": "d", "12,4": "#", "13,4": "d", "14,4": "d", "15,4": "d", "16,4": "d", "17,4": "d", "18,4": "#", "0,5": "#", "1,5": "d", "2,5": "d", "3,5": "d", "4,5": "d", "5,5": "d", "6,5": "#", "7,5": "d", "8,5": "d", "9,5": "d", "10,5": "d", "11,5": "d", "12,5": "#", "13,5": "d", "14,5": "d", "15,5": "d", "16,5": "d", "17,5": "d", "18,5": "#", "0,6": "#", "1,6": "#", "2,6": "+", "3,6": "#", "4,6": "#", "5,6": "#", "6,6": "#", "7,6": "#", "8,6": "+", "9,6": "#", "10,6": "#", "11,6": "#", "12,6": "#", "13,6": "#", "14,6": "+", "15,6": "#", "16,6": "#", "17,6": "#", "18,6": "#", "0,7": "#", "1,7": "g", "2,7": "g", "3,7": "g", "4,7": "g", "5,7": "g", "6,7": "g", "7,7": "g", "8,7": "g", "9,7": "g", "10,7": "g", "11,7": "g", "12,7": "g", "13,7": "g", "14,7": "g", "15,7": "g", "16,7": "g", "17,7": "g", "18,7": "#", "0,8": "#", "1,8": "g", "2,8": "g", "3,8": "g", "4,8": "g", "5,8": "g", "6,8": "g", "7,8": "g", "8,8": "g", "9,8": "g", "10,8": "g", "11,8": "g", "12,8": "g", "13,8": "g", "14,8": "g", "15,8": "g", "16,8": "g", "17,8": "g", "18,8": "#", "0,9": "#", "1,9": "g", "2,9": "g", "3,9": "g", "4,9": "g", "5,9": "g", "6,9": "g", "7,9": "g", "8,9": "g", "9,9": "g", "10,9": "g", "11,9": "g", "12,9": "g", "13,9": "g", "14,9": "g", "15,9": "g", "16,9": "g", "17,9": "g", "18,9": "#", "0,10": "#", "1,10": "g", "2,10": "g", "3,10": "g", "4,10": "g", "5,10": "#", "6,10": "#", "7,10": "#", "8,10": "#", "9,10": "+", "10,10": "#", "11,10": "#", "12,10": "#", "13,10": "g", "14,10": "g", "15,10": "g", "16,10": "g", "17,10": "#", "18,10": "#", "0,11": "#", "1,11": "g", "2,11": "g", "3,11": "g", "4,11": "g", "5,11": "#", "6,11": "#", "7,11": "t", "8,11": "t", "9,11": "t", "10,11": "t", "11,11": "t", "12,11": "#", "13,11": "g", "14,11": "g", "15,11": "g", "16,11": "g", "17,11": "s", "18,11": "#", "0,12": "#", "1,12": "#", "2,12": "#", "3,12": "+", "4,12": "#", "5,12": "#", "6,12": "#", "7,12": "t", "8,12": "t", "9,12": "t", "10,12": "t", "11,12": "t", "12,12": "#", "13,12": "s", "14,12": "s", "15,12": "s", "16,12": "s", "17,12": "s", "18,12": "#", "0,13": "#", "1,13": "i", "2,13": "i", "3,13": "i", "4,13": "i", "5,13": "i", "6,13": "#", "7,13": "t", "8,13": "t", "9,13": "t", "10,13": "t", "11,13": "t", "12,13": "#", "13,13": "s", "14,13": "s", "15,13": "s", "16,13": "s", "17,13": "s", "18,13": "#", "0,14": "#", "1,14": "i", "2,14": "i", "3,14": "i", "4,14": "i", "5,14": "i", "6,14": "#", "7,14": "t", "8,14": "t", "9,14": "t", "10,14": "t", "11,14": "t", "12,14": "#", "13,14": "s", "14,14": "s", "15,14": "s", "16,14": "s", "17,14": "s", "18,14": "#", "0,15": "#", "1,15": "i", "2,15": "i", "3,15": "i", "4,15": "i", "5,15": "i", "6,15": "#", "7,15": "t", "8,15": "t", "9,15": "t", "10,15": "t", "11,15": "t", "12,15": "#", "13,15": "s", "14,15": "s", "15,15": "s", "16,15": "s", "17,15": "s", "18,15": "#", "0,16": "#", "1,16": "#", "2,16": "#", "3,16": "#", "4,16": "#", "5,16": "#", "6,16": "#", "7,16": "#", "8,16": "#", "9,16": "#", "10,16": "#", "11,16": "#", "12,16": "#", "13,16": "#", "14,16": "#", "15,16": "#", "16,16": "#", "17,16": "#", "18,16": "#" }, doors: ["2,6", "8,6", "14,6", "9,10", "3,12"], rooms: [[0, 9, 5, 12, "Mirador"], [0, 0, 6, 6, "Celda \xB7 Organista"], [6, 0, 12, 6, "Celda \xB7 Mateo"], [12, 0, 18, 6, "Celda \xB7 Lucas"], [0, 10, 6, 16, "Coro"], [6, 10, 12, 16, "Despacho"], [12, 10, 18, 16, "Rellano"], [0, 6, 18, 10, "Galer\xEDa del coro"]] }], props: [[0, 49, 35, "bookshelf"], [0, 50, 35, "bookshelf"], [0, 50, 43, "bookshelf"], [0, 50, 49, "bookshelf"], [0, 52, 38, "bookshelf"], [0, 52, 43, "bookshelf"], [0, 52, 46, "bookshelf"], [0, 52, 49, "bookshelf"], [0, 53, 38, "bookshelf"], [0, 53, 46, "bookshelf"], [0, 53, 54, "bed"], [0, 53, 59, "bookshelf"], [0, 54, 35, "lectern"], [0, 54, 59, "bookshelf"], [0, 55, 56, "copy_table"], [0, 56, 49, "bookshelf"], [0, 57, 38, "bookshelf"], [0, 57, 46, "lectern"], [0, 57, 49, "bookshelf"], [0, 58, 35, "bookshelf"], [0, 58, 38, "bookshelf"], [0, 58, 43, "bookshelf"], [0, 60, 35, "bookshelf"], [0, 60, 43, "bookshelf"], [0, 61, 46, "bookshelf"], [0, 62, 38, "bookshelf"], [0, 62, 46, "bookshelf"], [0, 62, 56, "lectern"], [0, 63, 35, "bookshelf"], [0, 63, 43, "bookshelf"], [0, 63, 49, "bookshelf"], [0, 63, 59, "bookshelf"], [0, 64, 35, "bookshelf"], [0, 64, 38, "bookshelf"], [0, 64, 43, "bookshelf"], [0, 64, 49, "bookshelf"], [0, 65, 59, "bookshelf"], [0, 16, 20, "arc"], [0, 16, 28, "arc"], [0, 18, 20, "arc"], [0, 18, 28, "arc"], [0, 20, 20, "arc"], [0, 20, 28, "arc"], [0, 22, 20, "arc"], [0, 22, 28, "arc"], [0, 24, 20, "arc"], [0, 24, 28, "arc"], [0, 26, 20, "arc"], [0, 26, 28, "arc"], [0, 16, 22, "arc"], [0, 26, 22, "arc"], [0, 16, 24, "arc"], [0, 26, 24, "arc"], [0, 16, 26, "arc"], [0, 26, 26, "arc"], [0, 6, 3, "church_pillar"], [0, 18, 3, "church_pillar"], [0, 24, 3, "church_pillar"], [0, 24, 13, "church_pillar"], [0, 36, 13, "church_pillar"], [1, 6, 13, "church_pillar"], [1, 3, 1, "lecho"], [1, 4, 1, "huella"], [1, 1, 2, "mesa"], [1, 1, 3, "huella"], [1, 1, 5, "arca"], [1, 10, 1, "bed"], [1, 7, 3, "desk"], [1, 16, 1, "bed"], [1, 13, 3, "desk"], [1, 22, 1, "bed"], [1, 19, 3, "desk"], [1, 28, 1, "bed"], [1, 25, 3, "desk"], [1, 34, 1, "bed"], [1, 31, 3, "desk"], [1, 40, 1, "bed"], [1, 37, 3, "desk"], [1, 22, 14, "bed"], [1, 19, 13, "desk"], [1, 28, 14, "bed"], [1, 25, 13, "desk"], [1, 34, 14, "bed"], [1, 31, 13, "desk"], [2, 4, 1, "bed"], [2, 1, 3, "desk"], [2, 10, 1, "bed"], [2, 7, 3, "desk"], [2, 16, 1, "bed"], [2, 13, 3, "desk"], [0, 15, 2, "dining_table"], [0, 15, 4, "dining_table"], [0, 21, 2, "dining_table"], [0, 21, 4, "dining_table"], [0, 27, 2, "dining_table"], [0, 27, 4, "dining_table"], [0, 3, 3, "kitchen_table"], [0, 9, 4, "kitchen_table"], [0, 1, 1, "barrel_crate"], [0, 9, 1, "barrel_crate"], [0, -10, 13, "barrel_crate"], [0, -5, 13, "barrel_crate"], [0, 4, 13, "barrel_crate"], [0, 9, 14, "barrel_crate"], [0, -8, 14, "grain_sacks"], [0, -9, 15, "grain_sacks"], [0, 3, 12, "grain_sacks"], [0, 9, 11, "grain_sacks"], [0, -20, 14, "stable_horse"], [0, -20, 17, "stable_horse"], [0, -14, 18, "stable_horse"], [0, -21, 14, "stable_manger"], [0, -21, 17, "stable_manger"], [0, -13, 18, "stable_manger"], [0, 32, 4, "desk"], [0, 40, 4, "desk"], [0, 32, 14, "desk"], [0, 34, 1, "bed"], [0, 40, 1, "bed"], [0, 2, 25, "bed"], [0, 2, 28, "bed"], [0, 9, 25, "bed"], [0, 9, 29, "bed"], [0, 6, 27, "medical_table"], [0, 2, 17, "herb_rack"], [0, 4, 17, "herb_rack"], [0, 9, 17, "herb_rack"], [0, 4, 20, "apothecary_table"], [0, 9, 20, "apothecary_table"], [0, 33, 19, "copy_table"], [0, 37, 19, "copy_table"], [0, 40, 21, "copy_table"], [0, 33, 25, "copy_table"], [0, 37, 25, "copy_table"], [0, 40, 27, "copy_table"], [0, 31, 17, "bookshelf"], [0, 32, 17, "bookshelf"], [0, 33, 17, "bookshelf"], [0, 41, 19, "bookshelf"], [0, 41, 20, "bookshelf"], [0, 41, 23, "bookshelf"], [0, 40, 31, "bookshelf"], [0, 8, 34, "bookshelf"], [0, 35, 21, "lectern"], [0, 39, 30, "lectern"], [0, 25, 37, "lectern"], [0, 20, 12, "lectern"], [0, 57, 57, "lectern"], [0, 27, 38, "altar"], [0, 5, 37, "altar"], [0, 16, 35, "church_pillar"], [0, 16, 41, "church_pillar"], [0, 26, 35, "church_pillar"], [0, 26, 41, "church_pillar"], [0, 21, 24, "fountain"], [0, 18, 22, "cloister_tree_0"], [0, 24, 26, "cloister_tree_0"], [0, -17, 2, "cloister_tree_0"], [0, -6, 3, "cloister_tree_0"], [0, 18, 26, "garden_bush"], [0, 24, 22, "garden_bush"], [0, -15, 3, "garden_bush"], [0, 18, 36, "pew"], [0, 18, 40, "pew"], [0, 20, 36, "pew"], [0, 20, 40, "pew"], [0, 22, 36, "pew"], [0, 22, 40, "pew"], [0, 24, 36, "pew"], [0, 24, 40, "pew"], [0, -20, 6, "crop_bed"], [0, -20, 8, "crop_bed"], [0, -17, 6, "crop_bed"], [0, -17, 8, "crop_bed"], [0, -14, 6, "crop_bed"], [0, -14, 8, "crop_bed"], [0, -11, 6, "crop_bed"], [0, -11, 8, "crop_bed"], [0, -8, 6, "crop_bed"], [0, -8, 8, "crop_bed"], [0, -5, 6, "crop_bed"], [0, -5, 8, "crop_bed"], [0, -21, 29, "tumba"], [0, -21, 31, "tumba"], [0, -21, 33, "tumba"], [0, -21, 35, "tumba"], [0, -21, 37, "tumba"], [0, -21, 39, "tumba"], [0, -21, 41, "tumba"], [0, -19, 29, "tumba"], [0, -19, 31, "tumba"], [0, -19, 33, "tumba"], [0, -19, 35, "tumba"], [0, -19, 37, "tumba"], [0, -19, 39, "tumba"], [0, -19, 41, "tumba"], [0, -17, 29, "tumba"], [0, -17, 31, "tumba"], [0, -17, 33, "tumba"], [0, -17, 35, "tumba"], [0, -17, 37, "tumba"], [0, -17, 39, "tumba"], [0, -17, 41, "tumba"], [0, -15, 29, "tumba"], [0, -15, 31, "tumba"], [0, -15, 33, "tumba"], [0, -15, 35, "tumba"], [0, -15, 37, "tumba"], [0, -15, 39, "tumba"], [0, -15, 41, "tumba"], [1, 2, 15, "barrel_crate"], [1, 5, 15, "barrel_crate"], [1, 9, 15, "barrel_crate"], [2, 1, 14, "pew"], [2, 5, 14, "pew"], [2, 3, 15, "lectern"], [2, 8, 14, "copy_table"], [2, 11, 14, "bookshelf"], [2, 11, 15, "bookshelf"], [0, 20, 14, "pew"], [0, 26, 14, "pew"], [0, 26, 12, "pew"]], pts: { "Celda del novicio": [1, 3, 3], "Rellano principal": [1, 15, 11], Claustro: [0, 18, 18], Iglesia: [0, 17, 37], Scriptorium: [0, 34, 23], Biblioteca: [0, 50, 41], "Plano de M2": [0, 54, 45], "Tratado de M2": [0, 52, 55], Hospeder\u00EDa: [0, 34, 13], Cardenal: [0, 33, 3], Inquisidor: [0, 39, 3], "Paso secundario": [1, 39, 11], "Sala del coro": [2, 3, 14], "Despacho del Prior": [2, 9, 14], Refectorio: [0, 21, 3], Cocina: [0, 5, 3], Enfermer\u00EDa: [0, 5, 28], Botica: [0, 5, 19], "Sala capitular": [0, 23, 13], Cuadras: [0, -17, 16], Calabozo: [0, -6, 20], Cementerio: [0, -16, 35], Huerto: [0, -9, 7], Jard\u00EDn: [0, -11, 2], "Celda \xB7 Prior": [1, 9, 3], "Celda \xB7 Celador": [1, 15, 3], "Celda \xB7 Copista": [1, 21, 3], "Celda \xB7 Boticario": [1, 27, 3], "Celda \xB7 Iluminador": [1, 33, 3], "Celda \xB7 Monaguillo": [1, 39, 3], "Celda \xB7 Organista": [2, 3, 3], "Celda \xB7 Mateo": [2, 9, 3], "Celda \xB7 Lucas": [2, 15, 3], "Celda \xB7 Cocinero": [1, 21, 13], "Celda \xB7 Jardinero": [1, 27, 13], "Celda \xB7 Hortelano": [1, 33, 13], "Galer\xEDa residencial": [1, 14, 8], "Galer\xEDa oriental": [1, 35, 8], "Umbral secreto": [0, 63, 52], Sacrist\u00EDa: [0, 37, 37], Capilla: [0, 4, 36], Roper\u00EDa: [1, 8, 14], Despensa: [0, 6, 13], Almac\u00E9n: [0, -6, 15], "Ronda baja": [0, 16, 18], "Galer\xEDa alta": [2, 14, 8] }, links: [[[0, 14, 13], [1, 14, 13]], [[1, 16, 13], [2, 16, 13]], [[0, 39, 13], [1, 39, 13]]], beds: [[1, 0, 0], [1, 6, 0], [1, 12, 0], [1, 18, 0], [1, 24, 0], [1, 30, 0], [1, 36, 0], [1, 18, 10], [1, 24, 10], [1, 30, 10], [2, 0, 0], [2, 6, 0], [2, 12, 0]] };

  // ../Hito A.5.3.3.c - C3 revisada/data/rondas.json
  var rondas_default = [
    ["Celador", "warden", 1, 2.1, [[2, 8], [39, 8], [39, 12], [39, 8]]],
    ["Prior", "prior", 2, 1.65, [[9, 13], [9, 8], [15, 8], [4, 8], [9, 8]]],
    ["Custodio", "warden", 0, 2, [[14, 18], [28, 18], [28, 30], [14, 30]]],
    ["Bibliotecario", "librarian", 0, 1.75, [[63, 50], [63, 56], [63, 50], [54, 50], [54, 45], [54, 50]]],
    ["Copista", "scribe", 0, 1.9, [[39, 14], [39, 24], [35, 24], [39, 24]]]
  ];

  // ../Hito A.5.3.3.c - C3 revisada/red.mjs
  function red(M) {
    const props2 = new Map(M.props.map(([i, x, y, k]) => [[i, x, y].join(), k])), stairs2 = /* @__PURE__ */ new Map();
    for (let [j, [a, b]] of M.links.entries()) for (let [p, q] of [[a, b], [b, a]]) stairs2.set(p.join(), { q, j });
    const tile2 = (i, x, y) => M.levels[i]?.tiles[[x, y]], walk2 = (i, x, y) => !!tile2(i, x, y) && tile2(i, x, y) != "#" && !props2.has([i, x, y].join());
    function search2(a, b, mode = 0, allow = true) {
      let queue = [a], prev = /* @__PURE__ */ new Map([[a.join(), null]]);
      for (let p of queue) {
        let [i, x, y] = p, steps = [[i, x + 1, y], [i, x - 1, y], [i, x, y + 1], [i, x, y - 1]], s = stairs2.get(p.join());
        if (b && p.join() == b.join()) {
          let out = [];
          while (p) {
            out.unshift(p);
            p = prev.get(p.join());
          }
          return out;
        }
        if (s && (!mode || mode === 1 && s.j !== 2 || mode === 2 && s.j !== 0)) steps.push(s.q);
        for (let t of steps) if (!prev.has(t.join()) && walk2(...t) && (allow || !secret2(...t))) {
          prev.set(t.join(), p);
          queue.push(t);
        }
      }
      return b ? null : prev;
    }
    function secret2(i, x, y) {
      return !i && y === 53 && (x === 63 || x === 64);
    }
    return { props: props2, stairs: stairs2, tile: tile2, walk: walk2, search: search2, secret: secret2 };
  }

  // ../Hito A.5.3.3.c - C3 revisada/estudio.js
  var $ = (id) => document.getElementById(id);
  var iso = (x, y) => [(x - y) * 32, (x + y) * 16];
  var L = window.lab = { w: 5, h: 5, alt: true, night: false, lit: false, tall: false };
  function chest(ctx2) {
    const { box, put } = joinery(ctx2, 32, 40);
    box(-10, -8, 20, 16, 0, 1, Array(8).fill("#24192577"));
    box(-9, -7, 18, 14, 1, 12);
    box(-10, -8, 20, 16, 12, 15);
    for (let i of [-7, 6]) for (let n = -7; n <= 8; n++) {
      put(32 + i - n, 25 + Math.floor((i + n) / 2), "#382733");
      put(33 + i - n, 25 + Math.floor((i + n) / 2), "#574344");
    }
    for (let x = 23; x < 26; x++) for (let y = 30; y < 35; y++) put(x, y, x === 24 && y === 32 ? "#deb576" : "#27222b");
    for (let n = 0; n < 3; n++) {
      const x = 17 + n * 5, y = 28 + Math.floor(n * 2.5);
      for (let j = 0; j < 9; j++) put(x, y + j, "#321d25");
    }
    for (let n = -7; n <= 7; n++) for (let j = -2; j <= 2; j++) if (Math.abs(n) + Math.abs(j) * 2 < 8) put(31 + n, 25 + j, "#311b22ac");
    for (let i = 0; i < 15; i++) {
      put(14 + i, 25 + (i >> 1), "#aa633a");
      put(14 + i, 28 + (i >> 1), "#251620");
    }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) put(21 + i, 28 + j + (i >> 1), i === 0 || i === 5 || j === 7 ? "#21151e" : i === 2 && j === 3 ? "#bf996d" : "#47363a");
    ctx2.save();
    ctx2.translate(0, 8);
    jug(ctx2);
    ctx2.restore();
  }
  var { props, stairs, tile, walk, search, secret } = red(mapa_default);
  var round = Math.round;
  var abs = Math.abs;
  var dist = Math.hypot;
  var here = () => [L.i, round(L.x), round(L.y)];
  var D = /* @__PURE__ */ new Map();
  var held = /* @__PURE__ */ new Set();
  var names = ["Baja", "Primera", "Segunda"];
  var hours = ["Laudes", "Tercia", "Sexta", "V\xEDsperas", "Completas", "Maitines"];
  Object.assign(L, { i: 1, x: 3, y: 3, face: 2, frame: 0, z: 1, t: 0, hour: 2, susp: 0, tests: [], M: mapa_default, search, door: D });
  var bots = L.bots = rondas_default.map(([name, role, i, speed, points]) => {
    const loop = points.flatMap(([x, y], k) => search([i, x, y], [i, ...points[(k + 1) % points.length]]).slice(1));
    return { name, role, i, x: points[0][0], y: points[0][1], speed, loop, k: 0, face: 1, dx: 1, dy: 0 };
  });
  var loc = (i, x, y) => mapa_default.levels[i].rooms.find(([a, b, r, s]) => x > a && x < r && y > b && y < s);
  function say(t) {
    $("msg").textContent = t;
    L.until = L.t + 3.4;
  }
  function stop() {
    L.route = null;
    L.wait = 0;
    L.frame = 0;
  }
  function place([i, x, y]) {
    Object.assign(L, { i, x, y, susp: 0 });
  }
  function jump(n) {
    stop();
    place(mapa_default.pts[n]);
    $("trip").textContent = "Inicio preparado \xB7 " + n;
    L.until = 0;
  }
  function go(b, mode = +$("mode").selectedIndex) {
    stop();
    let path = search(here(), b, mode, $("pass").checked || !L.i && L.x > 51 && L.y > 53);
    if (!path) return say("Paso cerrado o destino ocupado. Revisa el permiso de M2.");
    L.route = path;
    L.start = L.t;
    L.begin = performance.now();
    L.len = 0;
    L.steps = 0;
    L.cross = 0;
    L.near = false;
    L.max = 0;
    L.auto = b;
  }
  Object.assign(L, { jump, go, stop });
  function face(p, dx, dy) {
    if (dx || dy) {
      p.face = (8 + round(Math.atan2(dx + dy, dx - dy) * 4 / Math.PI)) % 8;
      p.dx = dx / dist(dx, dy);
      p.dy = dy / dist(dx, dy);
    }
  }
  var shut = (i, x, y) => tile(i, x, y) === "+" && !(D.get([i, x, y].join()) > L.t);
  function open(i, x, y, bot = false) {
    if (secret(i, x, y)) {
      if (!bot && !$("pass").checked && !(L.i === 0 && L.y > 53 && L.x > 51) && shut(i, x, y)) return false;
      for (let u of [63, 64]) D.set([0, u, 53].join(), L.t + 4);
    } else D.set([i, x, y].join(), L.t + 3);
    return true;
  }
  function nearDoor() {
    let p = mapa_default.levels[L.i].doors.map((k) => k.split(",").map(Number)).find(([x, y]) => dist(x - L.x, y - L.y) < 1.55);
    return p && [L.i, ...p];
  }
  function use() {
    stop();
    let s = stairs.get(here().join()), d = nearDoor();
    if (s) {
      place(s.q);
      say("Llegada \xB7 " + names[L.i]);
      return;
    }
    if (d) {
      if (!shut(...d) && here().join() != d.join() && !secret(...d)) {
        D.delete(d.join());
        return say("Puerta cerrada");
      }
      return say(open(...d) ? "Paso abierto" : "Cerrojo \xB7 espera al bibliotecario o simula el permiso en F1");
    }
    if (L.i === 2 && dist(L.x - 3, L.y - 14) < 1.15) {
      let b = bots[1];
      return say("Escucha \xB7 " + (L.pause ? "Rondas detenidas" : b.y > 10 ? "Pasos en el despacho" : b.x < 8 ? "Pasos junto al coro" : b.x > 11 ? "Pasos hacia la escalera" : "Pasos en el umbral del Prior"));
    }
    say(item() || "Ac\xE9rcate a la puerta o pisa los pelda\xF1os.");
  }
  function item() {
    for (let [i, x, y, t] of [[0, 54, 45, "Plano \xB7 punto de inspecci\xF3n de M2"], [0, 52, 55, "Tratado \xB7 punto de inspecci\xF3n de M2"], [2, 3, 14, "Facistol \xB7 desde el retranqueo puedes observar la ronda del Prior."], [2, 9, 14, "Mesa del Prior \xB7 acceso restringido"], [1, 2, 2, "Mesa del novicio \xB7 carta de prueba"], [1, 4, 2, "Lecho del novicio"]]) if (L.i === i && dist(x - L.x, y - L.y) < 1.15) return t;
  }
  function clear(x, y) {
    let r = define_PARAM_default.collisionRadius;
    for (let u of [round(x - r), round(x + r)]) for (let v of [round(y - r), round(y + r)]) {
      if (!walk(L.i, u, v)) return false;
      if (shut(L.i, u, v) && !open(L.i, u, v)) return false;
    }
    return true;
  }
  function march(dt) {
    let dx = +held.has("d") - held.has("a"), dy = +held.has("s") - held.has("w"), speed = define_PARAM_default.speed, travel = dt * speed;
    L.frame = 0;
    if (dx || dy) {
      stop();
      face(L, dx, dy);
      let n = dist(dx, dy);
      dx *= travel / n;
      dy *= travel / n;
      if (clear(L.x + dx, L.y)) L.x += dx;
      if (clear(L.x, L.y + dy)) L.y += dy;
      L.frame = Math.floor(L.t / 0.135) % 4;
    } else if (L.route) {
      if (L.wait > 0) {
        L.wait -= dt;
        return;
      }
      while (travel > 0 && L.route.length) {
        let [i, x, y] = L.route[0];
        if (i !== L.i) {
          place([i, x, y]);
          L.steps++;
          L.route.shift();
          L.wait = 0.45;
          return;
        }
        dx = x - L.x;
        dy = y - L.y;
        let n = dist(dx, dy), step = Math.min(travel, n);
        if (n > 0) {
          face(L, dx, dy);
          let u = L.x + step * dx / n, v = L.y + step * dy / n;
          if (!clear(u, v)) {
            stop();
            say("Paso bloqueado");
            return;
          }
          L.x = u;
          L.y = v;
          L.len += step;
          travel -= step;
          L.frame = Math.floor(L.t / 0.135) % 4;
        }
        if (step === n) {
          L.x = x;
          L.y = y;
          L.route.shift();
        }
      }
      $("trip").textContent = L.len.toFixed(1) + " losas \xB7 " + (L.t - L.start).toFixed(1) + " s \xB7 " + L.steps + " tramos";
      if (!L.route.length) {
        L.tests.push({ end: here(), losas: round(L.len), stairs: L.steps, s: +(L.t - L.start).toFixed(2), real: +((performance.now() - L.begin) / 1e3).toFixed(2), cross: L.cross, max: round(L.max) });
        stop();
        say("Llegada \xB7 " + $("trip").textContent);
      }
    }
  }
  function sees(b, x, y) {
    let u = x - b.x, v = y - b.y, n = dist(u, v);
    if (n > (L.night ? 2 : 4.8) + (L.lit ? 1.3 : 0) || n > 0.95 && u * b.dx + v * b.dy < Math.cos(Math.PI / 5) * n) return false;
    for (let j = 1; j <= n * 5; j++) {
      let a = round(b.x + u * j / (5 * n)), c = round(b.y + v * j / (5 * n));
      if (tile(b.i, a, c) === "#" || shut(b.i, a, c) || ["bookshelf", "church_pillar", "arc"].includes(props.get([b.i, a, c].join()))) return false;
    }
    return true;
  }
  L.sees = sees;
  function iRestricted() {
    return L.i === 2 && L.x > 6 && L.x < 12 && L.y > 10 || !L.i && L.x > 51 && L.y > 53;
  }
  function patrol(dt) {
    let seen = "", close = false;
    for (let b of bots) {
      if (!L.pause) {
        let [i, x, y] = b.loop[b.k], dx = x - b.x, dy = y - b.y, n = dist(dx, dy), s = b.speed * dt;
        face(b, dx, dy);
        if (n < 0.95 && tile(i, x, y) === "+") open(i, x, y, true);
        if (n <= s) {
          b.x = x;
          b.y = y;
          b.k = (b.k + 1) % b.loop.length;
        } else {
          b.x += b.dx * s;
          b.y += b.dy * s;
        }
      }
      if (b.i !== L.i) continue;
      if (dist(b.x - L.x, b.y - L.y) < 1) close = true;
      if (sees(b, L.x, L.y)) seen = b.name;
    }
    if (close && !L.near) L.cross++;
    L.near = close;
    L.seen = seen;
    L.susp = Math.min(100, Math.max(0, L.susp + dt * (seen ? 100 / 1.5 : -45)));
    L.max = Math.max(L.max, L.susp);
    $("alert").textContent = L.susp > 0 ? (L.susp === 100 ? "Detectado \xB7 " : seen ? "A la vista \xB7 " : "Exposici\xF3n \xB7 ") + seen + " " + round(L.susp) + " %" : iRestricted() ? "Zona restringida" : "";
  }
  var canvas = $("view");
  var ctx = canvas.getContext("2d");
  var cache = /* @__PURE__ */ new Map();
  var missing = /* @__PURE__ */ new Set();
  var tx;
  var cx;
  var cy;
  var z;
  function custom(k, w, h, paint) {
    if (!cache.has(k)) {
      let c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      paint(c.getContext("2d"));
      cache.set(k, c);
    }
    return cache.get(k);
  }
  function img(k, X, Y, origin, alpha = 1, frame) {
    ctx.globalAlpha = alpha;
    if (typeof k === "string") {
      if (!tx.exists(k)) {
        if (!missing.has(k)) console.warn("Textura", k);
        missing.add(k);
        k = "desk";
      }
      let f = tx.getFrame(k, frame);
      ctx.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, round(X - f.cutWidth / 2), round(Y - (origin ?? f.cutHeight - 16)), f.cutWidth, f.cutHeight);
    } else ctx.drawImage(k, round(X - k.width / 2), round(Y - origin));
    ctx.globalAlpha = 1;
  }
  function diamond(X, Y, c, r = 1) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(X - 32 * r, Y);
    ctx.lineTo(X, Y - 16 * r);
    ctx.lineTo(X + 32 * r, Y);
    ctx.lineTo(X, Y + 16 * r);
    ctx.fill();
  }
  function render() {
    z = Math.max(1, Math.ceil(innerWidth / 700));
    for (let i2 = 0; i2 <= L.z; i2++) {
      z = Math.max(z, round(innerHeight / [360, 248, 180][i2]));
      if (i2 < L.z) z++;
    }
    let w = Math.ceil(innerWidth / z), h = Math.ceil(innerHeight / z);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = w * z + "px";
      canvas.style.height = h * z + "px";
      ctx.imageSmoothingEnabled = false;
    }
    let [i, a, b] = here(), [px, py] = iso(L.x, L.y), room = loc(i, L.x, L.y);
    cx = round(w / 2) - round(px);
    cy = round(h / 2) - round(py) + 12;
    ctx.setTransform(1, 0, 0, 1, cx, cy);
    ctx.fillStyle = "#241f25";
    ctx.fillRect(-cx, -cy, w, h);
    const front = (x, y) => x + y > L.x + L.y && x + y < L.x + L.y + 8 && abs(x - y - L.x + L.y) < 1.9;
    const objects = [], add = (d2, fn) => objects.push([d2, fn]);
    let visible = bots.filter((p) => p.i === i), path = L.routes ? new Set(visible.flatMap((p) => p.loop.map((t) => t.join()))) : null;
    let range = Math.ceil(w / 128 + h / 64) + 6;
    for (let x = a - range; x <= a + range; x++) for (let y = b - range; y <= b + range; y++) {
      let X = (x - y) * 32, Y = (x + y) * 16, t = tile(i, x, y);
      if (!t || X + cx < -64 || X + cx > w + 64 || Y + cy < -55 || Y + cy > h + 130) continue;
      let id = [i, x, y].join(), p = props.get(id), s = stairs.get(id), v = Math.abs(x * 71 + y * 37 + x * y * 3) % 4;
      let ground = i === 2 && y >= 13 && y <= 15 && x >= 2 && x <= 4 ? "library_carpet" : { d: "cell", k: "warehouse", t: "library", o: "garden", j: "garden", u: "soil", e: "garden", r: "path", h: "dining", i: i ? "scriptorium" : y >= 32 ? "church" : x < 12 ? "botica" : "scriptorium" }[t] || "cloister";
      let cell = i === 1 && x >= 0 && x <= 6 && y >= 0 && y <= 6;
      img(cell ? custom("p" + x + "," + y, 64, 36, (c) => pavement(c, x, y, true)) : "floor_" + ground + "_" + v, X, Y, 16);
      if (i && ["d", "n"].includes(t) && room !== loc(i, x, y)) diamond(X, Y, "#19122377");
      if (t === "#" || t === "+") {
        let edge = (u, v2) => ["#", "+"].includes(tile(i, u, v2)), m = +edge(x, y - 1) + 2 * edge(x + 1, y) + 4 * edge(x, y + 1) + 8 * edge(x - 1, y), axis = (m & 10) === 10 ? "x" : "y", door = t === "+";
        let lower = front(x, y) || room && x >= room[0] && y >= room[1] && x <= room[2] && y <= room[3] && (x === room[2] || y === room[3]) || i && b >= 7 && b <= 9 && y === 10;
        let high = lower ? 16 : 84;
        let art = cell || lower ? custom(["wall", x % 6, y % 7, m, door, high].join(), 64, 116, (c) => wall(c, x % 6, y % 7, m, door, high)) : door ? "door_" + (i ? "plaster_" : "") + axis + "_single" : "wall_" + (i ? "plaster" : "stone") + "_v0_m" + m;
        add(x + y + 0.04, () => {
          img(art, X, Y, 100, front(x, y) ? 0.48 : 1);
          if (door) {
            let closed = shut(i, x, y);
            if (closed) img("closed_door_" + axis + "_single", X, Y, 100, lower ? 0.28 : 1);
            diamond(X, Y - 1, closed ? "#f7b961cc" : "#87dec8bb", 0.23);
          }
        });
      }
      if (s) add(x + y - 0.1, () => {
        let up = s.q[0] > i;
        img(up ? "stairs_up" : "stairs_down", X, Y, up ? 96 : 48, front(x, y) ? 0.42 : 1);
        diamond(X, Y, "#58dfd3cc", 0.39);
        ctx.fillStyle = "#162b32";
        ctx.font = "bold 11px Arial";
        ctx.fillText(up ? "\u2191" : "\u2193", X - 3, Y + 3);
      });
      if (!i && ((y === 20 || y === 28) && x > 16 && x < 26 && x % 2 || (x === 16 || x === 26) && y > 20 && y < 28 && y % 2)) add(x + y, () => img(y === 20 || y === 28 ? "arch_entry_x" : "arch_entry_y", X, Y, 88, front(x, y) ? 0.2 : 0.94));
      if (p && p !== "huella") {
        let alpha = front(x, y) ? 0.34 : i && ["n", "d"].includes(t) && loc(i, x, y) !== room ? 0.57 : 1;
        add(x + y + 0.06, () => {
          if (p === "mesa" || p === "lecho") {
            let bed2 = p === "lecho";
            img("muebles", X + (bed2 ? 16 : -16), Y + 8, bed2 ? 58 : 56, alpha, bed2 ? 0 : 1);
          } else if (p === "arca") img(custom("chest", 64, 56, chest), X, Y, 40, alpha);
          else if (p === "tumba") {
            ctx.fillStyle = "#776e5c";
            ctx.fillRect(X - 2, Y - 21, 5, 21);
            ctx.fillRect(X - 7, Y - 16, 15, 4);
          } else if (p === "arc") img(y === 20 || y === 28 ? "arch_x" : "arch_y", X, Y, 88, alpha);
          else img(p, X, Y, void 0, alpha);
        });
      }
      if (L.solid && (!walk(i, x, y) || shut(i, x, y))) diamond(X, Y, "#e0574988");
      if (path?.has(id)) diamond(X, Y, "#ffb82dbb", 0.19);
      if (L.vision && visible.some((p2) => sees(p2, x, y))) diamond(X, Y, "#ff634e66");
      if (L.route?.some((q) => q.join() === id)) diamond(X, Y, "#76efe4", 0.14);
      if (!i && (x === 54 && y === 45 || x === 52 && y === 55)) add(x + y, () => {
        diamond(X, Y, "#f3c35c", 0.4);
        diamond(X, Y - 2, "#fff0c1", 0.26);
      });
    }
    if (i === 2) {
      add(2, () => img("romanesque_window", 96, 48, 68));
      add(10, () => img("romanesque_window", 288, 144, 68));
      add(14, () => img("romanesque_window", 480, 240, 68));
      add(14.2, () => img("stained_glass", -440, 221, 73));
      add(13.2, () => img("wall_cross", -341, 211, 61));
      add(16.2, () => img("wall_cross", -176, 256, 61));
      add(18.14, () => img("work_choir", -384, 288, 32, 0.88));
      add(20.3, () => img("gallery_window", -72, 324, 74));
    }
    if (i === 1 && a < 14 && b < 14) {
      img(custom("shadow", 480, 320, shadow), 0, 0, 96);
      if (!L.night) img(custom("sun", 480, 320, daylight), 0, 0, 96);
      add(2.28, () => {
        img(custom("window" + L.night, 40, 62, (c) => windowStone(c, L.night)), -55, 12, 51);
        if (!L.night) img(custom("cone", 104, 113, lightCone), -55, 12, 45);
      });
      add(1.3, () => img("wall_cross", -22, -16, 24));
      add(4.28, () => img(custom("books", 48, 80, books), 119, 68, 100));
    }
    for (let p of [...visible, L]) {
      let [X, Y] = iso(p.x, p.y);
      add(p.x + p.y + 0.12, () => {
        diamond(X, Y, "#21192666", 0.34);
        img((p === L ? "player_" : "monk_" + p.role + "_") + p.face + "_" + (p === L ? L.frame : L.pause ? 0 : Math.floor(L.t / 0.17) % 4), X, Y, 39);
        if (p === L && L.lit) img("lantern_0", X + 9, Y - 14, 10);
      });
    }
    objects.sort((a2, b2) => a2[0] - b2[0]).forEach(([, fn]) => fn());
    let g = ctx.createRadialGradient(px, py - 16, 8, px, py - 16, L.lit ? 122 : 300);
    g.addColorStop(0, L.lit ? "#ffa23d44" : "#21173900");
    g.addColorStop(1, ["#ad745749", "#00000008", "#00000000", "#c15c323d", "#231e4ca6", "#111437ba"][L.hour]);
    ctx.fillStyle = g;
    ctx.fillRect(-cx, -cy, w, h);
    for (let [pos, { q, j }] of stairs) {
      let [f, x, y] = pos.split(",").map(Number);
      if (f !== i || dist(x - L.x, y - L.y) > 5.8 || dist(x - L.x, y - L.y) < 0.8) continue;
      let [X, Y] = iso(x, y);
      ctx.fillStyle = "#153338ed";
      ctx.fillRect(X - 15, Y + 6, 30, 12);
      ctx.font = "bold 8px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffdf99";
      ctx.fillText("ABC"[j] + (q[0] > i ? " \u2191 " : " \u2193 ") + ["PB", "P1", "P2"][q[0]], X, Y + 15);
      ctx.textAlign = "start";
    }
    if (L.night && !L.lit) {
      ctx.fillStyle = "#12153c62";
      ctx.fillRect(-cx, -cy, w, h);
    }
    $("floor").textContent = "C3   /   " + names[i].toUpperCase() + "   \xB7   " + hours[L.hour].toUpperCase();
    $("room").textContent = room?.[4] || { g: "Galer\xEDa", r: "Camino", s: "Rellano", t: "Pasaje", e: "Cementerio", "+": "Umbral" }[tile(i, a, b)] || "Abad\xEDa";
    $("time").textContent = "Zoom " + (L.z + 1) + "   \xB7   " + a + ", " + b + "   \xB7   " + (L.pause ? "Rondas en pausa" : "Rondas activas");
    let stair = stairs.get(here().join()), d = nearDoor();
    $("help").textContent = stair ? "E \xB7 " + (stair.q[0] > i ? "Subir" : "Bajar") + " a planta " + names[stair.q[0]].toLowerCase() : d ? "E \xB7 " + (shut(...d) ? "Abrir" : "Cerrar") + " puerta" : item() ? "E \xB7 Examinar" : L.route ? "Esc \xB7 Detener recorrido" : "WASD \xB7 E interactuar \xB7 M plano \xB7 F1 recorridos";
    if (L.t > L.until) $("msg").textContent = "";
    if (!$("atlas").hidden) mini();
  }
  function mini() {
    let c = $("mini"), f = mapa_default.levels[L.i], q = c.getContext("2d"), n = L.i === 0 ? 15 : 30;
    c.width = n * [93, 45, 21][L.i];
    c.height = n * (L.i ? 19 : 64);
    q.scale(n, n);
    q.translate(L.i ? 1 : 24, 1);
    for (let [k, t] of Object.entries(f.tiles)) {
      let [x, y] = k.split(",").map(Number);
      q.fillStyle = t === "#" ? "#514448" : t === "+" ? "#bd7735" : props.has([L.i, x, y].join()) ? "#978477" : "#dac8a6";
      q.fillRect(x, y, 1, 1);
    }
    for (let [x, y, r, s, name] of f.rooms) {
      q.fillStyle = "#242022";
      q.textAlign = "center";
      q.font = "bold .78px Arial";
      q.fillText(name.replace("Celda \xB7 ", ""), (x + r + 1) / 2, (y + s + 1) / 2, r - x - 1);
    }
    for (let [k] of stairs) {
      let [i, x, y] = k.split(",").map(Number);
      if (i === L.i) {
        q.fillStyle = "#086ca4";
        q.fillRect(x, y, 1, 1);
      }
    }
    for (let b of [...bots, L]) if (b.i === L.i) {
      q.fillStyle = b === L ? "#ffbf18" : "#b02827";
      q.beginPath();
      q.arc(b.x + 0.5, b.y + 0.5, 0.64, 0, 7);
      q.fill();
      q.lineWidth = 0.13;
      q.stroke();
    }
  }
  function init() {
    for (let n in mapa_default.pts) $("dest").add(new Option(n, n));
    hours.forEach((n) => $("hour").add(new Option(n)));
    $("hour").selectedIndex = 2;
    $("hour").onchange = () => {
      L.hour = $("hour").selectedIndex;
      L.night = L.hour >= 4;
    };
    $("go").onclick = () => go(mapa_default.pts[$("dest").value]);
    $("tp").onclick = () => jump($("dest").value);
    $("stop").onclick = stop;
    $("toggle").onclick = () => $("panel").hidden = !$("panel").hidden;
    $("map").onclick = () => $("atlas").hidden = !$("atlas").hidden;
    $("atlas").onclick = $("map").onclick;
    $("less").onclick = () => L.z = Math.max(0, L.z - 1);
    $("more").onclick = () => L.z = Math.min(2, L.z + 1);
    for (let k of ["vision", "solid", "routes", "pause", "light"]) $(k).onclick = () => {
      let t = k === "light" ? "lit" : k;
      $(k).classList.toggle("on", L[t] = !L[t]);
      $("pause").textContent = L.pause ? "Reanudar" : "Pausar rondas";
    };
    window.onkeydown = (e) => {
      let k = e.key.toLowerCase(), cmd = { f1: "toggle", m: "map", l: "light", v: "vision", "+": "more", "=": "more", "-": "less", escape: "stop" }[k];
      if (cmd) {
        e.preventDefault();
        if (!e.repeat) $(cmd).click();
        return;
      }
      if (k === "e" && !e.repeat) use();
      k = { arrowup: "w", arrowdown: "s", arrowleft: "a", arrowright: "d" }[k] || k;
      if (["w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
        held.add(k);
      }
    };
    window.onkeyup = (e) => {
      let k = e.key.toLowerCase();
      held.delete({ arrowup: "w", arrowdown: "s", arrowleft: "a", arrowright: "d" }[k] || k);
    };
    window.onblur = () => held.clear();
    canvas.onclick = (e) => {
      let u = (e.clientX / z - cx) / 64, v = (e.clientY / z - cy) / 32;
      go([L.i, round(v + u), round(v - u)]);
    };
    canvas.onwheel = (e) => $(e.deltaY > 0 ? "less" : "more").click();
    let then = performance.now();
    function loop(now) {
      let dt = Math.min(0.25, (now - then) / 1e3);
      then = now;
      while (dt > 0) {
        let s = Math.min(dt, 0.02);
        L.t += s;
        march(s);
        patrol(s);
        dt -= s;
      }
      render();
      L.ready = true;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
  var Study = class extends Phaser.Scene {
    preload() {
      this.load.spritesheet("muebles", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANAAAABcCAYAAAAf1jvXAAAgoklEQVR4nO3dh19U17YH8PwN7913c5NYkCJ1GHobYOgdpNlijb333is2FFEUxAJ2FEVsoAgodlFRsSdqLIlJjInRxPTc3/vszWyyPZkzc2aYGUDP+nzWhwFGmDlnf117r7NneO89OeSQo/WH7X86oLkfgxxytLogcEh+vqkv2O3mfkxyyNEqgsEhOTVUgapJ0TRlRG9XlMzpK59PcwSBwsMh2d/TQQb0lgSB8+rmdsiAzBQECkGzLs2boont6CQDeguCgGF48PK8DMhcIQN6u4KHw+ORAZkp2BqIAfK1kgG1xmBI+KpDUp6+mTmEFUgG1PpCGx5WgWRAZgzWspYBte4QTtmEeGRAJg4GhyXpwsmAWmfweOTqY+bg0fDXewgg0jyQAbW+EOKZFu4hVx9ThxgcvgIxNDKg1hPCqRuPx5jqUzUlRj7nfOiCQ6ZsbNomA2qdoQ+PVECvj44CwcMn+94Ye2eQNOsTaWnh3LYjnNrYwbGNHe4s6YQbGUmw/9CG5tbuvijs6ouBXo502mbzvhUmql3Qy60jOvy7PTza2qObwhbt/9X23TporSx0VR+peAgcbXhIMjgkq+f//bllnp2JwtAqoGhnD5d29iCAHq9MxYPlKRSR40e2KO4dgKKe/hju64ShPk4Y7O2IOPuGdc/kEBf0cbeH9b/bI9zGHt1d7dD+/9q1roP1joU+PLoAGQKH4eFvt3hIhu6OdmnXkcJRtLfHd7md8U1OOkVE8mD/QJR+osKYABeM8nfGCD9nqKxdEGDtgnh7Z/qzp4Qq8ImHPazft0KEjQN6KO1gJQNqscFf7zEEjzFwLq5LF/1ei4Qktju644c2/3iwZJrm1NaOQvk6Jw3P16ZTRKQSVQ4JxtFBQZgY5IoJgQqkuygRbOuKIFsFRTTM1wkJDs6w+8Aa08IU6OfpQKdzkbYO6KlsmM41zxGQQ18wMFLxGAuH4eFvt3hIYrujO35g3fggHT6yBUkyPXuwPBmPslIoIlKFjg9To2a4GtNDlZiqVmJysCtCO7qhs0KJsSoXjA5wwUh/Zwz3c0KSowsFNCPcFfnp3rhdloP5vdLQ200G1FJDWH3MCUeYYpD4z5vnqHAhtrmTDHSCqKOmGXA9IxG3FydRRKQSlQ8MQsXgYEwLUaKHmwdmhLohwsEd4fbuFFEXhRvGByreQNTJ0YX+zCc16/GgKg+fHl2LW2U5qD+wCnN6pDb/wZDjH8EA8XiE9xHC+WbrQJrGwtGWwgqUZudEO7gkm+fIaELX7miC6MLsOFyem0ARkSq0r68KB/qpMDFIQaFMVbviYzd3RDo2ICKgpqhd0dXVDROCFHhWk4en1WvxuCIHD8pX4dn5Ajw9vQGPT+TjflUe7h5di5uHc3BtfzYu7c3CjG7JMqQWFEJA/Pd0weGTDHYxCMbAIVm+agjNFgFIbHf0yWmxDZXoQ2vs6OGHXb38aTUhVYVUFzJVC7N3Q3elO53CzQxzw4xQJUX0+uJGvDy3Ht+dXodvanLxZdUaPKpYjftl2bh7MAs39y3HI4KoMg93jqzBjUOrcbU0G5f2ZOFc0XJM7dJJhtQCQlv1kQqH5LwQBR1TbOBLhaQPDg/oTnbX5hsrYps7bTTduE1dfLC5my9tApBmQIqTgjYH1HZK2iwgTYNurm6YGqKkiHBzK/68thnABQDnAJwG/joJ/Hoc+KkKD4+uxr3D2bhzIAs3SpbjWvEy3DuWizvla3D94Gpc2ZeNi8UrcK4oEye3LcWk9EQZUjMGD8hQOOz+ZEyxAa8PklQ4QkAsLX6ARAG9b4W8NG8M8HLAIG9HDPFxou3oZCcFbU+TNvW4QBc6TSPTNVJxfqsrAHAJQB2AixpEZxsQ/VkD/HIc+LES+L4C9w6vxJ39K3CjJBNXdy/FZxW5tKlA1kN1+1aitngFzu7MRM3WJagqWITxKQkypGYIvvoYCqc+M50mD0gqJClwWPKALA5JbHc0uUYTbedIb/t1cIJ/B2d6QZR00khDYFSAM8aoXOga5/sz+QDOADgP4DGALzX5BMBDDaJTwB81wM/VwKtK4LujwDfluL1/Ba7vzcSV3UtxccfixqbC5ZKVuLB7Oc7sWIaaLUtQuWkRjuQvxJhOccge1Q/VRWtxbHsOTYsdrHcsCBoGyBg47P78YNcHqalwWJLHUzI4yPxjQ2x3NNklEGXrCJ/2DYjIVhyymyDR0YW2pD8vX4Unx3IaQBAY+BTAfQ0iUn0ua7JW87UzwH9PAb+fAF5XAy+PAc+PAl+X4a8nh1C/JxN1u5aidvviN5oK53ctx+nty3CzeguuHi3EpcMbca40HyeL81C1c00jIpJ+/7alafaD9pYHg0DwsJdoGwOHfc6qkBRIpoBDHgvBw6fZDpbY5k5yXYZc5Ozrbo9+HvaNUzky5SJTLzwrp1MxoB7AzYYpGpmq0WpzQYOoDvi5CnhVAXx/BHhWBjw9CPx2QmtTYd3EQVg7fuAbTYXHtbtx/+xO3K3ZhhtVW3DlSAEuHtqIs/vyUVOci8odDYgmO/g0pgzJuBCucfjqs6u7h1FwWLL764MkhkYqHG14zApJFyCyzaa3e0f09bDHhW2LcLloCX65X4o/Hx/UVJbLwIsK2hygTQLSLKCIzgEvK4DXlZr10CX8WleAn2o34odz6/H81Dp8fSIXX1SuoU2FzTOGYdPUodgweTBFRJoKL27vx7fXS/C0bg8e1e7C/TM7cefENlyv3Iy68gLUHtyAMyXrMM3R9w08MiTDQwiHbedi1adxh30T4JC8MC+JpnBaJ4RkDjgsTT61EwNE9qaRjZ5k13TNpvl4dm0Xvr9ZDLw8Cfx8Bn8+OQh8VQY8PwL8cAx4XUUrC60wpNLQDlwt/qrfDNzYgj+uFeKXy5vwY+0GvDibj29P5WHXvFHYOWckts0ajs3TCaIh+OuLI/j18zL8+NlBfH+rFM/qS/Dl5WI8vLAL907vwO3jW1F/bDPyJg7CbGd/zHDyw1QdiGRI4qENzu7pKTTJbR4P/3UeiKFwSLLPSQqx8Mnubyyc4d4Ob8BheEz60hkhIHYhleyOLsuZhfunt+DR+W14/eQYfv+6Ci9u7cFPn+7Db5/vp2sXsoahaxmypiFrG7LGIWsdnMHPlzbh9yuF+O/1LTR/v1qIXy5twoEl47Bv0VjsWTCaItoxZwTw8gTwvAr4ugJ/PjmC2yXz8erTg/j+Zim+ubYXX1wqxrM7B7Bl5jAsVqqwUKHCPJcAZPkEItNbhcWeAcjw8JchSQixLTf867kYGB4OSx4KmdpJgYMfzr8Bh6W2qZ0p4DA8PByzvAuuKKB/tcWNyo24e6IQD85sweML2/FV3U48r9+NH27vwevP9uH3hwfw3y8O0W4a7aqR7pqmqfDiTD5+vLCBgiFwCKCKlZNQvnwiDi0bj/1LxqEkYyzw1zngt9PATyeBH47jyZHF+PxQBv54XI6fHxzGy7sH8MuXR/HqYTl2zRuJ5e5BWOoWiHUBaqzxC8Yq3yCKaJnX34j4lCH9Hbr2qhEIDEjXkFRs2lvyBho+yRgh9+fx6IIjTB4OSYajKXAYGl1wGFCLAGr3r7YoXTENn50rwsOLxXhwdiue1G7H11eK8N313Xh5Zy9+vleKPx4dAL483NhU+KIyB18dX0unaLe2zaFTtsOZE3BkxSQcy56Mo1mTULZ8YuPaiDYc/joL/Hoaz6ozgRfHgWeVwNOj+P0R+ZnVOLBsHNZ4hWCVpxpbgsNQEBiK9aoQ5GkQZfsGYYV3A6JFWipRn3YujfkuQhKDwxCQc866sAzQuIVrdQJiqQ0OSW1whGksHHZ/Hs6jrT1p6oLDP0eTHVzhdSAe0Ow+3bE/azoOr56JR5eK8fRaCb69tR/fXC3CdzeK8epuyd9NhaeHgV9O0abA5Q3TcbVgJm0WlC4ei4NLx6MscwLFA9wCcB3A1cYLrj+fz8arM1n03+PHGooGf56lnx9dORH7wqOwJywSRSER2K4Op4g2aRDl+quR4xeMOS7+mOns90ZTgYejLd92SFLhaAMkhkcIiKUhcMQgmROO8Dma7CCLAWr7v20wo1dXzO7bHfP6fYyy1TNRkTsb1flz8fz2frz87BBtKvz4aUlDxfj+OE7lTMbZ3Cm0PV00dySK549GScYYlC4ehwNze+Dw/J4AbjS0vQmi+rX460qOpuV9HvjjTCOqU3nTcDQ6FoejYnAgIhol4VEoDo1AUUg4tqnDsDkoFMvcgrBYGYiFrirMUwQ0NhU+aaeQjOdtrEiGwtEGSBcibXiEKOqKp9A0FJI+OCwNhcM/R5MebF2ApnaOwMze3TCnb3fM79+DNhUq8uagev08nNy0AK/uHcLPj8pxNHMcKrMm4FbpChROG4qtM4dj++wRKJo7CrundcXemd0107UrwI1c4M464E6+5hrSFc0F14bKdKlwNi5snInjcXE4FhOLI9ExOBwZjf0RUSgJj8Tu0AjkeKqR7RGMFe5BWOYW2NhUGNJBiUFWrujfXoFP2rkgQ+kuCY42SCY9yBYKfXDmRf2d+hBpg6QPDkND8otz62kaU5F0wdHWVePhkMf5Y+VEnc/PpAddDFCb/2mDkYmxmEYQdYvEnE8aEGUM7IklQ3rj+IZ5OFWwAOe2ZtAtOLkTBiJ/0mBsnDIEhdOHYcuEdGyf1Bn4nexAOI9fa1fhz7ocDRjNxVdajcjuhc9wq2g+rm+fh/OJiTiTkICa+HhUxzYgKo+KwaHIaGzwCcM671Cs9QrBak81VnoE06bCaBt3jLB2w7AOSgyxUmKFhyeWunugr0Q4K/xUb2RrgyQFzm9npvwjyeJfCiSpcMjtpsARgyQFjljFYUnGtIUBfYTVIz/B2jH96P4ziujjaCwY0AOLBvXC0iG9kTm8L7JGfoJVo/thzbgByB2RjPxRKdg4JhX4jux5OwH8fAovT2cJtviQ9c8DAI/wcP9i3C/JQH1KMuqSO+FipySK6DRBFBePqtg4VMTEYrNfBDb5hmO9TxjyvEMxpaMXJtl5YrytB8baeGCUjTtyfXyQ4+2NwVZKDGzvin7tFZjsqBuLNjitpSIZAkfbBVCWugZec8DRBqkpcBgeiwMaGhuN4fExyB3TH+vHD8D41ATM7RGN+b1iGhAN7Y3lBNGgRKwakoSf7h3Cbw/L8N8vyUbRY7QZ8E3VsobmwJ9si89tAHdxb28GPi9djCcHl+BOeipupKXgmgZRbVISziUm4lRCAnarorAzIBILnPww19EXsx18MMPeG9PsvSmiiXae2Bzgh41+vhhl7Y7h1m4Y2kH5RlNBFxoxOP3bODZmS4NEkIi1o+luAYlwhK1oqXAMyaXv2xn9b/dNT2/MpsIxSwPhPQmAhsZFY0RCDEYnxWH9hIEomDwIk9MTsYAg6hOLpf3isGJEXzy/sQ8/3DmA1/cP0fbzg4MZeFy+uKEtTTprmqlb/fa5uFk0H3eLF+JmWgrF81nnNNwmiFJTcDUlGZc7NSBarlBhqUsAFjv7I8PZD/M1iPaHBGKvWoXdQQHYGRhAEY2z9WhsKhSEhGBDsBp5QcFYowpCdkCgJDg8Gm1pLCRTnzT+jWBEERkAR3gdh4fDD2KShsARphQofD6/uoXm/Ghvmk2FY5Y379QLKDYaw+KiMTIhliIalxyPwsmDsXXaEEzr0gnf1u3Ck4u78f2nR/DdjX30wuetvfPphVB8VQF8W0W39JzfOBOXCmfhytY5dK1zJbkT6lOTcSstBXfTU/Fp5zTcSkvF9dQU5CiDkK0MRJarCpkaRIuc/VERoUZ5WDDmOPpiloMPptt7I9crhDYV9kZFYFdEOHaEh2FLaChFtF6DKEcVhJX+gUah4eEYOrUz9O3CDDln/M/mITUFjnCXALkvGbhsIJMUDvLzeUPeSB4PDiT8A5EuKMJkcBiepsAxy/TtPYmAKKL4GNpUIOuhcSnxmJiWiG3Th6Jo1jC6FYdstXnx2RH8+PkxugXnlweH6ZYcsjWHbNE5kz+ddtfOJiTgQlIiLnVKotWGgCFwCKB8DzXy3IOxxi0Yqwki10CscFXhdHQoTkSFUETbAyKxxS8CBb7htKlQHheNQ7FRKI2OxB4Nou0aRJvUIcgPViM3MBjTnXwxxdF4OMu8fBtTCiRbM/4xZbZnkXWd+N+lDY7UvWo8HJLsczaIhVhICgc9AaGt+rAUw2IuOOyYNzsgth4apUFEXiE6KS0RUzonYeus4dgxdwSq8+fRzZ8/PTyG376spptCyebQ42um0Os6x+PicSo+AWcTE+kUjUzVCCIydVvnrsZ6DzVFlEsRBeFyfARq48KxQqHC3qAY7A6Mxk5VFLb5R6KmUxyqE2NRkRCDsrhoHIyJwj6CKDICRRHh2BYWhgxXFeYrAhrXQ4PaOhlcbXg42lIMkq0Z/5gyGxzk54tBMgUc4ZYbNqj1ARCiOeHtKAmPKeG8x73autkAJdp3EEU0NjmeNhXIexYUTh+K3NF9cSxvLooXjELJojF4/aiSNhXITgLSQSODnjQDSFOANAfOaRCVhcQhxy2IoiGINniE4HanKFxPjKRfX6UMxEF1LEqDY7A3KBoX0xJxPjUBp5PjcSIpDlWJsTiVGosTKTE4EBOFVR5qZLkHI9MtCEuUgRht5YKR7V0wrJ0zhrRzwsC20qZohsARZkxb58b//czxt2B5QCz1QWoKHHKBc2svj8aUAsmQ6mNqOPxxanZALBsRcU0FgmhCagI2Th2CnJF9cGTNbFw/vBLFC0fj1f0KuoetbPkE2n5uRKSKopWEVBRSWVa6BtLpGqk4N5IiKR5SiQimY2EJOBIaj8MhcbjZLRn1XTqhLj0Jt3okob57Iuq6JqC2SzwqE2OR7xOqWQ+FINtDjUnWrhjfwRVjOygoohHtnSmiwW0bEKW835CmhNO/g5J+JNeqLA2IJbuQqG1qp203tNjuaCEccptBY9tt9EFqLjj8cWoxgHhIwqbC+smDsWp4LxxeNQtX96+gu6ZJU4Hug1s2DlPsfDCorYKuXbrbuGGrpz+WuAQgUxFA1zhkmlYXH0HXPmQNRKZxNRFJqA5PxOc903Dv41Tc6Z6Ch31TcK93Mi6nJ6E2LRFnUxKw1T8ChX7h2OgThnzvUMy0dcM0WzdMsVFiIkWkwBgrBUZZuaDbh87o8oEz0v/j9MZriPShkQKHTzJltDXjH1PWBUhfRTIFHH7LDY9AyvpGCIdkU+BY/5/jAJbC48T/SZ0WA4gl31TImzAQWUN6Yn/WDFwqyaRNhWe3DmNvxmiULhmLSbbeGNBWgekdfdHNWolCDz/sUkXR7hrpspFuG+m6ke7bWrdgCudpn840XwzqjG8HpOOr/mm43S0FN7om42rnJBQHRqNIFdXYVFhg74G5HT0w284dMwgiGyUm2yjRt40rerdRoOdHCixQBGCuiz9mOfthpY8fljcBjTY4QkDm+luwPCA2SIyFZCwc4csKpEAyMZxCHg+f7Jjwz73FASKZ5GBN10NkF0LmoB44vXMxCqYPpU2Fp/UHsZushzLGYKKNF/q3ccFUOx9UJ0Rjk7sfdgREUkR7AqPp9Z4s10A6VbvXIxUPe6bhh8Gd8dOQLviyd2c86pWOBz1S8enHKbjdLRmlwbFvNBUWO3ghw94T8zs2IJpl546B7dzQv60SWR5/r4c2qgKRH6DCWr8ArPb1R5aPHzJNCIcl3wGyVAXiId1ZGicZEv96HGNfOs2giUEyAxxhisKxSAUiv0wbIL+2NjR1IerkYI1VY/pj6YCPUbMtQ7MXbige1+3HTrIje8Eo9PnIGRNtvZFupcCx+CjM6OiLTR5+mGvvT5sKpDlAmgSfdPREqW8g7vdIxaNeafiidzq+7tuZfiSfHw2Np00H1lTIcvLBckdvLHX0oogW2ntiuJUHhrZ3p9t96GuIPNTYqVZjW3AwCoOCKKJ1GkSrCCJvP71w9IFhSY4ZSf5vwZoTkLZpHPl9kTZONA2B1FQ4wr1qQjRmgkNTCIeBshggfRVIHySyH25Rv+6oKlyI/EmDaFPhQe0+bJs9HEXzRqL3R04Yb+OFVCsFjsRFYpqdDza4+2K2vR/mOvhjvkMArSh97DxQ4htIkRAspPKQCsTWQ6ypsNbFDzkuvsh29qGIMgkiBy+M7uDZsB7yDaNNhf3hoSgJC8Xu0BDsUKuxNTgYBYFB2BGuQp6/Cmv8ApDt4/+P91TQhqPbh/Z64az+WEWTH9yxgrcLM9VJ5AeXFEhCTPogGQtHuOXGwnDeqErNDqi3hx1NfZDIfriFfbti+4JJdFf2zZO7sWnaEGyZMYy+rKHnh04Ya+2JA9HhdD1Emgr5br6Y2fFvRAscAtDbzgPFPiocUsehPCQeFaEJqApPxImIJIpoozIA6139kafwo4hWOzcgmmDjjXHW3nRaSJoKx6IjUB4VjkORYSgND8XesBDsClGjNDoIe6ICURAYiPUBDe+pQF5DNNjGHQOt3UThiOERwmGfs26Yg5UTSgoX0Y/kBDuY+OXEQkRSIfGYdE3tpL7LjSk2eZoQTmNqA6St2WCSkyD8RWwwECD6IC0b1gfzenfBlnkTkDN2AOqrd9LOXMG0oRhu5Y4eHzpitLUn9kWFYYKNF0WUq/ShTQWCaI69H3rYuGGBYwAWOaqwx0eFZc6BtNqQqkOqT6EyAAXKAGx0DUC+BtEaF19MsfVFSVAMbSqcSYhGTVwUqmMjUaFBdDAiDBUJISiPU1NE29XB9D0VFrmqMMrOEyPsPDDU1p0iGsAhMgYOO06s0pj7jynzbVpDIGlbJ4lBao1weEDC1NW1a9KJECYbFFIgEUBzenVGwexxyB7dD3UV2+nbTm2YMhhDrdzR/QNHjOrggT0RoRhn40WbCmtcvWlTgSCaZe+Hj23cMM/BHwsdA7DLW4UlToHIdA7ECpcgDLRxo4jqY8Ipog2u/shX+GvWQ3GoS47DxaRYnEuMwen4aJyIi0JVTCTOJIejplMYDkSEYV94KH1PBdJUmOjgjfH23hjT0YsiGm7rgaE27hhk7YZuHxkPhx2X5gAkHIimntqZGw7/H0FT4YgBEjYdTAKJ+0GFwgcvRCQGiQBiiMh6qLZsK9aOH0DfJPHIFDW6fuCAER08kNjOGWOsPel6aLWrNybbetP1EGkqdLdW0qbCfAd/7PQKwCInFZZqEA2wViJbEYwr0WE4GZGEwQ7eKPMPpuukm6nxuJYSh7pOsagliBJicKVzJC6lRaIyJhJHoyMaX0M0w9mPvuc3eY0QQTTO3gv92zmhb1sn9G7riJ5tHCgiY+HoAmTKC6m6APHfM7bZYKu5GCsGyZBXgEqBI0x+VmQMHG2IdHXvjIakpYcuuRSSg8IO+MGl42hunzqIfvzlUWXj18h0jWT90iia7PMcV+/G2yTTrBTi32vjSD/u8PNrvC+5D7nizyeZrlUnNnwkyb7OrsvYCnZGj7VpuGYjlsKTLByMbHDwKRy05gbEBpnYItnQqZ2urp2pK46+lDKta0JqvYZkMCSRH2IQJIbl/JZFFBEPqGyoP17s7YySXp504DNI5gAkTB6C2M5oU8Phr35bChC7DEFS7PxKgSTlgqwl4GjbgGtCSKJwmjSdayokBkasAhFIZxdFiFYkMUDa8Gi7H0PDcAlBiO2MNjUc/uvaupvmAGTLvbyBPQ6x89kUSOx5WAoOSXKbvt6p6RXJPHCEYUpIJMnOZL6a8BWJh9RUQDxEVp0ICjJNs9WxsdPUcJoLEH+9SQskvedOCiRtgEwNh/1eBofhacLUzjJwhGEqSAQQSyEksYpkKkAsdQEyBg47ydrgNDcgdq60QJJ07nRB4gE1BxwDp3Y64ZgVDwsdv9ygNRKPSGpFEgKStFbS8j0GSGxntKnhtBBAjefEVJB4QM0Nh03tRCpS88MRhikgCRHpqkhk8POQeESGAiIprEA8IFPDsRQgbY0BXdMaU0ASTuGaG46OqV3LgKPtpFkCks6KZGJApoZjbkD8cZeKx1SQbLVcsJUKQKw5YAo4wmyRePiwdEWS0mwQA0S+JhzMPCBTw+nPvQOmtl3uxgISO+YGLqibDEn4+/jqowuEJeCwKtRi4fChZ55pkYpkKCBtO6ObAof9HFbF+AW2KSuQhHm9MW1dyZD488WttRq/x6qTNkiWhMNP4cwz6s0QpoIkpdlAKhJDIpza6QMktjPaWDgk2dpA2Jky1xSuuSDZatkyJATEr5N4CAyNJeCwNO0It1BYEhKrSHyzQWx6x1cgNoD5CmQoHH6w8HC0AbLV0iUzxQk2FyIxSGKA+B0X2jp2PB4pU7umwmnVgFiYExKPSbhGEpve6QMkBQ4/MIRTNW3VhwekZe1gsrm5JSHxgPhNnnyTQQySvqmdqeC8FYDea8JUw1hI/F47ISRtgPjplJRqwzcHDIHDPy/NbbN0hywJSdvuaP4564PET+1MDeetwMOHJSGRJBWJgBJeSzIEkCnh6EizdIjMhciW2yLEqo6+82ZoRZLh6AhLQ+K7dlIrUGuGY8DxNhqQlh0PWu/HkDQVklQ47GeZ+5g2e0hAZDAkcvCkVCRbHR0x9r8qj6K1wpF4zC0CyJiKZAgca801sHcGEIvmgKQLkCXgNPd1iaZCMgQQO0bGTO2kwmEp+H2t59qPKcJckISYpAB6W+EIw1hIhgDiq7nwmOiCZAgckvzU+50ExMISkHQBehfgCMNQRCIDWnQKJ5wWC3+HNkg64LxxbHk4bN1qa+LLA60uJCIyemondQpnCjit6SQae3x13Y8f0Fog6T1vYr9DCEe4BmqNx9/kYS5IhgB6F+AIw5Bjq69S8U0EloZAkgBHFOzbcC5MEuaApA/QuwhHGE3s1g3QdwzFIGmDpwuOCLy37nw0OUwJSeylBU2B8zafLAMgGYxNCIkHJAWOrmzu49biwgBEOiGJVSAZjv6QeEwMrVj/gNQUODIePdEUSLoAGQrnXcPDh65jYgpIMhwLhDGQWKXR9tICGY7xYSpIYs0HGY4Zw1BIEq9lyHCMjKZAMhRQcz/XtyYMRNQISSocGY/hYQwkQwA19/N7K8MYSDIc84dUSFI6oc39XN6JMAKSDMdCYewaqbkf9zsZMp6WHVIgNfdjlEMTMpyWHUJIzf145NATMhw55JBDDjnkkEMOOeSQQw455JBDDjksEv8PlGQCeHxM1gUAAAAASUVORK5CYII=", { frameWidth: 104, frameHeight: 92 });
    }
    create() {
      generatePrototypeTextures(this);
      tx = this.textures;
      L.keys = Array.from(tx.getTextureKeys());
      init();
      this.game.loop.sleep();
    }
  };
  new Phaser.Game({ type: Phaser.CANVAS, width: 8, height: 8, scene: Study, audio: { noAudio: true }, pixelArt: true, banner: false });
})();
