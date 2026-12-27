import type { OrganizationMemberRole } from '@intlayer/backend-contract/organization';
import {
  useAddOrganizationMember,
  useSession,
} from '@intlayer/design-system/api';
import {
  Form,
  FormButton,
  FormInput,
  useForm,
} from '@intlayer/design-system/form';
import { UserPlus } from '@intlayer/design-system/icons';
import { RoleSelect } from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MembersTable } from '#components/Dashboard/Members/MembersTable';
import { RolesOverview } from '#components/Dashboard/Members/RolesOverview';
import { useOrganizationMembers } from '#components/Dashboard/Members/useOrganizationMembers';
import { SettingsHeader } from '../../SettingsSectionLayout';
import { RemoveMemberModal } from './RemoveMemberModal';
import { useOrganizationNewMembersSchema } from './useNewMembersFormSchema';

/**
 * Members of the selected organization: invite by email with a role, change
 * roles inline, remove members.
 */
export const MembersForm: FC = () => {
  const { session } = useSession();
  const { organization } = session ?? {};
  const {
    members,
    roleOptions,
    canManage,
    currentUserId,
    isLoading,
    changeRole,
    getRoleLockReason,
  } = useOrganizationMembers();
  const { title } = useIntlayer('organization-members-form');
  const {
    inviteTitle,
    inviteDescription,
    emailLabel,
    emailPlaceholder,
    inviteButton,
    roleColumn,
  } = useIntlayer('member-roles');

  const newMemberForm = useForm(useOrganizationNewMembersSchema());
  const [newMemberRole, setNewMemberRole] =
    useState<OrganizationMemberRole>('member');
  const [memberIdToRemove, setMemberIdToRemove] = useState<string>();

  const { mutate: addOrganizationMember, isPending: isInviting } =
    useAddOrganizationMember();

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

      <SettingsHeader title={title} count={members.length} className="mb-6" />

      <div className="flex flex-col gap-8">
        {canManage && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-medium">{inviteTitle}</h4>
              <p className="text-sm text-neutral">{inviteDescription}</p>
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
                  // Out of the flow, so an error does not shift the row
                  layoutClassName="relative sm:[&>[role=alert]]:absolute sm:[&>[role=alert]]:top-full"
                />
              </div>
              {/* Same bottom padding as the form item of the email */}
              <div className="flex items-center gap-2 pb-1">
                <RoleSelect
                  value={newMemberRole}
                  roleOptions={roleOptions}
                  label={roleColumn.value}
                  onChange={setNewMemberRole}
                />
                <FormButton
                  type="submit"
                  color="text"
                  Icon={UserPlus}
                  isLoading={isInviting}
                  label={inviteButton.value}
                >
                  {inviteButton}
                </FormButton>
              </div>
            </Form>
          </section>
        )}

        <MembersTable
          members={members}
          roleOptions={roleOptions}
          canManage={canManage}
          currentUserId={currentUserId}
          isLoading={isLoading}
          getRoleLockReason={getRoleLockReason}
          onRoleChange={changeRole}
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
