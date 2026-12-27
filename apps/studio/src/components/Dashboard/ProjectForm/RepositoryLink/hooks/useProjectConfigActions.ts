import type { RepositoryConnection } from '@intlayer/backend-contract/project';
import { mergeDefaultsReplacingArrays } from '@intlayer/config/client';
import {
  useAddProject,
  usePushProjectConfiguration,
  useSession,
  useUpdateProject,
} from '@intlayer/design-system/api';
import { useToast } from '@intlayer/design-system/toaster';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { suggestAccessKey } from '../../AccessKey/accessKeySuggestionStore';
import { getRepositoryFileTarget } from '../getRepositoryFileTarget';
import { parseConfigContent } from '../parseConfigContent';
import type { ConfigPreviewState, RepoData } from '../types';
import { useRepositoryConfigFile } from './useRepositoryConfigFile';

type ImportConfigCallbacks = {
  /** When creating, saves the file directly on the new project. */
  onProjectCreated?: () => void;
  /** The project already has a configuration to compare with. */
  onConfigFetched: (configPreview: ConfigPreviewState) => void;
  /** The project had no configuration: the file is already saved. */
  onConfigSaved: () => void;
};

/** Repository details saved with an imported configuration. */
const getRepositoryConnection = ({
  repo,
  configPath,
}: NonNullable<ConfigPreviewState>): RepositoryConnection => {
  const baseRepository = {
    owner: repo.owner?.login ?? repo.namespace?.path ?? '',
    repository: repo.name,
    branch: repo.defaultBranch,
    url: repo.url,
    configFilePath: configPath,
  };

  return repo.provider === 'gitlab'
    ? {
        provider: 'gitlab',
        ...baseRepository,
        projectId: repo.projectId,
        instanceUrl: repo.instanceUrl,
      }
    : repo.provider === 'bitbucket'
      ? {
          provider: 'bitbucket',
          ...baseRepository,
          workspace: repo.workspace?.slug ?? '',
        }
      : { provider: repo.provider, ...baseRepository };
};

