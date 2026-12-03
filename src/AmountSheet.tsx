import { useState, type CSSProperties, type ChangeEvent, type MouseEvent } from 'react';
import { CUSTOM_MAX, CUSTOM_MIN } from './data';

type Props = {
	initial: number;
	onConfirm: (value: number) => void;
	onClose: () => void;
};

export const AmountSheet = ({ initial, onConfirm, onClose }: Props) => {
	const [text, setText] = useState(String(initial));
	const value = Number(text);
	const isValid = Number.isInteger(value) && value >= CUSTOM_MIN && value <= CUSTOM_MAX;
	const sliderValue = Math.min(Math.max(value || CUSTOM_MIN, CUSTOM_MIN), CUSTOM_MAX);
	const fill = ((sliderValue - CUSTOM_MIN) / (CUSTOM_MAX - CUSTOM_MIN)) * 100;

	const handleInput = (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value.replace(/\D/g, '').slice(0, 3));
	const handleSlider = (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value);
	const handleConfirm = () => onConfirm(value);
	const stopClick = (event: MouseEvent) => event.stopPropagation();

	return (
		<div className="overlay" onClick={onClose}>
			<div className="sheet-wrap" onClick={stopClick}>
				<span className="sheet-handle" />
				<div className="sheet">
					<p className="sheet-title">Your amount</p>
					<div className="token-input">
						<input className="token-input-field" inputMode="numeric" value={text} onChange={handleInput} autoFocus />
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
						style={{ '--pos': `${fill}%` } as CSSProperties}
					/>
					{!isValid && <p className="sheet-hint">From €{CUSTOM_MIN} to €{CUSTOM_MAX}</p>}
					<button type="button" className="std-btn" onClick={handleConfirm} disabled={!isValid}>
						<span className="std-btn-inner">Confirm</span>
					</button>
				</div>
			</div>
		</div>
	);
};
