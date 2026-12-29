import { areas, near, areaAt } from './path.js';
import { sides, TAU } from './geometry.js';
import { oldTree } from './courtyard.js';
import { east } from './architecture.js';
import { whiteStupa, hairStupa } from './whiteStupa.js';
import { seedRandom } from './height.js';
const { sin, cos, PI, max, min, abs, floor } = Math;

function tayuan(g, m, a, k, rng) {
  const { at, box, tube, oval, pillar, flush } = g;
  const { hall, rail, censer, bounds, sign, roof } = a;
  const { wing, wall, gatehouse, paifang, lions } = k;
  paifang(0, -11, 142, '清涼勝境');
  // Several flights cross successive terraces before the stupa court.
  gatehouse(0, -5.8, 105, '大塔院寺');
  lions(0, -5.8, 111.74);
  hall({
    x: 0,
    y: -1.72,
    z: 76,
    w: 8.483,
    d: 3.381,
    h: 4.682,
    pass: true,
    bays: 3,
    name: '天王殿',
    bright: true,
  });
  hall({
    x: 0,
    y: 2.36,
    z: 42.77,
    w: 12.641,
    d: 7.277,
    h: 5.031,
    bays: 5,
    name: '大慈延壽寶殿',
    quality: 2,
  });
  hall({ x: 0, y: 2.36, z: -49, w: 16.221, d: 7.728, h: 5.179, upper: true, name: '大藏經閣' });
  whiteStupa(g, m, a);
  hairStupa(g, m, 37, 2.36, -30, 1.41);
  bounds(37, 2.36, -30, 3.18, 3.18, 11.31);
  for (const s of sides) {
    const x = s * 29.3;
    for (const [z, y, next] of [
      [125, -11, -5.8],
      [95, -5.8, -1.72],
      [68, -1.72, 2.36],
    ]) {
      const depth = z === 125 ? 12 : z === 95 ? 9 : 8;
      const w = z === 68 ? 3.221 : 2.751;
      box(m.shale, x, y - 1.383, z - depth / 2, 51.69, 2.743, depth + 0.56);
      for (let j = 0; j < 10; j++) {
        const top = y + ((next - y) * (j + 0.415)) / 10;
        box(m.tower[2], x, top - 3, z - depth * (j + 0.51) * 0.1, 51.69, 5.974, depth * 0.101);
        box(m.edge, x, top + 0.033, z - depth * (j + 0.51) * 0.1, 51.79, 0.156, depth * 0.102);
      }
      if (z !== 68) rail([s * w, y, z], [s * w, next, z - depth], 1.794, 0.934);
    }
    wall(s * 29.7, -5.8, 105, 20.229);
    wall(12 * s, -10.811, 133.89, 8.901, east, 2.591);
    oldTree(g, m, rng, s * 8.391, -11, 151, 1.4, true);
    oldTree(g, m, rng, s * 20.774, -11, 176.074, 1.218);
    wing(s * 30.691, -1.72, 76, 12.723, 4.11, 0, m.adobe);
    wing(s * 47.251, 2.36, 34, 19.891, 5.121, -s * east, m.wine);
    wing(s * 48.31, 2.36, -35, 21.122, 4.76, -s * east, m.adobe);
    wing(s * 32.27, 2.36, 51, 6.286, 4.21, 0, m.wine, 5.72);
    wall(s * 53.623, 2.36, 33, 26.6, east, 3.239);
    wall(s * 53.623, 2.36, -37, 30.2, east, 3.239);
    oldTree(g, m, rng, s * 28, 2.36, 18, 1.679, true);
    oldTree(g, m, rng, s * 30.27, 2.36, -35.241, 1.481, true);
    oldTree(g, m, rng, s * 17.06, 2.36, 52.51, 1.441);
    oldTree(g, m, rng, s * 37.221, 2.36, 39, 1.109, true);
    censer(s * 7.161, 2.36, 28.104, 1.191);
    bounds(s * 7.161, 2.36, 28.104, 1.161, 1.161, 4.127);
    // The forecourt has a pair of raised corner pavilions.
    const u = s * 36.414;
    box(m.adobe, u, 1.932, 94, 13.241, 12.962, 12.998);
    at(u, 8.283, 94, 0, () => {
      for (const side of sides) {
        for (let j = -2; j <= 2; j++) {
          pillar(m.lacquer, j * 2.933, 2.16, side * 5.867, 0.211, 0.19, 4.468, 8);
          if (abs(j) < 2) a.windowBay(j * 2.759, 0, side * 5.199, 2.581, 3.41, 0);
        }
      }
      roof(7.777, 7.519, 4.509, 3.571, { quality: 1, lift: 0.839 });
    });
    bounds(u, -5.8, 94, 7.91, 7.72, 23.797);
  }
  wall(0, 2.36, -65.53, 53.91);
  gatehouse(53.6, 2.36, 0, '東門', false, -east);
  flush('塔院寺 · 鼓楼与庭树');
  // The eastern neighbourhood of Wuye Temple has a compact stage facing
  // the shrine. Its open south end leads to the pedestrian street.
  hall({
    x: 171,
    y: -8,
    z: 81,
    w: 11.294,
    d: 6.189,
    h: 4.938,
    name: '五爺殿',
    bright: true,
    upper: true,
  });
  hall({
    x: 171,
    y: -8,
    z: 119,
    w: 7.993,
    d: 3.877,
    h: 4.016,
    name: '戲臺',
    a: PI,
    pass: true,
    bays: 3,
  });
  for (const s of sides) {
    wing(171 + s * 34, -8, 93, 26, 4.552, -s * east, m.wine);
    oldTree(g, m, rng, 171 + s * 17, -8, 103, 1.461);
    wall(171 + s * 24, -8, 127, 16);
    censer(171 + s * 5.92, -8, 98, 1.21);
    bounds(171 + s * 5.92, -8, 98, 1.378, 1.378, 4.86);
  }
  for (let i = 0; i < 18; i++)
    box(m.edge, 171, -8.123 - 0.166 * i, 129 + i * 0.361, 8.69, 0.183, 0.379);
  k.pennants(151, -2.1, 111, 191, 111, 0.92);
  flush('五爷庙 · 戏台');
}

