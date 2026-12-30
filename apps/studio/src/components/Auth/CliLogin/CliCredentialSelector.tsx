import { getIntlayerAPI } from '@intlayer/api';
import type { CliSessionScope } from '@intlayer/backend-contract/cliSessionToken';
import type { OAuth2AccessAPI } from '@intlayer/backend-contract/project';
import { auth } from '@intlayer/config/built';
import { useSession } from '@intlayer/design-system/api';
import { Button, MagneticButton } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { ChevronRight, KeyRound, Plus } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { AccessKeyCreationForm } from '#components/Dashboard/ProjectForm/AccessKey/AccessKeyCreationForm';
import type { ProjectFeature } from '#components/Dashboard/ProjectForm/AccessKey/accessKeyPermissions';
import { Separator } from '../Separator';

/**
 * Appends the flag asking the CLI to load its local configuration into the
 * selected project, when that project has none yet (ex: just created).
 */
const withConfigurationPushFlag = (
  searchParams: URLSearchParams,
  shouldPushConfiguration: boolean
): URLSearchParams => {
  if (shouldPushConfiguration) {
    searchParams.set('pushConfiguration', 'true');
  }

  return searchParams;
};

/**
 * Whether the backend masked the secret of an access key: only its creator,
 * while allowed to manage the project's keys, sees it. A masked key can't be
 * sent to the CLI.
 * The session login stays available to everyone.
 */
const isAccessKeySecretMasked = (accessKey: OAuth2AccessAPI): boolean =>
  accessKey.clientSecret.endsWith('*');

