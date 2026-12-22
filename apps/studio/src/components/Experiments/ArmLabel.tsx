import type { ExperimentArm } from '@intlayer/backend-contract/experiment';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ArmColor } from './utils/armColors';
import { formatArmValue } from './utils/experimentUtils';

type ArmLabelProps = {
  arm: Pick<ExperimentArm, 'value' | 'isControl'>;
  color: ArmColor;
  /** Hides the "Control" tag, ex: in a legend. */
  isCompact?: boolean;
};

/** Value of an arm next to its color, the same on every experiment page. */
export const ArmLabel: FC<ArmLabelProps> = ({
  arm,
  color,
  isCompact = false,
}) => {
  const { wizard } = useIntlayer('experiments-dashboard');

  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className={cn('size-2 shrink-0 rounded-full', color.dot)}
      />
      <code dir="ltr">{formatArmValue(arm.value)}</code>
      {arm.isControl && !isCompact && (
        <Tag color="neutral" size="xs">
          {wizard.arms.control}
        </Tag>
      )}
    </span>
  );
};
