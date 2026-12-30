---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: tabelle multilingue tradotte dall'IA"
description: "Salva articoli, prodotti e commenti in tabelle tipizzate dichiarate con zod. Auto Fill li traduce, e i tuoi utenti possono scrivere i propri record dal browser o da un'app React Native."
keywords:
  - Database
  - Database multilingue
  - Campi traducibili
  - Auto Fill
  - Record degli utenti
  - Test A/B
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
    changes: "Versione iniziale"
author: aymericzip
---

# Intlayer Database

Intlayer Database salva i contenuti che cambiano ogni giorno: articoli, prodotti, commenti. Scrivi un record in una lingua e [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md) lo traduce nelle altre.

Un esempio completo, dalla tabella ai commenti:

- [Creare un blog multilingue con commenti in Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/multilingual_blog_nextjs.md)

> `@intlayer/db` è in anteprima: è pubblicato solo come canary 10.0.0 e la sua API può ancora cambiare.

## Indice

<TOC />

## Dizionario o tabella?

Il testo di un pulsante va in un [dizionario](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md), accanto al componente. Un articolo di blog va in una tabella: ha un id, e puoi filtrarlo, ordinarlo e modificarlo in blocco.

## Per iniziare

<Steps>
<Step number={1} title="Installa il pacchetto">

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
<Step number={2} title="Imposta la chiave di accesso">

Crea una chiave di accesso in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) e aggiungila al tuo `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Il secret resta sul server. Il browser riceve solo il `clientId`, che è pubblico.

</Step>
<Step number={3} title="Dichiara la tabella degli articoli">

`schemas` descrive un articolo, `database.tables` lo salva:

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
<Step number={4} title="Fai il push">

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
<Step number={5} title="Scrivi un articolo in Studio">

Apri la pagina **Database** di [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) e aggiungi un articolo in inglese. Le altre lingue arrivano qualche secondo dopo.

<StudioView page="database" />

</Step>
<Step number={6} title="Mostra gli articoli">

Ogni tabella è un export di `@intlayer/db`, tipizzato dalla tua configurazione:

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

## Leggere

Cambia la query per vedere cosa restituisce:

<DatabaseView view="query" />

Per leggere un solo record, usa `get`. Restituisce `null` se il record non esiste:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtri e paginazione">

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

Operatori: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (senza distinzione tra maiuscole e minuscole), `has` (un array contiene il valore), `and`, `or`.

Ogni record contiene `_id`, `_createdAt` e `_updatedAt`.

</Accordion>
<Accordion header="Tipi e id che arrivano da un URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Scrivere

Il tuo server può scrivere in tutte le tabelle:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Più scritture insieme">

`insertMany` inserisce più record di una tabella. `db.batch` esegue fino a 500 scritture in una transazione, su qualsiasi tabella:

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
<Accordion header="Non sovrascrivere la modifica di qualcun altro">

Passa il `_updatedAt` che hai letto come `expectedUpdatedAt`: l'aggiornamento fallisce se nel frattempo il record è cambiato.

</Accordion>
</AccordionGroup>

## Traduzioni

Racchiudi un campo in `translatable()` per salvare un valore per lingua. Gli altri campi, come uno slug o un prezzo, hanno un solo valore e non vengono mai inviati all'IA.

<DatabaseView view="languages" />

- Il valore che scrivi con `locale` è la sorgente. Quando cambia, Auto Fill lo traduce di nuovo.
- Una traduzione scritta a mano viene conservata, e segnata come `stale` quando la sorgente cambia.
- Se manca una traduzione, si usa `fallbackLocale`, poi la lingua predefinita, poi la sorgente.

<AccordionGroup>
<Accordion header="Leggere o scrivere tutte le lingue insieme">

Ometti `locale`:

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
<Accordion header="Opzioni di translatable()">

| Opzione                                     | Effetto                                                  |
| ------------------------------------------- | -------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` o `'html'` | Editor usato in Studio e istruzione data all'IA          |
| `autoFill: false`                           | Solo scritto a mano, per uno slug diverso in ogni lingua |

</Accordion>
<Accordion header="Stato di ogni traduzione">

Leggi con `withTranslationStatus: true`. `_translation` indica allora `source`, `manual`, `auto`, `pending`, `stale`, `failed` o `missing` per ogni campo.

</Accordion>
</AccordionGroup>

## Lasciare che gli utenti scrivano i propri record

Il tuo server può scrivere tutto. Il browser e le app React Native possono solo leggere le tabelle `publicRead`, finché non indichi quale campo contiene il proprietario di un record.

