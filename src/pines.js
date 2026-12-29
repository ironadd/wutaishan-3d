import * as T from 'three';
import { seedRandom } from './height.js';
import { TAU } from './geometry.js';

// A single small spray of needles, drawn from the woody stem towards the tips.
// Each spray is used in several intersecting planes at an actual twig endpoint.
export function sprayMap() {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = 384;
  image.height = 256;
  const ctx = image.getContext('2d'),
    random = seedRandom(19817);
  function line(x, y, X, Y, tint, width) {
    ctx.strokeStyle = tint;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  }
  const colours = ['#5c7846', '#809746', '#94ac4c', '#426a3a', '#344d2b', '#bfd476'];
  for (let i = 0; i < 14; i++) {
    const u = (i + 0.2 * random()) / 13;
    const a = (u - 0.5) * 2.5;
    const x = 192 + Math.sin(a) * (119 + 39 * random()),
      y = 226 - Math.cos(a) * (144 + 40 * random());
    line(192, 248, x, y, '#665b39', 3);
    for (let j = 0; j < 11; j++) {
      const t = 0.24 + j * 0.075,
        side = j % 2 ? 1 : -1;
      const b = a + 0.64 * side * random();
      const xx = 192 + t * (x - 192) + Math.sin(b) * 19,
        yy = 245 + t * (y - 245) - Math.cos(b) * 19;
      line(192 + t * (x - 192), 245 + t * (y - 245), xx, yy, '#364723', 1.6);
      for (let k = 0; k < 17; k++) {
        const len = 11 + random() * 23,
          angle = b + (random() - 0.5) * 3.6;
        const colour = colours[random() < 0.09 ? 5 : Math.floor(random() * 5)];
        line(
          xx,
          yy,
          xx + Math.sin(angle) * len,
          yy - Math.cos(angle) * len,
          colour,
          1.12 + random() * 0.94,
        );
      }
    }
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function needles(random, scene, season) {
  const positions = [],
    normals = [],
    uv = [],
    colors = [],
    indices = [];
  const map = sprayMap();
  const sharp = new T.MeshStandardMaterial({
    name: '山松 · 松针',
    map,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: 0.38,
    roughness: 0.95,
    emissive: 0x101b08,
  });
  function spray(origin, width, length, bearing, slope, tone) {
    const c = Math.cos(bearing),
      s = Math.sin(bearing);
    const start = positions.length / 3;
    const a = Math.sin(slope),
      b = Math.cos(slope);
    for (const [du, dv] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      const side = du * width * 0.5;
      positions.push(
        origin.x + c * side + dv * b * s * length,
        origin.y + dv * a * length,
        origin.z - s * side + dv * b * c * length,
      );
      normals.push(-a * s, b, -a * c);
      uv.push(0.5 + 0.5 * du, dv);
      const lum = Math.min(1 / 0.92, (dv ? 1.02 : 0.67) * tone);
      colors.push(0.86 * lum, 0.92 * lum, 0.78 * lum);
    }
    indices.push(start, start + 2, start + 1, start, start + 3, start + 2);
  }
  function pad(p, r, quality) {
    const count = quality ? 16 : 7;
    for (let i = 0; i < count; i++) {
      const theta = TAU * (i / count + random() * 0.2);
      const d = random() * 0.71 * r;
      const foot = p
        .clone()
        .add(new T.Vector3(Math.sin(theta) * d, (random() - 0.67) * 0.28 * r, Math.cos(theta) * d));
      const tone = 0.77 + random() * 0.44;
      const size = (0.47 + random() * 0.44) * r;
      spray(foot, size, size * 0.71, theta, 0.03 + random() * 0.68, tone);
      spray(foot, size * 0.77, size * 0.51, theta + 0.78, 1.12 + random() * 0.56, tone);
      if (quality) spray(foot, size * 0.62, size * 0.53, theta - 0.4, 0.47 + random() * 0.53, tone);
    }
  }
  function flush() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    const obj = new T.Mesh(geo, sharp);
    obj.name = '山松 · 针叶簇';
    obj.userData.landmark = true;
    obj.castShadow = obj.receiveShadow = true;
    scene.add(obj);
    return () => {
      sharp.color.setScalar(season?.value > 0.5 ? 1.48 : 1);
    };
  }
  return { pad, flush };
}

export function pines(scene, g, m, random, season, positions) {
  const { tube, flush, oval } = g;
  const canopy = needles(random, scene, season);
  function bough(path, radius, size, quality = true) {
    const pts = path.map((p) => new T.Vector3(...p));
    const curve = new T.CatmullRomCurve3(pts);
    const weights = pts.map((_, i) => radius * (1 - (0.93 * i) / (pts.length - 1)));
    tube(m.pineLight, path, weights, quality ? 8 : 5, quality ? 3 : 1);
    const count = quality ? Math.ceil(curve.getLength() * 1.85 + 3) : 3;
    for (let i = 0; i < count; i++) {
      const t = 0.29 + (0.706 * (i + 0.43)) / count;
      const root = curve.getPointAt(t),
        tangent = curve.getTangentAt(t);
      const d = size * (1.17 - 0.35 * t) * (0.73 + random() * 0.52);
      const u = new T.Vector3(-tangent.z, 0.12, tangent.x)
        .normalize()
        .multiplyScalar((i % 2 ? 1 : -1) * d);
      const tip = root.clone().addScaledVector(u, 0.43 + random() * 0.63);
      tip.addScaledVector(tangent, d * 0.48);
      tip.y += d * (0.22 + random() * 0.45);
      const elbow = root.clone().lerp(tip, 0.56);
      elbow.y -= d * 0.16;
      tube(
        m.sap,
        [root.toArray(), elbow.toArray(), tip.toArray()],
        [d * 0.051, d * 0.027, 0.009],
        5,
      );
      const fork = elbow
        .clone()
        .addScaledVector(tangent, -0.18 * d)
        .addScaledVector(u, 0.54);
      fork.y += d * 0.33;
      tube(m.sap, [elbow.toArray(), fork.toArray()], [d * 0.023, 0.006], 4);
      canopy.pad(tip, d * 0.87, quality);
      canopy.pad(fork, d * 0.64, false);
    }
    canopy.pad(pts.at(-1), size, quality);
  }
  function cliffPine(x, h, z, scale, bearing) {
    const shift = (u, v, w) => [
      x + scale * (u * Math.cos(bearing) + w * Math.sin(bearing)),
      h + v * scale,
      z + scale * (w * Math.cos(bearing) - u * Math.sin(bearing)),
    ];
    const trunk = [
      [0, -0.63, 0],
      [0.26, 0.84, 0.18],
      [0.87, 1.86, 0.29],
      [0.79, 2.86, 0.36],
      [1.31, 3.7, 0.24],
    ];
    tube(
      m.pine,
      trunk.map((p) => shift(...p)),
      [0.25, 0.207, 0.149, 0.109, 0.066].map((v) => v * scale),
      7,
      2,
    );
    for (let i = 0; i < 6; i++) {
      const a = i * 2.395,
        dx = (2.25 - i * 0.16) * Math.cos(a),
        dz = (2.12 - i * 0.15) * Math.sin(a);
      const y = 1.78 + i * 0.36,
        k = i * 0.105;
      bough(
        [
          shift(0.8 + k, y, 0.27),
          shift(0.83 + k + dx * 0.54, y + 0.24, 0.26 + dz * 0.58),
          shift(0.83 + k + dx, y + 0.41, 0.24 + dz),
        ],
        0.091 * scale,
        0.78 * scale,
        false,
      );
    }
    canopy.pad(new T.Vector3(...shift(1.23, 4, 0.33)), 1.02 * scale, false);
  }

  for (const [x, h, z, scale, bearing] of positions) cliffPine(x, h, z, scale, bearing);
  flush('山松');
  return canopy.flush();
}
