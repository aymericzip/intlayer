import { Website_Translate_Path } from '@intlayer/design-system/routes';
import { Sparkles } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { ProductSectionLayout } from '../ProductSectionLayout';

export const TranslateSection: FC = () => {
  const { heroTag, heroTitle, heroSubtitle, heroDescription, primaryCta } =
    useIntlayer('translate-section');

  return (
    <ProductSectionLayout
      tag={
        <span className="flex items-center gap-2">
          <Sparkles className="size-3" />
          {heroTag}
        </span>
      }
      title={heroTitle}
      description={
        <div className="space-y-4">
          <p className="text-center font-medium text-foreground">
            {heroSubtitle}
          </p>
          <p>
            <InlineCommands>{heroDescription}</InlineCommands>
          </p>
        </div>
      }
      cta={{
        href: Website_Translate_Path,
        text: primaryCta,
        label: primaryCta.value,
      }}
    />
  );
};
