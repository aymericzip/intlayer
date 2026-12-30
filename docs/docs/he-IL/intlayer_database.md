---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: טבלאות רב־לשוניות בתרגום בינה מלאכותית"
description: "שמרו מאמרים, מוצרים ותגובות בטבלאות עם טיפוסים שמוגדרים ב־zod. ‏Auto Fill מתרגם אותם, והמשתמשים יכולים לכתוב רשומות משלהם מהדפדפן או מאפליקציית React Native."
keywords:
  - מסד נתונים
  - מסד נתונים רב־לשוני
  - שדות הניתנים לתרגום
  - Auto Fill
  - רשומות בבעלות משתמשים
  - בדיקות A/B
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
    changes: "גרסה ראשונה"
author: aymericzip
---

# Intlayer Database

Intlayer Database שומר תוכן שמשתנה מדי יום: מאמרים, מוצרים, תגובות. כותבים רשומה בשפה אחת, ו־[Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md) מתרגם אותה לשאר השפות.

דוגמה מלאה, מהטבלה ועד התגובות:

- [בניית בלוג רב־לשוני עם תגובות ב־Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/he-IL/multilingual_blog_nextjs.md)

> החבילה `@intlayer/db` נמצאת בתצוגה מקדימה: היא מתפרסמת רק כ־canary של 10.0.0, וה־API שלה עוד עשוי להשתנות.

## תוכן העניינים

<TOC />

## מילון או טבלה?

טקסט של כפתור נשמר ב[מילון](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md) לצד הקומפוננטה. מאמר בבלוג נשמר בטבלה: יש לו id, ואפשר לסנן, למיין ולערוך אותו יחד עם אחרים.

## תחילת העבודה

<Steps>
<Step number={1} title="התקינו את החבילה">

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
<Step number={2} title="הגדירו את מפתח הגישה">

