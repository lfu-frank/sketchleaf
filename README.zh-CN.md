# Sketchleaf 随手画

[在 Obsidian 社区安装](https://community.obsidian.md/plugins/sketchleaf) · [English](README.md) · [使用指南](docs/guide.md) · [更新记录](CHANGELOG.md)

## 为什么做这个插件？

我习惯在电脑上打字记笔记。遇到分式、函数图像或流程图时，用键盘和鼠标往往比拿笔写慢得多。于是我做了 Sketchleaf 这个轻量级插件，让电脑和 iPad 共用笔记里的同一块画板。在电脑上写正文，拿起笔就能在 iPad 上补一条公式、画一张图，然后继续打字。

**试着画一张图。** 在 Obsidian 1.8.7 或更高版本的「第三方插件」中安装并启用 Sketchleaf。在实时预览模式下，把光标放在空行，从命令面板运行「Sketchleaf: 插入画板」。画好后点「完成」，以后点「编辑」就能继续画。

![在 Obsidian 笔记里绘制二叉树](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/desktop.png)

## 同一 Wi-Fi 下，电脑和 iPad 共用画板

1. 两端打开同一个已同步的仓库，连接同一 Wi-Fi，并开启「双向实时编辑」。电脑也可以通过网线接入同一局域网。
2. 在电脑上打开「设置 → Sketchleaf → 设备连接 → 显示二维码」，用 iPad 相机扫码，三分钟内确认。配对后双方都能编辑仓库里的画板，请只连接可信设备。
3. 显示「已连接」后，打开同一块画板。**两端都可以画，点「完成」后对方就能看到更新。** 落笔时内容先保留为本机草稿，由扫码端负责保存 SVG。

想让 iPad 全屏当手写板，可以在 iPad 上点「进入伴随模式」，再在电脑上点「在 iPad 书写」。笔记和已保存的文件仍由原来的仓库同步工具同步。局域网直连无需搭建服务器，电脑无法开启本地配对服务时可选用 [Cloudflare Worker（实验功能）](relay/README.md)。

## 用 AI 把手写公式转成 LaTeX

1. 打开「设置 → Sketchleaf → LaTeX 手写识别」，选择 Gemini、通义千问或 OpenAI，选好模型，填入 API Key，点「保存」和「测试连接」。
2. 选中写好的公式，点「AI 手写识别为 LaTeX 公式」，核对预览后再替换原笔迹。在 iPad 的公式画板里，如果只有指数写错了，圈出指数就能局部重写。

AI 识别会将待识别的笔迹图片发给所选服务商，识别和测试都可能产生费用。密钥保存在 Obsidian 密钥存储中。点「同步到对端」会通过加密连接把**配置和密钥一起发送**给配对设备，在接收端确认后保存。不开启 AI 也可以离线绘图、保留手写公式或手动输入 LaTeX。

## 其他功能

- **手写与标注**　支持压感笔、荧光笔和橡皮擦。在 iPad 上用 Apple Pencil 书写，单指平移，双指缩放。
- **图表与模板**　可搜索思维导图、流程图等 14 个模板。选中图形后点「+」可添加相连的节点，移动图形时连线会跟随。
- **保存与导出**　整张画板或选区都可复制、导出为 PNG 或 SVG。可编辑的 SVG 保存在仓库的 `Sketchleaf/` 目录，请一起备份。删除笔记中的画板块会保留原文件。

![iPad 画板工具栏和流程图](https://raw.githubusercontent.com/lfu-frank/sketchleaf/main/docs/tablet.png)

## 设置速览

| 分区 | 可以调整什么 |
| --- | --- |
| LaTeX 手写识别 | 选择服务商和模型，测试连接，同步或清除密钥。 |
| 本机操作与外观 | 切换中英文、操作模式和画布明暗。平板还可调整工具栏位置和防误触。 |
| 画板与书写 | 选择空白、点阵、方格、横线或康奈尔纸张，设置画笔颜色、粗细、压感、停笔拉直、插入后直接编辑和平板擦完自动返回。 |
| 跨设备 | 扫码配对、自动重连、进入伴随模式或移除配对。在连接选项中选择局域网地址或 Worker。 |
| 维护与自检 | 用临时画板运行自检，或恢复绘图默认设置。已有画板会保留。 |

[手动安装](docs/guide.md#manual-installation) · [连接排查](docs/guide.md#connection-settings) · [反馈问题](https://github.com/lfu-frank/sketchleaf/issues) · [MIT 许可](LICENSE)
