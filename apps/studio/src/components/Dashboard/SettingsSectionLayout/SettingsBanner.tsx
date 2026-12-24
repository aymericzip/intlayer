import { Container } from '@intlayer/design-system/container';
import { SquareBand } from '@intlayer/design-system/pattern';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

/** Width of the settings pages: the banner lines up with the cards below. */
export const SETTINGS_WIDTH_CLASS_NAME = 'mx-auto w-full max-w-3xl min-w-0';

/** Identity row of the banner, on top of the squares. */
export const SETTINGS_BANNER_HEADER_CLASS_NAME =
  'relative flex w-full flex-wrap items-start gap-x-5 gap-y-4 p-6 pt-14';

/** Row of details under the identity. */
export const SETTINGS_BANNER_FOOTER_CLASS_NAME =
  'w-full border-t border-neutral/20 px-6 py-4 text-sm';

type SettingsBannerProps = {
  /** Logo or image of the project or organization. */
  media: ReactNode;
  name: string;
  /** Short mark next to the name, e.g. the plan. */
  tag?: ReactNode;
  /** Quiet line under the name. */
  description?: ReactNode;
  /** End of the identity row, e.g. the members. */
  aside?: ReactNode;
  /** Details, under a hairline. */
  children?: ReactNode;
};

/**
 * Identity of the project or organization above its settings, on the mosaic of
 * squares of the brand.
 */
export const SettingsBanner: FC<SettingsBannerProps> = ({
  media,
  name,
  tag,
  description,
  aside,
  children,
}) => (
  <Container
    roundedSize="3xl"
    padding="none"
    border
    borderColor="neutral"
    className={cn(SETTINGS_WIDTH_CLASS_NAME, 'overflow-hidden')}
  >
    <div className={SETTINGS_BANNER_HEADER_CLASS_NAME}>
      <SquareBand />
      <div className="relative shrink-0">{media}</div>
      <div className="relative flex min-w-0 flex-1 basis-56 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-3xl leading-tight font-medium tracking-tight wrap-anywhere text-text">
            {name}
          </h2>
          {tag}
        </div>
        {description}
      </div>
      {aside && <div className="relative shrink-0 self-end">{aside}</div>}
    </div>
    {children && (
      <div className={SETTINGS_BANNER_FOOTER_CLASS_NAME}>{children}</div>
    )}
  </Container>
);
