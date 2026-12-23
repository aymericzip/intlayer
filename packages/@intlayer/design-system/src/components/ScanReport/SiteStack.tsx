import type { DetectedTechnology } from '@intlayer/backend-contract/scan';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Logo } from '../Logo';
import { TechLogo } from '../TechLogo';
import { getTechnologyLogo } from './technologyLogos';
import type { ScanResult } from './types';

const LOADING_TILE_COUNT = 3;

const TechnologyMark: FC<Pick<DetectedTechnology, 'id' | 'name'>> = ({
  id,
  name,
}) => {
  const logo = getTechnologyLogo(id);

  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-text/10 bg-text/4 text-lg font-medium text-text [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl"
    >
      {id.startsWith('intlayer') ? (
        <Logo className="size-5" />
      ) : logo ? (
        <TechLogo
          name={logo}
          className="size-6"
          fallback={<span className="size-6" />}
        />
      ) : (
        name.replace(/^@/, '').charAt(0).toUpperCase()
      )}
    </span>
  );
};

type SiteStackProps = {
  site: ScanResult['site'];
  isScanning: boolean;
};

/** Frameworks and i18n tools detected on the page, and its URL structure. */
export const SiteStack: FC<SiteStackProps> = ({ site, isScanning }) => {
  const {
    routingTitle,
    stackTitle,
    noTechnology,
    defaultLocale,
    strategies,
    categories,
  } = useIntlayer('site-stack-section');
  const { routing, technologies } = site ?? {};

  if (!routing && !technologies && !isScanning) return null;

  return (
    <div className="grid border-t border-text/10 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <section className="flex flex-col gap-5 p-6 @3xl:px-10 @3xl:py-8">
        <h3 className="text-base font-medium text-text">{stackTitle}</h3>
        {technologies?.length === 0 && (
          <p className="text-sm text-muted-foreground">{noTechnology}</p>
        )}
        <ul className="grid gap-x-6 gap-y-5 @md:grid-cols-2">
          {technologies?.map(({ id, name, version, category, evidence }) => (
            <li
              key={id}
              title={evidence}
              className="flex min-w-0 items-center gap-3"
            >
              <TechnologyMark id={id} name={name} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium text-text">{name}</span>
                <span className="truncate text-sm text-muted-foreground">
                  {categories[category]}
                  {version && (
                    <bdi dir="ltr" className="ms-2 font-mono text-xs">
                      {version}
                    </bdi>
                  )}
                </span>
              </span>
            </li>
          ))}
          {!technologies &&
            Array.from({ length: LOADING_TILE_COUNT }, (_, index) => (
              <li
                key={index}
                aria-hidden
                className="flex animate-pulse items-center gap-3 motion-reduce:animate-none"
              >
                <span className="size-11 rounded-xl bg-text/8" />
                <span className="h-4 w-28 rounded-md bg-text/8" />
              </li>
            ))}
        </ul>
      </section>

      <section className="max-@3xl:border-t flex flex-col gap-3 border-text/10 p-6 @3xl:border-s @3xl:px-10 @3xl:py-8">
        <h3 className="text-base font-medium text-text">{routingTitle}</h3>
        {routing ? (
          <>
            <p
              title={routing.evidence}
              className="text-sm leading-relaxed text-muted-foreground"
            >
              {strategies[routing.strategy]}
            </p>
            {routing.defaultLocale && (
              <p className="text-sm text-muted-foreground">
                {defaultLocale}{' '}
                <code className="ms-1 rounded-md bg-text/6 px-1.5 py-0.5 font-mono text-text">
                  {routing.defaultLocale}
                </code>
              </p>
            )}
          </>
        ) : (
          <span
            aria-hidden
            className="h-4 w-3/4 animate-pulse rounded-md bg-text/8 motion-reduce:animate-none"
          />
        )}
      </section>
    </div>
  );
};
