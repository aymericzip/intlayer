import type {
  ProjectMemberGranularAccessAPI,
  ProjectMemberRole,
  UpdateProjectMembersBody,
} from '@intlayer/backend-contract/project';
import type { UserAPI } from '@intlayer/backend-contract/user';
import {
  useGetUsers,
  useSession,
  useUpdateMemberAccess,
  useUpdateProjectMembers,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { H3 } from '@intlayer/design-system/headers';
import { Checkbox, Radio } from '@intlayer/design-system/input';
import { Label } from '@intlayer/design-system/label';
import { Modal } from '@intlayer/design-system/modal';
import { Select } from '@intlayer/design-system/select';
import type { Locale } from '@intlayer/types/allLocales';
import { SlidersHorizontal, UserPlus, Users } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type MemberRow,
  MembersTable,
  type RoleOption,
  RoleSelect,
} from '#components/Dashboard/Members/MembersTable';
import { RolesOverview } from '#components/Dashboard/Members/RolesOverview';
import { LocaleCheckboxList } from '#components/LocalePicker/LocaleCheckboxList';

/* ──────────────────────────────────────────────────────────────────────────
   MemberDetailView — env/locale pickers for a single member
────────────────────────────────────────────────────────────────────────── */

type MemberDetailViewProps = {
  userId: string;
  existingAccess: ProjectMemberGranularAccessAPI | undefined;
  environments: { id: string; name: string; isDefault?: boolean }[];
  locales: Locale[];
  onCancel: () => void;
  onSaved: () => void;
};

