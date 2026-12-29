/**
 * Types of the SDK against a generated `__DatabaseRegistry`. Kept out of `src`
 * (own tsconfig) so the registry augmentation never reaches other files.
 */
import { describe, expectTypeOf, it } from 'bun:test';
import { z } from 'zod';
import type {
  DatabaseLocale,
  DBClient,
  ReadonlyDBClient,
  ResultRecord,
  TableRecord,
  Where,
} from '../src/client/types';
import type { RecordActor } from '../src/core/adapter';
import type { Id } from '../src/core/ids';
import type { LocalizedValue } from '../src/core/translations';
import type { RecordVariantValue } from '../src/core/variants';
import { mutation, query } from '../src/index';
import { id } from '../src/schema/metadata';

declare module 'intlayer' {
  interface __DatabaseRegistry {
    author: {
      fields: { name: string };
      translatable: never;
      references: {};
      relations: {
        posts: {
          table: 'blogPost';
          field: 'authorId';
          inverse: true;
          many: true;
        };
      };
    };
    tag: {
      fields: { label: string };
      translatable: 'label';
      references: {};
      relations: {};
    };
    blogPost: {
      fields: {
        slug: string;
        title: string;
        price: number;
        authorId: string;
        tagIds: string[];
        publishedAt: Date;
      };
      translatable: 'title';
      references: { authorId: 'author'; tagIds: 'tag' };
      relations: {
        author: {
          table: 'author';
          field: 'authorId';
          inverse: false;
          many: false;
        };
        tags: { table: 'tag'; field: 'tagIds'; inverse: false; many: true };
      };
    };
  }
}

declare const db: DBClient;
declare const postId: Id<'blogPost'>;
declare const authorId: Id<'author'>;

describe('reads', () => {
  it('types ids, references and translatable fields with a locale', async () => {
    const post = await db.blogPost.get(postId, { locale: 'fr' });

    expectTypeOf(post).toBeNullable();
    expectTypeOf(post!._id).toEqualTypeOf<Id<'blogPost'>>();
    expectTypeOf(post!.title).toEqualTypeOf<string>();
    expectTypeOf(post!.authorId).toEqualTypeOf<Id<'author'>>();
    expectTypeOf(post!.tagIds).toEqualTypeOf<Id<'tag'>[]>();
    expectTypeOf(post!.publishedAt).toEqualTypeOf<Date>();
  });

  it('returns the object type of the table, named by TableRecord', async () => {
    const post = await db.blogPost.get(postId, { locale: 'fr' });

    expectTypeOf(post).toEqualTypeOf<TableRecord<'blogPost'> | null>();
    expectTypeOf(post!).toEqualTypeOf<{
      _id: Id<'blogPost'>;
      _createdAt: Date;
      _updatedAt: Date;
      _createdBy?: RecordActor;
      _updatedBy?: RecordActor;
      _variant?: RecordVariantValue | null;
      slug: string;
      title: string;
      price: number;
      authorId: Id<'author'>;
      tagIds: Id<'tag'>[];
      publishedAt: Date;
    }>();
  });

  it('returns every locale without a locale, whatever the other options', async () => {
    const post = await db.blogPost.get(postId);
    const selected = await db.blogPost.get(postId, { select: ['title'] });
    const withAuthor = await db.blogPost.get(postId, {
      include: { author: true },
    });

    expectTypeOf(post!.title).toEqualTypeOf<LocalizedValue>();
    expectTypeOf(selected!.title).toEqualTypeOf<LocalizedValue>();
    expectTypeOf(withAuthor!.title).toEqualTypeOf<LocalizedValue>();
    expectTypeOf<
      TableRecord<'blogPost', 'multilingual'>['title']
    >().toEqualTypeOf<LocalizedValue>();
  });

  it('allows both shapes when the locale may be undefined', async () => {
    const locale = undefined as DatabaseLocale | undefined;
    const post = await db.blogPost.get(postId, { locale });

    expectTypeOf(post!.title).toEqualTypeOf<string | LocalizedValue>();
  });

  it('keeps the selected fields only', async () => {
    const post = await db.blogPost.get(postId, {
      locale: 'fr',
      select: ['title'],
    });

    expectTypeOf(post!).toHaveProperty('title');
    expectTypeOf(post!).toHaveProperty('_id');
    expectTypeOf(post!).not.toHaveProperty('price');
  });

  it('adds included relations: one, many and inverse', async () => {
    const post = await db.blogPost.get(postId, {
      locale: 'fr',
      include: { author: true, tags: { select: ['label'] } },
    });

    expectTypeOf(post!.author).toEqualTypeOf<ResultRecord<
      'author',
      true,
      'list',
      'localized'
    > | null>();
    expectTypeOf(post!.author!.name).toEqualTypeOf<string>();
    expectTypeOf(post!.tags[0]!.label).toEqualTypeOf<string>();

    const author = await db.author.get(authorId, {
      include: { posts: { limit: 5 } },
    });

    expectTypeOf(author!.posts.cursor).toEqualTypeOf<string | null>();
    expectTypeOf(author!.posts.items[0]!._id).toEqualTypeOf<Id<'blogPost'>>();

    const authors = await db.author.list({ include: { posts: true } });

    expectTypeOf(authors.items[0]!.posts).toEqualTypeOf<{ count: number }>();
  });

  it('adds _translation on request only', async () => {
    const withStatus = await db.blogPost.get(postId, {
      withTranslationStatus: true,
    });
    const withoutStatus = await db.blogPost.get(postId);

    expectTypeOf(withStatus!).toHaveProperty('_translation');
    expectTypeOf(withoutStatus!).not.toHaveProperty('_translation');
  });

  it('refuses unknown tables, fields and relations', () => {
    expectTypeOf(db).not.toHaveProperty('ghost');
    // @ts-expect-error: no such field
    db.blogPost.list({ select: ['nope'] });
    // @ts-expect-error: no such relation
    db.blogPost.get(postId, { include: { comments: true } });
    // @ts-expect-error: an id of another table
    db.blogPost.get(authorId);
  });
});

