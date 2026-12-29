// The origin is by the White Stupa in Taihuai. One unit is one metre.
// +x east, +z south, y above 1,700 m. Intermediate bends are reconstructed.
const { hypot, min, max, ceil, floor, abs } = Math;
export const marks = {
  wuye: [171, -11, 169],
  lane: [0, -11, 169],
  qingsheng: [0, -11, 142],
  gate: [0, -5.8, 105],
  kings: [0, -1.72, 76],
  front: [22, 2.36, 24],
  tayuan: [22, 2.36, 0],
  east: [64, 2.36, 0],
  bell: [141, 3.6, -3],
  guanyin: [141, 3.6, -49],
  manjusri: [141, 7.34, -83],
  mainHall: [166, 11.08, -123],
  boundless: [141, 14.82, -158],
  bronze: [141, 18.56, -194],
  gallery: [116, 18.56, -224],
  crest: [10, 31, -285],
  foot: [10, 45, -325],
  paifang: [10, 63.36, -371],
  pusa: [10, 67.44, -411],
  bank: [370, -9.52, 80],
  river: [433, -9.52, 80],
  dazhi: [505, 5, -39],
  cave: [686, 68, -96],
  pavilion: [855, 146.4, -72],
  summit: [1064, 218.2, -111],
  dailuo: [1142, 218.2, -111],
};
export const peaks = [
  {
    name: '东台',
    id: 'east',
    top: '望海峰',
    temple: '望海寺',
    x: 6216,
    y: 1095,
    z: -3720,
    colour: 0xb49347,
  },
  {
    name: '北台',
    id: 'north',
    top: '叶斗峰',
    temple: '灵应寺',
    x: -1944,
    y: 1358,
    z: -8088,
    colour: 0xa44131,
  },
  {
    name: '中台',
    id: 'centre',
    top: '翠岩峰',
    temple: '演教寺',
    x: -5256,
    y: 1194,
    z: -4416,
    colour: 0xc89942,
  },
  {
    name: '西台',
    id: 'west',
    top: '挂月峰',
    temple: '法雷寺',
    x: -6720,
    y: 1073,
    z: -3480,
    colour: 0xa99467,
  },
  {
    name: '南台',
    id: 'south',
    top: '锦绣峰',
    temple: '普济寺',
    x: -4776,
    y: 785,
    z: 9240,
    colour: 0xb97046,
  },
];
const lanes = [];
export const main = [],
  branch = [],
  palace = [],
  climb = [];
