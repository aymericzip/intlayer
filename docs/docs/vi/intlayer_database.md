---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: Bảng đa ngôn ngữ được dịch bằng AI"
description: "Lưu bài viết, sản phẩm và bình luận trong các bảng có kiểu dữ liệu khai báo bằng zod. Auto Fill dịch chúng, và người dùng có thể tự ghi bản ghi của mình từ trình duyệt hoặc ứng dụng React Native."
keywords:
  - Cơ sở dữ liệu
  - Cơ sở dữ liệu đa ngôn ngữ
  - Trường có thể dịch
  - Auto Fill
  - Bản ghi của người dùng
  - Thử nghiệm A/B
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
    changes: "Phiên bản đầu tiên"
author: aymericzip
---

# Intlayer Database

Intlayer Database lưu nội dung thay đổi hằng ngày: bài viết, sản phẩm, bình luận. Bạn viết một bản ghi bằng một ngôn ngữ, và [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md) dịch nó sang các ngôn ngữ khác.

Ví dụ đầy đủ, từ bảng đến bình luận:

- [Xây dựng blog đa ngôn ngữ có bình luận với Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/multilingual_blog_nextjs.md)

> `@intlayer/db` đang ở bản xem trước: gói chỉ được phát hành dưới dạng canary 10.0.0, và API vẫn có thể thay đổi.

## Mục lục

<TOC />

## Từ điển hay bảng?

Nhãn của một nút nằm trong [từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md), cạnh component của bạn. Một bài blog nằm trong bảng: nó có id, và bạn có thể lọc, sắp xếp và sửa hàng loạt.

## Bắt đầu

<Steps>
<Step number={1} title="Cài đặt gói">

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
<Step number={2} title="Thiết lập khóa truy cập">

Tạo khóa truy cập trong [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) và thêm vào `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Secret ở lại trên server. Trình duyệt chỉ nhận `clientId`, vốn là công khai.

</Step>
<Step number={3} title="Khai báo bảng bài viết">

`schemas` mô tả một bài viết, `database.tables` lưu nó:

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
<Step number={4} title="Push bảng">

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
<Step number={5} title="Viết một bài trong Studio">

Mở trang **Database** của [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) và thêm một bài viết bằng tiếng Anh. Các ngôn ngữ khác sẽ có sau vài giây.

<StudioView page="database" />

</Step>
<Step number={6} title="Hiển thị các bài viết">

Mỗi bảng là một export của `@intlayer/db`, có kiểu dữ liệu lấy từ cấu hình của bạn:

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

## Đọc

Đổi truy vấn để xem kết quả trả về:

<DatabaseView view="query" />

Để đọc một bản ghi, dùng `get`. Hàm trả về `null` khi bản ghi không tồn tại:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Bộ lọc và phân trang">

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

Toán tử: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (không phân biệt hoa thường), `has` (mảng chứa giá trị), `and`, `or`.

Mỗi bản ghi đều có `_id`, `_createdAt` và `_updatedAt`.

</Accordion>
<Accordion header="Kiểu dữ liệu và id lấy từ URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Ghi

Server của bạn có thể ghi vào mọi bảng:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Ghi nhiều thao tác cùng lúc">

`insertMany` chèn nhiều bản ghi vào một bảng. `db.batch` chạy tối đa 500 thao tác ghi trong một transaction, trên bất kỳ bảng nào:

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
<Accordion header="Tránh ghi đè thay đổi của người khác">

Truyền `_updatedAt` mà bạn đã đọc vào `expectedUpdatedAt`: việc cập nhật sẽ thất bại nếu bản ghi đã thay đổi từ lúc đó.

</Accordion>
</AccordionGroup>

## Bản dịch

Bọc một trường trong `translatable()` để lưu một giá trị cho mỗi ngôn ngữ. Các trường khác, như slug hay giá, chỉ có một giá trị và không bao giờ được gửi đến AI.

<DatabaseView view="languages" />

- Giá trị bạn ghi với `locale` là bản gốc. Khi nó thay đổi, Auto Fill sẽ dịch lại.
- Bản dịch viết tay được giữ nguyên, và được đánh dấu `stale` khi bản gốc thay đổi.
- Nếu thiếu bản dịch, hệ thống dùng `fallbackLocale`, rồi đến ngôn ngữ mặc định, rồi đến bản gốc.

<AccordionGroup>
<Accordion header="Đọc hoặc ghi tất cả ngôn ngữ cùng lúc">

Bỏ `locale`:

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
<Accordion header="Tùy chọn của translatable()">

| Tùy chọn                                       | Tác dụng                                                 |
| ---------------------------------------------- | -------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` hoặc `'html'` | Trình soạn thảo dùng trong Studio, và chỉ dẫn gửi cho AI |
| `autoFill: false`                              | Chỉ viết tay, dành cho slug khác nhau theo ngôn ngữ      |

