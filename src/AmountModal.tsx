import { type CSSProperties, type ChangeEvent, type FormEvent, type MouseEvent, type RefObject } from 'react';
import { CUSTOM_MAX, CUSTOM_MIN, IMG, formatEuro, parseCustom } from './data';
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
 * Centered modal for the custom amount. It stays mounted while closed:
 * iOS opens the keyboard only when the field gets focus inside the tap itself.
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
				<button type="button" className="modal-close" onClick={onClose} aria-label="Close" tabIndex={isOpen ? 0 : -1}>
					<img src={`${IMG}/icons/close.svg`} width={24} height={24} alt="" />
				</button>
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
				<p className={`modal-hint${draft !== '' && value === null ? ' modal-hint--error' : ''}`}>
					From {formatEuro(CUSTOM_MIN)} to {formatEuro(CUSTOM_MAX)}
				</p>
				<button type="submit" className="std-btn" disabled={value === null} tabIndex={isOpen ? 0 : -1}>
					<span className="std-btn-inner">Confirm</span>
				</button>
			</form>
		</div>
	);
};
