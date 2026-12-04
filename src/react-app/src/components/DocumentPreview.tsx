import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { normalizePreviewImages } from "../lib/content-images";
import { highlightCode } from "../lib/markdown";
import { collectObstacles, placeQrCode, type QrPlacement } from "../lib/place-qr";
import { renderQrDataUrl } from "../lib/qr";
import { t } from "../lib/i18n";

export type PaperTheme = "frosted" | "dark" | "light";

const QR_SIZE = 96;
const QR_MARGIN = 16;

type DocumentPreviewProps = {
	title?: string;
	contentHtml: string;
	sourceUrl?: string;
	qrUrl?: string;
	showCredit?: boolean;
	paperTheme: PaperTheme;
	paperRef?: RefObject<HTMLElement | null>;
};

export function DocumentPreview(props: DocumentPreviewProps) {
	const localRef = useRef<HTMLElement | null>(null);
	const qrRef = useRef<HTMLDivElement | null>(null);
	const articleRef = props.paperRef ?? localRef;
	const [qrCache, setQrCache] = useState<{ url: string; src: string } | null>(
		null,
	);
	const [qrPlacement, setQrPlacement] = useState<QrPlacement | null>(null);
	const flowRef = useRef<HTMLDivElement | null>(null);
	const placementRef = useRef<QrPlacement | null>(null);
	const qrSrc = props.qrUrl && qrCache?.url === props.qrUrl ? qrCache.src : null;

	function samePlacement(a: QrPlacement | null, b: QrPlacement): boolean {
		return (
			a !== null &&
			a.x === b.x &&
			a.y === b.y &&
			a.expandBottom === b.expandBottom
		);
	}

	useEffect(() => {
		if (!articleRef.current) {
			return;
		}
		highlightCode(articleRef.current);
		normalizePreviewImages(articleRef.current);
	}, [articleRef, props.contentHtml]);

	useEffect(() => {
		if (!props.qrUrl) {
			return;
		}

		const url = props.qrUrl;
		let cancelled = false;
		renderQrDataUrl(url)
			.then((dataUrl) => {
				if (!cancelled) {
					setQrCache({ url, src: dataUrl });
				}
			})
			.catch(() => {
				if (!cancelled) {
					setQrCache(null);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [props.qrUrl]);

	useLayoutEffect(() => {
		const paper = articleRef.current;
		const flow = flowRef.current;
		if (!paper || !flow || !props.qrUrl) {
			paper?.style.setProperty("--qr-extra-pad", "0px");
			// No reset of qrPlacement needed: the QR is only rendered while qrUrl is set,
			// and a fresh placement is computed when it comes back.
			placementRef.current = null;
			return;
		}

		placementRef.current = null;

		const layout = () => {
			const paperBox = paper.getBoundingClientRect();
			const flowBox = flow.getBoundingClientRect();
			const next = placeQrCode({
				paper: {
					x: 0,
					y: 0,
					width: paperBox.width,
					height: Math.max(0, flowBox.height),
				},
				obstacles: collectObstacles(paper, qrRef.current),
				qrSize: QR_SIZE,
				margin: QR_MARGIN,
			});
			if (samePlacement(placementRef.current, next)) {
				return;
			}
			placementRef.current = next;
			paper.style.setProperty("--qr-extra-pad", `${next.expandBottom}px`);
			setQrPlacement(next);
		};

		const observer = new ResizeObserver(layout);
		observer.observe(flow);
		const frame = requestAnimationFrame(layout);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	}, [
		articleRef,
		props.qrUrl,
		props.contentHtml,
		props.title,
		props.sourceUrl,
		qrSrc,
		props.showCredit,
	]);

	return (
		<article
			className={`paper paper-doc paper-${props.paperTheme}`}
			ref={articleRef}
		>
			{props.paperTheme === "frosted" ? (
				<div className="liquid-glass-field" aria-hidden="true" />
			) : null}
			<div ref={flowRef} className="paper-flow">
				{props.title ? (
					<header className="paper-header">
						<h1>{props.title}</h1>
					</header>
				) : null}
				<section
					className="paper-content markdown-body"
					dangerouslySetInnerHTML={{ __html: props.contentHtml }}
				/>
				{props.showCredit ? (
					<p className="paper-credit">dotapps.dev/snapshots</p>
				) : null}
			</div>
			{props.qrUrl && qrSrc && qrPlacement ? (
				<div
					ref={qrRef}
					className="paper-qr"
					style={{ left: qrPlacement.x, top: qrPlacement.y }}
				>
					<img src={qrSrc} alt={t().qrAlt} />
				</div>
			) : null}
		</article>
	);
}
