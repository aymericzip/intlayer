---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: Multilingual Tables Translated by AI"
description: "Store articles, products and comments in typed tables declared with zod. Auto Fill translates them, and your users can write their own records from the browser or a React Native app."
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
  - version: 10.0.0
    date: 2026-12-13
    changes: "Initial version"
author: aymericzip
---

# Intlayer Database

Intlayer Database stores the content that changes every day: articles, products, comments. You write a record in one language, and [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/autoFill.md) translates it into the others.

A complete example, from the table to the comments:

- [Build a multilingual blog with comments in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/multilingual_blog_nextjs.md)

> `@intlayer/db` is in preview: it is only published as a 10.0.0 canary, and its API can still change.

## Table of Contents

<TOC />

## Dictionary or table?

A button label goes in a [dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md), next to your component. A blog post goes in a table: it has an id, and you can filter, sort and edit it in bulk.

## Get started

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
<Step number={2} title="Set your access key">

Create an access key in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) and add it to your `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

The secret stays on the server. The browser only receives the `clientId`, which is public.

</Step>
<Step number={3} title="Declare the table of posts">

`schemas` describes a post, `database.tables` stores it:

```ts fileName="intlayer.config.ts"
import { translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    applicationURL: process.env.APPLICATION_URL, // e.g. https://my-app.com
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true, // translates the `translatable()` fields
        publicRead: true, // lets the browser read the posts
        indexes: [{ fields: ["slug"], unique: true }],
      },
    },
  },
};

export default config;
```

</Step>
<Step number={4} title="Push it">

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

</Step>
<Step number={5} title="Write a post in Studio">

Open the **Database** page of [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) and add a post in English. The other languages follow a few seconds later.

<StudioView page="database" />

</Step>
<Step number={6} title="Show the posts">

Each table is an export of `@intlayer/db`, typed from your configuration:

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({ locale });

  return (
    <ul>
      {items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

  </Tab>
  <Tab label="React" value="react">

```tsx fileName="src/blog/BlogPosts.tsx"
import { blogPost } from "@intlayer/db";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "react-intlayer";