const MemberDetailView: FC<MemberDetailViewProps> = ({
  userId,
  existingAccess,
  environments,
  locales,
  onCancel,
  onSaved,
}) => {
  const content = useIntlayer('project-members-form');
  const { mutate: updateMemberAccess, isPending } = useUpdateMemberAccess();

  const [restrictEnvironments, setRestrictEnvironments] = useState(
    existingAccess?.allowedEnvironmentIds != null
  );
  const [selectedEnvIds, setSelectedEnvIds] = useState<(string | null)[]>(
    existingAccess?.allowedEnvironmentIds ?? []
  );
  const [restrictLocales, setRestrictLocales] = useState(
    existingAccess?.allowedLocales != null
  );
  const [selectedLocales, setSelectedLocales] = useState<Locale[]>(
    existingAccess?.allowedLocales ?? []
  );

  const toggleEnvId = (envId: string | null) =>
    setSelectedEnvIds((prev) =>
      prev.some((id) => (id === null ? envId === null : id === envId))
        ? prev.filter((id) => (id === null ? envId !== null : id !== envId))
        : [...prev, envId]
    );

  const toggleLocale = (locale: string) =>
    setSelectedLocales((prev) =>
      prev.some((selectedLocale) => selectedLocale === locale)
        ? prev.filter((selectedLocale) => selectedLocale !== locale)
        : [...prev, locale as Locale]
    );

  const handleSave = () =>
    updateMemberAccess(
      {
        userId,
        allowedEnvironmentIds: restrictEnvironments ? selectedEnvIds : null,
        allowedLocales: restrictLocales ? selectedLocales : null,
      },
      { onSuccess: onSaved }
    );

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Environment access */}
      <div className="flex flex-col gap-3">
        <Label className="text-sm font-semibold">
          {content.environmentAccess}
        </Label>
        <Radio
          id={`env-all-${userId}`}
          name={`envRestrict-${userId}`}
          checked={!restrictEnvironments}
          onChange={() => setRestrictEnvironments(false)}
          label={content.allEnvironments}
          color="text"
          size="sm"
        />
        <Radio
          id={`env-specific-${userId}`}
          name={`envRestrict-${userId}`}
          checked={restrictEnvironments}
          onChange={() => setRestrictEnvironments(true)}
          label={content.restrictToSpecificEnvironments}
          color="text"
          size="sm"
        />
        {restrictEnvironments && (
          <div className="ms-6 flex flex-col gap-2">
            {environments.map((env) => {
              const envId = env.id === 'production' ? null : env.id;
              const isChecked = selectedEnvIds.some((id) =>
                id === null ? envId === null : id === envId
              );
              return (
                <Checkbox
                  key={String(env.id)}
                  name={`env-scope-${envId ?? 'null'}`}
                  checked={isChecked}
                  onChange={() => toggleEnvId(envId)}
                  label={`${env.name}${env.isDefault ? ' ★' : ''}`}
                  color="text"
                  size="sm"
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Locale access */}
      <div className="flex flex-col gap-3">
        <Label className="text-sm font-semibold">{content.localeAccess}</Label>
        <Radio
          id={`locale-all-${userId}`}
          name={`localeRestrict-${userId}`}
          checked={!restrictLocales}
          onChange={() => setRestrictLocales(false)}
          label={content.allLocales}
          color="text"
          size="sm"
        />
        <Radio
          id={`locale-specific-${userId}`}
          name={`localeRestrict-${userId}`}
          checked={restrictLocales}
          onChange={() => setRestrictLocales(true)}
          label={content.restrictToSpecificLocales}
          color="text"
          size="sm"
        />
        {restrictLocales && (
          <div className="ms-6">
            <LocaleCheckboxList
              locales={locales}
              selectedLocales={selectedLocales}
              onChange={toggleLocale}
            />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          color="text"
          label={content.cancel.value}
          onClick={onCancel}
        >
          {content.cancel}
        </Button>
        <Button
          color="text"
          label={content.saveAccessConstraints.value}
          isLoading={isPending}
          onClick={handleSave}
        >
          {content.save}
        </Button>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
   AccessRestrictionBadges — env/locale restrictions of a member
────────────────────────────────────────────────────────────────────────── */

type AccessRestrictionBadgesProps = {
  access: ProjectMemberGranularAccessAPI | undefined;
  environments: { id: string; name: string; isDefault?: boolean }[];
};

const AccessRestrictionBadges: FC<AccessRestrictionBadgesProps> = ({
  access,
  environments,
}) => {
  const allowedEnvironmentIds = access?.allowedEnvironmentIds;
  const allowedLocales = access?.allowedLocales;

  if (!allowedEnvironmentIds && !allowedLocales) return null;

  const environmentNames = allowedEnvironmentIds?.map(
    (environmentId) =>
      environments.find(
        (environment) =>
          String(environment.id) === String(environmentId ?? 'production')
      )?.name ??
      environmentId ??
      'production'
  );

  return (
    <div className="flex flex-wrap gap-1">
      {environmentNames && (
        <Badge variant="outline" color="neutral" size="sm">
          {environmentNames.join(', ')}
        </Badge>
      )}
      {allowedLocales && (
        <Badge variant="outline" color="neutral" size="sm">
          {allowedLocales.join(', ')}
        </Badge>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
   MembersForm — main exported component
────────────────────────────────────────────────────────────────────────── */

/**
 * Members of the selected project: add organization members with a role,
 * change roles inline, restrict environments and locales per member.
 */
export const MembersForm: FC = () => {
  const { session } = useSession();
  const { organization, project, user: currentUser } = session ?? {};
  const { title, accessControlUsername, configureAccess } = useIntlayer(
    'project-members-form'
  );
  const {
    projectRoles,
    addMemberTitle,
    addMemberDescription,
    selectMemberPlaceholder,
    addButton,
    noAvailableMembers,
    roleColumn,
    lastAdmin,
  } = useIntlayer('member-roles');
  const { mutate: updateProjectMembers } = useUpdateProjectMembers();

  const [newMemberId, setNewMemberId] = useState<string>();
  const [newMemberRole, setNewMemberRole] =
    useState<ProjectMemberRole>('member');
  const [accessUserId, setAccessUserId] = useState<string | null>(null);

  const organizationMemberIds = useMemo(
    () => (organization?.membersIds ?? []).map(String),
    [organization?.membersIds]
  );

  // Organization members cover every project member listed here
  const { data: usersResponse, isPending: isLoadingUsers } = useGetUsers(
    { ids: organizationMemberIds },
    { enabled: organizationMemberIds.length > 0 }
  );

  const isProjectAdmin = Boolean(
    session?.roles.includes('project_admin') ||
    session?.roles.includes('org_admin') ||
    session?.roles.includes('admin')
  );

  const environments = project?.environments ?? [];
  const locales = (project?.configuration?.internationalization?.locales ??
    []) as Locale[];
  const memberAccess = (project?.memberAccess ??
    []) as ProjectMemberGranularAccessAPI[];

  const roleOptions: RoleOption<ProjectMemberRole>[] = [
    {
      value: 'admin',
      name: projectRoles.admin.name.value,
      description: projectRoles.admin.description.value,
    },
    {
      value: 'member',
      name: projectRoles.member.name.value,
      description: projectRoles.member.description.value,
    },
    {
      value: 'reviewer',
      name: projectRoles.reviewer.name.value,
      description: projectRoles.reviewer.description.value,
    },
  ];

  const usersById = useMemo(
    () =>
      new Map<string, UserAPI>(
        (usersResponse?.data ?? []).map((user: UserAPI) => [
          String(user.id),
          user,
        ])
      ),
    [usersResponse]
  );

  const members: MemberRow<ProjectMemberRole>[] = useMemo(() => {
    const adminIds = (project?.adminsIds ?? []).map(String);
    const memberIds = (project?.membersIds ?? []).map(String);
    // Reviewers outside the organization (demo accounts) are not managed here
    const reviewerIds = (project?.viewersIds ?? [])
      .map(String)
      .filter(
        (reviewerId) =>
          organizationMemberIds.includes(reviewerId) &&
          !memberIds.includes(reviewerId)
      );
    const rolePriority: Record<ProjectMemberRole, number> = {
      admin: 0,
      member: 1,
      reviewer: 2,
    };

    return [
      ...memberIds.map((memberId): MemberRow<ProjectMemberRole> => ({
        id: memberId,
        user: usersById.get(memberId),
        role: adminIds.includes(memberId) ? 'admin' : 'member',
      })),
      ...reviewerIds.map((reviewerId): MemberRow<ProjectMemberRole> => ({
        id: reviewerId,
        user: usersById.get(reviewerId),
        role: 'reviewer',
      })),
    ]
      .filter((member) => !usersResponse || member.user)
      .sort(
        (memberA, memberB) =>
          rolePriority[memberA.role] - rolePriority[memberB.role] ||
          (memberA.user?.name ?? '').localeCompare(memberB.user?.name ?? '')
      );
  }, [project, organizationMemberIds, usersById, usersResponse]);

  const availableUsers = organizationMemberIds
    .filter((userId) => !members.some((member) => member.id === userId))
    .map((userId) => usersById.get(userId))
    .filter((user): user is UserAPI => Boolean(user));

  const adminCount = members.filter((member) => member.role === 'admin').length;

  /** Saves the whole member list, every entry with its role. */
  const saveMembers = (
    nextMembers: { id: string; role: ProjectMemberRole }[]
  ) =>
    updateProjectMembers({
      membersIds: nextMembers.map((member) => ({
        userId: member.id,
        role: member.role,
      })),
    } satisfies UpdateProjectMembersBody);

  const handleRoleChange = (
    changedMember: MemberRow<ProjectMemberRole>,
    role: ProjectMemberRole
  ) => {
    if (role === changedMember.role) return;

    saveMembers(
      members.map((member) =>
        member.id === changedMember.id ? { ...member, role } : member
      )
    );
  };

  const handleRemove = (removedMember: MemberRow<ProjectMemberRole>) =>
    saveMembers(members.filter((member) => member.id !== removedMember.id));

  const handleAdd = () => {
    if (!newMemberId) return;

    saveMembers([...members, { id: newMemberId, role: newMemberRole }]);
    setNewMemberId(undefined);
    setNewMemberRole('member');
  };

  const getRoleLockReason = (member: MemberRow<ProjectMemberRole>) =>
    member.role === 'admin' && adminCount <= 1 ? lastAdmin.value : undefined;

  const accessUser = accessUserId ? usersById.get(accessUserId) : undefined;

  const memberCountByRole: Record<ProjectMemberRole, number> = {
    admin: adminCount,
    member: members.filter((member) => member.role === 'member').length,
    reviewer: members.filter((member) => member.role === 'reviewer').length,
  };

  return (
    <>
      {isProjectAdmin && accessUserId && (
        <Modal
          isOpen
          onClose={() => setAccessUserId(null)}
          hasCloseButton
          isScrollable="y"
          title={accessControlUsername({
            userName: accessUser?.name ?? accessUser?.email ?? accessUserId,
          })}
          size="md"
          padding="md"
          border
          borderColor="neutral"
        >
          <MemberDetailView
            userId={accessUserId}
            existingAccess={memberAccess.find(
              (access) => String(access.userId) === accessUserId
            )}
            environments={environments}
            locales={locales}
            onCancel={() => setAccessUserId(null)}
            onSaved={() => setAccessUserId(null)}
          />
        </Modal>
      )}

      <div className="mb-6 flex items-center gap-2">
        <Users className="size-5" />
        <H3 className="mb-0">{title}</H3>
        <span className="text-sm text-neutral tabular-nums">
          {members.length}
        </span>
      </div>

      <div className="flex flex-col gap-8">
        {isProjectAdmin && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-semibold">{addMemberTitle}</h4>
              <p className="text-xs text-neutral">{addMemberDescription}</p>
            </div>
            {availableUsers.length === 0 && !isLoadingUsers ? (
              <p className="text-xs text-neutral">{noAvailableMembers}</p>
            ) : (
              <div className="flex flex-row flex-wrap items-center gap-2">
                <Select<string>
                  value={newMemberId}
                  onValueChange={setNewMemberId}
                >
                  <Select.Trigger
                    aria-label={selectMemberPlaceholder.value}
                    className="min-w-60 flex-1"
                  >
                    <Select.Value placeholder={selectMemberPlaceholder.value} />
                  </Select.Trigger>
                  <Select.Content>
                    {availableUsers.map((user) => (
                      <Select.Item
                        key={String(user.id)}
                        value={String(user.id)}
                        textValue={user.name ?? user.email}
                      >
                        {user.name ?? user.email}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
                <RoleSelect
                  value={newMemberRole}
                  roleOptions={roleOptions}
                  label={roleColumn.value}
                  onChange={setNewMemberRole}
                />
                <Button
                  color="text"
                  Icon={UserPlus}
                  disabled={!newMemberId}
                  label={addButton.value}
                  onClick={handleAdd}
                >
                  {addButton}
                </Button>
              </div>
            )}
          </section>
        )}

        <MembersTable
          members={members}
          roleOptions={roleOptions}
          canManage={isProjectAdmin}
          currentUserId={currentUser?.id ? String(currentUser.id) : undefined}
          isLoading={organizationMemberIds.length > 0 && isLoadingUsers}
          getRoleLockReason={getRoleLockReason}
          onRoleChange={handleRoleChange}
          onRemove={handleRemove}
          renderDetails={(member) => (
            <AccessRestrictionBadges
              access={memberAccess.find(
                (access) => String(access.userId) === member.id
              )}
              environments={environments}
            />
          )}
          renderActions={(member) =>
            isProjectAdmin &&
            member.role !== 'admin' && (
              <Button
                variant="hoverable"
                color="text"
                size="icon-md"
                label={configureAccess.value}
                Icon={SlidersHorizontal}
                onClick={() => setAccessUserId(member.id)}
              />
            )
          }
        />

        <RolesOverview
          roleOptions={roleOptions}
          memberCountByRole={memberCountByRole}
        />
      </div>
    </>
  );
};
