import { useRef, useState, type ChangeEvent } from 'react';
import { AmountSheet } from './AmountSheet';
import { COMMENT_CHIPS, DESCRIPTION, EMOJIS, GIFS, GIFS_PER_PAGE, IMG, PRESETS, formatEuro } from './data';

export type TipFormState = {
	amount: number;
	isCustom: boolean;
	customAmount: number | null;
	comment: string;
	chip: string | null;
	isWriting: boolean;
	gif: string | null;
	gifPage: number;
};

type Props = {
	form: TipFormState;
	onChange: (form: TipFormState) => void;
	onBack: () => void;
	onPay: () => void;
};

const PAGE_COUNT = Math.ceil(GIFS.length / GIFS_PER_PAGE);

type PresetProps = { value: number; isActive: boolean; onSelect: (value: number) => void };

const Preset = ({ value, isActive, onSelect }: PresetProps) => {
	const handleClick = () => onSelect(value);
	return (
		<button type="button" className={`seg${isActive ? ' seg--active' : ''}`} onClick={handleClick}>
			{formatEuro(value)}
		</button>
	);
};

type ChipProps = { text: string; isActive: boolean; onSelect: (text: string) => void };

const Chip = ({ text, isActive, onSelect }: ChipProps) => {
	const handleClick = () => onSelect(text);
	return (
		<button type="button" className={`chip${isActive ? ' chip--active' : ''}`} onClick={handleClick}>
			{text}
		</button>
	);
};

type EmojiProps = { emoji: string; onPick: (emoji: string) => void };

const Emoji = ({ emoji, onPick }: EmojiProps) => {
	const handleClick = () => onPick(emoji);
	return (
		<button type="button" className="emoji" onClick={handleClick}>
			{emoji}
		</button>
	);
};

type GifProps = { src: string; isActive: boolean; onSelect: (src: string) => void };

const Gif = ({ src, isActive, onSelect }: GifProps) => {
	const handleClick = () => onSelect(src);
	return (
		<button type="button" className={`gif${isActive ? ' gif--active' : ''}`} onClick={handleClick}>
			<img src={src} alt="" />
			{isActive && <span className="gif-badge">✓</span>}
		</button>
	);
};

