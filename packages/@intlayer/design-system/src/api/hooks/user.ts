'use client';

import type {
  AnswerStarPromptBody,
  CreateUserBody,
  GetUsersParams,
  UpdateUserBody,
} from '@intlayer/backend-contract/user';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUserAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery, useAuthEnable } from './utils';

export const useGetUsers = (
  filters?: GetUsersParams,
  options?: AppQueryOptions
) => {
  const userAPI = useUserAPI();

  return useAppQuery({
    queryKey: ['users', filters],
    queryFn: () => userAPI.getUsers(filters),
    requireUser: true,
    // placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetUserById = (userId: string) => {
  const userAPI = useUserAPI();

  return useAppQuery({
    queryKey: ['users', userId],
    queryFn: () => userAPI.getUserById(userId),
    requireUser: true,
  });
};

/** Admin only: recent activity of a user. */
export const useGetUserActivity = (userId: string) => {
  const userAPI = useUserAPI();

  return useAppQuery({
    queryKey: ['users', userId, 'activity'],
    queryFn: () => userAPI.getUserActivity(userId),
    requireUser: true,
  });
};

const STAR_PROMPT_QUERY_KEY = ['star-prompt'];

/** Whether to ask the signed-in user to star Intlayer on GitHub. */
export const useGetStarPrompt = (options?: AppQueryOptions) => {
  const userAPI = useUserAPI();
  const { projectId } = useAuthEnable({ requireProject: true });

  return useAppQuery({
    queryKey: [...STAR_PROMPT_QUERY_KEY, projectId],
    queryFn: async () => (await userAPI.getStarPrompt()).data ?? null,
    requireUser: true,
    requireProject: true,
    staleTime: 5 * 60 * 1000,
    // The first dictionary is often pushed from a terminal, and the star is
    // given in another tab
    refetchOnWindowFocus: true,
    ...options,
  });
};

/**
 * Saves the answer to the star prompt and hides it. The query is left stale:
 * coming back from GitHub refetches it, and the backend checks the star.
 */
export const useAnswerStarPrompt = () => {
  const userAPI = useUserAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: STAR_PROMPT_QUERY_KEY,
    mutationFn: (args: AnswerStarPromptBody) => userAPI.answerStarPrompt(args),
    onSuccess: async ({ data }) => {
      queryClient.setQueriesData({ queryKey: STAR_PROMPT_QUERY_KEY }, data);
      await queryClient.invalidateQueries({
        queryKey: STAR_PROMPT_QUERY_KEY,
        refetchType: 'none',
      });
    },
  });
};

export const useCreateUser = () => {
  const userAPI = useUserAPI();

  return useMutation({
    mutationKey: ['users'],
    mutationFn: (args: CreateUserBody) => userAPI.createUser(args),
  });
};

export const useUpdateUser = () => {
  const userAPI = useUserAPI();

  return useMutation({
    mutationKey: ['users'],
    mutationFn: (args: UpdateUserBody) => userAPI.updateUser(args),
    meta: {
      // The signed-in user's name and avatar are read from the session
      invalidateQueries: [['users'], ['session']],
    },
  });
};

export const useDeleteUser = () => {
  const userAPI = useUserAPI();

  return useMutation({
    mutationKey: ['users'],
    mutationFn: (args: string) => userAPI.deleteUser(args),
    meta: {
      invalidateQueries: [['users']],
    },
  });
};

export const useUploadUserAvatar = () => {
  const userAPI = useUserAPI();

  return useMutation({
    mutationKey: ['users', 'avatar'],
    mutationFn: (file: File) => userAPI.uploadAvatar(file),
    meta: {
      invalidateQueries: [['session']],
    },
  });
};
