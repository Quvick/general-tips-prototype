import { useEffect, useRef, useState, type CSSProperties, type ChangeEvent, type FormEvent } from 'react';
import { COMMENT_CHIPS, CUSTOM_MAX, CUSTOM_MIN, DESCRIPTION, EMOJIS, GIFS, GIFS_PER_PAGE, IMG, PRESETS, formatEuro, gifVideo, parseCustom } from './data';
import { revealAboveKeyboard, useKeyboardInset } from './keyboard';

export type TipFormState = {
	preset: number;
	isCustom: boolean;
	customText: string;
	commentMode: 'pick' | 'write';
	chips: string[];
	text: string;
	gif: string | null;
	gifPage: number;
};

type Props = {
	form: TipFormState;
	onChange: (form: TipFormState) => void;
	onBack: () => void;
	onPay: (amount: number) => void;
};

const PAGE_COUNT = Math.ceil(GIFS.length / GIFS_PER_PAGE);

/** The amount Pay sends: the custom one in the custom state, else the selected preset. */
export const getAmount = (form: TipFormState) => (form.isCustom ? parseCustom(form.customText) : form.preset);

type PresetProps = { value: number; isActive: boolean; isHidden: boolean; onSelect: (value: number) => void };

const Preset = ({ value, isActive, isHidden, onSelect }: PresetProps) => {
	const handleClick = () => onSelect(value);
	return (
		<button type="button" className={`seg${isActive ? ' seg--active' : ''}`} onClick={handleClick} tabIndex={isHidden ? -1 : 0}>
			{formatEuro(value)}
		</button>
	);
};

type ChipProps = { text: string; isActive: boolean; onToggle: (text: string) => void };

const Chip = ({ text, isActive, onToggle }: ChipProps) => {
	const handleClick = () => onToggle(text);
	return (
		<button type="button" className={`chip${isActive ? ' chip--active' : ''}`} onClick={handleClick} aria-pressed={isActive}>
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

type GifProps = { src: string; isActive: boolean; isDimmed: boolean; onSelect: (src: string) => void };

const Gif = ({ src, isActive, isDimmed, onSelect }: GifProps) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const handleClick = () => onSelect(src);

	// A dimmed GIF stops on its current frame. iOS autoplays only muted video, so mute it in the DOM too.
	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		video.muted = true;
		video.defaultMuted = true;
		if (isDimmed) video.pause();
		else video.play().catch(() => undefined);
	}, [isDimmed]);

	return (
		<button type="button" className={`gif${isDimmed ? ' gif--dimmed' : ''}`} onClick={handleClick} aria-pressed={isActive}>
			<video ref={videoRef} src={gifVideo(src)} poster={src} autoPlay muted loop playsInline preload="auto" disablePictureInPicture />
			<span className={`gif-badge${isActive ? ' gif-badge--shown' : ''}`}>
				<img src={`${IMG}/icons/done.svg`} width={24} height={24} alt="" />
			</span>
		</button>
	);
};

