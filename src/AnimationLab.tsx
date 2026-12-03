import { useState } from 'react';
import { ThankYou } from './ThankYou';
import { CONCEPTS, readConcept, saveConcept, type Concept, type ConceptId } from './successAnimation';

type ChipProps = { concept: Concept; index: number; isActive: boolean; onPick: (id: ConceptId) => void };

const ConceptChip = ({ concept, index, isActive, onPick }: ChipProps) => {
	const handleClick = () => onPick(concept.id);

	return (
		<button type="button" className={isActive ? 'lab-chip lab-chip--active' : 'lab-chip'} onClick={handleClick}>
			{index + 1} · {concept.name}
		</button>
	);
};

type Props = { amount: number; onOpenMenu: () => void };

/**
 * The success screen with a temporary panel on top: it picks the animation concept and replays it.
 * The pick is saved, so the next payment opens with it too.
 */
export const AnimationLab = ({ amount, onOpenMenu }: Props) => {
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
					<button type="button" className="lab-replay" onClick={replay}>
						↻ Replay
					</button>
				</div>
				<div className="lab-row">
					<p className="lab-note">{current.note}</p>
					<label className="lab-toggle">
						<input type="checkbox" checked={isReduced} onChange={toggleReduced} />
						Reduce motion
					</label>
				</div>
			</div>
			<ThankYou key={`${concept}-${run}`} amount={amount} concept={concept} isReducedMotion={isReduced} onBackToMenu={onOpenMenu} />
		</div>
	);
};
