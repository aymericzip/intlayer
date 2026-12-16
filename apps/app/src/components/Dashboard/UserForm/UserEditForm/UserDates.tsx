import type { UserAPI } from '@intlayer/backend-contract/user';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';

interface UserDatesProps {
  user: UserAPI;
}

export const UserDates: FC<UserDatesProps> = ({ user }) => {
  const { formLabels } = useIntlayer('user-edit-form');
  const formatDate = useDate();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <div className="mb-1 block text-sm font-medium text-neutral-600 dark:text-neutral-400">
          {formLabels.createdAt}
        </div>
        <p className="text-neutral-900 dark:text-neutral-100">
          {user.createdAt ? formatDate(user.createdAt, 'short') : 'N/A'}
        </p>
      </div>
      <div>
        <div className="mb-1 block text-sm font-medium text-neutral-600 dark:text-neutral-400">
          {formLabels.updatedAt}
        </div>
        <p className="text-neutral-900 dark:text-neutral-100">
          {user.updatedAt ? formatDate(user.updatedAt, 'short') : 'N/A'}
        </p>
      </div>
    </div>
  );
};
