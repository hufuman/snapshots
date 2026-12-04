import { beforeEach, describe, expect, it, vi } from "vitest";
import app from "../index";

describe("/snapshots/api", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it("returns 400 when url is missing", async () => {
		const req = new Request("http://localhost/snapshots/api/fetch", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({}),
		});
		const res = await app.fetch(req, {} as never, {} as never);
		expect(res.status).toBe(400);
	});

	it("returns proxied image bytes", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("img-bytes", {
					status: 200,
					headers: { "content-type": "image/png" },
				}),
			),
		);
		const req = new Request(
			"http://localhost/snapshots/api/image?url=https%3A%2F%2Fexample.com%2Fa.png",
		);
		const res = await app.fetch(req, {} as never, {} as never);
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toBe("image/png");
		expect(await res.text()).toBe("img-bytes");
	});

	it("returns fetched html on success", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue(
				new Response("<html><body>Hello</body></html>", {
					status: 200,
					headers: { "content-type": "text/html; charset=utf-8" },
				}),
			),
		);
		const req = new Request("http://localhost/snapshots/api/fetch", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ url: "https://example.com" }),
		});
		const res = await app.fetch(req, {} as never, {} as never);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { html: string };
		expect(body.html).toContain("Hello");
	});
});
