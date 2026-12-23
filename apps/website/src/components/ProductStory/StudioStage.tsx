import { useDevice } from '@intlayer/design-system/hooks';
import {
  m,
  type MotionValue,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { type FC, useState } from 'react';
import { type CameraFocus, FULL_VIEW, getCameraOffset } from './camera';
import { StoryIDE, type StoryFile } from './StoryIDE';
import { StudioScreen } from './StudioScreen';
import type { StudioScreenName } from './studioScreens';

/** What the stage shows while a step is read. */
export type StudioScene = {
  screen: StudioScreenName;
  focus?: CameraFocus;
  /** Where phones look instead, as they see less of the screen. */
  phoneCenter?: Pick<CameraFocus, 'x' | 'y'>;
};

/** Phones look closer, to keep the interface readable. */
const PHONE_ZOOM = 2;

/** Rest pose of the Studio window while the IDE covers it. */
const BEHIND = { scale: 0.92, y: -3, opacity: 0.7 } as const;

type ScreenLayerProps = {
  screen: StudioScreenName;
  /** Step at which the screen is fully visible. */
  step: number;
  position: MotionValue<number>;
};

/** Screen fading in over the previous one. */
const ScreenLayer: FC<ScreenLayerProps> = ({ screen, step, position }) => {
  const opacity = useTransform(position, [step - 0.65, step - 0.35], [0, 1]);

  return (
    <m.div
      className="absolute inset-0"
      style={step === 0 ? undefined : { opacity }}
    >
      <StudioScreen name={screen} />
    </m.div>
  );
};

type StudioStageProps = {
  /** One scene per step. */
  scenes: readonly StudioScene[];
  position: MotionValue<number>;
  /** Files opened one after the other in an IDE, in front of Studio. */
  files?: readonly StoryFile[];
};

/**
 * Studio window whose camera follows the story. With files, Studio waits
 * behind an IDE, then comes forward.
 */
export const StudioStage: FC<StudioStageProps> = ({
  scenes,
  position,
  files,
}) => {
  // Studio takes the place of the IDE once every file has been read
  const revealStep = files?.length ?? 0;
  const { isMobile } = useDevice();
  const [isRevealed, setIsRevealed] = useState(revealStep === 0);
  const steps = scenes.map((_, sceneIndex) => sceneIndex);

  const focuses = scenes.map(({ focus = FULL_VIEW, phoneCenter }) => ({
    ...focus,
    ...(isMobile && phoneCenter),
    zoom: isMobile ? Math.max(focus.zoom, PHONE_ZOOM) : focus.zoom,
  }));
  const scale = useTransform(
    position,
    steps,
    focuses.map(({ zoom }) => zoom)
  );
  const x = useTransform(
    position,
    steps,
    focuses.map((focus) => `${getCameraOffset(focus.x, focus.zoom)}%`)
  );
  const y = useTransform(
    position,
    steps,
    focuses.map((focus) => `${getCameraOffset(focus.y, focus.zoom)}%`)
  );

  const reveal = [revealStep - 1, revealStep];
  const windowScale = useTransform(position, reveal, [BEHIND.scale, 1]);
  const windowY = useTransform(position, reveal, [`${BEHIND.y}%`, '0%']);
  const windowOpacity = useTransform(position, reveal, [BEHIND.opacity, 1]);
  const foregroundY = useTransform(position, reveal, ['0%', '125%']);
  const foregroundOpacity = useTransform(
    position,
    [revealStep - 0.5, revealStep],
    [1, 0]
  );

  useMotionValueEvent(position, 'change', (value) =>
    setIsRevealed(value > revealStep - 0.5)
  );

  return (
    <div className="relative aspect-1440/860 w-full">
      <m.div
        aria-hidden
        className="absolute inset-0 origin-top overflow-hidden rounded-xl border border-text/10 bg-background shadow-lg md:rounded-2xl"
        style={
          files
            ? { scale: windowScale, y: windowY, opacity: windowOpacity }
            : undefined
        }
      >
        <m.div
          className="absolute inset-0 origin-top-left"
          style={{ x, y, scale }}
        >
          {scenes.map(({ screen }, sceneIndex) =>
            // A screen kept from the previous step is already there
            screen === scenes[sceneIndex - 1]?.screen ? null : (
              <ScreenLayer
                key={screen}
                screen={screen}
                step={sceneIndex}
                position={position}
              />
            )
          )}
        </m.div>
      </m.div>

      {files && (
        <m.div
          className="absolute inset-x-0 top-[14%] bottom-0"
          style={{ y: foregroundY, opacity: foregroundOpacity }}
          inert={isRevealed}
        >
          <StoryIDE files={files} position={position} />
        </m.div>
      )}
    </div>
  );
};
