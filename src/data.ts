export const IMG = './img';

export const PRESETS = [2, 4, 6, 10, 20];

export const CUSTOM_MIN = 1;
export const CUSTOM_MAX = 500;

export const DESCRIPTION = 'Family-run restaurant in the heart of Prague. Our team thanks you for every tip.';

export const COMMENT_CHIPS = ['Thank you! ❤️', 'Delicious food 😋', 'Great service 👏', 'Loved it here ✨', 'See you soon 👋'];

export const EMOJIS = ['❤️', '😊', '😋', '👏', '✨', '👋', '🙏', '🔥', '😍', '🥰', '👍', '🎉', '🍔', '🍻', '💯', '🤩'];

/**
 * Frames from the Figma file. Each one has its Giphy animation next to it as MP4,
 * from Alex's gallery. Page 1 matches the main frame.
 */
export const GIFS = Array.from({ length: 12 }, (_, i) => `${IMG}/gif/${i + 1}.jpg`);

export const gifVideo = (poster: string) => poster.replace(/\.jpg$/, '.mp4');

export const GIFS_PER_PAGE = 6;

export const MENU_ITEMS = ['Menu', 'Reservation', 'Gift cards', 'Leave a tip', 'Delivery areas', 'Loyalty programs', 'Send feedback', 'About us'];

export const formatEuro = (value: number) => `€${value}`;

/** The custom amount as a number, or null while the field holds no valid amount. */
export const parseCustom = (text: string) => {
	const value = Number(text);
	return text !== '' && Number.isInteger(value) && value >= CUSTOM_MIN && value <= CUSTOM_MAX ? value : null;
};
