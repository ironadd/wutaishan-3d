# 五台山 · 白塔与台怀 ｜ Mount Wutai

**[在线游览 · Live tour ↗](https://ironadd.github.io/wutaishan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/wutaishan-3d/releases/latest/download/wutaishan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从台怀镇进入塔院寺，绕白塔看经筒，切换五座台顶看高山草甸。<br>
[Circle the White Stupa](https://ironadd.github.io/wutaishan-3d/#wheels/walk/2/0) to see its prayer wheels and the rings above the dome. Switch from the temples of Taihuai to the meadows on any of the five summits.

[![白塔与台怀 · Blender 实际模型渲染](docs/preview.jpg)](https://ironadd.github.io/wutaishan-3d/)

[发行记录](https://github.com/ironadd/wutaishan-3d/releases)

穿过清凉胜境牌楼，走进塔院寺。大殿后方有一座白色覆钵塔，拾级可见经筒，抬头能看到十三相轮与檐下的风铎。从东门出去，沿显通寺中轴向北，绕过大雄宝殿，穿过白色的无量殿，再沿山脊登上菩萨顶。隔着清水河，黛螺顶的寺院坐落在另一侧山头。

**1.0.0** 提供 27 个机位、10 条步行线路。镇内几条路线在五爷庙前、塔院寺和显通寺相接。想看高山草甸和台顶寺院，可单独切换到东、北、中、西、南五座山峰，走一段进寺石径。

## 选择线路

| 线路 | 模型长度 | 沿途看点 |
| --- | ---: | --- |
| [台怀寺院](https://ironadd.github.io/wutaishan-3d/#white/walk/1/0) | 1,078 m | 五爷庙前、塔院寺、显通寺、灵鹫峰山道、百八阶和菩萨顶 |
| [绕塔一周](https://ironadd.github.io/wutaishan-3d/#wheels/walk/2/0) | 177 m | 从东侧出发，顺时针绕行，观察廊檐、经筒和塔腰 |
| [小朝台](https://ironadd.github.io/wutaishan-3d/#river/walk/3/0) | 1,268 m | 清水河石桥、大智路、善财洞、山腰凉亭、黛螺顶和五方文殊殿 |
| [显通寺](https://ironadd.github.io/wutaishan-3d/#xian/walk/4/0) | 576 m | 钟楼、观音殿、文殊殿、大雄宝殿、无量殿、铜殿及菩萨顶 |
| [双峰连游](https://ironadd.github.io/wutaishan-3d/#pusa/walk/5/0) | 2,345 m | 从菩萨顶下到台怀镇，再越过清水河，登上黛螺顶 |
| [东台](https://ironadd.github.io/wutaishan-3d/#east/walk/6/0) | 277 m | 望海峰与望海寺 |
| [北台](https://ironadd.github.io/wutaishan-3d/#north/walk/7/0) | 277 m | 叶斗峰与灵应寺 |
| [中台](https://ironadd.github.io/wutaishan-3d/#centre/walk/8/0) | 277 m | 翠岩峰与演教寺 |
| [西台](https://ironadd.github.io/wutaishan-3d/#west/walk/9/0) | 277 m | 挂月峰与法雷寺 |
| [南台](https://ironadd.github.io/wutaishan-3d/#south/walk/10/0) | 278 m | 锦绣峰与普济寺 |

- 观景时鼠标或单指拖动旋转，滚轮或双指缩放。点击底栏地名切换景点，也可用左右方向键切换，H 隐藏界面。
- 步行时使用屏幕箭头或 W / S 前后移动，A / D 小幅横移，Shift 加速，拖动环顾，Esc 回到观景。可自动行走、拖动高程剖面或点选地名跳转。展开路线图能看到当前位置，暂停后复制地址可从当前里程继续。
- 切换日出、晴昼、晚霞或月夜，调整云量和山地积雪。合成山风、脚步声默认关闭。推荐使用支持 WebGL 2 的桌面或手机浏览器。

## 地形与实景参考

模型原点设在[塔院寺](https://zh.wikipedia.org/wiki/塔院寺)附近，北纬 39.00766111°、东经 113.58943806°，基准海拔 1,700 m。X 向东，Y 向上，Z 向南。Copernicus DEM GLO-30 高程经局部投影和插值后形成 1,537 × 1,537 网格，点距 24 m，覆盖约 36.9 km 见方。GLB 保留中央约 20.5 km 见方的山地和五座台顶，Blender 脚本使用同一高程场补足远山。

- 大白塔采用[《人民日报海外版》所列的塔高 56.4 m](https://paper.people.com.cn/rmrbhwb/html/2023-02/06/content_25963245.htm)，与该报道中的通高口径有别。按[塔基资料](https://www.fjdh.cn/bnznews/2007/06/0915529786.html)设置边长 31.5 m 的方台，逐层建立折角须弥座、覆钵、十三相轮和铜华盖。塔腰 144 枚与华盖 36 片铜垂檐下 108 枚风铃共 252 枚。另参考[塔院寺院落及塔身](https://gs.ctrip.com/html5/you/travels/184/4035088.html)、[白塔近照](https://touch.travel.qunar.com/comment/10157120917)和[台怀镇实景](https://you.ctrip.com/travels/wutaishan184/4131297.html)调整檐口、塔身色泽及周边建筑。
- 显通寺依照[殿宇布局](https://www.fjdh.cn/wumin/2009/05/07260580053.html)组织。参考[无量殿](https://k.sina.cn/article_1867082024_6f496928001009ids.html?subch=nauto)的砖券与叠涩线脚，以及[铜殿和铜塔](https://www.sohu.com/a/424009296_100146715)的屋脊和轮廓。牌匾字体来自运行或导出环境中的中文字体。
- [菩萨顶石阶与山门](https://gs.ctrip.com/html5/you/travels/184/3987700.html)和[灵峰胜境牌楼](https://gs.ctrip.com/html5/you/travels/184/3945714.html)用于安排 108 级长阶与黄琉璃瓦殿群。河东的[黛螺顶](https://zh.wikipedia.org/wiki/黛螺顶)按[大智路及旃檀殿实景](https://gs.ctrip.com/html5/you/travels/184/4105772.html)建立 1,080 级山阶、寺院中轴与六角攒尖顶。
- 五座台顶参照[山峰名称和地貌](https://www.chiculture.org.hk/index.php/sc/china-five-thousand-years/3696)、[海拔资料](https://fo.sina.com.cn/culture/mg/2012-10-24/12582346.shtml?from=wap)和[山脊与寺院照片](https://gs.ctrip.com/html5/you/travels/184/4073123.html)布置。各处采用高程网格中的局部峰顶作为参照点，北台院落在模型中约为 3,058 m。台顶建筑和进寺小路经过概括，未重建五台之间的长途朝台线路。

本项目采用 AI 辅助编程与程序化建模。照片仅供比照，项目中没有嵌入实景照片。院落与山道局部经过整地，路线长度根据模型三维折线计算。建筑尺寸、经筒数量、民居排列、树木位置、河道走向和步道连接均有艺术化处理，适合交互游览与美术参考，不能用于导航、测绘或文物修复。网页提供实时天气、昼夜和声音，导出模型包含实体步道、材质、机位与近景植被，远景林木有所抽稀。

## 本地运行与导出

建议使用 Node.js 22 和具备中文字体的桌面环境。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
npm run check:export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/wutaishan-3d.glb
```

生产网页输出到 `dist/`，模型、Blender 工程和主图输出到 `exports/`。Blender 命令可附加 `--samples 8 --width 960 --preview-only` 预览。测试检查高程、白塔比例、路径衔接、路线净空、人体周围几何、横竖屏转场、树根贴地和网格属性。导出校验另行检查 GLB 内嵌图像、相机、顶点数据和山体接缝。

已附派生高程和程序纹理。如需重新生成，依次执行以下命令，首个脚本需要联网下载公开 DEM 瓦片。

```sh
python -m pip install numpy Pillow scipy
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 许可

原创代码、模型和自制纹理采用 [MIT](LICENSE)。Three.js 见[随附许可](public/THREE-LICENSE.txt)。高程及模型中的派生地形另按 [Copernicus DEM 许可与来源说明](public/DATA.txt)分发，请保留以下声明。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/emeishan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/emeishan.webp" alt="峨眉山 · Mount Emei"><br><strong>峨眉山</strong><br><sub>Mount Emei</sub></a><br><a href="https://github.com/ironadd/emeishan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/jiuhuashan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/jiuhuashan.webp" alt="九华山 · Mount Jiuhua"><br><strong>九华山</strong><br><sub>Mount Jiuhua</sub></a><br><a href="https://github.com/ironadd/jiuhuashan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/putuoshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/putuoshan.webp" alt="普陀山 · Mount Putuo"><br><strong>普陀山</strong><br><sub>Mount Putuo</sub></a><br><a href="https://github.com/ironadd/putuoshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
