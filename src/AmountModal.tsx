import { type CSSProperties, type ChangeEvent, type FormEvent, type MouseEvent, type RefObject } from 'react';
import { CUSTOM_MAX, CUSTOM_MIN, formatEuro, parseCustom } from './data';
import { useVisualViewportBox } from './keyboard';

type Props = {
	isOpen: boolean;
	draft: string;
	inputRef: RefObject<HTMLInputElement>;
	onDraftChange: (draft: string) => void;
	onConfirm: (value: number) => void;
	onClose: () => void;
};

/**
 * Centered modal for the custom amount, Figma frame 25761:7063. A tap on the backdrop closes it.
 * It stays mounted while closed: iOS opens the keyboard only when the field gets focus inside the tap itself.
 */
export const AmountModal = ({ isOpen, draft, inputRef, onDraftChange, onConfirm, onClose }: Props) => {
	const box = useVisualViewportBox();
	const value = parseCustom(draft);
	const sliderValue = Math.min(Math.max(Number(draft) || CUSTOM_MIN, CUSTOM_MIN), CUSTOM_MAX);
	const fill = ((sliderValue - CUSTOM_MIN) / (CUSTOM_MAX - CUSTOM_MIN)) * 100;

	const handleInput = (event: ChangeEvent<HTMLInputElement>) => onDraftChange(event.target.value.replace(/\D/g, '').slice(0, 3));
	const handleSlider = (event: ChangeEvent<HTMLInputElement>) => onDraftChange(event.target.value);
	const handleFocus = () => inputRef.current?.select();
	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (value !== null) onConfirm(value);
	};
	const stopClick = (event: MouseEvent) => event.stopPropagation();

	// The overlay covers only the visible part of the page, so the keyboard never hides the modal.
	const overlayStyle: CSSProperties = box ? { top: box.top, height: box.height } : {};

	return (
		<div className={`overlay${isOpen ? ' overlay--open' : ''}`} style={overlayStyle} onClick={onClose} aria-hidden={!isOpen}>
			<form className="modal" onClick={stopClick} onSubmit={handleSubmit} role="dialog" aria-label="Your amount">
				<div className="modal-body">
					<p className="modal-title">Your amount</p>
					<div className="token-input">
						<input
							ref={inputRef}
							className="token-input-field"
							inputMode="numeric"
							enterKeyHint="done"
							placeholder="0"
							aria-label="Amount in euro"
							value={draft}
							onChange={handleInput}
							onFocus={handleFocus}
							tabIndex={isOpen ? 0 : -1}
						/>
						<span className="token-input-suffix">€</span>
					</div>
					<input
						className="slider"
						type="range"
						min={CUSTOM_MIN}
						max={CUSTOM_MAX}
						step={1}
						value={sliderValue}
						onChange={handleSlider}
						aria-label="Amount slider"
						tabIndex={isOpen ? 0 : -1}
						style={{ '--pos': `${fill}%` } as CSSProperties}
					/>
					{draft !== '' && value === null && (
						<p className="modal-hint">
							From {formatEuro(CUSTOM_MIN)} to {formatEuro(CUSTOM_MAX)}
						</p>
					)}
				</div>
				<button type="submit" className="std-btn" disabled={value === null} tabIndex={isOpen ? 0 : -1}>
					<span className="std-btn-inner">Confirm</span>
				</button>
			</form>
		</div>
	);
};
