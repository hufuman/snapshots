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
		fireEvent.click(screen.getByText("Extract page"));
		expect(await screen.findByText("Enter a URL first")).toBeTruthy();
	});

	it("keeps URL and markdown inputs on the same form", () => {
		render(<App />);
		expect(screen.queryByRole("button", { name: "URL" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Markdown" })).toBeNull();
		const url = screen.getByPlaceholderText("Paste a URL — surrounding text is fine");
		const markdown = screen.getByPlaceholderText("Paste Markdown (works together with a URL)");
		fireEvent.change(markdown, { target: { value: "# New heading" } });
		expect((markdown as HTMLTextAreaElement).value).toContain("New heading");
		expect((url as HTMLInputElement).value).toBe("");
		expect(screen.queryByText("Markdown document preview")).toBeNull();
	});

	it("shows a QR code for URL-only input and hides it for markdown-only", async () => {
		const { container } = render(<App />);
		const url = screen.getByPlaceholderText("Paste a URL — surrounding text is fine");
		const markdown = screen.getByPlaceholderText("Paste Markdown (works together with a URL)");

		fireEvent.change(url, { target: { value: "https://example.com/post" } });
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeTruthy());

		fireEvent.change(url, { target: { value: "" } });
		fireEvent.change(markdown, { target: { value: "# Markdown only" } });
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeNull());
		expect(screen.getByText("Markdown only")).toBeTruthy();
	});

	it("renders markdown content with a URL QR when both fields are filled", async () => {
		const { container } = render(<App />);
		fireEvent.change(screen.getByPlaceholderText("Paste a URL — surrounding text is fine"), {
			target: { value: "https://example.com/share" },
		});
		fireEvent.change(screen.getByPlaceholderText("Paste Markdown (works together with a URL)"), {
			target: { value: "# Card body" },
		});
		expect(await screen.findByText("Card body")).toBeTruthy();
		await waitFor(() => expect(container.querySelector(".paper-qr")).toBeTruthy());
		expect(screen.queryByText("Web page preview")).toBeNull();
	});

	it("only keeps long-image output and clipboard export", () => {
		render(<App />);
		expect(screen.queryByText("Output mode")).toBeNull();
		expect(screen.queryByText("OG card 1200×630")).toBeNull();
		expect(screen.queryByText("Portrait card 1080×1350")).toBeNull();
		expect(screen.queryByText("Download 1x PNG")).toBeNull();
		expect(screen.queryByText("Download 2x PNG")).toBeNull();
		expect(screen.getByText("Copy to clipboard")).toBeTruthy();
		expect(screen.getByText("Frosted")).toBeTruthy();
		expect(screen.getByText("Dark")).toBeTruthy();
		expect(screen.getByText("Light")).toBeTruthy();
	});

	it("switches paper background themes", () => {
		const { container } = render(<App />);
		const paper = () => container.querySelector("article.paper-doc");
		const themeButton = (label: string) => screen.getByRole("button", { name: label });
		expect(paper()?.className).toContain("paper-light");
		expect(themeButton("Light").className).toContain("selected");
		expect(themeButton("Light").getAttribute("aria-pressed")).toBe("true");
		expect(themeButton("Frosted").className).not.toContain("selected");
		fireEvent.click(themeButton("Frosted"));
		expect(paper()?.className).toContain("paper-frosted");
		expect(paper()?.querySelector(".liquid-glass-field")).toBeTruthy();
		expect(container.querySelector(".preview-wrap-frosted")).toBeTruthy();
		expect(themeButton("Frosted").className).toContain("selected");
		expect(themeButton("Frosted").getAttribute("aria-pressed")).toBe("true");
		expect(themeButton("Light").getAttribute("aria-pressed")).toBe("false");
		fireEvent.click(themeButton("Dark"));
		expect(paper()?.className).toContain("paper-dark");
		expect(container.querySelector(".liquid-glass-field")).toBeNull();
		expect(container.querySelector(".preview-wrap-frosted")).toBeNull();
		expect(themeButton("Dark").className).toContain("selected");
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
		const url = screen.getByPlaceholderText("Paste a URL — surrounding text is fine");
		fireEvent.change(url, {
			target: {
				value: "Worth reading: https://example.com/post via a friend",
			},
		});
		fireEvent.click(screen.getByText("Extract page"));
		await waitFor(() =>
			expect(screen.getByText("Page extracted — ready to copy as an image.")).toBeTruthy(),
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
		fireEvent.change(screen.getByPlaceholderText("Paste a URL — surrounding text is fine"), {
			target: { value: "https://example.com/post" },
		});
		fireEvent.click(screen.getByText("Extract page"));
		await waitFor(() =>
			expect(screen.getByText("Page extracted — ready to copy as an image.")).toBeTruthy(),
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
		fireEvent.change(screen.getByPlaceholderText("Paste a URL — surrounding text is fine"), {
			target: { value: "https://example.com/post" },
		});
		fireEvent.click(screen.getByText("Extract page"));
		expect(await screen.findByText("Extraction service unavailable (404)")).toBeTruthy();
	});
});
