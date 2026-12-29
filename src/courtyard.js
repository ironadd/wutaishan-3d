import { sides, TAU } from './geometry.js';
import { seedRandom } from './height.js';
import { east } from './architecture.js';
const { sin, cos, PI } = Math;
// A deciduous tree has a few heavy, asymmetrical scaffold branches. Split
// these twice and use small, irregular lenticular sprays around the twigs.
export function oldTree(g, m, rng, x, y, z, size = 1, cypress = false) {
  const { at, tube, sheet } = g;
  const twig = seedRandom((x * 28171 + z * 347.7) | 0),
    fine = Math.abs(x) < 60 || Math.abs(x - 141) < 53;
  at(
    x,
    y,
    z,
    TAU * rng(),
    () => {
      const lean = 0.32 + rng() * 0.91,
        height = cypress ? 10.6 : 8.1;
      tube(
        m.pine,
        [
          [0, -0.68, 0],
          [0, 0.31, 0],
          [-0.11, 1.92, 0.05],
          [0.13, 3.3, 0.17],
          [0.11 * lean, 4.4, 0.18],
          [0.69 * lean, 6.44, 0],
          [lean, height, 0.32],
        ],
        [0.56, 0.41, 0.329, 0.283, 0.225, 0.17, 0.086],
        9,
        2,
      );
      for (let j = 0; j < 6; j++) {
        const a = (TAU * j) / 6;
        tube(
          m.pine,
          [
            [0.09 * cos(a), 0.93, 0.09 * sin(a)],
            [0.46 * cos(a), 0.047, 0.46 * sin(a)],
            [1.31 * cos(a + 0.23), -0.082, 1.31 * sin(a + 0.23)],
          ],
          [0.19, 0.17, 0.054],
          5,
        );
      }
      function spray(x, y, z, r) {
        const turn = rng() * 0.23;
        const offsets = Array.from({ length: 8 }, () => 0.73 + 0.48 * rng());
        // The woody skeleton reaches each curved leaf spray. Different bearings
        // and elevations preserve volume from inside the canopy and at ground level.
        const count = fine ? 18 : 11;
        for (let j = 0; j < count; j++) {
          const a = j * 2.398 + twig() * 0.241 + turn,
            b = (j % 3) * 0.512 + twig() * 0.84 - 0.611;
          const leng = r * offsets[j % 8] * (0.769 + 0.43 * twig()),
            width = leng * (0.602 + 0.373 * twig());
          const dx = sin(a),
            dz = cos(a);
          const orient = 0.45 + twig() * 0.91;
          const point = (u, v) => {
            const side = (u - 0.5) * width * (0.68 + 0.36 * v);
            return [
              x + dx * leng * cos(b) * v + dz * side * cos(orient),
              y + leng * (v * sin(b) + 0.52 * v * (1 - v)) + side * sin(orient),
              z + dz * leng * cos(b) * v - dx * side * cos(orient),
            ];
          };
          sheet(m.brush, 1, 2, point);
          if (fine && j % 2 === 0)
            tube(
              m.pineLight,
              [[x, y, z], point(0.51, 0.325), point(0.43, 0.697)],
              [0.031, 0.021, 0.008],
              4,
            );
        }
      }
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4 + rng() * 0.72,
          k = i / 11;
        const d = (cypress ? 1.83 : 3.72) * (1 - 0.56 * k) * (0.8 + 0.41 * rng());
        const h = (cypress ? 2.17 : 3.11) + k * (height - 3.13);
        const X = d * cos(a),
          Z = d * sin(a),
          b = height * k * 0.07 * lean;
        tube(
          m.pine,
          [
            [b, h, 0.1],
            [b + 0.26 * X, h + 0.4, 0.26 * Z],
            [b + 0.67 * X, h + 0.73, 0.59 * Z],
            [b + X, h + 1.37, Z],
          ],
          [0.139, 0.133, 0.083, 0.046],
          6,
        );
        for (const s of [-1, 0, 1]) {
          const x1 = b + X + s * 0.28 * Z,
            z1 = Z - s * 0.28 * X,
            y1 = h + 1.59 + rng();
          tube(
            m.sap,
            [
              [b + 0.64 * X, h + 0.73, 0.59 * Z],
              [x1, y1, z1],
            ],
            [0.061, 0.02],
            5,
          );
          spray(x1, y1, z1, (cypress ? 0.93 : 1.24) * (0.94 + 0.46 * rng()));
        }
      }
      spray(lean, height + 1.13, 0.29, cypress ? 1.19 : 1.83);
    },
    size,
  );
}

