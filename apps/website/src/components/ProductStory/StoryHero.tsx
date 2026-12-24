import { type FC, type ReactNode, useRef } from 'react';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { m, useReducedMotion, useScroll, useTransform } from '~/motion';

type StoryHeroProps = {
  title: ReactNode;
  description: ReactNode;
  actions: ReactNode;
  /** Wide visual, lying back at first and standing up on scroll. */
  visual: ReactNode;
};

/** Opening screen of a product story. */
export const StoryHero: FC<StoryHeroProps> = ({
  title,
  description,
  actions,
  visual,
}) => {
  const visualRef = useRef<HTMLDivElement>(null);
  const isMotionReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: visualRef,
    offset: ['start end', 'start 12%'],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [42, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);

  return (
    <section className="relative isolate flex flex-col items-center overflow-x-clip px-4 pt-14 pb-14 sm:px-6 md:px-12 md:pt-24 md:pb-28">
      <BackgroundLayout />
      <h1 className="max-w-4xl text-center text-[2.5rem] leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
        {title}
      </h1>
      <p className="mt-6 max-w-2xl text-center text-base leading-relaxed text-balance text-muted-foreground md:text-xl">
        {description}
      </p>
      <div className="mt-8 flex flex-col gap-3 max-sm:w-full sm:flex-row">
        {actions}
      </div>
      <div
        ref={visualRef}
        className="mt-14 w-full max-w-325 perspective-[1800px]"
      >
        <m.div
          className="origin-top"
          style={isMotionReduced ? undefined : { rotateX, scale }}
        >
          {visual}
        </m.div>
      </div>
    </section>
  );
};
