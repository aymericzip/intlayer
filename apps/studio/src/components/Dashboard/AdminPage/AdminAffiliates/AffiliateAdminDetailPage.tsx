import type {
  AffiliateAPI,
  PromoCodeAPI,
} from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliateById,
  useGetPromoCodes,
  useGetUserById,
  useUpdateAffiliateStatus,
  useUpdatePromoCode,
} from '@intlayer/design-system/api';
import { Badge, type BadgeColor } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { HandCoins, Info, Ticket, Unlink } from '@intlayer/design-system/icons';
import {
  App_Admin_Affiliate_Path,
  getAppAdminUserRoute,
} from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import { EmptyState } from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { AdminDetailLayout } from '../AdminDetailLayout';
import { AdminDetailSkeleton } from '../AdminDetailSkeleton';
import { AdminField } from '../AdminField';
import { useFormatDiscount } from '../AdminPromoCodes/useFormatDiscount';
import { AffiliatePayoutList } from './AffiliatePayoutList';

const STATUS_COLOR: Record<AffiliateAPI['status'], BadgeColor> = {
  pending: 'neutral',
  onboarding: 'text',
  active: 'success',
  suspended: 'error',
};

type AffiliateTab = 'details' | 'promoCodes' | 'commissions';

const UserField: FC<{ userId: string }> = ({ userId }) => {
  const { data } = useGetUserById(userId);
  const { user: userLabel } = useIntlayer('affiliate-admin-detail-page');
  const user = data?.data;
  if (!user) return null;
  return (
    <AdminField label={userLabel.value}>
      <Link
        to={getAppAdminUserRoute(userId)}
        label={user.name ?? user.email}
        color="text"
        variant="hoverable"
      >
        {user.name ?? user.email}
      </Link>
    </AdminField>
  );
};

