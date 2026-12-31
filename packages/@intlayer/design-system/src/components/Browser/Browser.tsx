'use client';

import { Container } from '@components/Container';
import { ArrowLeft, ArrowRight, RotateCw, ScanSearch } from '@components/Icons';
import { cn } from '@utils/cn';
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  type SubmitEvent,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { ClickOutsideDiv } from '../ClickOutsideDiv';
import { DropDown } from '../DropDown';
import { getFormWebMCPAttributes } from '../Form/FormBase';
import { Input, inputVariants } from '../Input';

export type BrowserProps = {
  initialUrl?: string;
  path?: string;
  /**
   * Path the application inside the frame last reported. When `path` equals it,
   * the frame is already there: only the address bar and the history follow.
   * Needed for cross-origin frames, whose location cannot be read.
   */
  framePath?: string;
  className?: string;
  style?: CSSProperties;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  'aria-label'?: string;
  /**
   * Value of the iframe `sandbox` attribute. Pass `null` to omit the attribute
   * entirely — required for same-origin embeds, where `allow-scripts` plus
   * `allow-same-origin` sandboxes nothing (the frame can reach its parent and
   * strip the attribute) and browsers warn about the combination.
   */
  sandbox?: string | null;
  ref?: RefObject<HTMLIFrameElement | null>;
  domainRestriction?: string;
  /** Extra controls rendered in the top bar, next to the sitemap explorer. */
  toolbarActions?: ReactNode;
} & HTMLAttributes<HTMLIFrameElement>;

const UrlPath = ({ url }: { url: string }) => {
  const parts = getUrlPath(url).split('/').filter(Boolean);

  if (parts.length === 0) return <span>/</span>;

  return parts.flatMap((part, index, array) => [
    <span key={`part-${index}`}>{part}</span>,
    index < array.length - 1 && (
      <span key={`sep-${index}`} className="mx-2 text-neutral">
        /
      </span>
    ),
  ]);
};

const getUrlPath = (url: string) => {
  try {
    const { pathname, search, hash } = new URL(url);

    return `${pathname}${search}${hash}` || '/';
  } catch {
    return url;
  }
};

/** Normalizes a URL the way the `src` property of an iframe does. */
const toAbsoluteUrl = (url: string): string => {
  try {
    const base =
      typeof window === 'undefined' ? undefined : window.location.href;

    return new URL(url, base).href;
  } catch {
    return url;
  }
};

/** URL of a path within the browsed origin, or null when it is invalid. */
const getPathUrl = (
  path: string | undefined,
  baseUrl: string
): string | null => {
  if (!path) return null;

  try {
    return `${new URL(baseUrl).origin}${path}`;
  } catch {
    return null;
  }
};

