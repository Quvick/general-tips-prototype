import type { CSSProperties } from 'react';

export type ConceptId = 'burst' | 'salutesA' | 'salutesB' | 'salutesC';

export type Concept = { id: ConceptId; name: string; note: string };

/** Every concept opens with the green check card, the flip and the halo waves. */
export const CONCEPTS: Concept[] = [
	{ id: 'burst', name: 'Confetti', note: 'Confetti bursts out of the logo, then falls away.' },
	{ id: 'salutesA', name: 'Salutes A', note: 'Small salutes, then a wide fan of confetti out to the screen edges.' },
	{ id: 'salutesB', name: 'Salutes B', note: 'Small salutes throw more confetti up high. It floats, then falls slowly.' },
	{ id: 'salutesC', name: 'Salutes C', note: 'Bigger salutes farther out. Each opens its own cap of confetti.' },
];

const STORAGE_KEY = 'tips-success-concept';

const isConceptId = (value: string | null): value is ConceptId => CONCEPTS.some((concept) => concept.id === value);

/** The concept picked on the panel. Storage can throw in a private tab, so it falls back to `burst`. */
export const readConcept = (): ConceptId => {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		return isConceptId(value) ? value : 'burst';
	} catch {
		return 'burst';
	}
};

export const saveConcept = (id: ConceptId) => {
	try {
		localStorage.setItem(STORAGE_KEY, id);
	} catch {
		// The pick then lives only until the page reloads.
	}
};

/** Inline style with CSS custom properties. */
export type CssVars = CSSProperties & Record<`--${string}`, string | number>;

type Point = { x: number; y: number };
type Piece = Point & { r: number; color: string };
type Shape = { w: number; h: number; rad: number };

const CHOICE = '#eb7353';
const GREEN = '#27ae60';
const ORANGE = '#ff961b';
const COLORS = [CHOICE, GREEN, ORANGE];

/** The hero is 320×248, as in Figma. The logo center is the center of every halo. */
const HERO = { cx: 160, cy: 124 };

/** The logo card in hero coordinates, with a small margin. Confetti does not land behind it. */
const LOGO = { left: 86, top: 50, right: 234, bottom: 198 };

/** Confetti centers and angles from Figma frame 25780:22930. Confetti lands here, then falls away. */
const RESTING: Piece[] = [
	{ x: 34.8, y: 46.7, r: 20, color: CHOICE },
	{ x: 71.3, y: 200.2, r: -25, color: GREEN },
	{ x: 24.7, y: 128.4, r: -60, color: ORANGE },
	{ x: 282.5, y: 35, r: -15, color: GREEN },
	{ x: 299, y: 156.6, r: 35, color: CHOICE },
	{ x: 256.2, y: 216.7, r: -40, color: ORANGE },
	{ x: 116.7, y: 11.2, r: -70, color: ORANGE },
	{ x: 211.3, y: 14.2, r: 50, color: CHOICE },
	{ x: 12, y: 225.4, r: -10, color: GREEN },
	{ x: 316.4, y: 94.1, r: -80, color: ORANGE },
];

/** In Confetti, extra pieces fly past the resting spots and fade out on the way. */
const TEMP_COUNT = 18;

/** Salutes confetti mixes strips, squares and dots. Sizes in px. */
const SHAPES: Shape[] = [
	{ w: 6, h: 12, rad: 2 },
	{ w: 4, h: 9, rad: 1.5 },
	{ w: 8, h: 8, rad: 1.5 },
	{ w: 6, h: 6, rad: 3 },
	{ w: 5, h: 14, rad: 2 },
	{ w: 9, h: 5, rad: 1.5 },
];

type Salute = Point & { t: number };

/** Salutes A and B: five small salutes pop one by one around the logo. Times count from `--burst-at`. */
const SMALL_SALUTES: Salute[] = [
	{ x: 50, y: 48, t: 0 },
	{ x: 272, y: 40, t: 0.15 },
	{ x: 38, y: 180, t: 0.3 },
	{ x: 284, y: 172, t: 0.45 },
	{ x: 186, y: -8, t: 0.6 },
];

/** Salutes C: bigger salutes, farther from the logo. */
const BIG_SALUTES: Salute[] = [
	{ x: 30, y: 80, t: 0 },
	{ x: 290, y: 70, t: 0.18 },
	{ x: 16, y: 230, t: 0.36 },
	{ x: 304, y: 222, t: 0.54 },
	{ x: 160, y: 24, t: 0.72 },
];

