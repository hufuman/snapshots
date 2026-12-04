import { describe, expect, it, vi } from "vitest";
import { fetchHtmlDocument } from "../fetch-html";

describe("fetchHtmlDocument", () => {
	it("returns html payload with final URL", async () => {
		const mockFetch = vi.fn().mockResolvedValue(
			new Response("<html><body>ok</body></html>", {
				status: 200,
				headers: { "content-type": "text/html; charset=utf-8" },
			}),
		);

		const result = await fetchHtmlDocument("https://example.com", {
			fetchFn: mockFetch,
			timeoutMs: 500,
		});

		expect(result.contentType).toContain("text/html");
		expect(result.html).toContain("<html>");
		expect(result.finalUrl).toBe("https://example.com/");
	});

	it("rejects non-html responses", async () => {
		const mockFetch = vi.fn().mockResolvedValue(
			new Response("{}", {
				status: 200,
				headers: { "content-type": "application/json" },
			}),
		);

		await expect(
			fetchHtmlDocument("https://example.com", { fetchFn: mockFetch }),
		).rejects.toThrow("URL did not return HTML");
	});
});