צרו מפתח גישה ב־[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) והוסיפו אותו לקובץ `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

הסוד נשאר בשרת. הדפדפן מקבל רק את `clientId`, שהוא ציבורי.

</Step>
<Step number={3} title="הגדירו את טבלת המאמרים">

`schemas` מתאר מאמר, `database.tables` שומר אותו:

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
<Step number={4} title="שלחו את הטבלה">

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
<Step number={5} title="כתבו מאמר ב־Studio">

פתחו את העמוד **Database** ב־[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md) והוסיפו מאמר באנגלית. שאר השפות מגיעות כעבור כמה שניות.

<StudioView page="database" />

</Step>
<Step number={6} title="הציגו את המאמרים">

כל טבלה היא export של `@intlayer/db`, עם טיפוסים שמגיעים מהקונפיגורציה שלכם:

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

## קריאה

שנו את השאילתה כדי לראות מה היא מחזירה:

<DatabaseView view="query" />

כדי לקרוא רשומה אחת, השתמשו ב־`get`. הוא מחזיר `null` כשהרשומה לא קיימת:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="סינון וחלוקה לעמודים">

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

אופרטורים: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (ללא הבחנה בין אותיות גדולות לקטנות), `has` (המערך מכיל את הערך), `and`, `or`.

בכל רשומה יש `_id`, `_createdAt` ו־`_updatedAt`.

</Accordion>
<Accordion header="טיפוסים ומזהים מכתובת URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## כתיבה

השרת שלכם יכול לכתוב לכל הטבלאות:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="כמה כתיבות בבת אחת">

`insertMany` מוסיף כמה רשומות לטבלה אחת. `db.batch` מריץ עד 500 כתיבות בטרנזקציה אחת, בכל טבלה:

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
<Accordion header="איך לא לדרוס שינוי של מישהו אחר">

העבירו את `_updatedAt` שקראתם בתור `expectedUpdatedAt`: העדכון נכשל אם הרשומה השתנתה מאז.

</Accordion>
</AccordionGroup>

## תרגומים

עטפו שדה ב־`translatable()` כדי לשמור ערך אחד לכל שפה. לשדות אחרים, כמו slug או מחיר, יש ערך יחיד והם אף פעם לא נשלחים לבינה המלאכותית.

<DatabaseView view="languages" />

- הערך שכותבים עם `locale` הוא המקור. כשהוא משתנה, Auto Fill מתרגם אותו מחדש.
- תרגום שנכתב ידנית נשמר, ומסומן כ־`stale` כשהמקור משתנה.
- כשחסר תרגום משתמשים ב־`fallbackLocale`, אחר כך בשפת ברירת המחדל, ולבסוף במקור.

<AccordionGroup>
<Accordion header="קריאה או כתיבה של כל השפות בבת אחת">

השמיטו את `locale`:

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
<Accordion header="האפשרויות של translatable()">

| אפשרות                                       | השפעה                                                |
| -------------------------------------------- | ---------------------------------------------------- |
| `format`: `'text'`, `'markdown'` או `'html'` | העורך שמוצג ב־Studio, וההנחיה שניתנת לבינה המלאכותית |
| `autoFill: false`                            | נכתב רק ידנית, עבור slug שונה בכל שפה                |

</Accordion>
<Accordion header="הסטטוס של כל תרגום">

קראו עם `withTranslationStatus: true`. אז `_translation` מציין לכל שדה `source`, `manual`, `auto`, `pending`, `stale`, `failed` או `missing`.

</Accordion>
</AccordionGroup>

## לתת למשתמשים לכתוב רשומות משלהם

השרת שלכם יכול לכתוב הכול. הדפדפן ואפליקציות React Native יכולים רק לקרוא טבלאות `publicRead`, עד שתציינו איזה שדה מכיל את הבעלים של הרשומה.

עם הכלל הבא, משתמש מחובר מוסיף, עורך ומוחק את התגובות שלו, ורק אותן:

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

תנו ללקוח את ה־token של המשתמש פעם אחת, כשהאפליקציה עולה:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

אחר כך כתבו מכל קומפוננטה:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="אילו ספקי אימות נתמכים?">

כל ספק שחותם על JWT באמצעות `RS256`, `ES256` או `EdDSA` ומפרסם את המפתחות הציבוריים שלו: Better Auth עם התוסף `jwt`, ‏Clerk, ‏Firebase Auth, ‏Supabase Auth, ‏Auth0 ועוד. `issuer` ו־`audience` חייבים להתאים בדיוק ל־tokens, ו־`sub` הוא מזהה המשתמש.

`jwt` מקבל גם מערך, כדי לעבור מספק אחד לאחר. אם הספק אינו זמין, tokens שכבר הונפקו ממשיכים לעבוד עד שיפוג תוקפם, 24 שעות לכל היותר.

</Accordion>
<Accordion header="שגיאות">

- `RECORD_NOT_FOUND`: הרשומה שייכת למשתמש אחר.
- `PERMISSION_DENIED`: השדה לא נמצא ב־`writableFields`.
- `SERVER_ONLY`: לטבלה אין כלל `owner`, ולכן רק השרת שלכם יכול לכתוב אליה.

קריאה ציבורית יכולה לסנן ולמיין רק לפי שדות ציבוריים.

</Accordion>
<Accordion header="בדיקת תגובות לפני הפרסום">

הוסיפו שדה `status`, השאירו אותו מחוץ ל־`writableFields`, והציגו רק תגובות שפורסמו:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

שנו את הסטטוס ב־Studio או מהשרת שלכם.

</Accordion>
</AccordionGroup>

## הרצת קוד משלכם בשרת

כדי לבדוק session משלכם, לשלוח אימייל או להפעיל כלל מודרציה, הכתיבה חייבת לעבור דרך שרת.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md) מריץ את הפונקציות שלכם בכל framework. כתבו פונקציה בקובץ `.db.ts`:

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

הפעילו אותו, והריצו את האפליקציה עם [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/live-sync.md#הפעלת-live-content), גם בפיתוח וגם בפרודקשן:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

אחר כך קראו לה מכל קומפוננטה, לפי ה־`key` שלה:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> עם `exposeFunctions`, כל מבקר יכול לקרוא לכל פונקציה בקובצי `.db` שלכם. בדקו את ה־session בכל אחת מהן.

<AccordionGroup>
<Accordion header="איך קובצי .db עובדים">

- `key` הוא שם של טבלה או כל שם אחר: `key: "blog"` נותן `blog.addComment()`. כתבו אותו כסטרינג פשוט, כי הוא נקרא בזמן ה־build.
- השתמשו ב־`query` במקום `mutation` לפונקציה שרק קוראת.
- הקוד של הקבצים האלה לא מגיע לדפדפן. אל תייבאו אותם: ייבאו את ה־`key` שלהם מ־`@intlayer/db`.
- בשרת שלכם, `comment.addComment()` עובד בלי Intlayer Live. העבירו לו `request` כדי לבדוק את ה־session.
- סקריפט שרץ ב־Node.js בלי bundler מפעילים עם `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="מגבלות">

