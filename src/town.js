import { near, areaAt } from './path.js';
import { riverX, seedRandom } from './height.js';
import { sides } from './geometry.js';
import { east } from './architecture.js';
import { oldTree } from './courtyard.js';
const { cos, sin, abs, PI, min, max } = Math;
function lots() {
  const list = [],
    rng = seedRandom(18031);
  // Group houses around real yards. Narrower plots grow on the steeper
  // western side of the valley, away from the temple compound walls.
  for (let j = 0; j < 46; j++)
    for (let i = 0; i < 20; i++) {
      const x = -206 + i * 27 + 3.1 * rng() + (Math.floor(j / 5) % 2) * 8,
        z = -475 + j * 20.91 + 2.31 * rng();
      if (
        rng() < 0.163 ||
        areaAt(x, z, 16.18) ||
        near(x, z) ||
        x > riverX(z) - 43 ||
        (x < -78 && z < -254) ||
        (x > -64 && x < 80 && z > 154 && z < 241) ||
        (x < 88 && z < -275) ||
        (x > -170 && x < -96 && z > -99 && z < 25) ||
        (x < -117 && z > 154) ||
        (x < -67 && z < 30 && rng() < 0.392)
      )
        continue;
      const w = 10 + rng() * 1.763,
        d = 8.09 + rng() * 0.681,
        h = 3.011 + 1.04 * rng();
      list.push({ x, z, w, d, h, c: Math.floor(rng() * 8) });
    }
  return list;
}
const blocks = lots(),
  grid = new Set();
export function houseAt(x, z) {
  return grid.has(Math.floor(x / 5) + 2048 * Math.floor(z / 5));
}

export function township(g, m, a, k, height, rng) {
  const { at, box, sheet, tube, pillar, flush } = g;
  grid.clear();
  function cottage(x, z, w, d, base, h, paint, angle = 0, tiers = 1) {
    const top = base + h * tiers;
    at(x, 0, z, angle, () => {
      box(paint, 0, (top + base) / 2, 0, w * 2, top - base, d * 2);
      box(m.shale, 0, base + 0.285, 0, w * 2 + 0.12, 0.602, d * 2 + 0.15);
      for (const s of sides) {
        const point = (u, v) => [
          s * (u * 2 - 1) * (w + 0.731 - min(1.951, w * 0.56) * v),
          top + 0.07 + min(2.618, d * 0.52) * v * (0.611 + 0.389 * v) + 0.328 * (2 * u - 1) ** 6,
          s * (d + 0.829) * (1 - v),
        ];
        sheet(m.tile, 4, 3, point, 5, 3);
        sheet(
          m.cap,
          1,
          3,
          (u, v) => {
            const p = point(1, v);
            p[2] *= 2 * u - 1;
            return p;
          },
          3,
          2,
        );
        box(m.frame, 0, top - 0.071, s * (d + 0.419), 2 * w + 1.1, 0.236, 0.631);
        for (let j = 0; j < tiers; j++) {
          for (let n = -2; n <= 2; n++) {
            const y = base + j * h + h * 0.48,
              t = w * n * 0.37;
            box(m.frame, t, y, s * (d + 0.071), w * 0.299, h * 0.552, 0.151);
            if (n !== 0) box(m.shade, t, y + 0.09, s * (d + 0.16), w * 0.234, h * 0.444, 0.058);
          }
          for (let n = -1; n <= 1; n += 2)
            box(
              m.frame,
              s * (w + 0.041),
              base + j * h + h * 0.49,
              n * d * 0.49,
              0.131,
              h * 0.448,
              d * 0.39,
            );
        }
      }
      box(m.cap, 0, top + 0.126 + min(2.618, d * 0.52), 0, w * 2 - 1.248, 0.244, 0.332);
    });
  }
  for (const [i, { x, z, w, d, h, c }] of blocks.entries()) {
    const y = height(x, z),
      v = [];
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) v.push(height(x + a * w, z + b * d));
    const relief = max(...v) - min(...v);
    if (relief > 8.75) continue;
    for (let j = Math.floor((z - d - 0.5) / 5); j <= Math.floor((z + d + 0.5) / 5); j++)
      for (let i = Math.floor((x - w - 1) / 5); i <= Math.floor((x + w + 1) / 5); i++)
        grid.add(i + 2048 * j);
    const base = max(y + 0.543, max(...v) - 0.461),
      floor = min(...v) - 5.551;
    const paint = [m.plaster, m.wine, m.worn, m.shale, m.lime, m.weathered, m.wine, m.adobe][c];
    const tiers = c % 3 === 0 ? 2 : 1;
    box(m.shale, x, (base + floor) * 0.5, z, 2 * w, base - floor, d * 2);
    box(m.edge, x, base - 0.034, z, 2 * w + 0.21, 0.281, d * 2 + 0.213);
    if (relief > 3.52)
      for (const k of [1.13, 2.39, 3.65])
        box(m.base, x, base - k, z, 2 * w + 0.086, 0.122, d * 2 + 0.092);
    cottage(x, z - d + 4.163, w - 0.533, 3.401, base, h, paint, 0, tiers);
    // Short side wings, an enclosing wall and a sheltered entrance.
    for (const sign of sides) {
      box(m.shale, x + sign * w, base + 1.183, z + 3.67, 0.336, 2.333, 9.751);
      box(m.tile, x + sign * w, base + 2.361, z + 3.67, 0.532, 0.26, 9.771);
      box(paint, x + sign * (w + 0.964) * 0.5, base + 1.183, z + d, w - 0.964, 2.344, 0.387);
      box(m.cap, x + sign * (w + 0.964) * 0.5, base + 2.354, z + d, w - 0.941, 0.214, 0.572);
      if (c % 2 === (sign === 1 ? 1 : 0) || c === 4)
        cottage(
          x + sign * (w - 3.051),
          z + 3.516,
          3.446,
          2.582,
          base,
          3.229,
          c % 2 ? m.plaster : m.worn,
          -sign * east,
        );
    }
    box(m.frame, x, base + 1.201, z + d, 2, 2.341, 0.273);
    box(m.cap, x, base + 2.541, z + d, 3.593, 0.291, 1.631);
    a.bounds(x, base, z, w + 0.61, d + 1.13, tiers * h + 2.47);
    if (i % 61 === 0) flush('台怀民居 ' + i);
  }
  const xx = [34, 62, 89, 118];
  for (const x of xx) {
    k.wing(x, -11, 187, 12.929, 4.661, PI, m.wine, 4.281);
    for (let j = -2; j <= 2; j++) a.lamp(x + 4.531 * j, -7.758, 181.352, 0.87);
  }
  k.wing(222, -11, 192, 11.829, 5.192, PI, m.wine);
  for (const x of [113, 162, 206]) oldTree(g, m, rng, x, -11, 178.31, 1.142, true);
  for (const [x, z] of [
    [329, 54],
    [334, 107],
    [462, 121],
    [506, 69],
    [305, -44],
  ]) {
    const y = height(x, z);
    oldTree(g, m, rng, x, y, z, 1.59, true);
  }
  flush('台怀镇 · 街市');
}
