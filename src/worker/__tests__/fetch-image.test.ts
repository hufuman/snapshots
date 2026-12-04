import { describe, expect, it, vi } from "vitest";
import { fetchPublicImage } from "../fetch-image";

describe("fetchPublicImage", () => {
	it("returns image bytes for image responses", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("abc", {
					status: 200,
					headers: { "content-type": "image/jpeg" },
				}),
			),
		);
		const result = await fetchPublicImage("https://example.com/a.jpg");
		expect(result.contentType).toBe("image/jpeg");
		expect(new TextDecoder().decode(result.bytes)).toBe("abc");
	});

	it("rejects non-image content types", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("nope", {
					status: 200,
					headers: { "content-type": "text/html" },
				}),
			),
		);
		await expect(fetchPublicImage("https://example.com/a.jpg")).rejects.toThrow(
			"URL did not return an image",
		);
	});
});