function bellTower(g, m, a, k) {
  const { at, box, pillar, tube, oval, turn } = g;
  const x = 141,
    y = 3.6,
    z = -3;
  k.gatehouse(x, y, z, '大顯通寺', false, 0, true);
  at(x, y + 6.691, z, 0, () => {
    for (let j = 0; j < 3; j++) {
      const h = j * 3.106,
        d = 5.527 - j * 0.532;
      for (const s of sides)
        for (let i = -2; i <= 2; i++) {
          pillar(m.lacquer, d * i * 0.49, h + 1.61, s * d, 0.192, 0.172, 3.281, 9);
          if (abs(i) < 2) pillar(m.lacquer, s * d, h + 1.61, d * i * 0.49, 0.192, 0.172, 3.281, 9);
        }
      box(m.frame, 0, h, 0, d * 2 + 0.26, 0.379, d * 2 + 0.26);
      if (j < 2) box(m.wine, 0, h + 1.26, 0, d * 1.612, 2.651, d * 1.604);
      a.roof(d + 2.031, d + 2.012, h + 2.878, j === 2 ? 2.948 : 1.666, {
        upper: j === 2,
        quality: 1,
        lift: 0.62,
        hip: 1.21,
      });
      for (let i = 0; i < 4; i++)
        at(0, 0, 0, i * east, () => {
          k.beam(d * 2, h + 2.464, d, 0.928);
          for (let t = -5; t <= 5; t++)
            box(m.vermilion, (d * t) / 5, h + 0.61, d, 0.081, 0.946, 0.099);
          box(m.lacquer, 0, h + 0.911, d, d * 2, 0.104, 0.136);
        });
    }
    turn(
      m.bronze,
      [
        [0.896, 6.323],
        [0.849, 6.616],
        [0.691, 7.203],
        [0.598, 8.321],
        [0.331, 8.447],
        [0.16, 8.738],
        [0.118, 8.928],
      ],
      28,
    );
  });
  a.bounds(x, y, z, 7.561, 7.514, 20.741, 0, true);
  g.flush('显通寺 · 幽冥钟楼');
}

