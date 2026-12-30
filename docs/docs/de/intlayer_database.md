---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: Mehrsprachige Tabellen, von KI übersetzt"
description: "Speichere Artikel, Produkte und Kommentare in typisierten, mit zod deklarierten Tabellen. Auto Fill übersetzt sie, und deine Nutzer können eigene Datensätze aus dem Browser oder einer React-Native-App schreiben."
keywords:
  - Datenbank
  - Mehrsprachige Datenbank
  - Übersetzbare Felder
  - Auto Fill
  - Benutzereigene Datensätze
  - A/B-Tests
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
    changes: "Erste Version"
author: aymericzip
---

# Intlayer Database

Intlayer Database speichert Inhalte, die sich täglich ändern: Artikel, Produkte, Kommentare. Du schreibst einen Datensatz in einer Sprache, und [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md) übersetzt ihn in die anderen.

Ein vollständiges Beispiel, von der Tabelle bis zu den Kommentaren:

- [Einen mehrsprachigen Blog mit Kommentaren in Next.js bauen](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/multilingual_blog_nextjs.md)

> `@intlayer/db` ist eine Vorschau: Es wird nur als Canary 10.0.0 veröffentlicht, und die API kann sich noch ändern.

## Inhaltsverzeichnis

<TOC />

## Dictionary oder Tabelle?

Der Text eines Buttons gehört in ein [Dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md) neben deiner Komponente. Ein Blogartikel gehört in eine Tabelle: Er hat eine ID, und du kannst ihn filtern, sortieren und mit anderen zusammen bearbeiten.

## Erste Schritte

<Steps>
<Step number={1} title="Paket installieren">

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
<Step number={2} title="Zugriffsschlüssel eintragen">

Erstelle einen Zugriffsschlüssel in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) und trage ihn in deine `.env` ein:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Das Secret bleibt auf dem Server. Der Browser erhält nur die öffentliche `clientId`.

</Step>
<Step number={3} title="Tabelle der Artikel deklarieren">

`schemas` beschreibt einen Artikel, `database.tables` speichert ihn:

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
<Step number={4} title="Tabelle pushen">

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
<Step number={5} title="Einen Artikel in Studio schreiben">

Öffne die Seite **Database** in [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) und füge einen Artikel auf Englisch hinzu. Die anderen Sprachen folgen ein paar Sekunden später.

<StudioView page="database" />

</Step>
<Step number={6} title="Artikel anzeigen">

Jede Tabelle ist ein Export von `@intlayer/db`, typisiert aus deiner Konfiguration:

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

## Lesen

Ändere die Abfrage und sieh, was sie zurückgibt:

<DatabaseView view="query" />

Um einen einzelnen Datensatz zu lesen, verwende `get`. Es gibt `null` zurück, wenn der Datensatz nicht existiert:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filter und Paginierung">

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

Operatoren: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (ohne Groß-/Kleinschreibung), `has` (ein Array enthält den Wert), `and`, `or`.

Jeder Datensatz enthält `_id`, `_createdAt` und `_updatedAt`.

</Accordion>
<Accordion header="Typen und IDs aus einer URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Schreiben

Dein Server kann in jede Tabelle schreiben:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Mehrere Schreibvorgänge auf einmal">

`insertMany` fügt mehrere Datensätze einer Tabelle ein. `db.batch` führt bis zu 500 Schreibvorgänge in einer Transaktion aus, in beliebigen Tabellen:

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
<Accordion header="Änderungen anderer nicht überschreiben">

Übergib das gelesene `_updatedAt` als `expectedUpdatedAt`: Das Update schlägt fehl, wenn der Datensatz seitdem geändert wurde.

</Accordion>
</AccordionGroup>

## Übersetzungen

Umschließe ein Feld mit `translatable()`, um einen Wert pro Sprache zu speichern. Die anderen Felder, etwa ein Slug oder ein Preis, haben einen einzigen Wert und werden nie an die KI gesendet.

<DatabaseView view="languages" />

