import { createContext, type FC, useContext } from 'react';

/** `true` inside a card, where a missing value takes no room. */
export const HideEmptyCellContext = createContext(false);

/**
 * Missing value of a data table column: a dash under its header in the list,
 * nothing in a card, where no header explains the dash.
 */
export const EmptyCell: FC = () =>
  useContext(HideEmptyCellContext) ? null : (
    <span className="text-neutral">-</span>
  );
