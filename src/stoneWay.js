import { main, branch, palace, climb, areaAt, offset, near } from './path.js';
import { levelAt } from './terrain.js';
import { sides, TAU } from './geometry.js';

export function buildRoad(g, m, rng) {
  const { quad, tube, pillar, flush, box } = g;
  let rises = 0;
  for (const lane of main.concat(branch, palace, climb)) {
    const { data, width: w, steps, name } = lane;
    const road = !steps;
    const bridge = lane === branch[1];
    let lastY = data[0].y,
      next = 0,
      anchor;
    const baseDepth = bridge ? 0.567 : 3.15;
    // At tight turns on a paved terrace, an offset wider than the bend
    // radius folds the inside face and inverts one of its triangle normals.
    const widths = new Map();
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1],
        b = data[i],
        dx = b.x - a.x,
        dz = b.z - a.z;
      const curvature = Math.abs(dx * (b.nz - a.nz) - dz * (b.nx - a.nx)) / (dx * dx + dz * dz);
      if (w * curvature > 0.9)
        for (const p of [a, b]) {
          widths.set(p, Math.min(widths.get(p) ?? 1, 0.892 / (curvature * w)));
        }
    }
    const at = (p, x, y) => offset(p, x * (widths.get(p) ?? 1), y - p.y);
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1],
        b = data[i],
        dy = b.y - a.y;
      const bottom = steps ? (a.y + b.y) * 0.5 : a.y,
        top = steps ? bottom : b.y;
      const stone = bridge ? m.stoneRail : road ? m.paving[1] : m.paving[Math.floor(4 * rng())];
      const row = (u, v, y, mat, repeat = 1) => {
        quad(
          mat,
          at(a, u, bottom + y),
          at(b, u, top + y),
          at(b, v, top + y),
          at(a, v, bottom + y),
          repeat,
          (b.d - a.d) * 0.51,
        );
      };
      row(-w, w, 0, stone, 1.26);
      if (bridge) row(w, -w, -baseDepth, m.edge);
      if (steps && Math.abs(dy) > 0.001 && main.includes(lane)) rises++;
      if (Math.abs(bottom - lastY) > 0.00001)
        quad(
          m.edge,
          at(a, -w, lastY - 0.015),
          at(a, w, lastY - 0.015),
          at(a, w, bottom),
          at(a, -w, bottom),
          1.54,
          0.19,
        );
      lastY = top;
      if (steps && Math.abs(dy) > 0.001) {
        const x = 0.58 * ((i % 3) - 1);
        row(x - 0.011, x + 0.011, 0.006, m.frame, 0.031);
      }
      for (const s of sides) {
        quad(
          m.edge,
          at(a, w * s, bottom),
          at(b, w * s, top),
          at(b, w * s, top - baseDepth),
          at(a, w * s, bottom - baseDepth),
          0.38,
          baseDepth * 0.393,
        );
        if (!bridge && (road || i % 3 !== 0))
          row((w - 0.201) * s, (w - 0.027) * s, 0.012, road ? m.stoneRail : m.weathered, 0.21);
      }
      const blocked = !lane.railing || areaAt(a.x, a.z, 0.26);
      if (blocked) anchor = null;
      else if (a.d >= next) {
        const gap = road ? 5.4 : 3.4;
        next = a.d + gap;
        for (const s of sides) {
          const x = (w - 0.161) * s,
            [px, py, pz] = offset(a, x);
          const post = road ? m.base : m.weathered;
          pillar(post, px, py + 0.39, pz, 0.118, 0.089, 1.39, 6);
          pillar(m.stoneRail, px, py + 1.08, pz, 0.125, 0.118, 0.114, 6);
          if (anchor) {
            tube(
              road ? m.timber : m.iron,
              [offset(anchor, x, 0.95), offset(a, x, 0.95)],
              road ? 0.087 : 0.049,
              5,
            );
            if (!road) {
              const mid = offset(a, x, 0.471),
                left = offset(anchor, x, 0.471);
              tube(
                m.bronze,
                [
                  left,
                  [(mid[0] + left[0]) / 2, (mid[1] + left[1]) / 2 - 0.166, (mid[2] + left[2]) / 2],
                  mid,
                ],
                0.023,
                4,
              );
            }
          }
          if (!road && rng() < 0.055) {
            const c = offset(a, x, 1.05);
            tube(
              m.lacquer,
              [
                c,
                [px + s * 0.121, py + 0.862, pz + 0.093],
                [px + s * 0.11, py + 0.511, pz + 0.263],
              ],
              [0.064, 0.044, 0.019],
              5,
            );
          }
        }
        anchor = a;
      }
      if (i % 514 === 0) flush(name + ' · 沿山石道 ' + i);
    }
    flush(name + ' · 石道');
  }
  return rises;
}

