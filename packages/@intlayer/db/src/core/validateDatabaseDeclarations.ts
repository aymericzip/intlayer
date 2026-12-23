import type { DatabaseTableConfig } from '@intlayer/types/config';
import { analyzeTableSchema, type JsonSchemaNode } from './jsonSchema';
import { DATABASE_LIMITS } from './limits';
import type { SchemaIssue, SchemaIssues } from './schemaIssues';
import { normalizeTableIndex } from './tableDefinition';
import { validateTableAccessRules } from './validateAccessRules';
import { validateTableSchema } from './validateTableSchema';
import { DEFAULT_VARIANT } from './variants';

/** One entry of `database.tables`, with the JSON Schema of its shape. */
export type DatabaseTableDeclaration = {
  name: string;
  /** `undefined` when `schemas` has no entry of this name. */
  jsonSchema: JsonSchemaNode | undefined;
  config: DatabaseTableConfig;
};

/** Context of {@link validateDatabaseDeclarations}. */
export type ValidateDatabaseDeclarationsOptions = {
  /** Number of locales of the project. */
  localeCount: number;
  /**
   * Whether `database.auth` declares an issuer, required by `owner` rules.
   *
   * Default: `false`
   */
  hasAuth?: boolean;
};

/**
 * Checks every table of `database.tables` and the links between them (spec
 * §4.6): reference targets, relations, indexes, variant names and access
 * rules (§9.7, §10.2.6). Runs in the
 * CLI before the push and again in the backend.
 *
 * @param declarations - Declared tables with their JSON Schema.
 * @param options - Locale count.
 * @returns Errors (the push is refused) and warnings.
 */
export const validateDatabaseDeclarations = (
  declarations: DatabaseTableDeclaration[],
  options: ValidateDatabaseDeclarationsOptions
): SchemaIssues => {
  const issues: SchemaIssues = [];
  const declaredTables = new Set(
    declarations.map((declaration) => declaration.name)
  );
  const analyses = new Map(
    declarations
      .filter((declaration) => declaration.jsonSchema?.type === 'object')
      .map((declaration) => [
        declaration.name,
        analyzeTableSchema(declaration.jsonSchema as JsonSchemaNode),
      ])
  );

  for (const declaration of declarations) {
    const createIssue = (
      code: SchemaIssue['code'],
      message: string,
      path?: string
    ): SchemaIssue => ({
      severity: 'error',
      code,
      table: declaration.name,
      message,
      ...(path ? { path } : {}),
    });

    if (!declaration.jsonSchema) {
      issues.push(
        createIssue(
          'TABLE_NOT_IN_SCHEMAS',
          `database.tables.${declaration.name} has no schema of the same name in "schemas".`
        )
      );
      continue;
    }

    issues.push(
      ...validateTableSchema(declaration.name, declaration.jsonSchema, {
        localeCount: options.localeCount,
        declaredTables,
      })
    );

    const analysis = analyses.get(declaration.name);

    if (!analysis) continue;

    issues.push(
      ...validateTableAccessRules(
        declaration.name,
        declaration.config,
        analysis,
        {
          hasAuth: options.hasAuth ?? false,
        }
      )
    );

    for (const [relationName, relation] of Object.entries(
      declaration.config.relations ?? {}
    )) {
      if (analysis.fieldsByPath.has(relationName)) {
        issues.push(
          createIssue(
            'RELATION_NAME_CONFLICT',
            `Relation "${relationName}" has the name of a field.`,
            relationName
          )
        );
      }

      const holderTable = relation.table ?? declaration.name;
      const holderAnalysis = analyses.get(holderTable);

      if (!holderAnalysis) {
        issues.push(
          createIssue(
            'UNKNOWN_RELATION_TABLE',
            `Relation "${relationName}" points to "${holderTable}", missing from database.tables.`,
            relationName
          )
        );
        continue;
      }

      const holderField = holderAnalysis.fieldsByPath.get(relation.field);

      if (!holderField || holderField.depth > 0) {
        issues.push(
          createIssue(
            'UNKNOWN_RELATION_FIELD',
            `Relation "${relationName}" uses "${holderTable}.${relation.field}", which is not a top-level field.`,
            relationName
          )
        );
        continue;
      }

      if (!holderField.reference) {
        issues.push(
          createIssue(
            'RELATION_NOT_REFERENCE',
            `Relation "${relationName}" needs "${holderTable}.${relation.field}" to be declared with id().`,
            relationName
          )
        );
        continue;
      }

      if (relation.table && holderField.reference.ref !== declaration.name) {
        issues.push(
          createIssue(
            'RELATION_TARGET_MISMATCH',
            `Inverse relation "${relationName}": "${holderTable}.${relation.field}" references "${holderField.reference.ref}", not "${declaration.name}".`,
            relationName
          )
        );
      }
    }

    for (const declaredIndex of declaration.config.indexes ?? []) {
      const index = normalizeTableIndex(declaredIndex);
      const indexName = index.fields.join(',');

      if (index.fields.length > DATABASE_LIMITS.maxIndexFields) {
        issues.push(
          createIssue(
            'INDEX_TOO_MANY_FIELDS',
            `An index holds at most ${DATABASE_LIMITS.maxIndexFields} fields.`,
            indexName
          )
        );
      }

      const indexedFields = index.fields.map((path) =>
        analysis.fieldsByPath.get(path)
      );

      index.fields.forEach((path, position) => {
        if (!indexedFields[position]) {
          issues.push(
            createIssue(
              'UNKNOWN_INDEX_FIELD',
              `Index field "${path}" does not exist.`,
              indexName
            )
          );
        }
      });

      const arrayFieldCount = indexedFields.filter(
        (field) => field && (field.kind === 'array' || field.insideArray)
      ).length;

      if (arrayFieldCount > 1) {
        issues.push(
          createIssue(
            'INDEX_MULTIPLE_ARRAYS',
            'A compound index can hold only one array field.',
            indexName
          )
        );
      }
    }

    const variants = declaration.config.variants;
    const variantNames =
      typeof variants === 'object' ? (variants.names ?? []) : [];

    for (const variantName of variantNames) {
      if (
        variantName === DEFAULT_VARIANT ||
        !DATABASE_LIMITS.variantNamePattern.test(variantName)
      ) {
        issues.push(
          createIssue(
            'INVALID_VARIANT_NAME',
            `Variant name "${variantName}" is reserved or invalid (letters, digits, "_" and "-", at most 64).`,
            variantName
          )
        );
      }
    }
  }

  return issues;
};
