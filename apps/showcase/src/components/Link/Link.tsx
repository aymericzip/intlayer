import { useTrackedClick } from '@intlayer/design-system/hooks';
import {
  ExternalLink,
  ArrowRight as MoveRight,
} from '@intlayer/design-system/icons';
import {
  checkIsExternalLink,
  isTextChildren,
  type LinkProps as LinkUIProps,
  linkVariants,
} from '@intlayer/design-system/link';
import { cn } from '@intlayer/design-system/utils';
import {
  Link as TanStackLink,
  type LinkProps as TansStackLinkProps,
} from '@tanstack/react-router';
import type { StripRoutePrefix } from 'intlayer';
import type { FC } from 'react';
import { localize } from 'react-intlayer/navigation';
import { SITE_URL } from '#/lib/site';

export const LOCALE_ROUTE = '{-$locale}' as const;

/** TanStack Router's `Link` for the current locale, routes with or without `/{-$locale}`. */
const LocalizedTanStackLink = localize(TanStackLink, { prefix: LOCALE_ROUTE });

export type LinkProps = Omit<LinkUIProps, 'href'> &
  Omit<TansStackLinkProps, 'to'> & {
    locale?: string;
    to:
      | StripRoutePrefix<TansStackLinkProps['to'], typeof LOCALE_ROUTE>
      | (string & {});
    /** Goal tracked on click. */
    signal?: string;
  };

export const Link: FC<LinkProps> = ({
  variant = 'default',
  to,
  color,
  children,
  label,
  className,
  isActive,
  underlined,
  locale,
  isExternalLink: isExternalLinkProp,
  isPageSection: isPageSectionProp,
  roundedSize,
  size,
  rel: relProp,
  target: targetProp,
  signal,
  onClick,
  ...otherProps
}) => {
  const handleClick = useTrackedClick(signal, onClick);
  // Normalize internal links: convert https://intlayer.org/xxx to /xxx
  let normalizedHref = to;
  if (typeof to === 'string' && SITE_URL && to.startsWith(SITE_URL)) {
    normalizedHref = to.replace(SITE_URL, '') || '/';
  }

  // Check if external link using normalized href
  const isExternalLink =
    isExternalLinkProp ??
    checkIsExternalLink(
      { href: to, isExternalLink: isExternalLinkProp },
      SITE_URL
    );

  const isPageSection =
    isPageSectionProp ?? normalizedHref?.startsWith('#') ?? false;

  const isChildrenString = isTextChildren(children);
  const isButton = variant === 'button' || variant === 'button-outlined';

  const href = normalizedHref === '' ? undefined : normalizedHref;

  /**
   * External links always carry the full safety/SEO `rel`, so a caller cannot
   * accidentally strip `nofollow`. Internal links keep whatever the caller asked for.
   */
  const rel = isExternalLink ? 'noopener noreferrer nofollow' : relProp;

  const target = isExternalLink ? '_blank' : (targetProp ?? '_self');

  if (isExternalLink || isPageSection) {
    return (
      <a
        {...otherProps}
        onClick={handleClick}
        href={href}
        aria-label={label}
        rel={rel}
        target={target}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          linkVariants({
            variant,
            color,
            underlined,
            roundedSize,
            size,
            className,
          })
        )}
      >
        {isButton && isChildrenString ? <span>{children}</span> : children}
        {isExternalLink && isChildrenString && (
          <ExternalLink className="ms-2 inline-block size-4" />
        )}
        {isPageSection && <MoveRight className="ms-2 inline-block size-4" />}
      </a>
    );
  }

  return (
    <LocalizedTanStackLink
      to={href}
      locale={locale}
      aria-label={label}
      rel={rel}
      target={target}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        linkVariants({
          variant,
          color,
          underlined,
          roundedSize,
          size,
          className,
        })
      )}
      {...otherProps}
      onClick={handleClick}
    >
      {isButton && isChildrenString ? <span>{children}</span> : children}
    </LocalizedTanStackLink>
  );
};
