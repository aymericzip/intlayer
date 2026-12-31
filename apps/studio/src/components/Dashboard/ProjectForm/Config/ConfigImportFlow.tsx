import { Button } from '@intlayer/design-system/button';
import { Link, RotateCcw, Search } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfigPreviewModal } from '../RepositoryLink/ConfigPreviewModal';
import { ConfigSelectionModal } from '../RepositoryLink/ConfigSelectionModal';
import { useProjectConfigActions } from '../RepositoryLink/hooks/useProjectConfigActions';
import { useProviderLink } from '../RepositoryLink/hooks/useProviderLink';
import { PROVIDER_NAMES } from '../RepositoryLink/providers';
import { ProviderSelector } from '../RepositoryLink/ProviderSelector';
import { RepositoryList } from '../RepositoryLink/RepositoryList';
import type {
  ConfigPreviewState,
  RepoData,
  RepositoryProvider,
} from '../RepositoryLink/types';

type ConfigImportFlowProps = {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Provider picked before opening the flow. When its account is already
   * linked, the flow skips straight to the repository list.
   */
  initialProvider?: RepositoryProvider | null;
  /** Import into a new project instead of the current one. */
  onProjectCreated?: () => void;
  /** The user just answered the consent page of `initialProvider`. */
  isBackFromProvider?: boolean;
  /** The flow resumes by itself after the consent page of a provider. */
  onOpen?: () => void;
  /**
   * The flow has something to show: until then, the account of
   * `initialProvider` is being checked, or its consent page is opening.
   */
  onProviderResolved?: () => void;
};

export const ConfigImportFlow: FC<ConfigImportFlowProps> = ({
  isOpen,
  onClose,
  initialProvider,
  onProjectCreated,
  isBackFromProvider = false,
  onOpen,
  onProviderResolved,
}) => {
  const content = useIntlayer('repository-link');

  const [isRepoListOpen, setIsRepoListOpen] = useState(false);
  const [isConfigSelectionOpen, setIsConfigSelectionOpen] = useState(false);
  const [isConfigPreviewOpen, setIsConfigPreviewOpen] = useState(false);
  const [isProviderResolved, setIsProviderResolved] = useState(false);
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
    createProject: Boolean(onProjectCreated),
    onProviderResolved: (isLinked) => {
      // Closed: the user comes back from the provider, on a new page
      if (!isOpen) onOpen?.();
      if (isLinked) setIsRepoListOpen(true);

      setIsProviderResolved(true);
      onProviderResolved?.();
    },
  });

  const {
    handleRefreshConfig,
    importConfig,
    viewOnlyConfigContent,
    isFetchingConfig,
  } = useProjectConfigActions();

  // Applies the pre-picked provider once per opening
  useEffect(() => {
    if (isOpen && initialProvider) {
      handleProviderSelect(
        initialProvider,
        isBackFromProvider ? 'consent' : 'click'
      );
    }
  }, [isOpen, initialProvider, isBackFromProvider]);

  const handleClose = () => {
    setIsRepoListOpen(false);
    setIsConfigSelectionOpen(false);
    setIsConfigPreviewOpen(false);
    setSelectedRepo(null);
    setDetectedConfigs([]);
    setConfigPreview(null);
    setIsProviderResolved(false);
    onClose();
  };

  const handleSelectConfig = (repo: RepoData, configPath: string) =>
    importConfig(repo, configPath, {
      onProjectCreated,
      onConfigFetched: (preview) => {
        setConfigPreview(preview);
        setIsRepoListOpen(false);
        setIsConfigSelectionOpen(false);
        setIsConfigPreviewOpen(true);
      },
      onConfigSaved: handleClose,
    });

  const isProviderStepOpen =
    isOpen &&
    (!initialProvider || isProviderResolved) &&
    !isRepoListOpen &&
    !isConfigSelectionOpen &&
    !isConfigPreviewOpen;

  return (
    <>
      <Modal
        isOpen={isProviderStepOpen}
        onClose={handleClose}
        title={content.title}
        padding="md"
      >
        <div className="flex flex-col gap-4">
          <ProviderSelector
            selectedProvider={selectedProvider}
            onSelectProvider={handleProviderSelect}
            isCheckingProvider={isCheckingProvider || isLinking}
          />

          {selectedProvider === 'gitlab' && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="importGitlabInstanceUrl"
                className="text-sm text-neutral"
              >
                {content.gitlab?.instanceUrl}{' '}
                <span className="text-neutral/60">
                  {content.gitlab?.instanceUrlHint}
                </span>
              </label>
              <Input
                id="importGitlabInstanceUrl"
                type="url"
                dir="ltr"
                placeholder="https://gitlab.company.com"
                value={gitlabInstanceUrl}
                onChange={(e) => setGitlabInstanceUrl(e.target.value)}
              />
            </div>
          )}

          {selectedProvider && isProviderLinked === false && (
            <div className="flex justify-center pt-2">
              <Button
                onClick={handleConnectClick}
                label={
                  content.actions?.connectWithProvider({
                    provider: PROVIDER_NAMES[selectedProvider],
                  }).value
                }
                isLoading={isLinking}
                Icon={Link}
                color="text"
              >
                {content.actions?.connectWithProvider({
                  provider: PROVIDER_NAMES[selectedProvider],
                })}
              </Button>
            </div>
          )}

          {selectedProvider && isProviderLinked === true && (
            <div className="flex justify-center gap-3 pt-2">
              <Button
                onClick={handleConnectClick}
                isLoading={isLinking}
                disabled={isLinking}
                label={content.actions?.renewAuth.value}
                variant="outline"
                color="text"
                Icon={RotateCcw}
              >
                {content.actions?.renewAuth}
              </Button>
              <Button
                onClick={() => setIsRepoListOpen(true)}
                disabled={isLinking}
                label={content.actions?.browseRepos.value}
                color="text"
                Icon={Search}
              >
                {content.actions?.browseRepos}
              </Button>
            </div>
          )}
        </div>
      </Modal>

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
          onConfigDetected={async (repo, configPaths) => {
            setSelectedRepo(repo);
            setDetectedConfigs(configPaths);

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

      <ConfigSelectionModal
        isOpen={isConfigSelectionOpen}
        onClose={handleClose}
        selectedRepo={selectedRepo}
        detectedConfigs={detectedConfigs}
        onSelectConfig={handleSelectConfig}
        onBack={() => {
          setIsConfigSelectionOpen(false);
          setIsRepoListOpen(true);
        }}
      />

      <ConfigPreviewModal
        isOpen={isConfigPreviewOpen}
        onClose={handleClose}
        configPreview={configPreview}
        detectedConfigs={detectedConfigs}
        viewOnlyConfigContent={viewOnlyConfigContent}
        isFetchingConfig={isFetchingConfig}
        handleRefreshConfig={handleRefreshConfig}
        setConfigPreview={setConfigPreview}
        onBackToSelection={() => {
          setIsConfigPreviewOpen(false);
          setIsConfigSelectionOpen(true);
        }}
        onBackToList={() => {
          setIsConfigPreviewOpen(false);
          setIsRepoListOpen(true);
        }}
        onSuccess={handleClose}
      />
    </>
  );
};
