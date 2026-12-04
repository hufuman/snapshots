import { validatePublicHttpUrl } from "./ssrf";

type FetchOptions = {
	fetchFn?: typeof fetch;
	timeoutMs?: number;
	maxBytes?: number;
};

const ALLOWED_IMAGE_TYPES = /^image\//i;

export async function fetchPublicImage(
	inputUrl: string,
	options: FetchOptions = {},
): Promise<{ contentType: string; bytes: Uint8Array }> {
	const fetchFn = options.fetchFn ?? fetch;
	const timeoutMs = options.timeoutMs ?? 12_000;
	const maxBytes = options.maxBytes ?? 5_000_000;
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
				accept: "image/*,*/*;q=0.8",
			},
		});
	} finally {
		clearTimeout(timeout);
	}

	if (!res.ok) {
		throw new Error(`Image request failed (${res.status})`);
	}

	const contentType = res.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
	if (!ALLOWED_IMAGE_TYPES.test(contentType)) {
		throw new Error("URL did not return an image");
	}

	const buffer = await res.arrayBuffer();
	if (buffer.byteLength > maxBytes) {
		throw new Error("Image is too large");
	}

	return {
		contentType,
		bytes: new Uint8Array(buffer),
	};
}
