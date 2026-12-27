import {
  LocaleNavigationSwitcher,
  type LocaleNavigationSwitcherProps,
} from '@intlayer/design-system/locale-navigation-switcher';
import { useLocation } from '@tanstack/react-router';
import type { FC } from 'react';
import { Link, type LinkProps } from '#components/Link/Link';

export type LocaleSwitcherProps = Omit<
  LocaleNavigationSwitcherProps,
  'Link' | 'pathname'
>;

/**
 * Same page in another locale. The router drops the search params of a link
 * without `search`, and pages such as the CLI login need theirs.
 */
const SamePageLink: FC<LinkProps> = (props) => (
  <Link {...props} search={true} hash={true} />
);

export const LocaleSwitcher: FC<LocaleSwitcherProps> = (props) => {
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    <LocaleNavigationSwitcher
      {...props}
      Link={SamePageLink}
      pathname={pathname}
    />
  );
};
