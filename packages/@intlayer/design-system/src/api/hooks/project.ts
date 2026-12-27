'use client';

import type {
  AddNewAccessKeyBody,
  AddProjectBody,
  DeleteAccessKeyBody,
  GetProjectsParams,
  PushProjectConfigurationBody,
  RefreshAccessKeyBody,
  SelectProjectParam,
  UpdateMemberAccessBody,
  UpdateProjectBody,
  UpdateProjectMembersBody,
} from '@intlayer/backend-contract/project';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useProjectAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery, useAuthEnable } from './utils';

export const useGetProjects = (
  filters?: GetProjectsParams,
  options?: AppQueryOptions
) => {
  const projectAPI = useProjectAPI();

  return useAppQuery({
    queryKey: ['projects', filters],
    queryFn: ({ signal }) => projectAPI.getProjects(filters, { signal }),
    // placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    ...options,
  });
};

export const useGetProjectInsights = (options?: AppQueryOptions) => {
  const projectAPI = useProjectAPI();

  return useAppQuery({
    queryKey: ['project', 'insights'],
    queryFn: ({ signal }) => projectAPI.getProjectInsights({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Counts what the deletion of the selected project removes. Never read from a
 * previous opening: the user confirms on these numbers.
 */
export const useGetProjectDeletionImpact = (options?: AppQueryOptions) => {
  const projectAPI = useProjectAPI();
  const { projectId } = useAuthEnable({ requireProject: true });

  return useAppQuery({
    queryKey: ['project', 'deletion-impact', projectId],
    queryFn: ({ signal }) => projectAPI.getProjectDeletionImpact({ signal }),
    requireUser: true,
    requireProject: true,
    staleTime: 0,
    gcTime: 0,
    ...options,
  });
};

/**
 * Creates a project. The backend also makes it the active one, so the session
 * cache is updated in place: no follow-up select is needed.
 */
export const useAddProject = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['projects'],
    mutationFn: (args: AddProjectBody) => projectAPI.addProject(args),
    meta: {
      signal: 'project_created',
      invalidateQueries: [['projects'], ['session'], ['dictionaries']],
    },
    onSuccess: (data) => {
      if (!data.data) return;

      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

export const useUpdateProject = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['projects'],
    mutationFn: (args: UpdateProjectBody) => projectAPI.updateProject(args),
    meta: {
      invalidateQueries: [['projects']],
    },
    onSuccess: (data) => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

export const usePushProjectConfiguration = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['project', 'push-configuration'],
    mutationFn: (args: PushProjectConfigurationBody) =>
      projectAPI.pushProjectConfiguration(args),
    meta: {
      signal: 'project_configuration_saved',
      // The application URL sets the framework logo shown in the lists
      invalidateQueries: [['projects']],
    },
    onSuccess: (data) => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

export const useUpdateProjectMembers = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['projects'],
    mutationFn: (args: UpdateProjectMembersBody) =>
      projectAPI.updateProjectMembers(args),
    meta: {
      signal: 'project_members_updated',
      invalidateQueries: [['projects'], ['users'], ['session']],
    },
    onSuccess: (data) => {
      // Patch the session cache immediately so member lists derived from
      // `session.project` update without waiting for a refetch
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

/** Deletes the selected project and its data, then leaves it. */
export const useDeleteProject = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['projects'],
    mutationFn: () => projectAPI.deleteProject(),
    meta: {
      signal: 'project_deleted',
      invalidateQueries: [
        ['session'],
        ['projects'],
        ['dictionaries'],
        ['tags'],
      ],
    },
    onSuccess: () => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: null,
      });
    },
  });
};

/** Admin only: recent activity of any project. */
export const useGetProjectActivity = (projectId: string) => {
  const projectAPI = useProjectAPI();

  return useAppQuery({
    queryKey: ['projects', projectId, 'activity'],
    queryFn: ({ signal }) =>
      projectAPI.getProjectActivity(projectId, { signal }),
    requireUser: true,
  });
};

export const useDeleteProjectById = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['projects'],
    mutationFn: (projectId: string) =>
      projectAPI.deleteProjectByIdAdmin(projectId),
    meta: {
      invalidateQueries: [['projects']],
    },
  });
};

export const useSelectProject = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['session-projects'],
    mutationFn: (projectId: SelectProjectParam['projectId']) =>
      projectAPI.selectProject(projectId),
    meta: {
      invalidateQueries: [
        ['session'],
        ['projects'],
        ['dictionaries'],
        ['tags'],
        ['subscription'],
        ['users'],
      ],
    },
    onSuccess: (data) => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

