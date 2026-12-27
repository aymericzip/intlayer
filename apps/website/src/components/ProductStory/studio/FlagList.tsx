import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { ChevronsUpDown, Eye, Flag } from '@intlayer/design-system/icons';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  FLAG_KEYS,
  type FlagKey,
  type FlagValues,
  getFlagValue,
  PHONE_HIDDEN_FLAG,
  SAMPLE_FLAGS,
  STORY_FLAG_KEY,
} from './flagSample';

const ROW_GRID =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_5rem]';

type FlagListProps = {
  /** Whether the row of the story is the one being changed. */
  isActive: boolean;
  values: FlagValues;
  /** Number of rules of the flag of the story. */
  ruleCount: number;
  onChange: (flagKey: FlagKey, value: boolean | string) => void;
  /** Opens the rules of the flag of the story. */
  onOpenRules: () => void;
  /** Opens the shop using the flags. */
  onOpenShop: () => void;
};

/** Feature flags of the project, with their value and their rules. */
export const FlagList: FC<FlagListProps> = ({
  isActive,
  values,
  ruleCount,
  onChange,
  onOpenRules,
  onOpenShop,
}) => {
  const { locale } = useLocale();
  const {
    flagsTitle,
    openShop,
    environment,
    keyColumn,
    valueColumn,
    rulesColumn,
    updatedColumn,
    noRule,
    onLabel,
    offLabel,
    flagDescriptions,
  } = useIntlayer('flags-studio');
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 md:px-6">
      <div className="flex h-14 shrink-0 items-center justify-between md:h-16">
        <span className="text-lg font-medium">{flagsTitle}</span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-2 rounded-lg border border-neutral/20 px-3 py-1 text-xs">
            <span className="size-1.5 rounded-full bg-success" />
            {environment}
          </span>
          <Button
            label={openShop.value}
            Icon={Eye}
            variant="outline"
            color="text"
            size="sm"
            onClick={onOpenShop}
          >
            {openShop}
          </Button>
        </span>
      </div>
      <Container
        roundedSize="lg"
        background="none"
        border
        className="overflow-hidden border-neutral/20"
      >
        <div
          className={cn(ROW_GRID, 'h-8 text-xs text-muted-foreground md:h-10')}
        >
          <span>{keyColumn}</span>
          <span>{valueColumn}</span>
          <span className="max-md:hidden">{rulesColumn}</span>
          <span className="hidden md:block">{updatedColumn}</span>
        </div>
        {FLAG_KEYS.map((key) => {
          const { updatedAt, ...flag } = SAMPLE_FLAGS[key];
          const isStoryFlag = key === STORY_FLAG_KEY;
          const value = getFlagValue(key, values);
          const flagRuleCount = isStoryFlag ? ruleCount : flag.ruleCount;
          const rules = flagRuleCount === 0 ? noRule : flagRuleCount;

          return (
            <div
              key={key}
              className={cn(
                ROW_GRID,
                'h-13 border-t border-neutral/20 transition-colors duration-300 md:h-16',
                isActive && isStoryFlag && 'bg-text/10',
                key === PHONE_HIDDEN_FLAG && 'max-md:hidden'
              )}
            >
              <span className="flex min-w-0 gap-2.5">
                <Flag className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-mono text-xs md:text-sm">
                    {key}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {flagDescriptions[key]}
                  </span>
                </span>
              </span>
              {typeof value === 'boolean' ? (
                <SwitchSelector
                  size="xs"
                  aria-label={key}
                  value={value}
                  choices={[
                    { content: offLabel.value, value: false },
                    { content: onLabel.value, value: true },
                  ]}
                  onChange={(nextValue: boolean) => onChange(key, nextValue)}
                />
              ) : (
                <span className="relative flex w-28 items-center">
                  <select
                    aria-label={key}
                    value={value}
                    onChange={({ target }) => onChange(key, target.value)}
                    className="h-8 w-full cursor-pointer appearance-none rounded-lg bg-neutral/10 ps-3 pe-7 text-xs transition-colors hover:bg-neutral/20"
                  >
                    {'choices' in flag &&
                      flag.choices.map((choice) => (
                        <option key={choice} value={choice}>
                          {choice}
                        </option>
                      ))}
                  </select>
                  <ChevronsUpDown className="pointer-events-none absolute inset-e-2.5 size-3.5 text-muted-foreground" />
                </span>
              )}
              {isStoryFlag ? (
                <button
                  type="button"
                  onClick={onOpenRules}
                  className={cn(
                    'w-fit cursor-pointer text-start text-xs tabular-nums underline decoration-neutral/50 underline-offset-4 hover:decoration-current max-md:hidden',
                    flagRuleCount === 0 && 'text-muted-foreground'
                  )}
                >
                  {rules}
                </button>
              ) : (
                <span
                  className={cn(
                    'text-xs tabular-nums max-md:hidden',
                    flagRuleCount === 0 && 'text-muted-foreground'
                  )}
                >
                  {rules}
                </span>
              )}
              <span className="hidden text-xs text-muted-foreground md:block">
                {dateFormat.format(new Date(updatedAt))}
              </span>
            </div>
          );
        })}
      </Container>
    </div>
  );
};
