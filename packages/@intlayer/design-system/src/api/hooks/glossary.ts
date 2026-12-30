'use client';

import type {
  AddGlossaryTermBody,
  DeleteGlossaryTermParams,
  UpdateGlossaryTermBody,
  UpdateGlossaryTermParams,
} from '@intlayer/backend-contract/glossary';
import { useMutation } from '@tanstack/react-query';
import { useGlossaryAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/** Glossary of the project: terms of the configuration, then of Studio. */
export const useGetGlossary = (options?: AppQueryOptions) => {
  const glossaryAPI = useGlossaryAPI();

  return useAppQuery({
    queryKey: ['glossary'],
    queryFn: ({ signal }) => glossaryAPI.getGlossary({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

export const useAddGlossaryTerm = () => {
  const glossaryAPI = useGlossaryAPI();

  return useMutation({
    mutationKey: ['glossary'],
    mutationFn: (term: AddGlossaryTermBody) =>
      glossaryAPI.addGlossaryTerm(term),
    meta: {
      signal: 'glossary_term_created',
      invalidateQueries: [['glossary']],
    },
  });
};

export const useUpdateGlossaryTerm = () => {
  const glossaryAPI = useGlossaryAPI();

  return useMutation({
    mutationKey: ['glossary'],
    mutationFn: ({
      termId,
      term,
    }: {
      termId: UpdateGlossaryTermParams['termId'];
      term: UpdateGlossaryTermBody;
    }) => glossaryAPI.updateGlossaryTerm(termId, term),
    meta: { invalidateQueries: [['glossary']] },
  });
};

export const useDeleteGlossaryTerm = () => {
  const glossaryAPI = useGlossaryAPI();

  return useMutation({
    mutationKey: ['glossary'],
    mutationFn: (termId: DeleteGlossaryTermParams['termId']) =>
      glossaryAPI.deleteGlossaryTerm(termId),
    meta: { invalidateQueries: [['glossary']] },
  });
};
