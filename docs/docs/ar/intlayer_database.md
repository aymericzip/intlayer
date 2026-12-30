---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: جداول متعددة اللغات يترجمها الذكاء الاصطناعي"
description: "خزّن المقالات والمنتجات والتعليقات في جداول ذات أنواع محددة تعرّفها باستخدام zod. يترجمها Auto Fill، ويستطيع المستخدمون كتابة سجلاتهم من المتصفح أو من تطبيق React Native."
keywords:
  - قاعدة بيانات
  - قاعدة بيانات متعددة اللغات
  - حقول قابلة للترجمة
  - Auto Fill
  - سجلات يملكها المستخدمون
  - اختبارات A/B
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
    changes: "الإصدار الأول"
author: aymericzip
---

# Intlayer Database

يخزّن Intlayer Database المحتوى الذي يتغير كل يوم: المقالات والمنتجات والتعليقات. تكتب السجل بلغة واحدة، ويترجمه [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md) إلى باقي اللغات.

مثال كامل، من الجدول إلى التعليقات:

- [إنشاء مدونة متعددة اللغات مع تعليقات في Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/multilingual_blog_nextjs.md)

> حزمة `@intlayer/db` في مرحلة المعاينة: تُنشر فقط كإصدار canary 10.0.0، وقد تتغير واجهتها البرمجية.

## جدول المحتويات

<TOC />

## قاموس أم جدول؟

يوضع نص الزر في [قاموس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md) بجانب المكوّن. أما مقال المدونة فيوضع في جدول: له معرّف id، ويمكنك تصفيته وترتيبه وتعديله مع غيره دفعة واحدة.

## البدء

<Steps>
<Step number={1} title="ثبّت الحزمة">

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
<Step number={2} title="اضبط مفتاح الوصول">

