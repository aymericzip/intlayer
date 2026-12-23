import { Container } from '@intlayer/design-system/container';
import { H2 } from '@intlayer/design-system/headers';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ShowcaseProject } from '#/utils/projectActions/types';
import { AnalyzerPageResults } from '../Scanner/Analyzer/Results/AnalyzerPageResults';
import { RobotsSection } from '../Scanner/Analyzer/Results/RobotsSection';
import { SitemapSection } from '../Scanner/Analyzer/Results/SitemapSection';

interface ProjectScanDetailsProps {
  project: ShowcaseProject;
}

export const ProjectScanDetails: FC<ProjectScanDetailsProps> = ({
  project,
}) => {
  const content = useIntlayer('project-scan-details');
  const url = project.websiteUrl;
  const mergedData = project.scanDetails?.results ?? {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <H2 className="text-xl font-bold text-text">{content.seoHeader}</H2>
        <p className="text-xs text-neutral">{content.seoDescription}</p>
      </div>
      <Container
        border
        borderColor="neutral"
        roundedSize="3xl"
        padding="lg"
        transparency="lg"
      >
        <AnalyzerPageResults data={mergedData} url={url} />

        <div className="mt-8 grid grid-cols-1 gap-8 border-t border-dotted border-neutral/20 pt-8 md:grid-cols-2">
          <div>
            <RobotsSection data={mergedData} />
          </div>
          <div>
            <SitemapSection data={mergedData} />
          </div>
        </div>
      </Container>
    </div>
  );
};
