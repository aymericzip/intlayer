/** Languages of the sample `blogPost` table. */
export const SAMPLE_LOCALES = ['en', 'fr', 'es', 'ja'] as const;

export type SampleLocale = (typeof SAMPLE_LOCALES)[number];

type LocalizedText = Record<SampleLocale, string>;

/** Field of the sample `blogPost` schema, in the order of the schema. */
export type PostField =
  | 'slug'
  | 'title'
  | 'content'
  | 'authorId'
  | 'publishedAt';

export type BlogPost = {
  slug: string;
  title: LocalizedText;
  /** First line of the Markdown source. */
  content: LocalizedText;
  /** Name of the author the `authorId` reference points to. */
  author: string;
  /** ISO day. */
  publishedAt: string;
};

/** Fields declared with `translatable()`. */
export const TRANSLATABLE_FIELDS = ['title', 'content'] as const;

export type TranslatableField = (typeof TRANSLATABLE_FIELDS)[number];

export const isTranslatableField = (
  field: PostField
): field is TranslatableField =>
  (TRANSLATABLE_FIELDS as readonly PostField[]).includes(field);

/** Records of the sample table. */
export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: 'night-trains',
    title: {
      en: 'Night trains are back',
      fr: 'Le retour des trains de nuit',
      es: 'Vuelven los trenes nocturnos',
      ja: '夜行列車が帰ってきた',
    },
    content: {
      en: '## Asleep at the border',
      fr: '## Endormi à la frontière',
      es: '## Dormido en la frontera',
      ja: '## 国境を眠って越える',
    },
    author: 'Ada Moreau',
    publishedAt: '2026-12-16',
  },
  {
    slug: 'slow-bread',
    title: {
      en: 'The case for slow bread',
      fr: 'Éloge du pain lent',
      es: 'En defensa del pan lento',
      ja: '時間をかけたパンの魅力',
    },
    content: {
      en: '## Time is an ingredient',
      fr: '## Le temps est un ingrédient',
      es: '## El tiempo es un ingrediente',
      ja: '## 時間も材料のひとつ',
    },
    author: 'Kenji Sato',
    publishedAt: '2026-12-02',
  },
  {
    slug: 'city-bees',
    title: {
      en: 'Bees on the rooftop',
      fr: 'Des abeilles sur le toit',
      es: 'Abejas en la azotea',
      ja: '屋上のミツバチ',
    },
    content: {
      en: '## Six floors up',
      fr: '## Au sixième étage',
      es: '## En el sexto piso',
      ja: '## 地上6階の巣箱',
    },
    author: 'Lucía Ortega',
    publishedAt: '2026-11-18',
  },
  {
    slug: 'repair-cafe',
    title: {
      en: 'Inside a repair café',
      fr: 'Dans un café de réparation',
      es: 'Dentro de un café de reparación',
      ja: 'リペアカフェをのぞく',
    },
    content: {
      en: '## Bring your toaster',
      fr: '## Apportez votre grille-pain',
      es: '## Trae tu tostadora',
      ja: '## トースターを持って',
    },
    author: 'Ada Moreau',
    publishedAt: '2026-10-29',
  },
  {
    slug: 'winter-swim',
    title: {
      en: 'How to swim in winter',
      fr: 'Nager en plein hiver',
      es: 'Nadar en pleno invierno',
      ja: '冬に泳ぐということ',
    },
    content: {
      en: '## The first minute',
      fr: '## La première minute',
      es: '## El primer minuto',
      ja: '## 最初の1分',
    },
    author: 'Kenji Sato',
    publishedAt: '2026-10-07',
  },
  {
    slug: 'paper-maps',
    title: {
      en: 'Why paper maps survive',
      fr: 'Pourquoi les cartes papier résistent',
      es: 'Por qué resisten los mapas de papel',
      ja: '紙の地図が残る理由',
    },
    content: {
      en: '## No battery needed',
      fr: '## Sans batterie',
      es: '## Sin batería',
      ja: '## 電池はいらない',
    },
    author: 'Lucía Ortega',
    publishedAt: '2026-09-14',
  },
];

/** Text of a field of a record, in a locale. */
export const getPostValue = (
  post: BlogPost,
  field: PostField,
  locale: SampleLocale
): string => {
  switch (field) {
    case 'title':
    case 'content':
      return post[field][locale];
    case 'authorId':
      return post.author;
    case 'slug':
    case 'publishedAt':
      return post[field];
  }
};

/** Field a visitor can edit: the slug identifies the record. */
export type EditablePostField = Exclude<PostField, 'slug'>;

export const isEditableField = (field: PostField): field is EditablePostField =>
  field !== 'slug';

/** Authors the `authorId` reference can point to. */
export const POST_AUTHORS = [
  ...new Set(BLOG_POSTS.map(({ author }) => author)),
].sort();

/** New value of a field of a record. */
export type PostEdit = {
  slug: string;
  field: EditablePostField;
  value: string;
};

/**
 * Writes a value in a record. A translatable field changes in one language
 * only.
 *
 * @param posts - Records of the table, in any order.
 * @param edit - Record, field and value to write.
 * @param locale - Language of the edited text.
 */
export const editPost = (
  posts: readonly BlogPost[],
  { slug, field, value }: PostEdit,
  locale: SampleLocale
): BlogPost[] =>
  posts.map((post) => {
    if (post.slug !== slug) return post;
    if (isTranslatableField(field)) {
      return { ...post, [field]: { ...post[field], [locale]: value } };
    }

    return field === 'authorId'
      ? { ...post, author: value }
      : { ...post, publishedAt: value };
  });
