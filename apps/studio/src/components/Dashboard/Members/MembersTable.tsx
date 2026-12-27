import type { UserAPI } from '@intlayer/backend-contract/user';
import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Trash2 } from '@intlayer/design-system/icons';
import { Select } from '@intlayer/design-system/select';
import { cn } from '@intlayer/design-system/utils';
import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { SkeletonRows } from '#components/Skeleton';

/** A role a member can be given, with its translated name and description. */
export type RoleOption<Role extends string> = {
  value: Role;
  name: string;
  description: string;
};

/** One member of an organization or a project, with its current role. */
export type MemberRow<Role extends string> = {
  id: string;
  /** Undefined while users load. */
  user?: UserAPI;
  role: Role;
};

type RoleSelectProps<Role extends string> = {
  value?: Role;
  roleOptions: RoleOption<Role>[];
  onChange: (role: Role) => void;
  disabled?: boolean;
  label: string;
  placeholder?: string;
  className?: string;
};

/**
 * Picks a role among `roleOptions`; each option shows its description.
 */
export const RoleSelect = <Role extends string>({
  value,
  roleOptions,
  onChange,
  disabled,
  label,
  placeholder,
  className,
}: RoleSelectProps<Role>) => {
  const selectedOption = roleOptions.find(
    (roleOption) => roleOption.value === value
  );

  return (
    <Select<Role> value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger aria-label={label} className={className ?? 'w-40'}>
        <Select.Value placeholder={placeholder}>
          {selectedOption?.name}
        </Select.Value>
      </Select.Trigger>
      <Select.Content>
        {roleOptions.map((roleOption) => (
          <Select.Item
            key={roleOption.value}
            value={roleOption.value}
            textValue={roleOption.name}
          >
            <div className="flex max-w-72 flex-col gap-0.5 py-0.5">
              <span className="text-sm font-medium">{roleOption.name}</span>
              <span className="text-xs whitespace-normal text-neutral">
                {roleOption.description}
              </span>
            </div>
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
};

type MembersTableProps<Role extends string> = {
  members: MemberRow<Role>[];
  roleOptions: RoleOption<Role>[];
  /** Whether the viewer can change roles and remove members. */
  canManage: boolean;
  currentUserId?: string;
  isLoading?: boolean;
  /** Reason the role of a member cannot change (ex: last admin), if any. */
  getRoleLockReason?: (member: MemberRow<Role>) => string | undefined;
  onRoleChange: (member: MemberRow<Role>, role: Role) => void;
  onRemove: (member: MemberRow<Role>) => void;
  /** Extra information shown under the member name. */
  renderDetails?: (member: MemberRow<Role>) => ReactNode;
  /** Extra icon action shown to managers before the remove button. */
  renderActions?: (member: MemberRow<Role>) => ReactNode;
};

/**
 * Lists members with their role. Managers pick the role inline and remove
 * members; others read the role as a badge.
 */
export const MembersTable = <Role extends string>({
  members,
  roleOptions,
  canManage,
  currentUserId,
  isLoading = false,
  getRoleLockReason,
  onRoleChange,
  onRemove,
  renderDetails,
  renderActions,
}: MembersTableProps<Role>) => {
  const { memberColumn, roleColumn, you, removeMember, noMembers } =
    useIntlayer('member-roles');

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      background="none"
      className="w-full overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4 border-b border-neutral/30 px-4 py-2 text-xs font-medium text-neutral">
        <span>{memberColumn}</span>
        {/* Starts where the role selects do, before the actions */}
        <span
          className={cn(
            canManage && 'w-40',
            canManage && (renderActions ? 'me-16' : 'me-8')
          )}
        >
          {roleColumn}
        </span>
      </div>

      {isLoading ? (
        <SkeletonRows className="divide-y divide-neutral/20" />
      ) : (
        <>
          {members.length === 0 && (
            <EmptyState size="sm" glyph="users" title={noMembers} />
          )}

          <ul className="flex flex-col divide-y divide-neutral/20">
            {members.map((member) => {
              const roleLockReason = getRoleLockReason?.(member);
              const roleName =
                roleOptions.find(
                  (roleOption) => roleOption.value === member.role
                )?.name ?? member.role;
              const isCurrentUser = member.id === currentUserId;

              return (
                <li
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar
                      src={member.user?.image ?? undefined}
                      fullname={member.user?.name ?? member.user?.email}
                      size="md"
                      isLoading={!member.user}
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">
                          {member.user?.name ?? member.user?.email ?? '…'}
                        </span>
                        {isCurrentUser && (
                          <Badge variant="outline" color="neutral" size="sm">
                            {you}
                          </Badge>
                        )}
                      </div>
                      {member.user?.name && member.user.email && (
                        <span className="truncate text-xs text-neutral">
                          {member.user.email}
                        </span>
                      )}
                      {renderDetails?.(member)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {canManage ? (
                      <div title={roleLockReason}>
                        <RoleSelect
                          value={member.role}
                          roleOptions={roleOptions}
                          disabled={Boolean(roleLockReason)}
                          label={roleColumn.value}
                          onChange={(role) => onRoleChange(member, role)}
                        />
                      </div>
                    ) : (
                      <Badge variant="outline" color="text" size="md">
                        {roleName}
                      </Badge>
                    )}

                    {/* Kept when empty, so the selects of every row line up */}
                    {canManage && renderActions && (
                      <div className="flex w-7 shrink-0 justify-center">
                        {renderActions(member)}
                      </div>
                    )}

                    {canManage && (
                      <Button
                        variant="hoverable"
                        color="error"
                        size="icon-md"
                        label={removeMember.value}
                        Icon={Trash2}
                        disabled={Boolean(roleLockReason)}
                        onClick={() => onRemove(member)}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Container>
  );
};
