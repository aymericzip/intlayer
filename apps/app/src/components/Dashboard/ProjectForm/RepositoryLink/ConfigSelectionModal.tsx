import { Button } from '@intlayer/design-system/button';
import { containerVariants } from '@intlayer/design-system/container';
import { Modal } from '@intlayer/design-system/modal';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { FileJson, FolderOpen } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getRepositoryFileTarget } from './getRepositoryFileTarget';
import { useProjectConfigActions } from './hooks/useProjectConfigActions';
import { useRepositoryConfigFile } from './hooks/useRepositoryConfigFile';
import { getRepoDisplayName } from './RepositoryItem';
import type { ConfigPreviewState, RepoData } from './types';

type ConfigSelectionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  selectedRepo: RepoData | null;
  detectedConfigs: string[];
  onConfigFetched: (configPreview: ConfigPreviewState) => void;
  onBack: () => void;
  /** When creating, save the selected file directly on the new project. */
  onProjectCreated?: () => void;
  handleViewCurrentConfig?: (onLoadStart: () => void) => Promise<void>;
};

export const ConfigSelectionModal: FC<ConfigSelectionModalProps> = ({
  isOpen,
  onClose,
  selectedRepo,
  detectedConfigs,
  onConfigFetched,
  onBack,
  onProjectCreated,
  handleViewCurrentConfig: handleViewCurrentConfigProp,
}) => {
  const {
    createProjectFromConfig,
    handlePushConfig,
    hasExistingConfig,
    handleViewCurrentConfig: handleViewCurrentConfigHook,
  } = useProjectConfigActions();

  const handleViewCurrentConfig =
    handleViewCurrentConfigProp ?? handleViewCurrentConfigHook;

  const content = useIntlayer('repository-link');

  const [processingConfigPath, setProcessingConfigPath] = useState<
    string | null
  >(null);

  const { fetchConfigFile } = useRepositoryConfigFile();

  const handleSelectConfig = async (repo: RepoData, configPath: string) => {
    try {
      setProcessingConfigPath(configPath);
      const fileContent = await fetchConfigFile(
        getRepositoryFileTarget(repo),
        configPath
      );

      const configPreview = { repo, configPath, content: fileContent };

      if (onProjectCreated) {
        const createdProject = await createProjectFromConfig(configPreview);
        if (createdProject) onProjectCreated();
        return;
      }

      if (hasExistingConfig) {
        await handleViewCurrentConfig(() => {});
        onConfigFetched(configPreview);
      } else {
        await handlePushConfig(configPreview, () => {
          onConfigFetched(configPreview);
        });
      }
    } finally {
      setProcessingConfigPath(null);
    }
  };

  const formatPath = (fullPath: string) => {
    const parts = fullPath.split('/');
    const fileName = parts.pop();
    const directory = parts.join('/');
    return { fileName, directory: directory || 'Root' };
  };

  const displayName = getRepoDisplayName(selectedRepo);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.modal?.selectConfigTitle}
      hasCloseButton
      size="md"
      padding="lg"
      border
      roundedSize="2xl"
      borderColor="neutral"
    >
      <div className="flex max-h-96 w-full flex-col gap-4">
        <p className="text-sm text-neutral">
          {content.modal?.selectConfigDescription}{' '}
          <span className="font-semibold">{displayName}</span>
          {content.modal?.selectConfigDescriptionEnd}
        </p>

        <ScrollFade className="flex min-h-0 flex-1 flex-col gap-2 pe-2">
          {detectedConfigs.map((fullPath) => {
            const { fileName, directory } = formatPath(fullPath);

            return (
              <Button
                label={fileName ?? ''}
                isLoading={processingConfigPath === fullPath}
                variant="invisible-link"
                type="button"
                key={fullPath}
                Icon={FileJson}
                onClick={() =>
                  selectedRepo && handleSelectConfig(selectedRepo, fullPath)
                }
                className={containerVariants({
                  roundedSize: '3xl',
                  border: 'with',
                  borderColor: 'neutral',
                  background: 'none',
                  className:
                    'shrink-0 cursor-pointer flex-row items-center gap-3 border-neutral/20 p-3 text-start transition-colors hover:border-neutral/50',
                })}
                disabled={processingConfigPath !== null}
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-text">
                    {fileName}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-neutral">
                    <FolderOpen className="size-3" />
                    <span className="truncate">{directory}</span>
                  </div>
                </div>
              </Button>
            );
          })}
        </ScrollFade>

        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            color="text"
            onClick={onBack}
            label={content.modal?.back.value}
          >
            {content.modal?.back}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
