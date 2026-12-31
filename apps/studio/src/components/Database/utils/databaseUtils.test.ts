import { describe, expect, it } from 'bun:test';
import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import { blogPostRecord, blogPostTable } from './blogPostTable.fixture';
import { applyColumnPreferences } from './columnPreferences';
import {
  getActionLockReason,
  getFieldLockReason,
  hasDatabasePermission,
  isProductionEnvironment,
} from './databaseAccess';
import {
  buildWhereInput,
  getFieldFilterDescriptors,
  hasTranslatableTextFilter,
  parseFilterState,
  serializeFilterState,
} from './fieldFilters';
import { getFormFields } from './formFields';
import { recordsToCsv } from './recordsExport';
import {
  diffTableVersions,
  getTypeName,
  jsonSchemaToTypeScript,
} from './schemaPresentation';
import { formatBytes, getStorageLevel } from './storage';
import {
  analyzeTable,
  formatRecordTitle,
  getDisplayFieldPath,
  getMissingTranslationRecordIds,
  getSortableState,
  getTopLevelFields,
  resolveCellValue,
} from './tableFields';
import {
  getAutoFillTarget,
  previewTranslatableEdit,
} from './translationPreview';
import { validateRecordData } from './validateRecordData';
import {
  formatVariantLabel,
  getProtectedVariantFields,
  getVariantNameIssue,
} from './variantFields';

const analysis = analyzeTable(blogPostTable);
const topLevelFields = getTopLevelFields(analysis);
const fieldByPath = (path: string) => {
  const field = topLevelFields.find((candidate) => candidate.path === path);

  if (!field) throw new Error(`Unknown field ${path}`);

  return field;
};

describe('grid columns', () => {
  it('sorts on any scalar field in shared storage, never on arrays (UI-21)', () => {
    expect(getSortableState(fieldByPath('views'), blogPostTable)).toEqual({
      sortable: true,
    });
    expect(getSortableState(fieldByPath('tagIds'), blogPostTable)).toEqual({
      sortable: false,
      reason: 'notScalar',
    });
    expect(getSortableState(fieldByPath('seo'), blogPostTable)).toEqual({
      sortable: false,
      reason: 'notScalar',
    });
  });

  it('sorts on indexed fields only in dedicated storage (UI-21)', () => {
    const dedicatedTable = { ...blogPostTable, storage: 'dedicated' as const };

    expect(getSortableState(fieldByPath('slug'), dedicatedTable)).toEqual({
      sortable: true,
    });
    expect(getSortableState(fieldByPath('views'), dedicatedTable)).toEqual({
      sortable: false,
      reason: 'notIndexed',
    });
  });

  it('names a record by its first text field', () => {
    expect(getDisplayFieldPath(analysis)).toBe('title');
  });

  it('prefers a title or a name over the texts declared before it', () => {
    const getDisplayPathOf = (
      properties: DatabaseTableAPI['jsonSchema']['properties']
    ) =>
      getDisplayFieldPath(
        analyzeTable({
          ...blogPostTable,
          jsonSchema: { type: 'object', properties },
        })
      );
    const text = { type: 'string' } as const;
    const markdown = {
      type: 'string',
      intlayer: { translatable: true, format: 'markdown' },
    } as const;

    expect(getDisplayPathOf({ bio: text, name: text })).toBe('name');
    expect(
      getDisplayPathOf({ content: markdown, slug: text, title: text })
    ).toBe('title');
    expect(getDisplayPathOf({ notes: markdown, city: text })).toBe('city');
    expect(getDisplayPathOf({ content: markdown })).toBe('content');
    expect(getDisplayPathOf({ views: { type: 'integer' } })).toBe('_id');
  });

  it('makes a one-line title from a markdown text', () => {
    expect(formatRecordTitle('Hello')).toBe('Hello');
    expect(formatRecordTitle(undefined)).toBe('');
    expect(formatRecordTitle('snake_case name')).toBe('snake_case name');
    expect(formatRecordTitle('\n## A **bold** [link](/url)\n\nBody')).toBe(
      'A bold link'
    );
    expect(
      formatRecordTitle(
        'Dictionaries hold the texts of the interface. A **table** holds the data you create.'
      )
    ).toBe('Dictionaries hold the texts of the interface. A table holds…');
  });

  it('shows a fallback value with the locale it comes from (UI-23)', () => {
    expect(
      resolveCellValue({
        record: blogPostRecord,
        field: fieldByPath('title'),
        locale: 'fr',
        defaultLocale: 'en',
      })
    ).toEqual({
      value: 'Bonjour',
      locale: 'fr',
      isFallback: false,
      status: 'auto',
    });

    // `es` is pending: the source value is shown instead
    expect(
      resolveCellValue({
        record: blogPostRecord,
        field: fieldByPath('title'),
        locale: 'es',
        defaultLocale: 'en',
      })
    ).toEqual({
      value: 'Hello',
      locale: 'en',
      isFallback: true,
      status: 'pending',
    });
  });

  it('keeps monolingual values as they are', () => {
    expect(
      resolveCellValue({
        record: blogPostRecord,
        field: fieldByPath('slug'),
        locale: 'fr',
        defaultLocale: 'en',
      })
    ).toEqual({ value: 'hello', isFallback: false });
  });
});

