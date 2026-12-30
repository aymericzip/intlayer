---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: AI से अनुवादित बहुभाषी टेबल"
description: "zod में परिभाषित टाइप वाली टेबल में लेख, प्रोडक्ट और टिप्पणियाँ रखें। Auto Fill उनका अनुवाद करता है, और आपके उपयोगकर्ता ब्राउज़र या React Native ऐप से अपने रिकॉर्ड लिख सकते हैं।"
keywords:
  - डेटाबेस
  - बहुभाषी डेटाबेस
  - अनुवाद योग्य फ़ील्ड
  - Auto Fill
  - उपयोगकर्ता के अपने रिकॉर्ड
  - A/B टेस्टिंग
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
    changes: "पहला संस्करण"
author: aymericzip
---

# Intlayer Database

Intlayer Database रोज़ बदलने वाला कॉन्टेंट रखता है: लेख, प्रोडक्ट, टिप्पणियाँ। आप एक भाषा में रिकॉर्ड लिखते हैं, और [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md) बाकी भाषाओं में उसका अनुवाद करता है।

टेबल से लेकर टिप्पणियों तक, पूरा उदाहरण:

- [Next.js में टिप्पणियों वाला बहुभाषी ब्लॉग बनाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/multilingual_blog_nextjs.md)

> `@intlayer/db` अभी प्रीव्यू में है: यह सिर्फ़ 10.0.0 canary के रूप में प्रकाशित है, और इसका API अभी बदल सकता है।

## विषय सूची

<TOC />

## डिक्शनरी या टेबल?

बटन का टेक्स्ट आपके कंपोनेंट के पास एक [डिक्शनरी](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) में जाता है। ब्लॉग का लेख टेबल में जाता है: उसका एक id होता है, और आप उसे फ़िल्टर, सॉर्ट और एक साथ एडिट कर सकते हैं।

## शुरुआत करें

<Steps>
<Step number={1} title="पैकेज इंस्टॉल करें">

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
<Step number={2} title="ऐक्सेस कुंजी सेट करें">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) में ऐक्सेस कुंजी बनाएँ और उसे अपनी `.env` में जोड़ें:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

सीक्रेट सर्वर पर ही रहता है। ब्राउज़र को सिर्फ़ `clientId` मिलता है, जो सार्वजनिक है।

</Step>
<Step number={3} title="लेखों की टेबल परिभाषित करें">

`schemas` लेख का ढाँचा बताता है, `database.tables` उसे स्टोर करता है:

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
<Step number={4} title="टेबल पुश करें">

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
<Step number={5} title="Studio में लेख लिखें">

[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) का **Database** पेज खोलें और अंग्रेज़ी में एक लेख जोड़ें। बाकी भाषाएँ कुछ सेकंड बाद आ जाती हैं।

<StudioView page="database" />

</Step>
<Step number={6} title="लेख दिखाएँ">

हर टेबल `@intlayer/db` का एक export है, जिसके टाइप आपके कॉन्फ़िगरेशन से आते हैं:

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

## पढ़ना

क्वेरी बदलकर देखें कि वह क्या लौटाती है:

<DatabaseView view="query" />

एक रिकॉर्ड पढ़ने के लिए `get` इस्तेमाल करें। रिकॉर्ड न होने पर यह `null` लौटाता है:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="फ़िल्टर और पेजिनेशन">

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

ऑपरेटर: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (छोटे-बड़े अक्षर का फ़र्क नहीं), `has` (array में वह मान है), `and`, `or`।

हर रिकॉर्ड में `_id`, `_createdAt` और `_updatedAt` होते हैं।

</Accordion>
<Accordion header="टाइप और URL से मिलने वाले id">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## लिखना

आपका सर्वर हर टेबल में लिख सकता है:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="एक साथ कई बार लिखना">

`insertMany` एक टेबल में कई रिकॉर्ड जोड़ता है। `db.batch` एक ही ट्रांज़ैक्शन में 500 तक राइट चलाता है, किसी भी टेबल पर:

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
<Accordion header="किसी और का बदलाव ओवरराइट होने से बचाएँ">

