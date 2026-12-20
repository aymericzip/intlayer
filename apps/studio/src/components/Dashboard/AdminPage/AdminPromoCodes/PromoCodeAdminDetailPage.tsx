import type { PromoCodeAPI } from '@intlayer/backend-contract/stripe';
import {
  useDeletePromoCode,
  useGetPromoCodeById,
  useUpdatePromoCode,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { Loader } from '@intlayer/design-system/loader';
import {
  App_Admin_PromoCodes_Path,
  getAppAdminAffiliateRoute,
} from '@intlayer/design-system/routes';
import { TicketPercent, Trash2 } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

const Field: FC<{ label: string; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs tracking-wide text-neutral/60 uppercase">
      {label}
    </span>
    <div className="text-sm font-medium">{children}</div>
  </div>
);

export const PromoCodeAdminDetailPage: FC<{ promoCodeId: string }> = ({
  promoCodeId,
}) => {
  const formatDate = useDate();
  const content = useIntlayer('admin-promo-codes');
  const navigate = useLocalizedNavigate();
  const { data, isLoading } = useGetPromoCodeById(promoCodeId);
  const promoCode = (data?.data as PromoCodeAPI | undefined) ?? null;
  const { mutateAsync: updatePromoCode } = useUpdatePromoCode();
  const { mutateAsync: deletePromoCode, isPending: isDeleting } =
    useDeletePromoCode();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!promoCode) {
    return (
      <EmptyState
        Icon={TicketPercent}
        title={content.promoCodeNotFound}
        className="flex-1"
      />
    );
  }

  const handleDelete = async () => {
    await deletePromoCode({ id: promoCodeId });
    navigate({ to: App_Admin_PromoCodes_Path });
  };

  return (
    <div className="m-auto flex w-full max-w-3xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="font-mono text-2xl font-semibold">{promoCode.code}</h1>
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            color={promoCode.active ? 'success' : 'neutral'}
            className="cursor-pointer capitalize"
            onClick={() =>
              updatePromoCode({ id: promoCodeId, active: !promoCode.active })
            }
          >
            {promoCode.active ? content.activeStatus : content.inactiveStatus}
          </Badge>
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
        </div>
      </div>

      <Container
        roundedSize="3xl"
        padding="xl"
        border
        borderColor="neutral"
        className="w-full"
      >
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          <Field label={content.idCol.value}>
            <CopyToClipboard text={promoCode.id} size={10}>
              <span className="font-mono">...{promoCode.id.slice(-8)}</span>
            </CopyToClipboard>
          </Field>

          <Field label={content.codeCol.value}>
            <CopyToClipboard text={promoCode.code} size={10}>
              <span className="font-mono font-bold">{promoCode.code}</span>
            </CopyToClipboard>
          </Field>

          <Field label={content.discountCol.value}>
            <span className="font-semibold">
              {promoCode.discountType === 'percentage'
                ? `${promoCode.discountValue}%`
                : `$${promoCode.discountValue.toFixed(2)}`}
            </span>
          </Field>

          <Field label={content.discountTypeLabel.value}>
            <span>
              {promoCode.discountType === 'percentage'
                ? content.percentage
                : content.amount}
            </span>
          </Field>

          {promoCode.currency && (
            <Field label={content.currencyLabel.value}>
              <span className="uppercase">{promoCode.currency}</span>
            </Field>
          )}

          <Field label={content.timesRedeemedLabel.value}>
            <span>
              {promoCode.timesRedeemed}
              {promoCode.maxRedemptions != null
                ? ` / ${promoCode.maxRedemptions}`
                : ''}
            </span>
          </Field>

          <Field label={content.expiresAtLabel.value}>
            {promoCode.expiresAt ? formatDate(promoCode.expiresAt) : '—'}
          </Field>

          <Field label={content.createdCol.value}>
            {promoCode.createdAt ? formatDate(promoCode.createdAt) : '—'}
          </Field>

          <Field label={content.updatedLabel.value}>
            {promoCode.updatedAt ? formatDate(promoCode.updatedAt) : '—'}
          </Field>
        </div>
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
              <Field label={content.stripeCouponIdLabel.value}>
                <CopyToClipboard text={promoCode.stripeCouponId} size={10}>
                  <span className="font-mono text-xs">
                    {promoCode.stripeCouponId}
                  </span>
                </CopyToClipboard>
              </Field>
            )}
            {promoCode.stripePromotionCodeId && (
              <Field label={content.stripePromotionCodeIdLabel.value}>
                <CopyToClipboard
                  text={promoCode.stripePromotionCodeId}
                  size={10}
                >
                  <span className="font-mono text-xs">
                    {promoCode.stripePromotionCodeId}
                  </span>
                </CopyToClipboard>
              </Field>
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
          <Field label={content.linkedAffiliateLabel.value}>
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
          </Field>
        </Container>
      )}
    </div>
  );
};
