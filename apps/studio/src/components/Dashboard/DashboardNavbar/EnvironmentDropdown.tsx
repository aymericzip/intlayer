import { useSelectEnvironment, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { cn } from '@intlayer/design-system/utils';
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

  if (!environment && environments.length === 0) return null;

  const environmentName = environment?.name ?? productionEnv.value;
  const otherEnvironments = environments.filter(
    ({ id }) => id !== environment?.id
  );

  const pillClassName =
    'min-h-8 max-w-44 gap-1.5 rounded-lg! bg-transparent! px-2.5! py-1! text-sm font-medium transition-colors hover:bg-text/10!';

  const pillContent = (
    <span className="flex min-w-0 items-center gap-1.5">
      <span className="size-2 shrink-0 rounded-full bg-success" />
      <span className="truncate">{environmentName}</span>
    </span>
  );

  if (otherEnvironments.length === 0) {
    return (
      <span
        className={cn(
          'inline-flex cursor-default items-center text-text',
          pillClassName
        )}
      >
        {pillContent}
      </span>
    );
  }

  return (
    <DropDown identifier="environment-dropdown">
      <DropDown.Trigger
        identifier="environment-dropdown"
        label={environmentTrigger.label.value}
        variant="hoverable"
        color="text"
        size="custom"
        textAlign="left"
        className={pillClassName}
        IconRight={ChevronsUpDown}
        iconClassName="ms-1 size-3.5 opacity-70"
      >
        {pillContent}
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