const dot = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => [dot(a[0], b[0], t), dot(a[1], b[1], t)];
const len = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
const xz = ([x, y, z]) => [x, z];
function curve(nodes) {
  const path = [nodes[0]];
  for (let i = 1; i < nodes.length - 1; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      c = nodes[i + 1];
    const r = min(45, len(a, b) * 0.36, len(b, c) * 0.36);
    const p = blend(b, a, r / len(b, a)),
      q = blend(b, c, r / len(b, c));
    for (let j = 0, n = ceil(1.6 * r); j <= n; j++) {
      const t = j / n;
      path.push(blend(blend(p, b, t), blend(b, q, t), t));
    }
  }
  path.push(nodes.at(-1));
  const distances = [0];
  for (let i = 1; i < path.length; i++)
    distances.push(distances[i - 1] + len(path[i - 1], path[i]));
  return {
    length: distances.at(-1),
    at(d) {
      let lo = 0,
        hi = path.length - 1;
      while (hi - lo > 1) {
        const i = (lo + hi) >> 1;
        if (distances[i] < d) lo = i;
        else hi = i;
      }
      return blend(path[lo], path[hi], (d - distances[lo]) / (distances[hi] - distances[lo]));
    },
  };
}
export function offset(p, d = 0, h = 0) {
  return [p.x + p.nz * d, p.y + h, p.z - p.nx * d];
}
function stage(
  route,
  name,
  a,
  b,
  nodes,
  steps = 0,
  width = 2.21,
  flatIn = 0,
  flatOut = 0,
  railing = true,
) {
  const start = typeof a === 'string' ? marks[a] : a,
    end = typeof b === 'string' ? marks[b] : b;
  const { length, at } = curve([xz(start), ...nodes, xz(end)]);
  const count = steps || ceil(length / 1.93);
  const climb = length - flatIn - flatOut;
  const data = [];
  function sample(d, y) {
    const [x, z] = at(d),
      [ax, az] = at(max(0, d - 0.31)),
      [bx, bz] = at(min(length, d + 0.31));
    const dl = hypot(bx - ax, bz - az);
    data.push({ x, y, z, nx: (bx - ax) / dl, nz: (bz - az) / dl, d });
  }
  for (let i = 0, n = ceil(flatIn / 2); i < n; i++) sample((i * flatIn) / n, start[1]);
  for (let i = 0; i <= count; i++)
    sample(flatIn + (climb * i) / count, dot(start[1], end[1], i / count));
  for (let i = 1, n = ceil(flatOut / 2); i <= n; i++)
    sample(length - flatOut + (i * flatOut) / n, end[1]);
  const lane = { name, data, width, steps, length, railing };
  lanes.push(lane);
  route.push(lane);
  return lane;
}
function court(name, a, b, points = [], steps = 0, width = 2.26, enter = 0, exit = 0) {
  return stage(main, name, a, b, points, steps, width, enter, exit, false);
}
court('五爷庙前', 'wuye', 'lane', [], 0, 3.93);
court('清凉胜境', 'lane', 'qingsheng', [], 0, 2.44);
court('塔院寺南门', 'qingsheng', 'gate', [], 31, 2.33, 17, 8.1);
court('天王殿', 'gate', 'kings', [], 24, 2.181, 10, 10.1);
court(
  '大慈延寿宝殿',
  'kings',
  'front',
  [
    [0, 61],
    [0, 57],
    [22, 57],
  ],
  24,
  2.16,
  8,
  54.55,
);
court('塔廊', 'front', 'tayuan', [], 0, 2.069);
court('东门', 'tayuan', 'east', [], 0, 2.161);
court(
  '显通寺钟楼',
  'east',
  'bell',
  [
    [95, 0],
    [116, 17],
    [141, 17],
  ],
  0,
  2.33,
  0,
  85.12,
);
court('观音殿', 'bell', 'guanyin');
court('文殊殿', 'guanyin', 'manjusri', [], 22, 2.21, 11, 13);
court(
  '大雄宝殿',
  'manjusri',
  'mainHall',
  [
    [141, -100],
    [141, -103],
    [166, -103],
  ],
  22,
  2.16,
  10,
  44.94,
);
court(
  '无量殿',
  'mainHall',
  'boundless',
  [
    [166, -132.8],
    [141, -132.8],
    [141, -136],
  ],
  22,
  2.257,
  34,
  14.2,
);
court('铜殿月台', 'boundless', 'bronze', [], 22, 2.571, 14, 11);
court('西廊', 'bronze', 'gallery', [[116, -194]], 0, 2.12);
stage(
  main,
  '灵鹫峰',
  'gallery',
  'crest',
  [
    [116, -239],
    [84, -255],
    [17, -249],
    [10, -263],
  ],
  74,
  2.129,
  13,
  10,
);
stage(main, '山道', 'crest', 'foot', [], 82, 2.45, 10, 3);
stage(main, '菩萨顶百八阶', 'foot', 'paifang', [], 108, 3.033, 2, 6, false);
court('菩萨顶', 'paifang', 'pusa', [], 24, 2.291, 7, 22);
// One circuit of the stupa court, rejoining the approach.
stage(
  palace,
  '绕塔',
  'tayuan',
  'front',
  [
    [22, -24],
    [5, -24],
    [-22, -24],
    [-22, -7],
    [-22, 24],
    [-4, 24],
  ],
  0,
  2.06,
  0,
  0,
  false,
);
stage(
  branch,
  '台怀街巷',
  'wuye',
  'bank',
  [
    [233, 169],
    [281, 108],
    [316, 80],
  ],
  0,
  3.681,
  55,
  32,
  false,
);
stage(branch, '清水河桥', 'bank', 'river', [], 0, 3.417, 0, 0, false);
stage(
  branch,
  '大智路口',
  'river',
  'dazhi',
  [
    [464, 80],
    [480, 37],
    [470, -39],
  ],
  82,
  2.538,
  26,
  55.47,
  false,
);
stage(
  branch,
  '善财洞',
  'dazhi',
  'cave',
  [
    [536, -39],
    [579, -68],
    [618, -74],
    [647, -105],
  ],
  322,
  2.122,
  18,
  22.46,
);
stage(
  branch,
  '山腰凉亭',
  'cave',
  'pavilion',
  [
    [716, -96],
    [749, -139],
    [781, -117],
    [801, -64],
    [823, -72],
  ],
  397,
  2.118,
  19.12,
  17,
);
stage(
  branch,
  '黛螺顶牌楼',
  'pavilion',
  'summit',
  [
    [886, -72],
    [918, -123],
    [974, -102],
    [1012, -111],
  ],
  361,
  2.341,
  14,
  23.56,
);
stage(
  branch,
  '小朝台',
  'summit',
  'dailuo',
  [
    [1095, -111],
    [1103, -125],
    [1129, -125],
    [1134, -111],
  ],
  0,
  2.149,
  0,
  0,
  false,
);
for (const [i, p] of peaks.entries()) {
  const { x, y, z } = p;
  stage(
    climb,
    p.top,
    [x - 144 + i * 7, y - 24 - i * 2, z + 226 + i * 6],
    [x, y, z + 12],
    [
      [x - 128 + i * 9, z + 181],
      [x - 72 + i * 4, z + 118],
      [x - 30, z + 108],
      [x, z + 61],
    ],
    0,
    2.353,
    0,
    39,
    false,
  );
}
export const areas = [
  [-41, 128, 223, 197, -11, 32],
  [-53, 95, 59, 113, -5.8, 18],
  [-53, 68, 59, 86, -1.72, 16],
  [-53, -69, 59, 60, 2.36, 21],
  [78, -60, 215, 32, 3.6, 24],
  [77, -93, 215, -70, 7.34, 18],
  [77, -134, 215, -100, 11.08, 19],
  [77, -172, 215, -144, 14.82, 17],
  [77, -231, 215, -183, 18.56, 22],
  [-8, -295, 31, -275, 31, 12],
  [-35, -378, 55, -365, 63.36, 18],
  [-35, -471, 55, -389, 67.44, 26],
  [123, 57, 219, 129, -8, 21],
  [467, -65, 520, -14, 5, 19],
  [665, -118, 705, -77, 68, 14],
  [841, -88, 868, -58, 146.4, 16],
  [1041, -163, 1203, -60, 218.2, 37],
  ...peaks.map(({ x, y, z }) => [x - 57, z - 53, x + 57, z + 51, y, 71]),
];
const range = (x, z, r) => max(0, r[0] - x, x - r[2], r[1] - z, z - r[3]);
export function areaAt(x, z, extra = 0) {
  for (const r of areas) if (range(x, z, r) <= extra) return r;
  return null;
}
// Build two local spatial indexes. Ground vertices outside the path region
// need no expensive closest-point search. The detailed index uses a maximum
// chord length of two metres and includes both end points at every junction.
function index(span, reach, targetLength) {
  const cells = new Map(),
    id = (x, z) => x + 4096 * z;
  for (const lane of lanes) {
    const l = lane.data;
    for (let i = 0, j; i < l.length - 1; i = j) {
      j = i + 1;
      while (j < l.length - 1 && l[j + 1].d - l[i].d < targetLength) j++;
      const a = l[i],
        b = l[j],
        n = ceil((b.d - a.d) / targetLength);
      for (let k = 0; k < n; k++) {
        const x = dot(a.x, b.x, k / n),
          y = dot(a.y, b.y, k / n),
          z = dot(a.z, b.z, k / n);
        const dx = (b.x - a.x) / n,
          dz = (b.z - a.z) / n,
          dy = (b.y - a.y) / n,
          inv = 1 / (dx * dx + dz * dz);
        const link = { x, y, z, dx, dy, dz, inv, width: lane.width };
        for (
          let v = floor((min(z, z + dz) - reach) / span);
          v <= floor((max(z, z + dz) + reach) / span);
          v++
        )
          for (
            let u = floor((min(x, x + dx) - reach) / span);
            u <= floor((max(x, x + dx) + reach) / span);
            u++
          ) {
            const key = id(u, v);
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key).push(link);
          }
      }
    }
  }
  return function find(x, z, average = false) {
    const list = cells.get(id(floor(x / span), floor(z / span)));
    if (!list) return null;
    let best = reach * reach,
      h,
      w,
      sum = 0,
      weights = 0;
    for (let i = 0; i < list.length; i++) {
      const a = list[i],
        rx = x - a.x,
        rz = z - a.z,
        t = min(1, max(0, (rx * a.dx + rz * a.dz) * a.inv));
      const d = (rx - t * a.dx) ** 2 + (rz - t * a.dz) ** 2;
      if (average && d < reach * reach) {
        const k = (1 - d / (reach * reach)) / (d + 320);
        const share = k * k;
        sum += (a.y + a.dy * t) * share;
        weights += share;
      }
      if (d < best) {
        best = d;
        h = a.y + a.dy * t;
        w = a.width;
      }
    }
    return h === undefined
      ? null
      : { y: average ? sum / weights : h, width: w, d: Math.sqrt(best) };
  };
}
export const near = index(12, 14, 1.91);
export const far = index(60, 162, 16);
export function detailed(x, z, r) {
  if (Math.abs(x) > 7100 + r || z < -8600 - r || z > 9700 + r) return false;
  if (areaAt(x, z, r + 9)) return true;
  const p = far(x, z);
  return !!p && p.d < r + 14;
}
export function walkwayHeight(x, z) {
  const p = near(x, z);
  if (p && p.d < p.width + 0.15) return p.y;
  const c = areaAt(x, z);
  return c ? c[4] : null;
}
export function trace(path) {
  const result = [];
  for (const lane of path) {
    for (let i = result.length ? 1 : 0; i < lane.data.length; i++) {
      const p = lane.data[i];
      if (lane.steps && i % 2 && i > 1 && i < lane.data.length - 2) continue;
      result.push(offset(p));
    }
  }
  return result;
}
