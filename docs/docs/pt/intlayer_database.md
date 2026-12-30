---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: tabelas multilíngues traduzidas por IA"
description: "Armazene artigos, produtos e comentários em tabelas tipadas declaradas com zod. O Auto Fill traduz tudo, e seus usuários podem escrever os próprios registros pelo navegador ou por um app React Native."
keywords:
  - Banco de dados
  - Banco de dados multilíngue
  - Campos traduzíveis
  - Auto Fill
  - Registros dos usuários
  - Testes A/B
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
    changes: "Histórico inicial"
author: aymericzip
---

# Intlayer Database

O Intlayer Database armazena o conteúdo que muda todos os dias: artigos, produtos, comentários. Você escreve um registro em um idioma, e o [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/autoFill.md) o traduz para os outros.

Um exemplo completo, da tabela aos comentários:

- [Criar um blog multilíngue com comentários em Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/multilingual_blog_nextjs.md)

> `@intlayer/db` está em prévia: só é publicado como canary 10.0.0, e a API ainda pode mudar.

## Índice

<TOC />

## Dicionário ou tabela?

O texto de um botão vai em um [dicionário](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md), ao lado do seu componente. Um artigo de blog vai em uma tabela: ele tem um id, e você pode filtrar, ordenar e editar vários de uma vez.

## Primeiros passos

<Steps>
<Step number={1} title="Instalar o pacote">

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
<Step number={2} title="Definir sua chave de acesso">

Crie uma chave de acesso no [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) e adicione-a ao seu `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

O segredo fica no servidor. O navegador só recebe o `clientId`, que é público.

</Step>
<Step number={3} title="Declarar a tabela de artigos">

`schemas` descreve um artigo, `database.tables` o armazena:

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
<Step number={4} title="Enviar a tabela">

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
<Step number={5} title="Escrever um artigo no Studio">

Abra a página **Database** do [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md) e adicione um artigo em inglês. Os outros idiomas chegam alguns segundos depois.

<StudioView page="database" />

</Step>
<Step number={6} title="Mostrar os artigos">

Cada tabela é um export de `@intlayer/db`, tipado a partir da sua configuração:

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

## Ler

Altere a consulta para ver o que ela retorna:

<DatabaseView view="query" />

Para ler um único registro, use `get`. Ele retorna `null` quando o registro não existe:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtros e paginação">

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

Operadores: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (sem diferenciar maiúsculas), `has` (um array contém o valor), `and`, `or`.

Todo registro traz `_id`, `_createdAt` e `_updatedAt`.

</Accordion>
<Accordion header="Tipos e ids vindos de uma URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Escrever

Seu servidor pode escrever em todas as tabelas:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Várias escritas de uma vez">

`insertMany` insere vários registros de uma tabela. `db.batch` executa até 500 escritas em uma transação, em qualquer tabela:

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
<Accordion header="Não sobrescrever a alteração de outra pessoa">

Passe o `_updatedAt` que você leu como `expectedUpdatedAt`: a atualização falha se o registro mudou desde então.

</Accordion>
</AccordionGroup>

## Traduções

Envolva um campo em `translatable()` para armazenar um valor por idioma. Os outros campos, como um slug ou um preço, têm um único valor e nunca são enviados à IA.

<DatabaseView view="languages" />

- O valor que você escreve com `locale` é a origem. Quando ele muda, o Auto Fill traduz de novo.
- Uma tradução escrita à mão é mantida, e marcada como `stale` quando a origem muda.
- Se falta uma tradução, usa-se `fallbackLocale`, depois o idioma padrão, depois a origem.

<AccordionGroup>
<Accordion header="Ler ou escrever todos os idiomas de uma vez">

Omita `locale`:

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
<Accordion header="Opções de translatable()">

| Opção                                        | Efeito                                                       |
| -------------------------------------------- | ------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'` ou `'html'` | Editor usado no Studio e instrução dada à IA                 |
| `autoFill: false`                            | Escrito somente à mão, para um slug diferente em cada idioma |

</Accordion>
<Accordion header="Status de cada tradução">

Leia com `withTranslationStatus: true`. `_translation` informa então `source`, `manual`, `auto`, `pending`, `stale`, `failed` ou `missing` para cada campo.

</Accordion>
</AccordionGroup>

## Deixar os usuários escreverem os próprios registros

Seu servidor pode escrever tudo. O navegador e os apps React Native só podem ler as tabelas `publicRead`, até você indicar qual campo contém o dono de um registro.

