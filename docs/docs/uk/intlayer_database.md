---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: багатомовні таблиці з перекладом за допомогою ШІ"
description: "Зберігайте статті, товари й коментарі в типізованих таблицях, описаних за допомогою zod. Auto Fill перекладає їх, а користувачі можуть створювати власні записи з браузера або застосунку React Native."
keywords:
  - База даних
  - Багатомовна база даних
  - Поля для перекладу
  - Auto Fill
  - Записи користувачів
  - A/B-тестування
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
    changes: "Перша версія"
author: aymericzip
---

# Intlayer Database

Intlayer Database зберігає контент, який змінюється щодня: статті, товари, коментарі. Ви пишете запис однією мовою, а [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/autoFill.md) перекладає його рештою.

Повний приклад, від таблиці до коментарів:

- [Багатомовний блог із коментарями на Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/multilingual_blog_nextjs.md)

> `@intlayer/db` доступний у попередній версії: він публікується лише як canary 10.0.0, і його API ще може змінитися.

## Зміст

<TOC />

## Словник чи таблиця?

Текст кнопки зберігається у [словнику](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md) поруч із компонентом. Стаття блогу зберігається в таблиці: вона має id, її можна фільтрувати, сортувати й редагувати разом з іншими.

## Початок роботи

<Steps>
<Step number={1} title="Встановіть пакет">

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
<Step number={2} title="Вкажіть ключ доступу">

Створіть ключ доступу в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) і додайте його до `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Секрет залишається на сервері. Браузер отримує лише `clientId`, який є публічним.

</Step>
<Step number={3} title="Опишіть таблицю статей">

`schemas` описує статтю, `database.tables` зберігає її:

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
<Step number={4} title="Надішліть таблицю">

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
<Step number={5} title="Напишіть статтю в Studio">

Відкрийте сторінку **Database** у [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) і додайте статтю англійською. Інші мови з'являться за кілька секунд.

<StudioView page="database" />

</Step>
<Step number={6} title="Покажіть статті">

Кожна таблиця експортується з `@intlayer/db`, а її типи беруться з вашої конфігурації:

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

## Читання

Змініть запит і подивіться, що він повертає:

<DatabaseView view="query" />

Щоб прочитати один запис, використовуйте `get`. Якщо запису немає, він поверне `null`:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Фільтри й пагінація">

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

Оператори: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (без урахування регістру), `has` (масив містить значення), `and`, `or`.

Кожен запис містить `_id`, `_createdAt` і `_updatedAt`.

</Accordion>
<Accordion header="Типи та id з URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Запис

Ваш сервер може писати в будь-яку таблицю:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Кілька операцій запису одночасно">

`insertMany` вставляє кілька записів однієї таблиці. `db.batch` виконує до 500 операцій запису в одній транзакції, у будь-яких таблицях:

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
<Accordion header="Як не перезаписати чужу зміну">

Передайте прочитане значення `_updatedAt` як `expectedUpdatedAt`: якщо запис відтоді змінився, оновлення завершиться помилкою.

</Accordion>
</AccordionGroup>

## Переклади

Огорніть поле в `translatable()`, щоб зберігати по одному значенню на локаль. Інші поля, як-от slug чи ціна, мають одне значення й ніколи не надсилаються ШІ.

<DatabaseView view="languages" />

- Значення, записане з `locale`, є вихідним. Коли воно змінюється, Auto Fill перекладає його знову.
- Переклад, написаний вручну, зберігається й отримує статус `stale`, коли змінюється вихідний текст.
- Якщо перекладу немає, береться `fallbackLocale`, потім локаль за замовчуванням, потім вихідний текст.

<AccordionGroup>
<Accordion header="Читання й запис усіх мов одразу">

Не вказуйте `locale`:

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
<Accordion header="Параметри translatable()">

| Параметр                                      | Що робить                                                            |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` або `'html'` | Редактор у Studio та інструкція для ШІ                               |
| `autoFill: false`                             | Заповнюється лише вручну, наприклад якщо slug різний для кожної мови |

</Accordion>
<Accordion header="Статус кожного перекладу">

Читайте з `withTranslationStatus: true`. Тоді `_translation` містить для кожного поля `source`, `manual`, `auto`, `pending`, `stale`, `failed` або `missing`.

</Accordion>
</AccordionGroup>

## Записи користувачів

Ваш сервер може записувати все. Браузер і застосунки React Native можуть лише читати таблиці з `publicRead`, доки ви не вкажете, у якому полі зберігається власник запису.

З правилом нижче користувач, який увійшов, додає, змінює й видаляє власні коментарі, і тільки їх:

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

