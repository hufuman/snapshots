import type { ExtractedContent } from "./extract";
import { t } from "./i18n";

export function urlPlaceholderHtml(): string {
	return `<article><p>${t().placeholder}</p></article>`;
}

export type ResolvedPreview = {
	title?: string;
	contentHtml: string;
	sourceUrl?: string;
	qrUrl?: string;
};

export function resolvePreview(input: {
	url: string;
	markdown: string;
	extracted: ExtractedContent | null;
	markdownHtml: string;
}): ResolvedPreview {
	const url = input.url.trim();
	const markdown = input.markdown.trim();
	const hasUrl = url.length > 0;
	const hasMarkdown = markdown.length > 0;

	if (hasUrl && hasMarkdown) {
		return {
			contentHtml: input.markdownHtml,
			qrUrl: url,
		};
	}

	if (hasMarkdown) {
		return {
			contentHtml: input.markdownHtml,
		};
	}

	if (hasUrl) {
		return {
			title: input.extracted?.title || t().urlPreviewTitle,
			contentHtml: input.extracted?.contentHtml || urlPlaceholderHtml(),
			sourceUrl: input.extracted?.sourceUrl,
			qrUrl: url,
		};
	}

	return {
		contentHtml: urlPlaceholderHtml(),
	};
}
