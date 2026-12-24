import type { AffiliatePayout } from '@intlayer/backend-contract/stripe';
import {
  useGetAffiliatePayouts,
  useRetryAffiliatePayouts,
} from '@intlayer/design-system/api';
import { Badge, type BadgeColor } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { getAppAdminOrganizationRoute } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCurrency, useDate } from 'react-intlayer/format';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { SkeletonRows } from '#components/Skeleton';

const PAYOUT_STATUS_COLOR: Record<AffiliatePayout['payoutStatus'], BadgeColor> =
  {
    pending: 'neutral',
    paid: 'success',
    failed: 'error',
    canceled: 'neutral',
    reversal_failed: 'error',
  };

type AffiliatePayoutListProps = {
  affiliateId: string;
  /** Whether the affiliate can receive transfers. */
  canPay: boolean;
};

/** Commissions of an affiliate, with the retry of the unpaid ones. */
export const AffiliatePayoutList: FC<AffiliatePayoutListProps> = ({
  affiliateId,
  canPay,
}) => {
  const {
    title,
    noCommissionYet,
    processOutstanding,
    viewOrganization,
    statuses,
  } = useIntlayer('affiliate-payout-list');
  const formatDate = useDate();
  const formatCurrency = useCurrency();
  const { data, isPending, isError, refetch } =
    useGetAffiliatePayouts(affiliateId);
  const { mutate: retryPayouts, isPending: isRetrying } =
    useRetryAffiliatePayouts();

  const payouts: AffiliatePayout[] = data?.data ?? [];
  const canRetry = payouts.some(
    ({ payoutStatus }) =>
      payoutStatus === 'reversal_failed' ||
      (canPay && (payoutStatus === 'pending' || payoutStatus === 'failed'))
  );

  return (
    <Container
      roundedSize="3xl"
      padding="xl"
      border
      borderColor="neutral"
      className="w-full gap-4"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {canRetry && (
          <Button
            label={processOutstanding.value}
            color="text"
            variant="outline"
            size="sm"
            isLoading={isRetrying}
            onClick={() => retryPayouts({ id: affiliateId })}
          >
            {processOutstanding}
          </Button>
        )}
      </div>

      {isError ? (
        <PageError size="sm" onRetry={() => refetch()} />
      ) : isPending ? (
        <SkeletonRows rowCount={3} />
      ) : payouts.length === 0 ? (
        <p className="text-sm text-neutral">{noCommissionYet}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-neutral/15">
          {payouts.map((payout) => (
            <li key={payout.paymentId} className="flex flex-col gap-1 py-3">
              <div className="flex items-center gap-3 text-sm">
                <span className="font-medium tabular-nums">
                  {formatCurrency(payout.commissionAmount / 100, {
                    currency: payout.currency.toUpperCase(),
                  })}
                </span>
                <span className="text-neutral">
                  {formatDate(payout.createdAt)}
                </span>
                <Link
                  to={getAppAdminOrganizationRoute(payout.organizationId)}
                  label={viewOrganization.value}
                  color="text"
                  variant="hoverable"
                >
                  {viewOrganization}
                </Link>
                <Badge
                  variant="outline"
                  color={PAYOUT_STATUS_COLOR[payout.payoutStatus]}
                  className="ms-auto"
                >
                  {statuses[payout.payoutStatus]}
                </Badge>
              </div>
              {payout.failureReason && (
                <p dir="ltr" className="text-xs text-error">
                  {payout.failureReason}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
};