describe('grid filters (UI-22)', () => {
  const descriptors = getFieldFilterDescriptors(topLevelFields);
  const descriptorOf = (path: string) =>
    descriptors.find((descriptor) => descriptor.path === path);

  it('generates a control per field kind', () => {
    expect(descriptorOf('title')).toEqual({
      path: 'title',
      type: 'text',
      translatable: true,
    });
    expect(descriptorOf('views')).toEqual({ path: 'views', type: 'number' });
    expect(descriptorOf('publishedAt')).toEqual({
      path: 'publishedAt',
      type: 'date',
    });
    expect(descriptorOf('status')).toEqual({
      path: 'status',
      type: 'enum',
      options: ['draft', 'published'],
    });
    expect(descriptorOf('featured')).toEqual({
      path: 'featured',
      type: 'boolean',
    });
    expect(descriptorOf('authorId')).toEqual({
      path: 'authorId',
      type: 'reference',
      table: 'author',
      many: false,
    });
    expect(descriptorOf('tagIds')).toEqual({
      path: 'tagIds',
      type: 'reference',
      table: 'tag',
      many: true,
    });
    expect(descriptorOf('seo')).toBeUndefined();
  });

  it('combines a localized text search with explicit filters', () => {
    const fields = descriptors.filter(({ path }) =>
      ['title', 'slug', 'featured'].includes(path)
    );
    expect(hasTranslatableTextFilter(fields, {}, 'coffee')).toBe(true);
    expect(
      buildWhereInput(fields, { featured: { equals: 'true' } }, ' coffee ')
    ).toEqual({
      and: [
        { featured: { eq: true } },
        {
          or: [
            { title: { contains: 'coffee' } },
            { slug: { contains: 'coffee' } },
          ],
        },
      ],
    });
    expect(buildWhereInput(fields, {}, '  ')).toBeUndefined();
  });

  it('builds the where clause of the active filters', () => {
    expect(
      buildWhereInput(descriptors, {
        title: { contains: ' crous ' },
        views: { min: '1', max: '' },
        status: { values: ['published'] },
        featured: { equals: 'false' },
        tagIds: { referenceId: 'tag-1' },
        slug: { contains: '' },
      })
    ).toEqual({
      and: [
        { title: { contains: 'crous' } },
        { views: { gte: 1 } },
        { status: { in: ['published'] } },
        { featured: { eq: false } },
        { tagIds: { has: 'tag-1' } },
      ],
    });
  });

  it('returns no clause without active filter', () => {
    expect(buildWhereInput(descriptors, { slug: { contains: ' ' } })).toBe(
      undefined
    );
  });

  it('detects a filter on a translatable text', () => {
    expect(
      hasTranslatableTextFilter(descriptors, { title: { contains: 'a' } })
    ).toBe(true);
    expect(
      hasTranslatableTextFilter(descriptors, { slug: { contains: 'a' } })
    ).toBe(false);
  });

  it('round-trips the filters through the URL, dropping empty ones', () => {
    const serialized = serializeFilterState({
      status: { values: ['draft'] },
      slug: { contains: '' },
    });

    expect(parseFilterState(serialized)).toEqual({
      status: { values: ['draft'] },
    });
    expect(parseFilterState('{not json')).toEqual({});
  });
});

