'use client';

import type {
  AddOrganizationBody,
  AddOrganizationMemberBody,
  GetOrganizationsParams,
  SelectOrganizationParam,
  UpdateOrganizationBody,
  UpdateOrganizationMailerConfigBody,
  UpdateOrganizationMembersBody,
} from '@intlayer/backend-contract/organization';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useOrganizationAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

export const useGetOrganizations = (
  filters?: GetOrganizationsParams,
  options?: AppQueryOptions
) => {
  const organizationAPI = useOrganizationAPI();

  return useAppQuery({
    queryKey: ['organizations', filters],
    queryFn: ({ signal }) =>
      organizationAPI.getOrganizations(filters, { signal }),
    requireUser: true,
    ...options,
  });
};

/**
 * Creates an organization. The backend also makes it the active one, so the
 * session cache is updated in place: no follow-up select is needed.
 */
export const useAddOrganization = () => {
  const organizationAPI = useOrganizationAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (args: AddOrganizationBody) =>
      organizationAPI.addOrganization(args),
    meta: {
      signal: 'organization_created',
      invalidateQueries: [['organizations'], ['session'], ['projects']],
    },
    onSuccess: (data) => {
      if (!data.data) return;

      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        organization: data.data,
        project: null,
        environment: null,
      });
    },
  });
};

export const useUpdateOrganization = () => {
  const organizationAPI = useOrganizationAPI();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (args: UpdateOrganizationBody) =>
      organizationAPI.updateOrganization(args),
  });
};

export const useUpdateOrganizationMailerConfig = () => {
  const organizationAPI = useOrganizationAPI();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (args: UpdateOrganizationMailerConfigBody) =>
      organizationAPI.updateOrganizationMailerConfig(args),
    meta: {
      signal: 'mailer_configured',
      invalidateQueries: [['organizations'], ['session']],
    },
  });
};

export const useUpdateOrganizationMembers = () => {
  const organizationAPI = useOrganizationAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (args: UpdateOrganizationMembersBody) =>
      organizationAPI.updateOrganizationMembers(args),
    meta: {
      invalidateQueries: [['organizations'], ['users'], ['session']],
    },
    onSuccess: (data) => {
      // Patch the session cache immediately so member lists derived from
      // `session.organization` update without waiting for a refetch
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        organization: data.data,
      });
    },
  });
};

export const useUpdateOrganizationMembersById = () => {
  const organizationAPI = useOrganizationAPI();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: ({
      organizationId,
      ...body
    }: {
      organizationId: string;
      membersIds: string[];
      adminsIds?: string[];
    }) => organizationAPI.updateOrganizationMembersById(organizationId, body),
    meta: {
      invalidateQueries: [['organizations'], ['users']],
    },
  });
};

export const useAddOrganizationMember = () => {
  const organizationAPI = useOrganizationAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (args: AddOrganizationMemberBody) =>
      organizationAPI.addOrganizationMember(args),
    meta: {
      signal: 'member_invited',
      invalidateQueries: [['organizations'], ['users'], ['session']],
    },
    onSuccess: (data) => {
      // Patch the session cache immediately so member lists derived from
      // `session.organization` update without waiting for a refetch
      const session = queryClient.getQueryData<SessionAPI>(['session']);

      queryClient.setQueryData(['session'], {
        ...(session ?? {}),
        organization: data.data,
      });
    },
  });
};

export const useDeleteOrganization = () => {
  const organizationAPI = useOrganizationAPI();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: () => organizationAPI.deleteOrganization(),
    meta: {
      signal: 'organization_deleted',
      invalidateQueries: [['organizations'], ['session']],
    },
  });
};

/** Admin only: recent activity of any organization. */
export const useGetOrganizationActivity = (organizationId: string) => {
  const organizationAPI = useOrganizationAPI();

  return useAppQuery({
    queryKey: ['organizations', organizationId, 'activity'],
    queryFn: ({ signal }) =>
      organizationAPI.getOrganizationActivity(organizationId, { signal }),
    requireUser: true,
  });
};

export const useDeleteOrganizationById = () => {
  const organizationAPI = useOrganizationAPI();

  return useMutation({
    mutationKey: ['organizations'],
    mutationFn: (organizationId: string) =>
      organizationAPI.deleteOrganizationByIdAdmin(organizationId),
    meta: {
      invalidateQueries: [['organizations']],
    },
  });
};

export const useSelectOrganization = () => {
  const organizationAPI = useOrganizationAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['session-organizations'],
    mutationFn: (organizationId: SelectOrganizationParam['organizationId']) =>
      organizationAPI.selectOrganization(organizationId),
    meta: {
      invalidateQueries: [
        ['session'],
        ['organizations'],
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
        organization: data.data,
      });
    },
  });
};

export const useUnselectOrganization = () => {
  const organizationAPI = useOrganizationAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['session-organizations'],
    mutationFn: () => organizationAPI.unselectOrganization(),
    meta: {
      resetQueries: [
        ['session'],
        ['organizations'],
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
        organization: null,
        project: null,
      });
    },
  });
};
