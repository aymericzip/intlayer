import type { ProjectAPI } from '@intlayer/backend-contract/project';
import type { ComponentProps, FC } from 'react';
import { EntityLogo } from '#components/EntityLogo/EntityLogo';
import { getFrameworkDisplay } from './projectFrameworks';

type ProjectLogoProps = Pick<
  ComponentProps<typeof EntityLogo>,
  'size' | 'isColored' | 'className'
> & {
  project: Pick<ProjectAPI, 'name' | 'framework'>;
};

/** Framework logo of a project, or its first letter when none was detected. */
export const ProjectLogo: FC<ProjectLogoProps> = ({ project, ...props }) => {
  const framework = getFrameworkDisplay(project.framework);

  return (
    <EntityLogo
      name={project.name}
      logo={framework?.logo}
      title={framework?.name}
      {...props}
    />
  );
};
