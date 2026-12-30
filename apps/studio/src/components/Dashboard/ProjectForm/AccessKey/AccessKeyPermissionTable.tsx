import { Button } from '@intlayer/design-system/button';
import { FormCheckbox, useWatch } from '@intlayer/design-system/form';
import { ChevronDown, ChevronUp, Info } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useSidebarSections } from '#hooks/useSidebarSections';
import { AccessKeyGrants } from './AccessKeyGrants';
import { groupPermissions, PERMISSION_ACTIONS } from './accessKeyPermissions';
import { usePermissionLabels } from './usePermissionLabels';

type ResourceInformationProps = {
  /** Explanation shown on hover and focus. */
  information: string;
};

/** Info icon explaining the rights of a resource. */
const ResourceInformation: FC<ResourceInformationProps> = ({ information }) => (
  <PopoverHint hint={information} panelClassName="w-72 font-normal">
    <button
      type="button"
      aria-label={information}
      className="cursor-help rounded-full text-neutral"
    >
      <Info className="size-3.5" aria-hidden />
    </button>
  </PopoverHint>
);

type AccessKeyPermissionTableProps = {
  /** Permissions the user can give to the key. */
  permissions: readonly string[];
  /** Permissions the project uses: their categories are never hidden. */
  usedPermissions?: readonly string[];
};

/**
 * Rights of a new access key: one row per resource, one column per action.
 * Categories hidden from the sidebar wait behind a "See more options" button,
 * next to the rights they already give.
 */
export const AccessKeyPermissionTable: FC<AccessKeyPermissionTableProps> = ({
  permissions,
  usedPermissions = [],
}) => {
  const { seeMoreOptions } = useIntlayer('access-key-permissions');
  const {
    categoryLabels,
    actionLabels,
    getResourceLabel,
    getResourceInformation,
  } = usePermissionLabels();
  const { sections } = useSidebarSections();
  const [isShowingAll, setIsShowingAll] = useState(false);
  const grants = (useWatch({ name: 'grants' }) ?? {}) as Partial<
    Record<string, boolean>
  >;

  const categories = groupPermissions(permissions);
  const hiddenCategories = categories.filter(
    ({ sidebarSection, resources }) =>
      sidebarSection &&
      !sections[sidebarSection] &&
      !resources.some((resource) =>
        Object.values(resource.permissions).some((permission) =>
          usedPermissions.includes(permission)
        )
      )
  );
  const displayedCategories = isShowingAll
    ? categories
    : categories.filter((category) => !hiddenCategories.includes(category));
  const hiddenGrants = hiddenCategories
    .flatMap(({ resources }) => resources)
    .flatMap((resource) => Object.values(resource.permissions))
    .filter((permission) => grants[permission]);

  return (
    <div className="flex flex-col gap-3">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="text-xs text-neutral">
            <td className="w-2/5" />
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action} scope="col" className="pb-1 font-medium">
                {actionLabels[action]}
              </th>
            ))}
          </tr>
        </thead>
        {displayedCategories.map(({ id, resources }) => (
          <tbody key={id}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={PERMISSION_ACTIONS.length + 1}
                className="border-t border-neutral/20 pt-3 pb-1 text-start text-xs font-medium text-neutral"
              >
                {categoryLabels[id]}
              </th>
            </tr>
            {resources.map(({ resource, permissions: resourcePermissions }) => {
              const information = getResourceInformation(resource);

              return (
                <tr key={resource} className="last:[&>*]:pb-3">
                  <th scope="row" className="py-1.5 text-start font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      {getResourceLabel(resource)}
                      {information && (
                        <ResourceInformation information={information} />
                      )}
                    </span>
                  </th>
                  {PERMISSION_ACTIONS.map((action) => {
                    const permission = resourcePermissions[action];

                    return (
                      <td key={action} className="py-1.5">
                        {permission && (
                          <FormCheckbox
                            name={`grants.${permission}`}
                            aria-label={`${getResourceLabel(resource)}: ${actionLabels[action]}`}
                            layoutClassName="items-center p-0"
                            showErrorMessage={false}
                            color="text"
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>

      {hiddenCategories.length > 0 && (
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="link"
            color="neutral"
            size="sm"
            className="px-0"
            IconRight={isShowingAll ? ChevronUp : ChevronDown}
            aria-expanded={isShowingAll}
            label={seeMoreOptions(isShowingAll).value}
            onClick={() => setIsShowingAll((previous) => !previous)}
          >
            {seeMoreOptions(isShowingAll)}
          </Button>
          {!isShowingAll && hiddenGrants.length > 0 && (
            <AccessKeyGrants
              grants={hiddenGrants}
              className="text-xs text-neutral"
            />
          )}
        </div>
      )}
    </div>
  );
};
