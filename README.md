# 星河圣诞树 · Stardrift

一棵可以旋转、换色、许愿的 3D 粒子圣诞树。点亮树顶的星星，看烟花从湖面升起。按下空格，树会散成一片星河。

![星河圣诞树的实际运行画面](preview.jpg)

## 打开圣诞树

[下载单文件 HTML](https://github.com/GGBond2424648901/stardrift-christmas-tree/raw/refs/heads/main/index.html)，保存后用浏览器打开即可。页面可以离线运行。声音默认开启，如果浏览器限制自动播放，轻点画面即可。

- 拖动旋转，滚轮或双指缩放，按 0 恢复视角。
- 左下角可切换琥珀流金、冰晶极光、绯红星愿和翡翠森林。
- 点击树顶星星或按 W 许愿，按空格切换圣诞树与星河。
- 按 S 保存贺卡，按 M 切换声音，按 F 切换全屏。

## 写给想分享的人

在 [src/main.js](src/main.js) 中找到 `const lines`，改成自己的祝福。安装 Node.js 后，在项目根目录运行以下命令。

```sh
npm ci
npm run build
```

把生成的 `index.html` 发给对方即可。运行 `npm run debug` 可以生成未压缩的 `dev.html`。

## 场景代码

- [粒子分布](src/seeds.js)、[光效](src/light.js)和 [Three.js 渲染器](src/renderer.js)负责树形、灯带和星河。另有 [Canvas 备用渲染器](src/canvas.js)。
- [夜空](src/sky.js)、[山景](src/alps.js)、[烟花](src/fireworks.js)和[手写题字](src/inscription.js)由程序绘制。
- [八音盒与音效](src/music.js)通过 Web Audio 合成。网页不含演示视频的歌曲。

## 许可

项目采用 [MIT 许可证](LICENSE)。单文件中包含 Three.js，其 [MIT 许可声明](THREE-LICENSE.txt)已保留。