- Der Wert, den du mit `locale` schreibst, ist die Quelle. Ändert er sich, übersetzt Auto Fill ihn neu.
- Eine von Hand geschriebene Übersetzung bleibt erhalten und wird als `stale` markiert, wenn sich die Quelle ändert.
- Fehlt eine Übersetzung, gilt `fallbackLocale`, dann die Standardsprache, dann die Quelle.

<AccordionGroup>
<Accordion header="Alle Sprachen auf einmal lesen oder schreiben">

Lass `locale` weg:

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
<Accordion header="Optionen von translatable()">

| Option                                         | Wirkung                                                  |
| ---------------------------------------------- | -------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` oder `'html'` | Editor in Studio und Anweisung an die KI                 |
| `autoFill: false`                              | Wird nur von Hand geschrieben, für einen Slug je Sprache |

</Accordion>
<Accordion header="Status jeder Übersetzung">

Lies mit `withTranslationStatus: true`. `_translation` enthält dann für jedes Feld `source`, `manual`, `auto`, `pending`, `stale`, `failed` oder `missing`.

</Accordion>
</AccordionGroup>

## Nutzer eigene Datensätze schreiben lassen

Dein Server darf alles schreiben. Der Browser und React-Native-Apps können nur `publicRead`-Tabellen lesen, bis du angibst, welches Feld den Besitzer eines Datensatzes enthält.

Mit der folgenden Regel kann ein angemeldeter Nutzer eigene Kommentare hinzufügen, ändern und löschen, und nur diese:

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

Gib dem Client einmal das Token des Nutzers, wenn deine App startet:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Schreibe dann aus jeder Komponente:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Welche Auth-Anbieter funktionieren?">

Jeder Anbieter, der JWTs mit `RS256`, `ES256` oder `EdDSA` signiert und seine öffentlichen Schlüssel veröffentlicht: Better Auth mit dem `jwt`-Plugin, Clerk, Firebase Auth, Supabase Auth, Auth0 usw. `issuer` und `audience` müssen genau zu den Tokens passen, und `sub` ist die ID des Nutzers.

`jwt` akzeptiert auch ein Array, um von einem Anbieter zu einem anderen zu wechseln. Fällt dein Anbieter aus, gelten ausgestellte Tokens bis zu ihrem Ablauf weiter, höchstens 24 Stunden.

</Accordion>
<Accordion header="Fehler">

- `RECORD_NOT_FOUND`: Der Datensatz gehört einem anderen Nutzer.
- `PERMISSION_DENIED`: Das Feld steht nicht in `writableFields`.
- `SERVER_ONLY`: Die Tabelle hat keine `owner`-Regel, also kann nur dein Server sie schreiben.

Ein öffentlicher Lesezugriff kann nur nach öffentlichen Feldern filtern und sortieren.

</Accordion>
<Accordion header="Kommentare vor der Veröffentlichung prüfen">

Füge ein Feld `status` hinzu, lass es aus `writableFields` weg und zeige nur die veröffentlichten:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Ändere den Status in Studio oder von deinem Server aus.

</Accordion>
</AccordionGroup>

## Eigenen Code auf dem Server ausführen

Um deine eigene Session zu prüfen, eine E-Mail zu senden oder eine Moderationsregel anzuwenden, muss der Schreibvorgang über einen Server laufen.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) führt deine Funktionen aus, egal welches Framework du nutzt. Schreibe eine in eine `.db.ts`-Datei:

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

Schalte es ein und starte deine App mit [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md#live-content-aktivieren), in der Entwicklung und in der Produktion:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Rufe sie dann aus jeder Komponente über ihren `key` auf:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Mit `exposeFunctions` kann jeder Besucher jede Funktion deiner `.db`-Dateien aufrufen. Prüfe die Session in jeder einzelnen.

<AccordionGroup>
<Accordion header="So funktionieren .db-Dateien">

- `key` ist eine Tabelle oder ein beliebiger anderer Name: `key: "blog"` ergibt `blog.addComment()`. Schreibe ihn als einfachen String, denn er wird beim Build gelesen.
- Verwende `query` statt `mutation` für eine Funktion, die nur liest.
- Der Code dieser Dateien gelangt nie in den Browser. Importiere sie nicht, sondern ihren `key` aus `@intlayer/db`.
- Auf deinem Server funktioniert `comment.addComment()` ohne Intlayer Live. Übergib `request`, um die Session zu prüfen.
- Ein Skript, das Node.js ohne Bundler ausführt, startest du mit `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Grenzen">

