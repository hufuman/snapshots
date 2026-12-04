import { Hono } from "hono";
import { fetchHtmlDocument } from "./fetch-html";
import { fetchPublicImage } from "./fetch-image";
import { API_FETCH_PATH, API_IMAGE_PATH } from "../shared/paths";

const app = new Hono<{ Bindings: Env }>();

app.get(API_IMAGE_PATH, async (c) => {
	try {
		const url = c.req.query("url");
		if (!url) {
			return c.json({ error: "Missing url parameter" }, 400);
		}
		const image = await fetchPublicImage(url);
		return new Response(image.bytes, {
			headers: {
				"content-type": image.contentType,
				"cache-control": "public, max-age=86400",
			},
		});
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "Failed to fetch image";
		if (
			message === "URL is not allowed" ||
			message.startsWith("Image request failed") ||
			message === "URL did not return an image" ||
			message === "Image is too large"
		) {
			return c.json({ error: message }, 400);
		}
		return c.json({ error: "Image fetch failed" }, 500);
	}
});

app.post(API_FETCH_PATH, async (c) => {
	try {
		const body = await c.req.json<{ url?: string }>();
		if (!body.url) {
			return c.json({ error: "Missing url parameter" }, 400);
		}
		const result = await fetchHtmlDocument(body.url);
		return c.json(result);
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "Failed to extract page content";

		if (
			message === "URL is not allowed" ||
			message === "URL did not return HTML" ||
			message.startsWith("Target request failed")
		) {
			return c.json({ error: message }, 400);
		}
		return c.json({ error: "Extraction failed, please try again later" }, 500);
	}
});

export default app;
