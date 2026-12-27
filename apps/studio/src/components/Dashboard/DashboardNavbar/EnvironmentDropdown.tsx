import { useSelectEnvironment, useSession } from '@intlayer/design-system/api';
import { DropDown } from '@intlayer/design-system/drop-down';
import { ChevronsUpDown } from '@intlayer/design-system/icons';
import type { ComponentProps, FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { focusSelectorMenu } from './focusSelectorMenu';
import { SelectorMenu } from './SelectorMenu';

type EnvironmentDropdownProps = Partial<
  ComponentProps<typeof DropDown.Panel>
> & {
  align?: 'start' | 'end';
};

export const EnvironmentDropdown: FC<EnvironmentDropdownProps> = (props) => {
  const { session } = useSession();
  const {
    mutate: selectEnvironment,
    isPending: isSelectingEnvironment,
    variables: selectedEnvironmentId,
  } = useSelectEnvironment();
  const {
    environmentTrigger,
    switchEnvironment,
    defaultEnv,
    productionEnv,
    searchEnvironment,
    noEnvironmentFound,
  } = useIntlayer('dashboard-navbar');

  const { project, environment } = session ?? {};

  const allowedEnvironmentIds = session?.allowedEnvironmentIds;
  const environments = (project?.environments ?? []).filter(
    ({ id, isDefault }) =>
      !allowedEnvironmentIds ||
      // Production is stored as `null`
      allowedEnvironmentIds.includes(isDefault ? null : String(id))
  );

  // A single environment leaves nothing to switch to
  if (environments.length <= 1) return null;

  const environmentName = environment?.name ?? productionEnv.value;

  return (
    <DropDown identifier="environment-dropdown">
      <DropDown.Trigger
        identifier="environment-dropdown"
        onClick={focusSelectorMenu}
        label={environmentTrigger.label.value}
        variant="hoverable"
        color="text"
        size="custom"
        textAlign="left"
        className="min-h-8 max-w-44 gap-1.5 rounded-lg! bg-transparent! px-2.5! py-1! text-sm font-medium transition-colors hover:bg-text/10!"
        IconRight={ChevronsUpDown}
        iconClassName="ms-1 size-3.5 opacity-70"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full bg-success" />
          <span className="truncate">{environmentName}</span>
        </span>
      </DropDown.Trigger>

      <DropDown.Panel isFocusable {...props} identifier="environment-dropdown">
        <SelectorMenu
          title={switchEnvironment}
          items={environments.map(({ id, name, isDefault }) => ({
            id: String(id),
            name,
            icon: <span className="size-2 shrink-0 rounded-full bg-success" />,
            badge: isDefault && (
              <span className="rounded bg-text/10 px-1 py-0.5 text-xs">
                {defaultEnv}
              </span>
            ),
          }))}
          selectedId={environment ? String(environment.id) : undefined}
          pendingId={
            isSelectingEnvironment ? String(selectedEnvironmentId) : undefined
          }
          onSelect={selectEnvironment}
          search={{
            placeholder: searchEnvironment.value,
            emptyMessage: noEnvironmentFound,
          }}
        />
      </DropDown.Panel>
    </DropDown>
  );
};
