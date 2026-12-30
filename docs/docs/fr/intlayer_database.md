---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database : tables multilingues traduites par l'IA"
description: "Stockez vos articles, produits et commentaires dans des tables typées déclarées avec zod. Auto Fill les traduit, et vos utilisateurs peuvent écrire leurs propres données depuis le navigateur ou une application React Native."
keywords:
  - Base de données
  - Base de données multilingue
  - Champs traduisibles
  - Auto Fill
  - Données utilisateur
  - Tests A/B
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
    changes: "Version initiale"
author: aymericzip
---

# Intlayer Database

Intlayer Database stocke le contenu qui change tous les jours : articles, produits, commentaires. Vous écrivez un enregistrement dans une langue, et [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md) le traduit dans les autres.

Un exemple complet, de la table aux commentaires :

- [Créer un blog multilingue avec commentaires en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/multilingual_blog_nextjs.md)

> `@intlayer/db` est en préversion : il n'est publié qu'en canary 10.0.0, et son API peut encore changer.

## Table des matières

<TOC />

## Dictionnaire ou table ?

Le texte d'un bouton va dans un [dictionnaire](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), à côté de votre composant. Un article de blog va dans une table : il a un id, et vous pouvez le filtrer, le trier et le modifier en masse.

## Démarrer

<Steps>
<Step number={1} title="Installer le package">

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
<Step number={2} title="Renseigner votre clé d'accès">

Créez une clé d'accès dans [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) et ajoutez-la à votre `.env` :

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Le secret reste sur le serveur. Le navigateur ne reçoit que le `clientId`, qui est public.

</Step>
<Step number={3} title="Déclarer la table des articles">

`schemas` décrit un article, `database.tables` le stocke :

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
<Step number={4} title="Envoyer la table">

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
<Step number={5} title="Écrire un article dans Studio">

Ouvrez la page **Database** de [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) et ajoutez un article en anglais. Les autres langues suivent quelques secondes plus tard.

<StudioView page="database" />

</Step>
<Step number={6} title="Afficher les articles">

Chaque table est un export de `@intlayer/db`, typé à partir de votre configuration :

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

## Lire

Modifiez la requête pour voir ce qu'elle renvoie :

<DatabaseView view="query" />

Pour lire un seul enregistrement, utilisez `get`. Il renvoie `null` si l'enregistrement n'existe pas :

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtres et pagination">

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

