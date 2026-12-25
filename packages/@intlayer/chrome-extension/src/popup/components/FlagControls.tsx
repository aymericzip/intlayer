import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { Button } from '@intlayer/design-system/button';
import { App_Dashboard_Flags_Path } from '@intlayer/design-system/routes';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useState } from 'preact/hooks';
import type { FlagValue } from '../../features/forcedArm';
import { getStudioAPI } from '../../features/studioAPI';
import { useStudioData } from '../../features/useStudioData';
import { FeatureRow } from './FeatureRow';
import { PANEL_SELECT_CLASS_NAME } from './panelSelect';
import type { StudioFeatureProps } from './studioFeatureProps';

/** Key of a flag and the control of its value. */
const FlagControl: FunctionComponent<{
  flag: FlagAPI;
  isDisabled: boolean;
  onChange: (value: FlagValue) => void;
}> = ({ flag: { key, type, value, values, rules }, isDisabled, onChange }) => {
  const { flags: content } = useIntlayer('site-features');

  return (
    <li className="flex items-center justify-between gap-3">
      <span className="flex min-w-0 flex-col text-xs">
        <bdi dir="ltr" className="truncate font-mono text-text" title={key}>
          {key}
        </bdi>
        {Boolean(rules?.length) && (
          <span className="text-muted-foreground">
            {content.rules({ count: rules?.length ?? 0 })}
          </span>
        )}
      </span>
      {type === 'boolean' ? (
        <SwitchSelector<boolean>
          aria-label={key}
          size="xs"
          className="shrink-0"
          disabled={isDisabled}
          value={value === true}
          choices={[
            { content: content.off, value: false },
            { content: content.on, value: true },
          ]}
          onChange={onChange}
        />
      ) : (
        <select
          aria-label={key}
          dir="ltr"
          className={PANEL_SELECT_CLASS_NAME}
          disabled={isDisabled}
          value={String(value)}
          onChange={({ currentTarget }) => onChange(currentTarget.value)}
        >
          {values?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </li>
  );
};

/** Feature flags of the site, changed from the panel as in Studio. */
export const FlagControls: FunctionComponent<StudioFeatureProps> = ({
  backendUrl,
  studioUrl,
  scope,
  isOpen,
  onOpen,
}) => {
  const { names, flags: content } = useIntlayer('site-features');
  const { state, updateData, reload } = useStudioData('getSiteFlags', {
    backendUrl,
    scope,
    isEnabled: isOpen,
  });
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [hasSaveFailed, setHasSaveFailed] = useState(false);
  /** Production change waiting for its confirmation. */
  const [pendingChange, setPendingChange] = useState<{
    flagKey: string;
    value: FlagValue;
  } | null>(null);
  /** Changes given up, to show the stored values again. */
  const [attempts, setAttempts] = useState(0);
  const isProduction = scope.environmentId === null;

  const { flags, writeToken } =
    state.step === 'ready' ? state.data : { flags: [], writeToken: null };

  const changeValue = async (
    flagKey: string,
    value: FlagValue
  ): Promise<void> => {
    if (!writeToken || savingKey) return;

    setPendingChange(null);
    setSavingKey(flagKey);
    setHasSaveFailed(false);

    try {
      const { data: savedFlag } = await getStudioAPI(
        backendUrl
      ).updateSiteFlagValue(scope, { flagKey, value }, writeToken);
      if (!savedFlag) throw new Error('The flag was not saved');

      updateData((data) => ({
        ...data,
        flags: data.flags.map((flag) =>
          flag.key === flagKey ? { ...flag, ...savedFlag } : flag
        ),
      }));
    } catch {
      setHasSaveFailed(true);
      setAttempts((current) => current + 1);
      // Shows the stored values, with a new token when this one has expired
      reload();
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <FeatureRow
      label={names.flags}
      onTest={isOpen ? reload : onOpen}
      state={state}
      studioUrl={`${studioUrl}${App_Dashboard_Flags_Path}`}
    >
      <p className="m-0 text-xs text-muted-foreground">
        {flags.length === 0
          ? content.empty
          : writeToken
            ? content.note
            : content.readOnly}
      </p>
      {flags.length > 0 && (
        <ul className="m-0 flex max-h-72 list-none flex-col gap-3 overflow-y-auto p-0">
          {flags.map((flag) => (
            <FlagControl
              // Starts over from the stored value after a refused change
              key={`${flag.key}-${flag.value}-${attempts}`}
              flag={flag}
              isDisabled={
                !writeToken || savingKey !== null || pendingChange !== null
              }
              onChange={(value) => {
                if (value === flag.value) return;
                // As in Studio, production values change once confirmed
                if (isProduction) {
                  setPendingChange({ flagKey: flag.key, value });
                  return;
                }
                void changeValue(flag.key, value);
              }}
            />
          ))}
        </ul>
      )}
      {pendingChange && (
        <div
          role="alertdialog"
          aria-labelledby="production-flag-change"
          className="flex flex-col gap-3 rounded-xl border border-text/20 p-3 text-xs text-text"
        >
          <p id="production-flag-change" className="m-0 wrap-break-word">
            {content.confirmProduction({
              flagKey: pendingChange.flagKey,
              value: String(pendingChange.value),
            })}
          </p>
          <div className="flex justify-end gap-2">
            <Button
              label={content.cancel.value}
              variant="outline"
              color="text"
              size="sm"
              roundedSize="full"
              onClick={() => {
                setPendingChange(null);
                setAttempts((current) => current + 1);
              }}
            >
              {content.cancel}
            </Button>
            <Button
              label={content.apply.value}
              color="text"
              size="sm"
              roundedSize="full"
              onClick={() =>
                void changeValue(pendingChange.flagKey, pendingChange.value)
              }
            >
              {content.apply}
            </Button>
          </div>
        </div>
      )}
      {hasSaveFailed && (
        <p role="alert" className="m-0 text-xs text-error">
          {content.saveFailed}
        </p>
      )}
    </FeatureRow>
  );
};