Один раз передайте клієнту токен користувача під час запуску застосунку:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Потім пишіть з будь-якого компонента:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Які провайдери автентифікації підходять?">

Будь-який провайдер, що підписує JWT за допомогою `RS256`, `ES256` або `EdDSA` і публікує свої відкриті ключі: Better Auth з плагіном `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0 тощо. `issuer` і `audience` мають точно збігатися з токенами, а `sub` містить id користувача.

`jwt` приймає й масив, щоб перейти з одного провайдера на інший. Якщо провайдер недоступний, видані токени працюють до завершення терміну дії, але не довше 24 годин.

</Accordion>
<Accordion header="Помилки">

- `RECORD_NOT_FOUND`: запис належить іншому користувачу.
- `PERMISSION_DENIED`: поля немає в `writableFields`.
- `SERVER_ONLY`: таблиця не має правила `owner`, тож писати в неї може лише ваш сервер.

Публічне читання може фільтрувати й сортувати лише за публічними полями.

</Accordion>
<Accordion header="Перевірка коментарів перед публікацією">

Додайте поле `status`, не включайте його до `writableFields` і показуйте лише опубліковані коментарі:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Змінюйте статус у Studio або зі свого сервера.

</Accordion>
</AccordionGroup>

## Власний код на сервері

Щоб перевірити власну сесію, надіслати лист або застосувати правило модерації, запис має пройти через сервер.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) виконує ваші функції з будь-яким фреймворком. Напишіть функцію у файлі `.db.ts`:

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

Увімкніть його й запускайте застосунок через [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md#увімкнення-live-content), і в розробці, і в продакшені:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Потім викликайте функцію з будь-якого компонента за її `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> З `exposeFunctions` будь-який відвідувач може викликати будь-яку функцію з ваших файлів `.db`. Перевіряйте сесію в кожній.

<AccordionGroup>
<Accordion header="Як працюють файли .db">

- `key` може бути назвою таблиці або будь-якою іншою: `key: "blog"` дає `blog.addComment()`. Пишіть його звичайним рядком, бо він читається під час збірки.
- Використовуйте `query` замість `mutation` для функції, яка лише читає.
- Код цих файлів ніколи не потрапляє в браузер. Не імпортуйте їх: імпортуйте їхній `key` з `@intlayer/db`.
- На вашому сервері `comment.addComment()` працює без Intlayer Live. Передайте `request`, щоб перевірити сесію.
- Скрипт, який Node.js виконує без бандлера, запускайте через `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Обмеження">

- Функція виконується поза вашим фреймворком: `cookies()` і `revalidateTag()` з Next.js там не працюють. Натомість читайте `request`.
- Відповідь надсилається як JSON: `Date` приходить рядком.
- Якщо `liveContent.url` розташований на іншому origin, ніж сайт, браузер не надсилає cookies. Надсилайте токен через `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Використати власний сервер">

`createDBHandler()` приймає стандартний `Request` і повертає `Response`:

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

З React Query або SWR передавайте ці виклики як є та вказуйте локаль у ключі:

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

## Зв'язки

`id("author")` посилається на запис іншої таблиці. Дайте зв'язку назву в таблиці, щоб завантажувати його разом зі статтею:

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
<Accordion header="Коли видаляється запис, на який посилаються">

| `onDelete` у `id()`            | Що робить                                                   |
| ------------------------------ | ----------------------------------------------------------- |
| `'restrict'`, за замовчуванням | Видалення неможливе, доки на запис хтось посилається        |
| `'cascade'`                    | Записи, що на нього посилаються, теж видаляються            |
| `'unlink'`                     | Необов'язкове поле очищується, або id прибирається з масиву |

</Accordion>
<Accordion header="Кілька тегів у статті">

Використовуйте масив id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, потім `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Обмеження">

- До 5 зв'язків на запит, до 2 рівнів вкладеності.
- У `list` зв'язок на зразок `comments` можна лише порахувати: `comments: { count: true }`.
- У браузері підключена таблиця теж має бути доступною для читання.
- Фільтрувати за полями пов'язаної таблиці не можна. Спочатку прочитайте id, потім відфільтруйте з `in`.

</Accordion>
</AccordionGroup>

## Варіанти записів

Варіант замінює деякі поля запису, наприклад для A/B-тесту заголовка. Оголосіть його в таблиці через `variants: { names: ["short_title"] }`, потім:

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

Решта полів береться із запису. Щоб завершити тест, викличте `promoteVariant`, якщо хочете залишити варіант, або `deleteVariant`.

<Accordion header="Варіанти за об'єктом або за замовчуванням">

- `variant` приймає й об'єкт, `{ tenant: "school1" }`, якщо в таблиці вказано `variants: { objects: true }`.
- Для масиву `["black_friday", "short_title"]` повертається перший наявний варіант.
- `configureDB({ variant: { blogPost: "short_title" } })` діє на всі читання.

</Accordion>

## Зміна таблиці

Змініть схему й знову виконайте push. Нові таблиці, необов'язкові поля та поля з `default` застосовуються одразу. Прибрана зі схеми таблиця архівується, а не видаляється.

Якщо наявні записи більше не підходять, наприклад після перейменування, push попросить міграцію:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Кроки міграції">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` і `drop`. Для всього іншого пишіть `up: (record) => newRecord` замість `steps`.

