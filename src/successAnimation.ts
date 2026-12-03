import type { CSSProperties } from 'react';

export type ConceptId = 'waves' | 'rain' | 'pop' | 'calm' | 'zoom' | 'flip' | 'heartbeat';

export type Concept = { id: ConceptId; name: string; note: string };

export const CONCEPTS: Concept[] = [
	{ id: 'waves', name: 'Waves', note: 'Halo waves spread from the logo, confetti bursts out of it.' },
	{ id: 'rain', name: 'Rain', note: 'The logo rises, confetti rains down from above.' },
	{ id: 'pop', name: 'Pop', note: 'The logo pops with a spring, confetti shoots from both sides in an arc.' },
	{ id: 'calm', name: 'Calm', note: 'Everything fades in with a small rise, confetti appears in place.' },
	{ id: 'zoom', name: 'Zoom', note: 'The logo and halo fly in from big to normal, confetti swirls out.' },
	{ id: 'flip', name: 'Flip', note: 'The logo card flips like a coin, confetti shoots up like a fountain.' },
	{ id: 'heartbeat', name: 'Beat', note: 'The logo beats twice like a heart, each beat sends a ring and confetti.' },
];

const STORAGE_KEY = 'tips-success-concept';

const isConceptId = (value: string | null): value is ConceptId => CONCEPTS.some((concept) => concept.id === value);

/** The concept picked on the panel. Storage can throw in a private tab, so it falls back to `waves`. */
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

/** Seeded random, so every replay draws the same picture. */
const random = (seed: number) => {
	let state = seed;
	return () => {
		state = (state * 16807) % 2147483647;
		return (state - 1) / 2147483646;
	};
};

export type ConfettiPiece = { key: string; isTemp: boolean; style: CssVars };

type Start = { fx: number; fy: number; r0: number; delay: number };

const pieceStyle = (piece: Piece, start: Start, next: () => number): CssVars => ({
	'--x': `${piece.x}px`,
	'--y': `${piece.y}px`,
	'--r': `${piece.r}deg`,
	'--r0': `${start.r0}deg`,
	'--fx': `${start.fx}px`,
	'--fy': `${start.fy}px`,
	'--d': `${start.delay}s`,
	'--c': piece.color,
	// How each piece falls away at the end.
	'--fall-y': `${70 + next() * 90}px`,
	'--fall-r': `${(next() - 0.5) * 220}deg`,
	'--d2': `${next() * 0.5}s`,
});

/** A start point the logo center throws the piece from. `share` 1 starts at the center, 0 at the piece. */
const fromCenter = (piece: Piece, share: number) => ({
	fx: (HERO.cx - piece.x) * share,
	fy: (HERO.cy - piece.y) * share,
});

/** A start point near the center, turned 90° from the piece, so its path curls. */
const fromSwirl = (piece: Piece) => {
	const dx = piece.x - HERO.cx;
	const dy = piece.y - HERO.cy;
	return { fx: HERO.cx - dy * 0.35 - piece.x, fy: HERO.cy + dx * 0.35 - piece.y };
};

/** The fountain starts under the logo. */
const FOUNTAIN = { x: HERO.cx, y: HERO.cy + 80 };

/** Heartbeat sends confetti on each of its two beats. */
const BEATS = [0.38, 0.8];

const startFor = (concept: ConceptId, piece: Piece, i: number, next: () => number): Start => {
	const side = piece.x < HERO.cx ? -1 : 1;
	switch (concept) {
		case 'waves':
			return { ...fromCenter(piece, 1), r0: piece.r - 200 * side, delay: 0.28 + i * 0.012 };
		case 'rain':
			return {
				fx: -side * (10 + next() * 18),
				fy: -(piece.y + 70 + next() * 70),
				r0: piece.r + 320 * side,
				delay: 0.35 + next() * 0.4,
			};
		case 'pop': {
			const fromX = side < 0 ? -10 : HERO.width + 10;
			return { fx: fromX - piece.x, fy: HERO.height + 20 - piece.y, r0: piece.r - 360 * side, delay: 0.3 + (i % 5) * 0.025 };
		}
		case 'calm':
			return { fx: 0, fy: -8, r0: piece.r, delay: 0.3 + i * 0.03 };
		case 'zoom':
			return { ...fromSwirl(piece), r0: piece.r + 270, delay: 0.3 + next() * 0.1 };
		case 'flip':
			return { fx: FOUNTAIN.x - piece.x, fy: FOUNTAIN.y - piece.y, r0: piece.r - 300 * side, delay: 0.35 + next() * 0.2 };
		case 'heartbeat':
			return { ...fromCenter(piece, 0.7), r0: piece.r - 120 * side, delay: BEATS[i % 2] };
	}
};

/** Where an extra piece flies to. It fades out on the way. */
const tempEnd = (concept: ConceptId, i: number, next: () => number) => {
	if (concept === 'rain') return { x: next() * HERO.width, y: 170 + next() * 140 };
	if (concept === 'pop') {
		const side = i % 2 ? 1 : -1;
		return { x: HERO.cx + side * (20 + next() * 170), y: -30 + next() * 150 };
	}
	if (concept === 'flip') return { x: HERO.cx + (next() - 0.5) * 320, y: -40 + next() * 120 };
	const angle = (i / 18) * Math.PI * 2 + next() * 0.3;
	const distance = (concept === 'heartbeat' ? 120 : 150) + next() * 90;
	return { x: HERO.cx + Math.cos(angle) * distance, y: HERO.cy + Math.sin(angle) * distance };
};

/** Extra pieces that fly during the animation and fade out. Calm has none. */
const tempPieces = (concept: ConceptId, next: () => number): ConfettiPiece[] => {
	if (concept === 'calm') return [];
	return Array.from({ length: 18 }, (_, i) => {
		const end = tempEnd(concept, i, next);
		const piece = { ...end, r: Math.round(next() * 360), color: COLORS[i % COLORS.length] };
		let start: Start;
		if (concept === 'rain') {
			start = { fx: (next() - 0.5) * 40, fy: -(piece.y + 60 + next() * 80), r0: piece.r + 360, delay: 0.3 + next() * 0.5 };
		} else if (concept === 'pop') {
			const fromX = i % 2 ? HERO.width + 10 : -10;
			start = { fx: fromX - piece.x, fy: HERO.height + 20 - piece.y, r0: piece.r - 360, delay: 0.3 + next() * 0.1 };
		} else if (concept === 'flip') {
			start = { fx: FOUNTAIN.x - piece.x, fy: FOUNTAIN.y - piece.y, r0: piece.r - 360, delay: 0.35 + next() * 0.25 };
		} else if (concept === 'zoom') {
			start = { ...fromSwirl(piece), r0: piece.r + 360, delay: 0.3 + next() * 0.1 };
		} else {
			const delay = concept === 'heartbeat' ? BEATS[i % 2] : 0.28 + next() * 0.08;
			start = { ...fromCenter(piece, 1), r0: piece.r - 360, delay };
		}
		return { key: `t${i}`, isTemp: true, style: pieceStyle(piece, start, next) };
	});
};

export const getConfetti = (concept: ConceptId): ConfettiPiece[] => {
	const next = random(concept.length * 9973 + concept.charCodeAt(0));
	return [
		...RESTING.map((piece, i) => ({ key: `p${i}`, isTemp: false, style: pieceStyle(piece, startFor(concept, piece, i, next), next) })),
		...tempPieces(concept, next),
	];
};