आपने जो `_updatedAt` पढ़ा था, उसे `expectedUpdatedAt` के रूप में पास करें: अगर रिकॉर्ड तब से बदल चुका है, तो अपडेट फ़ेल हो जाता है।

</Accordion>
</AccordionGroup>

## अनुवाद

हर भाषा का अलग मान रखने के लिए फ़ील्ड को `translatable()` में रैप करें। slug या कीमत जैसे बाकी फ़ील्ड का एक ही मान होता है और वे कभी AI को नहीं भेजे जाते।

<DatabaseView view="languages" />

- `locale` के साथ लिखा गया मान स्रोत होता है। उसके बदलने पर Auto Fill दोबारा अनुवाद करता है।
- हाथ से लिखा अनुवाद बना रहता है, और स्रोत बदलने पर उस पर `stale` का निशान लगता है।
- अनुवाद न होने पर पहले `fallbackLocale`, फिर डिफ़ॉल्ट भाषा, फिर स्रोत इस्तेमाल होता है।

<AccordionGroup>
<Accordion header="सभी भाषाएँ एक साथ पढ़ना या लिखना">

`locale` न दें:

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
<Accordion header="translatable() के विकल्प">

| विकल्प                                        | असर                                                     |
| -------------------------------------------- | ------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` या `'html'` | Studio में इस्तेमाल होने वाला एडिटर, और AI को दिया गया निर्देश |
| `autoFill: false`                            | सिर्फ़ हाथ से लिखा जाता है, हर भाषा में अलग slug के लिए        |

</Accordion>
<Accordion header="हर अनुवाद का स्टेटस">

`withTranslationStatus: true` के साथ पढ़ें। तब `_translation` हर फ़ील्ड के लिए `source`, `manual`, `auto`, `pending`, `stale`, `failed` या `missing` बताता है।

</Accordion>
</AccordionGroup>

## उपयोगकर्ताओं को अपने रिकॉर्ड लिखने दें

आपका सर्वर सब कुछ लिख सकता है। ब्राउज़र और React Native ऐप सिर्फ़ `publicRead` वाली टेबल पढ़ सकते हैं, जब तक आप यह न बताएँ कि रिकॉर्ड का मालिक किस फ़ील्ड में है।

नीचे दिए नियम से साइन इन किया हुआ उपयोगकर्ता अपनी टिप्पणियाँ जोड़, बदल और हटा सकता है, और सिर्फ़ अपनी:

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

ऐप शुरू होते समय क्लाइंट को उपयोगकर्ता का टोकन एक बार दें:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

फिर किसी भी कंपोनेंट से लिखें:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="कौन से ऑथ प्रोवाइडर काम करते हैं?">

कोई भी प्रोवाइडर जो `RS256`, `ES256` या `EdDSA` से JWT साइन करता है और अपनी पब्लिक कुंजियाँ प्रकाशित करता है: `jwt` प्लगइन के साथ Better Auth, Clerk, Firebase Auth, Supabase Auth, Auth0 वगैरह। `issuer` और `audience` टोकन से हूबहू मेल खाने चाहिए, और `sub` उपयोगकर्ता का id है।

`jwt` में array भी दे सकते हैं, ताकि एक प्रोवाइडर से दूसरे पर जा सकें। प्रोवाइडर बंद होने पर भी जारी किए गए टोकन समय सीमा खत्म होने तक काम करते हैं, ज़्यादा से ज़्यादा 24 घंटे।

</Accordion>
<Accordion header="त्रुटियाँ">

- `RECORD_NOT_FOUND`: रिकॉर्ड किसी और उपयोगकर्ता का है।
- `PERMISSION_DENIED`: फ़ील्ड `writableFields` में नहीं है।
- `SERVER_ONLY`: टेबल में `owner` नियम नहीं है, इसलिए सिर्फ़ आपका सर्वर उसमें लिख सकता है।

सार्वजनिक रीड सिर्फ़ सार्वजनिक फ़ील्ड पर फ़िल्टर और सॉर्ट कर सकता है।

</Accordion>
<Accordion header="प्रकाशित करने से पहले टिप्पणियाँ जाँचें">

एक `status` फ़ील्ड जोड़ें, उसे `writableFields` में न रखें, और सिर्फ़ प्रकाशित टिप्पणियाँ दिखाएँ:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

स्टेटस Studio में या अपने सर्वर से बदलें।

</Accordion>
</AccordionGroup>

## सर्वर पर अपना कोड चलाएँ

अपना सेशन जाँचने, ईमेल भेजने या मॉडरेशन का नियम लगाने के लिए राइट को किसी सर्वर से होकर जाना पड़ता है।

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) आपके फ़ंक्शन चलाता है, फ़्रेमवर्क कोई भी हो। `.db.ts` फ़ाइल में एक फ़ंक्शन लिखें:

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

इसे चालू करें, और डेवलपमेंट व प्रोडक्शन दोनों में अपना ऐप [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md#live-content-चालू-करना) से शुरू करें:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

फिर उसे किसी भी कंपोनेंट से उसकी `key` के नाम से कॉल करें:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> `exposeFunctions` चालू होने पर कोई भी विज़िटर आपकी `.db` फ़ाइलों का हर फ़ंक्शन कॉल कर सकता है। हर फ़ंक्शन में सेशन जाँचें।

<AccordionGroup>
<Accordion header=".db फ़ाइलें कैसे काम करती हैं">

- `key` किसी टेबल का नाम है या कोई और नाम: `key: "blog"` से `blog.addComment()` मिलता है। इसे सीधी string के रूप में लिखें, क्योंकि इसे build के समय पढ़ा जाता है।
- सिर्फ़ पढ़ने वाले फ़ंक्शन के लिए `mutation` की जगह `query` इस्तेमाल करें।
- इन फ़ाइलों का कोड कभी ब्राउज़र तक नहीं पहुँचता। इन्हें import न करें: इनकी `key` को `@intlayer/db` से import करें।
- आपके सर्वर पर `comment.addComment()` बिना Intlayer Live के काम करता है। सेशन जाँचने के लिए उसे `request` दें।
- बिना bundler के Node.js से चलने वाली स्क्रिप्ट को `node --import @intlayer/db/register` से शुरू करें।

</Accordion>
<Accordion header="सीमाएँ">

- फ़ंक्शन आपके फ़्रेमवर्क के बाहर चलता है: Next.js के `cookies()` या `revalidateTag()` वहाँ काम नहीं करते। उनकी जगह `request` पढ़ें।
- जवाब JSON के रूप में भेजा जाता है: `Date` string बनकर पहुँचता है।
- अगर `liveContent.url` आपकी साइट से अलग origin पर है, तो ब्राउज़र कुकी नहीं भेजता। `configureDBFunctions({ headers })` से टोकन भेजें।

</Accordion>
<Accordion header="इसकी जगह अपना सर्वर इस्तेमाल करें">

`createDBHandler()` एक स्टैंडर्ड `Request` लेता है और `Response` लौटाता है:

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

React Query या SWR के साथ इन कॉल को जैसा है वैसा ही दें, और key में भाषा रखें:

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

## रिलेशन

`id("author")` दूसरी टेबल के रिकॉर्ड को रेफ़र करता है। लेख के साथ लोड करने के लिए टेबल में रिलेशन को नाम दें:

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
<Accordion header="जब रेफ़र किया गया रिकॉर्ड हटाया जाता है">

| `id()` का `onDelete` | असर                                             |
| -------------------- | ----------------------------------------------- |
| `'restrict'`, डिफ़ॉल्ट | जब तक कोई रिकॉर्ड उसे रेफ़र करता है, हटाना फ़ेल होता है |
| `'cascade'`          | उसे रेफ़र करने वाले रिकॉर्ड भी हट जाते हैं               |
| `'unlink'`           | वैकल्पिक फ़ील्ड हट जाता है, या array से id हट जाता है  |

</Accordion>
<Accordion header="हर लेख में कई टैग">

id का array इस्तेमाल करें: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, फिर `relations: { tags: { field: "tagIds" } }`।

</Accordion>
<Accordion header="सीमाएँ">

- हर रिक्वेस्ट में 5 रिलेशन, 2 स्तर की गहराई तक।
- `list` के साथ `comments` जैसे रिलेशन को सिर्फ़ गिना जा सकता है: `comments: { count: true }`।
- ब्राउज़र में, शामिल की गई टेबल भी पढ़ने लायक होनी चाहिए।
- आप जुड़ी हुई टेबल के फ़ील्ड पर फ़िल्टर नहीं कर सकते। पहले id पढ़ें, फिर `in` से फ़िल्टर करें।

</Accordion>
</AccordionGroup>

## रिकॉर्ड के वेरिएंट

वेरिएंट रिकॉर्ड के कुछ फ़ील्ड बदल देता है, जैसे किसी शीर्षक के A/B टेस्ट के लिए। टेबल में इसे `variants: { names: ["short_title"] }` से परिभाषित करें, फिर:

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

बाकी फ़ील्ड रिकॉर्ड से आते हैं। टेस्ट खत्म करने के लिए, वेरिएंट रखना हो तो `promoteVariant` कॉल करें, नहीं तो `deleteVariant`।

<Accordion header="ऑब्जेक्ट के हिसाब से या डिफ़ॉल्ट वेरिएंट">

- `variant` में ऑब्जेक्ट `{ tenant: "school1" }` भी दे सकते हैं, अगर टेबल में `variants: { objects: true }` हो।
- `["black_friday", "short_title"]` जैसा array देने पर मौजूद पहला वेरिएंट मिलता है।
- `configureDB({ variant: { blogPost: "short_title" } })` हर रीड पर लागू होता है।

</Accordion>

## टेबल बदलना

स्कीमा बदलें और दोबारा पुश करें। नई टेबल, वैकल्पिक फ़ील्ड और `default` वाले फ़ील्ड सीधे लागू हो जाते हैं। हटाई गई टेबल मिटाई नहीं जाती, आर्काइव होती है।

जब मौजूदा रिकॉर्ड स्कीमा से मेल नहीं खाते, जैसे नाम बदलने के बाद, तो पुश माइग्रेशन माँगता है:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="माइग्रेशन के स्टेप">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` और `drop`। बाकी सब के लिए `steps` की जगह `up: (record) => newRecord` लिखें।

