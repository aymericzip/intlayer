import {
  RolesOverview as RolesOverviewView,
  type RolesOverviewProps as RolesOverviewViewProps,
} from '@intlayer/design-system/studio';
import { useIntlayer } from 'react-intlayer';

type RolesOverviewProps<Role extends string> = Omit<
  RolesOverviewViewProps<Role>,
  'title' | 'description'
>;

/**
 * Lists the roles a member can hold, with what each one allows.
 */
export const RolesOverview = <Role extends string>(
  props: RolesOverviewProps<Role>
) => {
  const { rolesTitle, rolesDescription } = useIntlayer('member-roles');

  return (
    <RolesOverviewView
      {...props}
      title={rolesTitle}
      description={rolesDescription}
    />
  );
};
