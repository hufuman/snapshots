import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../markdown";

describe("renderMarkdown", () => {
	it("renders headings and strong text", () => {
		const html = renderMarkdown("# Heading\n\nSome **bold** text");
		expect(html).toContain("<h1");
		expect(html).toContain("Heading");
		expect(html).toContain("<strong>bold</strong>");
	});

	it("sanitizes script tags", () => {
		const html = renderMarkdown("hello<script>alert(1)</script>");
		expect(html).not.toContain("<script>");
		expect(html).toContain("hello");
	});
});
