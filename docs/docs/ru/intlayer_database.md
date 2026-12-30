---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: многоязычные таблицы с переводом на базе ИИ"
description: "Храните статьи, товары и комментарии в типизированных таблицах, описанных с помощью zod. Auto Fill переводит их, а пользователи могут создавать свои записи из браузера или приложения React Native."
keywords:
  - База данных
  - Многоязычная база данных
  - Переводимые поля
  - Auto Fill
  - Записи пользователей
  - A/B-тестирование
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
    changes: "Первая версия"
author: aymericzip
---

# Intlayer Database

Intlayer Database хранит контент, который меняется каждый день: статьи, товары, комментарии. Вы пишете запись на одном языке, а [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md) переводит её на остальные.

Полный пример, от таблицы до комментариев:

- [Многоязычный блог с комментариями на Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/multilingual_blog_nextjs.md)

> `@intlayer/db` доступен в предварительной версии: он публикуется только как canary 10.0.0, и его API ещё может измениться.

## Содержание

<TOC />

## Словарь или таблица?

Текст кнопки хранится в [словаре](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md) рядом с компонентом. Статья блога хранится в таблице: у неё есть id, её можно фильтровать, сортировать и редактировать вместе с другими.

## Начало работы

<Steps>
<Step number={1} title="Установите пакет">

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
<Step number={2} title="Укажите ключ доступа">

Создайте ключ доступа в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) и добавьте его в `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Секрет остаётся на сервере. Браузер получает только `clientId`, который является публичным.

</Step>
<Step number={3} title="Опишите таблицу статей">

`schemas` описывает статью, `database.tables` хранит её:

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
<Step number={4} title="Отправьте таблицу">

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
<Step number={5} title="Напишите статью в Studio">

Откройте страницу **Database** в [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) и добавьте статью на английском. Остальные языки появятся через несколько секунд.

<StudioView page="database" />

</Step>
<Step number={6} title="Покажите статьи">

Каждая таблица экспортируется из `@intlayer/db`, а её типы берутся из вашей конфигурации:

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

## Чтение

Измените запрос и посмотрите, что он возвращает:

<DatabaseView view="query" />

Чтобы прочитать одну запись, используйте `get`. Если записи нет, он вернёт `null`:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Фильтры и пагинация">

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

Операторы: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (без учёта регистра), `has` (массив содержит значение), `and`, `or`.

В каждой записи есть `_id`, `_createdAt` и `_updatedAt`.

</Accordion>
<Accordion header="Типы и id из URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Запись

Ваш сервер может писать в любую таблицу:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Несколько операций записи сразу">

`insertMany` вставляет несколько записей одной таблицы. `db.batch` выполняет до 500 операций записи в одной транзакции, в любых таблицах:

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
<Accordion header="Как не перезаписать чужое изменение">

Передайте прочитанное значение `_updatedAt` как `expectedUpdatedAt`: если запись с тех пор изменилась, обновление завершится ошибкой.

</Accordion>
</AccordionGroup>

## Переводы

Оберните поле в `translatable()`, чтобы хранить по одному значению на локаль. У остальных полей, например slug или цены, одно значение, и они никогда не отправляются ИИ.

<DatabaseView view="languages" />

- Значение, записанное с `locale`, считается исходным. Когда оно меняется, Auto Fill переводит его заново.
- Перевод, написанный вручную, сохраняется и получает статус `stale`, когда меняется исходный текст.
- Если перевода нет, берётся `fallbackLocale`, затем локаль по умолчанию, затем исходный текст.

<AccordionGroup>
<Accordion header="Чтение и запись всех языков сразу">

Не указывайте `locale`:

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
<Accordion header="Параметры translatable()">

| Параметр                                      | Что делает                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` или `'html'` | Редактор в Studio и инструкция для ИИ                                     |
| `autoFill: false`                             | Заполняется только вручную, например если slug отличается в разных языках |

</Accordion>
<Accordion header="Статус каждого перевода">

Читайте с `withTranslationStatus: true`. Тогда `_translation` содержит для каждого поля `source`, `manual`, `auto`, `pending`, `stale`, `failed` или `missing`.

</Accordion>
</AccordionGroup>

## Записи пользователей

Ваш сервер может записывать всё. Браузер и приложения React Native могут только читать таблицы с `publicRead`, пока вы не укажете, в каком поле хранится владелец записи.

С правилом ниже вошедший пользователь добавляет, изменяет и удаляет свои комментарии, и только свои:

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

