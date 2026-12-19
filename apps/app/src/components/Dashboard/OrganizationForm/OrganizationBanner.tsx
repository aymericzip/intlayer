import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import {
  useGetAICredits,
  useGetOrganizationStorage,
  useGetProjects,
} from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { AICreditGauge } from '#components/AICredits/AICreditGauge';
import { StorageGauge } from '#components/Database/TableList/StorageGauge';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { MemberAvatars } from '../Members/MemberAvatars';

type OrganizationBannerProps = { organization: OrganizationAPI };

/**
 * Key figures of the organization above its settings: members, admins,
 * projects, and the usage of the plan (AI credits, storage).
 */
export const OrganizationBanner: FC<OrganizationBannerProps> = ({
  organization,
}) => {
  const { members, admins, projects } = useIntlayer('organization-banner');
  const { title: aiCreditsTitle } = useIntlayer('organization-ai-credits');
  const formatNumber = useNumber();
  const { data: projectsResponse } = useGetProjects();
  const { data: aiCreditsResponse } = useGetAICredits();
  const { data: storageResponse } = useGetOrganizationStorage({
    enabled: !IS_SELF_HOSTED,
  });

  const balance = aiCreditsResponse?.data;
  const storage = IS_SELF_HOSTED ? undefined : storageResponse?.data;
  const hasCreditAllowance = Boolean(balance?.hasCreditAllowance);

  const figures = [
    { key: 'members', label: members, count: organization.membersIds.length },
    { key: 'admins', label: admins, count: organization.adminsIds.length },
    {
      key: 'projects',
      label: projects,
      count: projectsResponse?.total_items ?? undefined,
    },
  ];

  return (
    <Container
      roundedSize="3xl"
      padding="lg"
      border
      borderColor="neutral"
      className="w-full gap-8"
    >
      <div className="flex w-full flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold wrap-anywhere">
              {organization.name}
            </h2>
            {!IS_SELF_HOSTED && (
              <Tag color="text" size="xs" border="none">
                {organization.plan?.type ?? 'FREE'}
              </Tag>
            )}
          </div>
          <MemberAvatars membersIds={organization.membersIds} />
        </div>

        <dl className="flex shrink-0 flex-wrap gap-x-10 gap-y-4">
          {figures.map(({ key, label, count }) => (
            <div key={key} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-neutral">{label}</dt>
              <dd className="text-2xl leading-none font-medium text-text tabular-nums">
                {count === undefined ? '–' : formatNumber(count)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {(hasCreditAllowance || storage) && (
        <div className="grid items-start gap-x-12 gap-y-6 border-t border-neutral/20 pt-6 md:grid-cols-2">
          {balance && hasCreditAllowance && (
            <section className="flex flex-col gap-2">
              <h3 className="text-sm text-text/70">{aiCreditsTitle}</h3>
              <AICreditGauge balance={balance} />
            </section>
          )}
          {storage && <StorageGauge storage={storage} />}
        </div>
      )}
    </Container>
  );
};
