import type { FC, ReactNode } from 'react';

type AdminFieldProps = {
  label: ReactNode;
  children: ReactNode;
};

/** Label and value of an admin record. */
export const AdminField: FC<AdminFieldProps> = ({ label, children }) => (
  <div className="flex min-w-0 flex-col gap-1">
    <span className="text-xs text-neutral">{label}</span>
    <div className="text-sm font-medium">{children}</div>
  </div>
);