describe('generated form (UI-30)', () => {
  const fields = getFormFields(blogPostTable.jsonSchema);
  const controlOf = (name: string) =>
    fields.find((field) => field.name === name)?.control;

  it('picks a control per schema', () => {
    expect(controlOf('title')).toEqual({ control: 'input' });
    expect(controlOf('body')).toEqual({ control: 'markdown' });
    expect(controlOf('summary')).toEqual({ control: 'textarea' });
    expect(controlOf('views')).toEqual({ control: 'number', integer: true });
    expect(controlOf('rating')).toEqual({ control: 'number', integer: false });
    expect(controlOf('status')).toEqual({
      control: 'select',
      options: ['draft', 'published'],
    });
    expect(controlOf('featured')).toEqual({ control: 'switch' });
    expect(controlOf('publishedAt')).toEqual({
      control: 'date',
      withTime: true,
    });
    expect(controlOf('authorId')).toEqual({
      control: 'reference',
      table: 'author',
    });
    expect(controlOf('tagIds')).toEqual({
      control: 'referenceList',
      table: 'tag',
      maxItems: 5,
    });
    expect(controlOf('seo')).toMatchObject({ control: 'object' });
    expect(controlOf('links')).toMatchObject({
      control: 'array',
      item: { control: 'object' },
    });
  });

  it('marks translatable, nullable and required fields', () => {
    const title = fields.find((field) => field.name === 'title');
    const rating = fields.find((field) => field.name === 'rating');
    const featured = fields.find((field) => field.name === 'featured');

    expect(title?.translatable).toEqual({ translatable: true });
    expect(title?.required).toBe(true);
    expect(rating?.nullable).toBe(true);
    // A default makes the field optional in the form
    expect(featured?.required).toBe(false);
  });
});

describe('browser validation (UI-31)', () => {
  const fields = getFormFields(blogPostTable.jsonSchema);

  it('accepts a valid record', () => {
    expect(validateRecordData(fields, blogPostRecord.data, 'en')).toEqual({});
  });

  it('reports the rules of the schema under each field', () => {
    const issues = validateRecordData(
      fields,
      {
        ...blogPostRecord.data,
        title: { fr: 'Bonjour' },
        slug: 'Not a slug',
        views: -1,
        status: 'archived',
        tagIds: ['1', '2', '3', '4', '5', '6'],
        seo: { description: 'x'.repeat(161) },
        links: [{ label: '', url: 'not a url' }],
      },
      'en'
    );

    expect(issues).toEqual({
      title: { code: 'required', locale: 'en' },
      slug: { code: 'pattern' },
      views: { code: 'minimum', limit: 0 },
      status: { code: 'enum' },
      tagIds: { code: 'maxItems', limit: 5 },
      'seo.description': { code: 'maxLength', limit: 160 },
      // An empty text reads as a missing value in a form
      'links.0.label': { code: 'required' },
      'links.0.url': { code: 'format' },
    });
  });

  it('checks every locale of a translatable value', () => {
    expect(
      validateRecordData(
        fields,
        { ...blogPostRecord.data, title: { en: 'Hi', fr: 'x'.repeat(121) } },
        'en'
      )
    ).toEqual({ title: { code: 'maxLength', limit: 120, locale: 'fr' } });
  });

  it('accepts null on a nullable field', () => {
    expect(
      validateRecordData(fields, { ...blogPostRecord.data, rating: null }, 'en')
    ).toEqual({});
  });
});