</Accordion>
<Accordion header="Trạng thái của mỗi bản dịch">

Đọc với `withTranslationStatus: true`. Khi đó `_translation` cho biết `source`, `manual`, `auto`, `pending`, `stale`, `failed` hoặc `missing` với từng trường.

</Accordion>
</AccordionGroup>

## Cho người dùng ghi bản ghi của họ

Server của bạn có thể ghi mọi thứ. Trình duyệt và ứng dụng React Native chỉ đọc được các bảng `publicRead`, cho đến khi bạn chỉ định trường nào chứa chủ sở hữu của bản ghi.

Với quy tắc dưới đây, người dùng đã đăng nhập có thể thêm, sửa và xóa bình luận của họ, và chỉ của họ:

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

Đưa token của người dùng cho client một lần, khi ứng dụng khởi động:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Sau đó ghi từ bất kỳ component nào:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Dùng được những nhà cung cấp xác thực nào?">

Bất kỳ nhà cung cấp nào ký JWT bằng `RS256`, `ES256` hoặc `EdDSA` và công bố khóa công khai: Better Auth với plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0, v.v. `issuer` và `audience` phải khớp chính xác với token, và `sub` là id của người dùng.

`jwt` cũng nhận một mảng, để chuyển từ nhà cung cấp này sang nhà cung cấp khác. Nếu nhà cung cấp gặp sự cố, các token đã cấp vẫn dùng được cho đến khi hết hạn, tối đa 24 giờ.

</Accordion>
<Accordion header="Lỗi">

- `RECORD_NOT_FOUND`: bản ghi thuộc về người dùng khác.
- `PERMISSION_DENIED`: trường không nằm trong `writableFields`.
- `SERVER_ONLY`: bảng không có quy tắc `owner`, nên chỉ server của bạn mới ghi được.

Truy vấn đọc công khai chỉ lọc và sắp xếp được theo các trường công khai.

</Accordion>
<Accordion header="Duyệt bình luận trước khi đăng">

Thêm trường `status`, không đưa nó vào `writableFields`, và chỉ hiển thị những bình luận đã đăng:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Đổi trạng thái trong Studio, hoặc từ server của bạn.

</Accordion>
</AccordionGroup>

## Chạy code của bạn trên server

Để kiểm tra phiên đăng nhập của riêng bạn, gửi email hoặc áp dụng quy tắc kiểm duyệt, thao tác ghi phải đi qua một server.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md) chạy các hàm của bạn, bất kể framework nào. Viết một hàm trong file `.db.ts`:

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

