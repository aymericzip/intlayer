import { Button } from '@intlayer/design-system/button';
import { ChevronsUp } from '@intlayer/design-system/icons';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { GuideBadge, GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';

/** AI credits of the sample organization this month. */
const USED_CREDITS = 38;
const FREE_CREDITS = 100;

/** Plan of the organization and its AI credits. */
export const PlanPage: FC = () => {
  const { organization: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [isBillingShown, setIsBillingShown] = useState(false);
  const numberFormat = new Intl.NumberFormat(locale);

  return (
    <>
      <GuideCard title={labels.plan} aside={<GuideBadge>FREE</GuideBadge>}>
        <Highlighted id="upgrade">
          <Button
            label={labels.upgrade.value}
            Icon={ChevronsUp}
            color="text"
            size="sm"
            isFullWidth
            onClick={() => setIsBillingShown(!isBillingShown)}
          >
            {labels.upgrade}
          </Button>
        </Highlighted>
        {isBillingShown && (
          <span className="flex gap-2 text-sm">
            <GuideBadge>Premium</GuideBadge>
            <GuideBadge>Enterprise</GuideBadge>
          </span>
        )}
      </GuideCard>
      <GuideCard
        title={labels.credits}
        aside={
          <span className="text-sm font-medium tabular-nums" dir="ltr">
            {numberFormat.format(USED_CREDITS)} /{' '}
            {numberFormat.format(FREE_CREDITS)}
          </span>
        }
      >
        <Highlighted id="credits">
          <span className="block h-1.5 overflow-hidden rounded-full bg-text/10">
            <span
              className="block h-full rounded-full bg-text"
              style={{ width: `${(USED_CREDITS / FREE_CREDITS) * 100}%` }}
            />
          </span>
        </Highlighted>
      </GuideCard>
    </>
  );
};
