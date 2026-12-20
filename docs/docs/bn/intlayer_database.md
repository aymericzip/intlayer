---
createdAt: 2026-12-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Database-এ AI দিয়ে অনূদিত বহুভাষিক টেবিল"
description: "Zod দিয়ে টাইপ নির্ধারণ করে টেবিলে পণ্য, নিবন্ধ ও ব্যবহারকারীর কনটেন্ট রাখুন। Auto Fill বহুভাষিক ফিল্ড অনুবাদ করে। ব্যবহারকারীরা ব্রাউজার বা React Native অ্যাপ থেকে নিজের রেকর্ড সম্পাদনা করতে পারেন।"
keywords:
  - ডেটাবেস
  - বহুভাষিক ডেটাবেস
  - অনুবাদযোগ্য ফিল্ড
  - Auto Fill
  - ব্যবহারকারীর নিজস্ব রেকর্ড
  - A/B পরীক্ষা
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "প্রথম সংস্করণ"
author: aymericzip
---

# Intlayer Database

Intlayer Database আপনার অ্যাপের পণ্য, নিবন্ধ ও রেস্তোরাঁর পেজের মতো ডেটা নির্দিষ্ট টাইপের টেবিলে রাখে। [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md) বহুভাষিক ফিল্ড অনুবাদ করে। `intlayer.config.ts` ফাইলে Zod দিয়ে টেবিল ঘোষণা করুন, `@intlayer/db` ক্লায়েন্ট দিয়ে পড়ুন ও লিখুন এবং [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/bn/intlayer_studio.md) থেকে সম্পাদনা করুন।

> Intlayer Database এখন প্রিভিউ পর্যায়ে আছে। `@intlayer/db` এখনও npm-এ প্রকাশিত হয়নি এবং এর API বদলাতে পারে।

## সূচিপত্র

<TOC />

## Intlayer Database কেন ব্যবহার করবেন?

<AccordionGroup>
<Accordion header="কনটেন্ট আর ডেটা একই জায়গায়">

ইন্টারফেসের লেখা কোডে [ডিকশনারি](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) হিসেবে ঘোষণা করেন। পণ্য, নিবন্ধ ও ব্যবহারকারীর পোস্ট প্রতিদিন বদলায় বলে কোডে রাখা সুবিধাজনক নয়। সাধারণত এগুলো আলাদা Studio বা নিজস্ব ডেটাবেসে রাখতে হয় এবং অনুবাদের ব্যবস্থাও আলাদা হয়।

Intlayer Database-এ দুটোই একই প্রোজেক্টের লোকেল, Studio, Auto Fill ও অ্যাক্সেস কী ব্যবহার করে।

</Accordion>
<Accordion header="স্বয়ংক্রিয় অনুবাদ">

এক ভাষায় রেকর্ড লিখলে কয়েক সেকেন্ডের মধ্যে Auto Fill তার বহুভাষিক ফিল্ডগুলো প্রোজেক্টের অন্য লোকেলে অনুবাদ করে। অনুবাদের API কল করতে হয় না। নিজের করা অনুবাদ অক্ষত থাকে আর মূল লেখা বদলালে আবার অনুবাদ হয়।

</Accordion>
<Accordion header="ব্যবহারের উদাহরণ">

