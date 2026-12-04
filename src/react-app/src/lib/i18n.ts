// Shares the localStorage 'lang' key with the dotapps.dev site (values are path codes: en / zh-hans / zh-hant / ja / fr)
export const LANGS = [
	{ code: "en", html: "en", label: "English" },
	{ code: "zh-hans", html: "zh-Hans", label: "简体中文" },
	{ code: "zh-hant", html: "zh-Hant", label: "繁體中文" },
	{ code: "ja", html: "ja", label: "日本語" },
	{ code: "fr", html: "fr", label: "Français" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];

const en = {
	title: "Snapshots",
	eyebrow: "URL / Markdown → shareable image",
	back: "Dot Apps",
	language: "Language",
	about: "About",
	input: "Input",
	urlPlaceholder: "Paste a URL — surrounding text is fine",
	fetch: "Extract page",
	fetching: "Extracting…",
	mdPlaceholder: "Paste Markdown (works together with a URL)",
	hint: "URL only: extracts the page and adds a QR code. Markdown only: renders the document. Both: renders the Markdown with a QR code pointing to the URL.",
	background: "Background",
	themes: { frosted: "Frosted", dark: "Dark", light: "Light" },
	export: "Export",
	copy: "Copy to clipboard",
	credit: "Add dotapps.dev/snapshots credit",
	preview: "Preview",
	errNoUrl: "Enter a URL first",
	errBadUrl: "No valid URL found in the input",
	errApi: (status: number) => `Extraction service unavailable (${status})`,
	errFetch: "Extraction failed, please try again later",
	errCopy: "Copy failed",
	errClipboard: "This browser can’t copy images to the clipboard",
	errNotAllowed: "This URL can’t be fetched (private or unsupported address)",
	errNotHtml: "That URL didn’t return a web page",
	errTarget: (status: string) => `The site responded with an error (${status})`,
	okFetched: "Page extracted — ready to copy as an image.",
	okCopied: "Image copied to clipboard",
	placeholder:
		"Enter a URL and click “Extract page”, or paste Markdown — a readable long image appears here.",
	urlPreviewTitle: "Web page preview",
	untitled: "Untitled page",
	noContent: "No article text could be extracted.",
	qrAlt: "QR code for the link",
};

type Dict = typeof en;

const zhHans: Dict = {
	title: "Snapshots 暗房",
	eyebrow: "URL / Markdown 出图",
	back: "Dot Apps",
	language: "语言",
	about: "使用说明",
	input: "输入",
	urlPlaceholder: "粘贴 URL，或与说明文字混在一起",
	fetch: "提取网页内容",
	fetching: "提取中...",
	mdPlaceholder: "粘贴 Markdown（可与 URL 同时使用）",
	hint: "只填 URL 提取网页并生成二维码；只填 Markdown 按文档出图；两者都填时按 Markdown 出图，二维码指向 URL。",
	background: "背景",
	themes: { frosted: "磨砂", dark: "深色", light: "浅色" },
	export: "导出",
	copy: "复制到剪贴板",
	credit: "添加 dotapps.dev/snapshots 署名",
	preview: "预览",
	errNoUrl: "请先输入 URL",
	errBadUrl: "未在输入中识别到有效 URL",
	errApi: (status) => `提取接口不可用（${status}）`,
	errFetch: "提取失败，请稍后再试",
	errCopy: "复制失败",
	errClipboard: "当前浏览器不支持剪贴板图片复制",
	errNotAllowed: "不支持抓取这个地址（内网或非法地址）",
	errNotHtml: "这个 URL 返回的不是网页",
	errTarget: (status) => `目标网站返回错误（${status}）`,
	okFetched: "网页提取成功，可以复制为长图。",
	okCopied: "图片已复制到剪贴板",
	placeholder:
		"输入 URL 后点击“提取网页内容”，或直接粘贴 Markdown，这里会显示可读长图。",
	urlPreviewTitle: "网页提取预览",
	untitled: "未命名页面",
	noContent: "未提取到正文内容。",
	qrAlt: "链接二维码",
};

const zhHant: Dict = {
	title: "Snapshots 暗房",
	eyebrow: "URL / Markdown 轉圖片",
	back: "Dot Apps",
	language: "語言",
	about: "使用說明",
	input: "輸入",
	urlPlaceholder: "貼上 URL，或與說明文字混在一起",
	fetch: "擷取網頁內容",
	fetching: "擷取中...",
	mdPlaceholder: "貼上 Markdown（可與 URL 同時使用）",
	hint: "只填 URL 會擷取網頁並產生 QR Code；只填 Markdown 依文件出圖；兩者都填時依 Markdown 出圖，QR Code 指向 URL。",
	background: "背景",
	themes: { frosted: "霧面", dark: "深色", light: "淺色" },
	export: "匯出",
	copy: "複製到剪貼簿",
	credit: "加上 dotapps.dev/snapshots 署名",
	preview: "預覽",
	errNoUrl: "請先輸入 URL",
	errBadUrl: "輸入中沒有可辨識的有效 URL",
	errApi: (status) => `擷取服務無法使用（${status}）`,
	errFetch: "擷取失敗，請稍後再試",
	errCopy: "複製失敗",
	errClipboard: "目前的瀏覽器不支援複製圖片到剪貼簿",
	errNotAllowed: "不支援擷取這個位址（內網或不合法位址）",
	errNotHtml: "這個 URL 回傳的不是網頁",
	errTarget: (status) => `目標網站回傳錯誤（${status}）`,
	okFetched: "網頁擷取成功，可以複製成長圖。",
	okCopied: "圖片已複製到剪貼簿",
	placeholder:
		"輸入 URL 後點「擷取網頁內容」，或直接貼上 Markdown，這裡會顯示可讀的長圖。",
	urlPreviewTitle: "網頁擷取預覽",
	untitled: "未命名頁面",
	noContent: "未擷取到正文內容。",
	qrAlt: "連結 QR Code",
};

const ja: Dict = {
	title: "Snapshots",
	eyebrow: "URL / Markdown を画像に",
	back: "Dot Apps",
	language: "言語",
	about: "使い方",
	input: "入力",
	urlPlaceholder: "URL を貼り付け（前後に文章があっても OK）",
	fetch: "ページを抽出",
	fetching: "抽出中…",
	mdPlaceholder: "Markdown を貼り付け（URL と併用可）",
	hint: "URL のみ：ページを抽出して QR コードを付けます。Markdown のみ：文書として画像化。両方：Markdown を画像化し、QR コードは URL を指します。",
	background: "背景",
	themes: { frosted: "すりガラス", dark: "ダーク", light: "ライト" },
	export: "書き出し",
	copy: "クリップボードにコピー",
	credit: "dotapps.dev/snapshots のクレジットを表示",
	preview: "プレビュー",
	errNoUrl: "先に URL を入力してください",
	errBadUrl: "入力から有効な URL が見つかりません",
	errApi: (status) => `抽出サービスを利用できません（${status}）`,
	errFetch: "抽出に失敗しました。しばらくしてから再試行してください",
	errCopy: "コピーに失敗しました",
	errClipboard: "このブラウザは画像のクリップボードコピーに対応していません",
	errNotAllowed: "この URL は取得できません（プライベートまたは非対応のアドレス）",
	errNotHtml: "この URL はウェブページを返しませんでした",
	errTarget: (status) => `サイトがエラーを返しました（${status}）`,
	okFetched: "抽出しました。画像としてコピーできます。",
	okCopied: "画像をクリップボードにコピーしました",
	placeholder:
		"URL を入力して「ページを抽出」を押すか、Markdown を貼り付けると、ここに読みやすい長い画像が表示されます。",
	urlPreviewTitle: "ウェブページのプレビュー",
	untitled: "無題のページ",
	noContent: "本文を抽出できませんでした。",
	qrAlt: "リンクの QR コード",
};

const fr: Dict = {
	title: "Snapshots",
	eyebrow: "URL / Markdown → image à partager",
	back: "Dot Apps",
	language: "Langue",
	about: "À propos",
	input: "Entrée",
	urlPlaceholder: "Collez une URL — le texte autour ne gêne pas",
	fetch: "Extraire la page",
	fetching: "Extraction…",
	mdPlaceholder: "Collez du Markdown (combinable avec une URL)",
	hint: "URL seule : extrait la page et ajoute un QR code. Markdown seul : rend le document. Les deux : rend le Markdown avec un QR code vers l’URL.",
	background: "Fond",
	themes: { frosted: "Givré", dark: "Sombre", light: "Clair" },
	export: "Export",
	copy: "Copier dans le presse-papiers",
	credit: "Ajouter la mention dotapps.dev/snapshots",
	preview: "Aperçu",
	errNoUrl: "Saisissez d’abord une URL",
	errBadUrl: "Aucune URL valide trouvée dans la saisie",
	errApi: (status) => `Service d’extraction indisponible (${status})`,
	errFetch: "Échec de l’extraction, réessayez plus tard",
	errCopy: "Échec de la copie",
	errClipboard: "Ce navigateur ne peut pas copier d’images dans le presse-papiers",
	errNotAllowed: "Cette URL ne peut pas être récupérée (adresse privée ou non prise en charge)",
	errNotHtml: "Cette URL ne renvoie pas une page web",
	errTarget: (status) => `Le site a renvoyé une erreur (${status})`,
	okFetched: "Page extraite — prête à être copiée en image.",
	okCopied: "Image copiée dans le presse-papiers",
	placeholder:
		"Saisissez une URL puis « Extraire la page », ou collez du Markdown : une image longue et lisible apparaît ici.",
	urlPreviewTitle: "Aperçu de la page",
	untitled: "Page sans titre",
	noContent: "Aucun texte n’a pu être extrait.",
	qrAlt: "QR code du lien",
};

const DICTS: Record<Lang, Dict> = {
	en,
	"zh-hans": zhHans,
	"zh-hant": zhHant,
	ja,
	fr,
};

function isLang(value: unknown): value is Lang {
	return LANGS.some((l) => l.code === value);
}

export function detectLang(): Lang {
	// ?lang=xx is set when arriving from the main site and takes top priority
	if (typeof location !== "undefined") {
		const fromUrl = new URLSearchParams(location.search).get("lang");
		if (isLang(fromUrl)) return fromUrl;
	}
	try {
		const saved = localStorage.getItem("lang");
		if (isLang(saved)) return saved;
	} catch {
		// localStorage may be unavailable (e.g. private browsing)
	}
	const list =
		typeof navigator === "undefined"
			? []
			: navigator.languages?.length
				? navigator.languages
				: [navigator.language || "en"];
	for (const raw of list) {
		const l = raw.toLowerCase();
		if (/^zh-(hant|tw|hk|mo)/.test(l)) return "zh-hant";
		if (l.startsWith("zh")) return "zh-hans";
		const p = l.split("-")[0];
		if (isLang(p)) return p;
	}
	return "en";
}

let current: Lang = detectLang();

export function getLang(): Lang {
	return current;
}

export function setLang(lang: Lang): void {
	current = lang;
	try {
		localStorage.setItem("lang", lang);
	} catch {
		// ignore
	}
	if (typeof document !== "undefined") {
		document.documentElement.lang =
			LANGS.find((l) => l.code === lang)?.html ?? "en";
	}
}

export function t(): Dict {
	return DICTS[current];
}

// Translate the English error messages returned by the Worker into the current language
export function translateApiError(message: string | undefined): string {
	const d = t();
	if (!message) return d.errFetch;
	if (message === "Missing url parameter") return d.errNoUrl;
	if (message === "URL is not allowed") return d.errNotAllowed;
	if (message === "URL did not return HTML") return d.errNotHtml;
	const m = message.match(/^Target request failed \((\d+)\)$/);
	if (m) return d.errTarget(m[1]);
	return d.errFetch;
}
