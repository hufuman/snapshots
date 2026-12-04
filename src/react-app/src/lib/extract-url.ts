const HTTP_URL_PATTERN = /\bhttps?:\/\/[^\s<>"'`)\]}]+/gi;

// Trailing ASCII punctuation plus full-width CJK punctuation
// (\uFF0C \u3002 \uFF1B \uFF1A \uFF01 \uFF1F \u3001).
function trimTrailingUrlPunctuation(value: string): string {
	return value.replace(/[.,;:!?)\]}>\uFF0C\u3002\uFF1B\uFF1A\uFF01\uFF1F\u3001]+$/u, "");
}

function normalizeCandidate(value: string): string | null {
	const cleaned = trimTrailingUrlPunctuation(value.trim());
	if (!cleaned) {
		return null;
	}
	try {
		const url = new URL(cleaned);
		if (url.protocol !== "http:" && url.protocol !== "https:") {
			return null;
		}
		return url.toString();
	} catch {
		return null;
	}
}

export function extractFirstHttpUrl(text: string): string | null {
	const trimmed = text.trim();
	if (!trimmed) {
		return null;
	}

	const whole = normalizeCandidate(trimmed);
	if (whole) {
		return whole;
	}

	const matches = trimmed.match(HTTP_URL_PATTERN);
	if (!matches?.length) {
		return null;
	}

	for (const match of matches) {
		const candidate = normalizeCandidate(match);
		if (candidate) {
			return candidate;
		}
	}

	return null;
}
