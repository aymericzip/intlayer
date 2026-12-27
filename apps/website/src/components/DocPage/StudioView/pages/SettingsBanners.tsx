import { GitBranch } from '@intlayer/design-system/icons';
import {
  AvatarStack,
  EntityLogo,
  SettingsBanner,
  UsageMeter,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { TechLogo } from '@intlayer/design-system/tech-logo';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  ORGANIZATION_MEMBERS,
  PROJECT_MEMBERS,
  type SampleMember,
} from '../sampleMembers';
import {
  FREE_CREDITS,
  SAMPLE_APPLICATION_URL,
  SAMPLE_REPOSITORY,
  USED_CREDITS,
} from '../samplePages';
import type { RepositoryProvider } from './RepositoryPage';

const toStackMember = (member: SampleMember) => ({
  id: member.email,
  user: member,
});

type ProjectBannerProps = {
  name: string;
  repositoryProvider?: RepositoryProvider;
};

/** Identity of the sample project, above its settings. */
export const ProjectBanner: FC<ProjectBannerProps> = ({
  name,
  repositoryProvider,
}) => (
  <SettingsBanner
    name={name}
    media={<EntityLogo name={name} size="xl" />}
    description={
      <bdi dir="ltr" className="self-start text-sm text-neutral">
        {new URL(SAMPLE_APPLICATION_URL).host}
      </bdi>
    }
    aside={<AvatarStack members={PROJECT_MEMBERS.map(toStackMember)} />}
  >
    {repositoryProvider && (
      <div
        dir="ltr"
        className="flex flex-wrap items-center gap-x-6 gap-y-2 text-neutral"
      >
        <span className="flex items-center gap-2 font-medium text-text">
          <TechLogo name={repositoryProvider} className="size-4 shrink-0" />
          {SAMPLE_REPOSITORY}
        </span>
        <span className="flex items-center gap-2">
          <GitBranch aria-hidden className="size-4 shrink-0" />
          main
        </span>
      </div>
    )}
  </SettingsBanner>
);

/** Figures of the sample organization, above its settings. */
export const OrganizationBanner: FC<{ name: string }> = ({ name }) => {
  const { organization: labels, sections } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const numberFormat = new Intl.NumberFormat(locale);
  const figures = [
    {
      key: 'members',
      label: sections.members,
      count: ORGANIZATION_MEMBERS.length,
    },
    {
      key: 'admins',
      label: labels.admins,
      count: ORGANIZATION_MEMBERS.filter(({ role }) => role === 'admin').length,
    },
    { key: 'projects', label: labels.projects, count: 1 },
  ];

  return (
    <SettingsBanner
      name={name}
      media={<EntityLogo name={name} size="xl" />}
      tag={
        <Tag color="text" size="xs" border="none">
          FREE
        </Tag>
      }
      description={
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {figures.map(({ key, label, count }) => (
            <div key={key} className="flex items-baseline gap-1.5">
              <dt className="text-neutral">{label}</dt>
              <dd className="font-medium text-text tabular-nums">
                {numberFormat.format(count)}
              </dd>
            </div>
          ))}
        </dl>
      }
      aside={<AvatarStack members={ORGANIZATION_MEMBERS.map(toStackMember)} />}
    >
      <UsageMeter
        label={labels.credits}
        accessibleLabel={labels.credits.value}
        value={
          <bdi dir="ltr">
            {numberFormat.format(USED_CREDITS)} /{' '}
            {numberFormat.format(FREE_CREDITS)}
          </bdi>
        }
        ratio={USED_CREDITS / FREE_CREDITS}
      />
    </SettingsBanner>
  );
};
