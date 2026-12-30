---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database：用 AI 翻译的多语言数据表"
description: "用 zod 声明带类型的数据表，存储文章、商品和评论。Auto Fill 自动翻译，用户还可以在浏览器或 React Native 应用中写入自己的记录。"
keywords:
  - 数据库
  - 多语言数据库
  - 可翻译字段
  - Auto Fill
  - 用户自己的记录
  - A/B 测试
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
    changes: "初始版本"
author: aymericzip
---

# Intlayer Database

Intlayer Database 存储每天都在变化的内容：文章、商品、评论。你用一种语言写一条记录，[Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md) 会把它翻译成其他语言。

一个完整的示例，从数据表到评论：

- [用 Next.js 搭建带评论的多语言博客](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/multilingual_blog_nextjs.md)

> `@intlayer/db` 目前是预览版：只以 10.0.0 canary 发布，API 仍可能变化。

## 目录

<TOC />

## 字典还是数据表？

按钮文案放在组件旁边的[字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)里。博客文章放在数据表里：它有 id，可以筛选、排序和批量编辑。

## 快速开始

<Steps>
<Step number={1} title="安装包">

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
<Step number={2} title="设置访问密钥">

在 [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) 中创建访问密钥，并添加到 `.env`：

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

密钥只保留在服务器上。浏览器只会收到公开的 `clientId`。

</Step>
<Step number={3} title="声明文章表">

`schemas` 描述一篇文章，`database.tables` 负责存储：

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
<Step number={4} title="推送数据表">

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
<Step number={5} title="在 Studio 中写一篇文章">

