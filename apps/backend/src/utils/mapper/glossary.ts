import type { GlossaryTerm } from '@intlayer/types/config';
import type {
  GlossaryTermAPI,
  StoredGlossaryTerm,
} from '@/types/glossary.types';

/** Maps a term added in Studio to an API response. */
export const mapGlossaryTermToAPI = ({
  id,
  term,
  translate,
  translations,
  description,
  creatorId,
  createdAt,
  updatedAt,
}: StoredGlossaryTerm): GlossaryTermAPI => ({
  id: String(id),
  source: 'studio',
  term,
  translate,
  translations: { ...translations },
  description,
  creatorId: String(creatorId),
  createdAt,
  updatedAt,
});

/** Maps a term of the pushed configuration, read only, to an API response. */
export const mapConfigurationTermToAPI = ({
  term,
  translate = true,
  translations,
  description,
}: GlossaryTerm): GlossaryTermAPI => ({
  source: 'configuration',
  term,
  translate,
  translations: { ...translations },
  description,
});
