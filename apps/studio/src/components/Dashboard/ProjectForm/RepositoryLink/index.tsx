import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import {
  CircleCheck as CheckCircle2,
  Code,
  FileCode,
  FolderSearch,
  Link,
  RotateCcw,
  Search,
  Trash2,
} from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_IDE_Path } from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { SettingsHeader } from '../../SettingsSectionLayout';
import { ConfigPreviewModal } from './ConfigPreviewModal';
import { ConfigSelectionModal } from './ConfigSelectionModal';
import { GitHubAppCard } from './GitHubAppCard';
import { useProjectConfigActions } from './hooks/useProjectConfigActions';
import { useProviderLink } from './hooks/useProviderLink';
import { PROVIDER_NAMES, ProviderLogo } from './providers';
import { ProviderSelector } from './ProviderSelector';
import { RepositoryBranchForm } from './RepositoryBranchForm';
import { RepositoryList } from './RepositoryList';
import type { ConfigPreviewState, DetectedRepository, RepoData } from './types';

type RepositoryLinkProps = {
  /**
   * Pre-selects the provider (the only one offered until "See more options"),
   * and pre-fills the repository search
   */
  detectedRepository?: DetectedRepository;
};

export const RepositoryLink: FC<RepositoryLinkProps> = ({
  detectedRepository,
}) => {
  const content = useIntlayer('repository-link');
  const { track } = useTracker();
  const navigate = useLocalizedNavigate();
  const { session } = useSession();
  const hasProjectWritePermission =
    session?.permissions?.includes('project:write') ?? false;

  const [isRepoListOpen, setIsRepoListOpen] = useState(false);
  const [isConfigSelectionOpen, setIsConfigSelectionOpen] = useState(false);
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false);
  const [isConfigPreviewOpen, setIsConfigPreviewOpen] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState<RepoData | null>(null);
  const [detectedConfigs, setDetectedConfigs] = useState<string[]>([]);
  const [configPreview, setConfigPreview] = useState<ConfigPreviewState | null>(
    null
  );

  const {
    selectedProvider,
    isProviderLinked,
    isLinking,
    isCheckingProvider,
    gitlabInstanceUrl,
    setGitlabInstanceUrl,
    handleProviderSelect,
    handleConnectClick,
  } = useProviderLink({
    initialProvider: detectedRepository?.provider,
    initialGitlabInstanceUrl: detectedRepository?.instanceUrl,
    onProviderResolved: (isLinked) => {
      if (isLinked) setIsRepoListOpen(true);
    },
  });

  const {
    connectedRepository,
    isConnectedToRepo,
    handleDisconnect,
    handleViewCurrentConfig,
    handleRefreshConfig,
    importConfig,
    updateBranch,
    reconnectRepository,
    isUpdatingProjectRepository,
    viewOnlyConfigContent,
    isFetchingConfig,
  } = useProjectConfigActions();

  // The hosted app only answers to the hosted backend
  const isGitHubAppAvailable =
    !IS_SELF_HOSTED &&
    (connectedRepository?.provider ?? selectedProvider) === 'github';

  const handleSelectConfig = (repo: RepoData, configPath: string) =>
    importConfig(repo, configPath, {
      onConfigFetched: (preview) => {
        setConfigPreview(preview);
        setIsRepoListOpen(false);
        setIsConfigSelectionOpen(false);
        setIsConfigPreviewOpen(true);
      },
      onConfigSaved: () => {
        setIsRepoListOpen(false);
        setIsConfigSelectionOpen(false);
      },
    });

  return (
    <div className="flex flex-col gap-6">
      <SettingsHeader title={content.title} />

      {/* Already Connected to a Repository */}
      {isConnectedToRepo && connectedRepository && (
        <Container
          roundedSize="2xl"
          border={true}
          borderColor="neutral"
          className="flex flex-col gap-4 px-6 py-4"
        >
          <div className="flex items-center gap-4">
            <div className="flex aspect-square size-12 items-center justify-center rounded-full">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="flex-1 space-y-1">
              <h5 className="font-semibold">{content.status?.connectedTo}</h5>
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1">
                  <ProviderLogo
                    provider={connectedRepository.provider}
                    className="size-4 [&_path]:fill-text/60!"
                  />
                  <span className="text-xs text-neutral">
                    {PROVIDER_NAMES[connectedRepository.provider]}
                  </span>
                </span>
                <a
                  href={connectedRepository.url || undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline"
                >
                  {connectedRepository.owner}/{connectedRepository.repository}
                </a>
                <span className="rounded bg-text/10 px-2 py-0.5 text-xs">
                  {connectedRepository.configFilePath}
                </span>
              </div>
            </div>
          </div>

          <RepositoryBranchForm
            // Starts over from the saved branch
            key={connectedRepository.branch}
            branch={connectedRepository.branch}
            onSave={updateBranch}
            disabled={!hasProjectWritePermission}
          />

          <ConfirmModal
            isOpen={isDisconnectModalOpen}
            onClose={() => setIsDisconnectModalOpen(false)}
            onConfirm={() => {
              handleDisconnect();
              setIsDisconnectModalOpen(false);
            }}
            title={content.actions.disconnectTitle}
            description={content.actions.disconnectDescription}
            confirmLabel={content.actions.disconnect.value}
            isDestructive
            isLongPress={false}
          />
          <div className="flex flex-wrap justify-end gap-3 pt-4">
            <Button
              variant="outline"
              color="error"
              size="sm"
              Icon={Trash2}
              label={content.actions?.disconnect?.value}
              onClick={() => setIsDisconnectModalOpen(true)}
              disabled={!hasProjectWritePermission}
            >
              {content.actions?.disconnect}
            </Button>
            {connectedRepository.provider === 'github' && (
              <Button
                variant="outline"
                color="text"
                size="sm"
                Icon={Code}
                onClick={() => navigate({ to: App_Dashboard_IDE_Path })}
                label={content.actions?.openIDE?.value}
              >
                {content.actions?.openIDE}
              </Button>
            )}
            <Button
              variant="default"
              color="text"
              size="sm"
              Icon={FileCode}
              onClick={() => {
                handleViewCurrentConfig(() => {
                  setIsConfigPreviewOpen(true);
                  setConfigPreview(null);
                });
              }}
              label={content.actions?.loadConfig?.value}
            >
              {content.actions?.loadConfig}
            </Button>
          </div>
        </Container>
      )}

      {/* Not Connected - Show Provider Selection */}
      {!isConnectedToRepo && (
        <>
          <p className="text-sm text-neutral">
            {content.connectRepositoryDescription}
          </p>

          {/* Provider Selection */}
          <ProviderSelector
            selectedProvider={selectedProvider}
            onSelectProvider={handleProviderSelect}
            isCheckingProvider={isCheckingProvider || isLinking}
            disabled={!hasProjectWritePermission}
            preferredProvider={detectedRepository?.provider}
          />

          {/* Custom GitLab Instance URL */}
          {selectedProvider === 'gitlab' && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="gitlabInstanceUrl"
                className="text-sm text-neutral"
              >
                {content.gitlab?.instanceUrl}{' '}
                <span className="text-neutral/60">
                  {content.gitlab?.instanceUrlHint}
                </span>
              </label>
              <Input
                id="gitlabInstanceUrl"
                type="url"
                dir="ltr"
                placeholder="https://gitlab.company.com"
                value={gitlabInstanceUrl}
                onChange={(e) => setGitlabInstanceUrl(e.target.value)}
                disabled={!hasProjectWritePermission}
              />
            </div>
          )}

          {/* Provider Not Linked - Show Connect Button */}
          {selectedProvider && isProviderLinked === false && (
            <EmptyState
              size="sm"
              glyph="branch"
              title={content.connectTitle({
                provider: PROVIDER_NAMES[selectedProvider],
              })}
              description={content.connectDescription}
            >
              <Button
                onClick={() => {
                  track('repository_connect_click');
                  handleConnectClick();
                }}
                label={
                  content.actions?.connectWithProvider({
                    provider: PROVIDER_NAMES[selectedProvider],
                  }).value
                }
                isLoading={isLinking}
                disabled={isLinking || !hasProjectWritePermission}
                Icon={Link}
                color="text"
              >
                {content.actions?.connectWithProvider({
                  provider: PROVIDER_NAMES[selectedProvider],
                })}
              </Button>
            </EmptyState>
          )}

          {/* Provider Linked - Show Browse Repos Button */}
          {selectedProvider && isProviderLinked === true && (
            <Container
              roundedSize="2xl"
              border={true}
              background="none"
              borderColor="card"
              className="flex flex-col items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-text/5">
                  <FolderSearch className="size-6 text-text" />
                </div>
                <div>
                  <p className="text-sm text-neutral">
                    {content.selectRepository}
                  </p>
                </div>
              </div>
              <div className="ms-auto flex gap-3">
                <Button
                  onClick={() => {
                    track('repository_connect_click');
                    handleConnectClick();
                  }}
                  isLoading={isLinking}
                  disabled={isLinking || !hasProjectWritePermission}
                  label={content.actions?.renewAuth?.value}
                  variant="outline"
                  color="text"
                  Icon={RotateCcw}
                >
                  {content.actions?.renewAuth}
                </Button>
                <Button
                  onClick={() => setIsRepoListOpen(true)}
                  disabled={isLinking || !hasProjectWritePermission}
                  label={content.actions?.browseRepos?.value}
                  color="text"
                  Icon={Search}
                >
                  {content.actions?.browseRepos}
                </Button>
              </div>
            </Container>
          )}
        </>
      )}

      {isGitHubAppAvailable && (
        <GitHubAppCard
          onUseForProject={isConnectedToRepo ? reconnectRepository : undefined}
          isSaving={isUpdatingProjectRepository}
          disabled={!hasProjectWritePermission}
        />
      )}

      {/* Repository List Modal */}
      <Modal
        isOpen={isRepoListOpen}
        onClose={() => setIsRepoListOpen(false)}
        title={
          selectedProvider
            ? content.modal?.selectRepositoryWithProvider({
                provider: PROVIDER_NAMES[selectedProvider],
              })
            : content.modal?.selectRepository
        }
        size="lg"
      >
        <RepositoryList
          selectedProvider={selectedProvider}
          isProviderLinked={isProviderLinked}
          gitlabInstanceUrl={gitlabInstanceUrl}
          initialSearch={
            detectedRepository?.provider === selectedProvider
              ? detectedRepository?.repository
              : undefined
          }
          onConfigDetected={async (repo, configPaths) => {
            const detectedConfigPath = detectedRepository?.configFilePath;

            setSelectedRepo(repo);
            // The config of the local project is listed first
            setDetectedConfigs(
              detectedConfigPath && configPaths.includes(detectedConfigPath)
                ? [
                    detectedConfigPath,
                    ...configPaths.filter(
                      (configPath) => configPath !== detectedConfigPath
                    ),
                  ]
                : configPaths
            );

            // Nothing to choose from
            if (configPaths.length === 1) {
              await handleSelectConfig(repo, configPaths[0]);
              return;
            }

            setIsRepoListOpen(false);
            setIsConfigSelectionOpen(true);
          }}
        />
      </Modal>

      {/* Configuration Selection Modal */}
      <ConfigSelectionModal
        isOpen={isConfigSelectionOpen}
        onClose={() => setIsConfigSelectionOpen(false)}
        selectedRepo={selectedRepo}
        detectedConfigs={detectedConfigs}
        onSelectConfig={handleSelectConfig}
        onBack={() => {
          setIsConfigSelectionOpen(false);
          setIsRepoListOpen(true);
        }}
      />

      {/* Configuration Preview Modal */}
      <ConfigPreviewModal
        isOpen={isConfigPreviewOpen}
        onClose={() => setIsConfigPreviewOpen(false)}
        configPreview={configPreview}
        detectedConfigs={detectedConfigs}
        viewOnlyConfigContent={viewOnlyConfigContent}
        isFetchingConfig={isFetchingConfig}
        handleRefreshConfig={handleRefreshConfig}
        setConfigPreview={setConfigPreview}
        onBackToSelection={() => {
          setIsConfigPreviewOpen(false);
          setConfigPreview(null);
          setIsConfigSelectionOpen(true);
        }}
        onBackToList={() => {
          setIsConfigPreviewOpen(false);
          setConfigPreview(null);
          setIsRepoListOpen(true);
        }}
        onSuccess={() => {
          setIsConfigPreviewOpen(false);
          setConfigPreview(null);
        }}
      />
    </div>
  );
};