- Die Funktion läuft außerhalb deines Frameworks: `cookies()` oder `revalidateTag()` von Next.js funktionieren dort nicht. Lies stattdessen `request`.
- Die Antwort wird als JSON gesendet: Ein `Date` kommt als String an.
- Liegt `liveContent.url` auf einem anderen Origin als deine Website, sendet der Browser keine Cookies. Sende ein Token mit `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Stattdessen einen eigenen Server verwenden">

`createDBHandler()` nimmt einen Standard-`Request` entgegen und gibt eine `Response` zurück:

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

Mit React Query oder SWR übergibst du diese Aufrufe unverändert und behältst die Sprache im Key:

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

## Relationen

`id("author")` verweist auf einen Datensatz einer anderen Tabelle. Benenne die Relation in der Tabelle, um sie mit dem Artikel zu laden:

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
<Accordion header="Wenn der referenzierte Datensatz gelöscht wird">

| `onDelete` von `id()`  | Wirkung                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `'restrict'`, Standard | Das Löschen schlägt fehl, solange ein Datensatz auf ihn verweist |
| `'cascade'`            | Die Datensätze, die auf ihn verweisen, werden ebenfalls gelöscht |
| `'unlink'`             | Das optionale Feld oder die ID im Array wird entfernt            |

</Accordion>
<Accordion header="Mehrere Tags pro Artikel">

Verwende ein Array von IDs: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, dann `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Grenzen">

- 5 Relationen pro Anfrage, 2 Ebenen tief.
- Mit `list` lässt sich eine Relation wie `comments` nur zählen: `comments: { count: true }`.
- Im Browser muss auch die eingebundene Tabelle lesbar sein.
- Du kannst nicht nach den Feldern einer verknüpften Tabelle filtern. Lies zuerst die IDs und filtere dann mit `in`.

</Accordion>
</AccordionGroup>

## Datensatz-Varianten

Eine Variante ersetzt einige Felder eines Datensatzes, zum Beispiel für einen A/B-Test eines Titels. Deklariere sie mit `variants: { names: ["short_title"] }` in der Tabelle, dann:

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

Die übrigen Felder kommen vom Datensatz. Um den Test zu beenden, rufe `promoteVariant` auf, um die Variante zu behalten, oder `deleteVariant`.

<Accordion header="Varianten per Objekt oder als Standard">

- `variant` akzeptiert auch ein Objekt, `{ tenant: "school1" }`, mit `variants: { objects: true }` in der Tabelle.
- Ein Array, `["black_friday", "short_title"]`, liefert die erste vorhandene Variante.
- `configureDB({ variant: { blogPost: "short_title" } })` gilt für jeden Lesevorgang.

</Accordion>

## Eine Tabelle ändern

Bearbeite das Schema und pushe erneut. Neue Tabellen, optionale Felder und Felder mit `default` werden direkt übernommen. Eine entfernte Tabelle wird archiviert, nicht gelöscht.

Wenn vorhandene Datensätze nicht mehr passen, etwa nach einer Umbenennung, verlangt der Push eine Migration:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Schritte einer Migration">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` und `drop`. Für alles andere schreibe `up: (record) => newRecord` statt `steps`.

</Accordion>

## Optionen

Optionen einer Tabelle, in `database.tables`:

| Option       | Standard | Wirkung                                                                                                                                                            |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | none     | `['price']` oder `{ fields: ['slug'], unique: true }`. Ein eindeutiger Index auf einem übersetzbaren Feld gilt pro Sprache.                                        |
| `autoFill`   | `false`  | Übersetzt die mehrsprachigen Felder nach jedem Schreiben. Akzeptiert `{ locales, mode, overwriteManual }`, wobei `mode` entweder `'complete'` oder `'review'` ist. |
| `publicRead` | `false`  | `true` lässt den Browser die Tabelle lesen. `{ where, fields }` begrenzt die sichtbaren Datensätze und Felder.                                                     |
| `owner`      | none     | Lässt jeden Nutzer seine eigenen Datensätze aus dem Browser bearbeiten.                                                                                            |
| `relations`  | none     | Benannte Relationen, die `include` laden kann. Siehe [Relationen](#relationen).                                                                                    |
| `variants`   | `false`  | Erlaubt Datensatz-Varianten. Siehe [Datensatz-Varianten](#datensatz-varianten).                                                                                    |

<AccordionGroup>
<Accordion header="Unterstützte Feldtypen">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, verschachteltes `object`, `optional`, `nullable`, `default`, dazu `id()` und `translatable()`.

- Ein Tabellenname beginnt mit einem Buchstaben und hat höchstens 64 Buchstaben, Ziffern oder `_`.
- Ein Feldname darf nicht mit `_` beginnen und weder `.` noch `$` enthalten.
- `refine` und `transform` laufen nur auf deinem Server, mit `configureDB({ schemas })`.
- `.describe("…")` gibt der KI, die das Feld übersetzt, Kontext.

</Accordion>
<Accordion header="Optionen von configureDB()">

| Option                     | Wirkung                                                                       |
| -------------------------- | ----------------------------------------------------------------------------- |
| `auth`                     | Der angemeldete Nutzer, aus `createEndUserAuth()`                             |
| `variant`                  | Standardvariante jedes Lesevorgangs                                           |
| `schemas`                  | Deine zod-Schemas, um Schreibvorgänge des Servers zuerst lokal zu prüfen      |
| `backendURL`               | Backend-URL, standardmäßig `auth.backendURL`                                  |
| `clientId`, `clientSecret` | Zugriffsschlüssel, standardmäßig `auth.clientId` und `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Wo werden die Tabellen gespeichert? Kann ich meine eigene Datenbank verwenden?">

Das Intlayer-Backend speichert sie, in der Cloud von Intlayer oder auf deinem eigenen Server, wenn du [Intlayer selbst hostest](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md). Die Anbindung einer eigenen SQL-Datenbank (PostgreSQL, MySQL, SQLite) ist geplant.

</Question>
<Question title="Was kostet die Übersetzung?">

Auto Fill nutzt die KI-Credits deines Tarifs. Nur mit `translatable()` umschlossene Felder gehen an die KI: Slugs, Preise und Daten kosten nichts. Um weniger auszugeben, begrenze die Zielsprachen mit `autoFill: { locales }` oder setze `autoFill: false` bei Feldern, die du von Hand übersetzt. Eine selbst gehostete Instanz nutzt deinen eigenen KI-Schlüssel.

</Question>
<Question title="Wie viele Daten kann ich speichern?">

Das Kontingent hängt von deinem Tarif ab und gilt für alle Projekte und Umgebungen deiner Organisation zusammen: 50 MB im kostenlosen Tarif, 500 MB in Premium, 10 GB in Business und Lifetime, unbegrenzt auf einer selbst gehosteten Instanz. Zur Orientierung: Ein Artikel mit 10 KB in 5 Sprachen belegt etwa 50 KB, 50 MB fassen also rund 1.000 Artikel.

</Question>
<Question title="Werden Echtzeit-Updates, Volltextsuche und Aggregationen unterstützt?">

Nein. `contains` findet einen Teilstring ohne Beachtung der Groß-/Kleinschreibung, und `{ count: true }` zählt die Datensätze einer umgekehrten Relation.

</Question>
<Question title="Brauche ich Intlayer Live, um die Datenbank zu verwenden?">

Nein. Du brauchst es nur, um die Funktionen deiner `.db`-Dateien aus dem Browser aufzurufen. Es hält außerdem öffentliche Lesezugriffe im Speicher, bis sich ihre Tabelle ändert.

</Question>

</FAQ>
