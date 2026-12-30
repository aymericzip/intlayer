---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: tablas multilingües traducidas por IA"
description: "Guarda artículos, productos y comentarios en tablas tipadas declaradas con zod. Auto Fill los traduce, y tus usuarios pueden escribir sus propios registros desde el navegador o una app React Native."
keywords:
  - Base de datos
  - Base de datos multilingüe
  - Campos traducibles
  - Auto Fill
  - Registros de usuarios
  - Pruebas A/B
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
    changes: "Versión inicial"
author: aymericzip
---

# Intlayer Database

Intlayer Database guarda el contenido que cambia cada día: artículos, productos, comentarios. Escribes un registro en un idioma y [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md) lo traduce a los demás.

Un ejemplo completo, de la tabla a los comentarios:

- [Crear un blog multilingüe con comentarios en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/multilingual_blog_nextjs.md)

> `@intlayer/db` está en versión preliminar: solo se publica como canary 10.0.0, y su API aún puede cambiar.

## Tabla de contenidos

<TOC />

## ¿Diccionario o tabla?

El texto de un botón va en un [diccionario](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md), junto a tu componente. Un artículo de blog va en una tabla: tiene un id, y puedes filtrarlo, ordenarlo y editarlo en bloque.

## Primeros pasos

<Steps>
<Step number={1} title="Instalar el paquete">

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
<Step number={2} title="Configurar tu clave de acceso">

Crea una clave de acceso en [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) y añádela a tu `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

El secreto se queda en el servidor. El navegador solo recibe el `clientId`, que es público.

</Step>
<Step number={3} title="Declarar la tabla de artículos">

`schemas` describe un artículo, `database.tables` lo guarda:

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
<Step number={4} title="Enviar la tabla">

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
<Step number={5} title="Escribir un artículo en Studio">

Abre la página **Database** de [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) y añade un artículo en inglés. Los demás idiomas llegan unos segundos después.

<StudioView page="database" />

</Step>
<Step number={6} title="Mostrar los artículos">

Cada tabla es un export de `@intlayer/db`, tipado a partir de tu configuración:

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

## Leer

Cambia la consulta para ver qué devuelve:

<DatabaseView view="query" />

Para leer un solo registro, usa `get`. Devuelve `null` si el registro no existe:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtros y paginación">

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

Operadores: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (sin distinguir mayúsculas), `has` (un array contiene el valor), `and`, `or`.

Cada registro incluye `_id`, `_createdAt` y `_updatedAt`.

</Accordion>
<Accordion header="Tipos e ids que vienen de una URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Escribir

Tu servidor puede escribir en todas las tablas:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Varias escrituras a la vez">

`insertMany` inserta varios registros de una tabla. `db.batch` ejecuta hasta 500 escrituras en una transacción, en cualquier tabla:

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
<Accordion header="No sobrescribir el cambio de otra persona">

Pasa el `_updatedAt` que leíste como `expectedUpdatedAt`: la actualización falla si el registro ha cambiado desde entonces.

</Accordion>
</AccordionGroup>

## Traducciones

Envuelve un campo en `translatable()` para guardar un valor por idioma. Los demás campos, como un slug o un precio, tienen un solo valor y nunca se envían a la IA.

<DatabaseView view="languages" />

- El valor que escribes con `locale` es el original. Cuando cambia, Auto Fill lo vuelve a traducir.
- Una traducción escrita a mano se conserva, y se marca como `stale` cuando cambia el original.
- Si falta una traducción, se usa `fallbackLocale`, luego el idioma por defecto y luego el original.

<AccordionGroup>
<Accordion header="Leer o escribir todos los idiomas a la vez">

No indiques `locale`:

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
<Accordion header="Opciones de translatable()">

| Opción                                      | Efecto                                                       |
| ------------------------------------------- | ------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'` o `'html'` | Editor usado en Studio, e instrucción que recibe la IA       |
| `autoFill: false`                           | Solo se escribe a mano, para un slug distinto en cada idioma |

</Accordion>
<Accordion header="Estado de cada traducción">

Lee con `withTranslationStatus: true`. `_translation` indica entonces `source`, `manual`, `auto`, `pending`, `stale`, `failed` o `missing` para cada campo.

</Accordion>
</AccordionGroup>

## Dejar que los usuarios escriban sus propios registros

Tu servidor puede escribirlo todo. El navegador y las apps React Native solo pueden leer las tablas `publicRead`, hasta que indiques qué campo contiene al propietario de un registro.

