import { useState, type ChangeEvent, type FormEvent } from 'react';
import { IMG, formatEuro } from './data';
import { downloadReceipt, newPaymentId } from './receipt';
import { getConfetti, getFireworks, type ConceptId, type ConfettiPiece, type CssVars, type Firework, type Spark } from './successAnimation';

type Props = {
	amount: number;
	concept: ConceptId;
	/** Plays the reduced-motion version even when the phone does not ask for it. */
	isReducedMotion?: boolean;
	onBackToMenu: () => void;
};

type Receipt = 'email' | 'sent';

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Delay step for the text, the receipt and the button: `--i` in the stylesheet. */
const rise = (i: number): CssVars => ({ '--i': i });

const renderPiece = (piece: ConfettiPiece) => (
	<div key={piece.key} className={piece.isTemp ? 'cf cf--temp' : 'cf'} style={piece.style}>
		<div className="cf-x">
			<div className="cf-y">
				<div className="cf-piece" />
			</div>
		</div>
	</div>
);

const renderSpark = (spark: Spark) => (
	<div key={spark.key} className="fw-ray" style={spark.style}>
		<div className={spark.isDot ? 'fw-spark fw-spark--dot' : 'fw-spark'} />
	</div>
);

const renderFirework = (firework: Firework) => (
	<div key={firework.key} className="fw" style={firework.style}>
		{firework.flash > 0 && <div className="fw-flash" />}
		{firework.sparks.map(renderSpark)}
	</div>
);

export const ThankYou = ({ amount, concept, isReducedMotion = false, onBackToMenu }: Props) => {
	const [receipt, setReceipt] = useState<Receipt>('email');
	const [email, setEmail] = useState('');
	const [paymentId] = useState(newPaymentId);
	const [paidAt] = useState(() => new Date());

	const download = () => downloadReceipt({ restaurant: 'Hoxton Burgers', amount, date: paidAt, paymentId });
	const handleEmail = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);
	const send = (event: FormEvent) => {
		event.preventDefault();
		if (isEmail(email)) setReceipt('sent');
	};

	return (
		<div className={`screen thanks sx sx--${concept}${isReducedMotion ? ' sx--reduced' : ''}`}>
			<div className="thanks-message">
				<div className="sx-hero" aria-hidden="true">
					<div className="halo-pulse" />
					<img className="halo halo--320" src={`${IMG}/halo-320.svg`} width={320} height={320} alt="" />
					<img className="halo halo--248" src={`${IMG}/halo-248.svg`} width={248} height={248} alt="" />
					<img className="halo halo--184" src={`${IMG}/halo-184.svg`} width={184} height={184} alt="" />
					<div className="fireworks">{getFireworks(concept).map(renderFirework)}</div>
					<div className="confetti">{getConfetti(concept).map(renderPiece)}</div>
					<div className="logo-card">
						<div className="logo-flip">
							<div className="logo-face logo-face--done">
								<img src={`${IMG}/icons/done-white.svg`} width={64} height={64} alt="" />
							</div>
							<div className="logo-face logo-face--logo">
								<img src={`${IMG}/logo.png`} width={112} height={112} alt="" />
							</div>
						</div>
					</div>
				</div>
				<h1 className="thanks-title sx-rise" style={rise(0)}>
					Thank you!
				</h1>
				<p className="thanks-sub sx-rise" style={rise(1)}>
					Your tip of {formatEuro(amount)} was sent to the team
				</p>

				<div className="thanks-receipt sx-rise" style={rise(2)}>
					<button type="button" className="std-btn std-btn--full" onClick={download}>
						<span className="std-btn-inner std-btn-inner--sm">Download receipt</span>
					</button>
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
							/>
							<button type="submit" className="email-send" disabled={!isEmail(email)} aria-label="Send receipt">
								<img src={`${IMG}/icons/${isEmail(email) ? 'send-mail' : 'send-mail-off'}.svg`} width={24} height={24} alt="" />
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
			</div>

			<button type="button" className="primary-btn sx-rise" style={rise(3)} onClick={onBackToMenu}>
				<span className="primary-btn-inner">
					<img src={`${IMG}/icons/tableware.svg`} width={24} height={24} alt="" />
					Back to menu
				</span>
			</button>
		</div>
	);
};
