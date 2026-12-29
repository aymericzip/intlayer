/**
 * Seeds the blog tables of Intlayer Database. Server only: writes need the
 * project access key.
 *
 * Prerequisites:
 * 1. `auth.clientId` in `intlayer.config.ts` and `INTLAYER_CLIENT_SECRET` in
 *    `.env`, for an access key allowed to write to the database.
 * 2. The tables pushed to the backend: `bun run db:push`.
 * 3. The functions of the `.db.ts` files detected: `intlayer build`, or a dev
 *    server started once.
 *
 * Run with `bun run db:seed`. Running it twice changes nothing.
 */
import {
  author,
  blogPost,
  comment,
  db,
  isDatabaseError,
  tag,
} from '@intlayer/db';

const WELCOME_POST_SLUG = 'hello-intlayer-database';

const seed = async (): Promise<void> => {
  // `slug` is monolingual: no locale needed to find it.
  const existingPost = await blogPost.getPostBySlug({
    slug: WELCOME_POST_SLUG,
  });

  if (existingPost) {
    console.info(`[db:seed] "${WELCOME_POST_SLUG}" exists, nothing to do.`);
    return;
  }

  // Strings are written in English; Auto-fill translates the translatable
  // fields into French and Spanish after the write.
  const authorInsert = author.insertOperation(
    {
      name: 'Ada Lovelace',
      bio: 'Writes about multilingual content and the tools that ship it.',
    },
    { locale: 'en' }
  );
  const i18nTagInsert = tag.insertOperation(
    { label: 'Internationalization' },
    { locale: 'en' }
  );
  // Without `locale`, a translatable field takes one value per locale: these
  // translations are written by hand, Auto-fill leaves them alone.
  const databaseTagInsert = tag.insertOperation({
    label: { en: 'Database', fr: 'Base de données', es: 'Base de datos' },
  });

  // One transaction. The posts reference the author and the tags inserted in
  // the same batch through the placeholder `id` of their operations.
  await db.batch([
    authorInsert,
    i18nTagInsert,
    databaseTagInsert,
    blogPost.insertOperation(
      {
        slug: WELCOME_POST_SLUG,
        title: 'Hello, Intlayer Database',
        excerpt:
          'Tables declared in zod, multilingual fields translated by Auto-fill, and record variants for A/B tests.',
        content: [
          '## Why a database?',
          '',
          'Dictionaries hold the texts of the interface. A **table** holds the data you create, list and edit in bulk: products, articles, FAQs.',
          '',
          '- Fields are monolingual by default',
          '- `translatable()` fields are translated by Auto-fill',
          '- `id()` references are checked by the backend',
        ].join('\n'),
        authorId: authorInsert.id,
        tagIds: [i18nTagInsert.id, databaseTagInsert.id],
        publishedAt: new Date('2026-12-13T09:00:00.000Z'),
      },
      { locale: 'en' }
    ),
    blogPost.insertOperation(
      {
        slug: 'localized-slugs',
        title: 'Monolingual and multilingual fields',
        excerpt:
          'Slugs, prices and dates keep one value for every locale. Titles and bodies get one per locale.',
        content:
          'Wrap a field in `translatable()` only when it must differ per locale, so ids and slugs never reach the AI.',
        authorId: authorInsert.id,
        tagIds: [i18nTagInsert.id],
        publishedAt: new Date('2026-12-01T09:00:00.000Z'),
      },
      { locale: 'en' }
    ),
  ]);

  const welcomePost = await blogPost.getPostBySlug({
    slug: WELCOME_POST_SLUG,
  });

  if (!welcomePost) return;

  await comment.addComment({
    postId: welcomePost._id,
    authorName: 'Grace',
    body: 'Does `include` load the comments in the same request?',
  });
  await comment.addComment({
    postId: welcomePost._id,
    authorName: 'Alan',
    body: 'Yes: one HTTP request, one `in` query per relation.',
  });

  // Group B of the A/B test: only the title changes.
  await blogPost.startTitleTest(
    {
      postId: welcomePost._id,
      shortTitle: 'Intlayer Database in 5 minutes',
    },
    { locale: 'en' }
  );

  console.info(`[db:seed] Seeded "${WELCOME_POST_SLUG}" and its A/B test.`);
};

try {
  await seed();
} catch (error) {
  if (isDatabaseError(error)) {
    console.error(`[db:seed] ${error.code}: ${error.message}`);
  }

  throw error;
}
