import type { AICreditBalance } from '@intlayer/backend-contract/ai';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Badge } from '@intlayer/design-system/badge';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Which AI key the listed usage ran on. */
export type AIModelUsageKeyFilter = 'all' | 'own' | 'intlayer';

type AIModelUsageListProps = {
  balance: AICreditBalance;
  /** Restricts the list to one key. Defaults to `all`. */
  keyFilter?: AIModelUsageKeyFilter;
};

/**
 * Tokens consumed this month per provider and model, the organization's own
 * AI key included. Renders nothing when there is no matching usage.
 */
export const AIModelUsageList: FC<AIModelUsageListProps> = ({
  balance,
  keyFilter = 'all',
}) => {
  const { title, ownKey, intlayerKey, unknown, tokens, requests } =
    useIntlayer('ai-model-usage');

  const modelUsages = balance.usageByModel.filter(
    (modelUsage) =>
      keyFilter === 'all' || modelUsage.isOwnKey === (keyFilter === 'own')
  );

  if (modelUsages.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-sm font-medium text-text">{title}</h4>
      <ul className="flex flex-col gap-3">
        {modelUsages.map((modelUsage) => (
          <li
            key={`${modelUsage.provider}-${modelUsage.model}-${modelUsage.isOwnKey}`}
            className="flex flex-col gap-1 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate font-mono text-text" dir="ltr">
                {modelUsage.provider ?? unknown}
                {' / '}
                {modelUsage.model ?? unknown}
              </span>
              <Badge
                variant="outline"
                color={modelUsage.isOwnKey ? 'text' : 'neutral'}
                className="shrink-0"
              >
                {modelUsage.isOwnKey ? ownKey : intlayerKey}
              </Badge>
            </div>
            <span className="text-neutral">
              {tokens({ count: <AnimatedNumber value={modelUsage.tokens} /> })}
              {' · '}
              {requests({
                count: <AnimatedNumber value={modelUsage.requestCount} />,
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