describe('where', () => {
  it('accepts operators matching the type of each field', () => {
    expectTypeOf<{
      price: { gte: 1; lt: 10 };
      title: { contains: 'crous' };
      tagIds: { has: Id<'tag'> };
      or: [{ slug: 'hello' }, { publishedAt: { gte: Date } }];
    }>().toExtend<Where<'blogPost'>>();
  });

  it('refuses mismatched operators and unknown fields', () => {
    expectTypeOf<{ price: { contains: '1' } }>().not.toExtend<
      Where<'blogPost'>
    >();
    expectTypeOf<{ nope: 1 }>().not.toExtend<Where<'blogPost'>>();
  });
});

describe('writes', () => {
  it('requires an Id of the referenced table', () => {
    const data = {
      slug: 'hello',
      title: { fr: 'Bonjour', en: 'Hello' },
      price: 1,
      authorId,
      tagIds: [],
      publishedAt: new Date(),
    };

    expectTypeOf(db.blogPost.insert(data)).resolves.toEqualTypeOf<
      Id<'blogPost'>
    >();
    // @ts-expect-error: a plain string is not an Id<'author'>
    db.blogPost.insert({ ...data, authorId: 'author_1' });
    db.blogPost.update(postId, { title: 'Salut' }, { locale: 'fr' });
  });

  it('chains a batch insert through its placeholder id', () => {
    const authorInsert = db.author.insertOperation({ name: 'Ada' });

    expectTypeOf(authorInsert.id).toEqualTypeOf<Id<'author'>>();
  });

  it('gives queries a read-only client', () => {
    expectTypeOf<ReadonlyDBClient['blogPost']>().not.toHaveProperty('insert');
    expectTypeOf<ReadonlyDBClient['blogPost']>().toHaveProperty('list');
  });
});

describe('query and mutation', () => {
  it('types arguments: defaulted ones become optional', () => {
    const addToCart = mutation({
      key: 'cartLine',
      validation: {
        ownerId: z.string(),
        itemId: id('blogPost'),
        quantity: z.number().int().default(1),
      },
      handler: async ({ db: client }, { itemId, quantity }) => {
        expectTypeOf(quantity).toEqualTypeOf<number>();
        expectTypeOf(itemId).toEqualTypeOf<Id<'blogPost'>>();

        return client.blogPost.get(itemId);
      },
    });

    // Callers pass untrusted strings; the handler receives the parsed Id.
    expectTypeOf(addToCart).parameter(0).toEqualTypeOf<
      { ownerId: string; itemId: string } & {
        quantity?: number | undefined;
      }
    >();

    const listPosts = query({
      key: 'blogPost',
      validation: {},
      handler: async ({ db: client }) => {
        expectTypeOf(client.blogPost).not.toHaveProperty('insert');

        return client.blogPost.list();
      },
    });

    expectTypeOf(listPosts).returns.resolves.toHaveProperty('cursor');
  });
});