打开 [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 的 **Database** 页面，添加一篇英文文章。几秒后其他语言就会生成。

<StudioView page="database" />

</Step>
<Step number={6} title="显示文章">

每张表都从 `@intlayer/db` 导出，类型来自你的配置：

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

## 读取

修改查询，看看它返回什么：

<DatabaseView view="query" />

读取单条记录时使用 `get`。记录不存在时返回 `null`：

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="筛选与分页">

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

运算符：`eq`、`ne`、`in`、`nin`、`gt`、`gte`、`lt`、`lte`、`exists`、`contains`（不区分大小写）、`has`（数组包含该值）、`and`、`or`。

每条记录都带有 `_id`、`_createdAt` 和 `_updatedAt`。

</Accordion>
<Accordion header="类型，以及来自 URL 的 id">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## 写入

你的服务器可以写入所有表：

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="一次执行多个写入">

`insertMany` 向一张表插入多条记录。`db.batch` 在一个事务中执行最多 500 个写入，可以涉及任意表：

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
<Accordion header="避免覆盖他人的修改">

把读取到的 `_updatedAt` 作为 `expectedUpdatedAt` 传入：如果记录在此期间发生了变化，更新会失败。

</Accordion>
</AccordionGroup>

## 翻译

用 `translatable()` 包裹字段，即可为每种语言存储一个值。其他字段（如 slug 或价格）只有一个值，且永远不会发送给 AI。

<DatabaseView view="languages" />

- 用 `locale` 写入的值是原文。原文变化时，Auto Fill 会重新翻译。
- 手写的翻译会保留，原文变化时会标记为 `stale`。
- 缺少翻译时，依次回退到 `fallbackLocale`、默认语言和原文。

<AccordionGroup>
<Accordion header="一次读取或写入所有语言">

不要传 `locale`：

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
<Accordion header="translatable() 的选项">

| 选项                                         | 作用                                    |
| -------------------------------------------- | --------------------------------------- |
| `format`：`'text'`、`'markdown'` 或 `'html'` | Studio 中使用的编辑器，以及给 AI 的指令 |
| `autoFill: false`                            | 只能手写，适合每种语言不同的 slug       |

</Accordion>
<Accordion header="每条翻译的状态">

读取时传入 `withTranslationStatus: true`。`_translation` 会给出每个字段的状态：`source`、`manual`、`auto`、`pending`、`stale`、`failed` 或 `missing`。

</Accordion>
</AccordionGroup>

## 让用户写入自己的记录

你的服务器可以写入任何内容。浏览器和 React Native 应用只能读取 `publicRead` 表，除非你指明哪个字段保存记录的所有者。

有了下面的规则，已登录用户可以添加、编辑和删除自己的评论，而且只能操作自己的：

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

应用启动时，把用户的 token 交给客户端一次即可：

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

然后在任意组件中写入：

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="支持哪些认证服务？">

任何使用 `RS256`、`ES256` 或 `EdDSA` 签发 JWT 并公开其公钥的服务：带 `jwt` 插件的 Better Auth、Clerk、Firebase Auth、Supabase Auth、Auth0 等。`issuer` 和 `audience` 必须与 token 完全一致，`sub` 是用户 id。

`jwt` 也接受数组，方便从一个服务迁移到另一个。如果认证服务宕机，已签发的 token 在过期前仍然有效，最长 24 小时。

</Accordion>
<Accordion header="错误">

- `RECORD_NOT_FOUND`：记录属于其他用户。
- `PERMISSION_DENIED`：字段不在 `writableFields` 中。
- `SERVER_ONLY`：该表没有 `owner` 规则，因此只有你的服务器可以写入。

公开读取只能按公开字段筛选和排序。

</Accordion>
<Accordion header="发布前审核评论">

添加 `status` 字段，不要放进 `writableFields`，并且只显示已发布的评论：

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

在 Studio 中或从你的服务器修改状态。

</Accordion>
</AccordionGroup>

## 在服务器上运行自己的代码

要检查自己的会话、发送邮件或应用审核规则，写入必须经过服务器。

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

无论你使用什么框架，[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 都能运行你的函数。在 `.db.ts` 文件中写一个：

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

启用它，并在开发和生产环境中都用 [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md#启用-live-content) 启动应用：

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

然后在任意组件中，通过它的 `key` 调用：

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> 启用 `exposeFunctions` 后，任何访客都可以调用 `.db` 文件中的所有函数。请在每个函数里检查会话。

<AccordionGroup>
<Accordion header=".db 文件的工作方式">

- `key` 是表名，也可以是任意其他名称：`key: "blog"` 会得到 `blog.addComment()`。请写成普通字符串，因为它在构建时读取。
- 只读函数请使用 `query`，而不是 `mutation`。
- 这些文件的代码不会进入浏览器。不要直接导入它们，而是从 `@intlayer/db` 导入对应的 `key`。
- 在你的服务器上，`comment.addComment()` 不需要 Intlayer Live 也能运行。传入 `request` 即可检查会话。
- 对于由 Node.js 直接运行、没有打包工具的脚本，请用 `node --import @intlayer/db/register` 启动。

</Accordion>
<Accordion header="限制">

- 函数在你的框架之外运行：Next.js 的 `cookies()` 或 `revalidateTag()` 在这里不起作用。请改为读取 `request`。
- 响应以 JSON 发送：`Date` 会以字符串形式到达。
- 如果 `liveContent.url` 与你的网站不同源，浏览器不会发送 cookie。请用 `configureDBFunctions({ headers })` 发送 token。

</Accordion>
<Accordion header="改用自己的服务器">

`createDBHandler()` 接收标准的 `Request`，返回 `Response`：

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

使用 React Query 或 SWR 时，直接传入这些调用，并把语言放进 key：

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

## 关联

`id("author")` 引用另一张表的记录。在表中为关联命名，即可随文章一起加载：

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
<Accordion header="被引用的记录删除时">

| `id()` 的 `onDelete` | 作用                              |
| -------------------- | --------------------------------- |
| `'restrict'`，默认   | 只要还有记录引用它，删除就会失败  |
| `'cascade'`          | 引用它的记录也会被删除            |
| `'unlink'`           | 移除可选字段，或从数组中移除该 id |

</Accordion>
<Accordion header="每篇文章多个标签">

使用 id 数组：先写 `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`，再写 `relations: { tags: { field: "tagIds" } }`。

</Accordion>
<Accordion header="限制">

- 每个请求最多 5 个关联，最多 2 层。
- 使用 `list` 时，`comments` 这样的关联只能计数：`comments: { count: true }`。
- 在浏览器中，被包含的表也必须可读。
- 不能按关联表的字段筛选。请先读取 id，再用 `in` 筛选。

</Accordion>
</AccordionGroup>

## 记录变体

变体会替换记录的部分字段，例如对标题做 A/B 测试。在表中用 `variants: { names: ["short_title"] }` 声明，然后：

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

其他字段来自原记录。结束测试时，调用 `promoteVariant` 保留变体，或调用 `deleteVariant`。

<Accordion header="按对象或默认使用变体">

- `variant` 也接受对象 `{ tenant: "school1" }`，前提是表中设置了 `variants: { objects: true }`。
- 传入数组 `["black_friday", "short_title"]` 时，返回第一个存在的变体。
- `configureDB({ variant: { blogPost: "short_title" } })` 对所有读取生效。

</Accordion>

## 修改数据表

编辑 schema 并再次推送。新表、可选字段和带 `default` 的字段会直接生效。移除的表会被归档，不会被删除。

当现有记录不再匹配时（例如重命名之后），推送会要求提供迁移：

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="迁移步骤">

`rename`、`wrap`、`unwrap`、`toArray`、`cast`、`toTranslatable`、`fromTranslatable`、`setDefault`、`mapEnum` 和 `drop`。其他情况请写 `up: (record) => newRecord`，代替 `steps`。

</Accordion>

## 选项

`database.tables` 中数据表的选项：

| 选项         | 默认值  | 作用                                                                                                             |
| ------------ | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']` 或 `{ fields: ['slug'], unique: true }`。可翻译字段上的唯一索引按语言分别生效。                      |
| `autoFill`   | `false` | 每次写入后翻译多语言字段。接受 `{ locales, mode, overwriteManual }`，其中 `mode` 为 `'complete'` 或 `'review'`。 |
| `publicRead` | `false` | `true` 允许浏览器读取该表。`{ where, fields }` 限制可见的记录和字段。                                            |
| `owner`      | none    | 允许每个用户在浏览器中编辑自己的记录。                                                                           |
| `relations`  | none    | `include` 可以加载的命名关联。参见[关联](#关联)。                                                                |
| `variants`   | `false` | 允许记录变体。参见[记录变体](#记录变体)。                                                                        |

<AccordionGroup>
<Accordion header="支持的字段类型">

`string`、`number`、`boolean`、`date`、`enum`、`literal`、`array`、嵌套的 `object`、`optional`、`nullable`、`default`，以及 `id()` 和 `translatable()`。

- 表名以字母开头，最多 64 个字母、数字或 `_`。
- 字段名不能以 `_` 开头，也不能包含 `.` 或 `$`。
- `refine` 和 `transform` 只在你的服务器上运行，需配合 `configureDB({ schemas })`。
- `.describe("…")` 为翻译该字段的 AI 提供上下文。

</Accordion>
<Accordion header="configureDB() 的选项">

| 选项                       | 作用                                                         |
| -------------------------- | ------------------------------------------------------------ |
| `auth`                     | 已登录用户，来自 `createEndUserAuth()`                       |
| `variant`                  | 所有读取的默认变体                                           |
| `schemas`                  | 你的 zod schema，用于先在本地校验服务器写入                  |
| `backendURL`               | 后端 URL，默认为 `auth.backendURL`                           |
| `clientId`, `clientSecret` | 访问密钥，默认为 `auth.clientId` 和 `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="数据表存储在哪里？可以用自己的数据库吗？">

由 Intlayer 后端存储，位于 Intlayer 云端，或者在你[自托管 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md) 时位于你自己的服务器。连接自有 SQL 数据库（PostgreSQL、MySQL、SQLite）已在计划中。

</Question>
<Question title="翻译要花多少钱？">

Auto Fill 使用你套餐中的 AI 额度。只有用 `translatable()` 包裹的字段会发送给 AI：slug、价格和日期不产生费用。想少花一些，可以用 `autoFill: { locales }` 限制目标语言，或在手动翻译的字段上设置 `autoFill: false`。自托管实例使用你自己的 AI 密钥。

</Question>
<Question title="可以存储多少数据？">

配额取决于你的套餐，由组织内所有项目和环境共享：免费版 50 MB，Premium 500 MB，Business 和终身套餐 10 GB，自托管实例不限。作为参考，一篇 10 KB 的文章翻译成 5 种语言约占 50 KB，因此 50 MB 大约能存 1000 篇文章。

</Question>
<Question title="支持实时更新、全文搜索和聚合吗？">

不支持。`contains` 可以查找子字符串（不区分大小写），`{ count: true }` 可以统计反向关联的记录数。

</Question>
<Question title="使用数据库需要 Intlayer Live 吗？">

不需要。只有从浏览器调用 `.db` 文件中的函数时才需要它。它还会把公开读取保存在内存中，直到对应的表发生变化。

</Question>

</FAQ>
