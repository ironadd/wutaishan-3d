import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { addFlora } from '../src/flora.js';
import { near } from '../src/path.js';
import * as T from 'three';
import { createHeight, seedRandom } from '../src/height.js';
import { buildLandmarks } from '../src/landmarks.js';
import { navigation } from '../src/navigation.js';
import { sideStep, waypoints } from '../src/itinerary.js';
import { buildTerrain, levelAt } from '../src/terrain.js';

const dem = readFileSync(new URL('../public/terrain.bin', import.meta.url));
const data = dem.buffer.slice(dem.byteOffset, dem.byteOffset + dem.byteLength);
const { height, raw } = createHeight(data);
const scene = new T.Scene(),
  season = { value: 0 };
const site = buildLandmarks({ scene, height, season, random: seedRandom(3058) });
scene.updateMatrixWorld(true);
const paths = site.trails.map((t) => navigation({ ...site, walk: t.walk, height }));
const cameraNav = paths[0];

test('Mount Wutai elevations, main walk profile and White Stupa measurements', () => {
  assert.equal(dem.length, 1537 * 1537 * 2);
  assert.throws(() => createHeight(data.slice(2)));
  assert.ok(Math.abs(raw(0, 0) - 4) < 2);
  assert.equal(site.steps, 455);
  assert.deepEqual(site.dimensions, { plinth: 31.5, height: 56.4, wheels: 13, panels: 36 });
  assert.ok(Math.abs(paths[0].length - 1077.718374964751) < 0.015);
  let gain = 0;
  for (let i = 1; i < site.walk.length; i++)
    gain += Math.max(0, site.walk[i][1] - site.walk[i - 1][1]);
  assert.ok(Math.abs(gain - 78.44) < 0.001);
  assert.equal(paths.length, 10);
});

test('Waypoints follow the walks, branch ends meet and five-centimetre clearance holds', () => {
  const margins = [];
  for (let i = 0; i < paths.length; i++) {
    const path = paths[i],
      trail = site.trails[i],
      markers = waypoints(trail);
    assert.equal(markers.length, trail.stops.length);
    markers.forEach((marker, j) => {
      assert.equal(marker.name, trail.stops[j][0]);
      if (j > 0) assert.ok(marker.t > markers[j - 1].t);
    });
    let margin = Infinity;
    for (let j = 0; j <= Math.ceil(path.length * 20); j++) {
      const d = Math.min(path.length, j / 20);
      for (const lateral of [-0.68, 0, 0.68]) {
        const p = sideStep(path, d, lateral, path.footing(d));
        const clearance = p.y + 1.68 - path.clearance(p.x, p.z);
        margin = Math.min(margin, clearance);
        if (clearance < 0) assert.fail('Obstruction on ' + trail.name + ' near ' + p.toArray());
        if (j % 8 === 0 && levelAt(p.x, p.z, height) > p.y + 0.095)
          assert.fail('Exposed terrain at ' + p.toArray());
      }
    }
    margins.push([trail.name, path.length.toFixed(2), margin.toFixed(3)]);
  }
  for (const i of [1, 2, 3, 4]) {
    const p = paths[i].footing(0);
    assert.ok(site.walk.some(([x, y, z]) => Math.hypot(x - p.x, y - p.y, z - p.z) < 0.02));
  }
  console.info('Lengths and minimum margins (metres)', margins);
});

test('Portrait and landscape camera transfers clear the terrain and temple roofs', () => {
  assert.equal(new Set(site.views.map((v) => v.id)).size, 27);
  let worst = 0,
    count = 0;
  const p = new T.Vector3(),
    q = new T.Vector3();
  for (const aspect of [16 / 9, 9 / 20]) {
    const views = site.views.map((v) => {
      const eye = new T.Vector3(...v.eye),
        target = new T.Vector3(...v.target);
      if (
        aspect < 0.95 &&
        !['wheels', 'bells', 'vault', 'front', 'monks', 'bronze', 'silk'].includes(v.id)
      ) {
        eye
          .sub(target)
          .multiplyScalar(Math.min(1.65, (0.95 / aspect) ** 0.73))
          .add(target);
      }
      if (aspect > 1)
        assert.ok(eye.y >= cameraNav.clearance(eye.x, eye.z), v.name + ' is inside an obstacle');
      return cameraNav.raise(eye);
    });
    for (const a of views)
      for (const b of views) {
        if (a === b) continue;
        const fly = cameraNav.fly(a, b),
          distance = Math.max(24, a.distanceTo(b));
        assert.ok(fly(0, p).distanceTo(a) < 0.002);
        for (let i = 1; i <= 400; i++) {
          q.copy(p);
          fly(i / 400, p);
          worst = Math.max(worst, p.distanceTo(q) / distance);
          assert.ok(p.y >= cameraNav.clearance(p.x, p.z));
        }
        assert.ok(p.distanceTo(b) < 0.002);
        count++;
      }
  }
  console.info('Flights', count, 'largest relative camera step', worst.toFixed(5));
  assert.ok(worst < 0.055);
});

