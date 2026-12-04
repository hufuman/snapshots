import { describe, expect, it } from "vitest";
import { urlPlaceholderHtml, resolvePreview } from "../preview-mode";

const extracted = {
	title: "提取标题",
	contentHtml: "<article><p>提取正文</p></article>",
	sourceUrl: "https://example.com/final",
};

describe("resolvePreview", () => {
	it("uses URL extraction and QR when only URL is filled", () => {
		const preview = resolvePreview({
			url: "https://example.com/post",
			markdown: "   ",
			extracted,
			markdownHtml: "<h1>Markdown</h1>",
		});

		expect(preview).toEqual({
			title: "提取标题",
			contentHtml: "<article><p>提取正文</p></article>",
			sourceUrl: "https://example.com/final",
			qrUrl: "https://example.com/post",
		});
	});

	it("falls back to typed URL for QR before extraction finishes", () => {
		const preview = resolvePreview({
			url: "https://example.com/draft",
			markdown: "",
			extracted: null,
			markdownHtml: "<h1>Markdown</h1>",
		});

		expect(preview.title).toBe("网页提取预览");
		expect(preview.contentHtml).toBe(urlPlaceholderHtml());
		expect(preview.sourceUrl).toBeUndefined();
		expect(preview.qrUrl).toBe("https://example.com/draft");
	});

	it("uses markdown and hides QR when only markdown is filled", () => {
		const preview = resolvePreview({
			url: "",
			markdown: "# Hello",
			extracted,
			markdownHtml: "<h1>Hello</h1>",
		});

		expect(preview).toEqual({
			contentHtml: "<h1>Hello</h1>",
		});
	});

	it("uses markdown content and URL QR when both are filled", () => {
		const preview = resolvePreview({
			url: "https://example.com/share",
			markdown: "# 卡片",
			extracted,
			markdownHtml: "<h1>卡片</h1>",
		});

		expect(preview).toEqual({
			contentHtml: "<h1>卡片</h1>",
			qrUrl: "https://example.com/share",
		});
	});

	it("shows the empty placeholder when neither field is filled", () => {
		const preview = resolvePreview({
			url: "",
			markdown: "",
			extracted: null,
			markdownHtml: "",
		});

		expect(preview).toEqual({
			contentHtml: urlPlaceholderHtml(),
		});
	});
});