Bật tính năng này, rồi khởi động ứng dụng bằng [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md#bat-live-content), cả khi phát triển lẫn trên production:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Sau đó gọi hàm từ bất kỳ component nào, theo `key` của nó:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Với `exposeFunctions`, mọi khách truy cập đều gọi được mọi hàm trong các file `.db` của bạn. Hãy kiểm tra phiên đăng nhập trong từng hàm.

<AccordionGroup>
<Accordion header="Cách các file .db hoạt động">

- `key` là một bảng, hoặc bất kỳ tên nào khác: `key: "blog"` cho ra `blog.addComment()`. Hãy viết nó dưới dạng string thuần, vì nó được đọc lúc build.
- Dùng `query` thay cho `mutation` với hàm chỉ đọc.
- Code của các file này không bao giờ đến trình duyệt. Đừng import chúng: hãy import `key` của chúng từ `@intlayer/db`.
- Trên server của bạn, `comment.addComment()` hoạt động mà không cần Intlayer Live. Truyền cho nó `request` để kiểm tra phiên đăng nhập.
- Với script chạy bằng Node.js không qua bundler, hãy khởi động bằng `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Giới hạn">

- Hàm chạy bên ngoài framework của bạn: `cookies()` hay `revalidateTag()` của Next.js không hoạt động ở đó. Hãy đọc `request` thay thế.
- Kết quả được gửi dưới dạng JSON: một `Date` sẽ đến dưới dạng string.
- Nếu `liveContent.url` khác origin với trang web của bạn, trình duyệt sẽ không gửi cookie. Hãy gửi token bằng `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Dùng server của riêng bạn">

`createDBHandler()` nhận một `Request` chuẩn và trả về một `Response`:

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

Với React Query hoặc SWR, truyền nguyên các lời gọi này và giữ ngôn ngữ trong key:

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

## Quan hệ

`id("author")` tham chiếu đến bản ghi của một bảng khác. Đặt tên cho quan hệ trong bảng để tải nó cùng bài viết:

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
<Accordion header="Khi bản ghi được tham chiếu bị xóa">

| `onDelete` của `id()`  | Tác dụng                                             |
| ---------------------- | ---------------------------------------------------- |
| `'restrict'`, mặc định | Không xóa được khi vẫn còn bản ghi tham chiếu đến nó |
| `'cascade'`            | Các bản ghi tham chiếu đến nó cũng bị xóa            |
| `'unlink'`             | Trường tùy chọn bị gỡ bỏ, hoặc id bị gỡ khỏi mảng    |

</Accordion>
<Accordion header="Nhiều thẻ cho mỗi bài viết">

Dùng một mảng id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, rồi `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Giới hạn">

- 5 quan hệ mỗi yêu cầu, sâu 2 cấp.
- Với `list`, quan hệ như `comments` chỉ có thể đếm: `comments: { count: true }`.
- Trên trình duyệt, bảng được tải kèm cũng phải đọc được.
- Bạn không thể lọc theo trường của bảng liên quan. Hãy đọc id trước, rồi lọc bằng `in`.

</Accordion>
</AccordionGroup>

## Biến thể bản ghi

Một biến thể thay thế vài trường của bản ghi, ví dụ để thử nghiệm A/B một tiêu đề. Khai báo nó bằng `variants: { names: ["short_title"] }` trong bảng, rồi:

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

Các trường còn lại lấy từ bản ghi. Để kết thúc thử nghiệm, gọi `promoteVariant` để giữ biến thể, hoặc `deleteVariant`.

<Accordion header="Biến thể theo đối tượng, hoặc mặc định">

- `variant` cũng nhận một đối tượng, `{ tenant: "school1" }`, với `variants: { objects: true }` trong bảng.
- Một mảng, `["black_friday", "short_title"]`, trả về biến thể đầu tiên tồn tại.
- `configureDB({ variant: { blogPost: "short_title" } })` áp dụng cho mọi lần đọc.

</Accordion>

## Thay đổi bảng

Sửa schema rồi push lại. Bảng mới, trường tùy chọn và trường có `default` được áp dụng ngay. Bảng bị gỡ khỏi schema sẽ được lưu trữ, không bị xóa.

Khi các bản ghi hiện có không còn phù hợp, ví dụ sau khi đổi tên, lệnh push sẽ yêu cầu migration:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Các bước của một migration">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` và `drop`. Với các trường hợp khác, viết `up: (record) => newRecord` thay cho `steps`.

</Accordion>

## Tùy chọn

Tùy chọn của bảng, trong `database.tables`:

| Tùy chọn     | Mặc định | Tác dụng                                                                                                                                 |
| ------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none     | `['price']`, hoặc `{ fields: ['slug'], unique: true }`. Chỉ mục duy nhất trên trường có thể dịch áp dụng cho từng ngôn ngữ.              |
| `autoFill`   | `false`  | Dịch các trường đa ngôn ngữ sau mỗi lần ghi. Nhận `{ locales, mode, overwriteManual }`, trong đó `mode` là `'complete'` hoặc `'review'`. |
| `publicRead` | `false`  | `true` cho phép trình duyệt đọc bảng. `{ where, fields }` giới hạn các bản ghi và trường hiển thị.                                       |
| `owner`      | none     | Cho phép mỗi người dùng sửa bản ghi của họ từ trình duyệt.                                                                               |
| `relations`  | none     | Các quan hệ có tên mà `include` tải được. Xem [Quan hệ](#quan-he).                                                                       |
| `variants`   | `false`  | Cho phép biến thể bản ghi. Xem [Biến thể bản ghi](#bien-the-ban-ghi).                                                                    |

<AccordionGroup>
<Accordion header="Các kiểu trường được hỗ trợ">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` lồng nhau, `optional`, `nullable`, `default`, cùng với `id()` và `translatable()`.

- Tên bảng bắt đầu bằng chữ cái, có tối đa 64 chữ cái, chữ số hoặc `_`.
- Tên trường không được bắt đầu bằng `_` hay chứa `.` hoặc `$`.
- `refine` và `transform` chỉ chạy trên server của bạn, với `configureDB({ schemas })`.
- `.describe("…")` cung cấp ngữ cảnh cho AI dịch trường đó.

</Accordion>
<Accordion header="Tùy chọn của configureDB()">

| Tùy chọn                   | Tác dụng                                                                  |
| -------------------------- | ------------------------------------------------------------------------- |
| `auth`                     | Người dùng đã đăng nhập, từ `createEndUserAuth()`                         |
| `variant`                  | Biến thể mặc định của mọi lần đọc                                         |
| `schemas`                  | Các schema zod của bạn, để kiểm tra thao tác ghi của server ở local trước |
| `backendURL`               | URL của backend, mặc định là `auth.backendURL`                            |
| `clientId`, `clientSecret` | Khóa truy cập, mặc định là `auth.clientId` và `INTLAYER_CLIENT_SECRET`    |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Các bảng được lưu ở đâu? Tôi có thể dùng cơ sở dữ liệu của mình không?">

Backend của Intlayer lưu chúng, trên cloud của Intlayer hoặc trên server của bạn nếu bạn [tự host Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md). Việc kết nối cơ sở dữ liệu SQL của riêng bạn (PostgreSQL, MySQL, SQLite) đang được lên kế hoạch.

</Question>
<Question title="Chi phí dịch là bao nhiêu?">

Auto Fill dùng credit AI trong gói của bạn. Chỉ những trường bọc trong `translatable()` mới được gửi đến AI: slug, giá và ngày tháng không tốn gì. Để tiết kiệm, hãy giới hạn ngôn ngữ đích bằng `autoFill: { locales }`, hoặc đặt `autoFill: false` cho các trường bạn tự dịch. Bản tự host dùng khóa AI của riêng bạn.

</Question>
<Question title="Tôi có thể lưu bao nhiêu dữ liệu?">

Hạn mức phụ thuộc vào gói của bạn và dùng chung cho mọi dự án và môi trường trong tổ chức: 50 MB với gói miễn phí, 500 MB với Premium, 10 GB với Business và Trọn đời, không giới hạn với bản tự host. Để dễ hình dung, một bài viết 10 KB bằng 5 ngôn ngữ chiếm khoảng 50 KB, nên 50 MB chứa được khoảng 1.000 bài viết.

</Question>
<Question title="Có hỗ trợ cập nhật thời gian thực, tìm kiếm toàn văn và tổng hợp dữ liệu không?">

Không. `contains` tìm một chuỗi con, không phân biệt hoa thường, và `{ count: true }` đếm các bản ghi của quan hệ ngược.

</Question>
<Question title="Tôi có cần Intlayer Live để dùng cơ sở dữ liệu không?">

Không. Bạn chỉ cần nó để gọi các hàm trong file `.db` từ trình duyệt. Nó cũng giữ kết quả đọc công khai trong bộ nhớ cho đến khi bảng tương ứng thay đổi.

</Question>

</FAQ>