test('No stone, timber, roof, overhang or branch touches the head and torso', () => {
  const cells = new Map(),
    key = (x, z) => x + 16384 * z;
  const put = (p) => {
    const id = key(Math.floor(p.x / 2), Math.floor(p.z / 2));
    if (!cells.has(id)) cells.set(id, []);
    cells.get(id).push(p);
  };
  // The remaining two routes concatenate subsections of these eight.
  for (const i of [0, 1, 2, 5, 6, 7, 8, 9]) {
    const path = paths[i];
    for (let j = 0; j <= Math.ceil(path.length * 5); j++) {
      const d = Math.min(path.length, j / 5),
        p = path.footing(d);
      for (const s of [-0.75, 0, 0.75]) {
        const t = sideStep(path, d, s, p.clone());
        t.y += 1.68;
        put(t);
        const chest = t.clone();
        chest.y -= 0.83;
        put(chest);
      }
    }
  }
  for (const view of site.views) put(new T.Vector3(...view.eye));
  const hits = new Set(),
    triangle = new T.Triangle(),
    target = new T.Vector3(),
    eps = 0.275;
  scene.traverse((mesh) => {
    if (!mesh.isMesh || mesh.userData.terrain) return;
    const pos = mesh.geometry.attributes.position,
      index = mesh.geometry.index;
    for (let t = 0; t < index.count; t += 3) {
      const { a, b, c } = triangle;
      a.fromBufferAttribute(pos, index.getX(t));
      b.fromBufferAttribute(pos, index.getX(t + 1));
      c.fromBufferAttribute(pos, index.getX(t + 2));
      const x0 = Math.floor((Math.min(a.x, b.x, c.x) - eps) / 2),
        x1 = Math.floor((Math.max(a.x, b.x, c.x) + eps) / 2);
      const z0 = Math.floor((Math.min(a.z, b.z, c.z) - eps) / 2),
        z1 = Math.floor((Math.max(a.z, b.z, c.z) + eps) / 2);
      const y0 = Math.min(a.y, b.y, c.y) - eps,
        y1 = Math.max(a.y, b.y, c.y) + eps;
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++) {
          const points = cells.get(key(x, z));
          if (!points) continue;
          for (const p of points)
            if (
              p.y >= y0 &&
              p.y <= y1 &&
              triangle.closestPointToPoint(p, target).distanceTo(p) < eps
            ) {
              if (hits.size < 16) hits.add(mesh.name + ' at ' + p.toArray().map(Math.round));
            }
        }
    }
  });
  assert.equal(hits.size, 0, [...hits].join(' / '));
});

test('Tight courtyard turns preserve the winding of both stone path triangles', () => {
  const tri = new T.Triangle(),
    n = new T.Vector3(),
    face = new T.Vector3();
  let count = 0;
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.name.includes('石道')) return;
    const {
      attributes: { position, normal },
      index,
    } = mesh.geometry;
    for (let j = 0; j < index.count; j += 3) {
      tri.a.fromBufferAttribute(position, index.getX(j));
      tri.b.fromBufferAttribute(position, index.getX(j + 1));
      tri.c.fromBufferAttribute(position, index.getX(j + 2));
      n.fromBufferAttribute(normal, index.getX(j));
      tri.getNormal(face);
      assert.ok(face.dot(n) >= 0, mesh.name + ' at ' + tri.a.toArray());
      count++;
    }
  });
  assert.ok(count > 20000);
});

test('All vertices and material attributes are finite and every index is in range', () => {
  const stats = buildTerrain({
    scene,
    height,
    raw,
    season,
    stone: new T.Texture(),
    shade: new T.Texture(),
    lightMask: { value: new T.Vector3(1, 0, 0) },
  });
  assert.ok(stats.triangles > 500000);
  let total = 0;
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { attributes, index } = mesh.geometry;
    for (const attr of Object.values(attributes))
      assert.ok(attr.array.every(Number.isFinite), mesh.name + ' nonfinite');
    assert.ok(
      index.array.every((i) => i < attributes.position.count),
      mesh.name,
    );
    assert.equal(index.count % 3, 0);
    total += index.count / 3;
  });
  console.info(
    'Terrain',
    stats.triangles,
    'landmarks',
    total - stats.triangles,
    'draws',
    scene.children.length,
  );
});

test('Tree crowns stay clear of the walking corridor and the foreground has physical branches', () => {
  const plants = new T.Scene();
  globalThis.document = { createElement: () => createCanvas(1, 1) };
  try {
    addFlora(plants, height);
  } finally {
    delete globalThis.document;
  }
  const m = new T.Matrix4();
  let count = 0;
  plants.traverse((o) => {
    if (!o.isInstancedMesh) return;
    if (o.name.startsWith('山林近景')) count += o.count;
    for (let j = 0; j < o.count; j++) {
      o.getMatrixAt(j, m);
      const a = m.elements,
        foot = near(a[12], a[14]);
      if (foot) assert.ok(foot.d > foot.width + 2.78, 'Tree in the walking path');
      const d = Math.hypot(a[12], a[14]);
      if (d < 61) assert.ok(o.name.startsWith('山林近景'));
      assert.ok(a[13] <= levelAt(a[12], a[14], height) + 0.02, 'Floating root');
    }
  });
  console.info('Nearby branch and foliage meshes', count);
  assert.ok(count >= 440);
});
