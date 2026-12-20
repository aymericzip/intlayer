import { describe, expect, it } from 'bun:test';
import type {
  DatabaseAuthConfig,
  DatabaseTableConfig,
} from '@intlayer/types/config';
import { z } from 'zod';
import { translatable } from '../schema/metadata';
import { serializeTableSchema } from '../schema/serializeTableSchema';
import { analyzeTableSchema } from './jsonSchema';
import type { SchemaIssue } from './schemaIssues';
import {
  validateDatabaseAuth,
  validateTableAccessRules,
} from './validateAccessRules';

const { jsonSchema } = await serializeTableSchema(
  'restaurant',
  z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']),
    seo: z.optional(z.object({ title: z.string() })),
  })
);
const analysis = analyzeTableSchema(jsonSchema);

/** `severity:code:path` of each issue, sorted. */
const describeIssues = (issues: SchemaIssue[]): string[] =>
  issues
    .map((issue) => `${issue.severity}:${issue.code}:${issue.path ?? ''}`)
    .sort();

/** Validates the rules of the `restaurant` table, with auth by default. */
const validate = (config: DatabaseTableConfig, hasAuth = true): string[] =>
  describeIssues(
    validateTableAccessRules('restaurant', config, analysis, { hasAuth })
  );

const ownerRule = {
  field: 'ownerId',
  allow: ['read', 'insert', 'update', 'delete'],
  writableFields: ['name', 'description'],
} satisfies DatabaseTableConfig['owner'];

describe('validateTableAccessRules', () => {
  it('accepts a complete restaurant table', () => {
    expect(
      validate({
        indexes: [['ownerId'], ['status']],
        publicRead: {
          where: { status: 'published' },
          fields: ['name', 'description'],
        },
        owner: ownerRule,
      })
    ).toEqual([
      // `status` is required and only the server writes it
      'warning:OWNER_INSERT_MISSING_REQUIRED:status',
    ]);
  });

  it('checks the fields and the filter of publicRead', () => {
    expect(
      validate({
        publicRead: {
          where: { description: 'x', status: 'published' },
          fields: ['name', 'seo.title', 'missing'],
        },
      })
    ).toEqual([
      'error:PUBLIC_READ_TRANSLATABLE_FILTER:description',
      'error:PUBLIC_READ_UNKNOWN_FIELD:missing',
      'error:PUBLIC_READ_UNKNOWN_FIELD:seo.title',
      'warning:PUBLIC_READ_FILTER_NOT_INDEXED:status',
    ]);
    expect(validate({ publicRead: { where: { price: 1 } } })).toEqual([
      'error:PUBLIC_READ_INVALID_FILTER:',
    ]);
  });

  it('requires auth and an indexed string owner field', () => {
    expect(validate({ owner: ownerRule }, false)).toEqual([
      'error:OWNER_FIELD_NOT_INDEXED:ownerId',
      'error:OWNER_WITHOUT_AUTH:',
      'warning:OWNER_INSERT_MISSING_REQUIRED:status',
    ]);
    expect(
      validate({
        owner: { field: 'description', allow: ['read'] },
      })
    ).toEqual(['error:OWNER_FIELD_INVALID:description']);
  });

  it('requires explicit writable fields, without the owner field', () => {
    expect(
      validate({
        indexes: [['ownerId']],
        owner: { field: 'ownerId', allow: ['update'] },
      })
    ).toEqual(['error:OWNER_WRITABLE_FIELDS_REQUIRED:']);
    expect(
      validate({
        indexes: [['ownerId']],
        owner: {
          field: 'ownerId',
          allow: ['update'],
          writableFields: ['ownerId', 'unknown'],
        },
      })
    ).toEqual([
      'error:OWNER_FIELD_WRITABLE:ownerId',
      'error:OWNER_UNKNOWN_WRITABLE_FIELD:unknown',
    ]);
  });
});

describe('validateDatabaseAuth', () => {
  const issuer = {
    jwksURL: 'https://example.com/api/auth/jwks',
    issuer: 'https://example.com',
    audience: 'intlayer',
  };
  const validateAuth = (auth: DatabaseAuthConfig): string[] =>
    describeIssues(validateDatabaseAuth(auth));

  it('accepts https and local http', () => {
    expect(validateAuth({ jwt: issuer })).toEqual([]);
    expect(
      validateAuth({
        jwt: { ...issuer, jwksURL: 'http://localhost:3000/api/auth/jwks' },
      })
    ).toEqual([]);
  });

  it('refuses plain http, wildcards and duplicate issuers', () => {
    expect(
      validateAuth({
        jwt: [
          { ...issuer, jwksURL: 'http://example.com/jwks' },
          { ...issuer, audience: '*' },
        ],
      })
    ).toEqual([
      'error:AUTH_DUPLICATE_ISSUER:https://example.com',
      'error:AUTH_INSECURE_JWKS_URL:https://example.com',
      'error:AUTH_WILDCARD:https://example.com',
    ]);
  });

  it('warns about keys shared by every project of a provider', () => {
    expect(
      validateAuth({
        jwt: {
          jwksURL:
            'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
          issuer: 'https://securetoken.google.com/my-project',
          audience: 'my-project',
        },
      })
    ).toEqual([
      'warning:AUTH_SHARED_JWKS:https://securetoken.google.com/my-project',
    ]);
  });
});
