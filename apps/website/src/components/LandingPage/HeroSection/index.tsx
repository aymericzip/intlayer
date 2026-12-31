import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { useCopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
} from '@intlayer/design-system/icons';
import {
  External_Github,
  Website_Doc_Path,
  Website_ReleasesV10_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { type IntlayerNode, useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { Link } from '~/components/Link/Link';
import { MagneticLink } from '~/components/Link/MagneticLink';
import { highlightCommand } from '~/components/ProductLanding/highlight/highlightCommand';
import { HighlightedTokens } from '~/components/ProductLanding/highlight/HighlightedCode';
import { useRevalidatedValue } from '~/hooks/useRevalidatedValue';
import { revalidateLatestVersion } from '~/serverFunctions/latestVersion';
import packageJSON from '../../../../package_mock.json' with { type: 'json' };
import { LandingList } from './LandingList';
import { TechLogos } from './TechLogos';
import { TypewriterTitle } from './TypewriterTitle';

const SHOW_WHATS_NEW = true;

const INIT_COMMAND = 'npx intlayer init';

export const HeroSection: FC = () => {
  const {
    newVersion,
    title,
    titleWords,
    subheading,
    description,
    supportButton,
    getStartedButton,
    availableFor,
    copyButton,
  } = useIntlayer('hero-section');

  const { track } = useTracker();
  const { isCopied, copy } = useCopyToClipboard(INIT_COMMAND);
  // Bundled version renders first; refreshed from GitHub once the page is idle
  const latestVersion = useRevalidatedValue(
    packageJSON.version,
    revalidateLatestVersion
  );

  const copyCommand = () => {
    track('init_command_copied');
    copy();
  };

  return (
    <section className="relative flex min-h-[calc(100dvh-60px)] flex-col">
      <section className="relative flex w-full flex-1 flex-col px-4 sm:px-6 md:px-8 lg:px-12">
        <BackgroundLayout />
        <div className="flex flex-1 flex-col items-center justify-evenly gap-4 py-8 sm:gap-3 sm:py-3">
          {SHOW_WHATS_NEW && (
            <div className="hero-enter flex items-center justify-center gap-2">
              <Link
                to={Website_ReleasesV10_Path}
                signal="release_notes_click"
                label={`${newVersion.value} v${latestVersion}`}
                variant="button-outlined"
                color="text"
                size="sm"
                roundedSize="full"
                className="group gap-3 border-text/25! bg-transparent px-4 py-1.5 whitespace-nowrap hover:border-text! sm:text-sm"
              >
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rounded-full bg-green-500"
                />
                <span>{newVersion}</span>
                <span aria-hidden className="h-3.5 w-px bg-text/20" />
                <bdi className="tabular-nums opacity-60">v{latestVersion}</bdi>
                <ArrowRight className="size-3.5 shrink-0 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
          )}

          {/* Title and subtitle stay grouped so the spare height goes around them */}
          <div className="flex flex-col items-center">
            <TypewriterTitle
              // Remount on locale change to restart from the first word
              key={title.value}
              title={title.value}
              words={(titleWords as IntlayerNode<string>[]).map(
                (word) => word.value
              )}
              className="mb-3 px-2 text-center text-3xl leading-tight font-bold min-[390px]:text-[2.125rem] sm:text-4xl md:text-5xl lg:text-6xl"
            />
            {/* Subtitle */}
            <h2 className="px-2 text-center text-lg leading-snug font-semibold sm:text-2xl md:text-3xl lg:text-4xl">
              {subheading}
            </h2>
          </div>
          {/* Description */}

          {/* Copyable code block */}
          <Container
            onClick={copyCommand}
            roundedSize="xl"
            // Shell prompt + command read left-to-right in every locale
            dir="ltr"
            className="hero-enter-lift flex w-full max-w-xl cursor-pointer flex-row items-center justify-between gap-1 overflow-hidden border bg-card p-1 py-2 ps-3 pe-2 sm:ps-4"
            style={{ animationDelay: '0.7s' }}
          >
            <ChevronRight className="size-6 shrink-0 text-neutral" />
            <code className="shiki min-w-0 flex-1 scrollbar-none overflow-x-auto ps-6 text-sm whitespace-nowrap sm:text-base">
              <HighlightedTokens tokens={highlightCommand(INIT_COMMAND)} />
            </code>
            <Button
              variant="hoverable"
              color="neutral"
              size="icon-lg"
              roundedSize="sm"
              Icon={isCopied ? Check : Copy}
              label={copyButton.value}
              className="shrink-0"
            />
          </Container>
          {/* Largest element on mobile: rises without fading (see globals.css) */}
          <p
            className="hero-enter-rise mx-auto max-w-xl px-2 text-center text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={{ animationDelay: '0.6s' }}
          >
            {description}
          </p>

          {/* Action Buttons */}
          <div
            className="hero-enter flex w-full flex-row flex-wrap justify-center gap-3 sm:gap-4"
            style={{ animationDelay: '0.8s' }}
          >
            <Link
              to={External_Github}
              signal="github_click"
              variant="button-outlined"
              color="text"
              label={supportButton.value}
              isExternalLink={false}
              size="lg"
              roundedSize="full"
              // The menu of the phones already links to GitHub
              className="w-full max-sm:hidden sm:w-auto"
            >
              <span className="block text-sm sm:text-lg">{supportButton}</span>
            </Link>

            <MagneticLink
              to={Website_Doc_Path}
              signal="get_started_click"
              variant="button"
              color="text"
              label={getStartedButton.value}
              size="xl"
              roundedSize="full"
              className="flex w-full flex-row items-center justify-center gap-2 sm:w-auto"
            >
              <span className="block text-base sm:text-lg">
                {getStartedButton}
              </span>

              <ArrowRight width={20} height={20} />
            </MagneticLink>
          </div>
        </div>
      </section>

      {/* One moving strip is enough on a phone: the products have their section */}
      <section className="relative w-full overflow-x-auto border-t border-neutral max-sm:hidden">
        <LandingList />
      </section>
      <div className="flex items-center justify-between gap-4 border-y border-neutral px-4 py-2 sm:py-3">
        <p className="truncate font-mono text-xs tracking-wider text-foreground uppercase sm:text-sm md:text-base rtl:font-sans rtl:tracking-normal">
          {availableFor}
        </p>
      </div>

      <section
        className="hero-enter relative w-full overflow-x-auto border-b border-neutral"
        style={{ animationDelay: '1s' }}
      >
        <TechLogos />
      </section>
    </section>
  );
};