export const TipForm = ({ form, onChange, onBack, onPay }: Props) => {
	const [isEmojiOpen, setEmojiOpen] = useState(false);
	const customRef = useRef<HTMLInputElement>(null);
	const commentRef = useRef<HTMLTextAreaElement>(null);
	const payBarRef = useRef<HTMLDivElement>(null);
	const keyboardInset = useKeyboardInset();

	const update = (patch: Partial<TipFormState>) => onChange({ ...form, ...patch });
	const amount = getAmount(form);
	const presetIndex = PRESETS.indexOf(form.preset);

	const selectPreset = (value: number) => update({ preset: value });
	// The field gets focus in the same tap, so iOS opens the keyboard.
	const openCustom = () => {
		update({ isCustom: true });
		customRef.current?.focus({ preventScroll: true });
	};
	const closeCustom = () => {
		customRef.current?.blur();
		update({ isCustom: false });
	};
	const handleCustomChange = (event: ChangeEvent<HTMLInputElement>) => update({ customText: event.target.value.replace(/\D/g, '').slice(0, 3) });
	const handleCustomFocus = () => revealAboveKeyboard(customRef.current, payBarRef.current);
	const handleCustomSubmit = (event: FormEvent) => {
		event.preventDefault();
		customRef.current?.blur();
	};

	const toggleChip = (text: string) => {
		const chips = form.chips.includes(text) ? form.chips.filter((chip) => chip !== text) : [...form.chips, text];
		update({ chips });
	};
	// The first switch to Write starts the text from the picked chips.
	const openWrite = () => {
		update({ commentMode: 'write', text: form.text || form.chips.join(' ') });
		window.setTimeout(() => commentRef.current?.focus({ preventScroll: true }), 30);
	};
	const openPick = () => {
		setEmojiOpen(false);
		update({ commentMode: 'pick' });
	};
	const handleCommentChange = (event: ChangeEvent<HTMLTextAreaElement>) => update({ text: event.target.value });
	const handleCommentFocus = () => revealAboveKeyboard(commentRef.current, payBarRef.current);
	const toggleEmoji = () => setEmojiOpen(!isEmojiOpen);
	const pickEmoji = (emoji: string) => update({ text: form.text ? `${form.text} ${emoji}` : emoji });

	const selectGif = (src: string) => update({ gif: form.gif === src ? null : src });
	// Both arrows stay white in Figma, so the pages wrap around.
	const prevPage = () => update({ gifPage: (form.gifPage + PAGE_COUNT - 1) % PAGE_COUNT });
	const nextPage = () => update({ gifPage: (form.gifPage + 1) % PAGE_COUNT });
	const pageGifs = GIFS.slice(form.gifPage * GIFS_PER_PAGE, (form.gifPage + 1) * GIFS_PER_PAGE);

	const handlePay = () => {
		if (amount !== null) onPay(amount);
	};

	const amountStyle = { '--i': presetIndex, '--n': PRESETS.length } as CSSProperties;
	const payBarStyle = keyboardInset ? { transform: `translate(-50%, ${-keyboardInset}px)` } : undefined;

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
						<button type="button" key={form.isCustom ? 'select' : 'own'} className="link link--swap" onClick={form.isCustom ? closeCustom : openCustom}>
							{form.isCustom ? 'Select' : 'Set my own'}
						</button>
					</div>
					<div className={`amount${form.isCustom ? ' amount--custom' : ''}`} style={amountStyle} data-reveal>
						<span className="amount-thumb" />
						{PRESETS.map((value) => (
							<Preset key={value} value={value} isActive={!form.isCustom && form.preset === value} isHidden={form.isCustom} onSelect={selectPreset} />
						))}
						<form className="amount-custom" onSubmit={handleCustomSubmit}>
							<span className={`amount-custom-value${form.customText ? '' : ' amount-custom-value--empty'}`}>
								€
								<input
									ref={customRef}
									className="amount-custom-input"
									inputMode="numeric"
									enterKeyHint="done"
									placeholder="0"
									aria-label="Your amount"
									value={form.customText}
									onChange={handleCustomChange}
									onFocus={handleCustomFocus}
									tabIndex={form.isCustom ? 0 : -1}
									style={{ width: `${Math.max(form.customText.length, 1) + 0.3}ch` }}
								/>
							</span>
						</form>
					</div>
					{form.isCustom && form.customText !== '' && amount === null && (
						<p className="amount-hint">
							From {formatEuro(CUSTOM_MIN)} to {formatEuro(CUSTOM_MAX)}
						</p>
					)}
				</section>

				<section className="block block--tight">
					<div className="block-head">
						<h2 className="title">{form.commentMode === 'pick' ? 'Pick a comment' : 'Write a comment'}</h2>
						<button type="button" key={form.commentMode} className="link link--swap" onClick={form.commentMode === 'pick' ? openWrite : openPick}>
							{form.commentMode === 'pick' ? 'Write' : 'Pick'}
						</button>
					</div>
					{form.commentMode === 'pick' ? (
						<div className="chips swap-in">
							{COMMENT_CHIPS.map((text) => (
								<Chip key={text} text={text} isActive={form.chips.includes(text)} onToggle={toggleChip} />
							))}
						</div>
					) : (
						<div className="swap-in">
							<div className="comment-field" data-reveal>
								<textarea
									ref={commentRef}
									className="comment-input"
									placeholder="Your comment"
									rows={1}
									maxLength={200}
									value={form.text}
									onChange={handleCommentChange}
									onFocus={handleCommentFocus}
								/>
								<button type="button" className={`emoji-btn${isEmojiOpen ? ' emoji-btn--active' : ''}`} onClick={toggleEmoji} aria-label="Emoji">
									<img src={`${IMG}/icons/emoji.svg`} width={24} height={24} alt="" />
								</button>
							</div>
							{isEmojiOpen && (
								<div className="emoji-panel">
									{EMOJIS.map((emoji) => (
										<Emoji key={emoji} emoji={emoji} onPick={pickEmoji} />
									))}
								</div>
							)}
						</div>
					)}
				</section>

				<section className="block block--tight">
					<h2 className="title">Add gif</h2>
					<div className="gif-grid" key={form.gifPage}>
						{pageGifs.map((src) => (
							<Gif key={src} src={src} isActive={form.gif === src} isDimmed={form.gif !== null && form.gif !== src} onSelect={selectGif} />
						))}
					</div>
					<div className="segmented">
						<button type="button" className="seg seg--active" onClick={prevPage} aria-label="Previous GIFs">
							<img className="rotate-180" src={`${IMG}/icons/right.svg`} width={24} height={24} alt="" />
						</button>
						<button type="button" className="seg seg--active" onClick={nextPage} aria-label="Next GIFs">
							<img src={`${IMG}/icons/right.svg`} width={24} height={24} alt="" />
						</button>
					</div>
				</section>
			</div>

			<div ref={payBarRef} className="pay-bar" style={payBarStyle}>
				<button type="button" className="pay-btn" onClick={handlePay} disabled={amount === null}>
					<span className="pay-btn-inner">
						<img src={`${IMG}/icons/heart.svg`} width={24} height={24} alt="" />
						<span key={amount ?? 'none'} className="pay-amount">
							{amount === null ? 'Enter amount' : `Pay ${formatEuro(amount)}`}
						</span>
					</span>
				</button>
			</div>
		</div>
	);
};