// Fractured stone at the edges of paths and below cliff strata.
export function crag(
  g,
  m,
  rng,
  x,
  y,
  z,
  rx,
  h,
  rz,
  material = m.rock,
  segments = 9,
  beds = 6,
  drift = 0,
) {
  const columns = Array.from({ length: segments }, (_, i) => {
    const a = (TAU * (i + 0.24 * rng())) / segments;
    const d = 0.78 + 0.249 * rng();
    return [Math.sin(a) * d, Math.cos(a) * d, 0.81 + rng() * 0.22];
  });
  const rings = Array.from(
    { length: beds + 1 },
    (_, i) => 0.873 + 0.151 * rng() + (i % 2 ? 0.033 : -0.033),
  );
  g.sheet(
    material,
    segments,
    beds + 1,
    (u, v, i, j) => {
      const [a, b, r] = columns[i % segments],
        t = j / (beds + 1);
      if (j > beds) return [x + rx * 0.122, y + h * 0.584, z + drift * 0.93];
      const broken =
        0.095 * Math.sin((j | 1) * 2.244 + u * 12.566) + 0.049 * Math.sin(j * 4.04 + u * 18.849);
      const scale =
        rings[j] * (j === beds ? 0.622 : j === beds - 1 ? 0.904 : 1.075) * (0.98 + broken);
      return [
        x + rx * (a * scale + 0.221 * t - 0.151 * Math.cos(j * 0.834)),
        y +
          h *
            (t * (h > 31 ? 0.923 + 0.271 * (r - 0.923) : r) -
              0.191 +
              (0.031 * a + 0.025 * b) * (h > 31 ? 0.45 : 1) +
              (j === beds ? 0.024 : 0)),
        z + rz * (b * scale + 0.094 * Math.sin(j * 0.613)) + drift * t,
      ];
    },
    Math.max(1, rx * 0.88),
    Math.max(1, h * 0.172),
  );
}

export function vegetation(g, m, rng, height) {
  const trees = [];
  for (const lane of main.concat(branch, climb)) {
    const path = lane.data;
    for (let j = 0; j < lane.length * 0.296; j++) {
      const p = path[Math.floor(rng() * path.length)],
        s = j % 2 ? 1 : -1;
      const [x, , z] = offset(p, s * (lane.width + 1.7 + 10 * rng() ** 2));
      if (areaAt(x, z, 4.8) || (x > 350 && x < 461) || climb.includes(lane)) continue;
      const d = near(x, z);
      if (d && d.d < lane.width + 1.5) continue;
      const y = levelAt(x, z, height),
        k = 0.43 + rng() ** 2 * 2.61;
      if (j % 57 === 0 && (!d || d.d > 9.38))
        trees.push([x, y, z, 1.43 + rng() * 0.58, rng() * TAU]);
      else if (j % 5 <= 1)
        crag(
          g,
          m,
          rng,
          x,
          y - 0.47,
          z,
          k * 0.86,
          1.1 + k * 1.43,
          k * 0.61,
          rng() < 0.46 ? m.edge : m.moss,
          7,
          3,
        );
      else {
        const h = 0.39 + 0.253 * k;
        for (let b = 0; b < 5; b++) {
          const a = rng() * 0.68 + (TAU * b) / 5,
            dx = Math.cos(a),
            dz = Math.sin(a);
          g.sheet(b % 3 ? m.moss : m.shrub, 2, 3, (u, v) => {
            const w = (u - 0.5) * 0.57 * Math.sin(v * 3.14);
            return [
              x + dx * h * v - dz * w,
              y - 0.14 + h * (1.93 * v - 1.38 * v * v) - 0.31 * Math.abs(w),
              z + dz * h * v + dx * w,
            ];
          });
        }
      }
      if (j % 364 === 0) g.flush('沿途 · 岩屑与林下灌木');
    }
    g.flush(lane.name + ' · 石隙');
  }
  return trees;
}