Com a regra abaixo, um usuário conectado adiciona, edita e exclui os próprios comentários, e só os dele:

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

Passe ao cliente o token do usuário uma vez, quando seu app iniciar:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Depois, escreva de qualquer componente:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Quais provedores de autenticação funcionam?">

Qualquer provedor que assine JWTs com `RS256`, `ES256` ou `EdDSA` e publique suas chaves públicas: Better Auth com o plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0 etc. `issuer` e `audience` devem corresponder exatamente aos tokens, e `sub` é o id do usuário.

`jwt` também aceita um array, para migrar de um provedor para outro. Se o seu provedor cair, os tokens já emitidos funcionam até expirar, por no máximo 24 horas.

</Accordion>
<Accordion header="Erros">

- `RECORD_NOT_FOUND`: o registro pertence a outro usuário.
- `PERMISSION_DENIED`: o campo não está em `writableFields`.
- `SERVER_ONLY`: a tabela não tem regra `owner`, então só o seu servidor pode escrever nela.

Uma leitura pública só pode filtrar e ordenar por campos públicos.

</Accordion>
<Accordion header="Revisar os comentários antes de publicar">

Adicione um campo `status`, deixe-o fora de `writableFields` e mostre só os publicados:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Altere o status no Studio ou a partir do seu servidor.

</Accordion>
</AccordionGroup>

## Executar seu próprio código no servidor

Para verificar sua própria sessão, enviar um e-mail ou aplicar uma regra de moderação, a escrita precisa passar por um servidor.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

O [Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md) executa suas funções, seja qual for o seu framework. Escreva uma em um arquivo `.db.ts`:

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

