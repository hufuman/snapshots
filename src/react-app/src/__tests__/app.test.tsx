import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../../App";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

describe("App", () => {
	it("shows validation error when URL is empty", async () => {
		render(<App />);
		fireEvent.click(screen.getByText("提取网页内容"));
		expect(await screen.findByText("请先输入 URL")).toBeTruthy();
	});

	it("keeps URL and markdown inputs on the same form", () => {
		render(<App />);
		expect(screen.queryByRole("button", { name: "URL" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Markdown" })).toBeNull();
		const url = screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起");
		const markdown = screen.getByPlaceholderText("粘贴 Markdown（可与 URL 同时使用）");
		fireEvent.change(markdown, { target: { value: "# 新标题" } });
		expect((markdown as HTMLTextAreaElement).value).toContain("新标题");
		expect((url as HTMLInputElement).value).toBe("");
		expect(screen.queryByText("Markdown 文档预览")).toBeNull();
	});

	it("shows a QR code for URL-only input and hides it for markdown-only", async () => {
		const { container } = render(<App />);
		const url = screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起");
		const markdown = screen.getByPlaceholderText("粘贴 Markdown（可与 URL 同时使用）");

		fireEvent.change(url, { target: { value: "https://example.com/post" } });
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeTruthy());

		fireEvent.change(url, { target: { value: "" } });
		fireEvent.change(markdown, { target: { value: "# 仅 Markdown" } });
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeNull());
		expect(screen.getByText("仅 Markdown")).toBeTruthy();
	});

	it("renders markdown content with a URL QR when both fields are filled", async () => {
		const { container } = render(<App />);
		fireEvent.change(screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起"), {
			target: { value: "https://example.com/share" },
		});
		fireEvent.change(screen.getByPlaceholderText("粘贴 Markdown（可与 URL 同时使用）"), {
			target: { value: "# 卡片正文" },
		});
		expect(await screen.findByText("卡片正文")).toBeTruthy();
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeTruthy());
		expect(screen.queryByText("网页提取预览")).toBeNull();
	});

	it("only keeps long-image output and clipboard export", () => {
		render(<App />);
		expect(screen.queryByText("输出模式")).toBeNull();
		expect(screen.queryByText("OG 卡片 1200×630")).toBeNull();
		expect(screen.queryByText("竖版卡片 1080×1350")).toBeNull();
		expect(screen.queryByText("下载 1x PNG")).toBeNull();
		expect(screen.queryByText("下载 2x PNG")).toBeNull();
		expect(screen.getByText("复制到剪贴板")).toBeTruthy();
		expect(screen.getByText("磨砂")).toBeTruthy();
		expect(screen.getByText("深色")).toBeTruthy();
		expect(screen.getByText("浅色")).toBeTruthy();
	});

	it("switches paper background themes", () => {
		const { container } = render(<App />);
		const paper = () => container.querySelector("article.paper-doc");
		const themeButton = (label: string) => screen.getByRole("button", { name: label });
		expect(paper()?.className).toContain("paper-light");
		expect(themeButton("浅色").className).toContain("selected");
		expect(themeButton("浅色").getAttribute("aria-pressed")).toBe("true");
		expect(themeButton("磨砂").className).not.toContain("selected");
		fireEvent.click(themeButton("磨砂"));
		expect(paper()?.className).toContain("paper-frosted");
		expect(paper()?.querySelector(".liquid-glass-field")).toBeTruthy();
		expect(container.querySelector(".preview-wrap-frosted")).toBeTruthy();
		expect(themeButton("磨砂").className).toContain("selected");
		expect(themeButton("磨砂").getAttribute("aria-pressed")).toBe("true");
		expect(themeButton("浅色").getAttribute("aria-pressed")).toBe("false");
		fireEvent.click(themeButton("深色"));
		expect(paper()?.className).toContain("paper-dark");
		expect(container.querySelector(".liquid-glass-field")).toBeNull();
		expect(container.querySelector(".preview-wrap-frosted")).toBeNull();
		expect(themeButton("深色").className).toContain("selected");
	});

	it("extracts the first URL from mixed input before fetching", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({
					finalUrl: "https://example.com/post",
					html: "<html><head><title>Hello</title></head><body><article><p>World</p></article></body></html>",
				}),
			}),
		);
		render(<App />);
		const url = screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起");
		fireEvent.change(url, {
			target: {
				value: "推荐 https://example.com/post 这篇文章",
			},
		});
		fireEvent.click(screen.getByText("提取网页内容"));
		await waitFor(() =>
			expect(screen.getByText("网页提取成功，可以复制为长图。")).toBeTruthy(),
		);
		expect((url as HTMLInputElement).value).toBe("https://example.com/post");
		expect(fetch).toHaveBeenCalledWith(
			"/snapshots/api/fetch",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ url: "https://example.com/post" }),
			}),
		);
	});

	it("extracts URL content and shows success message", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({
					finalUrl: "https://example.com/post",
					html: "<html><head><title>Hello</title></head><body><article><p>World</p></article></body></html>",
				}),
			}),
		);
		render(<App />);
		fireEvent.change(screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起"), {
			target: { value: "https://example.com/post" },
		});
		fireEvent.click(screen.getByText("提取网页内容"));
		await waitFor(() =>
			expect(screen.getByText("网页提取成功，可以复制为长图。")).toBeTruthy(),
		);
		expect(fetch).toHaveBeenCalledWith(
			"/snapshots/api/fetch",
			expect.objectContaining({ method: "POST" }),
		);
	});

	it("shows a clear error when extract API returns empty 404", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: false,
				status: 404,
				json: async () => {
					throw new SyntaxError("Unexpected end of JSON input");
				},
			}),
		);
		render(<App />);
		fireEvent.change(screen.getByPlaceholderText("粘贴 URL，或与说明文字混在一起"), {
			target: { value: "https://example.com/post" },
		});
		fireEvent.click(screen.getByText("提取网页内容"));
		expect(await screen.findByText("提取接口不可用（404）")).toBeTruthy();
	});
});