- বিক্রেতা পণ্যের বিবরণ ফরাসিতে লেখেন আর ক্রেতারা তা ইংরেজি, স্প্যানিশ বা জার্মানে পড়েন।
- Reddit-এর মতো ফোরামে প্রতিটি পোস্ট ও মন্তব্য দর্শকের ভাষায় দেখা যায়।
- সম্পাদকেরা নিবন্ধ ও ল্যান্ডিং পেজ এক ভাষায় লিখে সব লোকেলে প্রকাশ করেন।
- ব্যবহারকারীরা ওয়েবসাইট বা React Native অ্যাপ থেকে রেস্তোরাঁর প্রোফাইল, ভাড়ার বিজ্ঞাপন বা চাকরির প্রস্তাব তৈরি করেন ([ব্যবহারকারীর নিজস্ব রেকর্ড](#ব্যবহারকারীর-নিজস্ব-রেকর্ড) দেখুন)।

</Accordion>
</AccordionGroup>

## ডিকশনারি নাকি টেবিল?

| উপায়                                                                                                 | ব্যবহার                                                |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [ডিকশনারি](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) | কম্পোনেন্টের পাশে ঘোষণা করা ইন্টারফেসের লেখা                 |
| টেবিল                                                                                               | একসঙ্গে অনেক পণ্য, নিবন্ধ ও রিভিউ তৈরি, তালিকাভুক্ত ও সম্পাদনা |

প্রতিটি রেকর্ডের একটি আইডি আছে। `list` ফলাফল ফিল্টার করে, সাজায় ও পৃষ্ঠায় ভাগ করে। টেবিল পড়তে `db.<table>` ব্যবহার করুন, `useIntlayer` নয়।

## সেটআপ

<Steps>
<Step number={1} title="প্যাকেজ ইনস্টল করুন">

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
<Step number={2} title="টেবিল ঘোষণা করুন">

ডেটার কাঠামো `schemas`-এ দিন। কোন স্কিমা থেকে টেবিল তৈরি হবে আর তার অপশন কী হবে তা `database.tables`-এ লিখুন।

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="অ্যাক্সেস কী সেট করুন">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) থেকে অ্যাক্সেস কী তৈরি করে `.env` ফাইলে যোগ করুন।

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

সিক্রেট সার্ভারেই থাকে। ব্রাউজার শুধু পাবলিক `clientId` পায়।

</Step>
<Step number={4} title="টেবিল পুশ করুন">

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

পরিবর্তন প্রয়োগ না করে দেখতে `--dry-run` যোগ করুন। Studio-এর প্রতিটি এনভায়রনমেন্টের টেবিল ও ডেটা আলাদা।

</Step>
<Step number={5} title="ক্লায়েন্ট তৈরি করুন">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

সার্ভার, ব্রাউজার ও React Native-এ এই ফাইল ইমপোর্ট করুন। কনফিগারেশন থেকে `db.<table>`-এর টাইপ নির্ধারিত হয়।

</Step>
</Steps>

## টেবিল ঘোষণা

- টেবিলের নামই `schemas`-এ তার কী। শুরুতে একটি বর্ণ, তারপর সর্বোচ্চ ৬৩টি বর্ণ, অঙ্ক বা `_` থাকতে পারে।
- টেবিল স্কিমার রুট `z.object`। ফিল্ডের নাম `_` দিয়ে শুরু হতে পারে না এবং তাতে `.` বা `$` রাখা যায় না।
- সমর্থিত টাইপগুলো হলো `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, নেস্টেড `object`, `optional`, `nullable`, `default` এবং `id()` ও `translatable()`।
- `refine` ও `transform` শুধু ক্লায়েন্ট যাচাই করে, ব্যাকএন্ড নয়।
- অনুবাদের সময় AI-কে প্রসঙ্গ জানাতে স্কিমা বা ফিল্ডে `.describe('…')` যোগ করুন।

`database.tables`-এ টেবিলের অপশন

| অপশন         | ডিফল্ট   | কাজ                                                                                                                                        |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | নেই     | `['price']` বা `{ fields: ['slug'], unique: true }`। অনুবাদযোগ্য ফিল্ডে ইউনিক ইনডেক্স প্রতিটি লোকেলে আলাদাভাবে প্রযোজ্য।                              |
| `autoFill`   | `false` | প্রতিবার লেখার পর বহুভাষিক ফিল্ড অনুবাদ করে। `{ locales, mode, overwriteManual }` গ্রহণ করে যেখানে `mode` হতে পারে `'complete'` বা `'review'`।        |
| `publicRead` | `false` | `true` দিলে ব্রাউজার টেবিল পড়তে পারে। `{ where, fields }` দৃশ্যমান রেকর্ড ও ফিল্ড সীমিত করে। [ব্যবহারকারীর নিজস্ব রেকর্ড](#ব্যবহারকারীর-নিজস্ব-রেকর্ড) দেখুন। |
| `owner`      | নেই     | প্রতিটি ব্যবহারকারীকে ব্রাউজার থেকে নিজের রেকর্ড সম্পাদনা করতে দেয়। [ব্যবহারকারীর নিজস্ব রেকর্ড](#ব্যবহারকারীর-নিজস্ব-রেকর্ড) দেখুন।                            |
| `relations`  | নেই     | নামযুক্ত সম্পর্ক যা `include` লোড করতে পারে। [সম্পর্ক](#সম্পর্ক) দেখুন।                                                                               |
| `variants`   | `false` | রেকর্ডের একাধিক সংস্করণ রাখা যায়। [রেকর্ডের সংস্করণ](#রেকর্ডের-সংস্করণ) দেখুন।                                                                       |

## রেকর্ড পড়া

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` শুধু তালিকাভুক্ত ফিল্ড ফেরত দেয়। ফলাফলের টাইপ সেই অনুযায়ী বদলায়।
- `limit`-এর ডিফল্ট মান ২০, সর্বোচ্চ ১০০। শেষ পৃষ্ঠায় `cursor` হয় `null`।
- প্রতিটি রেকর্ডে `_id`, `_createdAt` ও `_updatedAt` থাকে।

ফিল্টার অপারেটরগুলো হলো `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (বড় ও ছোট হাতের অক্ষরে পার্থক্য করে না), `has` (অ্যারেতে মানটি আছে), `and` ও `or`।

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL প্যারামিটারের মতো অবিশ্বস্ত স্ট্রিংকে আইডিতে রূপান্তর করতে `normalizeId` ব্যবহার করুন। কম্পোনেন্টে রেকর্ডের টাইপ দিতে `TableRecord` ব্যবহার করুন।

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## রেকর্ড লেখা

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` একটি রিকোয়েস্টে একাধিক রেকর্ড যোগ করে।
- `update` আপডেট করা রেকর্ড ফেরত দেয়। এর মধ্যে অন্য কেউ রেকর্ডটি বদলালে আপডেট প্রত্যাখ্যান করতে `expectedUpdatedAt` দিন।

`db.batch` একটি ট্রানজ্যাকশনে সর্বোচ্চ ৫০০ বার লিখতে পারে। নতুন রেকর্ডের `id` একই ব্যাচের পরবর্তী অপারেশনে ব্যবহার করা যায়।

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## সার্ভার ও ব্রাউজার

`createDB()`-এর API সর্বত্র একই। কী কী করা যাবে তা নির্ভর করে কোথায় চলছে তার ওপর।

|                             | সার্ভার (Node, Bun, এজ, সার্ভার কম্পোনেন্ট) | ব্রাউজার ও React Native                                    |
| --------------------------- | ----------------------------------- | ------------------------------------------------------- |
| পড়া                          | সব টেবিল                            | `publicRead` থাকা টেবিল এবং লগইন করা ব্যবহারকারীর নিজস্ব রেকর্ড |
| লেখা                         | সব টেবিল                            | `owner` থাকা টেবিলে লগইন করা ব্যবহারকারীর নিজস্ব রেকর্ড         |
| সংস্করণ, `query`, `mutation` | হ্যাঁ                                  | না, `SERVER_ONLY` ত্রুটি হয়                                |

ব্রাউজার থেকে অন্য কোনো লেখা রিকোয়েস্ট পাঠানোর আগেই `SERVER_ONLY` ত্রুটি দিয়ে ব্যর্থ হয়। সার্ভারে রেন্ডার করার সময় লোডার, সার্ভার কম্পোনেন্ট বা API রুট থেকে ব্যক্তিগত টেবিল পড়ুন এবং ডেটা props হিসেবে পাঠান।

`createDB`-এর অপশন

| অপশন                       | কাজ                                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `variant`                  | প্রতিবার পড়ার ডিফল্ট সংস্করণ ([রেকর্ডের সংস্করণ](#রেকর্ডের-সংস্করণ) দেখুন)                                       |
| `schemas`                  | আপনার Zod স্কিমা। লেখার আগে স্থানীয়ভাবে `refine` ও `transform` সহ সব যাচাই হয়                                   |
| `auth`                     | `createEndUserAuth()` থেকে পাওয়া লগইন করা ব্যবহারকারী ([ব্যবহারকারীর নিজস্ব রেকর্ড](#ব্যবহারকারীর-নিজস্ব-রেকর্ড) দেখুন) |
| `backendURL`               | ব্যাকএন্ডের URL, ডিফল্ট `studio.backendURL`                                                                |
| `clientId`, `clientSecret` | অ্যাক্সেস কী, ডিফল্ট `auth.clientId` ও `INTLAYER_CLIENT_SECRET`                                            |

## ব্যবহারকারীর নিজস্ব রেকর্ড

রেস্তোরাঁর পেজ, প্রোফাইল বা বিজ্ঞাপনের মতো প্রতিটি রেকর্ডের মালিক একজন হলে নিজস্ব API ছাড়াই আপনার ওয়েবসাইট ও React Native অ্যাপ থেকে ব্যবহারকারীরা নিজেদের রেকর্ড তৈরি, সম্পাদনা ও মুছতে পারেন।

Intlayer ব্যবহারকারীদের লগইন করায় না। এটি আপনার অথেন্টিকেশন প্রোভাইডারের দেওয়া টোকেন যাচাই করে। `RS256`, `ES256` বা `EdDSA` দিয়ে JWT সাইন করে এবং পাবলিক কী প্রকাশ করে এমন যেকোনো প্রোভাইডার চলে। যেমন `jwt` প্লাগইনসহ Better Auth, Clerk, Firebase Auth, Supabase Auth বা Auth0। টোকেনের `sub` হলো ব্যবহারকারীর আইডি।

<Steps>
<Step number={1} title="অথেন্টিকেশন প্রোভাইডার যুক্ত করুন">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` ও `audience` টোকেনের সঙ্গে হুবহু মিলতে হবে। প্রোভাইডার বদলানোর সুবিধার জন্য `jwt` অ্যারেও গ্রহণ করে।

</Step>
<Step number={2} title="প্রতিটি রেকর্ডের মালিক নির্ধারণ করুন">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` একটি ইনডেক্স করা `z.string()` ফিল্ড যাতে ব্যবহারকারীর আইডি থাকে।
- `writableFields`-এ ব্যবহারকারীর লেখার অনুমতি থাকা ফিল্ডগুলো থাকে। অন্য ফিল্ডগুলোতে (`ownerId` ও `status`) শুধু সার্ভার লিখতে পারে, যেমন পর্যালোচনার পর রেস্তোরাঁ প্রকাশকারী `mutation` দিয়ে।

</Step>
<Step number={3} title="ব্যবহারকারীর টোকেন ক্লায়েন্টকে দিন">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

ক্লায়েন্ট মেয়াদ শেষ হওয়া পর্যন্ত টোকেন রাখে। অ্যাক্সেস কীতে সব অনুমতি থাকায় সার্ভার `auth` উপেক্ষা করে।

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- রেকর্ড যোগের সময় টোকেন থেকে `ownerId` নির্ধারিত হয় এবং আর বদলায় না।
- অন্য ব্যবহারকারীর রেকর্ডে যেকোনো অপারেশন `RECORD_NOT_FOUND` ফেরত দেয়।
- `writableFields`-এর বাইরে কোনো ফিল্ডে লিখলে `PERMISSION_DENIED` ত্রুটি হয়।
- পাবলিক রিডের সময় `where` ও `orderBy` শুধু পাবলিক ফিল্ড ব্যবহার করতে পারে।
- অথেন্টিকেশন প্রোভাইডার বন্ধ থাকলেও আগে ইস্যু করা টোকেন মেয়াদ শেষ হওয়া পর্যন্ত চলে।

## বহুভাষিক ফিল্ড ও Auto Fill

ডিফল্টভাবে সব লোকেলের জন্য ফিল্ডের মান এক। প্রতি লোকেলে আলাদা মান রাখতে ও Auto Fill দিয়ে অনুবাদ করাতে ফিল্ডটি `translatable()` দিয়ে ঘিরুন। স্লাগ, দাম ও তারিখ AI-তে যায় না, তাই এগুলোর জন্য AI ক্রেডিট লাগে না।

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()`-এর অপশন                          | কাজ                                        |
| ------------------------------------------------- | ----------------------------------------- |
| `format` হিসেবে `'text'`, `'markdown'` বা `'html'` | Studio-এর এডিটর ও AI-কে দেওয়া নির্দেশ       |
| `autoFill: false`                                 | প্রতি লোকেলে শুধু হাতে লেখা মান, যেমন স্থানীয় স্লাগ |

`locale` দিলে অনুবাদযোগ্য ফিল্ডের টাইপ `string`। না দিলে প্রতি লোকেলের জন্য একটি করে মানসহ অবজেক্ট পাওয়া যায়।

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale` দিয়ে লেখা স্ট্রিংটি মূল মান। টেবিলে `autoFill` চালু থাকলে কয়েক সেকেন্ডের মধ্যে অন্য লোকেলে অনুবাদ হয়।
- অন্য লোকেলে লেখা মান হাতে করা অনুবাদ। টেবিলে `overwriteManual: true` সেট না থাকলে Auto Fill তা বদলায় না।
- মূল লেখা বদলালে Auto Fill নিজের অনুবাদ আবার করে আর হাতে করা অনুবাদগুলো `stale` হিসেবে চিহ্নিত হয়।
- `locale` দিয়ে পড়লে বিকল্প হিসেবে প্রথমে `fallbackLocale`, তারপর ডিফল্ট লোকেল এবং শেষে মূল লোকেল ব্যবহৃত হয়।

`withTranslationStatus: true` দিলে `_translation`-এ প্রতিটি অনুবাদযোগ্য ফিল্ডের অবস্থা পাওয়া যায়। তা হতে পারে `source`, `manual`, `auto`, `pending`, `stale` (মূল লেখা পরে বদলেছে), `failed` বা `missing`।

## সম্পর্ক

`id('table')` একই বা অন্য টেবিলের একটি রেকর্ডকে নির্দেশ করে। প্রতিবার লেখার সময় সেই রেকর্ড আছে কি না যাচাই হয়।

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
  }),
},
database: {
  tables: {
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

যে রেকর্ডকে নির্দেশ করা হয়েছে সেটি মুছলে `onDelete` প্রযোজ্য হয়।

| `onDelete`           | কাজ                                          |
| -------------------- | ------------------------------------------- |
| `'restrict'` (ডিফল্ট) | অন্য কোনো রেকর্ড এটি নির্দেশ করলে মুছতে পারবেন না |
| `'cascade'`          | এটিকে নির্দেশ করা রেকর্ডও মুছে যায়               |
| `'unlink'`           | ঐচ্ছিক ফিল্ডটি বা অ্যারে থেকে আইডিটি সরানো হয়     |

`include` একই রিকোয়েস্টে একই লোকেল ও সংস্করণে সম্পর্কগুলো লোড করে।

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- বিপরীত সম্পর্কে `{ items, cursor }` আকারে একটি পৃষ্ঠা পাওয়া যায় `get` দিয়ে। `{ count: true }` দিলে `list`-এ সংখ্যা পাওয়া যায়।
- প্রতি রিকোয়েস্টে সর্বোচ্চ ৫টি সম্পর্ক, ২ স্তর গভীর।
- ব্রাউজারে যুক্ত টেবিলও পড়ার অনুমতি থাকতে হয় (`publicRead` বা `owner`)।

## রেকর্ডের সংস্করণ

[ডিকশনারির সংস্করণ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/variants.md)-এর মতো রেকর্ডেরও এমন সংস্করণ থাকতে পারে যা কয়েকটি ফিল্ডের মান বদলায়। মূল ব্যবহার শিরোনাম বা বিবরণের A/B পরীক্ষা।

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- সংস্করণটি শুধু পরিবর্তিত ফিল্ডগুলো রাখে। বাকিগুলো মূল রেকর্ড থেকে আসে।
- চাওয়া সংস্করণ না থাকলে মূল রেকর্ড ফেরত আসে।
- `variant` অবজেক্ট (`{ tenant: 'school1' }`) বা অগ্রাধিকারের তালিকাও (`['black_friday', 'short_title']`) গ্রহণ করে।
- `createDB({ variant: { blogPost: 'short_title' } })` প্রতিবার পড়ার জন্য ডিফল্ট সংস্করণ ঠিক করে।

পরীক্ষা শেষ করতে `promoteVariant(postId, 'short_title')` দিয়ে বিজয়ী সংস্করণ রাখুন বা `deleteVariant` দিয়ে তা বাদ দিন।

## query ও mutation ফাংশন

`query` ও `mutation` সার্ভার লজিককে এমন আর্গুমেন্টসহ আবৃত করে যা Zod যাচাই করে।

```ts fileName="db/blog/mutations.ts"
import { mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db }, { postId, body }) =>
    db.comment.insert({ postId, body }),
});

// On the server: an API route, a loader, a server action
await addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- হ্যান্ডলার `{ db, locale, request }` পায়। নিজের সেশন যাচাই করতে কলের অপশনে `request` দিন।
- `query`-এর হ্যান্ডলার এমন ক্লায়েন্ট পায় যা লিখতে পারে না।
- অ্যাটমিক রাইটের জন্য `db.batch` ব্যবহার করুন।
- ফাইলগুলো কেবল সার্ভার কোড থেকে ইমপোর্ট করুন। ব্রাউজারে `query` বা `mutation` সংজ্ঞায়িত করলে ফাইল লোডের সঙ্গে সঙ্গে `SERVER_ONLY` ত্রুটি হয়, যাতে অজান্তে হ্যান্ডলার ক্লায়েন্টে না পৌঁছায়।

## স্কিমা পরিবর্তন ও মাইগ্রেশন

`intlayer config push` প্রতিটি টেবিলকে আগে পুশ করা সংস্করণের সঙ্গে তুলনা করে।

- নতুন টেবিল, নতুন ঐচ্ছিক ফিল্ড, `default` থাকা ফিল্ড ও শিথিল করা শর্ত সরাসরি প্রয়োগ হয়।
- ফিল্ড `translatable` হলে আগের মানটি ডিফল্ট লোকেলের মান হিসেবে থাকে।
- সরিয়ে দেওয়া টেবিল আর্কাইভ করা হয়, কখনও মোছা হয় না।
- অন্য পরিবর্তন যেমন নতুন বাধ্যতামূলক ফিল্ড বা টাইপ বদল কেবল তখনই প্রয়োগ হয় যখন সব রেকর্ড বৈধ থাকে। নইলে পুশের সময় মাইগ্রেশন চাওয়া হয়।

মাইগ্রেশনের ফাইল `db/migrations`-এ রেখে কোডের সঙ্গে কমিট করুন।

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

ধাপগুলো হলো `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`। নিজস্ব কোড দরকার হলে `up: (record) => newRecord` ফাংশন লিখে `steps`-এর বদলে ব্যবহার করুন।

## সাধারণ প্রশ্ন

<FAQ>

<Question title="টেবিল কোথায় থাকে? নিজের ডেটাবেস ব্যবহার করতে পারি?">

Intlayer ব্যাকএন্ড এগুলো Intlayer ক্লাউডে রাখে অথবা [নিজে Intlayer হোস্ট করলে](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md) আপনার সার্ভারে রাখে। নিজের SQL ডেটাবেস (PostgreSQL, MySQL, SQLite) যুক্ত করার সুবিধা দেওয়ার পরিকল্পনা আছে।

</Question>
<Question title="অনুবাদের খরচ কত?">

Auto Fill আপনার প্ল্যানের AI ক্রেডিট ব্যবহার করে। শুধু `translatable()` দিয়ে ঘেরা ফিল্ড AI-তে যায়। স্লাগ, দাম ও তারিখের খরচ নেই। খরচ কমাতে `autoFill: { locales }` দিয়ে লক্ষ্য লোকেল সীমিত করুন বা হাতে অনূদিত ফিল্ডে `autoFill: false` দিন। নিজে হোস্ট করলে আপনার AI কী ব্যবহৃত হয়।

</Question>
<Question title="কত ডেটা রাখতে পারি?">

কোটা প্ল্যান অনুযায়ী নির্ধারিত এবং প্রতিষ্ঠানের সব প্রোজেক্ট ও এনভায়রনমেন্টে ভাগাভাগি হয়। বিনামূল্যের প্ল্যানে 100 MB, Premium-এ 500 MB আর Enterprise ও নিজে হোস্ট করা ইনস্ট্যান্সে সীমা নেই। 10 KB নিবন্ধ ৫ ভাষায় প্রায় 50 KB লাগে। তাই 100 MB-তে প্রায় ২,০০০ নিবন্ধ ধরে।

</Question>
<Question title="Intlayer কি ব্যবহারকারীদের লগইন করায়?">

না। আপনার অথেন্টিকেশন প্রোভাইডার লগইন করায় এবং Intlayer তার দেওয়া টোকেন যাচাই করে। [ব্যবহারকারীর নিজস্ব রেকর্ড](#ব্যবহারকারীর-নিজস্ব-রেকর্ড) দেখুন।

</Question>
<Question title="একাধিক ব্যবহারকারী কি একই রেকর্ড সম্পাদনা করতে পারেন?">

ব্রাউজার থেকে নয়, কারণ মালিক একজন। যৌথ সম্পাদনা, কোটা বা অন্য নিয়মের জন্য `mutation` লিখে সার্ভার থেকে কল করুন। সেখানে অ্যাক্সেস কী সব রেকর্ডে লিখতে পারে।

</Question>
<Question title="প্রকাশের আগে ব্যবহারকারীর লেখা কীভাবে যাচাই করব?">

`status` ফিল্ডটি `writableFields` থেকে বাদ দিয়ে তার ভিত্তিতে `publicRead` ফিল্টার করুন, যেমন [রেস্তোরাঁর উদাহরণে](#ব্যবহারকারীর-নিজস্ব-রেকর্ড)। সার্ভার `status: 'published'` সেট না করা পর্যন্ত নতুন রেকর্ড দর্শকদের কাছে গোপন থাকে।

</Question>
<Question title="সম্পর্কিত টেবিলের ফিল্ড দিয়ে ফিল্টার করা যায়?">

না। দুবার পড়ুন। প্রথমে সম্পর্কিত টেবিল থেকে আইডি নিন, তারপর `in` দিয়ে ফিল্টার করুন।

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="রিয়েল-টাইম আপডেট, ফুল-টেক্সট সার্চ ও অ্যাগ্রিগেশন আছে কি?">

না। `contains` বড় ও ছোট হাতের অক্ষরের পার্থক্য ছাড়াই সাবস্ট্রিং খোঁজে এবং `{ count: true }` বিপরীত সম্পর্কের রেকর্ড গোনে।

</Question>
<Question title="রিকোয়েস্টের সীমা কত?">

- প্রতি পৃষ্ঠায় ১০০ রেকর্ড, ডিফল্ট ২০।
- প্রতি ব্যাচে ৫০০ অপারেশন।
- প্রতি রিকোয়েস্টে ৫টি সম্পর্ক, ২ স্তর গভীর।

</Question>
<Question title="@intlayer/db কি ব্রাউজার বান্ডল ভারী করে?">

সামান্য। gzip করার পর ব্রাউজার ক্লায়েন্ট 3 KB-এর কম। `createEndUserAuth` ব্যবহার করলে লেখার কোড কেবল প্রথমবার লেখার সময় ডাউনলোড হয়।

</Question>

</FAQ>
