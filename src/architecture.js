import { sides, TAU } from './geometry.js';
const { sin, cos, PI, abs, ceil, max, min } = Math;
export const east = PI / 2;
export function architecture(g, m, site, rng) {
  const { at, panel, sheet, box, tube, oval, turn, pillar, flush } = g;
  const signs = new Map();
  function sign(text, x, y, z, h, vertical = false, style = 'plaque') {
    const w = (text.length + 0.38) * h * 0.86;
    const key = text + vertical + style;
    if (!signs.has(key)) signs.set(key, m.lettering(text, style, vertical));
    const b = vertical ? h : w,
      d = vertical ? w : h;
    box(style === 'stone' ? m.edge : m.brass, x, y, z, b + 0.115, d + 0.115, 0.119);
    panel(signs.get(key), x, y, z + 0.067, b, d);
  }
  function bounds(x, y, z, w, d, h, a = 0, over = false) {
    const dx = abs(w * cos(a)) + abs(d * sin(a)),
      dz = abs(d * cos(a)) + abs(w * sin(a));
    (over ? site.airObstacles : site.obstacles).push([x - dx, z - dz, x + dx, z + dz, y + h]);
  }
  function lamp(x, y, z, k = 1) {
    at(
      x,
      y,
      z,
      0,
      () => {
        pillar(m.iron, 0, 0.33, 0, 0.014, 0.014, 0.65, 5);
        turn(
          m.lacquer,
          [
            [0.1, -0.241],
            [0.252, -0.17],
            [0.301, -0.05],
            [0.301, 0.06],
            [0.252, 0.17],
            [0.1, 0.241],
          ],
          14,
        );
        for (const s of sides) pillar(m.brass, 0, s * 0.237, 0, 0.135, 0.13, 0.062, 10);
        for (let i = 0; i < 8; i++) {
          const t = (i * PI) / 4;
          tube(
            m.light,
            [
              [0.113 * cos(t), 0.21, 0.113 * sin(t)],
              [0.306 * cos(t), 0.022, 0.306 * sin(t)],
              [0.113 * cos(t), -0.206, 0.113 * sin(t)],
            ],
            0.009,
            4,
            3,
          );
        }
        pillar(m.banner, 0, -0.413, 0, 0.051, 0.032, 0.302, 7);
      },
      k,
    );
  }
  function lintel(x, y, z, k = 1, metal = false) {
    const timber = metal ? m.darkGold : m.lacquer,
      accent = metal ? m.gold : m.green;
    at(
      x,
      y,
      z,
      0,
      () => {
        box(timber, 0, 0.06, 0, 0.31, 0.131, 0.28);
        for (let i = 0; i < 3; i++) {
          const w = 0.66 + i * 0.34,
            h = 0.176 + i * 0.192;
          box(i % 2 ? timber : accent, 0, h, 0.092 * i, w, 0.133, 0.21 + i * 0.105);
          for (const s of sides) {
            box(
              i % 2 ? accent : timber,
              s * w * 0.43,
              h + 0.105,
              0.073 * i,
              0.178,
              0.152,
              0.26 + i * 0.114,
            );
            if (i === 2) box(m.brass, s * w * 0.309, h - 0.015, 0.494, 0.137, 0.14, 0.085, PI / 4);
          }
          box(i % 2 ? m.brass : timber, 0, h + 0.055, 0.194 * i, 0.223, 0.137, 0.368 + i * 0.19);
        }
      },
      k,
    );
  }
  function roof(
    w,
    d,
    y,
    rise,
    {
      tile = m.tile,
      trim = m.cap,
      bead = m.brass,
      quality = 1,
      lift = 0.91,
      upper = true,
      hip = 0.72,
    } = {},
  ) {
    const top = min(w * 0.78, d * hip),
      end = upper ? 1 : 0.54;
    const ridgeMat = tile === m.gold ? m.bright : trim;
    for (const s of sides) {
      const edge = (u, v) => {
        const a = 2 * u - 1,
          t = v * end;
        return [
          s * a * (w - top * t),
          y + rise * (0.39 * t + 0.61 * t * t) + lift * abs(a) ** 5 * (1 - t) ** 2,
          s * d * (1 - t),
        ];
      };
      const count = quality > 1 ? 26 : quality ? 16 : 9;
      sheet(tile, count, 6, edge, w * 0.86, d * 0.55);
      const points = Array.from({ length: count + 1 }, (_, i) => edge(i / count, 0));
      sheet(
        trim,
        count,
        1,
        (u, v) => {
          const p = edge(u, 0);
          p[1] -= 0.184 * (1 - v);
          return p;
        },
        w * 0.73,
        0.1,
      );
      tube(ridgeMat, points, 0.065, 6);
      const grooves = max(10, Math.round(w * (quality === 2 ? 10 : quality ? 5 : 1.7)));
      for (let j = 0; j <= grooves; j++) {
        const u = j / grooves,
          pt = edge(u, 0);
        const rib = [0, 0.24, 0.5, 0.76, 1].map((v) => edge(u, v));
        tube(trim, rib, quality === 2 ? 0.046 : 0.061, quality ? 5 : 4);
        if (quality) {
          oval(trim, pt[0], pt[1] - 0.045, pt[2] + s * 0.044, 0.077, 0.077, 0.054, 0, 6, 4);
          if (quality === 2 && j % 2 === 0)
            oval(bead, pt[0], pt[1] - 0.036, pt[2] + s * 0.089, 0.036, 0.036, 0.018, 0, 5, 3);
        }
      }
      for (const side of sides) {
        const u = side > 0 ? 1 : 0,
          q = edge(u, 0);
        const sidePoint = (a, v) => {
          const p = edge(u, v);
          p[2] *= a;
          p[1] -= lift * end * (1 - a ** 4) * (1 - v) ** 2;
          return p;
        };
        sheet(tile, 8, 6, sidePoint, d * 0.59, d * 0.51);
        for (let i = 0, n = ceil(d * (quality === 2 ? 5 : quality ? 2.4 : 0.85)); i < n; i++)
          tube(
            trim,
            [0, 0.38, 0.72, 1].map((v) => sidePoint(i / n, v)),
            0.054,
            4,
          );
        tube(
          trim,
          Array.from({ length: 10 }, (_, k) => sidePoint(k / 9, 0)),
          0.121,
          5,
        );
        const seam = Array.from({ length: 9 }, (_, j) => edge(u, 1 - j / 8));
        seam.push([q[0] + s * side * 0.13, q[1] + 0.38, q[2] + s * 0.14]);
        tube(ridgeMat, seam, 0.137, 7);
        if (quality) {
          // A row of cast guardian figures along each descending hip.
          const n = quality === 2 ? 5 : 3;
          for (let j = 0; j < n; j++) {
            const [x, h, z] = edge(u, 0.09 + (0.521 * j) / n);
            oval(ridgeMat, x, h + 0.186, z, 0.095, 0.118, 0.123, 0, 6, 4);
            const sx = s * side * 0.061;
            oval(bead, x + sx, h + 0.273, z + s * 0.073, 0.079, 0.074, 0.063, 0, 6, 4);
            tube(
              ridgeMat,
              [
                [x - sx, h + 0.159, z - s * 0.074],
                [x - 1.62 * sx, h + 0.305, z - s * 0.157],
              ],
              0.026,
              4,
            );
          }
          const [x, h, z] = q;
          tube(
            m.iron,
            [
              [x, h - 0.06, z],
              [x, h - 0.31, z],
            ],
            0.016,
            4,
          );
          at(x, h - 0.336, z, 0, () => {
            turn(
              bead,
              [
                [0.031, 0.042],
                [0.079, -0.024],
                [0.102, -0.169],
                [0.14, -0.201],
              ],
              8,
            );
            pillar(bead, 0, -0.261, 0, 0.032, 0.026, 0.153, 5);
          });
        }
      }
    }
    if (upper) {
      const r = w - top;
      box(ridgeMat, 0, y + rise + 0.079, 0, 2 * r + 0.22, 0.231, 0.261);
      box(bead, 0, y + rise + 0.226, 0, 2 * r + 0.32, 0.068, 0.238);
      for (const s of sides) {
        tube(
          ridgeMat,
          [
            [s * (r - 0.43), y + rise + 0.195, 0],
            [s * r, y + rise + 0.32, 0],
            [s * (r + 0.15), y + rise + 0.79, 0],
            [s * (r - 0.033), y + rise + 0.728, 0],
          ],
          [0.151, 0.19, 0.072, 0.021],
          8,
          3,
        );
        oval(bead, s * (r - 0.166), y + rise + 0.456, 0, 0.092, 0.09, 0.135);
      }
      pillar(bead, 0, y + rise + 0.503, 0, 0.143, 0.032, 0.573, 10);
      oval(ridgeMat, 0, y + rise + 0.592, 0, 0.147, 0.149, 0.147);
    }
  }
  function windowBay(x, y, z, w, h, quality = 1, metal = false) {
    const wall = metal ? m.darkGold : m.lacquer,
      frame = metal ? m.gold : m.timber;
    box(wall, x, y + h * 0.495, z, w - 0.078, h, 0.14);
    box(m.altar, x, y + h * 0.632, z + 0.082, w - 0.264, h * 0.558, 0.085);
    box(m.glass, x, y + h * 0.642, z + 0.128, w - 0.319, h * 0.492, 0.032);
    const n = quality === 2 ? 11 : quality ? 7 : 4;
    for (let j = 0; j <= n; j++)
      box(frame, x + (w - 0.28) * (j / n - 0.5), y + h * 0.636, z + 0.164, 0.048, h * 0.522, 0.053);
    for (let j = 0; j < 5; j++)
      box(frame, x, y + h * (0.371 + j * 0.131), z + 0.176, w - 0.17, 0.058, 0.069);
    for (const s of sides) {
      box(frame, x + s * w * 0.221, y + h * 0.185, z + 0.076, w * 0.39, h * 0.221, 0.073);
      box(wall, x + s * w * 0.221, y + h * 0.185, z + 0.127, w * 0.338, h * 0.184, 0.062);
      box(m.brass, x + s * 0.074, y + h * 0.318, z + 0.184, 0.057, 0.138, 0.034);
    }
    if (quality > 1)
      for (let j = 1; j < n; j += 2) {
        for (let k = 0; k < 3; k++) {
          const u = x + (w - 0.28) * (j / n - 0.5),
            v = y + h * (0.504 + 0.13 * k);
          box(m.brass, u, v, z + 0.209, 0.099, 0.099, 0.056, PI / 4);
        }
      }
  }
  function hall({
    x,
    z,
    y,
    w,
    d,
    h = 4.6,
    a = 0,
    name = '',
    upper = false,
    tile = m.tile,
    trim = m.cap,
    quality = 1,
    pass = false,
    bays = 5,
    bright = false,
    plaster = false,
    screen = false,
    skip = false,
  }) {
    const r = min(4.4, d * 0.494),
      top = h + r + (upper ? 3.29 : 0) + 1.48;
    if (!skip) bounds(x, y, z, w + 1.44, d + 1.56, top, a, pass);
    if (pass)
      for (const s of sides) {
        const span = w / bays;
        const u = s * (w + span) * 0.5;
        bounds(x + u * cos(a), y, z - u * sin(a), (w - span) / 2 + 0.1, d + 0.8, top, a);
      }
    at(x, y, z, a, () => {
      const bay = (2 * w) / bays,
        k = h / 4.8;
      const wall = plaster ? m.plaster : m.vermilion,
        step = pass ? 0 : 0.43;
      if (!pass) {
        box(m.edge, 0, 0.184, 0, w * 2 + 0.85, 0.404, d * 2 + 0.89);
        box(m.paving[0], 0, 0.414, 0, 2 * w + 1, 0.075, 2 * d + 1.09);
        box(wall, 0, h * 0.463, -0.36, w * 2, h * 0.898, d * 2 - 1.08);
        if (a === PI || a === 0)
          for (const s of sides) {
            if (!name && d < 2.1)
              box(m.vermilion, w * s, h * 0.411, -0.38, 0.126, h * 0.805, 2 * d - 0.187);
          }
        for (let i = 0; i < 3; i++)
          box(
            m.paving[i],
            0,
            0.071 * (i + 1),
            d + 1.443 - 0.36 * i,
            min(4.59, bay * 1.2),
            0.143 * (i + 1),
            0.401,
          );
      }
      for (const s of sides) {
        if (!pass && !(d < 2.1 && !name))
          at(w * s, step, -0.523, s * east, () => {
            const hh = d - 0.51;
            box(m.base, 0, 0.294, 0, 2 * hh, 0.551, 0.21);
            for (let j = -2; j <= 2; j++) {
              box(m.lacquer, (j * hh) / 2, h * 0.426, 0.07, 0.177, h * 0.842, 0.177);
              if (j < 2)
                windowBay(((j + 0.5) * hh) / 2, 0.45, 0.063, hh * 0.477, (h - step) * 0.62, 0);
            }
          });
        if (!pass && s === -1) {
          box(m.lacquer, 0, h * 0.531, -d + 0.163, w * 2, h * 0.847, 0.199);
          for (let i = 0; i <= bays; i++)
            box(m.timber, i * bay - w, h * 0.48, -d + 0.01, 0.172, h * 0.872, 0.212);
          continue;
        }
        at(0, 0, 0, s > 0 ? 0 : PI, () => {
          for (let j = 0; j <= bays; j++) {
            const xx = bay * j - w;
            pillar(m.lacquer, xx, h * 0.484, d, 0.177 * k, 0.158 * k, h * 0.967, 10);
            pillar(m.stoneRail, xx, step + 0.141, d, 0.251 * k, 0.232 * k, 0.301, 10);
            if (quality) lintel(xx, h - 0.913 * k, d + 0.154, k);
            if (j === bays) continue;
            const cx = xx + 0.5 * bay;
            if (pass && j === (bays - 1) / 2) continue;
            if (screen && j === (bays - 1) / 2)
              box(m.altar, cx, h * 0.454, d - 0.537, bay - 0.082, h * 0.756, 0.101);
            else windowBay(cx, step, d - 0.694, bay, h * 0.79 - step, quality);
          }
          for (const [v, wid, colour] of [
            [0.944, 0.411, m.lacquer],
            [0.849, 0.24, bright ? m.blue : m.timber],
            [0.81, 0.071, m.brass],
          ])
            box(colour, 0, v * h, d + 0.075, 2 * w + 0.36, wid * k, 0.431);
        });
      }
      box(m.frame, 0, h - 0.177, 0, 2 * w + 0.682, 0.294, d * 2 + 0.65);
      roof(w + 1.37, d + 1.491, h, r, {
        quality,
        tile,
        trim,
        upper: !upper,
        lift: min(1.03, w * 0.122),
      });
      if (upper) {
        box(m.vermilion, 0, h + 1.246, 0, 2 * w - 1.21, 2.643, 2 * d - 1.066);
        box(m.blue, 0, h + 2.137, 0, w * 2 - 0.906, 0.315, d * 2 - 0.63);
        for (const s of sides)
          for (let j = 0; j < 2 * bays + 1; j++) {
            const xx = (j / bays - 1) * (w - 0.66);
            lintel(xx, h + 1.707, s * (d - 0.413), 0.991);
            box(m.green, xx, h + 1.52, s * (d - 0.485), 0.121, 0.916, 0.171);
          }
        roof(w + 0.62, d + 0.555, h + 2.613, r + 1.051, {
          quality,
          tile,
          trim,
          lift: min(1.22, w * 0.15),
        });
      }
      if (name) sign(name, 0, h * 0.729, d + 0.418, min(h * 0.222, w * 0.284));
      if (quality)
        for (const s of sides) lamp(s * (w - 0.242), h - 0.976, d + 0.514, min(1.57, h / 4.118));
    });
    flush(name || '廊庑');
  }
  function pavement([x0, z0, x1, z1, y], depth = 3) {
    const w = x1 - x0,
      d = z1 - z0;
    box(m.edge, (x0 + x1) * 0.5, y - depth * 0.5 - 0.141, (z0 + z1) * 0.5, w, depth, d);
    box(m.paving[1], (x0 + x1) * 0.5, y - 0.103, (z0 + z1) * 0.5, w + 0.047, 0.137, d + 0.044);
    sheet(m.paving[2], 1, 1, (u, v) => [x0 + u * w, y - 0.032, z1 - v * d], w * 0.28, d * 0.28);
  }
  function rail(a, b, span = 2.28, k = 1, bronze = false) {
    const l = Math.hypot(a[0] - b[0], a[2] - b[2]),
      count = ceil(l / span);
    const pt = (t, h) => a.map((c, i) => c + (b[i] - c) * t + (i === 1 ? h * k : 0));
    const col = bronze ? m.bronze : m.stoneRail;
    for (let i = 0; i <= count; i++) {
      const [x, y, z] = pt(i / count, 0);
      pillar(col, x, y + 0.515 * k, z, 0.131 * k, 0.113 * k, 1.153 * k, 8);
      pillar(col, x, y + 0.099 * k, z, 0.174 * k, 0.162 * k, 0.217 * k, 8);
      pillar(col, x, y + 1.092 * k, z, 0.161 * k, 0.165 * k, 0.097 * k, 8);
      oval(col, x, y + 1.226 * k, z, 0.116 * k, 0.124 * k, 0.116 * k, 0, 7, 4);
      if (i === count) continue;
      for (const h of [0.228, 0.916])
        tube(col, [pt(i / count, h), pt((i + 1) / count, h)], k * 0.074, 6);
      for (let j = 1; j <= 3; j++) {
        const [x, y, z] = pt((i + j / 4) / count, 0.593);
        pillar(col, x, y, z, 0.056 * k, 0.059 * k, 0.678 * k, 6);
      }
    }
  }
  function arch(x, y, z, a, title, w = 4.8, q = 1.615, tone = m.vermilion, style = 0) {
    const half = 1.57,
      h = 2.665,
      r = q + 0.274,
      H = h + r + 1.81;
    at(x, y, z, a, () => {
      for (const s of sides) {
        const width = w - q,
          xx = (q + w) * s * 0.5;
        box(tone, xx, H * 0.5, 0, width, H, 2 * half);
        for (let j = 0; j < 6; j++) {
          const d = [0.39, 0.255, 0.32, 0.231, 0.364, 0.233][j];
          box(j % 2 ? m.base : m.weathered, xx, 0.098 + j * 0.194, 0, width + d, 0.2, 2 * half + d);
        }
        box(m.weathered, s * (q + 0.121), h * 0.5, 0, 0.253, h, 2 * half + 0.106);
      }
      for (const s of sides) {
        sheet(tone, 32, 1, (u, v) => {
          const t = PI * u;
          return [q * cos(t), h + (v ? H - h : q * sin(t)), s * half];
        });
        sheet(m.weathered, 56, 1, (u, v) => {
          const t = PI * u,
            rr = v ? r : q - 0.046 + 0.057 * Math.sin(t * 12) ** 2;
          return [rr * cos(t), h + rr * sin(t), s * (half + 0.066)];
        });
        for (let j = 0; j < 13; j++) {
          const t = (j * PI) / 12;
          box(
            m.base,
            cos(t) * (r - 0.105),
            h + sin(t) * (r - 0.105),
            s * (half + 0.075),
            0.253,
            0.021,
            0.014,
            t,
          );
        }
      }
      sheet(m.base, 32, 1, (u, v) => [q * cos(PI * u), h + q * sin(PI * u), (v * 2 - 1) * half]);
      box(tone, 0, H - 0.774, 0, 2 * q, 1.548, 2 * half - 0.052);
      for (let j = 0; j < 4; j++)
        box(
          j % 2 ? m.edge : m.weathered,
          0,
          H - 0.32 + j * 0.119,
          0,
          w * 2 + 0.244 + 0.21 * j,
          0.138,
          2 * half + 0.241 + 0.18 * j,
        );
      for (let i = 0; i < 27; i++)
        box(m.timber, (i / 13 - 1) * w, H + 0.174, 0, 0.137, 0.176, half * 2 + 1.51);
      roof(w + 0.895, half + 0.932, H + 0.284, 1.137, {
        quality: 1,
        tile: style ? m.green : m.tile,
        trim: style ? m.trim : m.cap,
        lift: 0.412,
      });
      sign(title, 0, h + r + 0.685, half + 0.082, 0.964, false, 'stone');
      for (const s of sides) {
        const a = s * (w + 2.196);
        box(tone, a, 1.987, 0, 4.41, 4, 0.914);
        box(m.edge, a, 0.262, 0, 4.418, 0.577, 1.066);
        box(m.cap, a, 4.033, 0, 4.572, 0.221, 1.27);
        for (let i = 0; i < 15; i++)
          box(m.tile, a + (i - 7) * 0.295, 4.194, 0, 0.244, 0.186, 1.335);
      }
    });
    bounds(x, y, z, w + 4.5, 2.51, H + 2.37, a, true);
    for (const s of sides) {
      const u = (s * (w + q + 4.4)) / 2;
      bounds(x + u * cos(a), y, z - u * sin(a), (w - q + 4.4) / 2, 1.657, H + 2, a);
    }
    flush(title);
  }
  // A hand-modelled bronze censer on a tripod. Rolled handles, lid
  // perforations, coiled foot rings and a fluted finial catch the sunlight.
  function censer(x, y, z, k = 1, lid = true) {
    at(
      x,
      y,
      z,
      0,
      () => {
        turn(
          m.bronze,
          [
            [0.271, 0.383],
            [0.576, 0.474],
            [0.693, 0.629],
            [0.647, 0.807],
            [0.586, 0.883],
            [0.727, 0.924],
            [0.713, 0.999],
            [0.59, 1.01],
            [0.541, 0.867],
          ],
          20,
        );
        for (const h of [0.519, 0.865, 0.972])
          pillar(m.brass, 0, h, 0, h > 0.94 ? 0.731 : 0.651, h > 0.94 ? 0.729 : 0.644, 0.021, 20);
        for (const s of sides) {
          const h = s * 0.64;
          tube(
            m.bronze,
            [
              [h, 0.65, 0],
              [1.27 * h, 0.832, 0],
              [h * 1.27, 1.36, 0],
              [h, 1.22, 0],
              [h, 1.057, 0],
            ],
            0.047,
            7,
            3,
          );
        }
        for (let i = 0; i < 3; i++)
          at(0, 0, 0, (i * TAU) / 3, () => {
            tube(
              m.bronze,
              [
                [0, 0.576, 0.451],
                [0, 0.312, 0.511],
                [0, 0.09, 0.458],
                [0, 0.033, 0.521],
              ],
              [0.129, 0.098, 0.055, 0.071],
              8,
              2,
            );
          });
        if (lid) {
          turn(
            m.bronze,
            [
              [0.707, 1],
              [0.541, 1.139],
              [0.119, 1.214],
              [0.117, 1.404],
              [0, 1.51],
            ],
            16,
          );
          for (let i = 0; i < 14; i++)
            at(0, 0, 0, (i * TAU) / 14, () =>
              oval(m.altar, 0, 1.092, 0.601, 0.056, 0.062, 0.028, 0, 6, 4),
            );
          oval(m.brass, 0, 1.38, 0, 0.111, 0.119, 0.111);
        } else {
          pillar(m.edge, 0, 0.862, 0, 0.576, 0.576, 0.065, 16);
          for (let j = 0; j < 22; j++)
            pillar(
              m.lacquer,
              0.58 * (rng() - 0.5),
              1.103,
              0.51 * (rng() - 0.5),
              0.008,
              0.008,
              0.471 + 0.089 * rng(),
              4,
            );
        }
      },
      k,
    );
  }
  return { hall, arch, pavement, roof, windowBay, lintel, sign, bounds, lamp, rail, censer };
}
