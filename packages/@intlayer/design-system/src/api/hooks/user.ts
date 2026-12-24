'use client';

import type {
  CreateUserBody,
  GetUsersParams,
  UpdateUserBody,
} from '@intlayer/backend-contract/user';
import { useMutation } from '@tanstack/react-query';
import { useUserAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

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