export const BlogPosts = () => {
  const { locale } = useLocale();
  const { data } = useQuery({
    queryKey: ["blogPost", locale],
    queryFn: () => blogPost.list({ locale }),
  });

  return (
    <ul>
      {data?.items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/blog/BlogPosts.vue"
<script setup lang="ts">
import { blogPost } from "@intlayer/db";
import { shallowRef, watchEffect } from "vue";
import { useLocale } from "vue-intlayer";

const { locale } = useLocale();
const posts = shallowRef<{ _id: string; title?: string }[]>([]);

watchEffect(async () => {
  const { items } = await blogPost.list({ locale: locale.value });
  posts.value = items;
});
</script>

<template>
  <ul>
    <li v-for="post in posts" :key="post._id">{{ post.title }}</li>
  </ul>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/blog/BlogPosts.svelte"
<script lang="ts">
  import { blogPost } from "@intlayer/db";
  import { useLocale } from "svelte-intlayer";

  const { locale } = useLocale();
</script>

{#await blogPost.list({ locale: $locale }) then { items }}
  <ul>
    {#each items as post (post._id)}
      <li>{post.title}</li>
    {/each}
  </ul>
{/await}
```

  </Tab>
</Tabs>

</Step>
</Steps>

## Read

Change the query to see what it returns:

<DatabaseView view="query" />

To read one record, use `get`. It returns `null` when the record doesn't exist:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filters and pagination">

```ts
const { items, cursor } = await blogPost.list({
  where: {
    title: { contains: "train" }, // searched in `locale`
    or: [{ slug: "night-trains" }, { slug: "slow-bread" }],
  },
  limit: 20, // 20 by default, 100 at most
  cursor: previousCursor, // `null` on the last page
  locale: "fr",
});
```

Operators: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (case-insensitive), `has` (an array contains the value), `and`, `or`.

Every record carries `_id`, `_createdAt` and `_updatedAt`.

</Accordion>
<Accordion header="Types and ids from a URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Write

Your server can write every table:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Several writes at once">

`insertMany` inserts several records of a table. `db.batch` runs up to 500 writes in one transaction, on any table:

```ts
import { blogPost, comment, db } from "@intlayer/db";

const post = blogPost.insertOperation(
  { slug: "first-post", title: "First post", content: "…" },
  { locale: "en" }
);

await db.batch([
  post,
  comment.insertOperation(
    { postId: post.id, body: "First!", authorId },
    { locale: "en" }
  ),
]);
```

</Accordion>
<Accordion header="Avoid overwriting someone else's change">

Pass the `_updatedAt` you read as `expectedUpdatedAt`: the update fails if the record changed since.

</Accordion>
</AccordionGroup>

## Translations

Wrap a field in `translatable()` to store one value per locale. The other fields, such as a slug or a price, have a single value and are never sent to the AI.

<DatabaseView view="languages" />

- The value you write with `locale` is the source. When it changes, Auto Fill translates it again.
- A translation written by hand is kept, and marked `stale` when the source changes.
- A missing translation falls back to `fallbackLocale`, then the default locale, then the source.

<AccordionGroup>
<Accordion header="Read or write every language at once">

Leave `locale` out:

```ts
await blogPost.insert({
  slug: "hello-world",
  title: { en: "Hello world", fr: "Bonjour le monde" },
  content: { en: "# Hello", fr: "# Bonjour" },
});

const post = await blogPost.get(postId);
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde' }
```

</Accordion>
<Accordion header="Options of translatable()">

| Option                                       | Effect                                                    |
| -------------------------------------------- | --------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` or `'html'` | Editor used in Studio, and instruction given to the AI    |
| `autoFill: false`                            | Written by hand only, for a slug that differs by language |

</Accordion>
<Accordion header="Status of each translation">

Read with `withTranslationStatus: true`. `_translation` then gives `source`, `manual`, `auto`, `pending`, `stale`, `failed` or `missing` for each field.

</Accordion>
</AccordionGroup>

## Let users write their own records

Your server can write everything. The browser and React Native apps can only read `publicRead` tables, until you say which field holds the owner of a record.

With the rule below, a signed-in user adds, edits and deletes their own comments, and only theirs:

```ts fileName="intlayer.config.ts"
schemas: {
  // ...blogPost
  comment: z.object({
    postId: id("blogPost", { onDelete: "cascade" }), // deleted with its post
    body: translatable(z.string().min(1).max(2000)),
    authorId: z.string(),
  }),
},
database: {
  auth: {
    jwt: {
      jwksURL: "https://my-app.com/api/auth/jwks", // public keys of your auth provider
      issuer: "https://my-app.com",
      audience: "intlayer",
    },
  },
  tables: {
    // ...blogPost
    comment: {
      autoFill: true,
      indexes: [["postId"], ["authorId"]],
      publicRead: { fields: ["postId", "body"] }, // hides `authorId`
      owner: {
        field: "authorId", // user id, set from the token
        allow: ["read", "insert", "update", "delete"],
        writableFields: ["postId", "body"],
      },
    },
  },
},
```

Give the client the token of the user once, when your app starts:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Then write from any component:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Which auth providers work?">

Any provider that signs JWTs with `RS256`, `ES256` or `EdDSA` and publishes its public keys: Better Auth with the `jwt` plugin, Clerk, Firebase Auth, Supabase Auth, Auth0, etc. `issuer` and `audience` must match the tokens exactly, and `sub` is the user id.

`jwt` also accepts an array, to move from one provider to another. If your provider is down, issued tokens keep working until they expire, for 24 hours at most.

</Accordion>
<Accordion header="Errors">

- `RECORD_NOT_FOUND`: the record belongs to another user.
- `PERMISSION_DENIED`: the field isn't in `writableFields`.
- `SERVER_ONLY`: the table has no `owner` rule, so only your server can write it.

A public read can only filter and sort on public fields.

</Accordion>
<Accordion header="Review comments before they are published">

Add a `status` field, leave it out of `writableFields`, and show only the published ones:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Change the status in Studio, or from your server.

</Accordion>
</AccordionGroup>

## Run your own code on the server

To check your own session, send an email or apply a moderation rule, the write has to go through a server.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md) runs your functions, whatever your framework. Write one in a `.db.ts` file:

```ts fileName="src/comments/comments.db.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  key: "comment",
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request, locale }, { postId, body }) => {
    const user = await getAppUser(request); // your own session
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id }, { locale });
  },
});
```

Turn it on, and start your app with [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md#enabling-live-content), in development and in production:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Then call it from any component, under its `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> With `exposeFunctions`, any visitor can call every function of your `.db` files. Check the session in each one.

<AccordionGroup>
<Accordion header="How .db files work">

- `key` is a table, or any other name: `key: "blog"` gives `blog.addComment()`. Write it as a plain string, because it is read at build time.
- Use `query` instead of `mutation` for a function that only reads.
- The code of these files never reaches the browser. Don't import them: import their `key` from `@intlayer/db`.
- On your server, `comment.addComment()` works without Intlayer Live. Pass it `request` to check the session.
- In a script run by Node.js without a bundler, start it with `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Limits">

- The function runs outside your framework: `cookies()` or `revalidateTag()` of Next.js don't work there. Read `request` instead.
- The answer is sent as JSON: a `Date` arrives as a string.
- If `liveContent.url` is on another origin than your site, the browser sends no cookies. Send a token with `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Use a server of yours instead">

`createDBHandler()` takes a standard `Request` and returns a `Response`:

```ts fileName="server.ts"
import { createDBHandler } from "@intlayer/db/handler";

const handler = createDBHandler();

app.post("/api/intlayer-db", (context) => handler(context.req.raw)); // Hono
```

```ts fileName="src/main.ts"
import { configureDBFunctions } from "@intlayer/db";

configureDBFunctions({ url: "https://my-app.com/api/intlayer-db" });
```

</Accordion>
</AccordionGroup>

  </Tab>
  <Tab label="Framework server functions" value="framework">

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```ts fileName="src/comments/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";

export const addComment = async (postId: Id<"blogPost">, body: string) => {
  const user = await getUser(); // your own session
  if (!user) throw new Error("Unauthorized");

  return comment.insert(
    { postId, body, authorId: user.id },
    { locale: await getLocale() }
  );
};
```

  </Tab>
  <Tab label="TanStack Start" value="tanstackstart">

```ts fileName="src/comments/addComment.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const addComment = createServerFn({ method: "POST" })
  .validator(
    z.object({ postId: id("blogPost"), body: z.string(), locale: z.string() })
  )
  .handler(async ({ data: { locale, ...values } }) => {
    const user = await getUser(); // your own session
    if (!user) throw new Error("Unauthorized");

    return comment.insert({ ...values, authorId: user.id }, { locale });
  });
```

  </Tab>
  <Tab label="React Router" value="reactrouter">

```ts fileName="app/routes/post.ts"
import { blogPost, comment } from "@intlayer/db";
import type { ActionFunctionArgs } from "react-router";

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const user = await getUser(request); // your own session
  const postId = blogPost.normalizeId(params.postId);
  if (!user || !postId) throw new Response("Unauthorized", { status: 401 });

  const formData = await request.formData();

  return comment.insert(
    { postId, body: String(formData.get("body")), authorId: user.id },
    { locale: params.locale }
  );
};
```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

```ts fileName="server/api/comments.post.ts"
import { blogPost, comment } from "@intlayer/db";

export default defineEventHandler(async (event) => {
  const user = await getUser(event); // your own session
  const { postId, body, locale } = await readBody(event);
  const id = blogPost.normalizeId(postId);
  if (!user || !id) throw createError({ statusCode: 401 });

  return comment.insert({ postId: id, body, authorId: user.id }, { locale });
});
```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

```ts fileName="src/routes/[locale]/blog/[postId]/+page.server.ts"
import { blogPost, comment } from "@intlayer/db";
import { error } from "@sveltejs/kit";
import type { Actions } from "./$types";

export const actions: Actions = {
  addComment: async ({ request, params, locals }) => {
    const postId = blogPost.normalizeId(params.postId);
    if (!locals.user || !postId) error(401); // your own session

    const formData = await request.formData();

    await comment.insert(
      { postId, body: String(formData.get("body")), authorId: locals.user.id },
      { locale: params.locale }
    );
  },
};
```

  </Tab>
  <Tab label="Astro" value="astro">

```ts fileName="src/actions/index.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";

export const server = {
  addComment: defineAction({
    input: z.object({
      postId: id("blogPost"),
      body: z.string(),
      locale: z.string(),
    }),
    handler: async ({ locale, ...values }, { locals }) => {
      if (!locals.user) throw new ActionError({ code: "UNAUTHORIZED" });

      return comment.insert(
        { ...values, authorId: locals.user.id },
        { locale }
      );
    },
  }),
};
```

  </Tab>
</Tabs>

  </Tab>
</Tabs>

With React Query or SWR, pass these calls as they are, and keep the locale in the key:

<Tabs group="data-fetching">
  <Tab label="React Query" value="react-query">

```tsx
const queryKey = ["comment", postId, locale];

const { data } = useQuery({
  queryKey,
  queryFn: () => comment.list({ where: { postId }, locale }),
});

const { mutate } = useMutation({
  mutationFn: (body: string) =>
    comment.addComment({ postId, body }, { locale }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey }),
});
```

  </Tab>
  <Tab label="SWR" value="swr">

```tsx
const key = ["comment", postId, locale];

const { data } = useSWR(key, () => comment.list({ where: { postId }, locale }));

const { trigger } = useSWRMutation(
  key,
  (_key, { arg: body }: { arg: string }) =>
    comment.addComment({ postId, body }, { locale })
);
```

  </Tab>
</Tabs>

## Relations

`id("author")` references a record of another table. Name the relation in the table to load it with the post:

```ts fileName="intlayer.config.ts"
schemas: {
  author: z.object({ name: z.string().max(80) }),
  blogPost: z.object({
    // ...slug, title, content
    authorId: id("author"),
  }),
},
database: {
  tables: {
    author: { publicRead: true },
    blogPost: {
      relations: {
        author: { field: "authorId" },
        comments: { table: "comment", field: "postId" }, // the other way round
      },
    },
  },
},
```

```ts
const post = await blogPost.get(postId, {
  locale: "fr",
  include: { author: true, comments: { limit: 10 } },
});

post?.author?.name;
post?.comments.items;
```

<AccordionGroup>
<Accordion header="When the referenced record is deleted">

| `onDelete` of `id()`  | Effect                                                             |
| --------------------- | ------------------------------------------------------------------ |
| `'restrict'`, default | The deletion fails while a record references it                    |
| `'cascade'`           | The records that reference it are deleted too                      |
| `'unlink'`            | The optional field is removed, or the id is removed from the array |

</Accordion>
<Accordion header="Several tags per post">

Use an array of ids: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, then `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Limits">

- 5 relations per request, 2 levels deep.
- With `list`, a relation such as `comments` can only be counted: `comments: { count: true }`.
- In the browser, the included table must be readable too.
- You can't filter on the fields of a related table. Read the ids first, then filter with `in`.

</Accordion>
</AccordionGroup>

## Record variants

A variant replaces some fields of a record, for example to A/B test a title. Declare it with `variants: { names: ["short_title"] }` in the table, then:

```ts
await blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Night trains" },
  { locale: "en" }
);

// Your app picks the group of the visitor
const post = await blogPost.get(postId, { locale, variant: "short_title" });
```

The other fields come from the record. To end the test, call `promoteVariant` to keep the variant, or `deleteVariant`.

<Accordion header="Variants by object, or by default">

- `variant` also accepts an object, `{ tenant: "school1" }`, with `variants: { objects: true }` in the table.
- An array, `["black_friday", "short_title"]`, serves the first one that exists.
- `configureDB({ variant: { blogPost: "short_title" } })` applies to every read.

</Accordion>

## Change a table

Edit the schema and push again. New tables, optional fields and fields with a `default` are applied directly. A removed table is archived, not deleted.

When existing records no longer fit, for example after a rename, the push asks for a migration:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Steps of a migration">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` and `drop`. For anything else, write `up: (record) => newRecord` instead of `steps`.

</Accordion>

## Options

Options of a table, in `database.tables`:

| Option       | Default | Effect                                                                                                                                      |
| ------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']`, or `{ fields: ['slug'], unique: true }`. A unique index on a translatable field applies per locale.                            |
| `autoFill`   | `false` | Translates the multilingual fields after each write. Accepts `{ locales, mode, overwriteManual }`, `mode` being `'complete'` or `'review'`. |
| `publicRead` | `false` | `true` lets the browser read the table. `{ where, fields }` limits the records and fields it sees.                                          |
| `owner`      | none    | Lets each user edit their own records from the browser.                                                                                     |
| `relations`  | none    | Named relations that `include` can load. See [Relations](#relations).                                                                       |
| `variants`   | `false` | Allows record variants. See [Record variants](#record-variants).                                                                            |

<AccordionGroup>
<Accordion header="Supported field types">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, nested `object`, `optional`, `nullable`, `default`, plus `id()` and `translatable()`.

- A table name starts with a letter, and has up to 64 letters, digits or `_`.
- A field name can't start with `_` or contain `.` or `$`.
- `refine` and `transform` only run on your server, with `configureDB({ schemas })`.
- `.describe("…")` gives context to the AI that translates the field.

</Accordion>
<Accordion header="Options of configureDB()">

| Option                     | Effect                                                              |
| -------------------------- | ------------------------------------------------------------------- |
| `auth`                     | The signed-in user, from `createEndUserAuth()`                      |
| `variant`                  | Default variant of every read                                       |
| `schemas`                  | Your zod schemas, to validate server writes locally first           |
| `backendURL`               | Backend URL, `auth.backendURL` by default                           |
| `clientId`, `clientSecret` | Access key, `auth.clientId` and `INTLAYER_CLIENT_SECRET` by default |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Where are the tables stored? Can I use my own database?">

The Intlayer backend stores them, on Intlayer's cloud or on your own server if you [self-host Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md). Connecting your own SQL database (PostgreSQL, MySQL, SQLite) is planned.

</Question>
<Question title="How much does the translation cost?">

Auto Fill uses the AI credits of your plan. Only the fields wrapped in `translatable()` are sent to the AI: slugs, prices and dates cost nothing. To spend less, limit the target locales with `autoFill: { locales }`, or set `autoFill: false` on the fields you translate by hand. A self-hosted instance uses your own AI key.

</Question>
<Question title="How much data can I store?">

The quota depends on your plan and is shared by every project and environment of your organisation: 50 MB on the free plan, 500 MB on Premium, 10 GB on Business and Lifetime, unlimited on a self-hosted instance. As a guide, a 10 KB article in 5 languages takes about 50 KB, so 50 MB holds about 1,000 articles.

</Question>
<Question title="Are real-time updates, full-text search and aggregations supported?">

No. `contains` finds a substring, case-insensitive, and `{ count: true }` counts the records of an inverse relation.

</Question>
<Question title="Do I need Intlayer Live to use the database?">

No. You only need it to call the functions of your `.db` files from the browser. It also keeps public reads in memory until their table changes.

</Question>

</FAQ>
