import {
  m,
  type MotionValue,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { type FC, type PropsWithChildren, useMemo, useState } from 'react';
import {
  FrameworkProvider,
  useFramework,
} from '~/components/LandingPage/FeaturesSection/FrameworkContext';
import { FrameworkSelector } from '~/components/LandingPage/FeaturesSection/FrameworkSelector';
import {
  getFrameworkFileIndex,
  getFrameworkFiles,
  type StoryFileEntry,
} from './frameworkFiles';
import { StoryIDE } from './StoryIDE';

/** Rest pose of the Studio window while the IDE covers it. */
const BEHIND = { scale: 0.92, y: -3, opacity: 0.7 } as const;

type IDEStageProps = PropsWithChildren<{
  /** Files opened one after the other, one per step. */
  files: readonly StoryFileEntry[];
  position: MotionValue<number>;
}>;

type FrameworkIDEProps = Pick<IDEStageProps, 'files' | 'position'>;

/** IDE with the code of the framework picked above it. */
const FrameworkIDE: FC<FrameworkIDEProps> = ({ files, position }) => {
  const { framework } = useFramework();
  const [isPicked, setIsPicked] = useState(false);
  const frameworkFiles = useMemo(
    () => getFrameworkFiles(files, framework),
    [files, framework]
  );

  return (
    <div className="flex h-full flex-col items-center gap-2 md:gap-3">
      <div className="min-h-0 w-full flex-1">
        <StoryIDE
          // The IDE keeps the files it was mounted with
          key={framework}
          files={frameworkFiles}
          position={position}
          initialFile={isPicked ? getFrameworkFileIndex(files) : undefined}
        />
      </div>
      <FrameworkSelector onSelect={() => setIsPicked(true)} />
    </div>
  );
};

/** IDE in front of Studio: once every file is read, Studio takes its place. */
export const IDEStage: FC<IDEStageProps> = ({ files, position, children }) => {
  const revealStep = files.length;
  const [isRevealed, setIsRevealed] = useState(false);

  // The IDE stays in place, and usable, while its last step is being read
  const reveal = [revealStep - 0.6, revealStep];
  const windowScale = useTransform(position, reveal, [BEHIND.scale, 1]);
  const windowY = useTransform(position, reveal, [`${BEHIND.y}%`, '0%']);
  const windowOpacity = useTransform(position, reveal, [BEHIND.opacity, 1]);
  const foregroundY = useTransform(position, reveal, ['0%', '125%']);
  const foregroundOpacity = useTransform(
    position,
    [revealStep - 0.3, revealStep],
    [1, 0]
  );

  useMotionValueEvent(position, 'change', (value) =>
    setIsRevealed(value > revealStep - 0.3)
  );

  return (
    <div className="relative w-full">
      <m.div
        className="origin-top"
        style={{ scale: windowScale, y: windowY, opacity: windowOpacity }}
        inert={!isRevealed}
      >
        {children}
      </m.div>
      <m.div
        className="absolute inset-x-0 top-[14%] bottom-0"
        style={{ y: foregroundY, opacity: foregroundOpacity }}
        inert={isRevealed}
      >
        <FrameworkProvider>
          <FrameworkIDE files={files} position={position} />
        </FrameworkProvider>
      </m.div>
    </div>
  );
};
