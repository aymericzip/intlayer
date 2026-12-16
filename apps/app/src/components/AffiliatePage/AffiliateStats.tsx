import type { AffiliateStats } from '@intlayer/backend-contract/stripe';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCurrency } from 'react-intlayer/format';

type AffiliateStatsProps = {
  stats: AffiliateStats;
};

export const AffiliateStatsPanel: FC<AffiliateStatsProps> = ({ stats }) => {
  const { totalReferrals, converted, pending, commissionEarned } =
    useIntlayer('affiliate-stats');
  const formatCurrency = useCurrency();

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <StatCard label={totalReferrals.value} value={stats.totalReferrals} />
      <StatCard label={converted.value} value={stats.convertedReferrals} />
      <StatCard label={pending.value} value={stats.pendingReferrals} />
      <StatCard
        label={commissionEarned.value}
        value={formatCurrency(stats.totalCommissionEarned / 100, {
          currency: 'EUR',
        })}
      />
    </div>
  );
};

const StatCard: FC<{ label: string; value: string | number }> = ({
  label,
  value,
}) => (
  <div className="rounded-xl border border-neutral/20 bg-card p-4">
    <p className="text-xs text-neutral/60">{label}</p>
    <p className="mt-1 text-2xl font-semibold">{value}</p>
  </div>
);
