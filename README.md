<h1 align="center">Snapshots</h1>

<p align="center">
  <b>Any page. One clean image.</b><br>
  Paste a link or some Markdown — get a tidy, readable long image with a QR code back to the source,<br>
  ready to drop into any chat or post. Free, no sign-up, nothing stored.
</p>

<p align="center">
  <a href="https://dotapps.dev/snapshots/"><b>Open Snapshots</b></a> ·
  <a href="https://dotapps.dev/en/snapshots/">About</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Hono-4-E36002?logo=hono&logoColor=white" alt="Hono">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT">
</p>

---

## What it does

Sharing an article in a chat usually means a bare link nobody opens, or a stack of cropped screenshots. Snapshots re-lays the content out on paper instead:

- **Link only** — extracts the article's title, text and images (Mozilla Readability) and puts a QR code to the original in the corner. Text around the link is fine; it finds the URL.
- **Markdown only** — renders headings, lists, quotes, tables and highlighted code as a clean document, live as you type.
- **Link + Markdown** — your own Markdown as the content, the QR code pointing at the link. Good for sharing a summary.
- **Three paper styles** — light, dark and frosted glass.
- **Copy to clipboard** as a 2× PNG.
- Interface in English, 简体中文, 繁體中文, 日本語 and Français.

It is a readable re-layout, not a pixel-perfect screenshot of the site.

## Privacy

The Worker does exactly two things: fetch the public HTML page you asked for, and proxy its images (so the canvas isn't tainted by CORS). Extraction, layout and image rendering all happen in your browser. Nothing is stored, there are no accounts and no tracking.

Server-side safeguards: requests to private, loopback and link-local addresses are refused (SSRF check), only `text/html` and images are accepted, with timeouts (8 s / 12 s) and size limits.

## Tech

| Part | Stack |
| --- | --- |
| Frontend | React 19, Vite, `@mozilla/readability`, `markdown-it` + `highlight.js`, `dompurify`, `modern-screenshot`, `qrcode` |
| API | Hono on Cloudflare Workers: `POST /snapshots/api/fetch`, `GET /snapshots/api/image` |
| Tests | Vitest + Testing Library + happy-dom |

```
src/worker/            Hono API: HTML fetch, image proxy, SSRF guard
src/shared/paths.ts    base path (/snapshots) shared by API and frontend
src/react-app/App.tsx  main UI
src/react-app/src/lib  extraction, Markdown, QR placement, capture, i18n
src/react-app/src/components  document / card preview
```

## Development

Requires Node.js 22+.

```bash
npm install
npm run dev     # Vite + Worker at http://localhost:5173/
npm test
npm run lint
```

### Deploy your own

`wrangler.json` deploys it as a standalone Worker (frontend as static assets, API run first for `/snapshots/api/*`):

```bash
npm run build
npx wrangler deploy
```

The hosted version at [dotapps.dev/snapshots](https://dotapps.dev/snapshots/) is built with `vite.site.config.ts` and shipped together with the [Dot Apps](https://dotapps.dev) site.

## More from Dot Apps

- [LidKeeper](https://github.com/hufuman/LidKeeper) — keep your MacBook awake with the lid closed, with overheat protection.
- All apps: [dotapps.dev](https://dotapps.dev)

## License

[MIT](LICENSE)
