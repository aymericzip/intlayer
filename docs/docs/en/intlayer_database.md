---
createdAt: 2026-12-13
updatedAt: 2026-12-24
priority: 8
title: "Intlayer Database: Multilingual Tables Translated by AI"
description: "Store products, articles and user content in typed tables declared in zod. Multilingual fields are translated by Auto Fill, and each user can edit their own records from the browser or a React Native app."
keywords:
  - Database
  - Multilingual Database
  - Translatable Fields
  - Auto Fill
  - User-Owned Records
  - A/B Testing
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Database

Intlayer Database stores your app data (products, articles, restaurant pages) in typed tables, with multilingual fields translated by [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md). You declare the tables in zod in `intlayer.config.ts`, read and write them with the `@intlayer/db` client, and edit them in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

> Intlayer Database is in preview: `@intlayer/db` is only published as a 10.0.0 canary, and its API can still change.

## Table of Contents

<TOC />

<StudioView page="database" />

## Why use Intlayer Database?

<AccordionGroup>
<Accordion header="Your content and your data in one place">

The texts of your interface are declared in your codebase, as [dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md). Your data (products, articles, posts written by your users) changes every day and doesn't belong in the code. Usually, it goes into a second Studio or a database of your own, with its own translation workflow.

With Intlayer Database, both live in the same project: same locales, same Studio, same Auto Fill, same access key.

</Accordion>
<Accordion header="Translated automatically">

Write a record in one language: Auto Fill translates its multilingual fields into the other locales of your project a few seconds later, without a translation API to call. Translations you write yourself are never overwritten, and a changed source is translated again.

</Accordion>
<Accordion header="Use cases">

