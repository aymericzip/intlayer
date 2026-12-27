import type {
  ProjectMemberGranularAccessAPI,
  ProjectMemberRole,
} from '@intlayer/backend-contract/project';
import type { UserAPI } from '@intlayer/backend-contract/user';
import { useSession, useUpdateMemberAccess } from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { SlidersHorizontal, UserPlus } from '@intlayer/design-system/icons';
import { Checkbox, Radio } from '@intlayer/design-system/input';
import { Label } from '@intlayer/design-system/label';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { Select } from '@intlayer/design-system/select';
import { RoleSelect } from '@intlayer/design-system/studio';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { MembersTable } from '#components/Dashboard/Members/MembersTable';
import { RolesOverview } from '#components/Dashboard/Members/RolesOverview';
import { useProjectMembers } from '#components/Dashboard/Members/useProjectMembers';
import { LocaleCheckboxList } from '#components/LocalePicker/LocaleCheckboxList';
import { SettingsHeader } from '../../SettingsSectionLayout';

/* ──────────────────────────────────────────────────────────────────────────
   MemberDetailView — env/locale pickers for a single member
────────────────────────────────────────────────────────────────────────── */

type MemberDetailViewProps = {
  userId: string;
  existingAccess: ProjectMemberGranularAccessAPI | undefined;
  environments: { id: string; name: string; isDefault?: boolean }[];
  locales: Locale[];
  onSaved: () => void;
};

const MemberDetailView: FC<MemberDetailViewProps> = ({
  userId,
  existingAccess,
  environments,
  locales,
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

      <ModalActions className="mt-0">
        <FormButton
          type="submit"
          color="text"
          label={content.saveAccessConstraints.value}
          isLoading={isPending}
          onClick={handleSave}
        >
          {content.save}
        </FormButton>
      </ModalActions>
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
  const { project } = session ?? {};
  const {
    members,
    roleOptions,
    canManage,
    currentUserId,
    isLoading,
    organizationMemberIds,
    usersById,
    addMember,
    changeRole,
    removeMember,
    getRoleLockReason,
  } = useProjectMembers();
  const { title, accessControlUsername, configureAccess } = useIntlayer(
    'project-members-form'
  );
  const {
    addMemberTitle,
    addMemberDescription,
    selectMemberPlaceholder,
    addButton,
    noAvailableMembers,
    roleColumn,
  } = useIntlayer('member-roles');

  const [newMemberId, setNewMemberId] = useState<string>();
  const [newMemberRole, setNewMemberRole] =
    useState<ProjectMemberRole>('member');
  const [accessUserId, setAccessUserId] = useState<string | null>(null);

  const environments = project?.environments ?? [];
  const locales = (project?.configuration?.internationalization?.locales ??
    []) as Locale[];
  const memberAccess = (project?.memberAccess ??
    []) as ProjectMemberGranularAccessAPI[];

  const availableUsers = organizationMemberIds
    .filter((userId) => !members.some((member) => member.id === userId))
    .map((userId) => usersById.get(userId))
    .filter((user): user is UserAPI => Boolean(user));

  const handleAdd = () => {
    if (!newMemberId) return;

    addMember(newMemberId, newMemberRole);
    setNewMemberId(undefined);
    setNewMemberRole('member');
  };

  const accessUser = accessUserId ? usersById.get(accessUserId) : undefined;

  const memberCountByRole: Record<ProjectMemberRole, number> = {
    admin: members.filter((member) => member.role === 'admin').length,
    member: members.filter((member) => member.role === 'member').length,
    reviewer: members.filter((member) => member.role === 'reviewer').length,
  };

  return (
    <>
      <Modal
        isOpen={canManage && accessUserId !== null}
        onClose={() => setAccessUserId(null)}
        isScrollable="y"
        title={accessControlUsername({
          userName: accessUser?.name ?? accessUser?.email ?? accessUserId ?? '',
        })}
        padding="md"
      >
        {accessUserId && (
          <MemberDetailView
            userId={accessUserId}
            existingAccess={memberAccess.find(
              (access) => String(access.userId) === accessUserId
            )}
            environments={environments}
            locales={locales}
            onSaved={() => setAccessUserId(null)}
          />
        )}
      </Modal>

      <SettingsHeader title={title} count={members.length} className="mb-6" />

      <div className="flex flex-col gap-8">
        {canManage && (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-medium">{addMemberTitle}</h4>
              <p className="text-sm text-neutral">{addMemberDescription}</p>
            </div>
            {availableUsers.length === 0 && !isLoading ? (
              <p className="text-sm text-neutral">{noAvailableMembers}</p>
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
          canManage={canManage}
          currentUserId={currentUserId}
          isLoading={isLoading}
          getRoleLockReason={getRoleLockReason}
          onRoleChange={changeRole}
          onRemove={removeMember}
          renderDetails={(member) =>
            // The limits set before a promotion do not apply to an admin
            member.role !== 'admin' && (
              <AccessRestrictionBadges
                access={memberAccess.find(
                  (access) => String(access.userId) === member.id
                )}
                environments={environments}
              />
            )
          }
          renderActions={(member) =>
            canManage &&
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
