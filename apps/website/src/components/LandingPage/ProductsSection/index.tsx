import { Carousel } from '@intlayer/design-system/carousel';
import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { AIABTestingSection } from './AIABTestingSection';
import { AnalyticsSection } from './AnalyticsSection';
import { CMSSection } from './CMSSection';
import { DatabaseSection } from './DatabaseSection';
import { FeatureFlagsSection } from './FeatureFlagsSection';
import { I18nCodebaseSection } from './I18nCodebaseSection';
import { MarkdownSection } from './MarkdownSection';
import { StudioSection } from './StudioSection';
import { TMSSection } from './TMSSection';
import { TranslateSection } from './TranslateSection';

const PRODUCTS = [
  { Component: I18nCodebaseSection, key: 'i18n' },
  { Component: TranslateSection, key: 'translate' },
  { Component: TMSSection, key: 'tms' },
  { Component: CMSSection, key: 'cms' },
  { Component: StudioSection, key: 'studio' },
  { Component: FeatureFlagsSection, key: 'feature-flags' },
  { Component: AIABTestingSection, key: 'ab-testing' },
  { Component: AnalyticsSection, key: 'analytics' },
  { Component: DatabaseSection, key: 'database' },
  { Component: MarkdownSection, key: 'markdown' },
];

export const ProductsSection: FC = () => {
  const [isActionEnabled, setIsActionEnabled] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsActionEnabled(entry.isIntersecting);
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0.6,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={sectionRef}
      className="flex min-h-[75vh] w-full items-center justify-center overflow-hidden border-b border-neutral py-12"
    >
      <Carousel initialIndex={1} isFaded={false} className="overflow-visible">
        {PRODUCTS.map(({ Component, key }) => (
          <Carousel.Item key={key}>
            <Component />
          </Carousel.Item>
        ))}

        <Carousel.Indicators
          className="-bottom-6"
          disableKeyboardShortcuts={!isActionEnabled}
        />
      </Carousel>
    </div>
  );
};