export const Browser = ({
  initialUrl = 'https://example.com',
  path,
  framePath,
  className,
  style,
  size = 'md',
  'aria-label': ariaLabel,
  sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads',
  ref,
  domainRestriction,
  toolbarActions,
  ...props
}: BrowserProps) => {
  // --- State -----------------------------------------------------------------
  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState(initialUrl);

  // History Management
  const [history, setHistory] = useState<string[]>([initialUrl]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const internalIframeRef = useRef<HTMLIFrameElement>(null);
  /** URL the frame displays, as far as known: requested here or reported by it. */
  const frameUrlRef = useRef(initialUrl);

  // Sitemap explorer state
  const [sitemapOpen, setSitemapOpen] = useState(false);
  const [sitemapUrls, setSitemapUrls] = useState<string[]>([]);
  const [sitemapSearch, setSitemapSearch] = useState('');
  const [sitemapLoading, setSitemapLoading] = useState(false);
  const isSitemapRequestedRef = useRef(false);
  const [sitemapError, setSitemapError] = useState(false);
  const sitemapInputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => internalIframeRef.current!, []);
  const content = useIntlayer('browser');

  /**
   * Loads a URL in the frame. The `src` property is set directly: the frame may
   * have left the last requested URL on its own, which the state ignores.
   */
  const loadFrame = (url: string) => {
    frameUrlRef.current = url;

    if (internalIframeRef.current) internalIframeRef.current.src = url;
  };

  const navigateFrame = (url: string) => {
    loadFrame(url);
    setCurrentUrl(url);
  };

  // --- Synchronization with the props ----------------------------------------

  const requestedUrl = getPathUrl(path, domainRestriction ?? initialUrl);
  const [syncedInitialUrl, setSyncedInitialUrl] = useState(initialUrl);
  const [syncedRequestedUrl, setSyncedRequestedUrl] = useState<string | null>(
    null
  );
  const hasInitialUrlChanged = syncedInitialUrl !== initialUrl;

  // Reset everything if initialUrl changes completely
  if (hasInitialUrlChanged) {
    setSyncedInitialUrl(initialUrl);
    setInputUrl(initialUrl);
    setCurrentUrl(initialUrl);
    setHistory([initialUrl]);
    setCurrentIndex(0);
    setError(null);
    setSubmitted(false);
    setSitemapOpen(false);
    setSitemapUrls([]);
    setSitemapSearch('');
    setSitemapError(false);
  }

  // The address bar and the history follow the path, wherever the frame is
  if (hasInitialUrlChanged || syncedRequestedUrl !== requestedUrl) {
    setSyncedRequestedUrl(requestedUrl);

    if (requestedUrl) {
      const pastUrls = hasInitialUrlChanged
        ? [initialUrl]
        : history.slice(0, currentIndex + 1);

      setInputUrl(requestedUrl);
      setCurrentUrl(requestedUrl);
      setError(null);

      if (toAbsoluteUrl(pastUrls.at(-1) ?? '') !== requestedUrl) {
        setHistory([...pastUrls, requestedUrl]);
        setCurrentIndex(pastUrls.length);
      }
    }
  }

  useEffect(() => {
    frameUrlRef.current = initialUrl;
    isSitemapRequestedRef.current = false;
  }, [initialUrl]);

  // Load the requested path, unless the frame is already there
  useEffect(() => {
    if (!requestedUrl) return;

    if (path === framePath) {
      frameUrlRef.current = requestedUrl;
    } else {
      try {
        const frameHref =
          internalIframeRef.current?.contentWindow?.location.href;
        if (frameHref) frameUrlRef.current = frameHref;
      } catch {
        // Cross-origin access ignored
      }
    }

    if (toAbsoluteUrl(frameUrlRef.current) !== toAbsoluteUrl(requestedUrl)) {
      loadFrame(requestedUrl);
    }
  }, [requestedUrl, initialUrl]);

  // --- Navigation Logic ------------------------------------------------------

  const handleNavigateTo = (url: string) => {
    try {
      const validated = normalizeUrl(url);

      // If we are navigating to the exact same URL, just reload
      if (validated === toAbsoluteUrl(frameUrlRef.current)) {
        handleReload();
        return;
      }

      navigateFrame(validated);
      setInputUrl(validated);
      setError(null);

      // Update History: Slice future if we went back, then push new
      const newHistory = history.slice(0, currentIndex + 1);
      newHistory.push(validated);
      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);
    } catch (e) {
      if (
        e instanceof Error &&
        e.message === 'URL does not match allowed domain' &&
        domainRestriction
      ) {
        setError(
          content.domainRestrictionError?.value ??
            `Only URLs from ${domainRestriction} are allowed.`
        );
      } else {
        setError(content.errorMessage.value);
      }
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      const prevUrl = history[newIndex] ?? '';
      setCurrentIndex(newIndex);
      navigateFrame(prevUrl);
      setInputUrl(prevUrl);
      setError(null);
    }
  };

  const handleForward = () => {
    if (currentIndex < history.length - 1) {
      const newIndex = currentIndex + 1;
      const nextUrl = history[newIndex] ?? '';
      setCurrentIndex(newIndex);
      navigateFrame(nextUrl);
      setInputUrl(nextUrl);
      setError(null);
    }
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    handleNavigateTo(inputUrl);
  };

  const handleReload = () => {
    const iframe = internalIframeRef.current;
    if (!iframe) return;
    const src = toAbsoluteUrl(frameUrlRef.current);
    iframe.src = '';
    setTimeout(() => {
      if (internalIframeRef.current) internalIframeRef.current.src = src;
    }, 50);
  };

  // --- Validation Helpers ----------------------------------------------------
  const isValidHostname = (host: string) => {
    if (host === 'localhost') return true;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) return true;
    if (/^[a-f0-9:]+$/i.test(host)) return true;
    if (!/^[a-z0-9.-]+$/i.test(host)) return false;
    if (/^[-.]/.test(host) || /[-.]$/.test(host)) return false;
    if (host.includes('..')) return false;
    if (!host.includes('.')) return false;
    return true;
  };

  const getRestrictionOrigin = (): URL | null => {
    if (!domainRestriction) return null;
    try {
      return new URL(domainRestriction);
    } catch {
      return null;
    }
  };

  const normalizeUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || /\s/.test(trimmed)) throw new Error('Invalid');

    const restrictionOrigin = getRestrictionOrigin();
    const isRelativePath = trimmed.startsWith('/') && !trimmed.startsWith('//');

    if (isRelativePath) {
      if (restrictionOrigin) {
        return new URL(`${restrictionOrigin.origin}${trimmed}`).toString();
      }
      return new URL(`${new URL(currentUrl).origin}${trimmed}`).toString();
    }

    const hasProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
    const candidate = hasProtocol ? trimmed : `https://${trimmed}`;
    const url = new URL(candidate);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Only http(s) is allowed');
    }

    if (!isValidHostname(url.hostname)) throw new Error('Invalid host');

    if (restrictionOrigin) {
      const urlMatches =
        url.hostname === restrictionOrigin.hostname &&
        url.protocol === restrictionOrigin.protocol &&
        (restrictionOrigin.port === '' ||
          url.port === restrictionOrigin.port ||
          url.host === restrictionOrigin.host);

      if (!urlMatches) throw new Error('URL does not match allowed domain');
    }

    return url.toString();
  };

  /** Fetches the sitemap URLs once per `initialUrl` (on hover, focus or click). */
  const loadSitemapUrls = async () => {
    if (isSitemapRequestedRef.current) return;
    isSitemapRequestedRef.current = true;

    setSitemapLoading(true);
    setSitemapError(false);
    try {
      const { extractUrlFromSitemap } = await import('./extractUrlFromSitemap');
      setSitemapUrls(await extractUrlFromSitemap(currentUrl));
    } catch {
      setSitemapError(true);
    } finally {
      setSitemapLoading(false);
    }
  };

  const handleSitemapToggle = () => {
    const nextOpen = !sitemapOpen;
    setSitemapOpen(nextOpen);

    if (!nextOpen) return;

    void loadSitemapUrls();
    setTimeout(() => sitemapInputRef.current?.focus(), 50);
  };

  const filteredSitemapUrls = useMemo(() => {
    const query = sitemapSearch.trim().toLowerCase();
    if (!query) return sitemapUrls;
    return sitemapUrls.filter((url) => url.toLowerCase().includes(query));
  }, [sitemapUrls, sitemapSearch]);

  const showError = submitted && !!error;
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex < history.length - 1;

  return (
    <section
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-2xl bg-background shadow-[0_4px_12px_rgba(0,0,0,0.4),0_0_1px_rgba(0,0,0,0.2)] [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl',
        className
      )}
      style={style}
      aria-label={ariaLabel ?? content.ariaLabel.value}
    >
      {/* Top bar */}
      <div className="relative z-10 flex shrink-0 items-center gap-3 border-b bg-card px-4 py-2">
        {/* Navigation Controls */}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            onClick={handleBack}
            disabled={!canGoBack}
            variant="hoverable"
            size="icon-md"
            label={content.backButtonLabel.value}
            Icon={ArrowLeft}
          />
          <Button
            type="button"
            onClick={handleForward}
            disabled={!canGoForward}
            variant="hoverable"
            size="icon-md"
            label={content.forwardButtonLabel.value}
            Icon={ArrowRight}
          />
        </div>

        {/* URL Bar */}
        <form
          onSubmit={handleSubmit}
          noValidate
          {...getFormWebMCPAttributes({
            toolName: 'updatePreviewUrl',
            toolDescription:
              'Fill the address bar of the embedded website preview. The user submits it to load the page.',
          })}
          className={cn(
            inputVariants(),
            'flex w-full gap-2 rounded-xl p-0.5! supports-[corner-shape:squircle]:rounded-2xl',
            'bg-background text-foreground/50 placeholder:text-neutral/80'
          )}
        >
          <label htmlFor="browser-url" className="sr-only">
            {content.urlLabel}
          </label>
          <Input
            id="browser-url"
            name="url"
            type="text"
            inputMode="url"
            dir="ltr"
            spellCheck={false}
            autoCapitalize="off"
            variant="invisible"
            className="mx-3 p-0!"
            size="sm"
            autoCorrect="off"
            value={inputUrl}
            onChange={(e) => {
              setInputUrl(e.target.value);
              if (showError) setError(null);
            }}
            placeholder={content.urlPlaceholder.value}
            aria-label={content.urlLabel.value}
            aria-invalid={showError}
            aria-describedby={showError ? 'browser-url-error' : undefined}
          />

          <Button
            type="button"
            onClick={handleReload}
            variant="hoverable"
            size="icon-md"
            className="p-1!"
            label={content.reloadButtonLabel.value}
            Icon={RotateCw}
          />
        </form>

        {toolbarActions}

        {/* Sitemap Explorer */}
        <ClickOutsideDiv
          onClickOutSide={() => setSitemapOpen(false)}
          disabled={!sitemapOpen}
          role="none"
        >
          <DropDown
            identifier="sitemap-explorer"
            onMouseEnter={loadSitemapUrls}
            onFocus={loadSitemapUrls}
          >
            <DropDown.Trigger
              identifier="sitemap-explorer-trigger"
              type="button"
              color="text"
              onClick={handleSitemapToggle}
              variant="hoverable"
              size="icon-md"
              label={content.sitemapButtonLabel.value}
              Icon={ScanSearch}
            />

            <DropDown.Panel
              identifier="sitemap-explorer"
              isHidden={!sitemapOpen}
              align="end"
              isFocusable
              isOverable
            >
              <Container
                className="w-80 max-w-[calc(100cqw-2rem)]"
                roundedSize="2xl"
                border
                borderColor="neutral"
                isScrollable
                scrollClassName="max-h-64"
                header={
                  <div className="p-2">
                    <Input
                      type="search"
                      ref={sitemapInputRef}
                      aria-label={content.sitemapSearchAriaLabel.value}
                      placeholder={content.sitemapSearchPlaceholder.value}
                      onChange={(e) => setSitemapSearch(e.target.value)}
                      value={sitemapSearch}
                      size="sm"
                    />
                  </div>
                }
              >
                <ul
                  className="divide-y divide-dotted divide-neutral/30 p-2 text-center"
                  aria-label={content.sitemapButtonLabel.value}
                >
                  {sitemapLoading ? (
                    <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                      {content.sitemapLoading}
                    </li>
                  ) : sitemapError ||
                    (!sitemapLoading && filteredSitemapUrls.length === 0) ? (
                    <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                      {sitemapError
                        ? content.sitemapError
                        : content.sitemapEmpty}
                    </li>
                  ) : (
                    filteredSitemapUrls.map((url) => (
                      <li key={url} className="py-0.5">
                        <Button
                          variant="hoverable"
                          color="text"
                          size="sm"
                          textAlign="left"
                          className="w-full"
                          label={url}
                          onClick={() => {
                            handleNavigateTo(url);
                            setSitemapOpen(false);
                          }}
                        >
                          <span className="block truncate text-start text-base">
                            <UrlPath url={url} />
                          </span>
                        </Button>
                      </li>
                    ))
                  )}
                </ul>
              </Container>
            </DropDown.Panel>
          </DropDown>
        </ClickOutsideDiv>

        {/* Error Message Tooltip */}
        {showError && (
          <div className="absolute inset-s-4 top-full z-20 mt-1">
            <p
              id="browser-url-error"
              role="alert"
              aria-live="assertive"
              className="rounded-md bg-red-900/90 px-3 py-1.5 text-xs text-red-100 shadow-md backdrop-blur-sm"
            >
              {error}
            </p>
          </div>
        )}
      </div>

      {/* Iframe */}
      <div className="relative z-0 flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-background">
        <iframe
          ref={internalIframeRef}
          // Later URLs are loaded by `navigateFrame`
          src={initialUrl}
          title={content.iframeTitle.value}
          className="size-full flex-1"
          sandbox={sandbox ?? undefined}
          loading="lazy"
          aria-live="polite"
          {...props}
        />
      </div>
    </section>
  );
};