</Accordion>

## Параметри

Параметри таблиці в `database.tables`:

| Параметр     | За замовчуванням | Що робить                                                                                                                                       |
| ------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none             | `['price']` або `{ fields: ['slug'], unique: true }`. Унікальний індекс за перекладним полем діє окремо для кожної локалі.                      |
| `autoFill`   | `false`          | Перекладає багатомовні поля після кожного запису. Приймає `{ locales, mode, overwriteManual }`, де `mode` дорівнює `'complete'` або `'review'`. |
| `publicRead` | `false`          | `true` дозволяє браузеру читати таблицю. `{ where, fields }` обмежує видимі записи й поля.                                                      |
| `owner`      | none             | Дозволяє кожному користувачу змінювати власні записи з браузера.                                                                                |
| `relations`  | none             | Іменовані зв'язки, які може завантажити `include`. Див. [Зв'язки](#зв'язки).                                                                    |
| `variants`   | `false`          | Дозволяє варіанти записів. Див. [Варіанти записів](#варіанти-записів).                                                                          |

<AccordionGroup>
<Accordion header="Підтримувані типи полів">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, вкладений `object`, `optional`, `nullable`, `default`, а також `id()` і `translatable()`.

- Назва таблиці починається з літери й містить до 64 літер, цифр або `_`.
- Назва поля не може починатися з `_` і містити `.` або `$`.
- `refine` і `transform` виконуються лише на вашому сервері, з `configureDB({ schemas })`.
- `.describe("…")` дає контекст ШІ, який перекладає поле.

</Accordion>
<Accordion header="Параметри configureDB()">

| Параметр                   | Що робить                                                                 |
| -------------------------- | ------------------------------------------------------------------------- |
| `auth`                     | Користувач, який увійшов, з `createEndUserAuth()`                         |
| `variant`                  | Варіант за замовчуванням для всіх читань                                  |
| `schemas`                  | Ваші схеми zod, щоб спершу локально перевіряти записи сервера             |
| `backendURL`               | URL бекенду, за замовчуванням `auth.backendURL`                           |
| `clientId`, `clientSecret` | Ключ доступу, за замовчуванням `auth.clientId` і `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Де зберігаються таблиці? Чи можна використати власну базу даних?">

Їх зберігає бекенд Intlayer, у хмарі Intlayer або на вашому сервері, якщо ви [розміщуєте Intlayer самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md). Підключення власної SQL-бази (PostgreSQL, MySQL, SQLite) заплановано.

</Question>
<Question title="Скільки коштує переклад?">

Auto Fill витрачає ШІ-кредити вашого тарифу. ШІ отримує лише поля, огорнуті в `translatable()`: slug, ціни й дати нічого не коштують. Щоб витрачати менше, обмежте цільові локалі через `autoFill: { locales }` або задайте `autoFill: false` для полів, які перекладаєте вручну. Self-hosted інсталяція використовує ваш власний ключ ШІ.

</Question>
<Question title="Скільки даних можна зберігати?">

Квота залежить від тарифу й спільна для всіх проєктів і середовищ організації: 50 МБ на безкоштовному тарифі, 500 МБ на Premium, 10 ГБ на Business і «Довічному», без обмежень у self-hosted інсталяції. Для орієнтиру: стаття на 10 КБ п'ятьма мовами займає близько 50 КБ, тож у 50 МБ вміщується близько 1000 статей.

</Question>
<Question title="Чи підтримуються оновлення в реальному часі, повнотекстовий пошук і агрегації?">

Ні. `contains` шукає підрядок без урахування регістру, а `{ count: true }` рахує записи зворотного зв'язку між таблицями.

</Question>
<Question title="Чи потрібен Intlayer Live, щоб користуватися базою даних?">

Ні. Він потрібен лише для виклику функцій із файлів `.db` у браузері. Ще він тримає публічні читання в пам'яті, доки їхня таблиця не зміниться.

</Question>

</FAQ>