Ative-o e inicie seu app com [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/live-sync.md#ativando-o-live-content), em desenvolvimento e em produção:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Depois, chame-a de qualquer componente, pela sua `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Com `exposeFunctions`, qualquer visitante pode chamar todas as funções dos seus arquivos `.db`. Verifique a sessão em cada uma.

<AccordionGroup>
<Accordion header="Como funcionam os arquivos .db">

- `key` é uma tabela ou qualquer outro nome: `key: "blog"` gera `blog.addComment()`. Escreva-a como uma string simples, porque ela é lida no build.
- Use `query` em vez de `mutation` para uma função que só lê.
- O código desses arquivos nunca chega ao navegador. Não os importe: importe a `key` deles de `@intlayer/db`.
- No seu servidor, `comment.addComment()` funciona sem o Intlayer Live. Passe `request` para verificar a sessão.
- Um script executado pelo Node.js sem bundler deve ser iniciado com `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Limites">

- A função roda fora do seu framework: `cookies()` ou `revalidateTag()` do Next.js não funcionam ali. Leia `request` em vez disso.
- A resposta é enviada como JSON: uma `Date` chega como string.
- Se `liveContent.url` está em outra origem que não a do seu site, o navegador não envia cookies. Envie um token com `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Usar um servidor seu">

`createDBHandler()` recebe uma `Request` padrão e retorna uma `Response`:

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

Com React Query ou SWR, passe essas chamadas como estão e mantenha o idioma na chave:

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

## Relações

`id("author")` referencia um registro de outra tabela. Dê um nome à relação na tabela para carregá-la com o artigo:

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
<Accordion header="Quando o registro referenciado é excluído">

| `onDelete` de `id()` | Efeito                                                   |
| -------------------- | -------------------------------------------------------- |
| `'restrict'`, padrão | A exclusão falha enquanto algum registro o referencia    |
| `'cascade'`          | Os registros que o referenciam também são excluídos      |
| `'unlink'`           | O campo opcional é removido, ou o id é removido do array |

</Accordion>
<Accordion header="Várias tags por artigo">

Use um array de ids: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, depois `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Limites">

- 5 relações por requisição, com 2 níveis de profundidade.
- Com `list`, uma relação como `comments` só pode ser contada: `comments: { count: true }`.
- No navegador, a tabela incluída também precisa ser legível.
- Não é possível filtrar pelos campos de uma tabela relacionada. Leia os ids primeiro e depois filtre com `in`.

</Accordion>
</AccordionGroup>

## Variantes de registro

Uma variante substitui alguns campos de um registro, por exemplo para um teste A/B de um título. Declare-a com `variants: { names: ["short_title"] }` na tabela e depois:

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

Os outros campos vêm do registro. Para encerrar o teste, chame `promoteVariant` para manter a variante, ou `deleteVariant`.

<Accordion header="Variantes por objeto, ou padrão">

- `variant` também aceita um objeto, `{ tenant: "school1" }`, com `variants: { objects: true }` na tabela.
- Um array, `["black_friday", "short_title"]`, serve a primeira que existir.
- `configureDB({ variant: { blogPost: "short_title" } })` vale para todas as leituras.

</Accordion>

## Alterar uma tabela

Edite o esquema e faça push de novo. Novas tabelas, campos opcionais e campos com `default` são aplicados diretamente. Uma tabela removida é arquivada, não excluída.

Quando os registros existentes não se encaixam mais, por exemplo após uma renomeação, o push pede uma migração:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Etapas de uma migração">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` e `drop`. Para o resto, escreva `up: (record) => newRecord` em vez de `steps`.

</Accordion>

## Opções

Opções de uma tabela, em `database.tables`:

| Opção        | Padrão  | Efeito                                                                                                                                         |
| ------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']`, ou `{ fields: ['slug'], unique: true }`. Um índice único em um campo traduzível vale por idioma.                                  |
| `autoFill`   | `false` | Traduz os campos multilíngues após cada escrita. Aceita `{ locales, mode, overwriteManual }`, sendo `mode` igual a `'complete'` ou `'review'`. |
| `publicRead` | `false` | `true` permite que o navegador leia a tabela. `{ where, fields }` limita os registros e campos visíveis.                                       |
| `owner`      | none    | Permite que cada usuário edite os próprios registros pelo navegador.                                                                           |
| `relations`  | none    | Relações nomeadas que `include` pode carregar. Veja [Relações](#relacoes).                                                                     |
| `variants`   | `false` | Permite variantes de registro. Veja [Variantes de registro](#variantes-de-registro).                                                           |

<AccordionGroup>
<Accordion header="Tipos de campo aceitos">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` aninhado, `optional`, `nullable`, `default`, além de `id()` e `translatable()`.

- O nome de uma tabela começa com uma letra e tem no máximo 64 letras, dígitos ou `_`.
- O nome de um campo não pode começar com `_` nem conter `.` ou `$`.
- `refine` e `transform` só rodam no seu servidor, com `configureDB({ schemas })`.
- `.describe("…")` dá contexto à IA que traduz o campo.

</Accordion>
<Accordion header="Opções de configureDB()">

| Opção                      | Efeito                                                                      |
| -------------------------- | --------------------------------------------------------------------------- |
| `auth`                     | O usuário conectado, vindo de `createEndUserAuth()`                         |
| `variant`                  | Variante padrão de todas as leituras                                        |
| `schemas`                  | Seus esquemas zod, para validar primeiro localmente as escritas do servidor |
| `backendURL`               | URL do backend, `auth.backendURL` por padrão                                |
| `clientId`, `clientSecret` | Chave de acesso, `auth.clientId` e `INTLAYER_CLIENT_SECRET` por padrão      |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Onde as tabelas são armazenadas? Posso usar meu próprio banco de dados?">

O backend do Intlayer as armazena, na nuvem do Intlayer ou no seu próprio servidor se você [hospedar o Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md). A conexão com o seu próprio banco SQL (PostgreSQL, MySQL, SQLite) está planejada.

</Question>
<Question title="Quanto custa a tradução?">

O Auto Fill usa os créditos de IA do seu plano. Só os campos envolvidos em `translatable()` são enviados à IA: slugs, preços e datas não custam nada. Para gastar menos, limite os idiomas de destino com `autoFill: { locales }`, ou defina `autoFill: false` nos campos que você traduz à mão. Uma instância auto-hospedada usa sua própria chave de IA.

</Question>
<Question title="Quantos dados posso armazenar?">

A cota depende do seu plano e é compartilhada por todos os projetos e ambientes da sua organização: 50 MB no plano gratuito, 500 MB no Premium, 10 GB no Business e no Vitalício, ilimitada em uma instância auto-hospedada. Como referência, um artigo de 10 KB em 5 idiomas ocupa cerca de 50 KB, então 50 MB comportam cerca de 1.000 artigos.

</Question>
<Question title="Há suporte a tempo real, busca de texto completo e agregações?">

Não. `contains` encontra uma parte do texto, sem diferenciar maiúsculas, e `{ count: true }` conta os registros de uma relação inversa.

</Question>
<Question title="Preciso do Intlayer Live para usar o banco de dados?">

Não. Você só precisa dele para chamar as funções dos seus arquivos `.db` pelo navegador. Ele também mantém as leituras públicas em memória até a tabela mudar.

</Question>

</FAQ>
