import {} from '@intlayer/design-system/api';
import { useDevice, useScreenWidth } from '@intlayer/design-system/hooks';
import {
  Website_Doc_Environment_Angular_Path,
  Website_Doc_Environment_Htmx_Path,
  Website_Doc_Environment_NextJS_15_Path,
  Website_Doc_Environment_NuxtAndVue_Path,
  Website_Doc_Environment_ViteAndPreact_Path,
  Website_Doc_Environment_ViteAndReact_Path,
  Website_Doc_Environment_ViteAndSolid_Path,
  Website_Doc_Environment_ViteAndSvelte_Path,
  Website_Doc_Environment_ViteAndVue_Path,
} from '@intlayer/design-system/routes';
import { TechLogo, type TechLogoName } from '@intlayer/design-system/tech-logo';
import { cn } from '@intlayer/design-system/utils';
import { getHTMLTextDir } from 'intlayer';
import type { CSSProperties, FC } from 'react';
import { useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import {
  type MotionValue,
  m,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from '~/motion';

const BASE_SCREEN_WIDTH = 1500;

type LogoConfig = {
  name: TechLogoName;
  route: string;
  initialPost: {
    scale: number;
    x: number;
    y: number;
  };
  label: string;
};

type LogoItemProps = LogoConfig & {
  animationProgress: MotionValue<number>;
  outputRange: [number, number];
  label: string;
  logoClassName?: string;
  getXPosition: (value: number) => number;
  isMobile?: boolean;
  animationDelay: number;
};

const LogoItem: FC<LogoItemProps> = ({
  name,
  route,
  initialPost,
  animationProgress,
  outputRange,
  label,
  logoClassName,
  getXPosition,
  isMobile,
  animationDelay,
}) => {
  const x = useTransform(animationProgress, outputRange, [
    getXPosition(initialPost.x),
    0,
  ]);
  const y = useTransform(animationProgress, outputRange, [initialPost.y, 0]);
  const scale = useTransform(animationProgress, outputRange, [
    initialPost.scale,
    1,
  ]);
  const isEnabled = useTransform(
    animationProgress,
    (progress) => progress <= outputRange[0]
  );

  const [isFloating, setIsFloating] = useState(isEnabled.get());

  useMotionValueEvent(isEnabled, 'change', (latest) => {
    setIsFloating(latest);
  });

  return (
    <m.div
      style={{
        x,
        y,
        scale: isMobile ? 1 : scale,
      }}
    >
      <Link to={route} color="custom" label={label}>
        <TechLogo
          name={name}
          className={cn(
            'size-14 transition-transform duration-200 hover:scale-110',
            isFloating && 'animate-float',
            logoClassName
          )}
          style={
            {
              animationDelay: `${animationDelay}s`,
            } as CSSProperties
          }
        />
      </Link>
    </m.div>
  );
};

const logosRow1 = [
  {
    name: 'preact',
    route: Website_Doc_Environment_ViteAndPreact_Path,
    initialPost: {
      scale: 1.2,
      x: -200,
      y: -60,
    },
    label: 'react',
  },
  {
    name: 'react',
    route: Website_Doc_Environment_ViteAndReact_Path,
    initialPost: {
      scale: 1.5,
      x: 0,
      y: -20,
    },
    label: 'preact',
  },
  {
    name: 'solid',
    route: Website_Doc_Environment_ViteAndSolid_Path,
    initialPost: {
      scale: 1.2,
      x: 200,
      y: -60,
    },
    label: 'solid',
  },
] as const;

const logosRow2 = [
  {
    name: 'nuxt',
    route: Website_Doc_Environment_NuxtAndVue_Path,
    initialPost: {
      scale: 1.5,
      x: -350,
      y: -30,
    },
    label: 'vue',
  },
  {
    name: 'vue',
    route: Website_Doc_Environment_ViteAndVue_Path,
    initialPost: {
      scale: 1.3,
      x: 0,
      y: 60,
    },
    label: 'nuxt',
  },
  {
    name: 'svelte',
    route: Website_Doc_Environment_ViteAndSvelte_Path,
    initialPost: {
      scale: 1.3,
      x: 350,
      y: -30,
    },
    label: 'svelte',
  },
] as const;

const logosRow3 = [
  {
    name: 'nextjs',
    route: Website_Doc_Environment_NextJS_15_Path,
    initialPost: {
      scale: 1.5,
      x: -300,
      y: 20,
    },
    label: 'nextjs',
  },
  {
    name: 'angular',
    route: Website_Doc_Environment_Angular_Path,
    initialPost: {
      scale: 1.2,
      x: -100,
      y: 60,
    },
    label: 'angular',
  },
  {
    name: 'vite',
    route: Website_Doc_Environment_ViteAndReact_Path,
    initialPost: {
      scale: 1.5,
      x: 100,
      y: 20,
    },
    label: 'vite',
  },
  {
    name: 'htmx',
    route: Website_Doc_Environment_Htmx_Path,
    initialPost: {
      scale: 1.2,
      x: 300,
      y: 60,
    },
    label: 'htmx',
  },
] as const;

export const AvailableTechnoSection: FC = () => {
  const { availableOn, icons } = useIntlayer('available-techno-section');
  const { locale } = useLocale();
  // Rows mirror in RTL, so the scattered start offsets must mirror with them
  const directionFactor = getHTMLTextDir(locale) === 'rtl' ? -1 : 1;

  const { isMobile } = useDevice();
  const { screenWidth } = useScreenWidth();

  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Animation progress that starts at 50% scroll
  const animationProgress = useTransform(scrollYProgress, [0.4, 1], [0, 1]);

  const getXPosition = (index: number) =>
    index * directionFactor * (screenWidth / BASE_SCREEN_WIDTH);

  return (
    <section
      ref={containerRef}
      className="z-10 flex w-full flex-col items-center justify-center overflow-hidden border-b border-neutral p-16"
    >
      <h2 className="mb-3 text-3xl">{availableOn}</h2>
      <div className="my-10 flex flex-col items-center gap-6">
        {/* Row 1 */}
        <div className="flex justify-center gap-x-4 md:gap-x-12">
          {logosRow1.map((logoConfig, index) => (
            <LogoItem
              key={logoConfig.label}
              {...logoConfig}
              animationProgress={animationProgress}
              outputRange={[0, 0.1]}
              animationDelay={index * 0.15}
              label={icons[logoConfig.label].label.value}
              getXPosition={getXPosition}
              isMobile={isMobile}
            />
          ))}
        </div>
        {/* Row 2 */}
        <div className="flex justify-center gap-x-4 md:gap-x-12">
          {logosRow2.map((logoConfig, index) => (
            <LogoItem
              key={logoConfig.label}
              {...logoConfig}
              animationProgress={animationProgress}
              outputRange={[0.05, 0.15]}
              animationDelay={index * 0.15}
              label={icons[logoConfig.label].label.value}
              getXPosition={getXPosition}
              isMobile={isMobile}
            />
          ))}
        </div>
        {/* Row 3 */}
        <div className="flex justify-center gap-x-4 md:gap-x-12">
          {logosRow3.map((logoConfig, index) => (
            <LogoItem
              key={logoConfig.label}
              {...logoConfig}
              animationProgress={animationProgress}
              outputRange={[0.1, 0.2]}
              animationDelay={index * 0.15}
              label={icons[logoConfig.label].label.value}
              getXPosition={getXPosition}
              isMobile={isMobile}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
