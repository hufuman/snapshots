import QRCode from "qrcode";

export async function renderQrDataUrl(text: string): Promise<string> {
	const svg = await QRCode.toString(text, {
		type: "svg",
		width: 128,
		margin: 1,
		color: {
			dark: "#1a1410",
			light: "#ffffff",
		},
	});
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
