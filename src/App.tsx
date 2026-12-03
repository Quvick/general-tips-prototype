import { useEffect, useState } from 'react';
import { MenuScreen } from './MenuScreen';
import { TipForm, getAmount, type TipFormState } from './TipForm';
import { ThankYou } from './ThankYou';
import { AnimationLab } from './AnimationLab';
import { readConcept } from './successAnimation';
import { PRESETS } from './data';

type Screen = 'menu' | 'tip' | 'thanks' | 'anim';

const readScreen = (): Screen => {
	const hash = window.location.hash.replace('#', '');
	return hash === 'tip' || hash === 'thanks' || hash === 'anim' ? hash : 'menu';
};

const getInitialForm = (): TipFormState => ({
	preset: PRESETS[0],
	isCustom: false,
	customAmount: null,
	commentMode: 'pick',
	chips: [],
	text: '',
	gif: null,
	gifPage: 0,
});

export const App = () => {
	const [screen, setScreen] = useState<Screen>(readScreen);
	const [form, setForm] = useState<TipFormState>(getInitialForm);

	// The hash keeps the phone's own Back button working between screens.
	useEffect(() => {
		const onHashChange = () => {
			setScreen(readScreen());
			window.scrollTo(0, 0);
		};
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, []);

	const openTip = () => {
		setForm(getInitialForm());
		window.location.hash = 'tip';
	};
	const openMenu = () => {
		window.location.hash = 'menu';
	};
	const pay = () => {
		window.location.hash = 'thanks';
	};

	return (
		<div className="app">
			{screen === 'menu' && <MenuScreen onLeaveTip={openTip} />}
			{screen === 'tip' && <TipForm form={form} onChange={setForm} onBack={openMenu} onPay={pay} />}
			{screen === 'thanks' && <ThankYou amount={getAmount(form) ?? form.preset} concept={readConcept()} onBackToMenu={openMenu} />}
			{screen === 'anim' && <AnimationLab onOpenMenu={openMenu} />}
		</div>
	);
};
