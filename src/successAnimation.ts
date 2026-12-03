import type { CSSProperties } from 'react';

export type ConceptId = 'waves' | 'draw' | 'pop' | 'calm';

export type Concept = { id: ConceptId; name: string; note: string };

export const CONCEPTS: Concept[] = [
	{ id: 'waves', name: 'Waves', note: 'Halo waves spread from the logo, confetti bursts out of it. ~1.3 s' },
	{ id: 'draw', name: 'Draw', note: 'The logo rises, the check draws itself, confetti falls from above. ~1.8 s' },
	{ id: 'pop', name: 'Pop', note: 'The logo pops with a spring, confetti shoots from both sides in an arc. ~1.4 s' },
	{ id: 'calm', name: 'Calm', note: 'Everything fades in with a small rise, confetti appears in place. ~1 s' },
];

const STORAGE_KEY = 'tips-success-concept';

const isConceptId = (value: string | null): value is ConceptId => CONCEPTS.some((concept) => concept.id === value);

/** The concept picked in the animation lab. Storage can throw in a private tab, so it falls back to `waves`. */
export const readConcept = (): ConceptId => {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		return isConceptId(value) ? value : 'waves';
	} catch {
		return 'waves';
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

type Piece = { x: number; y: number; r: number; color: string };

const CHOICE = '#eb7353';
const GREEN = '#27ae60';
const ORANGE = '#ff961b';
const COLORS = [CHOICE, GREEN, ORANGE];

/** The hero is 320×248, as in Figma. The logo center is the center of every halo. */
export const HERO = { width: 320, height: 248, cx: 160, cy: 124 };

/** Confetti centers and angles from Figma frame 25780:22930. They stay on screen after the animation. */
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

/** Seeded random, so every replay draws the same picture. */
const random = (seed: number) => {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
};

export type ConfettiPiece = { key: string; isTemp: boolean; style: CssVars };

const pieceStyle = (piece: Piece, fx: number, fy: number, r0: number, delay: number): CssVars => ({
	'--x': `${piece.x}px`,
	'--y': `${piece.y}px`,
	'--r': `${piece.r}deg`,
	'--r0': `${r0}deg`,
	'--fx': `${fx}px`,
	'--fy': `${fy}px`,
	'--d': `${delay}s`,
	'--c': piece.color,
});

const restingStart = (concept: ConceptId, piece: Piece, i: number) => {
	const side = piece.x < HERO.cx ? -1 : 1;
	switch (concept) {
		case 'waves':
			return pieceStyle(piece, HERO.cx - piece.x, HERO.cy - piece.y, piece.r - 200 * side, 0.28 + i * 0.012);
		case 'draw':
			return pieceStyle(piece, -side * (10 + ((i * 7) % 18)), -(piece.y + 70 + ((i * 23) % 70)), piece.r + 320 * side, 0.6 + ((i * 0.07) % 0.35));
		case 'pop': {
			const fromX = side < 0 ? -10 : HERO.width + 10;
			return pieceStyle(piece, fromX - piece.x, HERO.height + 20 - piece.y, piece.r - 360 * side, 0.3 + (i % 5) * 0.025);
		}
		case 'calm':
			return pieceStyle(piece, 0, -8, piece.r, 0.3 + i * 0.03);
	}
};

/** Extra pieces that fly during the animation and fade out. Calm has none. */
const tempPieces = (concept: ConceptId): ConfettiPiece[] => {
	if (concept === 'calm') return [];
	const next = random(concept.length * 9973);
	return Array.from({ length: 18 }, (_, i) => {
		const color = COLORS[i % COLORS.length];
		const r = Math.round(next() * 360);
		let piece: Piece;
		let style: CssVars;
		if (concept === 'waves') {
			const angle = (i / 18) * Math.PI * 2 + next() * 0.3;
			const distance = 150 + next() * 90;
			piece = { x: HERO.cx + Math.cos(angle) * distance, y: HERO.cy + Math.sin(angle) * distance, r, color };
			style = pieceStyle(piece, HERO.cx - piece.x, HERO.cy - piece.y, r - 360, 0.28 + next() * 0.08);
		} else if (concept === 'draw') {
			piece = { x: next() * HERO.width, y: 170 + next() * 140, r, color };
			style = pieceStyle(piece, (next() - 0.5) * 40, -(piece.y + 60 + next() * 80), r + 360, 0.55 + next() * 0.5);
		} else {
			const side = i % 2 ? 1 : -1;
			const x = HERO.cx + side * (20 + next() * 170);
			piece = { x, y: -30 + next() * 150, r, color };
			const fromX = side < 0 ? -10 : HERO.width + 10;
			style = pieceStyle(piece, fromX - x, HERO.height + 20 - piece.y, r - 360 * side, 0.3 + next() * 0.1);
		}
		return { key: `t${i}`, isTemp: true, style };
	});
};

export const getConfetti = (concept: ConceptId): ConfettiPiece[] => [
	...RESTING.map((piece, i) => ({ key: `p${i}`, isTemp: false, style: restingStart(concept, piece, i) })),
	...tempPieces(concept),
];
