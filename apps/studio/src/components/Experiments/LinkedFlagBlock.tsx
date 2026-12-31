import {
  useCreateContentFlag,
  useGetExperiments,
  useGetFlags,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  FlaskConical,
  SlidersHorizontal,
  ToggleRight,
} from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import {
  App_Dashboard_Flags_Path,
  getAppExperimentRoute,
} from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PermissionButton } from '#components/Database/PermissionButton';
import { Link } from '#components/Link/Link';
import { canWriteExperiments } from './ExperimentLayout';
import { ExperimentCreationModal } from './ExperimentWizard/ExperimentCreationModal';
import { FlagRulesDrawer } from './FlagRulesDrawer';

type LinkedFlagBlockProps = {
  target: { type: 'dictionary' | 'table'; name: string };
  /** Named variants of the target: a content flag needs at least one. */
  variantNames: string[];
  /** Layout of the block in its page (borders, padding). */
  className?: string;
};

/**
 * "Variants driven by" block of a dictionary or a table: the flag that picks
 * the variant, its rules and running experiment, or a button to create one.
 */
export const LinkedFlagBlock: FC<LinkedFlagBlockProps> = ({
  target,
  variantNames,
  className,
}) => {
  const { linkedFlag } = useIntlayer('experiments-dashboard');
  const { session } = useSession();
  const flagsQuery = useGetFlags();
  const experimentsQuery = useGetExperiments();
  const createContentFlag = useCreateContentFlag();
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isCreationOpen, setIsCreationOpen] = useState(false);

  const permissions = session?.permissions ?? [];
  const canWriteFlags = permissions.includes('flag:write');
  const bindingKey = target.type === 'dictionary' ? 'dictionaries' : 'tables';
  const flag = flagsQuery.data?.data?.find((candidate) =>
    candidate.content?.[bindingKey].includes(target.name)
  );
  const runningExperiment = flag
    ? experimentsQuery.data?.data?.find(
        (experiment) =>
          experiment.flagKey === flag.key && experiment.status === 'running'
      )
    : undefined;

  if (flagsQuery.isPending || flagsQuery.isError) return null;

  if (!flag) {
    const hasVariants = variantNames.length > 0;

    return (
      <section
        aria-label={linkedFlag.title.value}
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 text-sm',
          className
        )}
      >
        <p className="text-neutral">{linkedFlag.none}</p>
        <PermissionButton
          permission="flag:write"
          hint={
            hasVariants
              ? linkedFlag.driveHint.value
              : linkedFlag.needVariant.value
          }
          variant="outline"
          color="text"
          size="sm"
          Icon={ToggleRight}
          label={linkedFlag.drive.value}
          disabled={!hasVariants}
          isLoading={createContentFlag.isPending}
          onClick={() => createContentFlag.mutate({ target })}
        >
          {linkedFlag.drive}
        </PermissionButton>
      </section>
    );
  }

  const ruleCount = flag.rules?.length ?? 0;

  return (
    <section
      aria-label={linkedFlag.title.value}
      className={cn(
        'flex flex-wrap items-center gap-x-6 gap-y-2 text-sm',
        className
      )}
    >
      <span className="flex items-center gap-2">
        <span className="text-neutral">{linkedFlag.title}</span>
        <Link
          to={App_Dashboard_Flags_Path}
          label={flag.key}
          color="text"
          variant="hoverable"
        >
          <code dir="ltr">{flag.key}</code>
        </Link>
        <Tag color="neutral" size="xs">
          {flag.kind === 'content' ? linkedFlag.content : linkedFlag.code}
        </Tag>
      </span>
      <span>
        <span className="text-neutral">{linkedFlag.value}: </span>
        <code dir="ltr">{String(flag.value)}</code>
      </span>
      <span className="flex items-center gap-1">
        <span className="text-neutral">{linkedFlag.rules}: </span>
        {ruleCount}
        <PopoverHint hint={linkedFlag.editRules.value}>
          <Button
            variant="hoverable"
            color="text"
            size="icon-sm"
            Icon={SlidersHorizontal}
            label={linkedFlag.editRules.value}
            onClick={() => setIsRulesOpen(true)}
          />
        </PopoverHint>
      </span>
      {runningExperiment ? (
        <Link
          to={getAppExperimentRoute(runningExperiment.key)}
          label={runningExperiment.name}
          color="text"
          variant="hoverable"
          className="ms-auto"
        >
          <FlaskConical className="size-4" aria-hidden />
          {linkedFlag.experimentRunning({ name: runningExperiment.name })}
        </Link>
      ) : (
        canWriteExperiments(permissions) && (
          <>
            <Button
              variant="outline"
              color="text"
              size="sm"
              Icon={FlaskConical}
              label={linkedFlag.test.value}
              className="ms-auto"
              onClick={() => setIsCreationOpen(true)}
            >
              {linkedFlag.test}
            </Button>
            <ExperimentCreationModal
              isOpen={isCreationOpen}
              onClose={() => setIsCreationOpen(false)}
              initialFlagKey={flag.key}
            />
          </>
        )
      )}

      {isRulesOpen && (
        <FlagRulesDrawer
          flag={flag}
          canWrite={canWriteFlags}
          onClose={() => setIsRulesOpen(false)}
        />
      )}
    </section>
  );
};