Con la regola qui sotto, un utente autenticato aggiunge, modifica ed elimina i propri commenti, e solo i suoi:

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

Passa al client il token dell'utente una volta, all'avvio dell'app:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Poi scrivi da qualsiasi componente:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Quali provider di autenticazione funzionano?">

Qualsiasi provider che firma JWT con `RS256`, `ES256` o `EdDSA` e pubblica le sue chiavi pubbliche: Better Auth con il plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0, ecc. `issuer` e `audience` devono corrispondere esattamente ai token, e `sub` è l'id dell'utente.

`jwt` accetta anche un array, per passare da un provider a un altro. Se il provider non è raggiungibile, i token già emessi funzionano fino alla scadenza, per 24 ore al massimo.

</Accordion>
<Accordion header="Errori">

- `RECORD_NOT_FOUND`: il record appartiene a un altro utente.
- `PERMISSION_DENIED`: il campo non è in `writableFields`.
- `SERVER_ONLY`: la tabella non ha una regola `owner`, quindi solo il tuo server può scriverla.

Una lettura pubblica può filtrare e ordinare solo sui campi pubblici.

</Accordion>
<Accordion header="Controllare i commenti prima della pubblicazione">

Aggiungi un campo `status`, lascialo fuori da `writableFields` e mostra solo quelli pubblicati:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Cambia lo stato in Studio o dal tuo server.

</Accordion>
</AccordionGroup>

## Eseguire il tuo codice sul server

Per controllare la tua sessione, inviare un'e-mail o applicare una regola di moderazione, la scrittura deve passare da un server.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) esegue le tue funzioni, qualunque sia il tuo framework. Scrivine una in un file `.db.ts`:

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

