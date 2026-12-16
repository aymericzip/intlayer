import { useSelectEnvironment, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { Tag } from '@intlayer/design-system/tag';
import { ChevronsUpDown } from 'lucide-react';
import type { ComponentProps, FC } from 'react';
import { useIntlayer } from 'react-intlayer';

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
  const { environmentTrigger, switchEnvironment, defaultEnv, productionEnv } =
    useIntlayer('dashboard-navbar');

  const { project, environment } = session ?? {};

  const environments = project?.environments ?? [];

  if (environments.length <= 1) return null;

  const otherEnvironments = environments.filter(
    ({ id }) => id !== environment?.id
  );

  return (
    <DropDown identifier="environment-dropdown">
      <DropDown.Trigger
        identifier="environment-dropdown"
        label={environmentTrigger.label.value}
        variant="hoverable"
        color="text"
        className="text-text/70"
        IconRight={ChevronsUpDown}
      >
        <span className="flex items-center gap-1.5">
          {environment?.name ?? productionEnv.value}

          {environment?.isDefault && (
            <Tag size="sm" color="neutral">
              {defaultEnv}
            </Tag>
          )}
        </span>
      </DropDown.Trigger>

      <DropDown.Panel isFocusable {...props} identifier="environment-dropdown">
        <Container
          padding="lg"
          transparency="none"
          roundedSize="2xl"
          className="gap-2 border border-text/10"
        >
          <div className="flex flex-col gap-3">
            <span className="text-sm font-bold">{switchEnvironment}</span>
            {otherEnvironments.map(({ id, name, isDefault }) => (
              <Button
                key={id}
                variant="outline"
                color="text"
                label={name}
                onClick={() => selectEnvironment(id)}
                disabled={isSelectingEnvironment}
                isLoading={
                  isSelectingEnvironment && selectedEnvironmentId === id
                }
              >
                <span className="flex items-center gap-2">
                  {name}
                  {isDefault && (
                    <span className="rounded bg-text/10 px-1 py-0.5 text-xs">
                      {defaultEnv}
                    </span>
                  )}
                </span>
              </Button>
            ))}
          </div>
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