function vault(g, m, a, k) {
  const { at, box, oval, pillar, sheet, tube, flush } = g;
  const x = 141,
    z = -158,
    y = 14.82;
  at(x, y, z, 0, () => {
    for (let row = 0; row < 2; row++) {
      const b = row * 8.306,
        h = row ? 2.48 : 3.69,
        d = row ? 7.336 : 8,
        w = row ? 1.129 : 1.813;
      for (let i = -3; i <= 3; i++) {
        const q = 4.033 * i;
        at(q, b, 0, 0, () => {
          k.tunnel(m.lime, w, h, d);
          if (i !== 0 || row) {
            box(m.lime, 0, h * 0.55, -0.037, 2 * w, h * 1.1, 2 * d - 0.933);
            for (const s of sides)
              at(0, 0, 0, s > 0 ? 0 : PI, () => {
                box(row && i % 2 ? m.frame : m.lacquer, 0, h * 0.5, d - 0.091, w * 2, h, 0.214);
                oval(row && i % 2 ? m.frame : m.lacquer, 0, h, d - 0.039, w, w, 0.134, 0, 23, 8);
                for (let j = -4; j <= 4; j++)
                  box(m.timber, j * w * 0.227, h * 0.51, d + 0.067, 0.032, h, 0.042);
              });
          }
          const top = h + w + 0.529;
          box(m.lime, 0, (7.55 + top) / 2, 0, 4.047, 7.694 - top, 2 * d);
          for (const s of sides)
            box(
              m.lime,
              s * (2.017 + w) * 0.5,
              (h + w + 0.537) * 0.5,
              0,
              2.034 - w,
              h + w + 0.542,
              d * 2,
            );
        });
      }
      for (const s of sides) {
        for (let j = 0; j < 5; j++)
          box(
            j === 3 ? m.worn : m.lime,
            0,
            b + 7.021 + j * 0.211,
            0,
            28.399 + j * 0.412,
            0.222,
            d * 2 + 0.112 + j * 0.293,
          );
        for (let j = -26; j <= 26; j++) {
          box(m.worn, j * 0.518, b + 6.672, s * (d + 0.116), 0.241, 0.518, 0.334);
          if (j % 2 === 1 || j % 2 === -1)
            oval(m.frame, j * 0.518, b + 6.249, s * (d + 0.152), 0.109, 0.113, 0.039, 0, 8, 5);
        }
        if (row === 1)
          for (let j = -17; j <= 17; j++)
            pillar(m.worn, j * 0.794, b + 0.191, s * (d + 0.822), 0.086, 0.092, 0.842, 6);
        box(m.shale, 0, b + 7.943, 0, 30.212, 0.232, d * 2 + 1.638);
      }
    }
    a.roof(15.67, 8.993, 16.138, 3.338, { quality: 2, lift: 0.692 });
    a.sign('無量殿', 0, 6.313, 8.591, 1.11);
    for (const s of sides) {
      a.sign(s === 1 ? '如是我聞' : '法界無量', s * 8.069, 6.089, 8.41, 0.742);
      a.lamp(s * 2.672, 5.526, 8.44, 0.91);
    }
  });
  a.bounds(x, y, z, 15.884, 9.262, 20.613, 0, true);
  for (const s of sides) a.bounds(x + 8.021 * s, y, z, 6.238, 8.41, 16.48);
  flush('无量殿 · 砖券与仿木叠涩');
}

