import type { CSSProperties } from 'react';

/** Inline style with CSS custom properties. */
export type CssVars = CSSProperties & Record<`--${string}`, string | number>;

type Piece = { x: number; y: number; r: number; color: string };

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

/** Extra pieces fly past the resting spots and fade out on the way. */
const TEMP_COUNT = 18;

/** Seeded random, so every visit draws the same picture. */
const random = (seed: number) => {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
};

export type ConfettiPiece = { key: string; isTemp: boolean; style: CssVars };

/** Every piece starts at the logo center. `delay` counts from `--burst-at` in the stylesheet. */
const pieceStyle = (piece: Piece, r0: number, delay: number, next: () => number): CssVars => ({
	'--x': `${piece.x}px`,
	'--y': `${piece.y}px`,
	'--r': `${piece.r}deg`,
	'--r0': `${r0}deg`,
	'--fx': `${HERO.cx - piece.x}px`,
	'--fy': `${HERO.cy - piece.y}px`,
	'--d': `${delay}s`,
	'--c': piece.color,
	// How each piece falls away after it lands. --d2 spreads the starts a little.
	'--fall-y': `${70 + next() * 90}px`,
	'--fall-r': `${(next() - 0.5) * 220}deg`,
	'--d2': `${next() * 0.25}s`,
});

const tempPiece = (i: number, next: () => number): ConfettiPiece => {
	const angle = (i / TEMP_COUNT) * Math.PI * 2 + next() * 0.3;
	const distance = 150 + next() * 90;
	const r = Math.round(next() * 360);
	const piece = { x: HERO.cx + Math.cos(angle) * distance, y: HERO.cy + Math.sin(angle) * distance, r, color: COLORS[i % COLORS.length] };
	return { key: `t${i}`, isTemp: true, style: pieceStyle(piece, r - 360, next() * 0.08, next) };
};

export const getConfetti = (): ConfettiPiece[] => {
	const next = random(48611);
	return [
		...RESTING.map((piece, i) => {
			const side = piece.x < HERO.cx ? -1 : 1;
			return { key: `p${i}`, isTemp: false, style: pieceStyle(piece, piece.r - 200 * side, i * 0.012, next) };
		}),
		...Array.from({ length: TEMP_COUNT }, (_, i) => tempPiece(i, next)),
	];
};
