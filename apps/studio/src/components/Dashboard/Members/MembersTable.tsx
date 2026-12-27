import {
  EmptyState,
  MembersTable as MembersTableView,
  type MembersTableProps as MembersTableViewProps,
} from '@intlayer/design-system/studio';
import { useIntlayer } from 'react-intlayer';
import { SkeletonRows } from '#components/Skeleton';

type MembersTableProps<Role extends string> = Omit<
  MembersTableViewProps<Role>,
  'labels' | 'placeholder'
> & { isLoading?: boolean };

/**
 * Lists members with their role. Managers pick the role inline and remove
 * members; others read the role as a badge.
 */
export const MembersTable = <Role extends string>({
  isLoading = false,
  ...props
}: MembersTableProps<Role>) => {
  const { memberColumn, roleColumn, you, removeMember, noMembers } =
    useIntlayer('member-roles');

  const getPlaceholder = () => {
    if (isLoading)
      return <SkeletonRows className="divide-y divide-neutral/20" />;
    if (props.members.length > 0) return undefined;
    return <EmptyState size="sm" glyph="users" title={noMembers} />;
  };

  return (
    <MembersTableView
      {...props}
      placeholder={getPlaceholder()}
      labels={{
        memberColumn,
        roleColumn,
        you,
        role: roleColumn.value,
        removeMember: removeMember.value,
      }}
    />
  );
};