export const useProjectConfigActions = () => {
  const { session } = useSession();
  const { project } = session ?? {};
  const { toast } = useToast();
  const content = useIntlayer('repository-link');

  const {
    mutate: updateProject,
    mutateAsync: updateProjectAsync,
    isPending: isUpdatingProjectRepository,
  } = useUpdateProject();
  const { mutateAsync: addProject, isPending: isAddingProject } =
    useAddProject();
  const {
    mutateAsync: pushProjectConfiguration,
    isPending: isPushingConfiguration,
  } = usePushProjectConfiguration();

  const { mutateAsync: parseConfig, isPending: isParsingConfig } = useMutation({
    mutationFn: (configContent: string) =>
      parseConfigContent({ data: { content: configContent } }),
  });

  const { fetchConfigFile, isFetchingConfigFile: isFetchingConfig } =
    useRepositoryConfigFile();

  const [viewOnlyConfigContent, setViewOnlyConfigContent] = useState<
    string | null
  >(null);

  const connectedRepository = project?.repository ?? null;
  const isConnectedToRepo = !!connectedRepository;
  const hasExistingConfig =
    !!project?.configuration && Object.keys(project.configuration).length > 0;

  const handleDisconnect = () => {
    if (project?.id) {
      updateProject({ repository: null });
    }
  };

  const fetchCurrentConfigFileContent = async (
    branch = connectedRepository?.branch
  ) => {
    if (!connectedRepository || !branch) return null;

    return fetchConfigFile(
      {
        provider: connectedRepository.provider,
        owner:
          connectedRepository.provider === 'bitbucket'
            ? connectedRepository.workspace
            : connectedRepository.owner,
        repository: connectedRepository.repository,
        branch,
        projectId:
          connectedRepository.provider === 'gitlab'
            ? connectedRepository.projectId
            : undefined,
        instanceUrl:
          connectedRepository.provider === 'gitlab'
            ? connectedRepository.instanceUrl
            : undefined,
      },
      connectedRepository.configFilePath
    );
  };

  /**
   * Changes the branch of the connected repository, only if it holds the
   * configuration file.
   *
   * @returns Whether the branch was saved.
   */
  const updateBranch = async (branch: string): Promise<boolean> => {
    if (!connectedRepository) return false;

    const configContent = await fetchCurrentConfigFileContent(branch);
    if (!configContent) return false;

    await updateProjectAsync({
      repository: { ...connectedRepository, branch },
    });

    return true;
  };

  /**
   * Saves the connected repository again: the backend then looks for the
   * GitHub App on it, which may have been installed after the connection.
   */
  const reconnectRepository = () => {
    if (connectedRepository) updateProject({ repository: connectedRepository });
  };

  const handleViewCurrentConfig = async (onLoadStart: () => void) => {
    if (!connectedRepository) return;

    onLoadStart();
    setViewOnlyConfigContent(null);

    try {
      const fileContent = await fetchCurrentConfigFileContent();
      setViewOnlyConfigContent(fileContent);
    } catch (error) {
      toast({
        title: content.modal?.failedToLoad.value,
        description: (error as Error).message,
        variant: 'error',
      });
    }
  };

  const handleRefreshConfig = async (
    onLoadStart: () => void
  ): Promise<string | null> => {
    if (!connectedRepository || !project?.id) return null;

    onLoadStart();
    setViewOnlyConfigContent(null);

    try {
      const fileContent = await fetchCurrentConfigFileContent();

      if (fileContent) {
        const parsedConfig = await parseConfig(fileContent);

        const isDifferent =
          JSON.stringify(parsedConfig) !==
          JSON.stringify(project.configuration);

        if (isDifferent) {
          return fileContent;
        }

        await pushProjectConfiguration(
          mergeDefaultsReplacingArrays(parsedConfig, project.configuration)
        );
        setViewOnlyConfigContent(fileContent);

        toast({
          title: content.status?.configurationRefreshed.value,
          description: content.status?.yourConfigurationHasBeenUpdated,
          variant: 'success',
        });
      }
    } catch (error) {
      toast({
        title: content.status?.errorRefreshingConfiguration.value,
        description: (error as Error).message,
        variant: 'error',
      });
    }

    return null;
  };

  /** Creation never writes to the active project, even when it already has a configuration. */
  const createProjectFromConfig = async (
    preview: NonNullable<ConfigPreviewState>
  ) => {
    const configuration = await parseConfig(preview.content);
    const result = await addProject({
      name: preview.repo.name,
      repository: getRepositoryConnection(preview),
      configuration,
    });

    return result.data;
  };

  const handlePushConfig = async (
    configPreview: ConfigPreviewState,
    onSuccess?: () => void
  ) => {
    if (!configPreview || !project?.id) return;

    const parsedConfig = await parseConfig(configPreview.content);
    const repositoryData = getRepositoryConnection(configPreview);
    await updateProjectAsync({ repository: repositoryData });

    await pushProjectConfiguration(
      mergeDefaultsReplacingArrays(parsedConfig, project.configuration)
    );

    onSuccess?.();
    // Not when refreshing the configuration of the connected repository
    if (!isConnectedToRepo) suggestAccessKey(String(project.id));
  };

  /**
   * Reads the configuration file of a repository, then creates a project from
   * it, or saves it on the active project. An existing configuration is only
   * replaced once the user has compared both.
   */
  const importConfig = async (
    repo: RepoData,
    configPath: string,
    { onProjectCreated, onConfigFetched, onConfigSaved }: ImportConfigCallbacks
  ): Promise<void> => {
    const configPreview = {
      repo,
      configPath,
      content: await fetchConfigFile(getRepositoryFileTarget(repo), configPath),
    };

    if (onProjectCreated) {
      const createdProject = await createProjectFromConfig(configPreview);
      if (createdProject) {
        onProjectCreated();
        suggestAccessKey(String(createdProject.id));
      }
      return;
    }

    if (hasExistingConfig) {
      await handleViewCurrentConfig(() => {});
      onConfigFetched(configPreview);
      return;
    }

    await handlePushConfig(configPreview, onConfigSaved);
  };

  return {
    project,
    connectedRepository,
    isConnectedToRepo,
    hasExistingConfig,
    handleDisconnect,
    handleViewCurrentConfig,
    handleRefreshConfig,
    createProjectFromConfig,
    handlePushConfig,
    importConfig,
    updateBranch,
    reconnectRepository,
    isUpdatingProjectRepository,
    viewOnlyConfigContent,
    setViewOnlyConfigContent,
    isFetchingConfig,
    isPushingConfig:
      isParsingConfig ||
      isAddingProject ||
      isUpdatingProjectRepository ||
      isPushingConfiguration,
  };
};
