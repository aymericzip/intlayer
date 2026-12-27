import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Check, Pencil, X } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { AiProviders } from '@intlayer/types/config';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { ProjectOwnAIKeyState } from './AIUsageSections';

/** Number of trailing key characters left visible once masked. */
const VISIBLE_KEY_SUFFIX_LENGTH = 4;

/**
 * Hides an API key behind asterisks, keeping only its last characters.
 * The session key is already masked server-side; this never shows its prefix.
 */
export const maskAPIKey = (apiKey: string): string =>
  `********${apiKey.length > 12 ? apiKey.slice(-VISIBLE_KEY_SUFFIX_LENGTH) : ''}`;

type DetailRowProps = {
  label: ReactNode;
  children: ReactNode;
};

const DetailRow: FC<DetailRowProps> = ({ label, children }) => (
  <div className="flex min-h-11 items-center justify-between gap-4 py-1.5 text-sm">
    <dt className="shrink-0 text-neutral">{label}</dt>
    <dd className="flex min-w-0 items-center justify-end gap-1 text-text">
      {children}
    </dd>
  </div>
);

type ModelFieldProps = {
  model: string;
  ownAIKey: ProjectOwnAIKeyState;
};

/** Model of the own key, edited in place by who can change the project. */
const ModelField: FC<ModelFieldProps> = ({ model, ownAIKey }) => {
  const { defaultModel, editModel, saveModel, cancel } = useIntlayer(
    'ai-configuration-details'
  );
  // `null` while the model is only displayed
  const [draft, setDraft] = useState<string | null>(null);
  const close = () => setDraft(null);

  if (draft === null) {
    return (
      <>
        <bdi dir="ltr" className="truncate">
          {model || defaultModel}
        </bdi>
        {ownAIKey.hasOwnKey && ownAIKey.canToggleOwnKey && (
          <Button
            variant="hoverable"
            color="text"
            size="icon-sm"
            Icon={Pencil}
            label={editModel.value}
            onClick={() => setDraft(model)}
          />
        )}
      </>
    );
  }

  return (
    <form
      className="flex min-w-0 items-center gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        ownAIKey.setModel(draft, close);
      }}
    >
      <Input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- opened by the user
        autoFocus
        size="sm"
        className="w-56 max-w-full"
        dir="ltr"
        autoComplete="off"
        spellCheck={false}
        aria-label={editModel.value}
        placeholder={defaultModel.value}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          close();
        }}
      />
      <Button
        type="submit"
        variant="hoverable"
        color="text"
        size="icon-sm"
        Icon={Check}
        label={saveModel.value}
        isLoading={ownAIKey.isUpdating}
        disabled={draft.trim() === model}
      />
      <Button
        type="button"
        variant="hoverable"
        color="text"
        size="icon-sm"
        Icon={X}
        label={cancel.value}
        onClick={close}
      />
    </form>
  );
};

type AIConfigurationDetailsProps = {
  ownAIKey: ProjectOwnAIKeyState;
};

/**
 * AI configuration of the session project: provider, model, masked API key
 * and, for OpenRouter, its base URL. Falls back to Intlayer's default key.
 */
export const AIConfigurationDetails: FC<AIConfigurationDetailsProps> = ({
  ownAIKey,
}) => {
  const { session } = useSession();
  const {
    provider,
    model,
    apiKey,
    baseURL,
    openRouter,
    intlayerDefault,
    notSet,
  } = useIntlayer('ai-configuration-details');

  const aiConfiguration = session?.project?.configuration?.ai;
  const isOpenRouter = aiConfiguration?.provider === AiProviders.OPENROUTER;
  const hasOwnKey = Boolean(aiConfiguration?.apiKey);

  const providerLabel = isOpenRouter
    ? openRouter
    : (aiConfiguration?.provider ?? intlayerDefault);

  return (
    <dl className="flex flex-col divide-y divide-neutral/20">
      <DetailRow label={provider}>{providerLabel}</DetailRow>
      <DetailRow label={model}>
        <ModelField model={aiConfiguration?.model ?? ''} ownAIKey={ownAIKey} />
      </DetailRow>
      <DetailRow label={apiKey}>
        {hasOwnKey ? (
          <span dir="ltr" className="font-mono">
            {maskAPIKey(aiConfiguration?.apiKey ?? '')}
          </span>
        ) : (
          notSet
        )}
      </DetailRow>
      {isOpenRouter && aiConfiguration?.baseURL && (
        <DetailRow label={baseURL}>
          <bdi dir="ltr" className="truncate">
            {aiConfiguration.baseURL}
          </bdi>
        </DetailRow>
      )}
    </dl>
  );
};