Opérateurs : `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (insensible à la casse), `has` (un tableau contient la valeur), `and`, `or`.

Chaque enregistrement contient `_id`, `_createdAt` et `_updatedAt`.

</Accordion>
<Accordion header="Types et ids venant d'une URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Écrire

Votre serveur peut écrire dans toutes les tables :

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Plusieurs écritures à la fois">

`insertMany` insère plusieurs enregistrements d'une table. `db.batch` exécute jusqu'à 500 écritures en une transaction, sur n'importe quelles tables :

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
<Accordion header="Ne pas écraser la modification d'un autre">

Passez le `_updatedAt` que vous avez lu dans `expectedUpdatedAt` : la mise à jour échoue si l'enregistrement a changé depuis.

</Accordion>
</AccordionGroup>

## Traductions

Entourez un champ de `translatable()` pour stocker une valeur par langue. Les autres champs, comme un slug ou un prix, ont une seule valeur et ne sont jamais envoyés à l'IA.

<DatabaseView view="languages" />

- La valeur que vous écrivez avec `locale` est la source. Quand elle change, Auto Fill la retraduit.
- Une traduction écrite à la main est conservée, et marquée `stale` quand la source change.
- Une traduction manquante est remplacée par `fallbackLocale`, puis par la langue par défaut, puis par la source.

<AccordionGroup>
<Accordion header="Lire ou écrire toutes les langues à la fois">

N'indiquez pas `locale` :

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
<Accordion header="Options de translatable()">

| Option                                        | Effet                                                              |
| --------------------------------------------- | ------------------------------------------------------------------ |
| `format` : `'text'`, `'markdown'` ou `'html'` | Éditeur utilisé dans Studio, et consigne donnée à l'IA             |
| `autoFill: false`                             | Écrit à la main uniquement, pour un slug différent selon la langue |

</Accordion>
<Accordion header="Statut de chaque traduction">

Lisez avec `withTranslationStatus: true`. `_translation` indique alors `source`, `manual`, `auto`, `pending`, `stale`, `failed` ou `missing` pour chaque champ.

</Accordion>
</AccordionGroup>

## Laisser les utilisateurs écrire leurs données

Votre serveur peut tout écrire. Le navigateur et les applications React Native ne peuvent que lire les tables `publicRead`, tant que vous n'indiquez pas quel champ contient le propriétaire d'un enregistrement.

Avec la règle ci-dessous, un utilisateur connecté ajoute, modifie et supprime ses propres commentaires, et seulement les siens :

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

Donnez une fois au client le token de l'utilisateur, au démarrage de votre application :

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Écrivez ensuite depuis n'importe quel composant :

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Quels fournisseurs d'authentification fonctionnent ?">

Tout fournisseur qui signe des JWT avec `RS256`, `ES256` ou `EdDSA` et publie ses clés publiques : Better Auth avec le plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0, etc. `issuer` et `audience` doivent correspondre exactement aux tokens, et `sub` est l'id de l'utilisateur.

`jwt` accepte aussi un tableau, pour passer d'un fournisseur à un autre. Si votre fournisseur est en panne, les tokens déjà émis fonctionnent jusqu'à leur expiration, pendant 24 heures au plus.

</Accordion>
<Accordion header="Erreurs">

- `RECORD_NOT_FOUND` : l'enregistrement appartient à un autre utilisateur.
- `PERMISSION_DENIED` : le champ n'est pas dans `writableFields`.
- `SERVER_ONLY` : la table n'a pas de règle `owner`, donc seul votre serveur peut y écrire.

Une lecture publique ne peut filtrer et trier que sur les champs publics.

</Accordion>
<Accordion header="Relire les commentaires avant leur publication">

Ajoutez un champ `status`, ne le mettez pas dans `writableFields`, et n'affichez que les commentaires publiés :

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Changez le statut dans Studio, ou depuis votre serveur.

</Accordion>
</AccordionGroup>

## Exécuter votre propre code sur le serveur

Pour vérifier votre propre session, envoyer un e-mail ou appliquer une règle de modération, l'écriture doit passer par un serveur.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) exécute vos fonctions, quel que soit votre framework. Écrivez-en une dans un fichier `.db.ts` :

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

Activez-le, puis démarrez votre application avec [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md#activer-live-content), en développement comme en production :

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Appelez-la ensuite depuis n'importe quel composant, sous sa `key` :

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Avec `exposeFunctions`, tout visiteur peut appeler toutes les fonctions de vos fichiers `.db`. Vérifiez la session dans chacune.

<AccordionGroup>
<Accordion header="Comment fonctionnent les fichiers .db">

- `key` est une table, ou n'importe quel autre nom : `key: "blog"` donne `blog.addComment()`. Écrivez-la comme une simple string, car elle est lue au build.
- Utilisez `query` au lieu de `mutation` pour une fonction qui ne fait que lire.
- Le code de ces fichiers n'arrive jamais dans le navigateur. Ne les importez pas : importez leur `key` depuis `@intlayer/db`.
- Sur votre serveur, `comment.addComment()` fonctionne sans Intlayer Live. Passez-lui `request` pour vérifier la session.
- Un script exécuté par Node.js sans bundler se lance avec `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Limites">

- La fonction s'exécute hors de votre framework : `cookies()` ou `revalidateTag()` de Next.js n'y fonctionnent pas. Lisez plutôt `request`.
- La réponse est envoyée en JSON : une `Date` arrive sous forme de string.
- Si `liveContent.url` est sur une autre origine que votre site, le navigateur n'envoie pas de cookies. Envoyez un token avec `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Utiliser plutôt votre propre serveur">

`createDBHandler()` prend une `Request` standard et renvoie une `Response` :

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

Avec React Query ou SWR, passez ces appels tels quels, et gardez la langue dans la clé :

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

`id("author")` référence un enregistrement d'une autre table. Nommez la relation dans la table pour la charger avec l'article :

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
<Accordion header="Quand l'enregistrement référencé est supprimé">

| `onDelete` de `id()`     | Effet                                                        |
| ------------------------ | ------------------------------------------------------------ |
| `'restrict'`, par défaut | La suppression échoue tant qu'un enregistrement le référence |
| `'cascade'`              | Les enregistrements qui le référencent sont supprimés aussi  |
| `'unlink'`               | Le champ optionnel est retiré, ou l'id est retiré du tableau |

</Accordion>
<Accordion header="Plusieurs tags par article">

Utilisez un tableau d'ids : `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, puis `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Limites">

- 5 relations par requête, sur 2 niveaux de profondeur.
- Avec `list`, une relation comme `comments` peut seulement être comptée : `comments: { count: true }`.
- Dans le navigateur, la table incluse doit être lisible aussi.
- Vous ne pouvez pas filtrer sur les champs d'une table liée. Lisez d'abord les ids, puis filtrez avec `in`.

</Accordion>
</AccordionGroup>

## Variantes d'enregistrement

Une variante remplace certains champs d'un enregistrement, par exemple pour un test A/B sur un titre. Déclarez-la avec `variants: { names: ["short_title"] }` dans la table, puis :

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

Les autres champs viennent de l'enregistrement. Pour finir le test, appelez `promoteVariant` pour garder la variante, ou `deleteVariant`.

