---
name: intlayer-database
description: Stores app data (products, articles, user posts, listings) in typed multilingual tables with Intlayer Database (`@intlayer/db`). Use when the user asks to "add a database", "store products / articles / user content", "translate database records", "let users edit their own records", or uses `createDB`, `db.<table>`, `translatable()` or `id()`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  category: productivity
  tags: [i18n, database, cms, auto-fill, zod]
  documentation: https://intlayer.org/doc/concept/database
  support: contact@intlayer.org
---

# Intlayer Database

Tables declared in zod in `intlayer.config.ts`, read and written with `db.<table>` from `@intlayer/db`, translated by Auto Fill. Use a dictionary for interface texts, a table for data created and listed in bulk.

## Declare and push

```ts fileName="intlayer.config.ts"
schemas: {
  product: z.object({
    slug: z.string(),
    name: translatable(z.string().max(120)), // translated by Auto Fill
    price: z.number(),
    categoryId: id('category'), // reference, checked on every write
  }),
},
database: {
  tables: {
    product: { autoFill: true, publicRead: true, indexes: [['price']] },
  },
},
```

Then `npx intlayer config push`. Only `translatable()` fields go to the AI: keep slugs, prices and ids plain.

## Read and write

```ts fileName="src/db.ts"
export const db = createDB(); // same file on server, browser and React Native
```

```ts
const { items, cursor } = await db.product.list({
  where: { price: { lte: 50 } },
  locale: "fr",
  include: { category: true },
});
const productId = await db.product.insert({ ...product }, { locale: "en" }); // `locale` = source language
```

- The server (access key) reads and writes every table. Never expose `INTLAYER_CLIENT_SECRET` to the browser.
- The browser reads `publicRead` tables, plus the user's own records with auth (below). Other writes and variants fail with `SERVER_ONLY`, and so does defining a `query` or a `mutation`: import those files from server code only.

## Auth: users editing their own records

Intlayer never signs users in. It verifies the JWT of the app's auth provider (Better Auth `jwt` plugin, Clerk, Firebase, Supabase, Auth0…), signed with `RS256`, `ES256` or `EdDSA`. The token's `sub` is the user id.

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: { jwksURL: 'https://my-app.com/api/auth/jwks', issuer: 'https://my-app.com', audience: 'intlayer' },
  },
  tables: {
    restaurant: {
      indexes: [['ownerId'], ['status']],
      publicRead: { where: { status: 'published' }, fields: ['name', 'city'] },
      owner: {
        field: 'ownerId', // indexed z.string() holding the user id
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'city'],
      },
    },
  },
},
```

```ts fileName="src/db.ts"
export const db = createDB({
  auth: createEndUserAuth({ getToken: () => authClient.getToken() }), // JWT or null
});
```

- `ownerId` is set from the token on insert and never changes. Another user's record answers `RECORD_NOT_FOUND`.
- Fields outside `writableFields` (`status`) are server-only: publish or moderate through a `mutation`.
- Public reads can only filter and sort on public fields.
- One owner per record: shared editing and quotas go in a `mutation`.

## References

- [Intlayer Database](https://intlayer.org/doc/concept/database.md)
- [Auto Fill](https://intlayer.org/doc/concept/auto-fill.md)
- [Studio](https://intlayer.org/doc/concept/studio.md)
- [Configuration](https://intlayer.org/doc/concept/configuration.md)
