import type { FC } from 'react';
import { CompatSection } from './CompatSection';
import { DeclarationSection } from './DeclarationSection';
import { useStartingPoint } from './StartingPointContext';

/** Code of the project of the visitor, wherever it starts from. */
export const StartSection: FC = () => {
  const { startingPoint } = useStartingPoint();

  return startingPoint === 'translated' ? (
    <CompatSection />
  ) : (
    <DeclarationSection />
  );
};
