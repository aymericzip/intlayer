import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { groupPermissions, PERMISSION_ACTIONS } from './accessKeyPermissions';
import { usePermissionLabels } from './usePermissionLabels';

type AccessKeyGrantsProps = {
  grants: readonly string[];
  className?: string;
};

/** Rights of an access key: a row per resource, a column per action. */
export const AccessKeyGrants: FC<AccessKeyGrantsProps> = ({
  grants,
  className,
}) => {
  const { actionLabels, getResourceLabel } = usePermissionLabels();

  return (
    <table className={cn('text-start', className)}>
      <tbody>
        {groupPermissions(grants)
          .flatMap((category) => category.resources)
          .map(({ resource, permissions }) => (
            <tr key={resource}>
              <th
                scope="row"
                className="py-0.5 pe-6 text-start font-normal text-neutral"
              >
                {getResourceLabel(resource)}
              </th>
              {PERMISSION_ACTIONS.map((action) => (
                <td key={action} className="py-0.5 pe-4 last:pe-0">
                  {permissions[action] && actionLabels[action]}
                </td>
              ))}
            </tr>
          ))}
      </tbody>
    </table>
  );
};
