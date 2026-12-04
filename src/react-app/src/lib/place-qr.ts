export type Rect = {
	x: number;
	y: number;
	width: number;
	height: number;
};

export type QrPlacement = {
	x: number;
	y: number;
	expandBottom: number;
};

const DEFAULT_GAP = 8;

export function rectsOverlap(a: Rect, b: Rect, gap = 0): boolean {
	return !(
		a.x + a.width + gap <= b.x ||
		b.x + b.width + gap <= a.x ||
		a.y + a.height + gap <= b.y ||
		b.y + b.height + gap <= a.y
	);
}

function fitsInPaper(candidate: Rect, paper: Rect): boolean {
	return (
		candidate.x >= paper.x &&
		candidate.y >= paper.y &&
		candidate.x + candidate.width <= paper.x + paper.width &&
		candidate.y + candidate.height <= paper.y + paper.height
	);
}

function collectCandidates(
	paper: Rect,
	qrSize: number,
	margin: number,
): Array<{ x: number; y: number }> {
	const right = paper.width - margin - qrSize;
	const left = margin;
	const bottom = paper.height - margin - qrSize;
	const top = margin;
	const points: Array<{ x: number; y: number }> = [
		{ x: right, y: bottom },
		{ x: left, y: bottom },
		{ x: right, y: top },
		{ x: left, y: top },
	];

	const step = Math.max(24, Math.floor(qrSize / 2));
	for (let y = top; y <= bottom; y += step) {
		points.push({ x: right, y }, { x: left, y });
	}

	return points;
}

export function placeQrCode(options: {
	paper: Rect;
	obstacles: Rect[];
	qrSize: number;
	margin: number;
	gap?: number;
}): QrPlacement {
	const { paper, obstacles, qrSize, margin } = options;
	const gap = options.gap ?? DEFAULT_GAP;

	for (const point of collectCandidates(paper, qrSize, margin)) {
		const candidate = { x: point.x, y: point.y, width: qrSize, height: qrSize };
		const blocked = obstacles.some((obstacle) =>
			rectsOverlap(candidate, obstacle, gap),
		);
		if (!blocked && fitsInPaper(candidate, paper)) {
			return { x: point.x, y: point.y, expandBottom: 0 };
		}
	}

	return {
		x: paper.width - margin - qrSize,
		y: paper.height + margin,
		expandBottom: qrSize + margin * 2,
	};
}

function toLocalRect(rect: DOMRect, paper: DOMRect): Rect {
	return {
		x: rect.left - paper.left,
		y: rect.top - paper.top,
		width: rect.width,
		height: rect.height,
	};
}

export function collectObstacles(
	paper: HTMLElement,
	exclude?: Element | null,
): Rect[] {
	const paperBox = paper.getBoundingClientRect();
	const obstacles: Rect[] = [];
	const seen = new Set<string>();

	const add = (rect: DOMRect) => {
		if (rect.width < 1 || rect.height < 1) {
			return;
		}
		const local = toLocalRect(rect, paperBox);
		const key = [local.x, local.y, local.width, local.height]
			.map((value) => Math.round(value))
			.join(":");
		if (seen.has(key)) {
			return;
		}
		seen.add(key);
		obstacles.push(local);
	};

	const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT, {
		acceptNode(node) {
			if (exclude?.contains(node)) {
				return NodeFilter.FILTER_REJECT;
			}
			if (!node.textContent?.trim()) {
				return NodeFilter.FILTER_REJECT;
			}
			return NodeFilter.FILTER_ACCEPT;
		},
	});

	let node = walker.nextNode();
	while (node) {
		const range = document.createRange();
		range.selectNodeContents(node);
		for (const rect of range.getClientRects()) {
			add(rect);
		}
		node = walker.nextNode();
	}

	for (const el of paper.querySelectorAll("img, pre, table, video, hr, canvas")) {
		if (exclude && (el === exclude || exclude.contains(el))) {
			continue;
		}
		add(el.getBoundingClientRect());
	}

	return obstacles;
}
