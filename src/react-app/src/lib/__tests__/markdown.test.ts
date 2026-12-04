import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../markdown";

describe("renderMarkdown", () => {
	it("renders headings and strong text", () => {
		const html = renderMarkdown("# 标题\n\n这里有 **加粗** 文本");
		expect(html).toContain("<h1");
		expect(html).toContain("标题");
		expect(html).toContain("<strong>加粗</strong>");
	});

	it("sanitizes script tags", () => {
		const html = renderMarkdown("hello<script>alert(1)</script>");
		expect(html).not.toContain("<script>");
		expect(html).toContain("hello");
	});
});