Один раз передайте клиенту токен пользователя при запуске приложения:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Затем пишите из любого компонента:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Какие провайдеры аутентификации подходят?">

Любой провайдер, который подписывает JWT с помощью `RS256`, `ES256` или `EdDSA` и публикует свои открытые ключи: Better Auth с плагином `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0 и т. д. `issuer` и `audience` должны точно совпадать с токенами, а `sub` содержит id пользователя.

`jwt` принимает и массив, чтобы перейти с одного провайдера на другой. Если провайдер недоступен, выданные токены работают до истечения срока, но не дольше 24 часов.

</Accordion>
<Accordion header="Ошибки">

- `RECORD_NOT_FOUND`: запись принадлежит другому пользователю.
- `PERMISSION_DENIED`: поля нет в `writableFields`.
- `SERVER_ONLY`: у таблицы нет правила `owner`, поэтому писать в неё может только ваш сервер.

Публичное чтение может фильтровать и сортировать только по публичным полям.

</Accordion>
<Accordion header="Проверка комментариев перед публикацией">

Добавьте поле `status`, не включайте его в `writableFields` и показывайте только опубликованные комментарии:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Меняйте статус в Studio или с вашего сервера.

</Accordion>
</AccordionGroup>

## Свой код на сервере

Чтобы проверить собственную сессию, отправить письмо или применить правило модерации, запись должна пройти через сервер.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) выполняет ваши функции с любым фреймворком. Напишите функцию в файле `.db.ts`:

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

Включите его и запускайте приложение через [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md#включение-live-content), и в разработке, и в продакшене:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Затем вызывайте функцию из любого компонента по её `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> С `exposeFunctions` любой посетитель может вызвать любую функцию из ваших файлов `.db`. Проверяйте сессию в каждой.

<AccordionGroup>
<Accordion header="Как устроены файлы .db">

- `key` может быть именем таблицы или любым другим: `key: "blog"` даёт `blog.addComment()`. Пишите его обычной строкой, потому что он читается при сборке.
- Используйте `query` вместо `mutation` для функции, которая только читает.
- Код этих файлов никогда не попадает в браузер. Не импортируйте их: импортируйте их `key` из `@intlayer/db`.
- На вашем сервере `comment.addComment()` работает без Intlayer Live. Передайте `request`, чтобы проверить сессию.
- Скрипт, который Node.js выполняет без бандлера, запускайте через `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Ограничения">

- Функция выполняется вне вашего фреймворка: `cookies()` и `revalidateTag()` из Next.js там не работают. Вместо них читайте `request`.
- Ответ отправляется как JSON: `Date` приходит строкой.
- Если `liveContent.url` находится на другом origin, чем сайт, браузер не отправляет cookies. Отправляйте токен через `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Использовать свой сервер">

`createDBHandler()` принимает стандартный `Request` и возвращает `Response`:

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

С React Query или SWR передавайте эти вызовы как есть и указывайте локаль в ключе:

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

## Связи

`id("author")` ссылается на запись другой таблицы. Дайте связи имя в таблице, чтобы загружать её вместе со статьёй:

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
<Accordion header="Когда удаляется запись, на которую ссылаются">

| `onDelete` у `id()`        | Что делает                                                 |
| -------------------------- | ---------------------------------------------------------- |
| `'restrict'`, по умолчанию | Удаление невозможно, пока на запись кто-то ссылается       |
| `'cascade'`                | Записи, которые на неё ссылаются, тоже удаляются           |
| `'unlink'`                 | Необязательное поле очищается, или id убирается из массива |

</Accordion>
<Accordion header="Несколько тегов у статьи">

Используйте массив id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, затем `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Ограничения">

- До 5 связей на запрос, до 2 уровней вложенности.
- В `list` связь вроде `comments` можно только посчитать: `comments: { count: true }`.
- В браузере подключаемая таблица тоже должна быть доступна для чтения.
- Фильтровать по полям связанной таблицы нельзя. Сначала прочитайте id, затем отфильтруйте с `in`.

</Accordion>
</AccordionGroup>

## Варианты записей

Вариант заменяет некоторые поля записи, например для A/B-теста заголовка. Объявите его в таблице через `variants: { names: ["short_title"] }`, затем:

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

Остальные поля берутся из записи. Чтобы завершить тест, вызовите `promoteVariant`, если хотите оставить вариант, или `deleteVariant`.

<Accordion header="Варианты по объекту или по умолчанию">

- `variant` принимает и объект, `{ tenant: "school1" }`, если в таблице указано `variants: { objects: true }`.
- Для массива `["black_friday", "short_title"]` возвращается первый существующий вариант.
- `configureDB({ variant: { blogPost: "short_title" } })` действует на все чтения.

</Accordion>

## Изменение таблицы

Измените схему и снова выполните push. Новые таблицы, необязательные поля и поля с `default` применяются сразу. Удалённая из схемы таблица архивируется, а не стирается.

Если существующие записи больше не подходят, например после переименования, push запросит миграцию:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Шаги миграции">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` и `drop`. Для всего остального пишите `up: (record) => newRecord` вместо `steps`.

