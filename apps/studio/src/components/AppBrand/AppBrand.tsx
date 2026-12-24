import { Logo } from '@intlayer/design-system/logo';
import type { FC, ReactNode } from 'react';

type AppBrandProps = {
  /** App name displayed next to the logo. Omit it to only show the logo. */
  name?: ReactNode;
};

/**
 * Logo followed by the app name.
 * Matches the proportions of `LogoWithText` at 24px high, as on the website.
 */
export const AppBrand: FC<AppBrandProps> = ({ name }) => (
  <span className="flex items-center gap-4">
    <Logo className="size-5.5 shrink-0" />
    {name && (
      <span className="truncate text-2xl font-semibold text-text">{name}</span>
    )}
  </span>
);
