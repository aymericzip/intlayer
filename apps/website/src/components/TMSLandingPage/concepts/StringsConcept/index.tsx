import type { FC } from 'react';
import { ConceptClosing } from '../ConceptClosing';
import { BillScene } from './BillScene';
import { ButtonScene } from './ButtonScene';
import { GitScene } from './GitScene';
import { GridHero } from './GridHero';

/** TMS concept B: the interface itself moves, without WebGL. */
export const StringsConcept: FC = () => (
  <div className="flex w-full flex-col">
    <GridHero />
    <ButtonScene />
    <BillScene />
    <GitScene />
    <ConceptClosing />
  </div>
);