export const useUnselectProject = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['session-projects'],
    mutationFn: () => projectAPI.unselectProject(),
    meta: {
      resetQueries: [
        ['session'],
        ['projects'],
        ['dictionaries'],
        ['tags'],
        ['subscription'],
        ['users'],
      ],
    },
    onSuccess: () => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: null,
      });
    },
  });
};

export const useGetCIConfig = (options?: AppQueryOptions) => {
  const projectAPI = useProjectAPI();

  return useAppQuery({
    queryKey: ['ci-config'],
    queryFn: ({ signal }) => projectAPI.getCIConfig({ signal }),
    requireProject: true,
    ...options,
  });
};

export const usePushCIConfig = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['ci-config'],
    mutationFn: () => projectAPI.pushCIConfig(),
    meta: {
      signal: 'ci_configuration_pushed',
      invalidateQueries: [['ci-config']],
    },
  });
};

export const useTriggerBuild = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['projects', 'build'],
    mutationFn: () => projectAPI.triggerBuild(),
    meta: {
      signal: 'build_triggered',
      invalidateQueries: [['projects']],
    },
  });
};

/**
 * Captures the application URL of the selected project again and patches the
 * session project with the new image.
 */
export const useRegenerateProjectScreenshot = () => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['projects', 'screenshot'],
    mutationFn: () => projectAPI.regenerateProjectScreenshot(),
    meta: {
      invalidateQueries: [['projects']],
    },
    onSuccess: (data) => {
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        project: data.data,
      });
    },
  });
};

/**
 * Lets the backend refresh the screenshot and the framework of the visited
 * project when they are missing or outdated, then patches the session project
 * and the project list. Asked once per project and page load, silently.
 */
export const useRefreshVisitedProject = (options?: AppQueryOptions) => {
  const projectAPI = useProjectAPI();
  const queryClient = useQueryClient();
  const { projectId } = useAuthEnable({ requireProject: true });

  return useAppQuery({
    queryKey: ['project', 'capture', projectId],
    queryFn: async () => {
      const { data } = await projectAPI.refreshProjectCapture();
      const session = queryClient.getQueryData<SessionAPI>(['session']);
      const project = session?.project;

      // Another project can be selected while the application is captured
      if (!data || !project || project.id !== projectId) return data ?? null;

      const isUnchanged =
        data.imageUrl === project.imageUrl &&
        data.framework === project.framework;

      if (!isUnchanged) {
        queryClient.setQueryData<SessionAPI>(['session'], {
          ...session,
          project: { ...project, ...data },
        });
        queryClient.invalidateQueries({ queryKey: ['projects'] });
      }

      return data;
    },
    requireUser: true,
    requireProject: true,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
    ...options,
  });
};

export const useTriggerWebhook = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['projects', 'webhook'],
    mutationFn: (webhookIndex: number) =>
      projectAPI.triggerWebhook(webhookIndex),
    meta: {
      signal: 'webhook_triggered',
      invalidateQueries: [['projects']],
    },
  });
};

export const useAddNewAccessKey = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['session', 'access-keys'],
    mutationFn: (args: AddNewAccessKeyBody) => projectAPI.addNewAccessKey(args),
    meta: {
      signal: 'access_key_created',
      invalidateQueries: [['session']],
    },
  });
};

export const useDeleteAccessKey = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['session', 'access-keys'],
    mutationFn: (clientId: DeleteAccessKeyBody['clientId']) =>
      projectAPI.deleteAccessKey(clientId),
    meta: {
      signal: 'access_key_deleted',
      invalidateQueries: [['session']],
    },
  });
};

export const useRefreshAccessKey = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['session', 'access-keys'],
    mutationFn: (clientId: RefreshAccessKeyBody['clientId']) =>
      projectAPI.refreshAccessKey(clientId),
    meta: {
      signal: 'access_key_refreshed',
      invalidateQueries: [['session']],
    },
  });
};

export const useUpdateMemberAccess = () => {
  const projectAPI = useProjectAPI();

  return useMutation({
    mutationKey: ['projects', 'member-access'],
    mutationFn: ({
      userId,
      ...body
    }: UpdateMemberAccessBody & { userId: string }) =>
      projectAPI.updateMemberAccess(userId, body),
    meta: {
      invalidateQueries: [['projects'], ['session']],
    },
  });
};
