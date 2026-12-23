import { Container } from '@intlayer/design-system/container';
import { CheckGroups, toScanChecks } from '@intlayer/design-system/scan-report';
import { type FC, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ShowcaseProject } from '#/utils/projectActions/types';

type ProjectScanDetailsProps = {
  project: ShowcaseProject;
};

/** Checks of the i18n scanner on the website of a project. */
export const ProjectScanDetails: FC<ProjectScanDetailsProps> = ({
  project: { scanDetails },
}) => {
  const { seoHeader, seoDescription } = useIntlayer('project-scan-details');
  const checks = useMemo(
    () => toScanChecks(scanDetails?.results ?? {}),
    [scanDetails]
  );

  if (Object.keys(checks).length === 0) return null;

  return (
    <Container
      border
      borderColor="neutral"
      roundedSize="3xl"
      className="@container overflow-hidden"
    >
      <div className="bg-background">
        <header className="flex flex-col gap-1 p-6 @3xl:px-10 @3xl:py-8">
          <h2 className="text-xl font-medium text-text">{seoHeader}</h2>
          <p className="text-sm text-muted-foreground">{seoDescription}</p>
        </header>
        <CheckGroups checks={checks} />
      </div>
    </Container>
  );
};