أنشئ مفتاح وصول في [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) وأضفه إلى ملف `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

يبقى السر على الخادم. لا يتلقى المتصفح سوى `clientId`، وهو قيمة عامة.

</Step>
<Step number={3} title="عرّف جدول المقالات">

يصف `schemas` المقال، ويخزّنه `database.tables`:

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
<Step number={4} title="أرسل الجدول">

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
<Step number={5} title="اكتب مقالًا في Studio">

افتح صفحة **Database** في [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) وأضف مقالًا بالإنجليزية. تصل باقي اللغات بعد ثوانٍ.

<StudioView page="database" />

</Step>
<Step number={6} title="اعرض المقالات">

كل جدول هو export من `@intlayer/db`، وتأتي أنواعه من إعداداتك:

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

## القراءة

غيّر الاستعلام لترى ما يعيده:

<DatabaseView view="query" />

لقراءة سجل واحد، استخدم `get`. يعيد `null` إذا لم يكن السجل موجودًا:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="التصفية وتقسيم الصفحات">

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

المعاملات: `eq`، `ne`، `in`، `nin`، `gt`، `gte`، `lt`، `lte`، `exists`، `contains` (دون تمييز حالة الأحرف)، `has` (المصفوفة تحتوي على القيمة)، `and`، `or`.

يحمل كل سجل `_id` و`_createdAt` و`_updatedAt`.

</Accordion>
<Accordion header="الأنواع والمعرّفات القادمة من عنوان URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## الكتابة

يستطيع خادمك الكتابة في كل الجداول:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="عدة عمليات كتابة معًا">

يُدرج `insertMany` عدة سجلات في جدول واحد. وينفّذ `db.batch` حتى 500 عملية كتابة في معاملة واحدة، على أي جدول:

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
<Accordion header="تجنّب الكتابة فوق تعديل شخص آخر">

مرّر قيمة `_updatedAt` التي قرأتها في `expectedUpdatedAt`: يفشل التحديث إذا تغيّر السجل منذ ذلك الحين.

</Accordion>
</AccordionGroup>

## الترجمات

غلّف الحقل بـ `translatable()` لتخزين قيمة لكل لغة. الحقول الأخرى، مثل slug أو السعر، لها قيمة واحدة ولا تُرسل أبدًا إلى الذكاء الاصطناعي.

<DatabaseView view="languages" />

- القيمة التي تكتبها مع `locale` هي المصدر. عندما تتغير، يعيد Auto Fill ترجمتها.
- تبقى الترجمة المكتوبة يدويًا كما هي، وتُعلَّم بـ `stale` عندما يتغير المصدر.
- عند غياب الترجمة يُستخدم `fallbackLocale`، ثم اللغة الافتراضية، ثم المصدر.

<AccordionGroup>
<Accordion header="قراءة كل اللغات أو كتابتها دفعة واحدة">

لا تمرّر `locale`:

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
<Accordion header="خيارات translatable()">

| الخيار                                         | الأثر                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `format`: `'text'` أو `'markdown'` أو `'html'` | المحرر المستخدم في Studio، والتعليمات المرسلة إلى الذكاء الاصطناعي |
| `autoFill: false`                              | يُكتب يدويًا فقط، لـ slug يختلف حسب اللغة                           |

</Accordion>
<Accordion header="حالة كل ترجمة">

اقرأ مع `withTranslationStatus: true`. عندها يعطي `_translation` لكل حقل `source`، `manual`، `auto`، `pending`، `stale`، `failed` أو `missing`.

</Accordion>
</AccordionGroup>

## السماح للمستخدمين بكتابة سجلاتهم

يستطيع خادمك كتابة كل شيء. أما المتصفح وتطبيقات React Native فتقرأ جداول `publicRead` فقط، إلى أن تحدد الحقل الذي يحمل مالك السجل.

بالقاعدة التالية، يضيف المستخدم المسجّل دخوله تعليقاته ويعدّلها ويحذفها، وتعليقاته هو فقط:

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

أعطِ العميل token المستخدم مرة واحدة عند بدء التطبيق:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

ثم اكتب من أي مكوّن:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="ما مزوّدو المصادقة المدعومون؟">

أي مزوّد يوقّع رموز JWT باستخدام `RS256` أو `ES256` أو `EdDSA` وينشر مفاتيحه العامة: Better Auth مع إضافة `jwt`، وClerk، وFirebase Auth، وSupabase Auth، وAuth0 وغيرها. يجب أن يطابق `issuer` و`audience` الرموز تمامًا، و`sub` هو معرّف المستخدم.

يقبل `jwt` مصفوفة أيضًا، للانتقال من مزوّد إلى آخر. وإذا تعطل المزوّد، تبقى الرموز الصادرة صالحة حتى انتهاء مدتها، ولمدة 24 ساعة على الأكثر.

</Accordion>
<Accordion header="الأخطاء">

- `RECORD_NOT_FOUND`: السجل يخص مستخدمًا آخر.
- `PERMISSION_DENIED`: الحقل غير موجود في `writableFields`.
- `SERVER_ONLY`: لا يحتوي الجدول على قاعدة `owner`، لذا لا يستطيع الكتابة فيه سوى خادمك.

لا يمكن للقراءة العامة التصفية والترتيب إلا حسب الحقول العامة.

</Accordion>
<Accordion header="مراجعة التعليقات قبل نشرها">

أضف حقل `status`، ولا تضعه في `writableFields`، واعرض التعليقات المنشورة فقط:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

غيّر الحالة في Studio أو من خادمك.

</Accordion>
</AccordionGroup>

## تشغيل كودك على الخادم

للتحقق من جلستك الخاصة أو إرسال بريد أو تطبيق قاعدة إشراف، يجب أن تمر الكتابة عبر خادم.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

يشغّل [Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md) دوالك مهما كان إطار العمل. اكتب دالة في ملف `.db.ts`:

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

فعّله، وشغّل تطبيقك بواسطة [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md#تفعيل-live-content) في التطوير وفي الإنتاج:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

ثم استدعِ الدالة من أي مكوّن عبر `key` الخاص بها:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> مع `exposeFunctions`، يستطيع أي زائر استدعاء كل دوال ملفات `.db` لديك. تحقق من الجلسة في كل دالة.

<AccordionGroup>
<Accordion header="كيف تعمل ملفات .db">

- `key` هو اسم جدول أو أي اسم آخر: `key: "blog"` يعطي `blog.addComment()`. اكتبه كـ string بسيط، لأنه يُقرأ أثناء الـ build.
- استخدم `query` بدلًا من `mutation` للدالة التي تقرأ فقط.
- لا يصل كود هذه الملفات إلى المتصفح أبدًا. لا تستوردها، بل استورد `key` الخاص بها من `@intlayer/db`.
- على خادمك، يعمل `comment.addComment()` دون Intlayer Live. مرّر له `request` للتحقق من الجلسة.
- السكربت الذي يشغّله Node.js دون bundler يبدأ بـ `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="الحدود">