Con la regla siguiente, un usuario con sesión iniciada añade, edita y borra sus propios comentarios, y solo los suyos:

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

Dale al cliente el token del usuario una vez, al arrancar tu app:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Después, escribe desde cualquier componente:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="¿Qué proveedores de autenticación funcionan?">

Cualquiera que firme JWT con `RS256`, `ES256` o `EdDSA` y publique sus claves públicas: Better Auth con el plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0, etc. `issuer` y `audience` deben coincidir exactamente con los tokens, y `sub` es el id del usuario.

`jwt` también acepta un array, para pasar de un proveedor a otro. Si tu proveedor se cae, los tokens ya emitidos siguen funcionando hasta que caducan, 24 horas como máximo.

</Accordion>
<Accordion header="Errores">

- `RECORD_NOT_FOUND`: el registro pertenece a otro usuario.
- `PERMISSION_DENIED`: el campo no está en `writableFields`.
- `SERVER_ONLY`: la tabla no tiene regla `owner`, así que solo tu servidor puede escribir en ella.

Una lectura pública solo puede filtrar y ordenar por campos públicos.

</Accordion>
<Accordion header="Revisar los comentarios antes de publicarlos">

Añade un campo `status`, déjalo fuera de `writableFields` y muestra solo los publicados:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Cambia el estado en Studio, o desde tu servidor.

</Accordion>
</AccordionGroup>

## Ejecutar tu propio código en el servidor

Para comprobar tu propia sesión, enviar un correo o aplicar una regla de moderación, la escritura tiene que pasar por un servidor.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) ejecuta tus funciones, sea cual sea tu framework. Escribe una en un archivo `.db.ts`:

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

