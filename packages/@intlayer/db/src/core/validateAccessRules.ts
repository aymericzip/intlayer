import type {
  DatabaseAuthConfig,
  DatabaseTableConfig,
} from '@intlayer/types/config';
import { collectFilterFields, normalizeDatabaseAuth } from './accessRules';
import { isDatabaseError } from './DatabaseError';
import { type FilterNode, parseFilter } from './filters';
import type { TableSchemaAnalysis } from './jsonSchema';
import type { SchemaIssue, SchemaIssues } from './schemaIssues';
import { normalizeTableIndex } from './tableDefinition';

/** Table name of the issues of `database.auth`. */
export const DATABASE_AUTH_ISSUE_TABLE = 'database.auth';

/** Hosts whose keys sign the tokens of every customer of a provider. */
const SHARED_JWKS_HOSTS = new Set(['www.googleapis.com', 'googleapis.com']);

/** Hostnames accepted over plain HTTP, for local development. */
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Context of {@link validateTableAccessRules}. */
export type ValidateTableAccessRulesOptions = {
  /** Whether `database.auth` declares at least one issuer. */
  hasAuth: boolean;
};

/**
 * Checks `publicRead` and `owner` of one table against its schema (spec
 * §9.7, §10.2.6).
 *
 * @param table - Table name.
 * @param config - Options of the table.
 * @param analysis - Analyzed schema of the table.
 * @param options - Whether end-user authentication is configured.
 */
export const validateTableAccessRules = (
  table: string,
  config: DatabaseTableConfig,
  analysis: TableSchemaAnalysis,
  options: ValidateTableAccessRulesOptions
): SchemaIssues => {
  const issues: SchemaIssues = [];
  const createIssue = (
    code: SchemaIssue['code'],
    message: string,
    path?: string,
    severity: SchemaIssue['severity'] = 'error'
  ): SchemaIssue => ({
    severity,
    code,
    table,
    message,
    ...(path ? { path } : {}),
  });

  const isTopLevelField = (field: string): boolean =>
    analysis.fieldsByPath.get(field)?.depth === 0;
  // A field leads an index: equality filters on it use the index
  const indexLeaders = new Set(
    (config.indexes ?? []).map(
      (index) => normalizeTableIndex(index).fields[0] ?? ''
    )
  );

  const { publicRead, owner } = config;

  if (typeof publicRead === 'object') {
    for (const field of publicRead.fields ?? []) {
      if (!isTopLevelField(field)) {
        issues.push(
          createIssue(
            'PUBLIC_READ_UNKNOWN_FIELD',
            `publicRead.fields: "${field}" is not a top-level field.`,
            field
          )
        );
      }
    }

    if (publicRead.where) {
      let filter: FilterNode | null = null;

      try {
        filter = parseFilter(publicRead.where, analysis, { locale: '' });
      } catch (error) {
        issues.push(
          createIssue(
            'PUBLIC_READ_INVALID_FILTER',
            `publicRead.where: ${isDatabaseError(error) ? error.message : String(error)}`
          )
        );
      }

      for (const path of new Set(collectFilterFields(filter))) {
        if (analysis.fieldsByPath.get(path)?.translatable) {
          issues.push(
            createIssue(
              'PUBLIC_READ_TRANSLATABLE_FILTER',
              `publicRead.where cannot filter on the translatable field "${path}".`,
              path
            )
          );
        } else if (!path.startsWith('_') && !indexLeaders.has(path)) {
          issues.push(
            createIssue(
              'PUBLIC_READ_FILTER_NOT_INDEXED',
              `publicRead.where filters on "${path}", which leads no index: every public read scans the table.`,
              path,
              'warning'
            )
          );
        }
      }
    }
  }

  if (!owner) return issues;

  if (!options.hasAuth) {
    issues.push(
      createIssue(
        'OWNER_WITHOUT_AUTH',
        'owner needs database.auth: without it, no end-user token can be verified.'
      )
    );
  }

  const ownerField = analysis.fieldsByPath.get(owner.field);

  if (
    !ownerField ||
    ownerField.depth > 0 ||
    ownerField.kind !== 'string' ||
    ownerField.translatable ||
    ownerField.reference
  ) {
    issues.push(
      createIssue(
        'OWNER_FIELD_INVALID',
        `owner.field "${owner.field}" must be a top-level z.string() field, neither translatable nor id().`,
        owner.field
      )
    );
  } else if (!indexLeaders.has(owner.field)) {
    issues.push(
      createIssue(
        'OWNER_FIELD_NOT_INDEXED',
        `owner.field "${owner.field}" must lead an index (indexes: [['${owner.field}']]).`,
        owner.field
      )
    );
  }

  const writes =
    owner.allow.includes('insert') || owner.allow.includes('update');

  if (writes && !owner.writableFields) {
    issues.push(
      createIssue(
        'OWNER_WRITABLE_FIELDS_REQUIRED',
        'owner.writableFields is required when owner.allow holds "insert" or "update".'
      )
    );
  }

  for (const field of owner.writableFields ?? []) {
    if (field === owner.field) {
      issues.push(
        createIssue(
          'OWNER_FIELD_WRITABLE',
          `owner.writableFields cannot hold the owner field "${field}".`,
          field
        )
      );
    } else if (!isTopLevelField(field)) {
      issues.push(
        createIssue(
          'OWNER_UNKNOWN_WRITABLE_FIELD',
          `owner.writableFields: "${field}" is not a top-level field.`,
          field
        )
      );
    }
  }

  if (owner.allow.includes('insert') && owner.writableFields) {
    const writableFields = new Set([...owner.writableFields, owner.field]);

    for (const field of analysis.fields) {
      if (
        field.depth === 0 &&
        !field.optional &&
        !field.hasDefault &&
        !writableFields.has(field.path)
      ) {
        issues.push(
          createIssue(
            'OWNER_INSERT_MISSING_REQUIRED',
            `"${field.path}" is required, without default, and not writable by end users: their insertions will fail validation.`,
            field.path,
            'warning'
          )
        );
      }
    }
  }

  return issues;
};

