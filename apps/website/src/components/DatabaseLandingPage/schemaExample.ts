import type { PostField } from './blogPosts';

/** Line of the schema that can be highlighted: a field, or Auto Fill. */
export type SchemaStepKey = PostField | 'autoFill';

type SchemaStep = {
  key: SchemaStepKey;
  code: string;
};

/** Steps of the schema, in reading order. */
export const SCHEMA_STEPS: readonly SchemaStep[] = [
  { key: 'slug', code: '    slug: z.string(),' },
  { key: 'title', code: '    title: translatable(z.string().max(120)),' },
  {
    key: 'content',
    code: `    content: translatable(z.string(), {
      format: 'markdown',
    }),`,
  },
  { key: 'authorId', code: "    authorId: id('author')," },
  { key: 'publishedAt', code: '    publishedAt: z.date(),' },
  { key: 'autoFill', code: '  tables: { blogPost: { autoFill: true } },' },
];

const FIELD_STEPS = SCHEMA_STEPS.filter(({ key }) => key !== 'autoFill');
const AUTO_FILL_CODE = SCHEMA_STEPS[SCHEMA_STEPS.length - 1].code;

/** Excerpt of `intlayer.config.ts` declaring the sample table. */
export const SCHEMA_CODE = [
  'schemas: {',
  '  blogPost: z.object({',
  ...FIELD_STEPS.map(({ code }) => code),
  '  }),',
  '},',
  'database: {',
  AUTO_FILL_CODE,
  '},',
].join('\n');

type CodeRange = { firstLine: number; lineCount: number };

/** Lines of the excerpt a step covers, counted from 0. */
export const getStepRange = (key: SchemaStepKey): CodeRange => {
  const code = SCHEMA_STEPS.find((step) => step.key === key)?.code ?? '';
  const codeBefore = SCHEMA_CODE.slice(0, SCHEMA_CODE.indexOf(code));

  return {
    firstLine: codeBefore.split('\n').length - 1,
    lineCount: code.split('\n').length,
  };
};

/**
 * Step reached by the reader.
 *
 * @param progress - Share of the section already scrolled, from 0 to 1.
 */
export const getStepIndex = (progress: number): number =>
  Math.min(
    SCHEMA_STEPS.length - 1,
    Math.max(0, Math.floor(progress * SCHEMA_STEPS.length))
  );