</Accordion>

## Параметры

Параметры таблицы в `database.tables`:

| Параметр     | По умолчанию | Что делает                                                                                                                                     |
| ------------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none         | `['price']` или `{ fields: ['slug'], unique: true }`. Уникальный индекс по переводимому полю действует отдельно для каждой локали.             |
| `autoFill`   | `false`      | Переводит многоязычные поля после каждой записи. Принимает `{ locales, mode, overwriteManual }`, где `mode` равен `'complete'` или `'review'`. |
| `publicRead` | `false`      | `true` разрешает браузеру читать таблицу. `{ where, fields }` ограничивает видимые записи и поля.                                              |
| `owner`      | none         | Позволяет каждому пользователю менять свои записи из браузера.                                                                                 |
| `relations`  | none         | Именованные связи, которые может загрузить `include`. См. [Связи](#связи).                                                                     |
| `variants`   | `false`      | Разрешает варианты записей. См. [Варианты записей](#варианты-записеи).                                                                         |

<AccordionGroup>
<Accordion header="Поддерживаемые типы полей">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, вложенный `object`, `optional`, `nullable`, `default`, а также `id()` и `translatable()`.

- Имя таблицы начинается с буквы и содержит до 64 букв, цифр или `_`.
- Имя поля не может начинаться с `_` и содержать `.` или `$`.
- `refine` и `transform` выполняются только на вашем сервере, с `configureDB({ schemas })`.
- `.describe("…")` даёт контекст ИИ, который переводит поле.

</Accordion>
<Accordion header="Параметры configureDB()">

| Параметр                   | Что делает                                                            |
| -------------------------- | --------------------------------------------------------------------- |
| `auth`                     | Вошедший пользователь, из `createEndUserAuth()`                       |
| `variant`                  | Вариант по умолчанию для всех чтений                                  |
| `schemas`                  | Ваши схемы zod, чтобы сначала локально проверять записи сервера       |
| `backendURL`               | URL бэкенда, по умолчанию `auth.backendURL`                           |
| `clientId`, `clientSecret` | Ключ доступа, по умолчанию `auth.clientId` и `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Где хранятся таблицы? Можно ли использовать свою базу данных?">

Их хранит бэкенд Intlayer, в облаке Intlayer или на вашем сервере, если вы [размещаете Intlayer самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md). Подключение собственной SQL-базы (PostgreSQL, MySQL, SQLite) запланировано.

</Question>
<Question title="Сколько стоит перевод?">

Auto Fill расходует ИИ-кредиты вашего тарифа. ИИ получает только поля, обёрнутые в `translatable()`: slug, цены и даты ничего не стоят. Чтобы тратить меньше, ограничьте целевые локали через `autoFill: { locales }` или задайте `autoFill: false` для полей, которые переводите вручную. Self-hosted установка использует ваш собственный ключ ИИ.

</Question>
<Question title="Сколько данных можно хранить?">

Квота зависит от тарифа и общая для всех проектов и окружений организации: 50 МБ на бесплатном тарифе, 500 МБ на Premium, 10 ГБ на Business и «Пожизненном», без ограничений при self-hosted установке. Для ориентира: статья на 10 КБ на 5 языках занимает около 50 КБ, то есть в 50 МБ помещается около 1000 статей.

</Question>
<Question title="Поддерживаются ли обновления в реальном времени, полнотекстовый поиск и агрегации?">

Нет. `contains` ищет подстроку без учёта регистра, а `{ count: true }` считает записи обратной связи.

</Question>
<Question title="Нужен ли Intlayer Live, чтобы пользоваться базой данных?">

Нет. Он нужен, только чтобы вызывать функции из файлов `.db` в браузере. Ещё он держит публичные чтения в памяти, пока их таблица не изменится.

</Question>

</FAQ>
