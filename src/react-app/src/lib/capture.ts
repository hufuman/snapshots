import { domToPng } from "modern-screenshot";
import { prepareImagesForCapture } from "./content-images";
import { t } from "./i18n";

type CaptureOptions = {
	scale?: 1 | 2;
	fileName: string;
	backgroundColor?: string | null;
};

async function toBlob(dataUrl: string): Promise<Blob> {
	const response = await fetch(dataUrl);
	return response.blob();
}

export async function captureElementAsPng(
	element: HTMLElement,
	options: CaptureOptions,
): Promise<Blob> {
	await prepareImagesForCapture(element);
	const dataUrl = await domToPng(element, {
		scale: options.scale ?? 2,
		backgroundColor:
			options.backgroundColor === undefined ? "#f8f0df" : options.backgroundColor,
	});
	return toBlob(dataUrl);
}

export function downloadBlob(blob: Blob, fileName: string): void {
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(link.href);
}

export async function copyBlobToClipboard(blob: Blob): Promise<void> {
	if (!navigator.clipboard || !window.ClipboardItem) {
		throw new Error(t().errClipboard);
	}
	await navigator.clipboard.write([
		new ClipboardItem({
			"image/png": blob,
		}),
	]);
}
