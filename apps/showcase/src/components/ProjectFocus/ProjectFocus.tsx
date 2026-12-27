import { Container } from '@intlayer/design-system/container';
import { ArrowLeft } from '@intlayer/design-system/icons';
import { NotFound } from '@intlayer/design-system/not-found';
import { Showcase_Root_Path } from '@intlayer/design-system/routes';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import type { ShowcaseProject } from '#/utils/projectActions/types';
import { Link } from '#components/Link/Link';
import { MoreProjects } from './MoreProjects';
import { ProjectReadme } from './ProjectReadme';
import { ProjectScanDetails } from './ProjectScanDetails';
import { ProjectSidebar } from './ProjectSidebar';

interface ProjectFocusProps {
  project: ShowcaseProject | null;
}

export const ProjectFocus = ({ project }: ProjectFocusProps) => {
  const content = useIntlayer('project-focus');
  const formatUserDate = useDate();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return content.na.value;
    try {
      return formatUserDate(dateStr, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch (_e) {
      return content.na.value;
    }
  };

  if (!project) {
    return (
      <NotFound
        title={content.projectNotFound.title}
        description={content.projectNotFound.description}
      >
        <Link
          to={Showcase_Root_Path}
          color="text"
          variant="button"
          roundedSize="full"
          label={content.projectNotFound.backToGallery.value}
        >
          {content.projectNotFound.backToGallery}
        </Link>
      </NotFound>
    );
  }

  return (
    <div className="flex flex-col gap-16 pt-10 pb-20 md:gap-24">
      <div className="flex flex-col gap-10">
        <Link
          to={Showcase_Root_Path}
          color="text"
          label={content.backToShowcase.value}
          className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground transition-colors hover:text-text"
        >
          <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
          {content.backToShowcase}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Container
              className="aspect-video sticky top-24 overflow-hidden"
              roundedSize="3xl"
              border
              borderColor="neutral"
            >
              <img
                src={project.imageUrl}
                alt=""
                width={1280}
                height={720}
                className="size-full object-cover"
              />
            </Container>
          </div>
          <div className="lg:col-span-5">
            <ProjectSidebar project={project} formatDate={formatDate} />
          </div>
        </div>
      </div>

      <ProjectScanDetails project={project} />
      {project.githubUrl && <ProjectReadme githubUrl={project.githubUrl} />}
      <MoreProjects excludeId={project.id} />
    </div>
  );
};