describe('permissions in the UI', () => {
  const editor = {
    permissions: [
      'databaseSchema:read',
      'databaseRecord:read',
      'databaseRecord:write',
    ],
    roles: ['project_user'],
    allowedLocales: null,
  } satisfies Parameters<typeof getFieldLockReason>[0];

  it('reads the permissions of the session (UI-80, UI-81)', () => {
    expect(hasDatabasePermission(editor, 'databaseSchema:read')).toBe(true);
    expect(hasDatabasePermission(editor, 'databaseSchema:admin')).toBe(false);
    expect(hasDatabasePermission(undefined, 'databaseSchema:read')).toBe(false);
  });

  it('locks every field without the write permission', () => {
    expect(
      getFieldLockReason(
        { ...editor, permissions: ['databaseRecord:read'] },
        { translatable: false, sourceLocale: 'en' }
      )
    ).toBe('permission');
  });

  it('locks other locales and monolingual fields for a restricted member (UI-37)', () => {
    const restricted = { ...editor, allowedLocales: ['fr' as const] };

    expect(
      getFieldLockReason(restricted, {
        translatable: true,
        locale: 'fr',
        sourceLocale: 'en',
      })
    ).toBe(null);
    expect(
      getFieldLockReason(restricted, {
        translatable: true,
        locale: 'es',
        sourceLocale: 'en',
      })
    ).toBe('locale');
    expect(
      getFieldLockReason(restricted, {
        translatable: false,
        sourceLocale: 'en',
      })
    ).toBe('monolingual');
  });

  it('lets a reviewer edit translations only (UI-82)', () => {
    const reviewer = { ...editor, roles: ['project_reviewer' as const] };

    expect(
      getFieldLockReason(reviewer, {
        translatable: true,
        locale: 'fr',
        sourceLocale: 'en',
      })
    ).toBe(null);
    expect(
      getFieldLockReason(reviewer, {
        translatable: true,
        locale: 'en',
        sourceLocale: 'en',
      })
    ).toBe('reviewer');
    expect(
      getFieldLockReason(reviewer, { translatable: false, sourceLocale: 'en' })
    ).toBe('reviewer');
  });

  it('keeps the locale restriction of a reviewer (UI-37, UI-82)', () => {
    const reviewer = {
      ...editor,
      roles: ['project_reviewer' as const],
      allowedLocales: ['fr' as const],
    };

    expect(
      getFieldLockReason(reviewer, {
        translatable: true,
        locale: 'fr',
        sourceLocale: 'en',
      })
    ).toBe(null);
    expect(
      getFieldLockReason(reviewer, {
        translatable: true,
        locale: 'es',
        sourceLocale: 'en',
      })
    ).toBe('locale');
  });

  it('opens translation actions only to a reviewer (UI-82)', () => {
    const reviewer = { ...editor, roles: ['project_reviewer' as const] };

    expect(getActionLockReason(reviewer, 'databaseRecord:write')).toBe(
      'reviewer'
    );
    expect(getActionLockReason(reviewer, 'databaseRecord:write', true)).toBe(
      null
    );
    expect(getActionLockReason(editor, 'databaseRecord:write')).toBe(null);
    expect(
      getActionLockReason(
        { ...editor, permissions: [] },
        'databaseRecord:write'
      )
    ).toBe('permission');
  });

  it('treats a missing or default environment as production', () => {
    expect(isProductionEnvironment(null)).toBe(true);
    expect(isProductionEnvironment({ isDefault: true })).toBe(true);
    expect(isProductionEnvironment({ isDefault: false })).toBe(false);
  });
});

describe('translation statuses before saving', () => {
  const autoFill = getAutoFillTarget(blogPostTable.options, undefined, [
    'en',
    'fr',
    'es',
  ]);
  const title = blogPostRecord.data.title as Record<string, string>;

  it('marks an edited translation as manual (UI-33)', () => {
    const preview = previewTranslatableEdit({
      savedValue: title,
      savedTranslations: blogPostRecord.translations?.title,
      draftValue: { ...title, fr: 'Salut' },
      sourceLocale: 'en',
      autoFill,
    });

    expect(preview.statuses.fr).toBe('manual');
    expect(preview.changedLocales).toEqual(['fr']);
    expect(preview.invalidatedCount).toBe(0);
  });

  it('counts the translations a source change sends back (UI-34)', () => {
    const preview = previewTranslatableEdit({
      savedValue: title,
      savedTranslations: blogPostRecord.translations?.title,
      draftValue: { ...title, en: 'Hello world' },
      sourceLocale: 'en',
      autoFill,
    });

    expect(preview.statuses.fr).toBe('pending');
    // `es` was already pending: it is not counted
    expect(preview.invalidatedCount).toBe(1);
  });

  it('disables Auto-fill when the table or the field turns it off', () => {
    expect(
      getAutoFillTarget({ autoFill: false }, undefined, ['en']).enabled
    ).toBe(false);
    expect(getAutoFillTarget({ autoFill: true }, false, ['en']).enabled).toBe(
      false
    );
  });
});

