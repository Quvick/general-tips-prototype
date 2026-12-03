import type { CSSProperties } from 'react';

export type ConceptId = 'burst' | 'salvo' | 'salutes' | 'ring';

export type Concept = { id: ConceptId; name: string; note: string };

/** Every concept opens with the green check card, the flip and the halo waves. */
export const CONCEPTS: Concept[] = [
	{ id: 'burst', name: 'Confetti', note: 'Confetti bursts out of the logo, then falls away.' },
	{ id: 'salvo', name: 'Salvo', note: 'One big firework salvo from behind the logo, then confetti.' },
	{ id: 'salutes', name: 'Salutes', note: 'Small fireworks pop one by one around the logo, each drops confetti.' },
	{ id: 'ring', name: 'Ring', note: 'A ring of sparks runs out with the halo wave, then confetti.' },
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

const CHOICE = '#eb7353';
const GREEN = '#27ae60';
const ORANGE = '#ff961b';
const COLORS = [CHOICE, GREEN, ORANGE];

/** The hero is 320×248, as in Figma. The logo center is the center of every halo. */
const HERO = { cx: 160, cy: 124 };

/** Confetti centers and angles from Figma frame 25780:22930. Pieces land here, then fall away. */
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

/** Salutes: where each small firework pops and when, from `--burst-at`. */
const SALUTES = [
	{ x: 50, y: 48, t: 0 },
	{ x: 272, y: 40, t: 0.15 },
	{ x: 38, y: 180, t: 0.3 },
	{ x: 284, y: 172, t: 0.45 },
	{ x: 186, y: -8, t: 0.6 },
];

/** Salutes add this many pieces, so more confetti stays after the fireworks. */
const SALUTE_EXTRA = 22;

/** Shapes for the extra pieces: strips, squares and dots. Sizes in px. */
const SHAPES = [
	{ w: 6, h: 12, rad: 2 },
	{ w: 4, h: 9, rad: 1.5 },
	{ w: 8, h: 8, rad: 1.5 },
	{ w: 6, h: 6, rad: 3 },
	{ w: 5, h: 14, rad: 2 },
	{ w: 9, h: 5, rad: 1.5 },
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
const pieceStyle = (piece: Piece, start: Start, next: () => number): CssVars => ({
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
});

/** A point on the way from the logo center to `piece`. `share` 0 is the center, 1 is the piece. */
const towards = (piece: Point, share: number): Point => ({
	x: HERO.cx + (piece.x - HERO.cx) * share,
	y: HERO.cy + (piece.y - HERO.cy) * share,
});

const nearestSalute = (piece: Point) =>
	SALUTES.reduce((best, salute) => (Math.hypot(salute.x - piece.x, salute.y - piece.y) < Math.hypot(best.x - piece.x, best.y - piece.y) ? salute : best));

const restingStart = (concept: ConceptId, piece: Piece, i: number): Start => {
	const side = piece.x < HERO.cx ? -1 : 1;
	switch (concept) {
		case 'burst':
			return { ...towards(piece, 0), r0: piece.r - 200 * side, delay: i * 0.012 };
		case 'salvo':
			return { ...towards(piece, 0.35), r0: piece.r - 160 * side, delay: 0.3 + i * 0.015 };
		case 'salutes': {
			const salute = nearestSalute(piece);
			return { x: salute.x, y: salute.y, r0: piece.r - 140 * side, delay: salute.t + 0.2 };
		}
		case 'ring':
			return { ...towards(piece, 0.45), r0: piece.r - 160 * side, delay: 0.3 + (i % 5) * 0.02 };
	}
};

const tempPiece = (i: number, next: () => number): ConfettiPiece => {
	const angle = (i / TEMP_COUNT) * Math.PI * 2 + next() * 0.3;
	const distance = 150 + next() * 90;
	const r = Math.round(next() * 360);
	const piece = { x: HERO.cx + Math.cos(angle) * distance, y: HERO.cy + Math.sin(angle) * distance, r, color: COLORS[i % COLORS.length] };
	return { key: `t${i}`, isTemp: true, style: pieceStyle(piece, { ...towards(piece, 0), r0: r - 360, delay: next() * 0.08 }, next) };
};

/** Extra Salutes pieces of mixed shapes, spread over the top of the screen. Each leaves its nearest salute. */
const saluteExtra = (i: number, next: () => number): ConfettiPiece => {
	const piece = { x: -20 + next() * 360, y: -30 + next() * 270, r: Math.round(next() * 180 - 90), color: COLORS[i % COLORS.length] };
	const salute = nearestSalute(piece);
	const shape = SHAPES[i % SHAPES.length];
	const start = { x: salute.x, y: salute.y, r0: piece.r - 200 + next() * 80, delay: salute.t + 0.15 + next() * 0.15 };
	return {
		key: `e${i}`,
		isTemp: false,
		style: { ...pieceStyle(piece, start, next), '--w': `${shape.w}px`, '--h': `${shape.h}px`, '--rad': `${shape.rad}px` },
	};
};

export const getConfetti = (concept: ConceptId): ConfettiPiece[] => {
	const next = random(48611);
	const resting = RESTING.map((piece, i) => ({ key: `p${i}`, isTemp: false, style: pieceStyle(piece, restingStart(concept, piece, i), next) }));
	if (concept === 'salutes') {
		const extra = random(30011);
		return [...resting, ...Array.from({ length: SALUTE_EXTRA }, (_, i) => saluteExtra(i, extra))];
	}
	// The fireworks replace the first burst, so only Confetti has the extra pieces.
	return concept === 'burst' ? [...resting, ...Array.from({ length: TEMP_COUNT }, (_, i) => tempPiece(i, next))] : resting;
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

const firework = (key: string, at: Point, t: number, flash: number, list: Spark[]): Firework => ({
	key,
	flash,
	style: { '--x': `${at.x}px`, '--y': `${at.y}px`, '--t': `${t}s`, '--flash': `${flash}px` },
	sparks: list,
});

/** Times count from `--burst-at`, the moment the logo shows. Confetti has no fireworks. */
export const getFireworks = (concept: ConceptId): Firework[] => {
	const next = random(7919);
	const center = { x: HERO.cx, y: HERO.cy };
	switch (concept) {
		case 'burst':
			return [];
		case 'salvo':
			return [
				firework('salvo', center, 0, 190, [
					...sparks({ count: 28, from: 40, dist: [110, 160], len: 24, width: 2.5, dur: 0.9, t: 0, isDot: false, colors: [CHOICE, ORANGE, GREEN] }, 'r', next),
					...sparks({ count: 14, from: 30, dist: [55, 85], len: 4, width: 4, dur: 0.8, t: 0.08, isDot: true, colors: [ORANGE, CHOICE] }, 'd', next),
				]),
			];
		case 'salutes':
			return SALUTES.map((salute, i) => {
				const color = COLORS[i % COLORS.length];
				return firework(`s${i}`, salute, salute.t, 56, [
					...sparks({ count: 12, from: 4, dist: [30, 46], len: 12, width: 2, dur: 0.7, t: salute.t, isDot: false, colors: [color] }, `r${i}-`, next),
					...sparks({ count: 6, from: 2, dist: [14, 24], len: 3, width: 3, dur: 0.6, t: salute.t + 0.05, isDot: true, colors: [ORANGE] }, `d${i}-`, next),
				]);
			});
		case 'ring':
			return [
				firework('ring', center, -0.1, 0, [
					...sparks({ count: 36, from: 72, dist: [90, 110], len: 14, width: 2, dur: 0.9, t: -0.1, isDot: false, colors: [GREEN, ORANGE] }, 'r', next),
					...sparks({ count: 24, from: 72, dist: [130, 150], len: 4, width: 4, dur: 1, t: 0.05, isDot: true, colors: [CHOICE, ORANGE] }, 'd', next),
				]),
			];
	}
};
