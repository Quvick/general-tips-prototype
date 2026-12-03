import { useState } from 'react';
import { IMG, MENU_ITEMS } from './data';

type Props = { onLeaveTip: () => void };

type MenuItemProps = { label: string; onLeaveTip: () => void; onOther: () => void };

const MenuItem = ({ label, onLeaveTip, onOther }: MenuItemProps) => {
	const isTip = label === 'Leave a tip';
	return (
		<button type="button" className={`menu-item${isTip ? ' menu-item--tip' : ''}`} onClick={isTip ? onLeaveTip : onOther}>
			{label}
		</button>
	);
};

export const MenuScreen = ({ onLeaveTip }: Props) => {
	const [toast, setToast] = useState(false);

	const showToast = () => {
		setToast(true);
		window.setTimeout(() => setToast(false), 1600);
	};

	return (
		<div className="screen menu">
			<header className="menu-header">
				<button type="button" className="menu-login" onClick={showToast}>
					<img src={`${IMG}/icons/profile.svg`} width={24} height={24} alt="" />
					Log in
				</button>
				<div className="menu-header-right">
					<button type="button" className="lang" onClick={showToast}>
						<span className="lang-value">EN</span>
						<img src={`${IMG}/icons/expand.svg`} width={24} height={24} alt="" />
					</button>
					<button type="button" className="icon-btn" onClick={showToast} aria-label="Close">
						<img src={`${IMG}/icons/close.svg`} width={24} height={24} alt="" />
					</button>
				</div>
			</header>

			<div className="menu-body">
				<nav className="menu-nav">
					{MENU_ITEMS.map((label) => (
						<MenuItem key={label} label={label} onLeaveTip={onLeaveTip} onOther={showToast} />
					))}
				</nav>

				<div className="place-card">
					<div className="place-header">
						<div className="place-info">
							<p className="place-name">Las Adelitas Americká</p>
							<p className="place-address">
								Americká 684/8, Vinohrady
								<br />
								120 00 Praha 2, Czechia
							</p>
							<span className="place-maps">
								Open in Maps
								<img src={`${IMG}/icons/external.svg`} width={16} height={16} alt="" />
							</span>
						</div>
						<span className="place-change">Change</span>
					</div>
					<div className="place-actions">
						<span className="place-action">
							<img src={`${IMG}/icons/call.svg`} width={24} height={24} alt="" />
							Call
						</span>
						<span className="place-action">
							<img src={`${IMG}/icons/send-email.svg`} width={24} height={24} alt="" />
							Email
						</span>
						<span className="place-action">
							<img src={`${IMG}/icons/web.svg`} width={24} height={24} alt="" />
							Website
						</span>
					</div>
				</div>

				<div className="menu-links">
					<div>
						<p className="menu-links-title">Follow</p>
						<p>Instagram</p>
						<p>Facebook</p>
						<p>Tripadvisor</p>
						<p>Google</p>
					</div>
					<div>
						<p className="menu-links-title">Good to know</p>
						<p>Allergens</p>
						<p>About company</p>
					</div>
				</div>
			</div>

			<footer className="menu-footer">
				<span>Cookie Policy</span>
				<span>Terms of Use</span>
				<span>Privacy Policy</span>
			</footer>

			<div className={`toast${toast ? ' toast--shown' : ''}`}>Only “Leave a tip” works in this prototype</div>
		</div>
	);
};
