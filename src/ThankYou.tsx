import { useState, type ChangeEvent, type FormEvent } from 'react';
import { IMG, formatEuro } from './data';

type Props = { amount: number; onBackToMenu: () => void };

type Receipt = 'offer' | 'email' | 'sent';

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const ThankYou = ({ amount, onBackToMenu }: Props) => {
	const [receipt, setReceipt] = useState<Receipt>('offer');
	const [email, setEmail] = useState('');

	const openEmail = () => setReceipt('email');
	const handleEmail = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);
	const send = (event: FormEvent) => {
		event.preventDefault();
		if (isEmail(email)) setReceipt('sent');
	};

	return (
		<div className="screen thanks">
			<div className="thanks-message">
				<img className="thanks-logo" src={`${IMG}/logo.png`} alt="Hoxton Burgers" />
				<h1 className="thanks-title">Thank you!</h1>
				<p className="thanks-sub">Your tip of {formatEuro(amount)} was sent to the restaurant</p>

				{receipt === 'offer' && (
					<button type="button" className="std-btn std-btn--full" onClick={openEmail}>
						<span className="std-btn-inner std-btn-inner--sm">I need a receipt</span>
					</button>
				)}
				{receipt === 'email' && (
					<form className="email-field" onSubmit={send}>
						<input
							className="email-input"
							type="email"
							inputMode="email"
							autoComplete="email"
							placeholder="Enter your email"
							value={email}
							onChange={handleEmail}
							autoFocus
						/>
						<button type="submit" className="email-send" disabled={!isEmail(email)}>
							Send
						</button>
					</form>
				)}
				{receipt === 'sent' && (
					<div className="receipt-note">
						<img src={`${IMG}/icons/send-email.svg`} width={24} height={24} alt="" />
						<span>Receipt sent to {email.trim()}</span>
					</div>
				)}
			</div>

			<button type="button" className="primary-btn" onClick={onBackToMenu}>
				<span className="primary-btn-inner">
					<img src={`${IMG}/icons/tableware.svg`} width={24} height={24} alt="" />
					Back to menu
				</span>
			</button>
		</div>
	);
};
