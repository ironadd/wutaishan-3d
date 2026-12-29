import { areas, areaAt, near, branch, peaks, marks, offset } from './path.js';
import { TAU, sides } from './geometry.js';
import { seedRandom, riverX, waterLevel, noise } from './height.js';
import { east } from './architecture.js';
import { oldTree } from './courtyard.js';
import { hairStupa } from './whiteStupa.js';
import { crag } from './stoneWay.js';
import { levelAt } from './terrain.js';
const { PI, sin, cos, abs, max, min } = Math;

function river(g, m, a, rng) {
  const { sheet, box, at, pillar, tube, flush } = g;
  for (let j = 0; j < 8; j++) {
    const section = (u, v) => {
      const z = 415 - (j + v) * 139.87;
      const x = riverX(z) + (u - 0.5) * 34;
      return [x, waterLevel(z) + 0.044 * noise(0.72 * x, 0.249 * z), z];
    };
    sheet(m.river, 16, 172, section, 6, 13);
    for (let i = 0; i < 217; i++) {
      const v = rng(),
        u = rng(),
        l = 0.003 + 0.028 * rng();
      const [x, y, z] = section(u, v);
      if (i % 3 === 0 && abs(u - 0.5) > 0.14)
        crag(g, m, rng, x, y - 0.52, z, 0.46 + rng(), 0.89 + rng(), 0.71 + rng(), m.edge, 7, 4);
      else
        sheet(m.ripple, 1, 5, (U, V) => {
          const p = section(u + 0.002 * U + 0.004 * sin(7.611 * V), v + l * V);
          p[1] += 0.051;
          return p;
        });
    }
    flush('清水河 · 河床 ' + j);
  }
  const [x, y, z] = marks.bank;
  for (const s of sides) {
    a.rail([x, y, z + s * 3.252], [x + 63, y, z + s * 3.252], 2.181, 1.074);
    for (let j = 0; j < 3; j++) {
      const X = x + 10.5 + j * 21;
      sheet(m.weathered, 34, 1, (u, v) => [
        X + 10.5 * cos(PI * u),
        y - (v ? 0.531 : 5.877 - 4.894 * sin(PI * u)),
        z + s * 3.418,
      ]);
      sheet(m.edge, 36, 1, (u, v) => [
        X + 10.5 * cos(PI * u),
        y - 5.877 + 4.902 * sin(PI * u),
        z + s * 3.437 * v,
      ]);
      for (let k = 0; k < 22; k++) {
        const t = ((k + 0.5) * PI) / 22;
        box(
          m.stoneRail,
          X + 10.478 * cos(t),
          y - 5.691 + 4.941 * sin(t),
          z + s * 3.473,
          1.111,
          0.318,
          0.122,
          Math.atan2(-4.941 * cos(t), 10.478 * sin(t)),
        );
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const X = x + 21 * j;
    box(m.shale, X, y - 7.41, z, 2.023, 6.078, 7.262);
    for (const s of sides) pillar(m.weathered, X, y - 5.841, z + 3.279 * s, 1.183, 0.996, 2.804, 8);
  }
  flush('清水河 · 三孔石桥');
}

function sixSided(g, m, a, x, y, z) {
  const { at, box, turn, pillar, tube, sheet } = g;
  at(x, y, z, 0, () => {
    turn(
      m.edge,
      [
        [6.471, 0],
        [6.471, 0.332],
        [6.374, 0.459],
        [6.374, 0.641],
        [6.557, 0.698],
        [0.013, 0.713],
      ],
      6,
      PI / 6,
    );
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++)
        at(0, 0, 0, (i * PI) / 3, () => {
          const b = j ? 5.392 : 0.71,
            d = j ? 4.213 : 5.112,
            h = j ? 3.34 : 4.591;
          box(m.adobe, 0, b + h * 0.5, d, d * 1.155, h, 0.199);
          for (let k = -1; k <= 1; k++)
            a.windowBay(d * 0.338 * k, b + 0.379, d + 0.154, d * 0.338, h - 0.961, 1);
          pillar(m.vermilion, d * 0.576, b + h * 0.5, d, 0.188, 0.161, h, 9);
          for (let k = -2; k <= 2; k++) a.lintel(d * 0.239 * k, b + h - 0.78, d + 0.213, 0.923);
          if (i === 4 && j === 0)
            a.sign('調御大夫', 0, b + h - 0.886, d + 0.681, 0.716, false, 'blue');
          const point = (u, v) => {
            const w = j ? 1 - v : 1 - v * 0.391;
            const t = u * 2 - 1;
            return [
              t * w * (d + 1.389) * 0.579,
              b + h + v * v * (j ? 3.614 : 1.74) + 0.786 * t ** 6 * (1 - v),
              w * (d + 1.389),
            ];
          };
          sheet(m.tile, 16, 8, point, 3, 2);
          for (let p = 0; p <= 27; p++)
            tube(
              m.cap,
              [point(p / 27, 0), point(p / 27, 0.23), point(p / 27, 0.59), point(p / 27, 1)],
              p === 0 ? 0.115 : 0.062,
              6,
            );
        });
    turn(
      m.gold,
      [
        [0.55, 12.241],
        [0.63, 12.536],
        [0.32, 12.767],
        [0.435, 13.172],
        [0.182, 13.414],
        [0.038, 13.934],
      ],
      14,
    );
  });
  a.bounds(x, y, z, 7.842, 7.891, 14);
  g.flush('黛螺顶 · 六角旃檀殿');
}

function dailuo(g, m, a, k, rng, trees) {
  for (let i = 13; i <= 16; i++) a.pavement(areas[i], i === 16 ? 12 : 4.361);
  k.paifang(505, 5, -39, '大智路', -east);
  k.wing(489, 5, -57, 8.722, 4.449, 0, m.adobe);
  for (const s of sides) oldTree(g, m, rng, 495, 5, -39 + s * 13, 1.374, true);
  a.hall({ x: 686, y: 68, z: -111, w: 7.537, d: 3.734, h: 4.174, bays: 3, name: '善財洞' });
  a.hall({
    x: 858,
    y: 146.4,
    z: -82.11,
    w: 4.584,
    d: 3.487,
    h: 3.551,
    bays: 3,
    quality: 0,
    name: '歇心亭',
  });
  k.paifang(1064, 218.2, -111, '黛螺頂', -east);
  k.lions(1050, 218.2, -111, -east);
  a.hall({
    x: 1083,
    y: 218.2,
    z: -111,
    w: 9.987,
    d: 4.261,
    h: 5.387,
    bays: 3,
    name: '天王殿',
    pass: true,
    a: -east,
  });
  sixSided(g, m, a, 1116, 218.2, -111);
  a.hall({
    x: 1156,
    y: 218.2,
    z: -111,
    w: 13.562,
    d: 6.951,
    h: 5.642,
    bays: 5,
    name: '五方文殊殿',
    upper: true,
    bright: true,
    a: -east,
  });
  a.hall({
    x: 1186,
    y: 218.2,
    z: -111,
    w: 12.55,
    d: 6.84,
    h: 5.542,
    bays: 5,
    name: '大雄寶殿',
    a: -east,
  });
  for (const s of sides) {
    k.wall(1083, 218.2, -111 + s * 28.719, 18.425, east);
    k.wing(1111, 218.2, -111 + s * 39, 21.471, 4.816, s > 0 ? PI : 0, m.adobe);
    k.wing(1168, 218.2, -111 + s * 39, 21.471, 4.816, s > 0 ? PI : 0, m.adobe);
    k.wall(1123, 218.2, -111 + s * 48.729, 78.381);
    oldTree(g, m, rng, 1097, 218.2, -111 + 19 * s, 1.52, true);
    oldTree(g, m, rng, 1133, 218.2, -111 + 23 * s, 1.662);
    oldTree(g, m, rng, 1069, 218.2, -111 + 24 * s, 1.463, true);
    a.censer(1143, 218.2, -111 + 4.71 * s, 0.94);
    a.bounds(1143, 218.2, -111 + 4.71 * s, 1.128, 1.13, 3.4);
    a.rail([1044, 218.2, -111 + s * 4], [1044, 218.2, -111 + s * 46], 2.27);
  }
  k.pennants(1059, 224.21, -104, 1059, -79);
  g.flush('黛螺顶 · 西向山门');
}

function summits(g, m, a, k, rng, height) {
  const { at, box, oval, turn, tube, pillar, sheet, flush, panel } = g;
  const { hall, bounds, pavement, rail, roof, sign } = a;
  for (const [i, p] of peaks.entries()) {
    const { x, y, z, id, name, top, temple } = p;
    const tile = i === 2 ? m.glaze : i === 0 ? m.cap : m.tile,
      wall = i === 2 ? m.orange : i === 3 ? m.wine : m.adobe;
    pavement(areas[17 + i], i === 3 ? 6.91 : 3.56);
    hall({
      x,
      y,
      z: z - 9,
      w: i === 2 ? 16.45 : 12.211,
      d: 7.303,
      h: i === 1 ? 6.729 : 5.661,
      name: temple,
      tile,
      trim: i === 2 ? m.ridgeGold : m.cap,
      upper: i === 1 || i === 2,
      bright: true,
    });
    for (const s of sides) {
      k.wing(
        x + s * 44,
        y,
        z - 1,
        i === 0 ? 21 : 24,
        5.531,
        -s * east,
        wall,
        i === 2 ? 6.723 : 4.86,
        tile,
      );
      k.wall(x + s * 50, y, z - 1, 42.96, east, 2.929, wall);
      k.wall(x + s * 30, y, z + 39, 20, 0, 3.379, wall);
      if (i === 3 || i === 0) hairStupa(g, m, x + s * 15.91, y, z + 18.17, i === 3 ? 1.631 : 1.218);
      else {
        a.censer(x + s * 7.693, y, z + 9.672, 1.243);
        bounds(x + s * 7.693, y, z + 9.672, 1.197, 1.197, 4.1);
      }
      if (i === 3 || i === 0) bounds(x + s * 15.91, y, z + 18.17, 3.27, 3.27, 12.671);
      if (i === 4) oldTree(g, m, rng, x + s * 26.71, y, z + 19.56, 1.42, true);
    }
    k.wing(x, y, z - 36, 28.171, 5.25, 0, wall, 4.81, tile);
    if (i === 0 || i === 4) k.paifang(x, y, z + 39, top, 0, i === 0);
    else a.arch(x, y, z + 39, 0, top, 5.677, 2.329, wall, i === 2 ? 1 : 0);
    if (i === 1 || i === 2) {
      at(x + 24.72, y, z + 0.457, 0, () => {
        for (let j = 0; j < 7; j++) {
          const q = 4.07 - 0.31 * j,
            b = j * 2.763;
          turn(
            m.tower[2],
            [
              [q, b],
              [q, b + 2.329],
              [q + 0.334, b + 2.419],
              [q + 0.431, b + 2.546],
              [q + 0.417, b + 2.671],
              [q - 0.311, b + 2.766],
            ],
            8,
            PI / 8,
          );
          for (let v = 0; v < 8; v++)
            at(0, b, 0, (v * PI) / 4, () => box(m.frame, 0, 1.204, q * 0.93, 0.886, 1.613, 0.092));
        }
        turn(
          m.gold,
          [
            [1.87, 19.31],
            [1.798, 19.562],
            [0.449, 20.817],
            [0.632, 21.443],
            [0.172, 22.664],
          ],
          16,
        );
      });
      bounds(x + 24.72, y, z, 4.58, 4.58, 22.81);
    }
    // Prayer streamers are individual pieces of cloth following a catenary.
    for (let j = 0; j < 4; j++) {
      const X = x - 42 + j * 9.411;
      pillar(m.timber, X, y + 3.061, z + 24, 0.096, 0.062, 6.23, 8);
      if (j !== 0) k.pennants(X - 9.411, y + 5.691, z + 24, X, z + 24, 0.69);
    }
    at(x - 8.21, y, z + 46.2, 0, () => {
      box(m.rock, 0, 0.443, 0, 3.381, 1.058, 1.29);
      box(m.edge, 0, 1.596, 0, 3.171, 1.587, 0.881);
      panel(m.lettering(name + top, 'rock'), 0, 1.813, 0.46, 2.794, 0.731);
      panel(m.lettering(1700 + y + '米', 'rock'), 0, 1.127, 0.463, 1.936, 0.394);
    });
    bounds(x - 8.21, y, z + 46.2, 1.71, 0.719, 2.51);
    // Alpine turf, thin quartz fragments and low cairns. No pine forest on
    // the high open terraces. All clumps are anchored to terrain triangles.
    for (let j = 0; j < 1060; j++) {
      const X = x - 165 + rng() * 310,
        Z = z - 133 + rng() * 344;
      if (areaAt(X, Z, 1)) continue;
      const q = near(X, Z);
      if (q && q.d < q.width + 2.29) continue;
      const yy = levelAt(X, Z, height),
        b = rng();
      if (b < 0.181) {
        const r = 0.362 + 0.67 * rng();
        crag(g, m, rng, X, yy - 0.293, Z, r, 1.04 * r + 0.51, 0.81 * r, m.weathered, 7, 3);
      } else
        for (let j = 0; j < 3; j++) {
          const f = j * 2.071 + X * 0.79,
            d = 0.59 + rng();
          sheet(m.leaves[(rng() * 6) | 0], 1, 2, (u, v) => [
            X + sin(f) * v * d + (u - 0.5) * 0.52,
            yy - 0.21 + (v * 1.43 - v * v) * d,
            Z + cos(f) * v * d + (u - 0.5) * 0.51,
          ]);
        }
    }
    flush(name + ' · ' + temple + '与高山草甸');
  }
}

export function terraces(g, m, a, k, rng, height, trees) {
  river(g, m, a, rng);
  dailuo(g, m, a, k, rng, trees);
  summits(g, m, a, k, rng, height);
}
