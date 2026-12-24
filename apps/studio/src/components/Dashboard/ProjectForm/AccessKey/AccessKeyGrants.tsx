import type { FC } from 'react';
import { groupPermissions, PERMISSION_ACTIONS } from './accessKeyPermissions';
import { usePermissionLabels } from './usePermissionLabels';

type AccessKeyGrantsProps = {
  grants: readonly string[];
  className?: string;
};

/** Rights of an access key, one line per resource: `Tags: Read, Write`. */
export const AccessKeyGrants: FC<AccessKeyGrantsProps> = ({
  grants,
  className,
}) => {
  const { actionLabels, getResourceLabel } = usePermissionLabels();

  return (
    <ul className={className}>
      {groupPermissions(grants)
        .flatMap((category) => category.resources)
        .map(({ resource, permissions }) => (
          <li key={resource}>
            <span className="font-medium">{getResourceLabel(resource)}</span>
            {': '}
            {PERMISSION_ACTIONS.filter((action) => permissions[action])
              .map((action) => actionLabels[action])
              .join(', ')}
          </li>
        ))}
    </ul>
  );
};
