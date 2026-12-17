import type { ProductStep } from '~/components/ProductLanding/ProductStepsSection';

type StepCode = Pick<ProductStep, 'fileName' | 'code' | 'lang'>;

/** Code of each setup step of the database landing page. */
export const DATABASE_STEP_CODE: Record<
  'declare' | 'write' | 'read',
  StepCode
> = {
  declare: {
    fileName: 'intlayer.config.ts',
    lang: 'typescript',
    code: `import { id, translatable } from '@intlayer/db/schema';
import type { IntlayerConfig } from 'intlayer';
import { z } from 'zod';

const config: IntlayerConfig = {
  schemas: {
    blogPost: z.object({
      slug: z.string(),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: 'markdown' }),
      authorId: id('author'),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      blogPost: { autoFill: true, publicRead: true },
    },
  },
};

export default config;`,
  },
  write: {
    fileName: 'createPost.ts',
    lang: 'typescript',
    code: `import { db } from './db';

const postId = await db.blogPost.insert(
  {
    slug: 'intlayer-in-five-minutes',
    title: 'Intlayer in five minutes',
    content: '# Hello',
    authorId,
    publishedAt: new Date(),
  },
  { locale: 'en' } // Auto Fill translates title and content
);`,
  },
  read: {
    fileName: 'listPosts.ts',
    lang: 'typescript',
    code: `import { db } from './db';

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date('2026-01-01') } },
  orderBy: { publishedAt: 'desc' },
  limit: 20,
  locale: 'ja',
  select: ['slug', 'title'],
});`,
  },
};