/** Seeded random, so every replay draws the same picture. */
const random = (seed: number) => {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
};

export type ConfettiPiece = { key: string; isTemp: boolean; style: CssVars };

type Start = Point & { r0: number; delay: number };

/** `start` is where the piece flies from. `delay` counts from `--burst-at` in the stylesheet. */
const pieceStyle = (piece: Piece, start: Start, next: () => number, shape?: Shape): CssVars => ({
	'--x': `${piece.x}px`,
	'--y': `${piece.y}px`,
	'--r': `${piece.r}deg`,
	'--r0': `${start.r0}deg`,
	'--fx': `${start.x - piece.x}px`,
	'--fy': `${start.y - piece.y}px`,
	'--d': `${start.delay}s`,
	'--c': piece.color,
	// How each piece falls away after it lands. --d2 spreads the starts a little.
	'--fall-y': `${70 + next() * 90}px`,
	'--fall-r': `${(next() - 0.5) * 220}deg`,
	'--d2': `${next() * 0.25}s`,
	...(shape && { '--w': `${shape.w}px`, '--h': `${shape.h}px`, '--rad': `${shape.rad}px` }),
});

const center = { x: HERO.cx, y: HERO.cy };

const burstPiece = (piece: Piece, i: number, next: () => number): ConfettiPiece => {
	const side = piece.x < HERO.cx ? -1 : 1;
	return { key: `p${i}`, isTemp: false, style: pieceStyle(piece, { ...center, r0: piece.r - 200 * side, delay: i * 0.012 }, next) };
};

const tempPiece = (i: number, next: () => number): ConfettiPiece => {
	const angle = (i / TEMP_COUNT) * Math.PI * 2 + next() * 0.3;
	const distance = 150 + next() * 90;
	const r = Math.round(next() * 360);
	const piece = { x: HERO.cx + Math.cos(angle) * distance, y: HERO.cy + Math.sin(angle) * distance, r, color: COLORS[i % COLORS.length] };
	return { key: `t${i}`, isTemp: true, style: pieceStyle(piece, { ...center, r0: r - 360, delay: next() * 0.08 }, next) };
};

const isBehindLogo = (p: Point) => p.x > LOGO.left && p.x < LOGO.right && p.y > LOGO.top && p.y < LOGO.bottom;

type Area = { left: number; top: number; right: number; bottom: number; cols: number; rows: number };

/**
 * One spot per grid cell, moved at random inside its cell. The spots then cover the area
 * evenly, with no clumps and no holes. Cells behind the logo stay empty.
 */
const spreadSpots = (area: Area, next: () => number): Point[] => {
	const cellW = (area.right - area.left) / area.cols;
	const cellH = (area.bottom - area.top) / area.rows;
	const spots: Point[] = [];
	for (let row = 0; row < area.rows; row++) {
		for (let col = 0; col < area.cols; col++) {
			const spot = { x: area.left + (col + 0.15 + next() * 0.7) * cellW, y: area.top + (row + 0.15 + next() * 0.7) * cellH };
			if (!isBehindLogo(spot)) spots.push(spot);
		}
	}
	return spots;
};

const nearest = (salutes: Salute[], p: Point) =>
	salutes.reduce((best, salute) => (Math.hypot(salute.x - p.x, salute.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y) ? salute : best));

/** A spin of 200–520° to either side, so pieces do not turn in step. */
const spin = (next: () => number) => (next() < 0.5 ? -1 : 1) * (200 + next() * 320);

const salutePiece = (key: string, spot: Point, from: Salute, i: number, next: () => number): ConfettiPiece => {
	const piece = { ...spot, r: Math.round(next() * 180 - 90), color: COLORS[i % COLORS.length] };
	const start = { x: from.x, y: from.y, r0: piece.r + spin(next), delay: from.t + 0.12 + next() * 0.18 };
	return { key, isTemp: false, style: pieceStyle(piece, start, next, SHAPES[i % SHAPES.length]) };
};

/** Salutes A: 8×6 cells from screen edge to screen edge. */
const AREA_A: Area = { left: -30, top: -50, right: 350, bottom: 240, cols: 8, rows: 6 };

/** Salutes B: more cells, reaching higher up. */
const AREA_B: Area = { left: -30, top: -70, right: 350, bottom: 220, cols: 9, rows: 7 };

