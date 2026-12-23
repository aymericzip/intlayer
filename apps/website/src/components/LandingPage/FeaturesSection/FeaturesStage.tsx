import { cn } from '@intlayer/design-system/utils';
import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import {
  type FC,
  lazy,
  type PropsWithChildren,
  Suspense,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { FrameworkProvider } from './FrameworkContext';
import { getFeatureSection } from './studioPlayback';
import { useStudioPlayback } from './useStudioPlayback';

const IDESection = lazy(() =>
  import('./IDESection').then((mod) => ({ default: mod.IDESection }))
);

const CompilerSection = lazy(() =>
  import('./CompilerSection').then((mod) => ({ default: mod.CompilerSection }))
);

const CMSStudio = lazy(() =>
  import('~/components/ProductStory/studio/CMSStudio').then((mod) => ({
    default: mod.CMSStudio,
  }))
);

const TranslateSection = lazy(() =>
  import('./TranslateSection').then((mod) => ({
    default: mod.TranslateSection,
  }))
);

const TestSection = lazy(() =>
  import('./TestSection').then((mod) => ({ default: mod.TestSection }))
);

type ForegroundWindowProps = PropsWithChildren<{
  isVisible: boolean;
}>;

/** Window in front of Studio, which slides down once its step is over. */
const ForegroundWindow: FC<ForegroundWindowProps> = ({
  isVisible,
  children,
}) => (
  <div
    inert={!isVisible}
    className={cn(
      'absolute inset-x-0 top-[14%] bottom-0 transition duration-500 ease-out motion-reduce:transition-none',
      !isVisible && 'pointer-events-none translate-y-1/3 opacity-0'
    )}
  >
    <Suspense>{children}</Suspense>
  </div>
);

type FeaturesStageProps = {
  /** Position in the steps of the section, from 0 to 5. */
  position: MotionValue<number>;
};

/**
 * One stage for every feature: Studio, with the IDE or the terminal in front
 * of it when the section is about the code.
 */
export const FeaturesStage: FC<FeaturesStageProps> = ({ position }) => {
  const [section, setSection] = useState(() =>
    getFeatureSection(position.get())
  );
  const isStudioInFront = section === 'visual-editor' || section === 'studio';

  useMotionValueEvent(position, 'change', (value) =>
    setSection(getFeatureSection(value))
  );

  const { invitation } = useIntlayer('features-story');
  const { studioPosition, isWaiting, takeControl } = useStudioPlayback(section);

  const isInvited = isWaiting && section === 'visual-editor';

  return (
    <div className="relative aspect-5/4 w-full md:aspect-1440/860">
      <div
        inert={!isStudioInFront}
        onPointerDownCapture={takeControl}
        onKeyDownCapture={takeControl}
        className={cn(
          'origin-top transition duration-500 ease-out motion-reduce:transition-none',
          !isStudioInFront && '-translate-y-[3%] scale-92 opacity-60'
        )}
      >
        <Suspense>
          <CMSStudio position={studioPosition} />
        </Suspense>
      </div>
      <p
        aria-hidden={!isInvited}
        className={cn(
          'absolute inset-x-0 top-full pt-4 text-center text-sm text-muted-foreground transition-opacity duration-500 motion-reduce:transition-none max-lg:hidden',
          isInvited ? 'opacity-100' : 'opacity-0'
        )}
      >
        {invitation}
      </p>

      <FrameworkProvider>
        <ForegroundWindow isVisible={section === 'codebase'}>
          <IDESection position={position} />
        </ForegroundWindow>
        <ForegroundWindow isVisible={section === 'compiler'}>
          <CompilerSection position={position} />
        </ForegroundWindow>
      </FrameworkProvider>
      <ForegroundWindow isVisible={section === 'translate'}>
        <TranslateSection position={position} />
      </ForegroundWindow>
      <ForegroundWindow isVisible={section === 'test'}>
        <TestSection position={position} />
      </ForegroundWindow>
    </div>
  );
};
