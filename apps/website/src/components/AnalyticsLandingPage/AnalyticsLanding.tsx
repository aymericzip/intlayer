import {
  App_Dashboard_Analytics,
  Website_Doc_Analytics_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageFrame } from '~/components/ProductLanding/PageFrame';
import { ProductAction } from '~/components/ProductLanding/ProductAction';
import { ProductFinalCTA } from '~/components/ProductLanding/ProductFinalCTA';
import { ProductStrip } from '~/components/ProductLanding/ProductStrip';
import { AnalyticsComparison } from './AnalyticsComparison';
import { AnalyticsHero } from './AnalyticsHero';
import { AnalyticsQuestions } from './AnalyticsQuestions';
import { AudienceBoard } from './AudienceBoard';
import { ContentChapter } from './chapters/ContentChapter';
import { FlowChapter } from './chapters/FlowChapter';
import { GoalsChapter } from './chapters/GoalsChapter';
import { LanguageChapter } from './chapters/LanguageChapter';
import { PrivacyChapter } from './chapters/PrivacyChapter';
import { TrackerSection } from './TrackerSection';

/** Analytics page: one chart, one board, then one question per screen. */
export const AnalyticsLanding: FC = () => {
  const { openAnalytics, documentation } = useIntlayer('analytics-landing');
  const { closingTitle, closingDescription } = useIntlayer('analytics-tracker');

  const actions = (
    <>
      <ProductAction
        to={Website_Doc_Analytics_Path}
        signal="documentation_click"
        label={documentation.value}
      >
        {documentation}
      </ProductAction>
      <ProductAction
        isPrimary
        to={App_Dashboard_Analytics}
        signal="studio_open_click"
        label={openAnalytics.value}
      >
        {openAnalytics}
      </ProductAction>
    </>
  );

  return (
    <div className="flex w-full flex-col">
      <AnalyticsHero actions={actions} />
      <PageFrame>
        <ProductStrip />
        <AudienceBoard />
        <LanguageChapter />
        <FlowChapter />
        <ContentChapter />
        <GoalsChapter />
        <TrackerSection />
        <PrivacyChapter />
      </PageFrame>
      <div className="border-t border-neutral">
        <AnalyticsComparison />
        <AnalyticsQuestions />
        <ProductFinalCTA
          title={closingTitle}
          description={closingDescription}
          actions={actions}
        />
      </div>
    </div>
  );
};
