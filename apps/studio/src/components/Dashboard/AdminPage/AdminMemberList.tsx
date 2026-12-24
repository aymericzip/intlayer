import { useGetUsers } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { getAppAdminUserRoute } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  ADMIN_ENTITY_PAGE_SIZE,
  AdminEntityList,
  type AdminEntityListItem,
} from './AdminEntityList';

type AdminMemberListProps = {
  membersIds: string[];
  adminsIds: string[];
  viewersIds?: string[];
};

/** Members of an organization or of a project, admins first. */
export const AdminMemberList: FC<AdminMemberListProps> = ({
  membersIds,
  adminsIds,
  viewersIds = [],
}) => {
  const { members, noMember, roles } = useIntlayer('admin-entity-page');
  const [page, setPage] = useState(1);

  const userIds = [
    ...new Set([...adminsIds, ...membersIds, ...viewersIds].map(String)),
  ];
  const pageUserIds = userIds.slice(
    (page - 1) * ADMIN_ENTITY_PAGE_SIZE,
    page * ADMIN_ENTITY_PAGE_SIZE
  );

  const { data, isPending, isError, refetch } = useGetUsers(
    { ids: pageUserIds, fetchAll: 'true' },
    { enabled: pageUserIds.length > 0 }
  );

  const getRoleLabel = (userId: string) => {
    if (adminsIds.some((adminId) => String(adminId) === userId)) {
      return roles.admin;
    }

    if (viewersIds.some((viewerId) => String(viewerId) === userId)) {
      return roles.viewer;
    }

    return undefined;
  };

  // Listed in the order of the ids. A deleted account has no user anymore.
  const items = pageUserIds.flatMap((userId): AdminEntityListItem[] => {
    const user = data?.data?.find(({ id }) => String(id) === userId);

    if (!user) return [];

    const roleLabel = getRoleLabel(userId);

    return [
      {
        id: userId,
        href: getAppAdminUserRoute(userId),
        name: user.name || user.email,
        description: user.email,
        media: (
          <Avatar
            isLoggedIn
            isLoading={false}
            className="size-8 shrink-0"
            fullname={user.name || user.email}
            src={user.image ?? undefined}
          />
        ),
        tag: roleLabel && (
          <Badge variant="outline" color="neutral" size="sm">
            {roleLabel}
          </Badge>
        ),
      },
    ];
  });

  return (
    <AdminEntityList
      title={members}
      emptyLabel={noMember}
      items={items}
      totalItems={userIds.length}
      isPending={pageUserIds.length > 0 && isPending}
      isError={isError}
      onRetry={() => refetch()}
      page={page}
      onPageChange={setPage}
    />
  );
};
