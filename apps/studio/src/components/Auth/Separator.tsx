import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** "or" line between two ways to sign in. */
export const Separator: FC = () => {
  const { or } = useIntlayer('sign-in');

  return (
    <div className="flex items-center gap-3 text-sm text-neutral">
      <div className="h-px flex-1 bg-neutral/30" />
      {or}
      <div className="h-px flex-1 bg-neutral/30" />
    </div>
  );
};
