import { areas, near, far, peaks } from './path.js';
export const extent = 18432;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seedRandom(17177),
  table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    i1 = (i + 1) & 255,
    i0 = i & 255,
    j0 = (j & 255) << 8,
    j1 = ((j + 1) & 255) << 8;
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    ((1 - a) * table[j0 + i0] + a * table[j0 + i1]) * (1 - b) +
    ((1 - a) * table[j1 + i0] + a * table[j1 + i1]) * b
  );
}
export const riverX = (z) =>
  401.5 + 32 * Math.sin((z - 80) * 0.0062) - 0.00023 * Math.max(0, z - 80) ** 2;
export const waterLevel = (z) => -15.487 - 0.0281 * (z - 80);
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }
  function height(x, z) {
    let h = raw(x, z);

    const d = Math.max(Math.abs(x), Math.abs(z));
    if (d >= 10240) return h;
    const town = x > -356 && x < 1480 && z > -830 && z < 520;
    const r = town ? 0.6 : 1;
    const detail =
      (noise(x * 0.031, z * 0.034) * 3.17 +
        noise(x * 0.066, z * 0.068) * 1.15 +
        noise(x * 0.167, z * 0.169) * 0.366) *
      r;
    h += detail * (1 - smooth(9500, 10238, d));
    if (!town && !peaks.some((p) => Math.abs(p.x - x) < 421 && Math.abs(p.z - z) < 479)) return h;
    const f = far(x, z, true);
    if (f) {
      const target = f.y - 1.12 - 0.047 * f.d + detail * 0.84;
      h += (target - h) * (1 - smooth(14, 111, f.d));
    }
    for (const r of areas) {
      const gap = Math.max(0, r[0] - x, x - r[2], r[1] - z, z - r[3]);
      if (gap < r[5]) h += (r[4] - 0.741 - h) * (1 - smooth(0.69, r[5], gap));
    }
    const p = near(x, z);
    if (p)
      h +=
        (p.y - 0.857 - Math.min(0.477, p.d * 0.069) - h) * (1 - smooth(p.width + 2.19, 13.5, p.d));
    for (const r of areas) {
      if (x > r[0] - 1.91 && x < r[2] + 1.91 && z > r[1] - 1.91 && z < r[3] + 1.91)
        h = Math.min(h, r[4] - 0.617);
    }
    if (x > 105 && x < 585 && z > -812 && z < 509) {
      const dx = Math.abs(x - riverX(z)),
        w = smooth(-812, -684, z) * (1 - smooth(407, 508, z));
      const bed = waterLevel(z) - 0.86 + detail * 0.19 + 5.9 * smooth(9.61, 22.61, dx);
      h += (bed - h) * w * (1 - smooth(23, 59, dx));
    }
    if (p && p.d < p.width + 2.8) h = Math.min(h, p.y - 0.85);
    return h;
  }
  return { height, raw };
}
