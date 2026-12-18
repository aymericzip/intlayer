import { id, translatable } from '@intlayer/db/schema';
import { syncJSON } from '@intlayer/sync-json-plugin';
import { syncPO } from '@intlayer/sync-po-plugin';
import { type IntlayerConfig, Locales } from 'intlayer';
import { z } from 'zod';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.ITALIAN],
    defaultLocale: Locales.ENGLISH,
  },
  editor: {
    enabled: true,
    applicationURL: 'http://localhost:5173',
    editorURL: 'http://localhost:8000',
    cmsURL: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    // `intlayer live` streams the CMS changes (dictionaries, feature flags)
    liveSync: true,
  },
  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
    applicationContext: 'This is a test application',
    dataSerialization: 'json',
  },
  content: {
    contentDir: ['./src', './compiler'],
  },
  log: {
    mode: 'verbose',
  },
  dictionary: {
    location: 'hybrid',
    importMode: 'dynamic',
    fill: './{{fileName}}.content.ts',
  },
  compiler: {
    enabled: false,
    output: (ctx) => `./${ctx.fileName}.content.ts`,
    noMetadata: false,
    saveComponents: true,
  },
  routing: {
    storage: ['cookie', 'localStorage', 'header'],
  },
  build: {
    optimize: true,
    minify: true,
    purge: true,
  },

  // Feature flags: read with `useFlag` from `react-intlayer/flags`, edited in
  // `.intlayer/flag/flags.json` or in the CMS while `intlayer live` runs.
  flags: {
    'show-benchmark': {
      type: 'boolean',
      default: false,
      description: 'Shows the content nodes benchmark table',
    },
    'card-theme': {
      type: 'string',
      values: ['indigo', 'emerald', 'amber'],
      default: 'indigo',
      description: 'Accent color of the feature flags card',
    },
    'cta-copy': {
      type: 'string',
      values: ['default', 'urgent'],
      default: 'default',
      description: 'Copy of the call to action, tested against an urgent one',
    },
  },

  experiments: {
    // A/B test: half of the visitors see the `urgent` variant of the
    // `feature-flags-cta` dictionary, the same one on every visit. Force an
    // arm with `?intlayer_force=cta-copy:urgent`.
    'cta-copy': {
      flag: 'cta-copy',
      dictionaries: ['feature-flags-cta'],
      rules: [
        {
          kind: 'experiment',
          experiment: 'cta-copy-test',
          arms: [{ value: 'default' }, { value: 'urgent' }],
        },
      ],
    },
  },

  schemas: {
    user: z.object({
      name: z.string(),
      age: z.number(),
    }),

    // Intlayer Database: the schemas listed in `database.tables` become tables.
    // Fields are monolingual by default; `translatable()` stores one value per
    // locale and lets Auto-fill translate it. `id()` references another table.
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    tag: z.object({
      label: translatable(z.string().max(40)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      excerpt: translatable(z.string().max(280)),
      content: translatable(z.string(), { format: 'markdown' }),
      authorId: id('author'), // `restrict`: an author with posts can't be deleted
      tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20),
      publishedAt: z.date(),
    }),
    comment: z.object({
      postId: id('blogPost', { onDelete: 'cascade' }), // deleted with its post
      authorName: z.string().max(80),
      body: z.string().max(2000),
    }),
  },
  database: {
    tables: {
      author: {
        publicRead: true,
        autoFill: true,
        relations: { posts: { table: 'blogPost', field: 'authorId' } },
      },
      tag: {
        publicRead: true,
        autoFill: true,
      },
      blogPost: {
        publicRead: true, // read from the browser with the public token
        autoFill: true,
        indexes: [{ fields: ['slug'], unique: true }, ['publishedAt']],
        variants: { names: ['short_title'] }, // A/B test on the title
        relations: {
          author: { field: 'authorId' },
          tags: { field: 'tagIds' },
          comments: { table: 'comment', field: 'postId' },
        },
      },
      comment: {
        publicRead: true,
        indexes: [['postId']],
      },
    },
  },
  plugins: [
    syncJSON({
      format: 'icu',
      source: ({ locale }) => `./locales/${locale}.json`,
      location: 'ICU-content',
    }),
    syncPO({
      source: ({ locale }) => `./locale-po/index.${locale}.po`,
      location: 'PO-content',
    }),
  ],
};

export default config;