- Product sheets: a merchant writes the description in French, customers read it in English, Spanish or German.
- Community posts: on a forum like Reddit, each post and comment is shown in the visitor's language.
- Articles and landing pages: editors write in one language and publish in every locale.
- Listings and profiles: restaurants, rentals or job offers created by your users from your website or React Native app (see [User-owned records](#user-owned-records)).

</Accordion>
</AccordionGroup>

## Dictionary or table?

| Use                                                                                                      | For                                                                  |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| A [dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) | The texts of your interface, declared next to your components        |
| A table                                                                                                  | Data created, listed and edited in bulk: products, articles, reviews |

Each record has an id, and `list` filters, sorts and paginates. Tables are read with `db.<table>`, not with `useIntlayer`.

## Setup

<Steps>
<Step number={1} title="Install the package">

```bash packageManager="npm"
npm install @intlayer/db zod
```

```bash packageManager="pnpm"
pnpm add @intlayer/db zod
```

```bash packageManager="yarn"
yarn add @intlayer/db zod
```

```bash packageManager="bun"
bun add @intlayer/db zod
```

</Step>
<Step number={2} title="Declare your tables">

Shapes go in `schemas`. `database.tables` lists which schemas become tables, with their options.

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="Set your access key">

Create an access key in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) and add it to your `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

The secret stays on the server. The browser only receives the public `clientId`.

</Step>
<Step number={4} title="Push the tables">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Add `--dry-run` to see the changes without applying them. Each Studio environment has its own tables and data.

Once deployed, the [Intlayer browser extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/chrome_extension.md#database) shows the tables of your site and whether visitors can read them.

</Step>
<Step number={5} title="Create the client">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Import this file everywhere: server, browser and React Native. `db.<table>` is typed from your configuration.

</Step>
</Steps>

## Declaring tables

- The table name is its key in `schemas`: a letter, then up to 63 letters, digits or `_`.
- The root of a table schema is a `z.object`. Field names can't start with `_` or contain `.` or `$`.
- Supported types: `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, nested `object`, `optional`, `nullable`, `default`, plus `id()` and `translatable()`.
- The backend doesn't check `refine` and `transform`. Only a server client created with `createDB({ schemas })` does.
- Add `.describe('…')` to a schema or a field to give context to the AI that translates it.

Options of a table in `database.tables`:

| Option       | Default | Effect                                                                                                                                            |
| ------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']`, or `{ fields: ['slug'], unique: true }`. A unique index on a translatable field applies per locale.                                  |
| `autoFill`   | `false` | Translates the multilingual fields after each write. Accepts `{ locales, mode, overwriteManual }`, `mode` being `'complete'` or `'review'`.       |
| `publicRead` | `false` | `true` lets the browser read the table. `{ where, fields }` limits the records and fields it sees. See [User-owned records](#user-owned-records). |
| `owner`      | none    | Lets each user edit their own records from the browser. See [User-owned records](#user-owned-records).                                            |
| `relations`  | none    | Named relations that `include` can load. See [Relations](#relations).                                                                             |
| `variants`   | `false` | Allows record variants. See [Record variants](#record-variants).                                                                                  |

## Reading records

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` returns only the listed fields, and the result type follows it.
- `limit` is 20 by default and 100 at most. `cursor` is `null` on the last page.
- Every record carries `_id`, `_createdAt` and `_updatedAt`.

Filter operators: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (case-insensitive), `has` (an array contains the value), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

To turn an untrusted string, such as a URL parameter, into an id, use `normalizeId`. To type a record in your components, use `TableRecord`:

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Writing records

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` inserts several records in one request.
- `update` returns the updated record. Pass `expectedUpdatedAt` to refuse the update when someone changed the record in the meantime.

`db.batch` runs up to 500 writes in one transaction. An insertion's `id` can be used by the next operations of the same batch:

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## Server and browser

`createDB()` has the same API everywhere. What it can do depends on where it runs:

|                      | Server (Node, Bun, edge, server components) | Browser and React Native                                   |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------- |
| Reads                | Every table                                 | `publicRead` tables, plus the signed-in user's own records |
| Writes               | Every table                                 | The signed-in user's own records, on tables with `owner`   |
| Variant methods      | Yes                                         | No, they fail with `SERVER_ONLY`                           |
| `functions.<name>()` | Runs the handler                            | Calls your endpoint                                        |

Other writes from the browser fail with `SERVER_ONLY` before any request. With server-side rendering, read private tables in a loader, a server component or an API route, and pass the data as props.

`createDB` options:

| Option                     | Effect                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| `variant`                  | Default variant of every read (see [Record variants](#record-variants))                        |
| `schemas`                  | Your zod schemas: server writes are validated locally first, `refine` and `transform` included |
| `auth`                     | The signed-in user, from `createEndUserAuth()` (see [User-owned records](#user-owned-records)) |
| `backendURL`               | Backend URL, `studio.backendURL` by default                                                    |
| `clientId`, `clientSecret` | Access key, `auth.clientId` and `INTLAYER_CLIENT_SECRET` by default                            |

## User-owned records

When each record belongs to a user (a restaurant page, a profile, a listing), your website and your React Native app can let users create, edit and delete their own records, without an API of your own.

Intlayer doesn't sign users in. It verifies the token issued by your auth provider: any provider that signs JWTs with `RS256`, `ES256` or `EdDSA` and publishes its public keys (Better Auth with the `jwt` plugin, Clerk, Firebase Auth, Supabase Auth, Auth0…). The token's `sub` is the user id.

<Steps>
<Step number={1} title="Connect your auth provider">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` and `audience` must match the tokens exactly. `jwt` also accepts an array, to move from one provider to another.

</Step>
<Step number={2} title="Declare who owns each record">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` is an indexed `z.string()` field holding the user id.
- `writableFields` lists the fields users can write. The others (`ownerId`, `status`) are only written by your server, for example by a `mutation` that publishes a restaurant after moderation.

</Step>
<Step number={3} title="Pass the user's token to the client">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

The client keeps the token until it expires. On the server, `auth` is ignored: the access key already has every right.

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- `ownerId` is set from the token on insertion and never changes.
- Another user's record answers `RECORD_NOT_FOUND`, whatever the operation.
- A field outside `writableFields` fails with `PERMISSION_DENIED`.
- In a public read, `where` and `orderBy` can only use public fields.
- If your auth provider is down, issued tokens keep working until they expire, for 24 hours at most.

## Multilingual fields and Auto Fill

Fields have one value for every locale by default. Wrap a field in `translatable()` to store one value per locale and let Auto Fill translate it. Slugs, prices and dates stay out of the AI and cost no AI credits.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Option of `translatable()`                   | Effect                                                       |
| -------------------------------------------- | ------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'` or `'html'` | Editor used in Studio, and instruction given to the AI       |
| `autoFill: false`                            | One value per locale, written by hand only (localized slugs) |

With `locale`, a translatable field is a `string`. Without it, it is an object with one value per locale:

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- A string written with `locale` is the source value. With `autoFill` on the table, the other locales are translated a few seconds later.
- A value written in another locale is a manual translation: Auto Fill never overwrites it, unless the table sets `overwriteManual: true`.
- When the source changes, Auto Fill redoes its translations, and manual ones are marked `stale`.
- A read with `locale` falls back to `fallbackLocale`, then to the default locale, then to the source locale.

Pass `withTranslationStatus: true` to get the status of each translatable field in `_translation`: `source`, `manual`, `auto`, `pending`, `stale` (the source changed since), `failed` or `missing`.

## Relations

`id('table')` declares a reference to a record of another table, or of the same one. Every write checks that the referenced record exists.

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

`onDelete` applies when the referenced record is deleted:

| `onDelete`            | Effect                                                             |
| --------------------- | ------------------------------------------------------------------ |
| `'restrict'`, default | The deletion fails while a record references it                    |
| `'cascade'`           | The records that reference it are deleted too                      |
| `'unlink'`            | The optional field is removed, or the id is removed from the array |

`include` loads the relations in the same request, in the same locale and variant:

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- An inverse relation returns a page `{ items, cursor }` on `get`, and `{ count: true }` gives a count on `list`.
- Up to 5 relations per request, 2 levels deep.
- In the browser, an included table must be readable too (`publicRead` or `owner`).

## Record variants

A record can have variants that override some of its fields, like [dictionary variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/variants.md). The main use is an A/B test on a title or a description.

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- A variant stores only the fields it overrides. The other fields come from the base record.
- A record without the requested variant serves its base record.
- `variant` also accepts an object (`{ tenant: 'school1' }`) or a preference chain (`['black_friday', 'short_title']`). To write object variants, set `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` sets a default variant for every read.

To end a test, keep the winner with `promoteVariant(postId, 'short_title')`, or drop it with `deleteVariant`.

## Query and mutation functions

`query` and `mutation` wrap server logic with arguments validated by zod. Declare them in one module and list it in the configuration:

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

Call them the same way everywhere: server components, API routes, client components, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- On the server, the handler runs in the process. In the browser and in React Native, the call is a `POST` to your app: the handlers, their zod schemas and their imports never reach the client bundle.
- `functions` is typed from your module by `intlayer build`.
- The handler receives `{ db, locale, request }`. On the server, pass `request` in the call options to check your own session.
- A `query` handler receives a client without writes. Use `db.batch` for atomic writes.

Serve the browser calls from one endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Anyone can call these functions: check the session in the handler.
- In React Native, there is no page origin. Set the endpoint once: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- On the server, a call returns the handler's value as it is. From the browser, it goes through JSON: a `Date` arrives as a string.
- Importing `src/db/functions.ts` itself from client code fails with `SERVER_ONLY`, so a handler never ships to the client unnoticed.

## Schema changes and migrations

`intlayer config push` compares each table with its pushed version:

- New tables, new optional fields, fields with a `default` and wider constraints are applied directly.
- A field that becomes `translatable` keeps its value as the default locale's value.
- Removed tables are archived, never deleted.
- Other changes (a new required field, a changed type) are applied only if every record still passes. Otherwise, the push asks for a migration.

Migrations are files in `db/migrations`, committed with your code:

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Steps: `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. When the change needs your own code, write an `up: (record) => newRecord` function instead of `steps`.

## FAQ

<FAQ>

<Question title="Where are the tables stored? Can I use my own database?">

The Intlayer backend stores them, on Intlayer's cloud or on your own server if you [self-host Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md). Connecting your own SQL database (PostgreSQL, MySQL, SQLite) is planned.

</Question>
<Question title="How much does the translation cost?">

Auto Fill uses the AI credits of your plan. Only the fields wrapped in `translatable()` are sent to the AI: slugs, prices and dates cost nothing. To spend less, limit the target locales with `autoFill: { locales }`, or set `autoFill: false` on the fields you translate by hand. A self-hosted instance uses your own AI key.

</Question>
<Question title="How much data can I store?">

The quota depends on your plan and is shared by every project and environment of your organization: 100 MB on the free plan, 500 MB on Premium, unlimited on Enterprise and on a self-hosted instance. As a guide, a 10 KB article in 5 languages takes about 50 KB, so 100 MB holds about 2,000 articles.

</Question>
<Question title="Does Intlayer sign my users in?">

No. Your auth provider signs users in, and Intlayer verifies the tokens it issues. See [User-owned records](#user-owned-records).

</Question>
<Question title="Can several users edit the same record?">

Not from the browser: a record has one owner. For shared editing, quotas or any other rule, write a `mutation` and call it from your server, where the access key can write every record.

</Question>
<Question title="How do I review what users publish before it goes live?">

Keep a `status` field out of `writableFields` and filter `publicRead` on it, as in the [restaurant example](#user-owned-records). New records stay hidden from visitors until your server sets `status: 'published'`.

</Question>
<Question title="Can I filter on the fields of a related table?">

No. Run two reads: get the ids from the related table first, then filter with `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Are real-time updates, full-text search and aggregations supported?">

No. `contains` finds a substring, case-insensitive, and `{ count: true }` counts the records of an inverse relation.

</Question>
<Question title="What are the request limits?">

- 100 records per page, 20 by default.
- 500 operations per batch.
- 5 relations per request, 2 levels deep.

</Question>
<Question title="Does @intlayer/db make my browser bundle heavier?">

Barely: the browser client weighs under 3 KB gzipped. With `createEndUserAuth`, the code for writes is downloaded on the first write only.

</Question>

</FAQ>
