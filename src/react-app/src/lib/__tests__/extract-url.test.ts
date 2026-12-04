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
				"看看这条 https://x.com/ruanyf/status/2115979000384553316?a=1 很有意思",
			),
		).toBe("https://x.com/ruanyf/status/2115979000384553316?a=1");
	});

	it("strips trailing punctuation after the URL", () => {
		expect(
			extractFirstHttpUrl("分享：https://example.com/article。"),
		).toBe("https://example.com/article");
	});

	it("returns null when no URL is present", () => {
		expect(extractFirstHttpUrl("只有文字，没有链接")).toBeNull();
	});
});
