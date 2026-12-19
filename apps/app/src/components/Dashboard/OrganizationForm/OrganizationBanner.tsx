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
  const {
    members,
    admins,
    projects,
    storage: storageTitle,
  } = useIntlayer('organization-banner');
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
      className="w-full gap-6"
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-xl font-semibold wrap-anywhere">
            {organization.name}
          </h2>
          {!IS_SELF_HOSTED && (
            <Tag color="text" size="xs" border="none">
              {organization.plan?.type ?? 'FREE'}
            </Tag>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <MemberAvatars membersIds={organization.membersIds} />
          <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {figures.map(({ key, label, count }) => (
              <div key={key} className="flex items-baseline gap-1.5">
                <dt className="text-neutral">{label}</dt>
                <dd className="font-medium text-text tabular-nums">
                  {count === undefined ? '–' : formatNumber(count)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {(hasCreditAllowance || storage) && (
        <div className="grid items-start gap-x-12 gap-y-6 border-t border-neutral/20 pt-6 md:grid-cols-2">
          {balance && hasCreditAllowance && (
            <AICreditGauge balance={balance} title={aiCreditsTitle} />
          )}
          {storage && (
            <StorageGauge
              storage={storage}
              title={storageTitle}
              isBreakdownVisible
            />
          )}
        </div>
      )}
    </Container>
  );
};
