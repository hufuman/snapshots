import { Readability } from "@mozilla/readability";
import { t } from "./i18n";

export type ExtractedContent = {
	title: string;
	byline?: string | null;
	contentHtml: string;
	excerpt?: string | null;
	ogTitle?: string;
	ogDescription?: string;
	ogImage?: string;
	sourceUrl: string;
};

function getMeta(doc: Document, key: string): string | undefined {
	const node = doc.querySelector(
		`meta[property="${key}"], meta[name="${key}"]`,
	) as HTMLMetaElement | null;
	return node?.content?.trim() || undefined;
}

function textFromHtml(html: string): string {
	return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function isXStatusUrl(sourceUrl: string): boolean {
	try {
		const { hostname, pathname } = new URL(sourceUrl);
		const host = hostname.replace(/^www\./, "").toLowerCase();
		return (
			(host === "x.com" ||
				host === "twitter.com" ||
				host === "mobile.twitter.com") &&
			/\/status\/\d+/.test(pathname)
		);
	} catch {
		return false;
	}
}

function containsSnippet(contentHtml: string, snippet: string): boolean {
	const haystack = textFromHtml(contentHtml).replace(/\s+/g, " ");
	const needle = snippet.replace(/\s+/g, " ").trim().slice(0, 32);
	return needle.length > 0 && haystack.includes(needle);
}

function preferOpenGraphContent(
	contentHtml: string | undefined,
	ogDescription: string | undefined,
	sourceUrl: string,
): boolean {
	if (!ogDescription) {
		return false;
	}
	if (!contentHtml) {
		return true;
	}
	if (containsSnippet(contentHtml, ogDescription)) {
		return false;
	}
	// X status pages hydrate in the browser. The static HTML keeps the tweet
	// in OG tags and renders a login wall for Readability to scrape.
	return isXStatusUrl(sourceUrl);
}

function escapeHtml(text: string): string {
	return text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

function articleFromPlainText(text: string): string {
	const paragraphs = text
		.split(/\n+/)
		.map((line) => line.trim())
		.filter(Boolean)
		.map((line) => `<p>${escapeHtml(line)}</p>`)
		.join("");
	return `<article>${paragraphs || `<p>${t().noContent}</p>`}</article>`;
}

function decodeHtmlEntities(value: string): string {
	return value
		.replaceAll("&amp;", "&")
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"');
}

function extractXStatusScreenReaderText(doc: Document): string | undefined {
	const h1 = doc.querySelector("h1.sr-only");
	const raw = h1?.textContent?.trim();
	if (!raw) {
		return undefined;
	}
	const quoted = raw.match(/^[^:]+:\s*"([\s\S]+)"\s*$/);
	if (quoted?.[1]) {
		return quoted[1].trim();
	}
	const unquoted = raw.match(/^[^:]+:\s*(.+)$/s);
	return unquoted?.[1]?.trim() || raw;
}

function appendOgImageFigure(articleHtml: string, imageUrl?: string): string {
	if (!imageUrl?.trim()) {
		return articleHtml;
	}
	const src = escapeHtml(decodeHtmlEntities(imageUrl.trim()));
	const figure = `<figure class="embed-media" data-remote-src="${src}"></figure>`;
	if (articleHtml.endsWith("</article>")) {
		return articleHtml.replace("</article>", `${figure}</article>`);
	}
	return `${articleHtml}${figure}`;
}

function looksTruncated(text: string): boolean {
	return /(?:\.{3}|…|⋯)\s*$/.test(text.trim());
}

function collectJsonLdTexts(data: unknown, out: string[]): void {
	if (!data) {
		return;
	}
	if (Array.isArray(data)) {
		for (const item of data) {
			collectJsonLdTexts(item, out);
		}
		return;
	}
	if (typeof data !== "object") {
		return;
	}
	const obj = data as Record<string, unknown>;
	if (obj["@graph"]) {
		collectJsonLdTexts(obj["@graph"], out);
	}
	for (const key of ["articleBody", "text"]) {
		const value = obj[key];
		if (typeof value === "string" && value.trim()) {
			out.push(value.trim());
		}
	}
}

function jsonLdBodies(doc: Document): string[] {
	const texts: string[] = [];
	for (const script of doc.querySelectorAll(
		'script[type="application/ld+json"]',
	)) {
		try {
			collectJsonLdTexts(JSON.parse(script.textContent || ""), texts);
		} catch {
			// Ignore malformed JSON-LD blocks.
		}
	}
	return texts;
}

function pickCompleteContent(candidates: string[]): string | undefined {
	const ranked = candidates
		.map((html) => {
			const text = textFromHtml(html);
			return { html, text, length: text.length, truncated: looksTruncated(text) };
		})
		.filter((item) => item.length > 0)
		.sort((a, b) => {
			if (a.truncated !== b.truncated) {
				return a.truncated ? 1 : -1;
			}
			return b.length - a.length;
		});
	return ranked[0]?.html;
}

export function extractFromHtml(
	html: string,
	sourceUrl: string,
): ExtractedContent {
	const doc = new DOMParser().parseFromString(html, "text/html");
	const ogTitle = getMeta(doc, "og:title");
	const ogDescription = getMeta(doc, "og:description");
	const ogImage = getMeta(doc, "og:image");
	const documentTitle = doc.title.trim();
	const structuredBodies = jsonLdBodies(doc);

	const readable = new Readability(doc).parse();
	const readableContent = readable?.content ?? undefined;
	const useOpenGraph = preferOpenGraphContent(
		readableContent,
		ogDescription,
		sourceUrl,
	);

	const title = useOpenGraph
		? ogTitle || readable?.title || documentTitle || t().untitled
		: readable?.title || ogTitle || documentTitle || t().untitled;

	const xStatus = isXStatusUrl(sourceUrl);
	const xStatusText = xStatus ? extractXStatusScreenReaderText(doc) : undefined;

	const candidates: string[] = [];
	if (readableContent && !useOpenGraph && !xStatus) {
		candidates.push(readableContent);
	}
	if (xStatusText) {
		candidates.push(articleFromPlainText(xStatusText));
	}
	for (const body of structuredBodies) {
		candidates.push(articleFromPlainText(body));
	}
	if (ogDescription) {
		candidates.push(articleFromPlainText(ogDescription));
	}

	let contentHtml =
		pickCompleteContent(candidates) ||
		`<article><p>${t().noContent}</p></article>`;

	if (xStatus) {
		contentHtml = appendOgImageFigure(contentHtml, ogImage);
	}

	return {
		title,
		byline: readable?.byline,
		contentHtml,
		excerpt: useOpenGraph
			? ogDescription
			: readable?.excerpt || ogDescription,
		ogTitle,
		ogDescription,
		ogImage,
		sourceUrl,
	};
}
