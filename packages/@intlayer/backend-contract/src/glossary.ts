import type { Locale } from '@intlayer/types/allLocales';
import { z } from 'zod/mini';
import { dateTimeSchema, objectIdSchema } from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
} from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

const TERM_MAX_LENGTH = 200;
const TRANSLATION_MAX_LENGTH = 500;

const termSchema = z
  .string()
  .check(z.trim(), z.minLength(1), z.maxLength(TERM_MAX_LENGTH));

const translationSchema = z
  .string()
  .check(z.trim(), z.maxLength(TRANSLATION_MAX_LENGTH));

const descriptionSchema = z
  .string()
  .check(z.trim(), z.maxLength(TRANSLATION_MAX_LENGTH));

/** Locale code (ex: `en`, `fr-CA`): also the name of a stored field. */
const localeKeySchema = z
  .string()
  .check(z.regex(/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/));

/** Translation of a term, by locale. */
const translationsSchema = z.pipe(
  z.record(localeKeySchema, translationSchema),
  z.transform((translations) => translations as Partial<Record<Locale, string>>)
);

/** Term of a glossary, as written in the `ai.glossary` configuration. */
export const glossaryTermSchema = z.object({
  term: termSchema,
  /** `false` keeps the term as it is in every locale. */
  translate: z.optional(z.boolean()),
  translations: z.optional(translationsSchema),
  description: z.optional(descriptionSchema),
});

/** Term as listed in Studio. */
export const listedGlossaryTermSchema = z.looseObject({
  /** Absent for the terms of the configuration, which are read only. */
  id: z.optional(z.string()),
  /** Where the term is declared: the pushed configuration, or Studio. */
  source: z.enum(['configuration', 'studio']),
  term: z.string(),
  translate: z.boolean(),
  translations: z.record(z.string(), z.string()),
  description: z.optional(z.string()),
  creatorId: z.optional(z.string()),
  createdAt: z.optional(dateTimeSchema),
  updatedAt: z.optional(dateTimeSchema),
});

const termIdParamsSchema = z.object({ termId: objectIdSchema });

/** REST contract of the `/api/glossary` routes. */
export const glossaryContract = defineRouteGroup({
  prefix: '/api/glossary',
  tag: 'Glossary',
  routes: {
    getGlossary: defineRoute({
      method: 'GET',
      path: '/',
      summary:
        'List the glossary of the selected project: the terms of its configuration, then those added in Studio',
      schemas: {
        response: {
          200: responseDataSchema(z.array(listedGlossaryTermSchema)),
        },
      },
    }),
    addGlossaryTerm: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Add a term to the glossary of the selected project',
      schemas: {
        body: glossaryTermSchema,
        response: { 200: responseDataSchema(listedGlossaryTermSchema) },
      },
    }),
    updateGlossaryTerm: defineRoute({
      method: 'PUT',
      path: '/:termId',
      summary:
        'Update a term added in Studio. The locales left out keep their translation, an empty one removes it',
      schemas: {
        params: termIdParamsSchema,
        body: z.partial(glossaryTermSchema),
        response: { 200: responseDataSchema(listedGlossaryTermSchema) },
      },
    }),
    deleteGlossaryTerm: defineRoute({
      method: 'DELETE',
      path: '/:termId',
      summary: 'Delete a term added in Studio',
      schemas: {
        params: termIdParamsSchema,
        response: { 200: responseDataSchema(listedGlossaryTermSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/glossary` group, by name. */
export type GlossaryRoutes = (typeof glossaryContract)['routes'];

export type GlossaryTermAPI = z.output<typeof listedGlossaryTermSchema>;
export type GetGlossaryResult = ResponseData<GlossaryTermAPI[]>;
export type AddGlossaryTermBody = RouteBodyInput<
  GlossaryRoutes['addGlossaryTerm']
>;
export type AddGlossaryTermResult = ResponseData<GlossaryTermAPI>;
export type UpdateGlossaryTermParams = RouteParams<
  GlossaryRoutes['updateGlossaryTerm']
>;
export type UpdateGlossaryTermBody = RouteBodyInput<
  GlossaryRoutes['updateGlossaryTerm']
>;
export type UpdateGlossaryTermResult = ResponseData<GlossaryTermAPI>;
export type DeleteGlossaryTermParams = RouteParams<
  GlossaryRoutes['deleteGlossaryTerm']
>;
export type DeleteGlossaryTermResult = ResponseData<GlossaryTermAPI>;
