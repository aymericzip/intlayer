import type {
  FlagAPI,
  FlagRuleAPI,
  UpdateFlagRulesBody,
} from '@intlayer/backend-contract/flag';
import { useUpdateFlagRules } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { RightDrawer } from '@intlayer/design-system/right-drawer';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FlagValueControl } from '#components/Flags/FlagValueControl';
import { WizardField } from './ExperimentWizard/WizardField';
import {
  compactAudience,
  FlagAudienceFields,
  type RuleAudience,
} from './FlagAudienceFields';

/** Rule being edited: experiment rules keep their slot but are read only. */
type EditableRule =
  | { kind: 'target'; when: RuleAudience; value: FlagAPI['value'] }
  | {
      kind: 'rollout';
      when: RuleAudience;
      percentage: number;
      value: FlagAPI['value'];
    }
  | { kind: 'experiment'; experimentKey: string };

/** Rules as the drawer edits them. */
export const toEditableRules = (rules: FlagRuleAPI[] = []): EditableRule[] =>
  rules.map((rule) =>
    rule.kind === 'experiment'
      ? { kind: 'experiment', experimentKey: rule.experimentKey }
      : rule.kind === 'rollout'
        ? {
            kind: 'rollout',
            when: { ...rule.when },
            percentage: rule.percentage,
            value: rule.value,
          }
        : { kind: 'target', when: { ...rule.when }, value: rule.value }
  );

/** Body of the backend: experiment rules are managed by the experiment. */
export const toRulesBody = (
  rules: EditableRule[]
): UpdateFlagRulesBody['rules'] =>
  rules.flatMap((rule): UpdateFlagRulesBody['rules'] => {
    if (rule.kind === 'experiment') return [];

    const when = compactAudience(rule.when);

    return rule.kind === 'target'
      ? [{ kind: 'target', when, value: rule.value }]
      : [
          {
            kind: 'rollout',
            percentage: rule.percentage,
            value: rule.value,
            ...(Object.keys(when).length > 0 && { when }),
          },
        ];
  });

type FlagRulesDrawerProps = {
  flag: FlagAPI;
  canWrite: boolean;
  onClose: () => void;
};

/** Side panel editing the targeting and rollout rules of a flag. */
export const FlagRulesDrawer: FC<FlagRulesDrawerProps> = ({
  flag,
  canWrite,
  onClose,
}) => {
  const { flagRules } = useIntlayer('experiments-dashboard');
  const updateFlagRules = useUpdateFlagRules();
  const [rules, setRules] = useState(() => toEditableRules(flag.rules));

  const updateRule = (index: number, rule: EditableRule) =>
    setRules(
      rules.map((current, ruleIndex) => (ruleIndex === index ? rule : current))
    );

  const moveRule = (index: number, offset: -1 | 1) => {
    const target = index + offset;

    if (target < 0 || target >= rules.length) return;

    const next = [...rules];
    const [moved] = next.splice(index, 1);

    if (moved) next.splice(target, 0, moved);
    setRules(next);
  };

  const defaultValue =
    flag.type === 'boolean' ? true : (flag.values?.[0] ?? '');

  const save = () =>
    updateFlagRules.mutate(
      { flagKey: flag.key, rules: toRulesBody(rules) },
      { onSuccess: onClose }
    );

  return (
    <RightDrawer
      identifier={`flag-rules-${flag.key}`}
      isOpen
      onClose={onClose}
      title={flagRules.drawerTitle({ key: flag.key })}
      footer={
        canWrite ? (
          <div className="flex items-center gap-3 p-4">
            <Button
              color="text"
              label={flagRules.save.value}
              isLoading={updateFlagRules.isPending}
              disabled={rules.some(
                (rule) =>
                  rule.kind === 'rollout' &&
                  !(rule.percentage >= 0 && rule.percentage <= 100)
              )}
              onClick={save}
            >
              {flagRules.save}
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4 p-4">
        <p className="text-sm text-neutral">{flagRules.order}</p>

        {rules.map((rule, index) => (
          <Container
            // Rules have no stable id while they are edited
            // oxlint-disable-next-line react/no-array-index-key -- rows are edited in place
            key={index}
            roundedSize="2xl"
            border
            borderColor="neutral"
            padding="md"
            gap="md"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {index + 1}. {flagRules.kinds[rule.kind]}
              </span>
              {canWrite && rule.kind !== 'experiment' && (
                <span className="flex items-center">
                  <Button
                    variant="hoverable"
                    color="text"
                    size="icon-sm"
                    Icon={ArrowUp}
                    label={flagRules.moveUp.value}
                    disabled={index === 0}
                    onClick={() => moveRule(index, -1)}
                  />
                  <Button
                    variant="hoverable"
                    color="text"
                    size="icon-sm"
                    Icon={ArrowDown}
                    label={flagRules.moveDown.value}
                    disabled={index === rules.length - 1}
                    onClick={() => moveRule(index, 1)}
                  />
                  <Button
                    variant="hoverable"
                    color="text"
                    className="hover:text-error"
                    size="icon-sm"
                    Icon={Trash2}
                    label={flagRules.remove.value}
                    onClick={() =>
                      setRules(
                        rules.filter((_, ruleIndex) => ruleIndex !== index)
                      )
                    }
                  />
                </span>
              )}
            </div>

            {rule.kind === 'experiment' ? (
              <p className="text-sm text-neutral">
                <code dir="ltr">{rule.experimentKey}</code>
                {' · '}
                {flagRules.experimentManaged}
              </p>
            ) : (
              <>
                {rule.kind === 'rollout' && (
                  <WizardField label={flagRules.percentage}>
                    {(controlId) => (
                      <Input
                        id={controlId}
                        name={`rule-${index}-percentage`}
                        type="number"
                        min={0}
                        max={100}
                        disabled={!canWrite}
                        value={rule.percentage}
                        onChange={(event) =>
                          updateRule(index, {
                            ...rule,
                            percentage: Number(event.target.value),
                          })
                        }
                      />
                    )}
                  </WizardField>
                )}
                <fieldset disabled={!canWrite} className="contents">
                  <FlagAudienceFields
                    name={`rule-${index}`}
                    audience={rule.when}
                    onChange={(when) => updateRule(index, { ...rule, when })}
                  />
                </fieldset>
                <div className="flex items-center gap-3 text-sm">
                  <span>{flagRules.serves}</span>
                  <FlagValueControl
                    flag={flag}
                    value={rule.value}
                    disabled={!canWrite}
                    onChange={(value) => updateRule(index, { ...rule, value })}
                  />
                </div>
              </>
            )}
          </Container>
        ))}

        {canWrite && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              color="text"
              Icon={Plus}
              label={flagRules.addTarget.value}
              onClick={() =>
                setRules([
                  ...rules,
                  { kind: 'target', when: {}, value: defaultValue },
                ])
              }
            >
              {flagRules.addTarget}
            </Button>
            <Button
              variant="outline"
              color="text"
              Icon={Plus}
              label={flagRules.addRollout.value}
              onClick={() =>
                setRules([
                  ...rules,
                  {
                    kind: 'rollout',
                    when: {},
                    percentage: 10,
                    value: defaultValue,
                  },
                ])
              }
            >
              {flagRules.addRollout}
            </Button>
          </div>
        )}
      </div>
    </RightDrawer>
  );
};