describe('variants', () => {
  it('protects unique and reference fields (UI-42)', () => {
    expect([
      ...getProtectedVariantFields(topLevelFields, blogPostTable.options),
    ]).toEqual(['slug', 'authorId', 'tagIds']);
  });

  it('accepts only the names of the configuration (UI-41)', () => {
    const { options } = blogPostTable;

    expect(getVariantNameIssue('short', options, [])).toBe(null);
    expect(getVariantNameIssue('default', options, [])).toBe('reserved');
    expect(getVariantNameIssue('medium', options, [])).toBe('notAllowed');
    expect(getVariantNameIssue('short', options, ['short'])).toBe('exists');
    expect(getVariantNameIssue(' ', options, [])).toBe('empty');
  });

  it('summarizes an object variant', () => {
    expect(formatVariantLabel({ tenant: 'school1', tier: 2 })).toBe(
      'tenant: school1, tier: 2'
    );
  });
});

describe('storage gauge (UI-13)', () => {
  it('turns orange at 80 % and red at 100 %', () => {
    expect(getStorageLevel(79, 100)).toBe('normal');
    expect(getStorageLevel(80, 100)).toBe('warning');
    expect(getStorageLevel(100, 100)).toBe('full');
    expect(getStorageLevel(5, null)).toBe('unlimited');
  });

  it('formats sizes in base 1000', () => {
    expect(formatBytes(0, 'en')).toBe('0 B');
    expect(formatBytes(1_500_000, 'en')).toBe('1.5 MB');
  });
});

describe('column preferences (UI-24)', () => {
  it('keeps the saved order and appends new columns', () => {
    expect(
      applyColumnPreferences(['a', 'b', 'c', 'd'], {
        order: ['c', 'a', 'removed'],
        hidden: ['a'],
      })
    ).toEqual({ ordered: ['c', 'a', 'b', 'd'], visible: ['c', 'b', 'd'] });
  });
});

describe('schema page (UI-50, UI-51)', () => {
  it('generates the TypeScript type of the records', () => {
    const type = jsonSchemaToTypeScript(
      getTypeName('blog_post'),
      blogPostTable.jsonSchema
    );

    expect(type).toContain('type BlogPost = {');
    expect(type).toContain('  title: Partial<Record<Locale, string>>;');
    expect(type).toContain("  authorId: Id<'author'>;");
    expect(type).toContain("  tagIds?: Id<'tag'>[];");
    expect(type).toContain('  rating?: number | null;');
    expect(type).toContain('  publishedAt?: Date;');
    expect(type).toContain('  status: "draft" | "published";');
  });

  it('diffs two versions like the push', () => {
    const report = diffTableVersions(
      blogPostTable,
      {
        version: 1,
        schemaHash: 'sha256:01',
        jsonSchema: {
          type: 'object',
          properties: { title: { type: 'string' } },
          required: ['title'],
        },
        createdAt: '2026-12-01',
      },
      {
        version: 2,
        schemaHash: 'sha256:02',
        jsonSchema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            views: { type: 'integer' },
          },
          required: ['title'],
        },
        createdAt: '2026-12-02',
      }
    );

    expect(report.classification).toBe('compatible');
    expect(report.changes).toEqual([
      expect.objectContaining({ kind: 'fieldAdded', path: 'views' }),
    ]);
  });
});

describe('CSV export', () => {
  it('writes one column per locale of a translatable field', () => {
    const csv = recordsToCsv(
      [blogPostRecord],
      [fieldByPath('title'), fieldByPath('slug'), fieldByPath('seo')],
      ['en', 'fr']
    );

    expect(csv.split('\n')).toEqual([
      '_id,title.en,title.fr,slug,seo,_createdAt,_updatedAt',
      'post-1,Hello,Bonjour,hello,"{""description"":""Greetings""}",2026-12-14T00:00:00.000Z,2026-12-14T00:00:00.000Z',
    ]);
  });
});

describe('getMissingTranslationRecordIds', () => {
  const fields = getTopLevelFields(analysis);

  it('lists the records with a value to fill in the locale', () => {
    // `body` has no French value yet
    expect(
      getMissingTranslationRecordIds({
        records: [blogPostRecord],
        fields,
        locale: 'fr',
        defaultLocale: 'en',
      })
    ).toEqual(['post-1']);
  });

  it('never targets the source locale', () => {
    expect(
      getMissingTranslationRecordIds({
        records: [blogPostRecord],
        fields,
        locale: 'en',
        defaultLocale: 'en',
      })
    ).toEqual([]);
  });

  it('skips records whose values are all filled', () => {
    expect(
      getMissingTranslationRecordIds({
        records: [blogPostRecord],
        fields: [fieldByPath('title')],
        locale: 'fr',
        defaultLocale: 'en',
      })
    ).toEqual([]);
  });
});
