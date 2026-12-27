import { Code as Code2Icon } from '@intlayer/design-system/icons';
import { Website_Doc_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductSectionLayout } from '../ProductSectionLayout';
import { ContentFileVisual } from './ContentFileVisual';

export const I18nCodebaseSection: FC = () => {
  const { tag, title, description, ctaButton } = useIntlayer(
    'i18n-codebase-section'
  );

  return (
    <ProductSectionLayout
      Icon={Code2Icon}
      name={tag}
      title={title}
      description={description}
      cta={{
        href: Website_Doc_Path,
        text: ctaButton.text,
        label: ctaButton.label.value,
      }}
      visual={<ContentFileVisual />}
    />
  );
};
