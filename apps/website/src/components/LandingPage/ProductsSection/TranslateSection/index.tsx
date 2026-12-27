import { Sparkles } from '@intlayer/design-system/icons';
import { Website_Translate_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { TerminalVisual } from './TerminalVisual';

export const TranslateSection: FC = () => {
  const { heroTag, heroTitle, heroDescription, primaryCta } =
    useIntlayer('translate-section');

  return (
    <ProductSectionLayout
      Icon={Sparkles}
      name={heroTag}
      title={heroTitle}
      description={<InlineCommands>{heroDescription}</InlineCommands>}
      cta={{
        href: Website_Translate_Path,
        text: primaryCta,
        label: primaryCta.value,
      }}
      visual={<TerminalVisual />}
    />
  );
};