/** Salutes C: each salute opens a cap of pieces over itself, from upper left to upper right. */
const capPieces = (next: () => number): ConfettiPiece[] =>
	BIG_SALUTES.flatMap((salute, s) =>
		Array.from({ length: 9 }, (_, i) => {
			const angle = Math.PI * (1.08 + (i / 8) * 0.84) + (next() - 0.5) * 0.12;
			const reach = 44 + next() * 30;
			const spot = { x: salute.x + Math.cos(angle) * reach, y: salute.y + Math.sin(angle) * reach * 0.7 + 10 };
			return salutePiece(`c${s}-${i}`, spot, salute, s * 9 + i, next);
		}),
	);

export const getConfetti = (concept: ConceptId): ConfettiPiece[] => {
	const next = random(48611);
	switch (concept) {
		case 'burst':
			return [...RESTING.map((piece, i) => burstPiece(piece, i, next)), ...Array.from({ length: TEMP_COUNT }, (_, i) => tempPiece(i, next))];
		case 'salutesA':
			return spreadSpots(AREA_A, next).map((spot, i) => salutePiece(`a${i}`, spot, nearest(SMALL_SALUTES, spot), i, next));
		case 'salutesB':
			return spreadSpots(AREA_B, next).map((spot, i) => salutePiece(`b${i}`, spot, nearest(SMALL_SALUTES, spot), i, next));
		case 'salutesC':
			return capPieces(next);
	}
};

export type Spark = { key: string; isDot: boolean; style: CssVars };
export type Firework = { key: string; flash: number; style: CssVars; sparks: Spark[] };

type SparkSet = { count: number; from: number; dist: [number, number]; len: number; width: number; dur: number; t: number; isDot: boolean; colors: string[] };

/** Sparks spread evenly around a circle, each with a slightly random reach. */
const sparks = (set: SparkSet, prefix: string, next: () => number): Spark[] =>
	Array.from({ length: set.count }, (_, i) => ({
		key: `${prefix}${i}`,
		isDot: set.isDot,
		style: {
			'--a': `${(i / set.count) * 360 + next() * 8}deg`,
			'--from': `${set.from}px`,
			'--dist': `${set.dist[0] + next() * (set.dist[1] - set.dist[0])}px`,
			'--len': `${set.len}px`,
			'--w': `${set.width}px`,
			'--dur': `${set.dur}s`,
			'--t': `${set.t}s`,
			'--c': set.colors[i % set.colors.length],
		},
	}));

const firework = (key: string, at: Salute, flash: number, list: Spark[]): Firework => ({
	key,
	flash,
	style: { '--x': `${at.x}px`, '--y': `${at.y}px`, '--t': `${at.t}s`, '--flash': `${flash}px` },
	sparks: list,
});

const smallSalute = (salute: Salute, i: number, next: () => number) =>
	firework(`s${i}`, salute, 56, [
		...sparks({ count: 12, from: 4, dist: [30, 46], len: 12, width: 2, dur: 0.7, t: salute.t, isDot: false, colors: [COLORS[i % COLORS.length]] }, `r${i}-`, next),
		...sparks({ count: 6, from: 2, dist: [14, 24], len: 3, width: 3, dur: 0.6, t: salute.t + 0.05, isDot: true, colors: [ORANGE] }, `d${i}-`, next),
	]);

const bigSalute = (salute: Salute, i: number, next: () => number) =>
	firework(`b${i}`, salute, 90, [
		...sparks({ count: 16, from: 6, dist: [50, 72], len: 16, width: 2.5, dur: 0.8, t: salute.t, isDot: false, colors: [COLORS[i % COLORS.length], ORANGE] }, `r${i}-`, next),
		...sparks({ count: 8, from: 4, dist: [24, 38], len: 4, width: 4, dur: 0.7, t: salute.t + 0.05, isDot: true, colors: [CHOICE, ORANGE] }, `d${i}-`, next),
	]);

/** Confetti has no fireworks. */
export const getFireworks = (concept: ConceptId): Firework[] => {
	const next = random(7919);
	if (concept === 'burst') return [];
	if (concept === 'salutesC') return BIG_SALUTES.map((salute, i) => bigSalute(salute, i, next));
	return SMALL_SALUTES.map((salute, i) => smallSalute(salute, i, next));
};
