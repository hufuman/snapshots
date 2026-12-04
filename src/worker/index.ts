import { Hono } from "hono";
import { fetchHtmlDocument } from "./fetch-html";
import { fetchPublicImage } from "./fetch-image";
import { API_FETCH_PATH, API_IMAGE_PATH } from "../shared/paths";

const app = new Hono<{ Bindings: Env }>();

app.get(API_IMAGE_PATH, async (c) => {
	try {
		const url = c.req.query("url");
		if (!url) {
			return c.json({ error: "缺少 url 参数" }, 400);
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
			error instanceof Error ? error.message : "无法获取图片";
		if (
			message === "URL is not allowed" ||
			message.startsWith("Image request failed") ||
			message === "URL did not return an image" ||
			message === "Image is too large"
		) {
			return c.json({ error: message }, 400);
		}
		return c.json({ error: "图片获取失败" }, 500);
	}
});

app.post(API_FETCH_PATH, async (c) => {
	try {
		const body = await c.req.json<{ url?: string }>();
		if (!body.url) {
			return c.json({ error: "缺少 url 参数" }, 400);
		}
		const result = await fetchHtmlDocument(body.url);
		return c.json(result);
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "无法提取网页内容";

		if (
			message === "URL is not allowed" ||
			message === "URL did not return HTML" ||
			message.startsWith("Target request failed")
		) {
			return c.json({ error: message }, 400);
		}
		return c.json({ error: "提取失败，请稍后再试" }, 500);
	}
});

export default app;
