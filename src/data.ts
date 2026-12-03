export const IMG = './img';

export const PRESETS = [2, 4, 6, 10, 20];

export const CUSTOM_MIN = 1;
/** The Figma slider starts at 25% for the largest preset (€20), so the top is €80. */
export const CUSTOM_MAX = 80;

export const DESCRIPTION = 'Family-run restaurant in the heart of Prague. Our team thanks you for every tip.';

export const COMMENT_CHIPS = ['Thank you! ❤️', 'Delicious food 😋', 'Great service 👏', 'Loved it here ✨', 'See you soon 👋'];

export const EMOJIS = ['❤️', '😊', '😋', '👏', '✨', '👋', '🙏', '🔥', '😍', '🥰', '👍', '🎉', '🍔', '🍻', '💯', '🤩'];

/** Static Giphy frames from the Figma file. Page 1 matches the main frame. */
export const GIFS = Array.from({ length: 12 }, (_, i) => `${IMG}/gif/${i + 1}.jpg`);

export const GIFS_PER_PAGE = 6;

export const MENU_ITEMS = ['Menu', 'Reservation', 'Gift cards', 'Leave a tip', 'Delivery areas', 'Loyalty programs', 'Send feedback', 'About us'];

export const formatEuro = (value: number) => `€${value}`;