- تعمل الدالة خارج إطار العمل: لا يعمل `cookies()` أو `revalidateTag()` من Next.js هناك. اقرأ `request` بدلًا منهما.
- تُرسل الاستجابة بصيغة JSON: يصل `Date` كـ string.
- إذا كان `liveContent.url` على origin مختلف عن موقعك، فلا يرسل المتصفح ملفات تعريف الارتباط. أرسل token باستخدام `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="استخدام خادمك الخاص بدلًا من ذلك">

يأخذ `createDBHandler()` كائن `Request` القياسي ويعيد `Response`:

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

مع React Query أو SWR، مرّر هذه الاستدعاءات كما هي، وأبقِ اللغة في المفتاح:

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

## العلاقات

يشير `id("author")` إلى سجل في جدول آخر. سمِّ العلاقة في الجدول لتحميلها مع المقال:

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
<Accordion header="عند حذف السجل المشار إليه">

| `onDelete` في `id()`   | الأثر                                            |
| ---------------------- | ----------------------------------------------- |
| `'restrict'`، الافتراضي | يفشل الحذف ما دام هناك سجل يشير إليه            |
| `'cascade'`            | تُحذف أيضًا السجلات التي تشير إليه                 |
| `'unlink'`             | يُزال الحقل الاختياري، أو يُزال المعرّف من المصفوفة |

</Accordion>
<Accordion header="عدة وسوم لكل مقال">

استخدم مصفوفة من المعرّفات: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`، ثم `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="الحدود">

- 5 علاقات لكل طلب، بعمق مستويين.
- مع `list`، لا يمكن سوى عدّ علاقة مثل `comments`: `comments: { count: true }`.
- في المتصفح، يجب أن يكون الجدول المضمَّن قابلًا للقراءة أيضًا.
- لا يمكنك التصفية حسب حقول جدول مرتبط. اقرأ المعرّفات أولًا، ثم صفِّ باستخدام `in`.

</Accordion>
</AccordionGroup>

## متغيرات السجل

يستبدل المتغير بعض حقول السجل، لاختبار A/B لعنوان مثلًا. عرّفه في الجدول بـ `variants: { names: ["short_title"] }`، ثم:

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

تأتي الحقول الأخرى من السجل. لإنهاء الاختبار، استدعِ `promoteVariant` للاحتفاظ بالمتغير، أو `deleteVariant`.

<Accordion header="متغيرات حسب كائن، أو افتراضية">

- يقبل `variant` كائنًا أيضًا، `{ tenant: "school1" }`، مع `variants: { objects: true }` في الجدول.
- المصفوفة `["black_friday", "short_title"]` تعيد أول متغير موجود.
- يُطبَّق `configureDB({ variant: { blogPost: "short_title" } })` على كل عمليات القراءة.

</Accordion>

## تغيير جدول

عدّل المخطط ثم نفّذ push مرة أخرى. تُطبَّق مباشرة الجداول الجديدة والحقول الاختيارية والحقول التي لها `default`. أما الجدول المُزال فيُؤرشف ولا يُحذف.

عندما لا تعود السجلات الحالية مناسبة، بعد إعادة تسمية مثلًا، يطلب الـ push عملية migration:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="خطوات الـ migration">

`rename`، `wrap`، `unwrap`، `toArray`، `cast`، `toTranslatable`، `fromTranslatable`، `setDefault`، `mapEnum` و`drop`. لأي شيء آخر، اكتب `up: (record) => newRecord` بدلًا من `steps`.

</Accordion>

## الخيارات

خيارات الجدول، في `database.tables`:

| الخيار       | القيمة الافتراضية | الأثر                                                                                                                                  |
| ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none             | `['price']`، أو `{ fields: ['slug'], unique: true }`. يُطبَّق الفهرس الفريد على حقل قابل للترجمة لكل لغة على حدة.                        |
| `autoFill`   | `false`          | يترجم الحقول متعددة اللغات بعد كل كتابة. يقبل `{ locales, mode, overwriteManual }`، وتكون قيمة `mode` إما `'complete'` أو `'review'`. |
| `publicRead` | `false`          | `true` يسمح للمتصفح بقراءة الجدول. و`{ where, fields }` يحدّ السجلات والحقول التي يراها.                                                |
| `owner`      | none             | يسمح لكل مستخدم بتعديل سجلاته من المتصفح.                                                                                              |
| `relations`  | none             | العلاقات المسمّاة التي يستطيع `include` تحميلها. راجع [العلاقات](#العلاقات).                                                              |
| `variants`   | `false`          | يسمح بمتغيرات السجل. راجع [متغيرات السجل](#متغيرات-السجل).                                                                            |

<AccordionGroup>
<Accordion header="أنواع الحقول المدعومة">

`string`، `number`، `boolean`، `date`، `enum`، `literal`، `array`، و`object` المتداخل، و`optional`، `nullable`، `default`، إضافة إلى `id()` و`translatable()`.

- يبدأ اسم الجدول بحرف، ويتكون من 64 حرفًا أو رقمًا أو `_` على الأكثر.
- لا يمكن أن يبدأ اسم الحقل بـ `_` أو أن يحتوي على `.` أو `$`.
- لا يعمل `refine` و`transform` إلا على خادمك، مع `configureDB({ schemas })`.
- يمنح `.describe("…")` سياقًا للذكاء الاصطناعي الذي يترجم الحقل.

</Accordion>
<Accordion header="خيارات configureDB()">

| الخيار                     | الأثر                                                              |
| -------------------------- | ----------------------------------------------------------------- |
| `auth`                     | المستخدم المسجّل دخوله، من `createEndUserAuth()`                   |
| `variant`                  | المتغير الافتراضي لكل عمليات القراءة                               |
| `schemas`                  | مخططات zod الخاصة بك، للتحقق محليًا أولًا مما يكتبه الخادم           |
| `backendURL`               | عنوان الـ backend، والافتراضي `auth.backendURL`                    |
| `clientId`, `clientSecret` | مفتاح الوصول، والافتراضي `auth.clientId` و`INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="أين تُخزَّن الجداول؟ هل يمكنني استخدام قاعدة بياناتي؟">

