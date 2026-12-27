import { useTrackedClick } from '@intlayer/design-system/hooks';
import { ExternalLink } from '@intlayer/design-system/icons';
import {
  checkIsExternalLink,
  checkIsRelativeLink,
  isTextChildren,
  type LinkProps as LinkUIProps,
  linkVariants,
} from '@intlayer/design-system/link';
import { cn } from '@intlayer/design-system/utils';
import {
  Link as TanStackLink,
  type LinkProps as TanStackLinkProps,
} from '@tanstack/react-router';
import type { FC } from 'react';
import { localize } from 'react-intlayer/navigation';

export const LOCALE_ROUTE = '{-$locale}' as const;

/**
 * TanStack Router's `Link` for the current locale. No route `prefix`: paths go
 * through `getLocalizedUrl`, which applies the `routing.rewrite` slugs.
 */
const LocalizedTanStackLink = localize(TanStackLink);

export type LinkProps = Omit<TanStackLinkProps, 'to'> &
  Omit<LinkUIProps, 'href'> & {
    to: TanStackLinkProps['to'] | (string & {});
    /** Goal tracked on click. */
    signal?: string;
  };

const URL = import.meta.env.VITE_WEBSITE_URL;

interface LinkInfo {
  isExternalLink: boolean;
  isAsset: boolean;
  /** Same-page target (`#hash`, `?query`): rendered as a plain anchor */
  isSamePage: boolean;
  href: string;
}

const getLinkInfo = (
  toProp: string | { pathname?: string; search?: string } | undefined,
  isExternalLinkProp: boolean | undefined
): LinkInfo => {
  let normalizedHref:
    | string
    | { pathname?: string; search?: string }
    | undefined = toProp;

  if (typeof toProp === 'string' && URL && toProp.startsWith(URL)) {
    normalizedHref = toProp.replace(URL, '') || '/';
  } else if (
    typeof toProp === 'object' &&
    toProp !== null &&
    typeof toProp.pathname === 'string' &&
    URL &&
    toProp.pathname.startsWith(URL)
  ) {
    normalizedHref = {
      ...toProp,
      pathname: toProp.pathname.replace(URL, '') || '/',
    };
  }

  const pathnameString =
    typeof normalizedHref === 'string'
      ? normalizedHref
      : typeof normalizedHref === 'object' && normalizedHref !== null
        ? normalizedHref.pathname
        : undefined;

  const isExternalLink =
    isExternalLinkProp ??
    (typeof pathnameString === 'string'
      ? checkIsExternalLink(
          {
            href: pathnameString,
            isExternalLink: isExternalLinkProp,
          },
          URL
        )
      : false);

  const isAsset =
    typeof pathnameString === 'string' &&
    /\.(png|jpe?g|gif|svg|mp4|webm|pdf|zip|mp3|wav|ogg|vtt|webp)$/i.test(
      pathnameString
    );

  // Same-page targets (`#commands`, `?tab=x`) stay plain anchors
  const isSamePage =
    checkIsRelativeLink(pathnameString) &&
    /^[?#]/.test(pathnameString as string);

  const href =
    pathnameString ??
    (typeof normalizedHref === 'string' ? normalizedHref : '/');

  return { isExternalLink, isAsset, isSamePage, href };
};

export const Link: FC<LinkProps> = (props) => {
  const {
    variant = 'default',
    color = 'custom',
    children,
    label,
    className,
    isActive,
    underlined,
    locale,
    isExternalLink: isExternalLinkProp,
    to: toProp,
    roundedSize,
    size,
    rel: relProp,
    target: targetProp,
    'aria-current': ariaCurrentProp,
    signal,
    onClick,
    ...otherProps
  } = props;

  const handleClick = useTrackedClick(signal, onClick);

  const { isExternalLink, isAsset, isSamePage, href } = getLinkInfo(
    toProp,
    isExternalLinkProp
  );

  const hashFragment =
    typeof toProp === 'object' && toProp !== null
      ? (toProp as TanStackLinkProps).hash
      : undefined;

  const isChildrenString = isTextChildren(children);
  const isButton = variant === 'button' || variant === 'button-outlined';

  /**
   * External links always carry the full safety/SEO `rel`, so a caller cannot
   * accidentally strip `nofollow`. Internal links keep whatever the caller asked for.
   */
  const rel = isExternalLink ? 'noopener noreferrer nofollow' : relProp;
  const target = isExternalLink ? '_blank' : (targetProp ?? '_self');

  /**
   * A caller-supplied `aria-current` wins over the `isActive` shorthand: an
   * in-page navigation marks its own sections with `aria-current="location"`,
   * which the `isActive` fallback would otherwise overwrite with `undefined`.
   */
  const ariaCurrent = ariaCurrentProp ?? (isActive ? 'page' : undefined);

  // External links (and malformed absolute URLs, e.g. a bare URL autolinked
  // from doc markdown) must never reach `<TanStackLink>`: the router resolves
  // `to` through `new URL(to, origin)`, which throws and aborts SSR when the
  // value is not a valid URL. A plain anchor also avoids pointless router work.
  if (isAsset || isExternalLink || isSamePage) {
    return (
      <a
        {...(otherProps as any)}
        onClick={handleClick}
        href={href}
        aria-label={label}
        rel={rel}
        target={target}
        aria-current={ariaCurrent}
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
      </a>
    );
  }

  return (
    <LocalizedTanStackLink
      {...(otherProps as any)}
      onClick={handleClick}
      locale={locale}
      aria-label={label}
      rel={rel}
      target={target}
      aria-current={ariaCurrent}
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
      to={href}
      hash={hashFragment}
      activeOptions={
        hashFragment ? { exact: true, includeHash: true } : undefined
      }
    >
      {isButton && isChildrenString ? <span>{children}</span> : children}
      {isExternalLink && isChildrenString && (
        <ExternalLink className="ms-2 inline-block size-4" />
      )}
    </LocalizedTanStackLink>
  );
};
