import { API_IMAGE_PATH } from "../../../shared/paths";

const IMAGE_FETCH_TIMEOUT_MS = 10_000;

function removeBrokenImage(img: HTMLImageElement): void {
	const figure = img.closest("figure.embed-media");
	if (figure) {
		figure.remove();
		return;
	}
	img.remove();
}

function removeRemoteFigure(figure: HTMLElement): void {
	figure.remove();
}

function decodeHtmlEntities(value: string): string {
	return value
		.replaceAll("&amp;", "&")
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"');
}

function normalizeRemoteImageUrl(url: string): string {
	try {
		const parsed = new URL(decodeHtmlEntities(url));
		if (
			parsed.hostname.endsWith("twimg.com") &&
			parsed.searchParams.get("format") === "webp"
		) {
			parsed.searchParams.set("format", "jpg");
		}
		return parsed.toString();
	} catch {
		return decodeHtmlEntities(url);
	}
}

function blobToDataUrl(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(reader.error ?? new Error("read failed"));
		reader.readAsDataURL(blob);
	});
}

async function fetchDirect(url: string): Promise<Blob> {
	const controller = new AbortController();
	const timeout = window.setTimeout(
		() => controller.abort(),
		IMAGE_FETCH_TIMEOUT_MS,
	);
	try {
		const res = await fetch(url, {
			mode: "cors",
			credentials: "omit",
			referrerPolicy: "no-referrer",
			signal: controller.signal,
		});
		if (!res.ok) {
			throw new Error(`direct fetch failed (${res.status})`);
		}
		return await res.blob();
	} finally {
		window.clearTimeout(timeout);
	}
}

async function fetchViaProxy(url: string): Promise<Blob> {
	const controller = new AbortController();
	const timeout = window.setTimeout(
		() => controller.abort(),
		IMAGE_FETCH_TIMEOUT_MS,
	);
	try {
		const proxyUrl = `${API_IMAGE_PATH}?url=${encodeURIComponent(url)}`;
		const res = await fetch(proxyUrl, { signal: controller.signal });
		if (!res.ok) {
			throw new Error(`proxy fetch failed (${res.status})`);
		}
		return await res.blob();
	} finally {
		window.clearTimeout(timeout);
	}
}

async function fetchImageBlob(url: string): Promise<Blob> {
	const normalized = normalizeRemoteImageUrl(url);
	try {
		return await fetchDirect(normalized);
	} catch {
		return fetchViaProxy(normalized);
	}
}

async function fetchAsDataUrl(url: string): Promise<string> {
	const blob = await fetchImageBlob(url);
	return blobToDataUrl(blob);
}

function waitForImageLoaded(
	img: HTMLImageElement,
	timeoutMs: number,
): Promise<void> {
	if (img.complete && img.naturalWidth > 0) {
		return Promise.resolve();
	}
	if (img.complete && img.naturalWidth === 0) {
		removeBrokenImage(img);
		return Promise.resolve();
	}

	return new Promise((resolve) => {
		const cleanup = () => {
			window.clearTimeout(timer);
			img.removeEventListener("load", onLoad);
			img.removeEventListener("error", onError);
		};
		const done = () => {
			cleanup();
			resolve();
		};
		const timer = window.setTimeout(() => {
			removeBrokenImage(img);
			done();
		}, timeoutMs);
		const onLoad = () => done();
		const onError = () => {
			removeBrokenImage(img);
			done();
		};
		img.addEventListener("load", onLoad, { once: true });
		img.addEventListener("error", onError, { once: true });
	});
}

async function inlineOrRemoveImage(img: HTMLImageElement): Promise<void> {
	const src = img.currentSrc || img.getAttribute("src") || img.src;
	if (!src || src.startsWith("data:") || src.startsWith("blob:")) {
		if (img.complete && img.naturalWidth === 0) {
			removeBrokenImage(img);
		}
		return;
	}

	try {
		const dataUrl = await fetchAsDataUrl(src);
		img.removeAttribute("srcset");
		img.referrerPolicy = "no-referrer";
		img.crossOrigin = "anonymous";
		img.src = dataUrl;
		await waitForImageLoaded(img, 3000);
		if (img.naturalWidth === 0) {
			removeBrokenImage(img);
		}
	} catch {
		removeBrokenImage(img);
	}
}

async function mountRemoteFigure(figure: HTMLElement): Promise<void> {
	const remote = figure.getAttribute("data-remote-src");
	if (!remote || figure.querySelector("img")) {
		return;
	}

	try {
		const dataUrl = await fetchAsDataUrl(remote);
		const img = document.createElement("img");
		img.alt = "";
		img.src = dataUrl;
		figure.appendChild(img);
		figure.removeAttribute("data-remote-src");
		await waitForImageLoaded(img, 3000);
		if (img.naturalWidth === 0) {
			removeRemoteFigure(figure);
		}
	} catch {
		removeRemoteFigure(figure);
	}
}

export function normalizePreviewImages(root: HTMLElement): void {
	for (const figure of root.querySelectorAll(
		".paper-content figure.embed-media[data-remote-src]",
	)) {
		void mountRemoteFigure(figure as HTMLElement);
	}

	for (const img of root.querySelectorAll(".paper-content img")) {
		const el = img as HTMLImageElement;
		el.referrerPolicy = "no-referrer";
		el.crossOrigin = "anonymous";
		if (el.complete && el.naturalWidth === 0) {
			removeBrokenImage(el);
			continue;
		}
		void inlineOrRemoveImage(el);
	}
}

export async function prepareImagesForCapture(root: HTMLElement): Promise<void> {
	const figures = [
		...root.querySelectorAll(
			".paper-content figure.embed-media[data-remote-src]",
		),
	] as HTMLElement[];
	const imgs = [...root.querySelectorAll(".paper-content img")] as HTMLImageElement[];

	await Promise.all([
		...figures.map((figure) => mountRemoteFigure(figure)),
		...imgs.map((img) => inlineOrRemoveImage(img)),
	]);
}
