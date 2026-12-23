import { useAuth } from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { ShieldAlert } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';

/**
 * Renders its children for the admins only. The API checks the role again:
 * this only spares others a page of failing requests.
 */
export const AdminGuard: FC<{ children: ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  const { adminOnly } = useIntlayer('admin-reviewers');

  // `undefined` while the session loads, `null` when signed out
  if (session === undefined) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader />
      </div>
    );
  }

  if (session?.user?.role !== 'admin') {
    return (
      <EmptyState Icon={ShieldAlert} title={adminOnly} className="flex-1" />
    );
  }

  return children;
};
