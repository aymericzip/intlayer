import { PLAN_NAMES } from '@intlayer/backend-contract/plans';
import type {
  OfferPlan,
  PromoCodeAPI,
} from '@intlayer/backend-contract/stripe';
import {
  useDeletePromoCode,
  useGetPromoCodeById,
  useUpdatePromoCode,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { Trash2 } from '@intlayer/design-system/icons';
import {
  App_Admin_PromoCodes_Path,
  getAppAdminAffiliateRoute,
} from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { AdminDetailLayout } from '../AdminDetailLayout';
import { AdminDetailSkeleton } from '../AdminDetailSkeleton';
import { AdminField } from '../AdminField';
import { useFormatDiscount } from './useFormatDiscount';

const OFFER_PLAN_NAMES = {
  premium: PLAN_NAMES.PREMIUM,
  enterprise: PLAN_NAMES.ENTERPRISE,
  lifetime: PLAN_NAMES.LIFETIME,
} as const satisfies Record<OfferPlan, string>;

export const PromoCodeAdminDetailPage: FC<{ promoCodeId: string }> = ({
  promoCodeId,
}) => {
  const formatDate = useDate();
  const formatDiscount = useFormatDiscount();
  const content = useIntlayer('admin-promo-codes');
  const navigate = useLocalizedNavigate();
  const { data, isLoading } = useGetPromoCodeById(promoCodeId);
  const promoCode = (data?.data as PromoCodeAPI | undefined) ?? null;
  const { mutate: updatePromoCode, isPending: isUpdating } =
    useUpdatePromoCode();
  const { mutate: deletePromoCode, isPending: isDeleting } =
    useDeletePromoCode();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (isLoading) {
    return <AdminDetailSkeleton returnPath={App_Admin_PromoCodes_Path} />;
  }

  if (!promoCode) {
    return (
      <EmptyState
        glyph="ticket"
        title={content.promoCodeNotFound}
        className="flex-1"
      />
    );
  }

  const handleDelete = () =>
    deletePromoCode(
      { id: promoCodeId },
      {
        onSuccess: () => navigate({ to: App_Admin_PromoCodes_Path }),
        onSettled: () => setIsDeleteModalOpen(false),
      }
    );

  return (
    <AdminDetailLayout
      returnPath={App_Admin_PromoCodes_Path}
      title={<span className="font-mono">{promoCode.code}</span>}
      rightContent={
        <>
          <SwitchSelector
            color="text"
            size="sm"
            aria-label={content.statusCol.value}
            choices={[
              { content: content.inactiveStatus, value: false },
              { content: content.activeStatus, value: true },
            ]}
            value={promoCode.active}
            disabled={isUpdating}
            onChange={(active) => updatePromoCode({ id: promoCodeId, active })}
          />
          <Button
            label={content.deleteAction.value}
            color="error"
            variant="outline"
            size="icon-md"
            Icon={Trash2}
            onClick={() => setIsDeleteModalOpen(true)}
          />
          <ConfirmModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={handleDelete}
            title={content.deleteAction}
            description={content.deleteConfirm}
            confirmLabel={content.deleteAction.value}
            isDestructive
            isLoading={isDeleting}
          />
        </>
      }
    >
      <Container
        roundedSize="3xl"
        padding="xl"
        border
        borderColor="neutral"
        className="w-full"
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          <AdminField label={content.idCol.value}>
            <CopyToClipboard text={promoCode.id} size={10}>
              <span className="font-mono">...{promoCode.id.slice(-8)}</span>
            </CopyToClipboard>
          </AdminField>

          <AdminField label={content.codeCol.value}>
            <CopyToClipboard text={promoCode.code} size={10}>
              <span className="font-mono font-bold">{promoCode.code}</span>
            </CopyToClipboard>
          </AdminField>

          <AdminField label={content.discountCol.value}>
            <span className="font-semibold">{formatDiscount(promoCode)}</span>
          </AdminField>

          <AdminField label={content.discountTypeLabel.value}>
            <span>
              {promoCode.discountType === 'percentage'
                ? content.percentage
                : content.amount}
            </span>
          </AdminField>

          {promoCode.currency && (
            <AdminField label={content.currencyLabel.value}>
              <span className="uppercase">{promoCode.currency}</span>
            </AdminField>
          )}

          <AdminField label={content.timesRedeemedLabel.value}>
            <span>
              {promoCode.timesRedeemed}
              {promoCode.maxRedemptions != null
                ? ` / ${promoCode.maxRedemptions}`
                : ''}
            </span>
          </AdminField>

          <AdminField label={content.plansLabel.value}>
            {promoCode.plans?.length
              ? promoCode.plans.map((plan) => OFFER_PLAN_NAMES[plan]).join(', ')
              : content.everyPlan}
          </AdminField>

          <AdminField label={content.periodsLabel.value}>
            {promoCode.periods?.length
              ? promoCode.periods
                  .map((period) =>
                    period === 'lifetime'
                      ? PLAN_NAMES.LIFETIME
                      : content[period].value
                  )
                  .join(', ')
              : content.everyPeriod}
          </AdminField>

          <AdminField label={content.startsAtLabel.value}>
            {promoCode.startsAt ? formatDate(promoCode.startsAt) : '—'}
          </AdminField>

          <AdminField label={content.expiresAtLabel.value}>
            {promoCode.expiresAt ? formatDate(promoCode.expiresAt) : '—'}
          </AdminField>

          <AdminField label={content.createdCol.value}>
            {promoCode.createdAt ? formatDate(promoCode.createdAt) : '—'}
          </AdminField>

          <AdminField label={content.updatedLabel.value}>
            {promoCode.updatedAt ? formatDate(promoCode.updatedAt) : '—'}
          </AdminField>
        </div>
      </Container>

      <Container
        roundedSize="3xl"
        padding="xl"
        border
        borderColor="neutral"
        className="w-full"
      >
        <AdminField label={content.publicLabel.value}>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-neutral">
              {promoCode.expiresAt
                ? content.publicDescription
                : content.publicNeedsEndError}
            </span>
            <SwitchSelector
              color="text"
              size="sm"
              aria-label={content.publicLabel.value}
              value={Boolean(promoCode.isPublic)}
              disabled={isUpdating || !promoCode.expiresAt}
              onChange={(isPublic) =>
                updatePromoCode({ id: promoCodeId, isPublic })
              }
            />
          </div>
        </AdminField>
      </Container>

      {(promoCode.stripeCouponId || promoCode.stripePromotionCodeId) && (
        <Container
          roundedSize="3xl"
          padding="xl"
          border
          borderColor="neutral"
          className="w-full"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {promoCode.stripeCouponId && (
              <AdminField label={content.stripeCouponIdLabel.value}>
                <CopyToClipboard text={promoCode.stripeCouponId} size={10}>
                  <span className="font-mono text-xs">
                    {promoCode.stripeCouponId}
                  </span>
                </CopyToClipboard>
              </AdminField>
            )}
            {promoCode.stripePromotionCodeId && (
              <AdminField label={content.stripePromotionCodeIdLabel.value}>
                <CopyToClipboard
                  text={promoCode.stripePromotionCodeId}
                  size={10}
                >
                  <span className="font-mono text-xs">
                    {promoCode.stripePromotionCodeId}
                  </span>
                </CopyToClipboard>
              </AdminField>
            )}
          </div>
        </Container>
      )}

      {promoCode.affiliateId && (
        <Container
          roundedSize="3xl"
          padding="xl"
          border
          borderColor="neutral"
          className="w-full"
        >
          <AdminField label={content.linkedAffiliateLabel.value}>
            <Link
              to={getAppAdminAffiliateRoute(promoCode.affiliateId as string)}
              label={content.viewAffiliate.value}
              color="text"
              variant="hoverable"
            >
              <span className="font-mono">
                ...{(promoCode.affiliateId as string).slice(-8)}
              </span>
            </Link>
          </AdminField>
        </Container>
      )}
    </AdminDetailLayout>
  );
};
