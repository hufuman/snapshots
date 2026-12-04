import { describe, expect, it } from "vitest";
import { extractFirstHttpUrl } from "../extract-url";

describe("extractFirstHttpUrl", () => {
	it("returns a plain URL unchanged", () => {
		expect(extractFirstHttpUrl("https://example.com/post")).toBe(
			"https://example.com/post",
		);
	});

	it("extracts the first URL from mixed text", () => {
		expect(
			extractFirstHttpUrl(
				"Check this out https://x.com/ruanyf/status/2115979000384553316?a=1 pretty interesting",
			),
		).toBe("https://x.com/ruanyf/status/2115979000384553316?a=1");
	});

	it("strips trailing punctuation after the URL", () => {
		expect(extractFirstHttpUrl("Shared: https://example.com/article.")).toBe(
			"https://example.com/article",
		);
	});

	it("strips trailing full-width CJK punctuation after the URL", () => {
		// CJK fixture on purpose: full-width colon and ideographic full stop
		expect(
			extractFirstHttpUrl("\u5206\u4EAB\uFF1Ahttps://example.com/article\u3002"),
		).toBe("https://example.com/article");
	});

	it("returns null when no URL is present", () => {
		expect(extractFirstHttpUrl("Just text, no link here")).toBeNull();
	});
});