function copper(g, m, a) {
  const { at, box, pillar, turn, oval, tube, flush } = g;
  const x = 141,
    y = 18.56,
    z = -205.5;
  at(x, y, z, 0, () => {
    for (let j = 0; j < 5; j++)
      box(m.weathered, 0, 0.139 * j, 0, 6.397 - j * 0.132, 0.164, 6.41 - 0.131 * j);
    for (let i = 0; i < 4; i++)
      at(0, 0, 0, i * east, () => {
        for (const b of [-1, 1]) {
          pillar(m.gold, b * 2.227, 2.156, 2.237, 0.117, 0.107, 3.028, 12);
          for (let k = 0; k < 8; k++)
            box(m.bright, b * 2.227, 0.989 + k * 0.319, 2.237, 0.242, 0.033, 0.243);
          for (let k = 0; k < 3; k++) {
            const q = b * (0.947 + k * 0.427);
            a.windowBay(q, 0.667, 2.119, 0.483, 2.277, 0, true);
            box(m.darkGold, q, 1.786, 2.281, 0.032, 2.117, 0.036);
          }
        }
        if (i !== 0) a.windowBay(0, 0.646, 2.13, 1.493, 2.593, 1, true);
        box(m.gold, 0, 3.281, 2.212, 4.671, 0.322, 0.291);
        for (let j = -6; j <= 6; j++) a.lintel(j * 0.337, 3.189, 2.167, 0.448, true);
        for (let j = -5; j <= 5; j++) {
          box(m.darkGold, j * 0.391, 4.614, 1.918, 0.375, 1.467, 0.161);
          box(m.gold, j * 0.391, 4.583, 2.028, 0.338, 1.261, 0.139);
          for (let k = 0; k < 3; k++)
            box(m.bright, j * 0.391, 4.148 + k * 0.427, 2.102, 0.144, 0.144, 0.046, PI / 4);
        }
      });
    box(m.gold, 0, 3.536, 0, 4.718, 0.226, 4.68);
    a.roof(3.068, 3.036, 3.711, 1.222, {
      tile: m.gold,
      trim: m.bright,
      quality: 2,
      upper: false,
      lift: 0.416,
    });
    a.roof(2.833, 2.721, 5.551, 1.727, { tile: m.gold, trim: m.bright, quality: 2, lift: 0.743 });
    turn(m.gold, [
      [0.54, 0.662],
      [0.742, 1.011],
      [0.513, 1.241],
      [0.31, 1.293],
      [0.447, 1.427],
      [0.29, 2.063],
      [0.136, 2.121],
    ]);
    oval(m.gold, 0, 2.339, 0, 0.249, 0.319, 0.252);
    oval(m.bronze, 0, 2.521, -0.028, 0.251, 0.148, 0.231);
    oval(m.bright, 0, 1.477, 0.141, 0.554, 0.191, 0.327);
  });
  a.bounds(x, y, z, 3.39, 3.361, 8.411);
  for (const s of sides) {
    const X = x + s * 9.582,
      Z = -200;
    at(X, y, Z, 0, () => {
      box(m.edge, 0, 0.293, 0, 3.79, 0.636, 3.771);
      if (s === 1) {
        turn(
          m.gold,
          [
            [1.251, 0.609],
            [1.329, 0.863],
            [0.841, 1.013],
            [0.927, 1.204],
            [1.292, 1.331],
            [0.914, 1.396],
            [0.798, 2.13],
            [1.269, 2.38],
            [1.378, 3.016],
            [1.262, 3.571],
            [0.551, 4.169],
            [0.673, 4.433],
            [0.791, 4.663],
            [0.253, 7.73],
            [0.804, 7.863],
            [0.833, 8.072],
            [0.151, 8.283],
            [0.073, 8.712],
          ],
          25,
        );
      } else
        for (let j = 0; j < 12; j++) {
          const d = 1.466 - 0.087 * j,
            b = 0.669 + 0.663 * j;
          turn(
            m.gold,
            [
              [d, b],
              [d, b + 0.4],
              [d * 1.133, b + 0.466],
              [d * 1.142, b + 0.563],
              [d * 0.923, b + 0.691],
            ],
            8,
          );
        }
      for (let j = 0; j < 12; j++) {
        const r = 0.81 - j * 0.043;
        if (s === 1)
          turn(
            m.bright,
            [
              [r, 4.71 + 0.236 * j],
              [r, 4.78 + 0.236 * j],
            ],
            18,
          );
      }
    });
    a.bounds(X, y, Z, 2.029, 2.029, 8.927);
  }
  flush('显通寺 · 铜殿与宝塔');
}

