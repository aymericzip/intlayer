import { id, translatable } from '@intlayer/db/schema';
import { type IntlayerConfig, Locales } from 'intlayer';
import { z } from 'zod';

const config: IntlayerConfig = {
  internationalization: {
    // Same locales as intlayer.org
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.RUSSIAN,
      Locales.JAPANESE,
      Locales.KOREAN,
      Locales.CHINESE,
      Locales.SPANISH,
      Locales.GERMAN,
      Locales.ARABIC,
      Locales.ITALIAN,
      Locales.ENGLISH_UNITED_KINGDOM,
      Locales.PORTUGUESE,
      Locales.HINDI,
      Locales.TURKISH,
      Locales.POLISH,
      Locales.INDONESIAN,
      Locales.VIETNAMESE,
      Locales.UKRAINIAN,
      Locales.HEBREW_ISRAEL,
    ],
    defaultLocale: Locales.ENGLISH,
  },

  routing: {
    // `/` serves English, `/fr`, `/es`, `/he-IL`… the other locales
    mode: 'prefix-no-default',
    // The server reads the locale from the request: a cookie, not localStorage
    storage: ['cookie'],
  },

  // Project access key: needed by the visual editor, Live Content, analytics
  // and the database. Every card that needs it explains what to do without it.
  auth: {
    applicationURL: 'http://localhost:4207',
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },

  editor: {
    enabled: true,
    url: 'http://localhost:8000',
  },

  // Local Studio and backend of the monorepo
  studio: {
    url: 'http://localhost:3000',
    backendURL: 'http://localhost:3100',
  },

  // `intlayer live` streams the Studio changes (dictionaries, feature flags)
  liveContent: {
    enabled: true,
  },

  ai: {
    provider: 'openai',
    model: 'gpt-5.6-terra',
    apiKey: process.env.OPENAI_API_KEY,
    applicationContext:
      'Showcase of every Intlayer feature, built with Remix 3 (server-rendered components)',
  },

  dictionary: {
    location: 'hybrid',
    // Default mode. The import modes card overrides it per dictionary. The
    // server reads every dictionary from `.intlayer`: no browser bundle holds one.
    importMode: 'dynamic',
  },

  content: [
    // ICU message files: `locales/icu-messages/en.json` → key `icu-messages`
    {
      format: 'icu',
      content: ({ locale, key }) => `/locales/${key}/${locale}.json`,
      name: 'ICU messages',
    },
    // gettext catalogs: `locale-po/po-messages.fr.po` → key `po-messages`
    {
      format: 'po',
      content: ({ locale, key }) => `/locale-po/${key}.${locale}.po`,
      name: 'PO catalogs',
    },
  ],

  // Feature flags: read with `getFlag` from `intlayer/flags`, edited in
  // `.intlayer/flag/flags.json` or in Studio while `intlayer live` runs.
  flags: {
    'new-checkout': {
      type: 'boolean',
      default: false,
      description: 'Shows the new checkout flow in the feature flags card',
    },
    'card-accent': {
      type: 'string',
      values: ['framework', 'emerald', 'amber'],
      default: 'framework',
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
    // `experiment-cta` dictionary, the same one on every visit. Force an arm
    // with `?intlayer_force=cta-copy:urgent`.
    'cta-copy': {
      flag: 'cta-copy',
      dictionaries: ['experiment-cta'],
      rules: [
        {
          kind: 'experiment',
          arms: [{ value: 'default' }, { value: 'urgent' }],
        },
      ],
    },
  },

  schemas: {
    // Validates the `schema-profile` dictionary (content files card)
    profile: z.object({
      name: z.string().min(1),
      role: z.string(),
      yearsOfExperience: z.number().int().nonnegative(),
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
};

export default config;
