import { defaultLocale, type LocalesValues } from 'intlayer';
import { type FC, type ReactNode, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DocBreadCrumb } from './DocBreadCrumb';
import { DocNavList } from './DocNavList';
import { DocPageLayoutShell } from './DocPageLayoutShell';
import { getSpriteLogos } from './FrameworkFilter';
import { SpriteLogosProvider } from './FrameworkFilter/SpriteLogosContext';
import type { NavSection } from './types';

type DocPageLayoutProps = {
  children?: ReactNode;
  docData: NavSection;
  activeSlugs?: string[];
  locale?: LocalesValues;
  displayAsideNavigation?: boolean;
  displayBreadCrumb?: boolean;
};

export const DocPageLayout: FC<DocPageLayoutProps> = ({
  children,
  docData,
  locale = defaultLocale,
  activeSlugs = ['get-started'],
  displayAsideNavigation = true,
  displayBreadCrumb = true,
}) => {
  const content = useIntlayer('doc-page-layout', locale);

  const spriteLogos = useMemo(() => getSpriteLogos(docData), [docData]);

  return (
    <SpriteLogosProvider value={spriteLogos}>
      <DocPageLayoutShell
        nav={
          <DocNavList docData={docData} activeSlugs={['doc', ...activeSlugs]} />
        }
        navAriaLabel={content.documentationNavigation.value}
        breadcrumb={
          displayBreadCrumb ? (
            <DocBreadCrumb
              activeSections={activeSlugs}
              docData={docData}
              locale={locale}
            />
          ) : null
        }
        contentAriaLabel={content.documentationContent.value}
        asideAriaLabel={content.onThisPage.value}
        displayAsideNavigation={displayAsideNavigation}
      >
        {children}
      </DocPageLayoutShell>
    </SpriteLogosProvider>
  );
};
