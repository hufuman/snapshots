import { describe, expect, it } from "vitest";
import { validatePublicHttpUrl } from "../ssrf";

describe("validatePublicHttpUrl", () => {
	it("accepts a normal https url", () => {
		const result = validatePublicHttpUrl("https://example.com/path?q=1");
		expect(result.toString()).toBe("https://example.com/path?q=1");
	});

	it("rejects localhost", () => {
		expect(() => validatePublicHttpUrl("http://localhost:3000")).toThrow(
			"URL is not allowed",
		);
	});

	it("rejects private ip ranges", () => {
		expect(() => validatePublicHttpUrl("http://127.0.0.1")).toThrow(
			"URL is not allowed",
		);
		expect(() => validatePublicHttpUrl("http://10.1.2.3")).toThrow(
			"URL is not allowed",
		);
	});

	it("rejects non-http protocols", () => {
		expect(() => validatePublicHttpUrl("file:///etc/passwd")).toThrow(
			"URL is not allowed",
		);
	});
});
