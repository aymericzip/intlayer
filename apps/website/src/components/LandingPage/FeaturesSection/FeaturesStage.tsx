import { cn } from '@intlayer/design-system/utils';
import {
  type MotionValue,
  useInView,
  useMotionValueEvent,
} from 'framer-motion';
import {
  type FC,
  lazy,
  type PropsWithChildren,
  Suspense,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { WindowSkeleton } from '~/components/Skeleton/Skeleton';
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
  /** Leaves the top of Studio visible behind the window. */
  isLayered: boolean;
}>;

/** Window in front of Studio, which slides down once its step is over. */
const ForegroundWindow: FC<ForegroundWindowProps> = ({
  isVisible,
  isLayered,
  children,
}) => (
  <div
    inert={!isVisible}
    className={cn(
      'absolute inset-x-0 bottom-0 transition duration-500 ease-out motion-reduce:transition-none',
      isLayered ? 'top-[14%]' : 'top-0',
      !isVisible && 'pointer-events-none translate-y-1/3 opacity-0'
    )}
  >
    <Suspense fallback={<WindowSkeleton className="h-full" />}>
      {children}
    </Suspense>
  </div>
);

type FeaturesStageProps = {
  /** Position in the steps of the section, from 0 to 5. */
  position: MotionValue<number>;
  /** Goes through every section. Otherwise, it only shows one of them. */
  isPinned: boolean;
};

/**
 * One stage for every feature: Studio, with the IDE or the terminal in front
 * of it when the section is about the code.
 */
export const FeaturesStage: FC<FeaturesStageProps> = ({
  position,
  isPinned,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stageRef, { once: true, amount: 0.5 });
  const [section, setSection] = useState(() =>
    getFeatureSection(position.get())
  );
  const isStudioInFront = section === 'visual-editor' || section === 'studio';

  useMotionValueEvent(position, 'change', (value) =>
    setSection(getFeatureSection(value))
  );

  const { invitation } = useIntlayer('features-story');
  const { studioPosition, isWaiting, takeControl } = useStudioPlayback(
    section,
    isInView
  );

  const isInvited = isWaiting && section === 'visual-editor';

  return (
    <div
      ref={stageRef}
      className="relative aspect-5/4 w-full md:aspect-1440/860"
    >
      {(isPinned || isStudioInFront) && (
        <div
          inert={!isStudioInFront}
          onPointerDownCapture={takeControl}
          onKeyDownCapture={takeControl}
          className={cn(
            'origin-top transition duration-500 ease-out motion-reduce:transition-none',
            !isStudioInFront && '-translate-y-[3%] scale-92 opacity-60'
          )}
        >
          <Suspense
            fallback={
              <WindowSkeleton className="aspect-5/4 w-full md:aspect-1440/860" />
            }
          >
            <CMSStudio position={studioPosition} />
          </Suspense>
        </div>
      )}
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
        {(isPinned || section === 'codebase') && (
          <ForegroundWindow
            isVisible={section === 'codebase'}
            isLayered={isPinned}
          >
            <IDESection position={position} />
          </ForegroundWindow>
        )}
        {(isPinned || section === 'compiler') && (
          <ForegroundWindow
            isVisible={section === 'compiler'}
            isLayered={isPinned}
          >
            <CompilerSection position={position} />
          </ForegroundWindow>
        )}
      </FrameworkProvider>
      {(isPinned || section === 'translate') && (
        <ForegroundWindow
          isVisible={section === 'translate'}
          isLayered={isPinned}
        >
          <TranslateSection position={position} />
        </ForegroundWindow>
      )}
      {(isPinned || section === 'test') && (
        <ForegroundWindow isVisible={section === 'test'} isLayered={isPinned}>
          <TestSection position={position} />
        </ForegroundWindow>
      )}
    </div>
  );
};
