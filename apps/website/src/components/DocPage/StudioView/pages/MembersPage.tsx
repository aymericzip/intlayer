import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Plus, Send, X } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GuideBadge, GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import {
  inviteMember,
  isLastAdmin,
  type MemberRole,
  ORGANIZATION_MEMBERS,
  PROJECT_MEMBERS,
  type SampleMember,
} from '../sampleMembers';

const SCOPE_ROLES = {
  organization: ['admin', 'member'],
  project: ['admin', 'member', 'reviewer'],
} as const satisfies Record<string, readonly MemberRole[]>;

type MembersPageProps = { scope: keyof typeof SCOPE_ROLES };

/** Members of the organization, invited by email, or of one project. */
export const MembersPage: FC<MembersPageProps> = ({ scope }) => {
  const { members: labels, sections } = useIntlayer('studio-guide');
  const [members, setMembers] = useState<readonly SampleMember[]>(
    scope === 'organization' ? ORGANIZATION_MEMBERS : PROJECT_MEMBERS
  );
  const [email, setEmail] = useState('');
  const availableMembers = ORGANIZATION_MEMBERS.filter(
    (person) => !members.some((member) => member.email === person.email)
  );

  const changeRole = (changed: SampleMember, role: MemberRole) =>
    setMembers(
      members.map((member) =>
        member.email === changed.email ? { ...member, role } : member
      )
    );
  const invite = () => {
    setMembers(inviteMember(members, email));
    setEmail('');
  };

  return (
    <>
      <GuideCard
        title={sections.members}
        aside={<GuideBadge>{members.length}</GuideBadge>}
      >
        <Highlighted id="role" className="flex flex-col">
          {members.map((member) => {
            const isProtected = isLastAdmin(members, member);

            return (
              <div
                key={member.email}
                className="flex min-h-12 items-center gap-3 border-t border-neutral/20 py-1.5 first:border-t-0"
              >
                <Avatar fullname={member.name} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-2 truncate text-sm font-medium">
                    {member.name}
                    {member.isCurrentUser && (
                      <GuideBadge>{labels.you}</GuideBadge>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted-foreground max-md:hidden">
                    {member.email}
                  </span>
                </span>
                <span title={isProtected ? labels.lastAdmin.value : undefined}>
                  <SwitchSelector
                    size="xs"
                    aria-label={`${labels.role.value}: ${member.name}`}
                    disabled={isProtected}
                    value={member.role}
                    choices={SCOPE_ROLES[scope].map((role) => ({
                      content: labels.roles[role].value,
                      value: role,
                    }))}
                    onChange={(role: MemberRole) => changeRole(member, role)}
                  />
                </span>
                <Button
                  label={`${labels.remove.value}: ${member.name}`}
                  Icon={X}
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  disabled={isProtected}
                  onClick={() =>
                    setMembers(members.filter((other) => other !== member))
                  }
                />
              </div>
            );
          })}
        </Highlighted>
      </GuideCard>

      {scope === 'organization' ? (
        <GuideCard
          title={labels.inviteTitle}
          description={labels.inviteDescription}
        >
          <Highlighted id="invite">
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                invite();
              }}
            >
              <Input
                size="sm"
                type="email"
                aria-label={labels.email.value}
                placeholder={labels.emailPlaceholder.value}
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
              />
              <Button
                type="submit"
                label={labels.invite.value}
                Icon={Send}
                color="text"
                size="sm"
              >
                {labels.invite}
              </Button>
            </form>
          </Highlighted>
        </GuideCard>
      ) : (
        <GuideCard
          title={labels.addTitle}
          description={
            availableMembers.length === 0
              ? labels.noAvailable
              : labels.addDescription
          }
        >
          {availableMembers.length > 0 && (
            <Highlighted id="add" className="flex flex-col gap-2">
              {availableMembers.map((person) => (
                <span key={person.email} className="flex items-center gap-3">
                  <Avatar fullname={person.name} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {person.name}
                  </span>
                  <Button
                    label={`${labels.add.value}: ${person.name}`}
                    Icon={Plus}
                    color="text"
                    size="sm"
                    onClick={() =>
                      setMembers([...members, { ...person, role: 'member' }])
                    }
                  >
                    {labels.add}
                  </Button>
                </span>
              ))}
            </Highlighted>
          )}
        </GuideCard>
      )}
    </>
  );
};