</Accordion>

## विकल्प

`database.tables` में टेबल के विकल्प:

| विकल्प        | डिफ़ॉल्ट  | असर                                                                                                                                          |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none    | `['price']`, या `{ fields: ['slug'], unique: true }`। अनुवाद योग्य फ़ील्ड पर यूनिक इंडेक्स हर भाषा में अलग लागू होता है।                                 |
| `autoFill`   | `false` | हर राइट के बाद बहुभाषी फ़ील्ड का अनुवाद करता है। `{ locales, mode, overwriteManual }` भी ले सकता है, जहाँ `mode` का मान `'complete'` या `'review'` है। |
| `publicRead` | `false` | `true` से ब्राउज़र टेबल पढ़ सकता है। `{ where, fields }` दिखने वाले रिकॉर्ड और फ़ील्ड सीमित करता है।                                                     |
| `owner`      | none    | हर उपयोगकर्ता को ब्राउज़र से अपने रिकॉर्ड बदलने देता है।                                                                                              |
| `relations`  | none    | नाम वाले रिलेशन, जिन्हें `include` लोड कर सकता है। देखें [रिलेशन](#रिलेशन)।                                                                             |
| `variants`   | `false` | रिकॉर्ड के वेरिएंट की अनुमति देता है। देखें [रिकॉर्ड के वेरिएंट](#रिकॉर्ड-के-वेरिएंट)।                                                                         |

<AccordionGroup>
<Accordion header="समर्थित फ़ील्ड टाइप">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, नेस्टेड `object`, `optional`, `nullable`, `default`, साथ में `id()` और `translatable()`।

- टेबल का नाम अक्षर से शुरू होता है, और उसमें 64 तक अक्षर, अंक या `_` हो सकते हैं।
- फ़ील्ड का नाम `_` से शुरू नहीं हो सकता और उसमें `.` या `$` नहीं हो सकता।
- `refine` और `transform` सिर्फ़ आपके सर्वर पर, `configureDB({ schemas })` के साथ चलते हैं।
- `.describe("…")` फ़ील्ड का अनुवाद करने वाले AI को संदर्भ देता है।

</Accordion>
<Accordion header="configureDB() के विकल्प">

| विकल्प                      | असर                                                          |
| -------------------------- | ------------------------------------------------------------ |
| `auth`                     | साइन इन किया हुआ उपयोगकर्ता, `createEndUserAuth()` से           |
| `variant`                  | हर रीड का डिफ़ॉल्ट वेरिएंट                                       |
| `schemas`                  | आपके zod स्कीमा, ताकि सर्वर के राइट पहले लोकल में जाँचे जाएँ           |
| `backendURL`               | बैकएंड का URL, डिफ़ॉल्ट `auth.backendURL`                        |
| `clientId`, `clientSecret` | ऐक्सेस कुंजी, डिफ़ॉल्ट `auth.clientId` और `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="टेबल कहाँ स्टोर होती हैं? क्या मैं अपना डेटाबेस इस्तेमाल कर सकता हूँ?">

इन्हें Intlayer का बैकएंड स्टोर करता है, Intlayer के क्लाउड पर या आपके अपने सर्वर पर, अगर आप [Intlayer को सेल्फ़-होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) करते हैं। अपना SQL डेटाबेस (PostgreSQL, MySQL, SQLite) जोड़ने की सुविधा की योजना है।

</Question>
<Question title="अनुवाद का खर्च कितना है?">

Auto Fill आपके प्लान के AI क्रेडिट इस्तेमाल करता है। सिर्फ़ `translatable()` में रैप किए फ़ील्ड AI को भेजे जाते हैं: slug, कीमत और तारीख का कोई खर्च नहीं। कम खर्च करने के लिए `autoFill: { locales }` से भाषाएँ सीमित करें, या जिन फ़ील्ड का अनुवाद आप खुद करते हैं उन पर `autoFill: false` सेट करें। सेल्फ़-होस्टेड इंस्टेंस आपकी अपनी AI कुंजी इस्तेमाल करता है।

</Question>
<Question title="मैं कितना डेटा रख सकता हूँ?">

कोटा आपके प्लान पर निर्भर है और आपके संगठन के सभी प्रोजेक्ट और एनवायरनमेंट में साझा होता है: मुफ़्त प्लान में 50 MB, Premium में 500 MB, Business और लाइफ़टाइम में 10 GB, सेल्फ़-होस्टेड इंस्टेंस में असीमित। अंदाज़े के लिए, 5 भाषाओं में 10 KB का लेख करीब 50 KB लेता है, यानी 50 MB में करीब 1,000 लेख आते हैं।

</Question>
<Question title="क्या रीयल-टाइम अपडेट, फ़ुल-टेक्स्ट सर्च और एग्रीगेशन समर्थित हैं?">

नहीं। `contains` छोटे-बड़े अक्षर का फ़र्क किए बिना टेक्स्ट का हिस्सा खोजता है, और `{ count: true }` उलटे रिलेशन के रिकॉर्ड गिनता है।

</Question>
<Question title="क्या डेटाबेस इस्तेमाल करने के लिए Intlayer Live चाहिए?">

नहीं। इसकी ज़रूरत सिर्फ़ ब्राउज़र से `.db` फ़ाइलों के फ़ंक्शन कॉल करने के लिए है। यह सार्वजनिक रीड को भी तब तक मेमोरी में रखता है, जब तक उनकी टेबल नहीं बदलती।

</Question>

</FAQ>