<Accordion header="Variantes par objet, ou par défaut">

- `variant` accepte aussi un objet, `{ tenant: "school1" }`, avec `variants: { objects: true }` dans la table.
- Un tableau, `["black_friday", "short_title"]`, sert la première variante qui existe.
- `configureDB({ variant: { blogPost: "short_title" } })` s'applique à toutes les lectures.

</Accordion>

## Modifier une table

Modifiez le schéma et refaites un push. Les nouvelles tables, les champs optionnels et les champs avec un `default` sont appliqués directement. Une table retirée est archivée, pas supprimée.

Quand les enregistrements existants ne correspondent plus, par exemple après un renommage, le push demande une migration :

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Étapes d'une migration">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` et `drop`. Pour tout le reste, écrivez `up: (record) => newRecord` au lieu de `steps`.

</Accordion>

## Options

Options d'une table, dans `database.tables` :

| Option       | Par défaut | Effet                                                                                                                                           |
| ------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none       | `['price']`, ou `{ fields: ['slug'], unique: true }`. Un index unique sur un champ traduisible s'applique par langue.                           |
| `autoFill`   | `false`    | Traduit les champs multilingues après chaque écriture. Accepte `{ locales, mode, overwriteManual }`, où `mode` vaut `'complete'` ou `'review'`. |
| `publicRead` | `false`    | `true` permet au navigateur de lire la table. `{ where, fields }` limite les enregistrements et les champs qu'il voit.                          |
| `owner`      | none       | Permet à chaque utilisateur de modifier ses propres enregistrements depuis le navigateur.                                                       |
| `relations`  | none       | Relations nommées que `include` peut charger. Voir [Relations](#relations).                                                                     |
| `variants`   | `false`    | Autorise les variantes d'enregistrement. Voir [Variantes d'enregistrement](#variantes-d'enregistrement).                                        |

<AccordionGroup>
<Accordion header="Types de champs pris en charge">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` imbriqué, `optional`, `nullable`, `default`, plus `id()` et `translatable()`.

- Le nom d'une table commence par une lettre et contient au plus 64 lettres, chiffres ou `_`.
- Le nom d'un champ ne peut ni commencer par `_` ni contenir `.` ou `$`.
- `refine` et `transform` ne s'exécutent que sur votre serveur, avec `configureDB({ schemas })`.
- `.describe("…")` donne du contexte à l'IA qui traduit le champ.

</Accordion>
<Accordion header="Options de configureDB()">

| Option                     | Effet                                                                   |
| -------------------------- | ----------------------------------------------------------------------- |
| `auth`                     | L'utilisateur connecté, issu de `createEndUserAuth()`                   |
| `variant`                  | Variante par défaut de toutes les lectures                              |
| `schemas`                  | Vos schémas zod, pour valider d'abord en local les écritures du serveur |
| `backendURL`               | URL du backend, `auth.backendURL` par défaut                            |
| `clientId`, `clientSecret` | Clé d'accès, `auth.clientId` et `INTLAYER_CLIENT_SECRET` par défaut     |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Où sont stockées les tables ? Puis-je utiliser ma propre base de données ?">

Le backend d'Intlayer les stocke, sur le cloud d'Intlayer ou sur votre propre serveur si vous [auto-hébergez Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md). La connexion à votre propre base SQL (PostgreSQL, MySQL, SQLite) est prévue.

</Question>
<Question title="Combien coûte la traduction ?">

Auto Fill utilise les crédits IA de votre offre. Seuls les champs entourés de `translatable()` sont envoyés à l'IA : les slugs, les prix et les dates ne coûtent rien. Pour dépenser moins, limitez les langues cibles avec `autoFill: { locales }`, ou mettez `autoFill: false` sur les champs que vous traduisez à la main. Une instance auto-hébergée utilise votre propre clé IA.

</Question>
<Question title="Combien de données puis-je stocker ?">

Le quota dépend de votre offre et est partagé par tous les projets et environnements de votre organisation : 50 Mo avec l'offre gratuite, 500 Mo avec Premium, 10 Go avec Business et À vie, illimité sur une instance auto-hébergée. À titre indicatif, un article de 10 Ko en 5 langues occupe environ 50 Ko : 50 Mo contiennent donc environ 1 000 articles.

</Question>
<Question title="Le temps réel, la recherche plein texte et les agrégations sont-ils pris en charge ?">

Non. `contains` trouve une sous-chaîne, sans tenir compte de la casse, et `{ count: true }` compte les enregistrements d'une relation inverse.

</Question>
<Question title="Ai-je besoin d'Intlayer Live pour utiliser la base de données ?">

Non. Vous n'en avez besoin que pour appeler les fonctions de vos fichiers `.db` depuis le navigateur. Il garde aussi les lectures publiques en mémoire jusqu'à ce que leur table change.

</Question>

</FAQ>