Actívalo y arranca tu app con [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md#activar-live-content), en desarrollo y en producción:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Después, llámala desde cualquier componente, con su `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Con `exposeFunctions`, cualquier visitante puede llamar a todas las funciones de tus archivos `.db`. Comprueba la sesión en cada una.

<AccordionGroup>
<Accordion header="Cómo funcionan los archivos .db">

- `key` es una tabla, o cualquier otro nombre: `key: "blog"` da `blog.addComment()`. Escríbela como un string simple, porque se lee durante el build.
- Usa `query` en lugar de `mutation` para una función que solo lee.
- El código de estos archivos nunca llega al navegador. No los importes: importa su `key` desde `@intlayer/db`.
- En tu servidor, `comment.addComment()` funciona sin Intlayer Live. Pásale `request` para comprobar la sesión.
- Un script ejecutado por Node.js sin bundler se inicia con `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Límites">

- La función se ejecuta fuera de tu framework: `cookies()` o `revalidateTag()` de Next.js no funcionan ahí. Lee `request` en su lugar.
- La respuesta se envía como JSON: una `Date` llega como string.
- Si `liveContent.url` está en otro origen que tu sitio, el navegador no envía cookies. Envía un token con `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Usar tu propio servidor">

`createDBHandler()` recibe una `Request` estándar y devuelve una `Response`:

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

Con React Query o SWR, pasa estas llamadas tal cual y mantén el idioma en la clave:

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

## Relaciones

`id("author")` hace referencia a un registro de otra tabla. Ponle nombre a la relación en la tabla para cargarla con el artículo:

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
<Accordion header="Cuando se borra el registro referenciado">

| `onDelete` de `id()`      | Efecto                                                 |
| ------------------------- | ------------------------------------------------------ |
| `'restrict'`, por defecto | El borrado falla mientras un registro lo referencie    |
| `'cascade'`               | Los registros que lo referencian también se borran     |
| `'unlink'`                | Se quita el campo opcional, o se quita el id del array |

</Accordion>
<Accordion header="Varias etiquetas por artículo">

Usa un array de ids: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, y luego `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Límites">

- 5 relaciones por petición, con 2 niveles de profundidad.
- Con `list`, una relación como `comments` solo se puede contar: `comments: { count: true }`.
- En el navegador, la tabla incluida también debe poder leerse.
- No puedes filtrar por los campos de una tabla relacionada. Lee primero los ids y luego filtra con `in`.

</Accordion>
</AccordionGroup>

## Variantes de registro

Una variante sustituye algunos campos de un registro, por ejemplo para un test A/B de un título. Declárala con `variants: { names: ["short_title"] }` en la tabla y luego:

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

Los demás campos vienen del registro. Para terminar el test, llama a `promoteVariant` para quedarte con la variante, o a `deleteVariant`.

<Accordion header="Variantes por objeto, o por defecto">

- `variant` también acepta un objeto, `{ tenant: "school1" }`, con `variants: { objects: true }` en la tabla.
- Un array, `["black_friday", "short_title"]`, sirve la primera que exista.
- `configureDB({ variant: { blogPost: "short_title" } })` se aplica a todas las lecturas.

</Accordion>

## Cambiar una tabla

Edita el esquema y vuelve a hacer push. Las tablas nuevas, los campos opcionales y los campos con `default` se aplican directamente. Una tabla eliminada se archiva, no se borra.

Cuando los registros existentes ya no encajan, por ejemplo tras un cambio de nombre, el push pide una migración:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Pasos de una migración">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` y `drop`. Para lo demás, escribe `up: (record) => newRecord` en lugar de `steps`.

</Accordion>

## Opciones

Opciones de una tabla, en `database.tables`:

| Opción       | Por defecto | Efecto                                                                                                                                             |
| ------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none        | `['price']`, o `{ fields: ['slug'], unique: true }`. Un índice único en un campo traducible se aplica por idioma.                                  |
| `autoFill`   | `false`     | Traduce los campos multilingües después de cada escritura. Acepta `{ locales, mode, overwriteManual }`, donde `mode` es `'complete'` o `'review'`. |
| `publicRead` | `false`     | `true` permite que el navegador lea la tabla. `{ where, fields }` limita los registros y campos que ve.                                            |
| `owner`      | none        | Permite que cada usuario edite sus propios registros desde el navegador.                                                                           |
| `relations`  | none        | Relaciones con nombre que `include` puede cargar. Consulta [Relaciones](#relaciones).                                                              |
| `variants`   | `false`     | Permite variantes de registro. Consulta [Variantes de registro](#variantes-de-registro).                                                           |

<AccordionGroup>
<Accordion header="Tipos de campo admitidos">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` anidado, `optional`, `nullable`, `default`, además de `id()` y `translatable()`.

- El nombre de una tabla empieza por una letra y tiene como máximo 64 letras, dígitos o `_`.
- El nombre de un campo no puede empezar por `_` ni contener `.` o `$`.
- `refine` y `transform` solo se ejecutan en tu servidor, con `configureDB({ schemas })`.
- `.describe("…")` da contexto a la IA que traduce el campo.

</Accordion>
<Accordion header="Opciones de configureDB()">

| Opción                     | Efecto                                                                      |
| -------------------------- | --------------------------------------------------------------------------- |
| `auth`                     | El usuario con sesión iniciada, de `createEndUserAuth()`                    |
| `variant`                  | Variante por defecto de todas las lecturas                                  |
| `schemas`                  | Tus esquemas zod, para validar primero en local las escrituras del servidor |
| `backendURL`               | URL del backend, `auth.backendURL` por defecto                              |
| `clientId`, `clientSecret` | Clave de acceso, `auth.clientId` y `INTLAYER_CLIENT_SECRET` por defecto     |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="¿Dónde se guardan las tablas? ¿Puedo usar mi propia base de datos?">

Las guarda el backend de Intlayer, en la nube de Intlayer o en tu propio servidor si [alojas Intlayer tú mismo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md). Está previsto poder conectar tu propia base de datos SQL (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="¿Cuánto cuesta la traducción?">

Auto Fill usa los créditos de IA de tu plan. Solo se envían a la IA los campos envueltos en `translatable()`: los slugs, los precios y las fechas no cuestan nada. Para gastar menos, limita los idiomas de destino con `autoFill: { locales }`, o pon `autoFill: false` en los campos que traduces a mano. Una instancia autoalojada usa tu propia clave de IA.

</Question>
<Question title="¿Cuántos datos puedo guardar?">

La cuota depende de tu plan y la comparten todos los proyectos y entornos de tu organización: 50 MB en el plan gratuito, 500 MB en Premium, 10 GB en Business y De por vida, sin límite en una instancia autoalojada. Como referencia, un artículo de 10 KB en 5 idiomas ocupa unos 50 KB, así que en 50 MB caben unos 1000 artículos.

</Question>
<Question title="¿Se admiten tiempo real, búsqueda de texto completo y agregaciones?">

No. `contains` encuentra una parte del texto, sin distinguir mayúsculas, y `{ count: true }` cuenta los registros de una relación inversa.

</Question>
<Question title="¿Necesito Intlayer Live para usar la base de datos?">

No. Solo lo necesitas para llamar a las funciones de tus archivos `.db` desde el navegador. También mantiene en memoria las lecturas públicas hasta que cambia su tabla.

</Question>

</FAQ>