export const TipForm = ({ form, onChange, onBack, onPay }: Props) => {
	const [isSheetOpen, setSheetOpen] = useState(false);
	const [isEmojiOpen, setEmojiOpen] = useState(false);
	const fieldRef = useRef<HTMLTextAreaElement>(null);

	const update = (patch: Partial<TipFormState>) => onChange({ ...form, ...patch });

	const selectPreset = (value: number) => update({ amount: value, isCustom: false });
	const openSheet = () => setSheetOpen(true);
	const closeSheet = () => setSheetOpen(false);
	const confirmCustom = (value: number) => {
		update({ amount: value, isCustom: true, customAmount: value });
		setSheetOpen(false);
	};
	// The first tap selects the custom slot. A tap on the selected slot opens the sheet again.
	const handleCustomSlot = () => {
		if (form.isCustom || form.customAmount === null) openSheet();
		else update({ amount: form.customAmount, isCustom: true });
	};

	const openWriting = () => {
		update({ isWriting: true });
		window.setTimeout(() => fieldRef.current?.focus(), 50);
	};
	const selectChip = (text: string) => {
		if (form.isWriting) {
			update({ comment: text, chip: text });
			return;
		}
		const isSame = form.chip === text;
		update({ chip: isSame ? null : text, comment: isSame ? '' : text });
	};
	const handleCommentChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
		const comment = event.target.value;
		update({ comment, chip: comment === form.chip ? form.chip : null });
	};
	const toggleEmoji = () => setEmojiOpen(!isEmojiOpen);
	const pickEmoji = (emoji: string) => {
		const comment = form.comment ? `${form.comment} ${emoji}` : emoji;
		update({ comment, chip: null });
	};

	const selectGif = (src: string) => update({ gif: form.gif === src ? null : src });
	const prevPage = () => update({ gifPage: Math.max(0, form.gifPage - 1) });
	const nextPage = () => update({ gifPage: Math.min(PAGE_COUNT - 1, form.gifPage + 1) });
	const pageGifs = GIFS.slice(form.gifPage * GIFS_PER_PAGE, (form.gifPage + 1) * GIFS_PER_PAGE);

	return (
		<div className="screen tip">
			<div className="hero">
				<img className="hero-img" src={`${IMG}/hero.jpg`} alt="" />
				<button type="button" className="back-btn" onClick={onBack} aria-label="Back">
					<span className="back-btn-inner">
						<img className="rotate-left" src={`${IMG}/icons/arrow.svg`} width={24} height={24} alt="" />
					</span>
				</button>
			</div>
			<img className="tip-logo" src={`${IMG}/logo.png`} alt="Hoxton Burgers" />

			<div className="tip-card">
				<p className="tip-description">{DESCRIPTION}</p>

				<section className="block">
					<div className="block-head">
						<h2 className="title-amount">Tip amount</h2>
						<button type="button" className="link" onClick={openSheet}>
							Set my own
						</button>
					</div>
					<div className="segmented">
						{PRESETS.map((value) => (
							<Preset key={value} value={value} isActive={!form.isCustom && form.amount === value} onSelect={selectPreset} />
						))}
						{form.customAmount !== null && (
							<button type="button" className={`seg seg--custom${form.isCustom ? ' seg--active' : ''}`} onClick={handleCustomSlot}>
								<img src={`${IMG}/icons/pencil.svg`} width={14} height={14} alt="" />
								{formatEuro(form.customAmount)}
							</button>
						)}
					</div>
				</section>

				<section className="block block--tight">
					<div className="block-head">
						<h2 className="title">Pick a comment</h2>
						{!form.isWriting && (
							<button type="button" className="link" onClick={openWriting}>
								Write
							</button>
						)}
					</div>
					{form.isWriting && (
						<div className="comment-field">
							<textarea
								ref={fieldRef}
								className="comment-input"
								placeholder="Add a comment"
								rows={2}
								maxLength={200}
								value={form.comment}
								onChange={handleCommentChange}
							/>
							<button type="button" className={`emoji-btn${isEmojiOpen ? ' emoji-btn--active' : ''}`} onClick={toggleEmoji} aria-label="Emoji">
								<img src={`${IMG}/icons/emoji.svg`} width={32} height={32} alt="" />
							</button>
						</div>
					)}
					{form.isWriting && isEmojiOpen && (
						<div className="emoji-panel">
							{EMOJIS.map((emoji) => (
								<Emoji key={emoji} emoji={emoji} onPick={pickEmoji} />
							))}
						</div>
					)}
					<div className="chips">
						{COMMENT_CHIPS.map((text) => (
							<Chip key={text} text={text} isActive={form.chip === text} onSelect={selectChip} />
						))}
					</div>
				</section>

				<section className="block block--tight">
					<h2 className="title">Add gif</h2>
					<div className="gif-grid">
						{pageGifs.map((src) => (
							<Gif key={src} src={src} isActive={form.gif === src} onSelect={selectGif} />
						))}
					</div>
					<div className="segmented">
						<button type="button" className="seg seg--active" onClick={prevPage} disabled={form.gifPage === 0} aria-label="Previous GIFs">
							<img className="rotate-180" src={`${IMG}/icons/right.svg`} width={24} height={24} alt="" />
						</button>
						<button type="button" className="seg seg--active" onClick={nextPage} disabled={form.gifPage === PAGE_COUNT - 1} aria-label="Next GIFs">
							<img src={`${IMG}/icons/right.svg`} width={24} height={24} alt="" />
						</button>
					</div>
				</section>
			</div>

			<div className="pay-bar">
				<button type="button" className="pay-btn" onClick={onPay}>
					<span className="pay-btn-inner">
						<img src={`${IMG}/icons/heart.svg`} width={24} height={24} alt="" />
						Pay {formatEuro(form.amount)}
					</span>
				</button>
			</div>

			{isSheetOpen && <AmountSheet initial={form.customAmount ?? PRESETS[PRESETS.length - 1]} onConfirm={confirmCustom} onClose={closeSheet} />}
		</div>
	);
};
