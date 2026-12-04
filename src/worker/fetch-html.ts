import { validatePublicHttpUrl } from "./ssrf";

type FetchOptions = {
	fetchFn?: typeof fetch;
	timeoutMs?: number;
	maxBytes?: number;
};

export type FetchedHtml = {
	finalUrl: string;
	contentType: string;
	html: string;
};

export async function fetchHtmlDocument(
	inputUrl: string,
	options: FetchOptions = {},
): Promise<FetchedHtml> {
	const fetchFn = options.fetchFn ?? fetch;
	const timeoutMs = options.timeoutMs ?? 8000;
	const maxBytes = options.maxBytes ?? 1_500_000;
	const safeUrl = validatePublicHttpUrl(inputUrl);

	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), timeoutMs);
	let res: Response;
	try {
		res = await fetchFn(safeUrl.toString(), {
			redirect: "follow",
			signal: controller.signal,
			headers: {
				"user-agent": "snapshots-bot/1.0 (+https://dotapps.dev/snapshots/)",
			},
		});
	} finally {
		clearTimeout(timeout);
	}

	if (!res.ok) {
		throw new Error(`Target request failed (${res.status})`);
	}

	const contentType = res.headers.get("content-type") ?? "";
	if (
		!contentType.includes("text/html") &&
		!contentType.includes("application/xhtml+xml")
	) {
		throw new Error("URL did not return HTML");
	}

	const html = await res.text();
	const trimmed = html.length > maxBytes ? html.slice(0, maxBytes) : html;
	return {
		finalUrl: res.url || safeUrl.toString(),
		contentType,
		html: trimmed,
	};
}