export function taihuai(g, m, a, k, rng) {
  const { hall, bounds, censer, pavement, rail } = a;
  const { at, box, pillar, flush } = g;
  for (let i = 0; i < 13; i++) pavement(areas[i], i === 11 ? 7 : 4.04);
  tayuan(g, m, a, k, rng);
  bellTower(g, m, a, k);
  hall({
    x: 141,
    z: -49,
    y: 3.6,
    w: 10.634,
    d: 4.411,
    h: 4.498,
    bays: 5,
    name: '觀音殿',
    pass: true,
    bright: true,
  });
  hall({
    x: 141,
    z: -83,
    y: 7.34,
    w: 12.871,
    d: 5.392,
    h: 5.021,
    bays: 5,
    name: '文殊殿',
    pass: true,
  });
  hall({
    x: 141,
    z: -118,
    y: 11.08,
    w: 19.167,
    d: 9.469,
    h: 6.29,
    bays: 9,
    name: '大雄寶殿',
    upper: true,
    bright: true,
  });
  vault(g, m, a, k);
  copper(g, m, a);
  for (const s of sides) {
    const x = 141 + s * 59;
    for (let i = 4; i <= 8; i++) {
      const [, z0, , z1, y] = areas[i];
      if (i === 4 && s < 0) {
        k.wing(x, y, -32, 19.61, 4.381, -s * east, m.adobe);
        k.wing(x, y, 18, 10.24, 4.381, -s * east, m.adobe);
      } else
        k.wing(x, y, (z0 + z1) / 2, (z1 - z0) * 0.42, 4.381, -s * east, i % 2 ? m.wine : m.adobe);
      oldTree(g, m, rng, 141 + 37 * s, y, (z0 + z1) * 0.5, 1.241, i % 2 === 0);
      const outer = 141 + s * 63.07;
      if (i === 4 && s < 0) {
        k.wall(outer, y, -34, 25.532, east, 3.831, m.wine);
        k.wall(outer, y, 20.371, 11.673, east, 3.831, m.wine);
      } else
        k.wall(outer, y, (z0 + z1) * 0.5, (z1 - z0) * 0.5, east, 3.851, i % 2 ? m.wine : m.shale);
      for (const pos of [z1 - 3.1, z0 + 3.173]) {
        const t = 141 + s * 39.74;
        g.box(m.shale, t, y + 0.386, pos, 5.232, 0.871, 4.773);
        g.box(m.stoneRail, t, y + 0.832, pos, 5.378, 0.185, 4.942);
        for (let j = -3; j <= 3; j++) {
          g.pillar(m.tower[0], t + j * 0.6, y + 1.757, pos, 0.262, 0.131, 1.717, 6);
        }
        if (i === 4) g.box(m.shale, t, y + 2.601, pos, 5.34, 0.239, 1.16);
      }
      if (i > 4) rail([141 + s * 4.137, y, z1], [141 + s * 11.827, y, z1], 2.319, 0.923);
      if (i === 4) k.wall(141 + s * 37.01, y, z1 - 0.836, 26.2);
      if (i === 8) {
        if (s > 0) k.wall(141 + s * 37.01, y, z0 + 0.625, 26.2);
        else {
          k.wall(95.071, y, z0 + 0.625, 17.08);
          k.wall(133.04, y, z0 + 0.625, 13.04);
        }
      }
      if (i === 4) k.wing(141 + s * 32.097, y, 26.111, 14.199, 4.184, PI, m.wine);
      if (i === 6) k.wing(141 + s * 34.931, y, -127.323, 7.263, 3.802, 0, m.adobe);
      if (i > 4) {
        const z2 = areas[i - 1][1],
          e = areas[i - 1][4];
        g.box(m.shale, x - s * 22, y - 2.222, (z1 + z2) / 2, 53.21, 4.141, z2 - z1 + 0.213);
        rail([x - s * 47, y, z1], [x - s * 4, y, z1], 2.731, 0.991);
      }
    }
    censer(141 + s * 8.371, 11.08, -106.1, 1.126);
    bounds(141 + s * 8.371, 11.08, -106.1, 1.221, 1.221, 3.871);
    oldTree(g, m, rng, 141 + s * 22.76, 14.82, -158, 1.516, true);
    oldTree(g, m, rng, 141 + s * 26.21, 3.6, -40, 1.68);
  }
  k.wing(152, 18.56, -222.331, 17.73, 4.361, 0, m.adobe, 5.433);
  at(152, 18.56, -222.331, 0, () => a.sign('藏經閣', 0, 4.066, 5.033, 0.893));
  // The ascent to Lingjiu Peak has free-standing landings for resting.
  k.paifang(10, 63.36, -371, '靈峰勝境', 0, true);
  for (const s of sides) {
    const x = 10 + 34 * s;
    k.retaining(x, 67.44, -383, 10.316, 6.76, 12.711);
    k.wall(x, 66.709, -383, 10.14, 0, 1.747);
    rail([10 + 6 * s, 67.44, -390], [10 + s * 25, 67.44, -390], 2.32);
    k.wall(10 + 42.14 * s, 67.44, -433, 34.612, east, 3.951);
  }
  k.gatehouse(10, 67.44, -398, '菩薩頂', true);
  k.lions(10, 67.44, -390.45);
  for (const s of sides) {
    k.wall(10 + s * 26, 67.44, -398, 15.93, 0, 3.691, m.wine);
    k.wing(10 + s * 36.226, 67.44, -430.129, 22.611, 4.74, -s * east, m.wine, 4.281, m.glaze);
    oldTree(g, m, rng, 10 + s * 21.81, 67.44, -416, 1.71, true);
    oldTree(g, m, rng, 10 + s * 19.034, 63.36, -371, 1.06, true);
    censer(10 + s * 4.7, 67.44, -413, 1.1);
    bounds(10 + s * 4.7, 67.44, -413, 1.081, 1.082, 3.72);
    rail([10 + s * 3.279, 45, -325], [10 + s * 3.279, 63.36, -366], 1.433, 0.941);
    k.wing(10 + s * 21, 63.36, -371, 9.64, 3.109, 0, m.wine, 3.531, m.glaze);
  }
  hall({
    x: 10,
    z: -428,
    y: 67.44,
    w: 13.261,
    d: 7.378,
    h: 5.732,
    upper: true,
    bright: true,
    name: '大雄寶殿',
    tile: m.glaze,
    trim: m.ridgeGold,
  });
  hall({
    x: 10,
    z: -455,
    y: 67.44,
    w: 11.922,
    d: 6.325,
    h: 5.271,
    name: '文殊殿',
    tile: m.glaze,
    trim: m.ridgeGold,
  });
  k.wall(10, 67.44, -467, 42.669, 0, 3.731);
  flush('菩萨顶 · 灵峰胜境');
}
