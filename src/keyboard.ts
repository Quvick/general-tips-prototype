import { useEffect, useState } from 'react';

/** Height of the on-screen keyboard over the page, from visualViewport. Zero without a keyboard. */
export const useKeyboardInset = () => {
	const [inset, setInset] = useState(0);

	useEffect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return;
		const update = () => {
			const covered = window.innerHeight - viewport.height - viewport.offsetTop;
			// Small gaps come from the browser bars, not from a keyboard.
			setInset(covered > 80 ? covered : 0);
		};
		update();
		viewport.addEventListener('resize', update);
		viewport.addEventListener('scroll', update);
		return () => {
			viewport.removeEventListener('resize', update);
			viewport.removeEventListener('scroll', update);
		};
	}, []);

	return inset;
};

/**
 * Scrolls the page so the element sits in the visible part above the keyboard
 * and above the bottom bar. iOS opens the keyboard with an animation, so the check runs three times.
 */
export const revealAboveKeyboard = (element: HTMLElement | null, bottomBar: HTMLElement | null) => {
	const reveal = () => {
		if (!element) return;
		// The whole field box must show, not only the text line inside it.
		const box = element.closest('[data-reveal]') ?? element;
		const viewport = window.visualViewport;
		const top = viewport ? viewport.offsetTop : 0;
		const height = viewport ? viewport.height : window.innerHeight;
		const rect = box.getBoundingClientRect();
		const visibleBottom = top + height - (bottomBar?.offsetHeight ?? 0) - 16;
		if (rect.bottom > visibleBottom) window.scrollBy(0, rect.bottom - visibleBottom);
		else if (rect.top < top + 16) window.scrollBy(0, rect.top - top - 16);
	};
	[60, 300, 600].forEach((delay) => window.setTimeout(reveal, delay));
};
