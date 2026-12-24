import { useFramework } from '../FrameworkContext';
import { getCompatSelection } from './compatLibraries';
import { useStartingPoint } from './StartingPointContext';

/** Libraries of the framework picked, and the one shown. */
export const useCompatSelection = () => {
  const { framework } = useFramework();
  const { libraryId } = useStartingPoint();

  return getCompatSelection(framework, libraryId);
};
