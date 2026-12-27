import { Button } from '@intlayer/design-system/button';
import { UserPlus } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { Select } from '@intlayer/design-system/select';
import {
  type MemberRow,
  MembersTable,
  type RoleOption,
  RoleSelect,
  RolesOverview,
  SettingsHeader,
} from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Highlighted } from '../Highlighted';
import {
  inviteMember,
  isLastAdmin,
  type MemberRole,
  ORGANIZATION_MEMBERS,
  PROJECT_MEMBERS,
  type SampleMember,
} from '../sampleMembers';

type MembersPageProps = { scope: 'organization' | 'project' };

const CURRENT_USER_EMAIL = ORGANIZATION_MEMBERS.find(
  ({ isCurrentUser }) => isCurrentUser
)?.email;

const toMemberRow = (member: SampleMember): MemberRow<MemberRole> => ({
  id: member.email,
  user: member,
  role: member.role,
});

/** Members of the organization, invited by email, or of one project. */
export const MembersPage: FC<MembersPageProps> = ({ scope }) => {
  const { members: labels, sections } = useIntlayer('studio-guide');
  const [members, setMembers] = useState<readonly SampleMember[]>(
    scope === 'organization' ? ORGANIZATION_MEMBERS : PROJECT_MEMBERS
  );
  const [email, setEmail] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<string>();
  const [newRole, setNewRole] = useState<MemberRole>('member');
  const { organization, project } = labels.roleDescriptions;
  const roleDescriptions: Partial<Record<MemberRole, string>> =
    scope === 'organization'
      ? { admin: organization.admin.value, member: organization.member.value }
      : {
          admin: project.admin.value,
          member: project.member.value,
          reviewer: project.reviewer.value,
        };
  const roleOptions = (['admin', 'member', 'reviewer'] as const).flatMap(
    (role): RoleOption<MemberRole>[] => {
      const description = roleDescriptions[role];

      return description
        ? [{ value: role, name: labels.roles[role].value, description }]
        : [];
    }
  );
  const availableMembers = ORGANIZATION_MEMBERS.filter(
    (person) => !members.some((member) => member.email === person.email)
  );
  const countRole = (role: MemberRole) =>
    members.filter((member) => member.role === role).length;

  const invite = () => {
    setMembers(inviteMember(members, email, newRole));
    setEmail('');
    setNewRole('member');
  };
  const add = () => {
    const person = availableMembers.find(
      (member) => member.email === selectedEmail
    );
    if (person) setMembers([...members, { ...person, role: newRole }]);
    setSelectedEmail(undefined);
    setNewRole('member');
  };

  const roleSelect = (
    <RoleSelect
      value={newRole}
      roleOptions={roleOptions}
      label={labels.role.value}
      onChange={setNewRole}
    />
  );

  return (
    <div className="flex w-full min-w-0 flex-col">
      <SettingsHeader
        title={sections.members}
        count={members.length}
        className="mb-6"
      />
      <div className="flex flex-col gap-8">
        {scope === 'organization' ? (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-medium">{labels.inviteTitle}</h4>
              <p className="text-sm text-neutral">{labels.inviteDescription}</p>
            </div>
            <Highlighted id="invite">
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  invite();
                }}
              >
                <div className="min-w-60 flex-1">
                  <Input
                    type="email"
                    aria-label={labels.email.value}
                    placeholder={labels.emailPlaceholder.value}
                    value={email}
                    onChange={(event) => setEmail(event.currentTarget.value)}
                  />
                </div>
                {roleSelect}
                <Button
                  type="submit"
                  label={labels.invite.value}
                  Icon={UserPlus}
                  color="text"
                >
                  {labels.invite}
                </Button>
              </form>
            </Highlighted>
          </section>
        ) : (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-medium">{labels.addTitle}</h4>
              <p className="text-sm text-neutral">{labels.addDescription}</p>
            </div>
            {availableMembers.length === 0 ? (
              <p className="text-sm text-neutral">{labels.noAvailable}</p>
            ) : (
              <Highlighted
                id="add"
                className="flex flex-wrap items-center gap-2"
              >
                <Select value={selectedEmail} onValueChange={setSelectedEmail}>
                  <Select.Trigger
                    aria-label={labels.selectMember.value}
                    className="min-w-60 flex-1"
                  >
                    <Select.Value placeholder={labels.selectMember.value} />
                  </Select.Trigger>
                  <Select.Content>
                    {availableMembers.map((person) => (
                      <Select.Item
                        key={person.email}
                        value={person.email}
                        textValue={person.name}
                      >
                        {person.name}
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select>
                {roleSelect}
                <Button
                  label={labels.add.value}
                  Icon={UserPlus}
                  color="text"
                  disabled={!selectedEmail}
                  onClick={add}
                >
                  {labels.add}
                </Button>
              </Highlighted>
            )}
          </section>
        )}

        <Highlighted id="role">
          <MembersTable
            members={members.map(toMemberRow)}
            roleOptions={roleOptions}
            canManage
            currentUserId={CURRENT_USER_EMAIL}
            labels={{
              memberColumn: labels.member,
              roleColumn: labels.role,
              you: labels.you,
              role: labels.role.value,
              removeMember: labels.remove.value,
            }}
            getRoleLockReason={({ id }) => {
              const member = members.find((other) => other.email === id);

              return member && isLastAdmin(members, member)
                ? labels.lastAdmin.value
                : undefined;
            }}
            onRoleChange={({ id }, role) =>
              setMembers(
                members.map((member) =>
                  member.email === id ? { ...member, role } : member
                )
              )
            }
            onRemove={({ id }) =>
              setMembers(members.filter((member) => member.email !== id))
            }
          />
        </Highlighted>

        <RolesOverview
          title={labels.rolesTitle}
          description={labels.rolesDescription}
          roleOptions={roleOptions}
          memberCountByRole={{
            admin: countRole('admin'),
            member: countRole('member'),
            reviewer: countRole('reviewer'),
          }}
        />
      </div>
    </div>
  );
};
