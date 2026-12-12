# 滕王阁 · 数字展馆

[进入展馆](https://yyz2008111-cloud.github.io/tengwang-pavilion/) · [三维漫游](https://yyz2008111-cloud.github.io/tengwang-pavilion/#tour/overview) · [高清图鉴](https://yyz2008111-cloud.github.io/tengwang-pavilion/#gallery/overview)

通过八个机位观察南昌滕王阁。序厅和图鉴使用预渲染图，进入漫游后再加载建筑模型。站点在浏览器内运行，字体、图片、解码器与模型均从本站加载。个人数字展示作品，建筑比例、彩画、光照及周边环境为艺术复现，不作为实测资料。

## 如何使用

- 序厅可点选缩略图或用左右键切换。右上角可开关音乐、复制当前页面链接或显示二维码。
- 三维漫游支持鼠标、触控旋转与缩放。点建筑查看对应部位的介绍。下方按钮可切换八个视角。日光、黄昏和夜景为模拟光照。
- 第一人称模式支持 WASD、方向键和屏幕方向键。拖动改变视线。移动限定在阁外空地，模型没有室内展陈。
- 图鉴可双击放大、拖动平移、双指缩放。材质对照模式左右拖动中间的手柄。全景、屋面、补间和廊柱有暖光版。
- 三维模式需要 WebGL 2。设备不支持时仍可查看图鉴。

## 本地运行与发布

使用 Node.js 24，在项目目录运行：

```sh
npm ci
npm run dev
npm run build
npm run preview
```

推送到 main 后，GitHub Actions 构建并发布 dist 目录。公开资源在 public 下，不含 Blender 源工程、原始 PNG 或分层文件。构建采用相对路径，可以把整个 dist 放到其他静态主机。更换域名时同步更新 index.html 中的分享图地址。

执行 `node tools/test.mjs` 可在构建后运行桌面及手机尺寸的 Edge 自动化检查。非默认安装路径可通过 EDGE_PATH 传入。测试会启动临时本地服务器。

[素材与署名](CREDITS.md) · [运行时依赖许可](public/licenses.txt)
