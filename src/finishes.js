import * as T from 'three';
import { clamp, noise, smooth, seedRandom } from './height.js';

// Tile a periodic field across the split faces. Bark has narrow vertical
// fissures while granite has longer dark drainage marks and quartz grains.
function grain(kind) {
  const n = kind === 'lime' ? 768 : kind === 'rock' ? 768 : 256;
  const random = seedRandom(11367 + kind.length);
  const pixels = new Uint8Array(n * n * 4);
  function tile(u, v, x, y) {
    const a = u * x,
      b = v * y;
    return (
      ((1 - u) * noise(a, b) + u * noise(a - x, b)) * (1 - v) +
      ((1 - u) * noise(a, b - y) + u * noise(a - x, b - y)) * v
    );
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n;
      const low = tile(u, v, 5, 4),
        mid = tile(u, v, 14, 12),
        fine = tile(u, v, 49, 58);
      const speck = random() - 0.5;
      let tone,
        heat = 0,
        lichen = 0;
      if (kind === 'lime') {
        const vein = tile((u + 0.013 * mid + 1) % 1, v, 87, 5);
        const streak = smooth(0.42, 0.89, vein * 0.93 + fine * 0.34 + mid * 0.48);
        const corners = 0.34 + 0.66 * (0.5 + 0.5 * Math.cos(v * 6.2831853));
        const lichen = smooth(0.37, 0.92, mid + 0.281 * low + 0.33 * fine);
        const wash = smooth(0.014, 0.04, Math.abs(((v * 33) % 1) - 0.5));
        tone =
          243 +
          6 * low +
          7 * mid +
          10 * fine +
          speck * 18 -
          45 * streak * corners -
          22 * lichen -
          5 * (1 - wash);
        heat = 4 + 3 * low + 5 * lichen;
      } else if (kind === 'rock') {
        const distortion = low * 0.061 + mid * 0.013 + fine * 0.004;
        const p = (u + distortion + 1) % 1;
        const layer = tile(p, v, 33, 4);
        const seams =
          smooth(0.84, 0.98, 1 - Math.abs(tile(p, v, 8, 3))) * smooth(0.12, 0.64, mid + 0.32);
        const joint = Math.abs(
          tile((u + 0.08 * mid + 1) % 1, (v + 1 + 0.014 * low + 0.005 * fine) % 1, 2, 6),
        );
        const groove = Math.abs(tile(p, v, 14, 2));
        const cross = (1 - smooth(0.003, 0.052, joint)) * smooth(-0.36, 0.29, low);
        const wet = (1 - smooth(0.006, 0.164, groove)) * smooth(-0.36, 0.27, mid);
        // Coarse feldspar, narrow quartz veins, iron staining and dark
        // lichen sit at different frequencies on the same periodic patch.
        const foliation = tile(p, (v + 0.22 * u * (1 - u)) % 1, 63, 11);
        const crystal = tile(p, v, 154, 146);
        const vein = 1 - smooth(0.002, 0.063, Math.abs(low + 0.35 * mid + 0.055 * fine));
        const mineral = smooth(0.16, 0.61, crystal + 0.26 * speck);
        const runoff = smooth(0.06, 0.63, layer + 0.61 * foliation + 0.4 * mid);
        lichen =
          smooth(0.25, 0.72, -low + 0.42 * mid + 0.33 * fine - 0.17 * crystal) *
          smooth(-0.41, 0.26, layer);
        tone =
          152 +
          low * 27 +
          mid * 23 +
          fine * 18 +
          speck * 42 +
          layer * 22 +
          foliation * 24 +
          mineral * 34 +
          vein * 31 -
          seams * 54 -
          cross * 76 -
          wet * 49 -
          runoff * 24 -
          lichen * 36;
        tone -= Math.max(0, -speck - 0.45) * 585;
        heat = 7 + 11 * mid - 7 * wet + 9 * runoff;
      } else if (kind === 'brick') {
        const yy = v * 31,
          xx = u * 15 + (Math.floor(yy) % 2) * 0.5;
        const block = noise(Math.floor(xx), Math.floor(yy));
        const gutter = Math.min(
          (0.5 - Math.abs((xx % 1) - 0.5)) * 2.67,
          0.5 - Math.abs((yy % 1) - 0.5),
        );
        tone = 175 + block * 14 + speck * 31 + low * 18 + fine * 16;
        tone -= 28 * (1 - smooth(0.014, 0.079, gutter + mid * 0.02));
        heat = 7 + 8 * block + 10 * fine;
      } else if (kind === 'bark') {
        const x0 = (u + low * 0.031 + mid * 0.012 + 1) % 1;
        const ridge = Math.abs(tile(x0, v, 18, 4));
        tone = 67 + 61 * smooth(0, 0.39, ridge) + fine * 26 + mid * 22 + 40 * speck;
        tone -= 39 * (1 - smooth(0.006, 0.084, Math.abs(tile(x0, v, 5, 11))));
        heat = 10 + low * 10;
      } else if (kind === 'wood') {
        tone = 168 + tile(u, (v + 1 + mid * 0.05) % 1, 4, 85) * 26 + speck * 18 + low * 16;
        heat = 14;
      } else {
        tone = 187 + low * 16 + mid * 8 + fine * 25 + speck * 33;
      }
      const at = (y * n + x) * 4;
      for (let k = 0; k < 3; k++)
        pixels[at + k] = clamp(
          tone + heat * (1 - k) + lichen * (k === 1 ? 12 : k === 2 ? -17 : -8),
          0,
          255,
        );
      pixels[at + 3] = 255;
    }
  const tex = new T.DataTexture(pixels, n, n);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function canopyBrush() {
  if (typeof document === 'undefined') return null;
  const image = document.createElement('canvas');
  image.width = image.height = 384;
  const c = image.getContext('2d'),
    rng = seedRandom(93873);
  const colour = [
    '#244430',
    '#294227',
    '#315128',
    '#35552d',
    '#456132',
    '#4e702f',
    '#5d7641',
    '#73833c',
  ];
  function stem(x, y, x1, y1, w) {
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    c.lineWidth = w;
    c.strokeStyle = '#473520';
    c.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const theta = 1.062 * (i / 6.5 - 1) + 0.233 * (rng() - 0.5);
    const x = 192 + Math.sin(theta) * (142 + 32 * rng()),
      y = 363 - Math.cos(theta) * (253 + 57 * rng());
    stem(192, 383, x, y, 2.977);
    for (let j = 0; j < 12; j++) {
      const f = 0.286 + j * 0.063,
        dx = 192 + (x - 192) * f,
        dy = 379 + (y - 379) * f;
      const s = j % 2 ? 1 : -1,
        r = 26 + 32 * rng(),
        b = theta + s * 0.882 * rng(),
        q = dx + r * Math.sin(b),
        z = dy - r * Math.cos(b);
      stem(dx, dy, q, z, 1.93);
      for (let k = 0; k < 11; k++) {
        const a = b + (rng() - 0.5) * 3.94,
          d = rng() * 28;
        c.fillStyle = colour[Math.floor(rng() * colour.length)];
        c.beginPath();
        c.ellipse(
          q + d * Math.sin(a),
          z - d * Math.cos(a),
          5.377 + rng() * 4.832,
          9.66 + rng() * 8.227,
          a,
          0,
          2 * Math.PI,
        );
        c.fill();
      }
    }
  }
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function finishes() {
  const stone = grain('rock'),
    bark = grain('bark'),
    wood = grain('wood'),
    floor = grain('floor'),
    brick = grain('brick'),
    lime = grain('lime');
  function surface(name, color, map = null, bumpScale = 0.017, roughness = 0.88, metalness = 0) {
    return new T.MeshStandardMaterial({
      name,
      color,
      map,
      bumpMap: map,
      bumpScale,
      roughness,
      metalness,
      side: T.DoubleSide,
    });
  }
  const rock = surface('层理岩', 0xb3aa9d, stone, 0.14);
  const edge = surface('节理面', 0xaeadab, stone, 0.115);
  const weathered = surface('风化岩', 0xc6bfb5, stone, 0.16);
  const paving = [0xb0aaa2, 0xb6b2ab, 0xc3bdb5, 0xaaa59d].map((c, i) =>
    surface('石板 ' + i, c, floor),
  );
  const stoneRail = surface('石栏', 0xd4d0c7, floor);
  const base = surface('条石', 0x858180, stone);
  const timber = surface('栗色木构', 0x85553a, wood);
  const lacquer = surface('朱漆', 0xa03f25, wood);
  const shade = surface('帘影', 0x65706b, null, 0, 0.31, 0.23);
  const brass = surface('黄铜', 0xbf8c51, null, 0, 0.34, 0.65);
  const shrub = surface('常绿灌木', 0x485830, stone, 0.026);
  const glass = surface('玻璃', 0x36515c, null, 0, 0.22, 0.37);
  const frame = surface('窗棂', 0x493830, wood);
  const plaster = surface('白墙', 0xe2dfd5);
  const tile = surface('黛瓦', 0x484a49, floor, 0.027);
  const cap = surface('脊瓦', 0x6c6d6c, floor, 0.025);
  const iron = surface('锻铁', 0x393832, null, 0, 0.51, 0.37);
  const pine = surface('苍松树皮', 0xb89d87, bark, 0.07);
  const pineLight = surface('老枝', 0xbca58a, bark, 0.037);
  const sap = surface('小枝', 0x473526);
  const prop = surface('铁构件', 0x566249, null, 0, 0.67, 0.25);
  const moss = surface('石苔', 0x657336, stone, 0.01);
  const cord = surface('护栏绳', 0x765635);
  function lettering(text, style = 'rock', vertical = false) {
    if (typeof document === 'undefined') return style === 'rock' ? lacquer : frame;
    const image = document.createElement('canvas');
    const plaque = style !== 'rock';
    image.width = (vertical ? 1 : text.length) * 208 + 64;
    image.height = (vertical ? text.length : 1) * 208 + 64;
    const ctx = image.getContext('2d');
    if (plaque) {
      ctx.fillStyle = style === 'stone' ? '#a6987b' : style === 'blue' ? '#183d72' : '#2b2521';
      ctx.fillRect(0, 0, image.width, image.height);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#af8a4b';
      ctx.strokeRect(9, 9, image.width - 18, image.height - 18);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 190px KaiTi,STKaiti,"Noto Serif CJK SC",serif';
    const inks =
      style === 'stone'
        ? ['#d2bf9d', '#3d3832', '#564e40']
        : plaque
          ? ['#080604', '#ffe1a1', '#e4b46a']
          : ['#e4d4b6', '#3c261d', '#aa211c'];
    inks.forEach((ink, k) => {
      ctx.fillStyle = ink;
      [...text].forEach((s, i) =>
        ctx.fillText(
          s,
          136 + (vertical ? 0 : i * 208),
          144 + (vertical ? i * 208 : 0) + [4, -4, 0][k],
        ),
      );
    });
    const map = new T.CanvasTexture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return new T.MeshStandardMaterial({
      name: text,
      map,
      alphaTest: plaque ? 0 : 0.37,
      roughness: 0.78,
    });
  }
  return {
    shade,
    lime: surface('白塔 · 石灰抹面', 0xfffdf6, lime, 0.012),
    worn: surface('白塔 · 旧灰泥', 0xd7ccbb, lime, 0.028),
    shadow: surface('白塔 · 风化檐线', 0x736753, lime, 0.06),
    glaze: surface('皇家黄瓦', 0xf6ab34, floor, 0.016, 0.362, 0.136),
    ridgeGold: surface('琉璃棱瓦', 0xffc857, null, 0, 0.317, 0.176),
    wine: surface('赭色殿墙', 0xb2422a, brick, 0.016),
    orange: surface('藏式殿墙', 0xe09635, brick, 0.017),
    jade: surface('碧玉门钉', 0x379078, null, 0, 0.46, 0.12),
    veil: surface('蓝色宝幢', 0x24578e, wood, 0.017),
    river: surface('清水河 · 浅水', 0x4d8280, stone, 0.061, 0.21, 0.16),
    ripple: surface('水纹', 0xa3c6bb, null, 0, 0.32, 0.21),
    brush: new T.MeshStandardMaterial({
      name: '千年古木 · 青叶细枝',
      color: 0xf3f4e8,
      map: canopyBrush(),
      side: T.DoubleSide,
      alphaTest: 0.369,
      roughness: 0.92,
    }),
    shale: surface('黑砖 · 山门台基', 0x626769, brick, 0.05),
    adobe: surface('古刹 · 朱墙', 0xed623c, brick, 0.023),
    tower: [0xd6b98c, 0xd6c39f, 0xb5a183, 0xded0b2, 0xb58961].map((c, i) =>
      surface('塔砖 ' + i, c, brick, 0.071),
    ),
    quartz: [0xe8e6da, 0xfbf8ef, 0xf8f6f0, 0xe5dccc, 0xf0ede4, 0xe6e7e7].map((c, i) =>
      surface('石英岩 ' + i, c, stone, 0.162),
    ),
    rust: surface('铁锈纹', 0xce9e6a, stone, 0.131),
    rail: surface('山道仿木纹', 0xd2aa63, wood, 0.042),
    leaves: [0x395125, 0x284329, 0x486138, 0x244126, 0x597030, 0x5f7739].map((c, i) =>
      surface('古柏 ' + i, c, floor, 0.021),
    ),
    gold: surface('造像 · 鎏金铜', 0xf9c060, floor, 0.012, 0.292, 0.73),
    bright: surface('宝顶 · 抛光金', 0xffdb80, null, 0, 0.243, 0.78),
    darkGold: surface('乌金铜柱', 0x996525, wood, 0.011, 0.37, 0.67),
    bronze: surface('青铜器', 0x596657, stone, 0.016, 0.49, 0.52),
    vermilion: surface('古墙 · 朱砂', 0xbd4935, stone, 0.031, 0.82),
    blue: surface('青金彩画', 0x244776, floor, 0.012, 0.56),
    green: surface('琉璃 · 孔雀绿', 0x278b76, floor, 0.012, 0.337, 0.23),
    trim: surface('琉璃 · 釉脊', 0x4aab90, null, 0, 0.264, 0.24),
    altar: surface('神龛', 0x281913, wood, 0.023),
    light: surface('灯火', 0xf27d33, null, 0, 0.33),
    banner: surface('绣幡', 0xe7ad45, wood, 0.026),
    brass,
    shrub,
    rock,
    edge,
    weathered,
    paving,
    stoneRail,
    base,
    timber,
    lacquer,
    glass,
    frame,
    plaster,
    tile,
    cap,
    iron,
    pine,
    pineLight,
    sap,
    prop,
    moss,
    cord,
    lettering,
  };
}
