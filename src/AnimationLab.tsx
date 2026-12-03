import { useState } from 'react';
import { ThankYou } from './ThankYou';
import { CONCEPTS, readConcept, saveConcept, type Concept, type ConceptId } from './successAnimation';

const DEMO_AMOUNT = 10;

type ChipProps = { concept: Concept; index: number; isActive: boolean; onPick: (id: ConceptId) => void };

const ConceptChip = ({ concept, index, isActive, onPick }: ChipProps) => {
	const handleClick = () => onPick(concept.id);

	return (
		<button type="button" className={isActive ? 'lab-chip lab-chip--active' : 'lab-chip'} onClick={handleClick}>
			{index + 1} · {concept.name}
		</button>
	);
};

type Props = { onOpenMenu: () => void };

/** Picks the success animation concept and replays it. The pick also drives the screen after payment. */
export const AnimationLab = ({ onOpenMenu }: Props) => {
	const [concept, setConcept] = useState<ConceptId>(readConcept);
	const [run, setRun] = useState(0);
	const [isReduced, setIsReduced] = useState(false);

	const current = CONCEPTS.find((item) => item.id === concept) ?? CONCEPTS[0];

	const pick = (id: ConceptId) => {
		setConcept(id);
		saveConcept(id);
		setRun((value) => value + 1);
	};
	const replay = () => setRun((value) => value + 1);
	const toggleReduced = () => {
		setIsReduced((value) => !value);
		setRun((value) => value + 1);
	};

	return (
		<div className="lab">
			<div className="lab-panel">
				<div className="lab-chips">
					{CONCEPTS.map((item, index) => (
						<ConceptChip key={item.id} concept={item} index={index} isActive={item.id === concept} onPick={pick} />
					))}
				</div>
				<div className="lab-row">
					<p className="lab-note">{current.note}</p>
					<button type="button" className="lab-replay" onClick={replay}>
						↻ Replay
					</button>
				</div>
				<label className="lab-toggle">
					<input type="checkbox" checked={isReduced} onChange={toggleReduced} />
					Reduced motion (what people with “Reduce motion” on their phone see)
				</label>
			</div>
			<ThankYou key={`${concept}-${run}`} amount={DEMO_AMOUNT} concept={concept} isReducedMotion={isReduced} onBackToMenu={onOpenMenu} />
		</div>
	);
};