Attivalo e avvia la tua app con [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md#attivare-live-content), in sviluppo e in produzione:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Poi chiamala da qualsiasi componente, con la sua `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Con `exposeFunctions`, qualsiasi visitatore può chiamare tutte le funzioni dei tuoi file `.db`. Controlla la sessione in ognuna.

<AccordionGroup>
<Accordion header="Come funzionano i file .db">

- `key` è una tabella o qualsiasi altro nome: `key: "blog"` dà `blog.addComment()`. Scrivila come una semplice stringa, perché viene letta durante la build.
- Usa `query` invece di `mutation` per una funzione che legge soltanto.
- Il codice di questi file non arriva mai nel browser. Non importarli: importa la loro `key` da `@intlayer/db`.
- Sul tuo server, `comment.addComment()` funziona senza Intlayer Live. Passagli `request` per controllare la sessione.
- Uno script eseguito da Node.js senza bundler si avvia con `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Limiti">

- La funzione gira fuori dal tuo framework: `cookies()` o `revalidateTag()` di Next.js lì non funzionano. Leggi invece `request`.
- La risposta è inviata in JSON: una `Date` arriva come stringa.
- Se `liveContent.url` è su un'origine diversa dal tuo sito, il browser non invia cookie. Invia un token con `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Usare invece un tuo server">

`createDBHandler()` riceve una `Request` standard e restituisce una `Response`:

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

Con React Query o SWR, passa queste chiamate così come sono e tieni la lingua nella chiave:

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

## Relazioni

`id("author")` fa riferimento a un record di un'altra tabella. Dai un nome alla relazione nella tabella per caricarla insieme all'articolo:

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
<Accordion header="Quando il record referenziato viene eliminato">

| `onDelete` di `id()`      | Effetto                                                           |
| ------------------------- | ----------------------------------------------------------------- |
| `'restrict'`, predefinito | L'eliminazione fallisce finché un record vi fa riferimento        |
| `'cascade'`               | Anche i record che vi fanno riferimento vengono eliminati         |
| `'unlink'`                | Il campo opzionale viene rimosso, o l'id viene rimosso dall'array |

</Accordion>
<Accordion header="Più tag per articolo">

Usa un array di id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, poi `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Limiti">

- 5 relazioni per richiesta, su 2 livelli di profondità.
- Con `list`, una relazione come `comments` si può solo contare: `comments: { count: true }`.
- Nel browser, anche la tabella inclusa deve essere leggibile.
- Non puoi filtrare sui campi di una tabella collegata. Leggi prima gli id, poi filtra con `in`.

</Accordion>
</AccordionGroup>

## Varianti dei record

Una variante sostituisce alcuni campi di un record, per esempio per un test A/B su un titolo. Dichiarala con `variants: { names: ["short_title"] }` nella tabella, poi:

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

Gli altri campi arrivano dal record. Per chiudere il test, chiama `promoteVariant` per tenere la variante, oppure `deleteVariant`.

<Accordion header="Varianti per oggetto, o predefinite">

- `variant` accetta anche un oggetto, `{ tenant: "school1" }`, con `variants: { objects: true }` nella tabella.
- Un array, `["black_friday", "short_title"]`, restituisce la prima che esiste.
- `configureDB({ variant: { blogPost: "short_title" } })` si applica a tutte le letture.

</Accordion>

## Modificare una tabella

Modifica lo schema e rifai il push. Le nuove tabelle, i campi opzionali e i campi con `default` vengono applicati subito. Una tabella rimossa viene archiviata, non eliminata.

Quando i record esistenti non sono più validi, per esempio dopo una rinomina, il push chiede una migrazione:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Passi di una migrazione">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` e `drop`. Per tutto il resto, scrivi `up: (record) => newRecord` invece di `steps`.

</Accordion>

## Opzioni

Opzioni di una tabella, in `database.tables`:

| Opzione      | Predefinito | Effetto                                                                                                                                    |
| ------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | none        | `['price']`, o `{ fields: ['slug'], unique: true }`. Un indice univoco su un campo traducibile vale per lingua.                            |
| `autoFill`   | `false`     | Traduce i campi multilingue dopo ogni scrittura. Accetta `{ locales, mode, overwriteManual }`, dove `mode` vale `'complete'` o `'review'`. |
| `publicRead` | `false`     | `true` permette al browser di leggere la tabella. `{ where, fields }` limita i record e i campi visibili.                                  |
| `owner`      | none        | Permette a ogni utente di modificare i propri record dal browser.                                                                          |
| `relations`  | none        | Relazioni con nome che `include` può caricare. Vedi [Relazioni](#relazioni).                                                               |
| `variants`   | `false`     | Permette le varianti dei record. Vedi [Varianti dei record](#varianti-dei-record).                                                         |

<AccordionGroup>
<Accordion header="Tipi di campo supportati">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` annidato, `optional`, `nullable`, `default`, più `id()` e `translatable()`.

- Il nome di una tabella inizia con una lettera e ha al massimo 64 lettere, cifre o `_`.
- Il nome di un campo non può iniziare con `_` né contenere `.` o `$`.
- `refine` e `transform` vengono eseguiti solo sul tuo server, con `configureDB({ schemas })`.
- `.describe("…")` dà contesto all'IA che traduce il campo.

</Accordion>
<Accordion header="Opzioni di configureDB()">

| Opzione                    | Effetto                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `auth`                     | L'utente autenticato, da `createEndUserAuth()`                                             |
| `variant`                  | Variante predefinita di tutte le letture                                                   |
| `schemas`                  | I tuoi schemi zod, per validare prima in locale le scritture del server                    |
| `backendURL`               | URL del backend, `auth.backendURL` per impostazione predefinita                            |
| `clientId`, `clientSecret` | Chiave di accesso, `auth.clientId` e `INTLAYER_CLIENT_SECRET` per impostazione predefinita |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Dove sono salvate le tabelle? Posso usare il mio database?">

Le salva il backend di Intlayer, sul cloud di Intlayer o sul tuo server se fai il [self-hosting di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md). È previsto il collegamento a un tuo database SQL (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="Quanto costa la traduzione?">

Auto Fill usa i crediti IA del tuo piano. Solo i campi racchiusi in `translatable()` vengono inviati all'IA: slug, prezzi e date non costano nulla. Per spendere meno, limita le lingue di destinazione con `autoFill: { locales }`, o imposta `autoFill: false` sui campi che traduci a mano. Un'istanza self-hosted usa la tua chiave IA.

</Question>
<Question title="Quanti dati posso salvare?">

La quota dipende dal tuo piano ed è condivisa da tutti i progetti e gli ambienti della tua organizzazione: 50 MB nel piano gratuito, 500 MB in Premium, 10 GB in Business e A vita, illimitata su un'istanza self-hosted. Come riferimento, un articolo di 10 KB in 5 lingue occupa circa 50 KB, quindi 50 MB contengono circa 1.000 articoli.

</Question>
<Question title="Sono supportati tempo reale, ricerca full-text e aggregazioni?">

No. `contains` trova una sottostringa, senza distinzione tra maiuscole e minuscole, e `{ count: true }` conta i record di una relazione inversa.

</Question>
<Question title="Mi serve Intlayer Live per usare il database?">

No. Ti serve solo per chiamare le funzioni dei tuoi file `.db` dal browser. Tiene anche in memoria le letture pubbliche finché la loro tabella non cambia.

</Question>

</FAQ>