// Seated stone guardian. Ruffled mane, brows and jaws are separate masses.
export function lion(g, m, x, y, z, s) {
  const { at, box, oval, tube, pillar } = g;
  at(x, y, z, -s * 0.07, () => {
    for (const [w, b, h, stone] of [
      [1.37, 0.1, 0.21, m.edge],
      [1.26, 0.27, 0.147, m.stoneRail],
      [1.16, 0.67, 0.739, m.weathered],
      [1.27, 1.08, 0.112, m.stoneRail],
      [1.42, 1.213, 0.168, m.edge],
      [1.295, 1.356, 0.142, m.weathered],
    ])
      box(stone, 0, b, 0, w, h, w * 1.16);
    for (let i = 0; i < 4; i++)
      at(0, 0, 0, east * i, () => {
        box(m.edge, 0, 0.68, 0.698, 0.887, 0.53, 0.039);
        box(m.weathered, 0, 0.68, 0.729, 0.781, 0.414, 0.046);
        for (let j = -3; j <= 3; j++)
          oval(
            m.stoneRail,
            j * 0.117,
            0.67 + 0.082 * sin(j * 1.77),
            0.761,
            0.068,
            0.115,
            0.025,
            j * 0.32,
            7,
            4,
          );
      });
    oval(m.weathered, 0, 1.871, -0.182, 0.466, 0.588, 0.574);
    oval(m.weathered, 0, 2.237, 0.117, 0.425, 0.636, 0.432);
    oval(m.stoneRail, 0, 2.814, 0.219, 0.458, 0.456, 0.417);
    oval(m.edge, 0, 2.662, 0.55, 0.325, 0.164, 0.155);
    oval(m.weathered, 0, 2.568, 0.488, 0.326, 0.106, 0.192);
    for (const k of sides) {
      oval(m.weathered, k * 0.347, 1.723, -0.18, 0.199, 0.313, 0.455, k * 0.25);
      tube(
        m.stoneRail,
        [
          [k * 0.335, 2.35, 0.22],
          [k * 0.274, 1.899, 0.423],
          [k * 0.304, 1.584, 0.458],
        ],
        [0.145, 0.126, 0.121],
        8,
      );
      oval(m.stoneRail, k * 0.303, 1.552, 0.572, 0.166, 0.115, 0.174);
      for (let i = -1; i <= 1; i++)
        oval(m.weathered, k * 0.304 + 0.076 * i, 1.514, 0.703, 0.047, 0.089, 0.088);
      oval(m.weathered, k * 0.16, 2.817, 0.581, 0.193, 0.115, 0.151, k * 0.16);
      oval(m.base, k * 0.204, 2.948, 0.532, 0.084, 0.095, 0.081);
      oval(m.stoneRail, k * 0.213, 3.004, 0.556, 0.174, 0.065, 0.099, k * 0.34);
      oval(m.weathered, k * 0.421, 3.01, 0.222, 0.111, 0.129, 0.079, k * 0.42);
      oval(m.stoneRail, k * 0.089, 2.69, 0.683, 0.058, 0.083, 0.035);
    }
    oval(m.base, 0, 2.846, 0.725, 0.136, 0.086, 0.079);
    for (let i = 0; i < 36; i++) {
      const a = (i % 12) * 0.451 + 0.66,
        b = ((i / 12) | 0) * 0.211,
        r = 0.436 - 0.55 * (b - 0.241) ** 2;
      oval(m.weathered, sin(a) * r, 2.608 + b, 0.198 + r * cos(a), 0.105, 0.126, 0.111, 0, 7, 5);
    }
    for (let i = 0; i < 9; i++)
      oval(m.weathered, (i - 4) * 0.084, 3.166 - 0.024 * (i - 4) ** 2, 0.384, 0.096, 0.112, 0.081);
    oval(m.stoneRail, -s * 0.218, 1.592, 0.683, 0.174, 0.163, 0.16);
  });
}
