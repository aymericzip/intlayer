---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: AI가 번역하는 다국어 테이블"
description: "zod로 선언한 타입이 있는 테이블에 글, 상품, 댓글을 저장하세요. Auto Fill이 번역하고, 사용자는 브라우저나 React Native 앱에서 자신의 레코드를 작성할 수 있습니다."
keywords:
  - 데이터베이스
  - 다국어 데이터베이스
  - 번역 가능한 필드
  - Auto Fill
  - 사용자 소유 레코드
  - A/B 테스트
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
    changes: "초판"
author: aymericzip
---

# Intlayer Database

Intlayer Database는 글, 상품, 댓글처럼 매일 바뀌는 콘텐츠를 저장합니다. 한 언어로 레코드를 작성하면 [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/autoFill.md)이 다른 언어로 번역합니다.

테이블부터 댓글까지 전체 예제:

- [Next.js로 댓글이 있는 다국어 블로그 만들기](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/multilingual_blog_nextjs.md)

> `@intlayer/db`는 프리뷰 단계입니다. 10.0.0 canary로만 배포되며 API가 아직 바뀔 수 있습니다.

## 목차

<TOC />

## 사전과 테이블 중 무엇을 쓸까요?

버튼 문구는 컴포넌트 옆의 [사전](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)에 둡니다. 블로그 글은 테이블에 둡니다. 글에는 id가 있고, 필터링, 정렬, 일괄 편집을 할 수 있습니다.

## 시작하기

<Steps>
<Step number={1} title="패키지 설치">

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
<Step number={2} title="액세스 키 설정">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys)에서 액세스 키를 만들어 `.env`에 추가하세요:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

시크릿은 서버에만 남습니다. 브라우저는 공개 값인 `clientId`만 받습니다.

</Step>
<Step number={3} title="글 테이블 선언">

`schemas`는 글의 형태를 정의하고, `database.tables`는 글을 저장합니다:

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
<Step number={4} title="푸시하기">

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
<Step number={5} title="Studio에서 글 쓰기">

[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)의 **Database** 페이지를 열고 영어로 글을 추가하세요. 몇 초 뒤 다른 언어도 채워집니다.

<StudioView page="database" />

</Step>
<Step number={6} title="글 표시하기">

각 테이블은 `@intlayer/db`에서 export되며, 타입은 설정에서 가져옵니다:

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

## 읽기

쿼리를 바꿔 어떤 결과가 나오는지 확인해 보세요:

<DatabaseView view="query" />

레코드 하나를 읽으려면 `get`을 사용하세요. 레코드가 없으면 `null`을 반환합니다:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="필터와 페이지네이션">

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

