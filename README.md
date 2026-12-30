# 晚安百货 · 四层半

> 各位顾客，晚安百货就要打烊了。<br>
> 请走散的大人，到四层半来接你的小朋友。

**[走进晚安百货](https://darkflam3mast3r.github.io/goodnight-department-store/)**　·　[下载离线版](https://github.com/DarkFlam3Mast3r/goodnight-department-store/releases/latest/download/Goodnight.html)　·　[88 秒放映版](https://github.com/DarkFlam3Mast3r/goodnight-department-store/releases/latest/download/Goodnight.mp4)　·　[12 张 4K 壁纸](https://github.com/DarkFlam3Mast3r/goodnight-department-store/releases/latest/download/Goodnight-4K.zip)

[![打烊后的儿童乐园。扶梯尽头，售票处和抓娃娃机之间的旋转木马还亮着灯。](assets/foyer.jpg)](https://darkflam3mast3r.github.io/goodnight-department-store/)

扶梯还在运转，卷帘门已经落下。在一间空荡荡的老百货商场里，你收到了一张双人游园券。带上它，去找找楼层索引上没有的那一层。

## 第一次来

点画面下方的「跟随广播」，用 88 秒看完这段梦。也可以从左上角的「楼层导览」出发，自己逛逛。

- 去售票亭取票，看看券上写着谁的名字。点旋转木马可以坐上去。
- 到兔兔星球，等机械爪对准正中间的白兔，再按「抓取」。
- 去坐客梯前，先读一遍楼层索引。找出口时，记得看一眼走廊里的长椅。

[![一条空无一人的商场走廊，绿色出口指示灯一直亮到尽头。](assets/loop.jpg)](https://darkflam3mast3r.github.io/goodnight-department-store/)

| 操作 | 快捷键与手势 |
| --- | --- |
| 环视、变焦、重置视角 | 拖动、滚轮或双指缩放、R |
| 自由行走 | WASD，左右方向键转身，按住左 Shift 加速。手机点「自由行走」后用左下角摇杆 |
| 互动 | 点击设施，或在自由行走时对准物件按空格 |
| 打开楼层导览、回到扶梯口 | M、Esc |
| 进入放映、暂停 | T、空格。放映时左右方向键快退或快进 5 秒 |
| 切换灯光、环境声 | L、V |
| 保存无界面 PNG、全屏、隐藏界面 | P、F、H |

界面闲置后会隐去，移动指针或轻触画面即可唤回。领取游园券或完成一段探索后，可以在导览底部选择「重新入梦」。关闭网页后进度不会保留。

## 打开方式

在线版和离线版都可以直接运行。下载 `Goodnight.html` 后用 Chrome 或 Edge 打开，脚本和素材已全部内嵌。三维漫游需要 WebGL 2，无法启用时会自动打开八张实机场景组成的画廊。

网页初始静音。点击「跟随广播」会启用环境声，并尊重手动静音的选择。广播以字幕呈现。放映版是 1920 × 1080、30 帧每秒的立体声 MP4。壁纸包含八张 3840 × 2160 横屏和四张 2160 × 3840 竖屏画面。

## 画面和声音

商场回廊、木马、售票亭、机械爪和兔子均用 Three.js 几何体构建。GLSL 负责灯光、阴影、地砖倒影、光束、辉光和微尘。机械声、扶梯、脚步与电梯铃由 Web Audio 实时合成。

乐园壁画由内置 image_gen 工具生成，保留了[原图](assets/mural.png)和[完整提示词](assets/art.txt)。游园券、灯箱和木马的装饰也用到了这幅画。标牌和字体排版由 Canvas 绘制。Three.js 的 MIT 许可已嵌入网页。

## 本地构建

安装 Node.js 和 npm，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
```

- 构建会生成供 GitHub Pages 使用的 `index.html` 和离线版 `dist/Goodnight.html`。Pages 使用 `main` 分支的根目录。
- 测试需要本机 Chrome，覆盖主要互动、走廊回程、触控模拟与无 WebGL 的画廊。
- `npm run stills` 输出横竖屏 4K 剧照。`node tools/stills.cjs web` 更新八张备用图后，再次运行构建即可打包。
- `npm run film` 使用 Chrome 与 FFmpeg 逐帧导出 `checks/feature.mp4`。修改音效后先运行 `node tools/film.cjs sound` 更新离线音轨。
- `src/route.js` 定义镜头与字幕，`src/traveler.js` 处理漫游与交互，`src/sound.js` 负责空间音效。
