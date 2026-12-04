import { describe, expect, it } from "vitest";
import { placeQrCode, type Rect } from "../place-qr";

const paper: Rect = { x: 0, y: 0, width: 400, height: 600 };
const qrSize = 96;
const margin = 16;

function qrAt(x: number, y: number): Rect {
	return { x, y, width: qrSize, height: qrSize };
}

describe("placeQrCode", () => {
	it("prefers the bottom-right corner when it is empty", () => {
		const placement = placeQrCode({
			paper,
			obstacles: [{ x: 16, y: 16, width: 180, height: 40 }],
			qrSize,
			margin,
		});

		expect(placement).toEqual({
			x: 400 - margin - qrSize,
			y: 600 - margin - qrSize,
			expandBottom: 0,
		});
	});

	it("moves to another corner instead of covering text", () => {
		const placement = placeQrCode({
			paper,
			obstacles: [
				{ x: 200, y: 480, width: 180, height: 100 },
				{ x: 16, y: 16, width: 180, height: 40 },
			],
			qrSize,
			margin,
		});

		expect(placement.expandBottom).toBe(0);
		expect(placement.x).toBe(margin);
		expect(placement.y).toBe(600 - margin - qrSize);
	});

	it("expands the paper when every corner would cover text", () => {
		const obstacles: Rect[] = [
			{ x: 0, y: 0, width: 400, height: 600 },
		];
		const placement = placeQrCode({
			paper,
			obstacles,
			qrSize,
			margin,
		});

		expect(placement.expandBottom).toBe(qrSize + margin * 2);
		expect(placement.x).toBe(400 - margin - qrSize);
		expect(placement.y).toBe(600 + margin);
	});

	it("treats a gap around text as usable space", () => {
		const placement = placeQrCode({
			paper,
			obstacles: [{ x: 16, y: 520, width: 200, height: 28 }],
			qrSize,
			margin,
			gap: 8,
		});

		const chosen = qrAt(placement.x, placement.y);
		expect(placement.expandBottom).toBe(0);
		expect(chosen.x).toBeGreaterThan(200);
	});
});
