import * as T from 'three';
// A solid cluster of lobed crowns for ray tracing. In path tracers, distant
// alpha cards accumulate opacity at their crossing planes.
export function canopy(seed, conifer = false) {
  const g = new T.BufferGeometry(),
    p = [],
    rgba = [],
    indices = [];
  const r = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function point(x, y, z, lum, wood = false) {
    p.push(x, y, z);
    rgba.push(lum * (wood ? 0.63 : 0.76), lum * (wood ? 0.296 : 0.89), lum * (wood ? 0.121 : 0.61));
    return p.length / 3 - 1;
  }
  const { cos, sin, PI } = Math;
  // Low-detail trees retain a visible tapered trunk. Each crown is made
  // of staggered radial boughs with uneven shoulders, never a single cone.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 4; i++) {
      const a = 0.5 * PI * i,
        s = j ? 0.009 : 0.024;
      point(s * cos(a), j ? 0.866 : -0.071, s * sin(a), 0.633, true);
      if (j) indices.push(i, i + 4, (i + 1) % 4, (i + 1) % 4, i + 4, ((i + 1) % 4) + 4);
    }
  const count = conifer ? 9 : 8;
  for (let k = 0; k < count; k++) {
    const t = k / (count - 1),
      a = 2.402 * k + 0.43 * r(),
      h = 0.218 + 0.572 * t;
    const d = (conifer ? 0.196 - 0.123 * t : 0.169 - 0.056 * t) * (0.88 + 0.24 * r());
    const x = d * sin(a),
      z = d * cos(a),
      b = conifer ? 0.192 - 0.075 * t : 0.214 - 0.061 * t;
    const top = point(0.41 * x, h + 0.164 + r() * 0.061, 0.41 * z, 1.14);
    const bottom = point(0.53 * x, h - 0.129, 0.53 * z, 0.197);
    const n = conifer ? 5 : 6;
    const base = p.length / 3;
    for (let i = 0; i < n; i++) {
      const q = (2 * PI * i) / n + a,
        rr = b * (0.84 + 0.31 * r());
      point(
        0.67 * x + rr * sin(q),
        h - 0.031 + 0.121 * r(),
        0.67 * z + rr * cos(q),
        0.521 + 0.371 * r(),
      );
      const l = base + i,
        d = base + ((i + 1) % n);
      indices.push(l, d, top, d, l, bottom);
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgba, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function crownMaterial() {
  return new T.MeshStandardMaterial({ name: '林冠', vertexColors: true, roughness: 0.9 });
}

// Foreground fir in unit coordinates. Each needle cluster grows out along
// a lateral branch. Forks have irregular silhouettes seen either from above
// or from the walking path. All surfaces export as indexed geometry.
export function mountainFir(seed) {
  const g = new T.BufferGeometry(),
    pos = [],
    col = [],
    idx = [];
  const rnd = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const { sin, cos, PI } = Math;
  function vertex(x, y, z, shade, bark = false) {
    pos.push(x, y, z);
    if (bark) col.push(0.81 * shade, 0.346 * shade, 0.213 * shade);
    else col.push(0.833 * shade, 1.04 * shade, 0.762 * shade);
    return pos.length / 3 - 1;
  }
  function link(a, b, n) {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      idx.push(a + j, a + k, b + j, a + k, b + k, b + j);
    }
  }
  const drift = 0.037 * (rnd() - 0.5);
  for (let i = 0; i < 5; i++) {
    const y = i * 0.25 - 0.054,
      rad = 0.0218 - 0.0049 * i;
    for (let j = 0; j < 6; j++) {
      const a = (PI * j) / 3;
      vertex(drift * y + rad * sin(a), y, rad * cos(a), 0.42 + 0.34 * rnd(), true);
    }
    if (i) link(6 * (i - 1), 6 * i, 6);
  }
  for (let j = 0; j < 19; j++) {
    const t = j / 19,
      theta = j * 2.403 + 0.527 * rnd(),
      h = 0.219 + 0.683 * t;
    const length = (0.247 - 0.128 * t) * (0.79 + 0.443 * rnd());
    const dx = cos(theta),
      dz = sin(theta);
    const base = vertex(drift * h, h - 0.014, 0, 0.49, true);
    vertex(drift * h, h + 0.014, 0, 0.49, true);
    vertex(drift * h + length * 0.84 * dx, h + 0.037, length * 0.84 * dz, 0.33, true);
    idx.push(base, base + 1, base + 2, base + 2, base + 1, base);
    for (let k = -1; k <= 1; k++) {
      const a = theta + k * (0.506 + 0.192 * rnd()),
        b = cos(a),
        c = sin(a);
      const start = k === 0 ? 0.269 : 0.317 + 0.293 * rnd();
      const s = length * (k === 0 ? 0.794 : 0.587) * (0.811 + 0.215 * rnd());
      const x = drift * h + start * dx * length,
        y = h + 0.036 * start,
        z = dz * length * start;
      const light = 0.692 + 0.459 * t + 0.241 * rnd();
      const root = vertex(x, y, z, light * 0.27);
      for (let i = 0; i < 5; i++) {
        const phi = i * PI * 0.4,
          width = s * (0.198 + 0.348 * rnd()),
          q = 0.37 + 0.349 * rnd();
        const side = cos(phi) * width;
        vertex(
          x + q * b * s - c * side,
          y + (0.076 + sin(phi) * 0.297) * s,
          z + q * c * s + b * side,
          light * (0.91 + 0.32 * sin(phi)),
        );
      }
      const tip = vertex(x + s * b, y + s * (0.172 + 0.56 * rnd()), z + s * c, light * 1.152);
      for (let i = 0; i < 5; i++)
        idx.push(
          root,
          root + 1 + i,
          root + 1 + ((i + 1) % 5),
          tip,
          root + 1 + ((i + 1) % 5),
          root + 1 + i,
        );
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