연산자: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains`(대소문자 구분 없음), `has`(배열이 값을 포함), `and`, `or`.

모든 레코드에는 `_id`, `_createdAt`, `_updatedAt`이 있습니다.

</Accordion>
<Accordion header="타입과 URL에서 온 id">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## 쓰기

서버는 모든 테이블에 쓸 수 있습니다:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="여러 쓰기를 한 번에 실행하기">

`insertMany`는 한 테이블에 여러 레코드를 삽입합니다. `db.batch`는 어떤 테이블이든 최대 500개의 쓰기를 하나의 트랜잭션으로 실행합니다:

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
<Accordion header="다른 사람의 변경을 덮어쓰지 않기">

읽어 온 `_updatedAt`을 `expectedUpdatedAt`으로 전달하세요. 그 사이 레코드가 바뀌었다면 업데이트가 실패합니다.

</Accordion>
</AccordionGroup>

## 번역

필드를 `translatable()`로 감싸면 언어마다 값을 하나씩 저장합니다. slug나 가격 같은 다른 필드는 값이 하나뿐이며 AI로 전송되지 않습니다.

<DatabaseView view="languages" />

- `locale`과 함께 쓴 값이 원문입니다. 원문이 바뀌면 Auto Fill이 다시 번역합니다.
- 직접 쓴 번역은 유지되며, 원문이 바뀌면 `stale`로 표시됩니다.
- 번역이 없으면 `fallbackLocale`, 기본 언어, 원문 순서로 대체됩니다.

<AccordionGroup>
<Accordion header="모든 언어를 한 번에 읽거나 쓰기">

`locale`을 생략하세요:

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
<Accordion header="translatable() 옵션">

| 옵션                                           | 효과                                            |
| ---------------------------------------------- | ----------------------------------------------- |
| `format`: `'text'`, `'markdown'` 또는 `'html'` | Studio에서 쓰는 편집기와 AI에 전달하는 지시     |
| `autoFill: false`                              | 직접 입력만 가능하며, 언어마다 다른 slug에 사용 |

</Accordion>
<Accordion header="각 번역의 상태">

`withTranslationStatus: true`로 읽으면 `_translation`에 필드마다 `source`, `manual`, `auto`, `pending`, `stale`, `failed` 또는 `missing` 값이 들어 있습니다.

</Accordion>
</AccordionGroup>

## 사용자가 자신의 레코드를 쓰게 하기

서버는 무엇이든 쓸 수 있습니다. 브라우저와 React Native 앱은 레코드의 소유자를 담는 필드를 지정하기 전까지 `publicRead` 테이블을 읽을 수만 있습니다.

아래 규칙을 두면 로그인한 사용자는 자신의 댓글만 추가, 수정, 삭제할 수 있습니다:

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

앱이 시작될 때 사용자의 토큰을 클라이언트에 한 번 전달하세요:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

그런 다음 어느 컴포넌트에서든 쓸 수 있습니다:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="어떤 인증 제공자를 쓸 수 있나요?">

`RS256`, `ES256` 또는 `EdDSA`로 JWT에 서명하고 공개 키를 공개하는 제공자라면 모두 가능합니다. `jwt` 플러그인을 쓰는 Better Auth, Clerk, Firebase Auth, Supabase Auth, Auth0 등이 있습니다. `issuer`와 `audience`는 토큰과 정확히 일치해야 하며, `sub`는 사용자 id입니다.

`jwt`에는 배열도 전달할 수 있어 다른 제공자로 옮길 때 유용합니다. 제공자에 장애가 생겨도 발급된 토큰은 만료될 때까지, 최대 24시간 동안 동작합니다.

</Accordion>
<Accordion header="오류">

- `RECORD_NOT_FOUND`: 레코드가 다른 사용자의 것입니다.
- `PERMISSION_DENIED`: 필드가 `writableFields`에 없습니다.
- `SERVER_ONLY`: 테이블에 `owner` 규칙이 없어 서버만 쓸 수 있습니다.

공개 읽기는 공개 필드로만 필터링하고 정렬할 수 있습니다.

</Accordion>
<Accordion header="게시 전에 댓글 검토하기">

`status` 필드를 추가하고, `writableFields`에는 넣지 않은 채 게시된 댓글만 표시하세요:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

상태는 Studio나 서버에서 변경하세요.

</Accordion>
</AccordionGroup>

## 서버에서 내 코드 실행하기

자체 세션을 확인하거나, 이메일을 보내거나, 검수 규칙을 적용하려면 쓰기가 서버를 거쳐야 합니다.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md)는 어떤 프레임워크에서든 함수를 실행합니다. `.db.ts` 파일에 함수를 작성하세요:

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

기능을 켜고, 개발과 프로덕션 모두 [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/live-sync.md#live-content-활성화)로 앱을 시작하세요:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

그런 다음 어느 컴포넌트에서든 해당 `key`로 호출하세요:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> `exposeFunctions`를 켜면 모든 방문자가 `.db` 파일의 모든 함수를 호출할 수 있습니다. 각 함수에서 세션을 확인하세요.

<AccordionGroup>
<Accordion header=".db 파일의 동작 방식">

- `key`는 테이블 이름이거나 다른 임의의 이름입니다. `key: "blog"`로 쓰면 `blog.addComment()`이 됩니다. 빌드할 때 읽으므로 단순한 문자열로 작성하세요.
- 읽기만 하는 함수에는 `mutation` 대신 `query`를 사용하세요.
- 이 파일들의 코드는 브라우저에 전달되지 않습니다. 직접 import하지 말고 `@intlayer/db`에서 해당 `key`를 import하세요.
- 서버에서는 `comment.addComment()`가 Intlayer Live 없이도 동작합니다. 세션을 확인하려면 `request`를 전달하세요.
- 번들러 없이 Node.js로 실행하는 스크립트는 `node --import @intlayer/db/register`로 시작하세요.

</Accordion>
<Accordion header="제한 사항">

- 함수는 프레임워크 밖에서 실행되므로 Next.js의 `cookies()`나 `revalidateTag()`가 동작하지 않습니다. 대신 `request`를 읽으세요.
- 응답은 JSON으로 전송되므로 `Date`는 문자열로 도착합니다.
- `liveContent.url`이 사이트와 다른 origin에 있으면 브라우저가 쿠키를 보내지 않습니다. `configureDBFunctions({ headers })`로 토큰을 보내세요.

</Accordion>
<Accordion header="직접 운영하는 서버 사용하기">

`createDBHandler()`는 표준 `Request`를 받아 `Response`를 반환합니다:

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

React Query나 SWR에는 이 호출을 그대로 전달하고, 키에 언어를 넣으세요:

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

## 관계

`id("author")`는 다른 테이블의 레코드를 참조합니다. 글과 함께 불러오려면 테이블에서 관계에 이름을 붙이세요:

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
<Accordion header="참조된 레코드가 삭제될 때">

| `id()`의 `onDelete`  | 효과                                         |
| -------------------- | -------------------------------------------- |
| `'restrict'`, 기본값 | 참조하는 레코드가 있는 동안 삭제가 실패함    |
| `'cascade'`          | 참조하는 레코드도 함께 삭제됨                |
| `'unlink'`           | 선택 필드가 제거되거나, 배열에서 id가 제거됨 |

</Accordion>
<Accordion header="글 하나에 여러 태그 달기">

id 배열을 사용하세요. `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`를 쓰고, 이어서 `relations: { tags: { field: "tagIds" } }`를 지정합니다.

</Accordion>
<Accordion header="제한 사항">

- 요청당 관계는 5개, 깊이는 2단계까지입니다.
- `list`에서는 `comments` 같은 관계의 개수만 셀 수 있습니다: `comments: { count: true }`.
- 브라우저에서는 포함하는 테이블도 읽을 수 있어야 합니다.
- 관련 테이블의 필드로는 필터링할 수 없습니다. 먼저 id를 읽은 뒤 `in`으로 필터링하세요.

</Accordion>
</AccordionGroup>

## 레코드 변형

변형은 제목 A/B 테스트처럼 레코드의 일부 필드를 바꿉니다. 테이블에 `variants: { names: ["short_title"] }`로 선언한 다음 사용하세요:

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

나머지 필드는 레코드에서 가져옵니다. 테스트를 끝낼 때 변형을 유지하려면 `promoteVariant`를, 아니면 `deleteVariant`를 호출하세요.

<Accordion header="객체 변형과 기본 변형">

- 테이블에 `variants: { objects: true }`가 있으면 `variant`에 `{ tenant: "school1" }` 같은 객체도 전달할 수 있습니다.
- `["black_friday", "short_title"]` 같은 배열을 전달하면 존재하는 첫 번째 변형을 제공합니다.
- `configureDB({ variant: { blogPost: "short_title" } })`는 모든 읽기에 적용됩니다.

</Accordion>

## 테이블 변경하기

스키마를 수정하고 다시 푸시하세요. 새 테이블, 선택 필드, `default`가 있는 필드는 바로 적용됩니다. 제거한 테이블은 삭제되지 않고 보관됩니다.

이름 변경처럼 기존 레코드가 더 이상 맞지 않게 되면, 푸시할 때 마이그레이션을 요구합니다:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="마이그레이션 단계">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. 그 밖의 경우에는 `steps` 대신 `up: (record) => newRecord`를 작성하세요.

</Accordion>

## 옵션

`database.tables`에 쓰는 테이블 옵션:

| 옵션         | 기본값  | 효과                                                                                                                                      |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']` 또는 `{ fields: ['slug'], unique: true }`. 번역 가능한 필드의 고유 인덱스는 언어별로 적용됩니다.                              |
| `autoFill`   | `false` | 쓸 때마다 다국어 필드를 번역합니다. `{ locales, mode, overwriteManual }`도 지정할 수 있으며, `mode`는 `'complete'` 또는 `'review'`입니다. |
| `publicRead` | `false` | `true`로 두면 브라우저가 테이블을 읽을 수 있습니다. `{ where, fields }`로 보이는 레코드와 필드를 제한합니다.                              |
| `owner`      | none    | 각 사용자가 브라우저에서 자신의 레코드를 편집할 수 있게 합니다.                                                                           |
| `relations`  | none    | `include`로 불러올 수 있는 이름 있는 관계입니다. [관계](#관계)를 참고하세요.                                                              |
| `variants`   | `false` | 레코드 변형을 허용합니다. [레코드 변형](#레코드-변형)을 참고하세요.                                                                       |

<AccordionGroup>
<Accordion header="지원하는 필드 타입">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, 중첩된 `object`, `optional`, `nullable`, `default`, 그리고 `id()`와 `translatable()`.

- 테이블 이름은 영문자로 시작하며, 영문자, 숫자 또는 `_`로 64자까지 쓸 수 있습니다.
- 필드 이름은 `_`로 시작할 수 없고 `.`이나 `$`를 포함할 수 없습니다.
- `refine`과 `transform`은 `configureDB({ schemas })`를 설정한 서버에서만 실행됩니다.
- `.describe("…")`는 필드를 번역하는 AI에 맥락을 제공합니다.

</Accordion>
<Accordion header="configureDB() 옵션">

| 옵션                       | 효과                                                           |
| -------------------------- | -------------------------------------------------------------- |
| `auth`                     | `createEndUserAuth()`에서 가져온 로그인한 사용자               |
| `variant`                  | 모든 읽기의 기본 변형                                          |
| `schemas`                  | 서버 쓰기를 먼저 로컬에서 검증하기 위한 zod 스키마             |
| `backendURL`               | 백엔드 URL, 기본값은 `auth.backendURL`                         |
| `clientId`, `clientSecret` | 액세스 키, 기본값은 `auth.clientId`와 `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="테이블은 어디에 저장되나요? 내 데이터베이스를 쓸 수 있나요?">

Intlayer 백엔드가 저장합니다. 위치는 Intlayer 클라우드이거나, [Intlayer를 셀프 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)한다면 내 서버입니다. 자체 SQL 데이터베이스(PostgreSQL, MySQL, SQLite) 연결은 계획 중입니다.

</Question>
<Question title="번역 비용은 얼마인가요?">

Auto Fill은 요금제의 AI 크레딧을 사용합니다. `translatable()`로 감싼 필드만 AI로 전송되므로 slug, 가격, 날짜에는 비용이 들지 않습니다. 비용을 줄이려면 `autoFill: { locales }`로 대상 언어를 제한하거나, 직접 번역하는 필드에 `autoFill: false`를 설정하세요. 셀프 호스팅 인스턴스는 자체 AI 키를 사용합니다.

</Question>
<Question title="데이터를 얼마나 저장할 수 있나요?">

용량은 요금제에 따라 다르며 조직의 모든 프로젝트와 환경이 공유합니다. 무료 요금제는 50 MB, Premium은 500 MB, Business와 평생 요금제는 10 GB, 셀프 호스팅 인스턴스는 무제한입니다. 참고로 10 KB짜리 글을 5개 언어로 저장하면 약 50 KB이므로, 50 MB에는 약 1,000개의 글이 들어갑니다.

</Question>
<Question title="실시간 업데이트, 전문 검색, 집계를 지원하나요?">

아니요. `contains`는 대소문자를 구분하지 않고 부분 문자열을 찾으며, `{ count: true }`는 역방향 관계의 레코드 수를 셉니다.

</Question>
<Question title="데이터베이스를 쓰려면 Intlayer Live가 필요한가요?">

아니요. 브라우저에서 `.db` 파일의 함수를 호출할 때만 필요합니다. 또한 공개 읽기 결과를 해당 테이블이 바뀔 때까지 메모리에 보관합니다.

</Question>

</FAQ>