- הפונקציה רצה מחוץ ל־framework שלכם: `cookies()` או `revalidateTag()` של Next.js לא עובדים שם. קראו את `request` במקומם.
- התשובה נשלחת כ־JSON: ערך `Date` מגיע כסטרינג.
- אם `liveContent.url` נמצא ב־origin אחר מזה של האתר, הדפדפן לא שולח cookies. שלחו token עם `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="שימוש בשרת משלכם במקום">

`createDBHandler()` מקבל `Request` סטנדרטי ומחזיר `Response`:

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

עם React Query או SWR, העבירו את הקריאות האלה כמו שהן, ושמרו את השפה במפתח:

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

## קשרים

`id("author")` מפנה לרשומה בטבלה אחרת. תנו לקשר שם בטבלה כדי לטעון אותו עם המאמר:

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
<Accordion header="כשהרשומה שמפנים אליה נמחקת">

| `onDelete` של `id()`      | השפעה                                       |
| ------------------------- | ------------------------------------------- |
| `'restrict'`, ברירת המחדל | המחיקה נכשלת כל עוד יש רשומה שמפנה אליה     |
| `'cascade'`               | גם הרשומות שמפנות אליה נמחקות               |
| `'unlink'`                | השדה האופציונלי מוסר, או שהמזהה מוסר מהמערך |

</Accordion>
<Accordion header="כמה תגיות לכל מאמר">

השתמשו במערך של מזהים: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, ואז `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="מגבלות">

- 5 קשרים לבקשה, בעומק של 2 רמות.
- עם `list`, קשר כמו `comments` אפשר רק לספור: `comments: { count: true }`.
- בדפדפן, גם הטבלה שנכללת חייבת להיות ניתנת לקריאה.
- אי אפשר לסנן לפי שדות של טבלה מקושרת. קראו קודם את המזהים, ואז סננו עם `in`.

</Accordion>
</AccordionGroup>

## וריאנטים של רשומות

וריאנט מחליף חלק מהשדות של הרשומה, למשל לבדיקת A/B של כותרת. הגדירו אותו בטבלה עם `variants: { names: ["short_title"] }`, ואז:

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

שאר השדות מגיעים מהרשומה. כדי לסיים את הבדיקה, קראו ל־`promoteVariant` כדי לשמור את הווריאנט, או ל־`deleteVariant`.

<Accordion header="וריאנטים לפי אובייקט, או כברירת מחדל">

- `variant` מקבל גם אובייקט, `{ tenant: "school1" }`, עם `variants: { objects: true }` בטבלה.
- מערך, `["black_friday", "short_title"]`, מגיש את הווריאנט הראשון שקיים.
- `configureDB({ variant: { blogPost: "short_title" } })` חל על כל הקריאות.

</Accordion>

## שינוי טבלה

ערכו את הסכמה ועשו push שוב. טבלאות חדשות, שדות אופציונליים ושדות עם `default` מוחלים ישירות. טבלה שהוסרה עוברת לארכיון ולא נמחקת.

