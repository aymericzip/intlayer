import { useIntlayer } from 'react-intlayer';
import type { RoleOption } from './MembersTable';

type RolesOverviewProps<Role extends string> = {
  roleOptions: RoleOption<Role>[];
  /** Number of members per role. */
  memberCountByRole?: Partial<Record<Role, number>>;
};

/**
 * Lists the roles a member can hold, with what each one allows.
 */
export const RolesOverview = <Role extends string>({
  roleOptions,
  memberCountByRole,
}: RolesOverviewProps<Role>) => {
  const { rolesTitle, rolesDescription } = useIntlayer('member-roles');

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-semibold">{rolesTitle}</h4>
        <p className="text-xs text-neutral">{rolesDescription}</p>
      </div>
      <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {roleOptions.map((roleOption) => (
          <div
            key={roleOption.value}
            className="flex flex-col gap-1 rounded-xl border border-neutral/30 p-3"
          >
            <dt className="flex items-center justify-between gap-2 text-sm font-medium">
              <span>{roleOption.name}</span>
              {memberCountByRole && (
                <span className="text-xs text-neutral tabular-nums">
                  {memberCountByRole[roleOption.value] ?? 0}
                </span>
              )}
            </dt>
            <dd className="text-xs text-neutral">{roleOption.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