/**
 * Checks `database.auth`: secure key URLs, exact issuer and audience, one
 * declaration per issuer (spec §9.7).
 *
 * @param auth - Section as declared in the configuration.
 */
export const validateDatabaseAuth = (
  auth: DatabaseAuthConfig | undefined
): SchemaIssues => {
  const issues: SchemaIssues = [];
  const seenIssuers = new Set<string>();
  const createIssue = (
    code: SchemaIssue['code'],
    message: string,
    path: string,
    severity: SchemaIssue['severity'] = 'error'
  ): SchemaIssue => ({
    severity,
    code,
    table: DATABASE_AUTH_ISSUE_TABLE,
    path,
    message,
  });

  for (const { jwksURL, issuer, audience } of normalizeDatabaseAuth(auth)) {
    let parsedURL: URL | null = null;

    try {
      parsedURL = new URL(jwksURL);
    } catch {
      parsedURL = null;
    }

    const isSecure =
      parsedURL?.protocol === 'https:' ||
      (parsedURL?.protocol === 'http:' &&
        LOCAL_HOSTNAMES.has(parsedURL.hostname));

    if (!isSecure) {
      issues.push(
        createIssue(
          'AUTH_INSECURE_JWKS_URL',
          `jwksURL "${jwksURL}" must use https (http is accepted for localhost only).`,
          issuer
        )
      );
    }

    if (parsedURL && SHARED_JWKS_HOSTS.has(parsedURL.hostname)) {
      issues.push(
        createIssue(
          'AUTH_SHARED_JWKS',
          `The keys of "${parsedURL.hostname}" sign the tokens of every project of the provider: only issuer and audience restrict them to yours. Check both.`,
          issuer,
          'warning'
        )
      );
    }

    if (issuer.includes('*') || audience.includes('*')) {
      issues.push(
        createIssue(
          'AUTH_WILDCARD',
          'issuer and audience are compared exactly: wildcards are refused.',
          issuer
        )
      );
    }

    if (seenIssuers.has(issuer)) {
      issues.push(
        createIssue(
          'AUTH_DUPLICATE_ISSUER',
          `Issuer "${issuer}" is declared twice.`,
          issuer
        )
      );
    }

    seenIssuers.add(issuer);
  }

  return issues;
};
