<h1 align="center">Snapshots</h1>

<p align="center">
  <b>任何网页，一张干净的长图。</b><br>
  粘贴一个链接或一段 Markdown，得到排版整洁、附带原文二维码的长图，<br>
  发到微信群、朋友圈都好看。免费、无需注册、不保存任何内容。
</p>

<p align="center">
  <a href="https://dotapps.dev/snapshots/?lang=zh-Hans"><b>打开 Snapshots</b></a> ·
  <a href="https://dotapps.dev/zh-Hans/snapshots/">介绍</a> ·
  <a href="README.md">English</a>
</p>

---

## 能做什么

在聊天里分享文章，要么是没人点开的链接，要么是一堆裁剪截图。Snapshots 把内容重新排在纸面上：

- **只填链接**：用 Mozilla Readability 提取标题、正文和图片，角落放上指向原文的二维码。链接前后带文字也没关系，会自动识别 URL。
- **只填 Markdown**：实时渲染标题、列表、引用、表格和带高亮的代码。
- **链接 + Markdown**：用你写的 Markdown 作为内容，二维码指向链接，适合分享自己写的摘要。
- **三种纸张风格**：浅色、深色、毛玻璃。
- **一键复制** 2× 高清 PNG。
- 界面支持 English、简体中文、繁體中文、日本語、Français。

它是可读的重新排版，不是网页的像素级截图。

## 隐私

Worker 只做两件事：抓取你指定的公开 HTML 页面，以及代理其中的图片（避免 CORS 导致画布无法导出）。正文提取、排版和出图都在浏览器里完成。不保存任何内容，没有账号，没有追踪。

服务端防护：拒绝内网、回环、链路本地地址（SSRF 校验），只接受 `text/html` 和图片，并有超时（8 秒 / 12 秒）和体积上限。

## 开发

需要 Node.js 22+。

```bash
npm install
npm run dev     # Vite + Worker，http://localhost:5173/
npm test
npm run lint
```

自行部署：`npm run build && npx wrangler deploy`（`wrangler.json` 会把前端作为静态资源、`/snapshots/api/*` 交给 Worker）。线上版 [dotapps.dev/snapshots](https://dotapps.dev/snapshots/) 用 `vite.site.config.ts` 构建，随 [Dot Apps](https://dotapps.dev) 官网一起发布。

## 同系列

- [LidKeeper](https://github.com/hufuman/LidKeeper)：合盖不睡眠的 macOS 菜单栏工具，带过热保护。
- 全部应用：[dotapps.dev](https://dotapps.dev)

## 许可

[MIT](LICENSE)