const AccessKeySelector: FC<{
  onSelect: (accessKey: OAuth2AccessAPI) => void;
  features?: readonly ProjectFeature[];
}> = ({ onSelect, features }) => {
  const { session } = useSession();
  const { project } = session ?? {};
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);

  const { title, description, noAccessKeys, createAccessKey, selectThisKey } =
    useIntlayer('access-key-form');

  // The secrets of other members are never sent to this session
  const ownAccessKeys = (project?.oAuth2Access ?? []).filter(
    (accessKey) => String(accessKey.userId) === String(session?.user?.id)
  );

  return (
    <>
      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        title={createAccessKey.label}
      >
        <AccessKeyCreationForm
          features={features}
          onAccessKeyCreated={(response) => {
            if (!response.data) {
              return;
            }
            setIsCreationModalOpen(false);
          }}
        />
      </Modal>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-medium text-text">{title}</h2>
          <p className="text-sm text-neutral">
            {ownAccessKeys.length > 0 ? description : noAccessKeys}
          </p>
        </div>

        {ownAccessKeys.length > 0 && (
          <Container
            padding="none"
            roundedSize="2xl"
            border
            borderColor="neutral"
            className="overflow-hidden"
          >
            <ul className="flex flex-col divide-y divide-neutral/15">
              {ownAccessKeys.map((accessKey) => (
                <li key={String(accessKey.id)}>
                  <button
                    type="button"
                    aria-label={`${selectThisKey.value}: ${accessKey.name}`}
                    disabled={isAccessKeySecretMasked(accessKey)}
                    onClick={() => onSelect(accessKey)}
                    className="group/row flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-start transition-colors hover:bg-text/5 focus-visible:bg-text/10 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                  >
                    <KeyRound
                      className="size-5 shrink-0 text-neutral"
                      aria-hidden
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium text-text">
                        {accessKey.name}
                      </span>
                      <span className="truncate font-mono text-xs text-neutral">
                        <bdi dir="ltr">{accessKey.clientId}</bdi>
                      </span>
                    </span>
                    <span className="flex shrink-0 rtl-mirror-icons">
                      <ChevronRight
                        className="size-5 text-neutral transition-colors group-hover/row:text-text"
                        aria-hidden
                      />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Container>
        )}

        <Button
          isFullWidth
          color="text"
          variant="outline"
          Icon={Plus}
          textAlign="center"
          label={createAccessKey.label.value}
          onClick={() => setIsCreationModalOpen(true)}
        >
          {createAccessKey.text}
        </Button>
      </div>
    </>
  );
};

/** From the narrowest to the widest. */
const SESSION_SCOPES: CliSessionScope[] = ['project', 'organization', 'user'];

const SessionAuthSelector: FC<{
  port: string;
  state?: string;
  backendUrl?: string;
  shouldPushConfiguration: boolean;
}> = ({ port, state, backendUrl, shouldPushConfiguration }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scope, setScope] = useState<CliSessionScope>('organization');
  const { track } = useTracker();

  const { sessionAuthSelector } = useIntlayer('cli-login-flow');

  const handleSessionAuth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const resolvedConfig = {
        auth: { ...auth, backendURL: backendUrl ?? auth.backendURL },
      };

      const result = await getIntlayerAPI(
        {},
        resolvedConfig
      ).oAuth.createCliSessionToken({ scope });
      const { token, expiresAt } = result.data ?? {};

      if (!token || !expiresAt) {
        setError(sessionAuthSelector.error.value);
        return;
      }

      const callbackSearchParams = withConfigurationPushFlag(
        new URLSearchParams({
          sessionToken: token,
          expiresAt: new Date(expiresAt).toISOString(),
          state: state ?? '',
        }),
        shouldPushConfiguration
      );

      track('cli_login_completed');
      window.location.href = `http://localhost:${port}/callback?${callbackSearchParams.toString()}`;
    } catch {
      setError(sessionAuthSelector.error.value);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-medium text-text">{sessionAuthSelector.title}</h2>
        <p className="text-sm text-neutral">
          {sessionAuthSelector.description}
        </p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-text">
          {sessionAuthSelector.scopeLabel}
        </legend>
        <SwitchSelector
          choices={SESSION_SCOPES.map((choice) => ({
            content: sessionAuthSelector.scopes[choice],
            value: choice,
          }))}
          value={scope}
          onChange={setScope}
          shape="squircle"
          size="sm"
          className="self-start"
        />
        <p className="text-sm text-neutral" aria-live="polite">
          {sessionAuthSelector.scopeDescriptions[scope]}
        </p>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <MagneticButton
        isFullWidth
        color="text"
        label={sessionAuthSelector.buttonLabel.value}
        onClick={handleSessionAuth}
        isLoading={isLoading}
      >
        {sessionAuthSelector.buttonText}
      </MagneticButton>
    </div>
  );
};

type CliCredentialSelectorProps = {
  port: string;
  state?: string;
  backendUrl?: string;
  /** Features the CLI detected in the local project */
  features?: readonly ProjectFeature[];
};

/**
 * Last step of the CLI login: a two-week session or an access key. Both send
 * the browser to the local CLI server, which avoids CORS issues.
 */
export const CliCredentialSelector: FC<CliCredentialSelectorProps> = ({
  port,
  state,
  backendUrl,
  features,
}) => {
  const { session } = useSession();
  const { track } = useTracker();
  const projectConfiguration = session?.project?.configuration;
  const shouldPushConfiguration =
    !projectConfiguration || Object.keys(projectConfiguration).length === 0;

  const handleKeySelect = ({ clientId, clientSecret }: OAuth2AccessAPI) => {
    const callbackSearchParams = withConfigurationPushFlag(
      new URLSearchParams({ clientId, clientSecret, state: state ?? '' }),
      shouldPushConfiguration
    );

    track('cli_login_completed');
    window.location.href = `http://localhost:${port}/callback?${callbackSearchParams.toString()}`;
  };

  return (
    <>
      <SessionAuthSelector
        port={port}
        state={state}
        backendUrl={backendUrl}
        shouldPushConfiguration={shouldPushConfiguration}
      />
      <Separator />
      <AccessKeySelector onSelect={handleKeySelect} features={features} />
    </>
  );
};
