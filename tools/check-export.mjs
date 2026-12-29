// Run after export. Validate the binary actually used by Blender and glTF
// viewers, including joins across primitives, materials and adaptive tiles.
import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
const bytes = await readFile(new URL('../exports/wutaishan-3d.glb', import.meta.url));
assert.equal(bytes.subarray(0, 4).toString(), 'glTF');
assert.equal(bytes.readUInt32LE(4), 2);
assert.equal(bytes.readUInt32LE(8), bytes.length);
const length = bytes.readUInt32LE(12);
const data = JSON.parse(bytes.toString('utf8', 20, 20 + length));
const base = 28 + length;
assert.ok(data.asset.copyright.includes('Copernicus WorldDEM-30'));
assert.equal(data.cameras.length, 27);
assert.ok(data.nodes.some((n) => n.name === '白塔与台怀' && Number.isInteger(n.camera)));
assert.ok(
  data.images.every((im) => !im.uri && Number.isInteger(im.bufferView)),
  'Missing packed image',
);
assert.ok(
  data.materials.some((m) => m.name?.includes('青叶细枝') && m.alphaMode === 'MASK'),
  'Foliage requires an alpha mask',
);
function values(index) {
  const a = data.accessors[index],
    view = data.bufferViews[a.bufferView];
  const Class = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
    a.componentType
  ];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  assert.ok(Class && n && (!view.byteStride || view.byteStride === n * Class.BYTES_PER_ELEMENT));
  return new Class(
    bytes.buffer,
    bytes.byteOffset + base + (view.byteOffset || 0) + (a.byteOffset || 0),
    a.count * n,
  );
}
for (const [i, accessor] of data.accessors.entries()) {
  if (accessor.componentType === 5126)
    assert.ok(values(i).every(Number.isFinite), 'Nonfinite values in accessor ' + i);
}
let triangles = 0;
const edges = new Set(),
  heights = new Map();
const radius = 10240,
  stride = radius * 2 + 1;
function edge(a, b) {
  const key = a < b ? a + ',' + b : b + ',' + a;
  if (!edges.delete(key)) edges.add(key);
}
for (const node of data.nodes) {
  if (!node.name?.startsWith('地形 ')) continue;
  for (const p of data.meshes[node.mesh].primitives) {
    const positions = values(p.attributes.POSITION),
      ids = [],
      index = values(p.indices);
    for (let i = 0; i < positions.length; i += 3) {
      const id = (positions[i] + radius) * stride + (positions[i + 2] + radius);
      if (heights.has(id)) assert.equal(heights.get(id), positions[i + 1], 'Split terrain vertex');
      heights.set(id, positions[i + 1]);
      ids.push(id);
    }
    for (let i = 0; i < index.length; i += 3) {
      const a = ids[index[i]],
        b = ids[index[i + 1]],
        c = ids[index[i + 2]];
      assert.ok(a !== b && b !== c && a !== c, 'Degenerate terrain triangle');
      edge(a, b);
      edge(b, c);
      edge(c, a);
      triangles++;
    }
  }
}
// Every interior edge belongs to a pair of triangles. The open perimeter
// has to align with the 32 m inner edge of the Blender mountain extension.
assert.equal(edges.size, (8 * radius) / 32);
for (const item of edges) {
  const [a, b] = item.split(',').map(Number);
  const x = Math.floor(a / stride),
    z = a % stride;
  assert.ok(
    ((x === 0 || x === 2 * radius) && b - a === 32) ||
      ((z === 0 || z === 2 * radius) && b - a === 32 * stride),
    'Open edge outside the terrain perimeter',
  );
}
console.log({
  triangles,
  perimeter: edges.size,
  cameras: data.cameras.length,
  embeddedImages: data.images.length,
});
