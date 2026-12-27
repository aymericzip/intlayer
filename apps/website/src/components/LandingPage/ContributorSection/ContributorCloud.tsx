import { Avatar } from '@intlayer/design-system/avatar';
import { H2 } from '@intlayer/design-system/headers';
import { ArrowRight } from '@intlayer/design-system/icons';
import {
  External_Discord,
  Website_Contributors_Path,
} from '@intlayer/design-system/routes';
import { DiscordLogo } from '@intlayer/design-system/social-networks';
import { cn } from '@intlayer/design-system/utils';
import type { CSSProperties, FC, RefObject } from 'react';
import { useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { Contributor } from '~/components/Contributors/ContributorsList';
import { Link } from '~/components/Link/Link';
import { MagneticLink } from '~/components/Link/MagneticLink';
import { type MotionStyle, m, useDrag } from '~/motion';

type ContributorCloudProps = {
  contributors: Contributor[];
};

type ContributorAvatarProps = {
  contributor: Contributor;
  index: number;
  position: { x: number; y: number };
  dragConstraintsRef: RefObject<HTMLElement | null>;
  /**
   * Enabled once the pointer reaches the section, to spare its listeners on
   * every avatar.
   */
  isDraggable: boolean;
};

const sizeVariants = [
  'size-10 md:size-12',
  'size-12 md:size-14',
  'size-8 md:size-10',
  'size-9 md:size-11',
];

const getFloatDistance = (sizeIndex: number): string => {
  if (sizeIndex === 1) return '20px';
  if (sizeIndex === 2) return '8px';
  return '12px';
};

const getZIndex = (sizeIndex: number): number => {
  switch (sizeIndex) {
    case 1:
      return 30;
    case 0:
      return 20;
    case 3:
      return 15;
    case 2:
      return 10;
    default:
      return 10;
  }
};

const ContributorAvatar: FC<ContributorAvatarProps> = ({
  contributor,
  index,
  position,
  dragConstraintsRef,
  isDraggable,
}) => {
  const dragRef = useDrag<HTMLDivElement>({
    isEnabled: isDraggable,
    boundsRef: dragConstraintsRef,
  });
  const sizeIndex = (index + contributor.login.length) % sizeVariants.length;
  const sizeClass = sizeVariants[sizeIndex];
  const floatDistance = getFloatDistance(sizeIndex);
  const zIndex = getZIndex(sizeIndex);

  const floatDelay = (
    (index * 0.7 + contributor.login.length * 0.3) %
    5
  ).toFixed(2);
  const floatDuration = (6 + (index % 4) * 1.5).toFixed(1);

  return (
    <m.div
      ref={dragRef}
      suppressHydrationWarning
      initial={{ opacity: 0, scale: 0 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        delay: index * 0.015,
        spring: { stiffness: 120, damping: 18 },
      }}
      className={cn(
        'absolute z-(--depth) cursor-grab transition-[scale] duration-200 select-none hover:z-40 hover:scale-105 data-dragging:z-50 data-dragging:scale-110 data-dragging:cursor-grabbing',
        isDraggable && 'touch-none'
      )}
      style={
        {
          '--depth': zIndex,
          // Logical offset, so the cloud mirrors with the text in RTL locales
          insetInlineStart: `${position.x}%`,
          top: `${position.y}%`,
        } as MotionStyle
      }
      onDragStart={(event) => event.preventDefault()}
    >
      <Avatar
        src={contributor.avatar_url}
        alt={contributor.login}
        style={
          {
            animationDelay: `${floatDelay}s`,
            animationDuration: `${floatDuration}s`,
            '--float-distance': floatDistance,
          } as CSSProperties
        }
        className={cn(
          sizeClass,
          `animate-float pointer-events-none border-2 border-background object-cover shadow-md transition-shadow select-none hover:shadow-xl dark:border-neutral-800`
        )}
      />
    </m.div>
  );
};

/** Positions in percent; `x` is measured from the inline start. */
const generateCloudPositions = (count: number) => {
  const positions = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const maxRadiusX = 20;
  const maxRadiusY = 30;
  const cX = count > 1 ? maxRadiusX / Math.sqrt(count - 1) : 0;
  const cY = count > 1 ? maxRadiusY / Math.sqrt(count - 1) : 0;
  const centerX = 25;
  const centerY = 40;

  for (let i = 0; i < count; i++) {
    const r = Math.sqrt(i);
    const angle = i * goldenAngle;
    const x = centerX + cX * r * Math.cos(angle);
    const y = centerY + cY * r * Math.sin(angle);
    positions.push({ x, y });
  }

  return positions;
};

export const ContributorCloud: FC<ContributorCloudProps> = ({
  contributors,
}) => {
  const { discordLinkLabel, seeAllLink, title, subtitle } = useIntlayer(
    'contributor-section'
  );
  const positions = generateCloudPositions(contributors.length);
  const sectionRef = useRef<HTMLElement>(null);
  const [isDraggable, setIsDraggable] = useState(false);

  return (
    <section
      ref={sectionRef}
      onPointerEnter={() => setIsDraggable(true)}
      className="relative w-full border-b py-20 max-md:hidden md:py-32"
    >
      <div className="pointer-events-none mx-auto max-w-7xl p-5 px-4 md:px-8 lg:px-16">
        <div className="flex min-h-40 flex-col gap-12 md:flex-row md:items-center">
          <div className="pointer-events-none relative flex-1"></div>
          <div className="pointer-events-auto relative z-0 flex-1 space-y-6">
            <H2 className="mb-3 text-3xl font-bold sm:text-4xl">{title}</H2>
            <p className="text-base text-muted-foreground">{subtitle}</p>
            <div className="flex gap-4">
              <Link
                to={External_Discord}
                label={discordLinkLabel.value}
                color="text"
                variant="button-outlined"
                roundedSize="full"
                className="flex w-fit"
              >
                <span className="flex items-center gap-2">
                  <DiscordLogo className="size-4" />
                  {discordLinkLabel}
                </span>
              </Link>
              <MagneticLink
                to={Website_Contributors_Path}
                label={seeAllLink.value}
                color="text"
                variant="button"
                roundedSize="full"
                className="flex w-fit"
              >
                <span className="flex items-center gap-2">
                  {seeAllLink}
                  <ArrowRight className="size-4" />
                </span>
              </MagneticLink>
            </div>
          </div>
        </div>
      </div>

      {contributors.map((contributor, index) => {
        const position = positions[index];
        if (!position) return null;

        return (
          <ContributorAvatar
            key={contributor.login}
            contributor={contributor}
            index={index}
            position={position}
            dragConstraintsRef={sectionRef}
            isDraggable={isDraggable}
          />
        );
      })}
    </section>
  );
};
