import { createContext, useContext } from 'react';
import type { TechLinkTargets } from './techLinkTargets';

const TechLinkTargetsContext = createContext<TechLinkTargets | undefined>(
  undefined
);

/** Hands the links an article resolved on the server to its cards. */
export const TechLinkTargetsProvider = TechLinkTargetsContext.Provider;

/** Links resolved on the server, or undefined outside of such an article. */
export const useTechLinkTargets = (): TechLinkTargets | undefined =>
  useContext(TechLinkTargetsContext);
