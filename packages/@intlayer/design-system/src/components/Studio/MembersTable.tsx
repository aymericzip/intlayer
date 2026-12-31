import { Avatar } from '@components/Avatar';
import { Badge } from '@components/Badge';
import { Button } from '@components/Button';
import { Container } from '@components/Container';
import { Trash2 } from '@components/Icons';
import { Select } from '@components/Select';
import { cn } from '@utils/cn';
import type { ReactNode } from 'react';

/** A role a member can be given, with its translated name and description. */
export type RoleOption<Role extends string> = {
  value: Role;
  name: string;
  description: string;
};

/** What a member is identified by. */
export type MemberIdentity = {
  name?: string | null;
  email?: string;
  image?: string | null;
};

/** One member of an organization or a project, with its current role. */
export type MemberRow<Role extends string> = {
  id: string;
  /** Undefined while users load. */
  user?: MemberIdentity;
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

export type MembersTableLabels = {
  memberColumn: ReactNode;
  roleColumn: ReactNode;
  /** Mark of the current user. */
  you: ReactNode;
  /** Accessible name of the role of a member. */
  role: string;
  /** Accessible name of the button removing a member. */
  removeMember: string;
};

export type MembersTableProps<Role extends string> = {
  members: MemberRow<Role>[];
  roleOptions: RoleOption<Role>[];
  /** Whether the viewer can change roles and remove members. */
  canManage: boolean;
  currentUserId?: string;
  labels: MembersTableLabels;
  /** Shown instead of the rows, while they load or when there are none. */
  placeholder?: ReactNode;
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
  labels,
  placeholder,
  getRoleLockReason,
  onRoleChange,
  onRemove,
  renderDetails,
  renderActions,
}: MembersTableProps<Role>) => (
  <Container
    roundedSize="2xl"
    border
    borderColor="neutral"
    background="none"
    className="w-full overflow-hidden"
  >
    <div className="flex items-center justify-between gap-4 border-b border-neutral/30 px-4 py-2 text-xs font-medium text-neutral">
      <span>{labels.memberColumn}</span>
      {/* Starts where the role selects do, before the actions */}
      <span
        className={cn(
          canManage && 'w-40',
          canManage && (renderActions ? 'me-16' : 'me-8')
        )}
      >
        {labels.roleColumn}
      </span>
    </div>

    {placeholder ?? (
      <ul className="flex flex-col divide-y divide-neutral/20">
        {members.map((member) => {
          const roleLockReason = getRoleLockReason?.(member);
          const roleName =
            roleOptions.find((roleOption) => roleOption.value === member.role)
              ?.name ?? member.role;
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
                        {labels.you}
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
                      label={labels.role}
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
                    color="text"
                    className="hover:text-error"
                    size="icon-md"
                    label={labels.removeMember}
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
    )}
  </Container>
);
