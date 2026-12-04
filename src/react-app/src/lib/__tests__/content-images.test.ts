import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	normalizePreviewImages,
	prepareImagesForCapture,
} from "../content-images";

describe("content-images", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	it("removes remote figures when image fetch fails", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockRejectedValue(new Error("network down")),
		);

		const root = document.createElement("article");
		root.innerHTML =
			'<section class="paper-content"><figure class="embed-media" data-remote-src="https://example.invalid/broken.png"></figure><p>Body</p></section>';
		document.body.appendChild(root);

		normalizePreviewImages(root);
		await prepareImagesForCapture(root);

		expect(root.querySelector(".embed-media")).toBeNull();
		expect(root.querySelector(".paper-content p")?.textContent).toBe("Body");
		root.remove();
	});

	it("inlines images before capture and drops broken markdown images", async () => {
		const png = new Uint8Array([
			137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0,
			1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68,
			65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0,
			73, 69, 78, 68, 174, 66, 96, 130,
		]);

		vi.stubGlobal(
			"fetch",
			vi.fn().mockImplementation(async (input: RequestInfo | URL) => {
				const url = String(input);
				if (url.includes("/snapshots/api/image")) {
					return new Response(png, {
						status: 200,
						headers: { "content-type": "image/png" },
					});
				}
				throw new Error("blocked");
			}),
		);

		const root = document.createElement("article");
		root.innerHTML =
			'<section class="paper-content"><figure class="embed-media" data-remote-src="https://pbs.twimg.com/media/Example?format=jpg&amp;name=large"></figure></section>';
		document.body.appendChild(root);

		await prepareImagesForCapture(root);

		const img = root.querySelector(".embed-media img") as HTMLImageElement | null;
		expect(img?.src.startsWith("data:image/")).toBe(true);
		root.remove();
	});
});
