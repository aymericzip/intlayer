import type { FC, ReactNode } from 'react';

/** One line of a `DetailList`. */
export type DetailListItem = {
  id: string;
  label: ReactNode;
  value: ReactNode;
};

/** Labels and values on two aligned columns, one line per detail. */
export const DetailList: FC<{ items: DetailListItem[] }> = ({ items }) => (
  <dl className="divide-y divide-neutral/15 text-sm">
    {items.map(({ id, label, value }) => (
      <div
        key={id}
        className="grid gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[12rem_minmax(0,1fr)]"
      >
        <dt className="text-neutral">{label}</dt>
        <dd className="min-w-0">{value}</dd>
      </div>
    ))}
  </dl>
);
