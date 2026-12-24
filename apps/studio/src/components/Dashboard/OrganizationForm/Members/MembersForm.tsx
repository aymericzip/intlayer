import type {
  OrganizationMemberRole,
  UpdateOrganizationMembersBody,
} from '@intlayer/backend-contract/organization';
import type { UserAPI } from '@intlayer/backend-contract/user';
import {
  useAddOrganizationMember,
  useGetUsers,
  useSession,
  useUpdateOrganizationMembers,
} from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { H3 } from '@intlayer/design-system/headers';
import { UserPlus, Users } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type MemberRow,
  MembersTable,
  type RoleOption,
  RoleSelect,
} from '#components/Dashboard/Members/MembersTable';
import { RolesOverview } from '#components/Dashboard/Members/RolesOverview';
import { RemoveMemberModal } from './RemoveMemberModal';
import { useOrganizationNewMembersSchema } from './useNewMembersFormSchema';

/**
 * Members of the selected organization: invite by email with a role, change
 * roles inline, remove members.
 */
export const MembersForm: FC = () => {
  const { session } = useSession();
  const { organization, user: currentUser } = session ?? {};
  const { title } = useIntlayer('organization-members-form');
  const {
    organizationRoles,
    inviteTitle,
    inviteDescription,
    emailLabel,
    emailPlaceholder,
    inviteButton,
    roleColumn,
    lastAdmin,
  } = useIntlayer('member-roles');

  const newMemberForm = useForm(useOrganizationNewMembersSchema());
  const [newMemberRole, setNewMemberRole] =
    useState<OrganizationMemberRole>('member');
  const [memberIdToRemove, setMemberIdToRemove] = useState<string>();

  const { mutate: addOrganizationMember, isPending: isInviting } =
    useAddOrganizationMember();
  const { mutate: updateOrganizationMembers } = useUpdateOrganizationMembers();

  const membersIds = useMemo(
    () => (organization?.membersIds ?? []).map(String),
    [organization?.membersIds]
  );
  const adminsIds = useMemo(
    () => (organization?.adminsIds ?? []).map(String),
    [organization?.adminsIds]
  );

  const { data: usersResponse, isPending: isLoadingUsers } = useGetUsers(
    { ids: membersIds },
    { enabled: membersIds.length > 0 }
  );

  const isOrganizationAdmin = Boolean(
    session?.roles.includes('org_admin') || session?.roles.includes('admin')
  );

  const roleOptions: RoleOption<OrganizationMemberRole>[] = [
    {
      value: 'admin',
      name: organizationRoles.admin.name.value,
      description: organizationRoles.admin.description.value,
    },
    {
      value: 'member',
      name: organizationRoles.member.name.value,
      description: organizationRoles.member.description.value,
    },
  ];

  const members: MemberRow<OrganizationMemberRole>[] = useMemo(() => {
    const usersById = new Map<string, UserAPI>(
      (usersResponse?.data ?? []).map((user: UserAPI) => [
        String(user.id),
        user,
      ])
    );

    return (
      membersIds
        // Once users are loaded, hide ids that no longer resolve to a user
        .filter((memberId) => !usersResponse || usersById.has(memberId))
        .map((memberId): MemberRow<OrganizationMemberRole> => ({
          id: memberId,
          user: usersById.get(memberId),
          role: adminsIds.includes(memberId) ? 'admin' : 'member',
        }))
        // Admins first, then by name
        .sort(
          (memberA, memberB) =>
            Number(memberB.role === 'admin') -
              Number(memberA.role === 'admin') ||
            (memberA.user?.name ?? '').localeCompare(memberB.user?.name ?? '')
        )
    );
  }, [membersIds, adminsIds, usersResponse]);

  const getRoleLockReason = (member: MemberRow<OrganizationMemberRole>) =>
    member.role === 'admin' && adminsIds.length <= 1
      ? lastAdmin.value
      : undefined;

  const handleRoleChange = (
    member: MemberRow<OrganizationMemberRole>,
    role: OrganizationMemberRole
  ) => {
    if (role === member.role) return;

    updateOrganizationMembers({
      membersIds,
      adminsIds:
        role === 'admin'
          ? [...adminsIds, member.id]
          : adminsIds.filter((adminId) => adminId !== member.id),
    } satisfies UpdateOrganizationMembersBody);
  };

  const handleInvite = () =>
    addOrganizationMember(
      {
        userEmail: newMemberForm.getValues('userEmail'),
        role: newMemberRole,
      },
      {
        onSuccess: () => {
          newMemberForm.reset({ userEmail: '' });
          setNewMemberRole('member');
        },
      }
    );

  const memberCountByRole: Record<OrganizationMemberRole, number> = {
    admin: members.filter((member) => member.role === 'admin').length,
    member: members.filter((member) => member.role === 'member').length,
  };

  return (
    <>
      <RemoveMemberModal
        organization={organization}
        memberId={memberIdToRemove}
        isOpen={Boolean(memberIdToRemove)}
        onClose={() => setMemberIdToRemove(undefined)}
        onRemove={() => setMemberIdToRemove(undefined)}
      />

      <div className="mb-6 flex items-center gap-2">
        <Users className="size-5" />
        <H3 className="mb-0">{title}</H3>
        <span className="text-sm text-neutral tabular-nums">
          {members.length}
        </span>
      </div>

      <div className="flex flex-col gap-8">
        {isOrganizationAdmin && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-semibold">{inviteTitle}</h4>
              <p className="text-xs text-neutral">{inviteDescription}</p>
            </div>
            <Form
              toolName="createMemberInvitation"
              toolDescription="Fill the email of a person to invite to the current organization. The user picks the role and sends the invitation."
              form={newMemberForm}
              onSubmitSuccess={handleInvite}
              autoComplete={false}
              className="flex flex-row flex-wrap items-end gap-2"
            >
              <div className="min-w-60 flex-1">
                <FormInput
                  name="userEmail"
                  toolParamDescription="Email address of the person to invite."
                  type="email"
                  label={emailLabel.value}
                  placeholder={emailPlaceholder.value}
                />
              </div>
              <div className="mb-2">
                <RoleSelect
                  value={newMemberRole}
                  roleOptions={roleOptions}
                  label={roleColumn.value}
                  onChange={setNewMemberRole}
                />
              </div>
              <FormButton
                className="mb-2"
                type="submit"
                color="text"
                Icon={UserPlus}
                isLoading={isInviting}
                label={inviteButton.value}
              >
                {inviteButton}
              </FormButton>
            </Form>
          </section>
        )}

        <MembersTable
          members={members}
          roleOptions={roleOptions}
          canManage={isOrganizationAdmin}
          currentUserId={currentUser?.id ? String(currentUser.id) : undefined}
          isLoading={membersIds.length > 0 && isLoadingUsers}
          getRoleLockReason={getRoleLockReason}
          onRoleChange={handleRoleChange}
          onRemove={(member) => setMemberIdToRemove(member.id)}
        />

        <RolesOverview
          roleOptions={roleOptions}
          memberCountByRole={memberCountByRole}
        />
      </div>
    </>
  );
};
