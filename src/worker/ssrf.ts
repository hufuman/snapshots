const BLOCKED_HOSTS = new Set([
	"localhost",
	"0.0.0.0",
	"::1",
	"metadata.google.internal",
]);

function isPrivateIpv4(hostname: string): boolean {
	const octets = hostname.split(".").map((part) => Number(part));
	if (octets.length !== 4 || octets.some((part) => Number.isNaN(part))) {
		return false;
	}
	const [a, b] = octets;
	return (
		a === 10 ||
		a === 127 ||
		(a === 169 && b === 254) ||
		(a === 172 && b >= 16 && b <= 31) ||
		(a === 192 && b === 168)
	);
}

export function validatePublicHttpUrl(input: string): URL {
	let url: URL;
	try {
		url = new URL(input);
	} catch {
		throw new Error("URL is not allowed");
	}

	if (!(url.protocol === "http:" || url.protocol === "https:")) {
		throw new Error("URL is not allowed");
	}

	const hostname = url.hostname.toLowerCase();
	if (
		BLOCKED_HOSTS.has(hostname) ||
		hostname.endsWith(".local") ||
		hostname.endsWith(".internal") ||
		isPrivateIpv4(hostname)
	) {
		throw new Error("URL is not allowed");
	}

	return url;
}
