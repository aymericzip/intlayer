import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import type { FC, ReactNode } from 'react';

type PlanPriceProps = {
  /** Amount to pay, after discount. */
  totalPrice: number;
  /** Amount before discount, struck through when it differs. */
  basePrice: number;
  unit: string;
};

/** Prices keep western digits, whatever the locale. */
const formatInteger = (value: number): string => value.toFixed(0);

type AmountProps = {
  amount: number;
  unit: ReactNode;
};

const Amount: FC<AmountProps> = ({ amount, unit }) => {
  const [integerPart, decimalPart] = amount.toFixed(2).split('.');

  return (
    <>
      <AnimatedNumber value={Number(integerPart)} format={formatInteger} />
      <span className="text-[0.5em] tracking-[-0.02em]">
        .{decimalPart}
        {unit}
      </span>
    </>
  );
};

/** Price of a plan, with the former price beside it when discounted. */
export const PlanPrice: FC<PlanPriceProps> = ({
  totalPrice,
  basePrice,
  unit,
}) => (
  <span
    className="flex w-fit items-baseline gap-3 leading-none font-medium tabular-nums"
    dir="ltr"
  >
    <span className="text-7xl tracking-[-0.045em]">
      <Amount amount={totalPrice} unit={unit} />
    </span>
    {totalPrice !== basePrice && (
      <s className="text-2xl text-neutral">
        {basePrice.toFixed(2)}
        {unit}
      </s>
    )}
  </span>
);