export const AffiliateAdminDetailPage: FC<{ affiliateId: string }> = ({
  affiliateId,
}) => {
  const formatDate = useDate();
  const formatDiscount = useFormatDiscount();
  const { statuses, commissionTypes, expires } = useIntlayer('affiliate-terms');
  const { data, isLoading } = useGetAffiliateById(affiliateId);
  const affiliate = (data?.data as AffiliateAPI | undefined) ?? null;
  const { mutate: updateStatus, isPending: isUpdatingStatus } =
    useUpdateAffiliateStatus();
  const { data: attachedCodesData } = useGetPromoCodes({ affiliateId });
  const attachedCodes = (attachedCodesData?.data ?? []) as PromoCodeAPI[];
  const { data: allCodesData } = useGetPromoCodes({});
  const allCodes = (allCodesData?.data ?? []) as PromoCodeAPI[];
  const unattachedCodes = allCodes.filter((c) => c.active && !c.affiliateId);
  const { mutate: updatePromoCode, isPending: isAttaching } =
    useUpdatePromoCode();
  const { details } = useIntlayer('admin-entity-page');
  const { title: commissions } = useIntlayer('affiliate-payout-list');
  const [tab, setTab] = usePersistedStore<AffiliateTab>(
    'intlayer:admin-affiliate:tab',
    'details'
  );
  const [selectKey, setSelectKey] = useState(0);

  const {
    affiliateDetailTitle,
    affiliateNotFound,
    id,
    referralCode,
    status,
    commissionRate,
    commissionType,
    stripeAccount,
    created,
    updated,
    promoCodes: promoCodesLabel,
    addPromoCode,
    noPromoCodesYet,
    detachPromoCode,
    enable,
    suspend,
  } = useIntlayer('affiliate-admin-detail-page');

  if (isLoading) {
    return <AdminDetailSkeleton returnPath={App_Admin_Affiliate_Path} />;
  }

  if (!affiliate) {
    return (
      <EmptyState glyph="link" title={affiliateNotFound} className="flex-1" />
    );
  }

  const canToggleStatus =
    affiliate.status === 'active' ||
    affiliate.status === 'onboarding' ||
    affiliate.status === 'suspended';

  return (
    <AdminDetailLayout
      returnPath={App_Admin_Affiliate_Path}
      title={affiliateDetailTitle}
      tabs={[
        { key: 'details', label: details, Icon: Info },
        { key: 'promoCodes', label: promoCodesLabel, Icon: Ticket },
        { key: 'commissions', label: commissions, Icon: HandCoins },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      rightContent={
        canToggleStatus &&
        (affiliate.status === 'suspended' ? (
          <Button
            label={enable.value}
            color="text"
            isLoading={isUpdatingStatus}
            onClick={() => updateStatus({ id: affiliateId, status: 'active' })}
          >
            {enable}
          </Button>
        ) : (
          <Button
            label={suspend.value}
            color="text"
            variant="outline"
            isLoading={isUpdatingStatus}
            onClick={() =>
              updateStatus({ id: affiliateId, status: 'suspended' })
            }
          >
            {suspend}
          </Button>
        ))
      }
    >
      {tab === 'details' && (
        <Container
          roundedSize="3xl"
          padding="xl"
          border
          borderColor="neutral"
          className="w-full"
        >
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            <AdminField label={id.value}>
              <CopyToClipboard text={affiliate.id} size={10}>
                <span className="font-mono">...{affiliate.id.slice(-8)}</span>
              </CopyToClipboard>
            </AdminField>

            {affiliate.userId && (
              <UserField userId={affiliate.userId as string} />
            )}

            <AdminField label={referralCode.value}>
              <CopyToClipboard text={affiliate.referralCode} size={10}>
                <span className="font-mono">{affiliate.referralCode}</span>
              </CopyToClipboard>
            </AdminField>

            <AdminField label={status.value}>
              <Badge variant="outline" color={STATUS_COLOR[affiliate.status]}>
                {statuses[affiliate.status]}
              </Badge>
            </AdminField>

            <AdminField label={commissionRate.value}>
              {affiliate.commissionRate}%
            </AdminField>

            <AdminField label={commissionType.value}>
              {commissionTypes[affiliate.commissionType]}
            </AdminField>

            {affiliate.stripeAccountId && (
              <AdminField label={stripeAccount.value}>
                <CopyToClipboard text={affiliate.stripeAccountId} size={10}>
                  <span className="font-mono text-xs">
                    {affiliate.stripeAccountId}
                  </span>
                </CopyToClipboard>
              </AdminField>
            )}

            <AdminField label={created.value}>
              {affiliate.createdAt ? formatDate(affiliate.createdAt) : '—'}
            </AdminField>

            <AdminField label={updated.value}>
              {affiliate.updatedAt ? formatDate(affiliate.updatedAt) : '—'}
            </AdminField>
          </div>
        </Container>
      )}
      {tab === 'promoCodes' && (
        <Container
          roundedSize="3xl"
          padding="xl"
          border
          borderColor="neutral"
          className="w-full"
        >
          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">{promoCodesLabel}</h2>

            <Select
              key={selectKey}
              disabled={isAttaching}
              onValueChange={(promoId) =>
                updatePromoCode(
                  { id: promoId, affiliateId },
                  { onSettled: () => setSelectKey((key) => key + 1) }
                )
              }
            >
              <Select.Trigger>
                <Select.Value placeholder={addPromoCode.value} />
              </Select.Trigger>
              <Select.Content>
                {unattachedCodes.length === 0 ? (
                  <Select.Item value="_none" disabled>
                    {noPromoCodesYet}
                  </Select.Item>
                ) : (
                  unattachedCodes.map((promo) => (
                    <Select.Item key={promo.id} value={promo.id}>
                      <span className="font-mono font-medium">
                        {promo.code}
                      </span>
                      <span className="ms-2 text-xs text-neutral">
                        {formatDiscount(promo)}
                        {promo.expiresAt &&
                          ` · ${expires({ date: formatDate(promo.expiresAt) }).value}`}
                      </span>
                    </Select.Item>
                  ))
                )}
              </Select.Content>
            </Select>

            {attachedCodes.length === 0 ? (
              <p className="text-sm text-neutral">{noPromoCodesYet}</p>
            ) : (
              <div className="flex flex-col gap-2">
                {attachedCodes.map((promo) => (
                  <div
                    key={promo.id}
                    className="flex items-center justify-between rounded-2xl border border-neutral/20 px-4 py-3 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl"
                  >
                    <div className="flex items-center gap-3">
                      <CopyToClipboard text={promo.code} size={10}>
                        <span className="font-mono text-sm font-medium">
                          {promo.code}
                        </span>
                      </CopyToClipboard>
                      <Badge
                        variant="outline"
                        color={promo.active ? 'success' : 'neutral'}
                        className="text-xs"
                      >
                        {formatDiscount(promo)}
                      </Badge>
                      {promo.expiresAt && (
                        <span className="text-xs text-neutral">
                          {expires({ date: formatDate(promo.expiresAt) })}
                        </span>
                      )}
                    </div>
                    <Button
                      label={detachPromoCode.value}
                      color="text"
                      variant="outline"
                      size="icon-md"
                      Icon={Unlink}
                      onClick={() =>
                        updatePromoCode({ id: promo.id, affiliateId: null })
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Container>
      )}
      {tab === 'commissions' && (
        <AffiliatePayoutList
          affiliateId={affiliateId}
          canPay={affiliate.status === 'active'}
        />
      )}
    </AdminDetailLayout>
  );
};