يخزّنها الـ backend الخاص بـ Intlayer، على سحابة Intlayer أو على خادمك إذا كنت [تستضيف Intlayer بنفسك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md). ربط قاعدة بيانات SQL خاصة بك (PostgreSQL أو MySQL أو SQLite) مخطط له.

</Question>
<Question title="كم تكلّف الترجمة؟">

يستخدم Auto Fill رصيد الذكاء الاصطناعي في خطتك. لا يُرسل إلى الذكاء الاصطناعي سوى الحقول المغلّفة بـ `translatable()`: لا تكلّف قيم slug والأسعار والتواريخ شيئًا. لتقليل الإنفاق، حدّد اللغات المستهدفة بـ `autoFill: { locales }`، أو اضبط `autoFill: false` على الحقول التي تترجمها يدويًا. وتستخدم النسخة المستضافة ذاتيًا مفتاح الذكاء الاصطناعي الخاص بك.

</Question>
<Question title="كم من البيانات يمكنني تخزينه؟">

تعتمد الحصة على خطتك وتتشاركها كل مشاريع مؤسستك وبيئاتها: 50 ميغابايت في الخطة المجانية، و500 ميغابايت في Premium، و10 غيغابايت في Business وخطة مدى الحياة، وغير محدودة في النسخة المستضافة ذاتيًا. للتقدير، يشغل مقال حجمه 10 كيلوبايت بخمس لغات نحو 50 كيلوبايت، أي أن 50 ميغابايت تتسع لنحو 1000 مقال.

</Question>
<Question title="هل التحديثات الفورية والبحث في النص الكامل والتجميعات مدعومة؟">

لا. يبحث `contains` عن جزء من النص دون تمييز حالة الأحرف، ويعدّ `{ count: true }` سجلات العلاقة العكسية.

</Question>
<Question title="هل أحتاج إلى Intlayer Live لاستخدام قاعدة البيانات؟">

لا. تحتاج إليه فقط لاستدعاء دوال ملفات `.db` من المتصفح. كما أنه يحتفظ بالقراءات العامة في الذاكرة حتى يتغير جدولها.

</Question>

</FAQ>
