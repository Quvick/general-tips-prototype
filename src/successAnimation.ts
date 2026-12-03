import type { CSSProperties } from 'react';

/** Inline style with CSS custom properties. */
export type CssVars = CSSProperties & Record<`--${string}`, string | number>;

type Point = { x: number; y: number };
type Piece = Point & { r: number; color: string };
type Shape = { w: number; h: number; rad: number };

const CHOICE = '#eb7353';
const GREEN = '#27ae60';
const ORANGE = '#ff961b';
const COLORS = [CHOICE, GREEN, ORANGE];

/** The logo card in hero coordinates, with a small margin. Confetti does not land behind it. */
const LOGO = { left: 86, top: 50, right: 234, bottom: 198 };

/** Confetti mixes strips, squares and dots. Sizes in px. */
const SHAPES: Shape[] = [
	{ w: 6, h: 12, rad: 2 },
	{ w: 4, h: 9, rad: 1.5 },
	{ w: 8, h: 8, rad: 1.5 },
	{ w: 6, h: 6, rad: 3 },
	{ w: 5, h: 14, rad: 2 },
	{ w: 9, h: 5, rad: 1.5 },
];

type Salute = Point & { t: number };

/** Five small salutes pop one by one around the logo. Times count from `--burst-at`. */
const SALUTES: Salute[] = [
	{ x: 50, y: 48, t: 0 },
	{ x: 272, y: 40, t: 0.15 },
	{ x: 38, y: 180, t: 0.3 },
	{ x: 284, y: 172, t: 0.45 },
	{ x: 186, y: -8, t: 0.6 },
];

/** Seeded random, so every replay draws the same picture. */
const random = (seed: number) => {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
};

export type ConfettiPiece = { key: string; style: CssVars };

type Start = Point & { r0: number; delay: number };

/** `start` is where the piece flies from. `delay` counts from `--burst-at` in the stylesheet. */
const pieceStyle = (piece: Piece, start: Start, next: () => number, shape: Shape): CssVars => ({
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
	return { key, style: pieceStyle(piece, start, next, SHAPES[i % SHAPES.length]) };
};

/** 8×6 cells from screen edge to screen edge: a wide fan. */
const AREA: Area = { left: -30, top: -50, right: 350, bottom: 240, cols: 8, rows: 6 };

export const getConfetti = (): ConfettiPiece[] => {
	const next = random(48611);
	return spreadSpots(AREA, next).map((spot, i) => salutePiece(`a${i}`, spot, nearest(SALUTES, spot), i, next));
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

export const getFireworks = (): Firework[] => {
	const next = random(7919);
	return SALUTES.map((salute, i) => smallSalute(salute, i, next));
};
