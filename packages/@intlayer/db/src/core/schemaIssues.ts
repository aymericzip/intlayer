/** Code of a problem found in a table declaration. */
export type SchemaIssueCode =
  | 'INVALID_TABLE_NAME'
  | 'ROOT_NOT_OBJECT'
  | 'FORBIDDEN_FIELD_NAME'
  | 'UNSUPPORTED_TYPE'
  | 'NON_SERIALIZABLE'
  | 'TRANSLATABLE_NOT_STRING'
  | 'TRANSLATABLE_IN_ARRAY'
  | 'NESTED_REFERENCE'
  | 'REFERENCE_ARRAY_WITHOUT_MAX'
  | 'REFERENCE_ARRAY_TOO_LARGE'
  | 'UNLINK_ON_REQUIRED'
  | 'UNKNOWN_REFERENCE_TABLE'
  | 'SCHEMA_TOO_DEEP'
  | 'DOCUMENT_TOO_LARGE'
  | 'TABLE_NOT_IN_SCHEMAS'
  | 'TOO_MANY_TABLES'
  | 'UNKNOWN_RELATION_FIELD'
  | 'RELATION_NOT_REFERENCE'
  | 'RELATION_TARGET_MISMATCH'
  | 'MIGRATION_MODIFIED'
  | 'MIGRATION_UNKNOWN_TABLE'
  | 'MIGRATION_MIXED'
  | 'TABLE_MIGRATING'
  | 'RELATION_NAME_CONFLICT'
  | 'UNKNOWN_RELATION_TABLE'
  | 'UNKNOWN_INDEX_FIELD'
  | 'INDEX_MULTIPLE_ARRAYS'
  | 'INDEX_TOO_MANY_FIELDS'
  | 'INVALID_VARIANT_NAME'
  | 'PUBLIC_READ_UNKNOWN_FIELD'
  | 'PUBLIC_READ_INVALID_FILTER'
  | 'PUBLIC_READ_TRANSLATABLE_FILTER'
  | 'PUBLIC_READ_FILTER_NOT_INDEXED'
  | 'OWNER_WITHOUT_AUTH'
  | 'OWNER_FIELD_INVALID'
  | 'OWNER_FIELD_NOT_INDEXED'
  | 'OWNER_WRITABLE_FIELDS_REQUIRED'
  | 'OWNER_UNKNOWN_WRITABLE_FIELD'
  | 'OWNER_FIELD_WRITABLE'
  | 'OWNER_INSERT_MISSING_REQUIRED'
  | 'AUTH_INSECURE_JWKS_URL'
  | 'AUTH_WILDCARD'
  | 'AUTH_DUPLICATE_ISSUER'
  | 'AUTH_SHARED_JWKS';

/** A problem found in a table declaration, at push time. */
export type SchemaIssue = {
  /** `error` blocks the push; `warning` is displayed only. */
  severity: 'error' | 'warning';
  code: SchemaIssueCode;
  /** Table name, or `database.auth` for the authentication section. */
  table: string;
  /** Dotted field path, or relation / index name. */
  path?: string;
  message: string;
};

/** Issues of a validation step. */
export type SchemaIssues = SchemaIssue[];

/** Whether a list of issues contains at least one error. */
export const hasSchemaErrors = (issues: SchemaIssues): boolean =>
  issues.some((issue) => issue.severity === 'error');
