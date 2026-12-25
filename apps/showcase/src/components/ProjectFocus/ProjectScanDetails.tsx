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
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h2 className="text-3xl leading-tight font-medium text-balance text-text md:text-4xl">
          {seoHeader}
        </h2>
        <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
          {seoDescription}
        </p>
      </header>
      <Container
        border
        borderColor="neutral"
        roundedSize="3xl"
        className="@container overflow-hidden bg-background"
      >
        <CheckGroups checks={checks} />
      </Container>
    </section>
  );
};
