import {
  createContext,
  type FC,
  type PropsWithChildren,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { CompatLibraryId } from './compatLibraries';

/** Where the project of the visitor stands before Intlayer, in order. */
export const STARTING_POINTS = ['not-translated', 'translated'] as const;

export type StartingPoint = (typeof STARTING_POINTS)[number];

type StartingPointContextValue = {
  startingPoint: StartingPoint;
  /** Library picked, when the project is already translated. */
  libraryId?: CompatLibraryId;
  setStartingPoint: (startingPoint: StartingPoint) => void;
  setLibraryId: (libraryId: CompatLibraryId) => void;
};

const StartingPointContext = createContext<StartingPointContextValue>({
  startingPoint: 'not-translated',
  setStartingPoint: () => {},
  setLibraryId: () => {},
});

/** Shared by the texts of the first step and its visual. */
export const StartingPointProvider: FC<PropsWithChildren> = ({ children }) => {
  const [startingPoint, setStartingPoint] =
    useState<StartingPoint>('not-translated');
  const [libraryId, setLibraryId] = useState<CompatLibraryId>();

  const value = useMemo(
    () => ({ startingPoint, libraryId, setStartingPoint, setLibraryId }),
    [startingPoint, libraryId]
  );

  return (
    <StartingPointContext.Provider value={value}>
      {children}
    </StartingPointContext.Provider>
  );
};

export const useStartingPoint = () => useContext(StartingPointContext);
