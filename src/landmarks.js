import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { pines } from './pines.js';
import { main, branch, palace, climb, marks, trace, walkwayHeight, offset, peaks } from './path.js';
import { architecture } from './architecture.js';
import { buildRoad, vegetation } from './stoneWay.js';
import { templeKit } from './templeKit.js';
import { taihuai } from './taihuai.js';
import { terraces } from './terraces.js';
import { township } from './town.js';
import { dimensions } from './whiteStupa.js';
function routes() {
  const point = (lane, t) => offset(lane.data[Math.round(t * (lane.data.length - 1))]);
  const temple = [
    ['五爷庙前', marks.wuye],
    ['塔院寺巷口', marks.lane],
    ['清凉胜境', marks.qingsheng],
    ['塔院寺山门', marks.gate],
    ['天王殿', marks.kings],
    ['大慈延寿宝殿', point(main[4], 0.896)],
    ['白塔南侧', marks.front],
    ['大白塔', marks.tayuan],
    ['东门', marks.east],
    ['显通寺钟楼', marks.bell],
    ['观音殿', marks.guanyin],
    ['文殊殿', marks.manjusri],
    ['大雄宝殿', marks.mainHall],
    ['无量殿', marks.boundless],
    ['铜殿前', marks.bronze],
    ['显通寺西廊', marks.gallery],
    ['灵鹫峰山道', marks.crest],
    ['百八阶', marks.foot],
    ['灵峰胜境', marks.paifang],
    ['菩萨顶', marks.pusa],
  ];
  const dailuo = [
    ['五爷庙前', marks.wuye],
    ['台怀街巷', point(branch[0], 0.419)],
    ['清水河西岸', marks.bank],
    ['石桥东侧', marks.river],
    ['大智路', marks.dazhi],
    ['善财洞', marks.cave],
    ['半山亭', marks.pavilion],
    ['山顶牌楼', marks.summit],
    ['旃檀殿', point(branch[6], 0.581)],
    ['五方文殊殿前', marks.dailuo],
  ];
  const trail = (name, walk, stops) => ({
    name,
    walk,
    stops,
    start: stops[0][0],
    end: stops.at(-1)[0],
  });
  return [
    trail('台怀寺院 · 五爷庙至菩萨顶', trace(main), temple),
    trail(
      '塔院寺 · 绕白塔一周',
      trace(palace)
        .concat(trace([main[5]]).slice(1))
        .reverse(),
      [
        ['东侧经廊', 0],
        ['南侧塔门', [0, 2.36, 24]],
        ['西侧经廊', [-22, 2.36, 0]],
        ['北侧藏经阁', [0, 2.36, -24]],
        ['大白塔', 1],
      ],
    ),
    trail('小朝台 · 清水河至黛螺顶', trace(branch), dailuo),
    trail('显通寺 · 灵鹫峰上行', trace(main.slice(8)), temple.slice(9)),
    trail(
      '双峰连游 · 菩萨顶至黛螺顶',
      trace(main).reverse().concat(trace(branch).slice(1)),
      [...temple].reverse().concat(dailuo.slice(1)),
    ),
    ...peaks.map((p, i) =>
      trail(p.name + ' · ' + p.top, trace([climb[i]]), [
        ['山脊', 0],
        ['草甸', 0.37],
        ['台顶石径', 0.633],
        [p.top, 0.918],
        [p.temple, 1],
      ]),
    ),
  ];
}
function cameras() {
  const views = [];
  const v = (id, name, desc, eye, target, trail = 0) =>
    views.push({ id, name, desc, eye, target, trail });
  v(
    'white',
    '白塔与台怀',
    '从塔院寺的灰瓦屋脊上空望向灵鹫峰。大白塔居于正中，显通寺和菩萨顶沿山势逐级升高。',
    [57, 34.45, 86],
    [0, 28.03, 0],
  );
  v(
    'village',
    '台怀寺群',
    '清水河西岸，塔院寺、五爷庙和显通寺的院落相接。沿着塔后的山脊可以看到菩萨顶。',
    [363, 219, 362],
    [60, 19, -110],
  );
  v(
    'wuye',
    '五爷庙',
    '庙前的街巷两侧是低矮的灰瓦屋，院里的戏台朝向五爷殿。',
    [192, 12, 149],
    [170, -3, 101],
  );
  v(
    'gateway',
    '清凉胜境',
    '从木牌楼中间穿过，抬头看三间牌楼上的彩画和蓝底金字匾。',
    [0, -8.79, 159],
    [0, -7.1, 140],
  );
  v(
    'front',
    '塔院寺山门',
    '循石阶走近朱红山门，三个拱券上方是斗拱和密排的出檐椽。',
    [0, -7.15, 123],
    [0, -1.22, 105],
  );
  v(
    'court',
    '大慈延寿宝殿',
    '绕过前殿的东侧，白塔塔身在树枝与殿顶之间显露。',
    [12.47, 7.24, 60.7],
    [1.273, 9.519, 36],
  );
  v(
    'wheels',
    '转经廊',
    '白塔下的柱廊环绕方台，铜色经筒和木柱沿台缘排列。',
    [21.96, 5.48, 5.114],
    [14.14, 4.94, 0],
    1,
  );
  v(
    'bells',
    '塔刹风铎',
    '白色相轮层层内收，华盖上有宝瓶，铜垂檐下是三枚一组的风铎。',
    [-9.89, 52.61, 12.16],
    [0, 52.781, 0],
    1,
  );
  v(
    'lotus',
    '文殊发塔',
    '在藏经阁东侧辨认一座小白塔，覆钵与塔刹的比例和大白塔不同。',
    [28, 10.1, -18],
    [37, 7.91, -30],
    1,
  );
  v(
    'bell',
    '显通寺钟楼',
    '三层出檐的钟楼坐落在砖券台基上，顶层悬幽冥钟。',
    [122.6, 14, 30],
    [141, 13.17, -3],
    3,
  );
  v(
    'xian',
    '显通寺',
    '沿中轴由观音殿、文殊殿望向大雄宝殿和白色无量殿。',
    [212.9, 68, 9],
    [140, 19.15, -119],
    3,
  );
  v(
    'buddha',
    '大雄宝殿',
    '重檐大殿面阔九间，两侧石栏和铜炉围出殿前的礼佛空间。',
    [175, 22.671, -85],
    [141, 17.32, -117],
    3,
  );
  v(
    'vault',
    '无量殿',
    '白色砖券代替木梁。走进中央拱廊，北面的台阶通往小巧的铜殿。',
    [141, 21.26, -136],
    [141, 22.801, -154],
    3,
  );
  v(
    'bronze',
    '铜殿',
    '铜殿的栏板、门扇、斗拱和瓦垄泛着金色。两旁的铜塔各有不同的轮廓。',
    [148.33, 23.29, -193.72],
    [141, 22.75, -205.73],
    3,
  );
  v(
    'steps',
    '百八阶',
    '从灵鹫峰下仰看长阶与牌楼，走完一百零八级到达菩萨顶前。',
    [10, 45.9, -319],
    [10, 64.51, -369],
    3,
  );
  v(
    'pusa',
    '菩萨顶',
    '黄色琉璃瓦、红墙与寺前石阶沿着山脊铺开。',
    [49, 97, -349],
    [10, 73, -418],
    3,
  );
  v(
    'silk',
    '灵峰胜境',
    '越过三间牌楼，山门金轮居中，两侧有卧鹿。',
    [10, 65.51, -374.383],
    [10, 72.33, -397],
    3,
  );
  v(
    'river',
    '清水河',
    '三孔石桥跨过谷底，从河的西岸转向东侧的小朝台。',
    [423, 5.429, 128],
    [400, -11.19, 80],
    2,
  );
  v(
    'wisdom',
    '大智路',
    '踏过大智路牌坊，沿山坡登上一千零八十级石阶。',
    [484, 7.82, -39],
    [506, 8.691, -39],
    2,
  );
  v(
    'cave',
    '善财洞',
    '从石阶上转入山间小院，可以在善财洞前歇脚。',
    [682, 70.41, -86],
    [686, 71.19, -111],
    2,
  );
  v(
    'dailuo',
    '黛螺顶',
    '坐东朝西的黛螺顶俯瞰清水河，山门后是六角旃檀殿与五方文殊殿。',
    [1006, 273, -63],
    [1106, 224, -111],
    2,
  );
  v(
    'monks',
    '旃檀殿',
    '六角攒尖顶上立着铜宝刹，步行路线从殿的北面绕过。',
    [1095, 221.13, -118],
    [1116, 223.93, -111],
    2,
  );
  const tales = [
    '越过东台的开阔草甸，看望海寺和通向台顶的石路。',
    '北台是五座台顶中最高的一座，灵应寺外是展开的高山草甸。',
    '演教寺的黄瓦在翠岩峰上连成院落，西侧可望挂月峰。',
    '临着陡坡的法雷寺以红色墙体收住台顶院落，远方是重重山脊。',
    '南台普济寺外围是较缓的草坡，顺山路可以看到锦绣峰的起伏。',
  ];
  for (const [i, p] of peaks.entries())
    v(
      p.id,
      p.name + ' · ' + p.top,
      tales[i],
      [p.x + (i % 2 ? -84 : 86), p.y + 54 + i * 4, p.z + 107],
      [p.x, p.y + 3, p.z - 3],
      5 + i,
    );
  return views;
}
export function buildLandmarks({ scene, height, random, season }) {
  const g = workshop(scene),
    m = finishes(),
    trails = routes();
  const site = {
    trails,
    walk: trails[0].walk,
    views: cameras(),
    obstacles: [],
    airObstacles: [],
    walkwayHeight,
    dimensions,
  };
  const a = architecture(g, m, site, random),
    k = templeKit(g, m, a);
  site.steps = buildRoad(g, m, random);
  const trees = vegetation(g, m, random, height);
  taihuai(g, m, a, k, random);
  terraces(g, m, a, k, random, height, trees);
  township(g, m, a, k, height, random);
  g.flush('五台山');
  const update = pines(scene, g, m, random, season, trees);
  m.light.emissive.setHex(0xe88620);
  m.light.emissiveIntensity = 0.346;
  site.update = (seconds, camera, mode) => {
    update();
    m.light.emissiveIntensity = mode === 'night' ? 3.18 + 0.126 * Math.sin(seconds * 4.11) : 0.346;
    m.glass.emissive.setHex(mode === 'night' ? 0xb14b18 : 0);
    m.glass.emissiveIntensity = 0.58;
  };
  return site;
}