כשרשומות קיימות כבר לא מתאימות, למשל אחרי שינוי שם, ה־push מבקש מיגרציה:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="השלבים של מיגרציה">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` ו־`drop`. לכל דבר אחר, כתבו `up: (record) => newRecord` במקום `steps`.

</Accordion>

## אפשרויות

האפשרויות של טבלה, ב־`database.tables`:

| אפשרות       | ברירת מחדל | השפעה                                                                                                                            |
| ------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none       | `['price']`, או `{ fields: ['slug'], unique: true }`. אינדקס ייחודי על שדה הניתן לתרגום חל לכל שפה בנפרד.                        |
| `autoFill`   | `false`    | מתרגם את השדות הרב־לשוניים אחרי כל כתיבה. מקבל `{ locales, mode, overwriteManual }`, כאשר `mode` הוא `'complete'` או `'review'`. |
| `publicRead` | `false`    | `true` מאפשר לדפדפן לקרוא את הטבלה. `{ where, fields }` מגביל את הרשומות והשדות שהוא רואה.                                       |
| `owner`      | none       | מאפשר לכל משתמש לערוך את הרשומות שלו מהדפדפן.                                                                                    |
| `relations`  | none       | קשרים עם שם ש־`include` יכול לטעון. ראו [קשרים](#קשרים).                                                                         |
| `variants`   | `false`    | מאפשר וריאנטים של רשומות. ראו [וריאנטים של רשומות](#וריאנטים-של-רשומות).                                                         |

<AccordionGroup>
<Accordion header="טיפוסי שדות נתמכים">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, ‏`object` מקונן, `optional`, `nullable`, `default`, וגם `id()` ו־`translatable()`.

- שם של טבלה מתחיל באות, ומכיל עד 64 אותיות, ספרות או `_`.
- שם של שדה לא יכול להתחיל ב־`_` או להכיל `.` או `$`.
- `refine` ו־`transform` רצים רק בשרת שלכם, עם `configureDB({ schemas })`.
- `.describe("…")` נותן הקשר לבינה המלאכותית שמתרגמת את השדה.

</Accordion>
<Accordion header="האפשרויות של configureDB()">

| אפשרות                     | השפעה                                                              |
| -------------------------- | ------------------------------------------------------------------ |
| `auth`                     | המשתמש המחובר, מ־`createEndUserAuth()`                             |
| `variant`                  | וריאנט ברירת המחדל של כל הקריאות                                   |
| `schemas`                  | סכמות ה־zod שלכם, לבדיקה מקומית של כתיבות השרת לפני השליחה         |
| `backendURL`               | כתובת ה־backend, כברירת מחדל `auth.backendURL`                     |
| `clientId`, `clientSecret` | מפתח הגישה, כברירת מחדל `auth.clientId` ו־`INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="איפה הטבלאות נשמרות? אפשר להשתמש במסד נתונים משלי?">

ה־backend של Intlayer שומר אותן, בענן של Intlayer או בשרת שלכם אם אתם [מארחים את Intlayer בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md). חיבור למסד SQL משלכם (PostgreSQL,‏ MySQL,‏ SQLite) מתוכנן.

</Question>
<Question title="כמה עולה התרגום?">

Auto Fill משתמש בקרדיטים של הבינה המלאכותית בתוכנית שלכם. רק שדות שעטופים ב־`translatable()` נשלחים לבינה המלאכותית: ערכי slug, מחירים ותאריכים לא עולים דבר. כדי להוציא פחות, הגבילו את שפות היעד עם `autoFill: { locales }`, או הגדירו `autoFill: false` בשדות שאתם מתרגמים ידנית. התקנה באירוח עצמי משתמשת במפתח ה־AI שלכם.

</Question>
<Question title="כמה נתונים אפשר לשמור?">

המכסה תלויה בתוכנית ומשותפת לכל הפרויקטים והסביבות של הארגון: 50 MB בתוכנית החינמית, 500 MB ב־Premium, 10 GB ב־Business ובתוכנית לכל החיים, וללא הגבלה באירוח עצמי. לשם המחשה, מאמר של 10 KB ב־5 שפות תופס כ־50 KB, כך ש־50 MB מספיקים לכ־1,000 מאמרים.

</Question>
<Question title="יש תמיכה בעדכונים בזמן אמת, בחיפוש טקסט מלא ובאגרגציות?">

לא. `contains` מוצא חלק מטקסט, ללא הבחנה בין אותיות גדולות לקטנות, ו־`{ count: true }` סופר את הרשומות של קשר הפוך.

</Question>
<Question title="צריך את Intlayer Live כדי להשתמש במסד הנתונים?">

לא. צריך אותו רק כדי לקרוא מהדפדפן לפונקציות של קובצי `.db`. הוא גם שומר קריאות ציבוריות בזיכרון עד שהטבלה שלהן משתנה.

</Question>

</FAQ>
