import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { TrafficChart } from './TrafficChart';

type AnalyticsHeroProps = { actions: ReactNode };

/** Opening screen: a short headline, then the traffic across the page. */
export const AnalyticsHero: FC<AnalyticsHeroProps> = ({ actions }) => {
  const { title, description } = useIntlayer('analytics-hero');

  return (
    <section className="relative isolate flex flex-col items-center overflow-x-clip pt-16 md:pt-24">
      <BackgroundLayout />
      <h1 className="max-w-4xl px-4 text-center text-5xl leading-[1.02] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
        {title}
      </h1>
      <p className="mt-6 max-w-2xl px-4 text-center text-lg leading-relaxed text-balance text-muted-foreground md:text-xl">
        {description}
      </p>
      <div className="mt-8 flex flex-col gap-3 px-4 max-sm:w-full sm:flex-row">
        {actions}
      </div>
      <div className="mt-14 w-full">
        <TrafficChart />
      </div>
    </section>
  );
};
