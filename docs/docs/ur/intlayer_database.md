---
createdAt: 2026-12-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Database میں AI سے ترجمہ شدہ کثیر لسانی ٹیبلز"
description: "مصنوعات، مضامین اور صارفین کا مواد Zod میں متعین ٹائپ والی ٹیبلز میں رکھیں۔ Auto Fill کثیر لسانی فیلڈز کا ترجمہ کرتا ہے اور ہر صارف براؤزر یا React Native ایپ سے اپنے ریکارڈ میں ترمیم کر سکتا ہے۔"
keywords:
  - ڈیٹابیس
  - کثیر لسانی ڈیٹابیس
  - قابل ترجمہ فیلڈز
  - Auto Fill
  - صارفین کے اپنے ریکارڈ
  - A/B ٹیسٹنگ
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
    changes: "ابتدائی ورژن"
author: aymericzip
---

# Intlayer Database

Intlayer Database آپ کی ایپ کا ڈیٹا، مثلاً مصنوعات، مضامین اور ریستورانوں کے صفحات، متعین ٹائپ والی ٹیبلز میں رکھتا ہے۔ [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md) کثیر لسانی فیلڈز کا ترجمہ کرتا ہے۔ `intlayer.config.ts` میں Zod سے ٹیبلز کی تعریف کریں، `@intlayer/db` کلائنٹ کے ذریعے ڈیٹا پڑھیں اور لکھیں اور [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) میں اس کی تدوین کریں۔

> Intlayer Database ابھی پیش منظر کے مرحلے میں ہے۔ `@intlayer/db` اب تک npm پر شائع نہیں ہوا اور اس کا API بدل سکتا ہے۔

## فہرست مضامین

<TOC />

## Intlayer Database کیوں استعمال کریں؟

<AccordionGroup>
<Accordion header="مواد اور ڈیٹا ایک جگہ">

آپ انٹرفیس کا متن کوڈ میں [ڈکشنریوں](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) کی شکل میں لکھتے ہیں۔ مصنوعات، مضامین اور صارفین کی پوسٹس روز بدلتی ہیں اس لیے انہیں کوڈ میں رکھنا مناسب نہیں۔ عموماً یہ کسی دوسرے Studio یا آپ کے اپنے ڈیٹابیس میں ہوتی ہیں جہاں ترجمے کا طریقہ بھی الگ ہوتا ہے۔

Intlayer Database میں دونوں ایک ہی پروجیکٹ کے لوکیل، Studio، Auto Fill اور رسائی کی کلید استعمال کرتے ہیں۔

</Accordion>
<Accordion header="خودکار ترجمہ">

ایک زبان میں ریکارڈ لکھیں تو چند سیکنڈ بعد Auto Fill اس کی کثیر لسانی فیلڈز کو پروجیکٹ کے باقی لوکیلز میں ترجمہ کر دیتا ہے۔ ترجمے کا API کال نہیں کرنا پڑتا۔ آپ کے اپنے ترجمے محفوظ رہتے ہیں اور اصل متن بدلنے پر دوبارہ ترجمہ ہوتا ہے۔

</Accordion>
<Accordion header="استعمال کی مثالیں">

- دکاندار مصنوعات کی تفصیل فرانسیسی میں لکھتا ہے اور گاہک اسے انگریزی، ہسپانوی یا جرمن میں پڑھتے ہیں۔
- Reddit جیسے فورم پر ہر پوسٹ اور تبصرہ قاری کی زبان میں دکھائی دیتا ہے۔
- مدیر مضامین اور لینڈنگ پیجز ایک زبان میں لکھ کر سبھی لوکیلز میں شائع کرتے ہیں۔
- صارفین آپ کی ویب سائٹ یا React Native ایپ سے ریستورانوں کے پروفائل، کرایے کے اشتہارات یا ملازمت کی پیشکشیں بناتے ہیں ([صارفین کے اپنے ریکارڈ](#صارفین-کے-اپنے-ریکارڈ) دیکھیں)۔

</Accordion>
</AccordionGroup>

## ڈکشنری یا ٹیبل؟

| انتخاب                                                                                             | استعمال                                                            |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [ڈکشنری](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) | انٹرفیس کا متن جو کمپوننٹس کے ساتھ لکھا جاتا ہے                    |
| ٹیبل                                                                                               | مصنوعات، مضامین اور جائزوں کا اجتماعی اندراج، فہرست سازی اور تدوین |

ہر ریکارڈ کی ایک آئی ڈی ہوتی ہے۔ `list` نتائج کو فلٹر کرتا، ترتیب دیتا اور صفحات میں تقسیم کرتا ہے۔ ٹیبلز پڑھنے کے لیے `db.<table>` استعمال کریں، `useIntlayer` نہیں۔

## ابتدائی ترتیب

<Steps>
<Step number={1} title="پیکیج انسٹال کریں">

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
<Step number={2} title="ٹیبلز کی تعریف کریں">

ڈیٹا کی ساخت `schemas` میں رکھیں۔ `database.tables` میں طے کریں کہ کن اسکیموں سے ٹیبلز بنیں گی اور ان کے اختیارات کیا ہوں گے۔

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
<Step number={3} title="رسائی کی کلید مقرر کریں">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) میں رسائی کی کلید بنائیں اور اسے اپنی `.env` فائل میں شامل کریں۔

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

خفیہ کلید سرور پر رہتی ہے۔ براؤزر کو صرف عوامی `clientId` ملتا ہے۔

</Step>
<Step number={4} title="ٹیبلز پش کریں">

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

تبدیلیاں لاگو کیے بغیر دیکھنے کے لیے `--dry-run` شامل کریں۔ Studio کے ہر ماحول کی اپنی ٹیبلز اور اپنا ڈیٹا ہے۔

</Step>
<Step number={5} title="کلائنٹ بنائیں">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

سرور، براؤزر اور React Native میں یہ فائل امپورٹ کریں۔ `db.<table>` کی ٹائپ آپ کی کنفیگریشن سے اخذ ہوتی ہے۔

</Step>
</Steps>

## ٹیبلز کی تعریف

- ٹیبل کا نام `schemas` میں اس کی کلید ہے۔ ابتدا میں ایک حرف اور پھر زیادہ سے زیادہ 63 حروف، ہندسے یا `_` ہو سکتے ہیں۔
- ٹیبل کے اسکیما کی جڑ `z.object` ہے۔ فیلڈ کے نام کی ابتدا `_` سے نہیں ہو سکتی اور اس میں `.` یا `$` نہیں ہو سکتا۔
- دستیاب ٹائپس میں `string`، `number`، `boolean`، `date`، `enum`، `literal`، `array`، نیسٹڈ `object`، `optional`، `nullable`، `default` کے علاوہ `id()` اور `translatable()` شامل ہیں۔
- `refine` اور `transform` کی جانچ صرف کلائنٹ کرتا ہے، بیک اینڈ نہیں۔
- ترجمہ کرنے والے AI کو سیاق و سباق دینے کے لیے اسکیما یا فیلڈ میں `.describe('…')` شامل کریں۔

`database.tables` میں ٹیبل کے اختیارات

| اختیار       | ڈیفالٹ    | اثر                                                                                                                                                                |
| ------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | کوئی نہیں | `['price']` یا `{ fields: ['slug'], unique: true }`۔ قابل ترجمہ فیلڈ کا منفرد انڈیکس ہر لوکیل پر الگ لاگو ہوتا ہے۔                                                  |
| `autoFill`   | `false`   | ہر بار لکھنے کے بعد کثیر لسانی فیلڈز کا ترجمہ کرتا ہے۔ `{ locales, mode, overwriteManual }` قبول کرتا ہے جہاں `mode` کی قدر `'complete'` یا `'review'` ہو سکتی ہے۔ |
| `publicRead` | `false`   | `true` سے براؤزر ٹیبل پڑھ سکتا ہے۔ `{ where, fields }` دکھائی دینے والے ریکارڈ اور فیلڈز محدود کرتا ہے۔ [صارفین کے اپنے ریکارڈ](#صارفین-کے-اپنے-ریکارڈ) دیکھیں۔    |
| `owner`      | کوئی نہیں | ہر صارف کو براؤزر سے اپنے ریکارڈ میں ترمیم کی اجازت دیتا ہے۔ [صارفین کے اپنے ریکارڈ](#صارفین-کے-اپنے-ریکارڈ) دیکھیں۔                                               |
| `relations`  | کوئی نہیں | نام والے تعلقات جنہیں `include` لوڈ کر سکتا ہے۔ [تعلقات](#تعلقات) دیکھیں۔                                                                                          |
| `variants`   | `false`   | ریکارڈ کے مختلف ورژن رکھنے دیتا ہے۔ [ریکارڈ کے ورژن](#ریکارڈ-کے-ورژن) دیکھیں۔                                                                                      |

## ریکارڈ پڑھنا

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

- `select` صرف درج شدہ فیلڈز لوٹاتا ہے اور نتیجے کی ٹائپ اسی مناسبت سے بدل جاتی ہے۔
- `limit` کی ڈیفالٹ قدر 20 اور زیادہ سے زیادہ 100 ہے۔ آخری صفحے پر `cursor` کی قدر `null` ہے۔
- ہر ریکارڈ میں `_id`، `_createdAt` اور `_updatedAt` ہوتے ہیں۔

فلٹر آپریٹرز میں `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (بڑے اور چھوٹے حروف کا فرق نہیں)، `has` (ارے میں قدر موجود ہے)، `and` اور `or` شامل ہیں۔

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL پیرامیٹر جیسی ناقابل اعتماد اسٹرنگ کو آئی ڈی میں بدلنے کے لیے `normalizeId` استعمال کریں۔ کمپوننٹس میں ریکارڈ کی ٹائپ مقرر کرنے کے لیے `TableRecord` استعمال کریں۔

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## ریکارڈ لکھنا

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

- `insertMany` ایک ہی درخواست میں متعدد ریکارڈ شامل کرتا ہے۔
- `update` تازہ ریکارڈ لوٹاتا ہے۔ اگر اس دوران کسی اور نے ریکارڈ بدلا ہو تو اپ ڈیٹ روکنے کے لیے `expectedUpdatedAt` دیں۔

`db.batch` ایک ٹرانزیکشن میں زیادہ سے زیادہ 500 مرتبہ لکھ سکتا ہے۔ نئے اندراج کی `id` اسی بیچ کے بعد والے آپریشنز استعمال کر سکتے ہیں۔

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

## سرور اور براؤزر

`createDB()` کا API ہر جگہ ایک ہے۔ دستیاب کارروائیوں کا انحصار اس پر ہے کہ یہ کہاں چلتا ہے۔

|                           | سرور (Node، Bun، ایج، سرور کمپوننٹس) | براؤزر اور React Native                               |
| ------------------------- | ------------------------------------ | ----------------------------------------------------- |
| پڑھنا                     | سبھی ٹیبلز                           | `publicRead` والی ٹیبلز اور لاگ ان صارف کے اپنے ریکارڈ |
| لکھنا                     | سبھی ٹیبلز                           | `owner` والی ٹیبلز میں لاگ ان صارف کے اپنے ریکارڈ      |
| ورژن، `query`، `mutation` | ہاں                                  | نہیں، `SERVER_ONLY` کی خرابی آتی ہے                   |

براؤزر سے لکھنے کی باقی کوششیں درخواست بھیجنے سے پہلے ہی `SERVER_ONLY` کے ساتھ ناکام ہو جاتی ہیں۔ سرور پر رینڈر کرتے وقت نجی ٹیبلز کو لوڈر، سرور کمپوننٹ یا API روٹ میں پڑھیں اور ڈیٹا بطور props دیں۔

`createDB` کے اختیارات

| اختیار                     | اثر                                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `variant`                  | ہر بار پڑھنے کا ڈیفالٹ ورژن ([ریکارڈ کے ورژن](#ریکارڈ-کے-ورژن) دیکھیں)                              |
| `schemas`                  | آپ کے Zod اسکیمے۔ لکھنے سے پہلے مقامی طور پر `refine` اور `transform` سمیت جانچ ہوتی ہے             |
| `auth`                     | `createEndUserAuth()` سے ملا ہوا لاگ ان صارف ([صارفین کے اپنے ریکارڈ](#صارفین-کے-اپنے-ریکارڈ) دیکھیں) |
| `backendURL`               | بیک اینڈ کا URL، ڈیفالٹ `cms.backendURL`                                                            |
| `clientId`، `clientSecret` | رسائی کی کلید، ڈیفالٹ `auth.clientId` اور `INTLAYER_CLIENT_SECRET`                                  |

## صارفین کے اپنے ریکارڈ

جب ہر ریکارڈ کا ایک مالک ہو، مثلاً ریستوران کا صفحہ، پروفائل یا اشتہار، تو صارفین آپ کی ویب سائٹ اور React Native ایپ سے اپنے ریکارڈ بنا، بدل اور مٹا سکتے ہیں۔ آپ کو اپنا API بنانے کی ضرورت نہیں۔

Intlayer صارفین کو لاگ ان نہیں کراتا۔ یہ آپ کے تصدیقی فراہم کنندہ کا جاری کردہ ٹوکن جانچتا ہے۔ کوئی بھی فراہم کنندہ استعمال کریں جو `RS256`، `ES256` یا `EdDSA` سے JWT پر دستخط کرے اور اپنی عوامی کلیدیں شائع کرے، مثلاً `jwt` پلگ ان کے ساتھ Better Auth، Clerk، Firebase Auth، Supabase Auth یا Auth0۔ ٹوکن کا `sub` صارف کی آئی ڈی ہے۔

<Steps>
<Step number={1} title="تصدیقی فراہم کنندہ جوڑیں">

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

`issuer` اور `audience` کی قدریں ٹوکن سے بالکل ملنی چاہییں۔ ایک فراہم کنندہ سے دوسرے پر جانے کے لیے `jwt` ارے بھی قبول کرتا ہے۔

</Step>
<Step number={2} title="ہر ریکارڈ کا مالک مقرر کریں">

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

- `field` ایک انڈیکس شدہ `z.string()` فیلڈ ہے جس میں صارف کی آئی ڈی ہوتی ہے۔
- `writableFields` میں وہ فیلڈز درج ہیں جن میں صارف لکھ سکتے ہیں۔ باقی فیلڈز (`ownerId` اور `status`) میں صرف سرور لکھتا ہے، مثلاً ایسی `mutation` سے جو جائزے کے بعد ریستوران کا صفحہ شائع کرے۔

</Step>
<Step number={3} title="صارف کا ٹوکن کلائنٹ کو دیں">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

کلائنٹ ٹوکن کو میعاد ختم ہونے تک رکھتا ہے۔ سرور `auth` کو نظرانداز کرتا ہے کیونکہ رسائی کی کلید کے پاس پہلے ہی تمام اختیارات ہیں۔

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

- اندراج کے وقت `ownerId` ٹوکن سے مقرر ہوتا ہے اور کبھی نہیں بدلتا۔
- کسی دوسرے صارف کے ریکارڈ پر ہر کارروائی `RECORD_NOT_FOUND` لوٹاتی ہے۔
- `writableFields` سے باہر کسی فیلڈ میں لکھنے پر `PERMISSION_DENIED` کی خرابی آتی ہے۔
- عوامی طور پر پڑھتے وقت `where` اور `orderBy` صرف عوامی فیلڈز استعمال کر سکتے ہیں۔
- تصدیقی فراہم کنندہ بند ہو جائے تو پہلے سے جاری ٹوکن میعاد ختم ہونے تک کام کرتے ہیں۔

## کثیر لسانی فیلڈز اور Auto Fill

ڈیفالٹ طور پر ہر فیلڈ کی قدر تمام لوکیلز کے لیے ایک ہے۔ ہر لوکیل کی الگ قدر رکھنے اور Auto Fill سے ترجمہ کرانے کے لیے فیلڈ کو `translatable()` میں رکھیں۔ سلگ، قیمتیں اور تاریخیں AI کو نہیں بھیجی جاتیں اور ان پر AI کریڈٹ خرچ نہیں ہوتے۔

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` کا اختیار                      | اثر                                                       |
| ----------------------------------------------- | --------------------------------------------------------- |
| `format` میں `'text'`، `'markdown'` یا `'html'` | Studio میں استعمال ہونے والا ایڈیٹر اور AI کو دی گئی ہدایت |
| `autoFill: false`                               | ہر لوکیل کی صرف ہاتھ سے لکھی قدر، مثلاً مقامی سلگ           |

`locale` دینے پر قابل ترجمہ فیلڈ کی ٹائپ `string` ہوتی ہے۔ اس کے بغیر ہر لوکیل کی الگ قدر والا آبجیکٹ ملتا ہے۔

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale` کے ساتھ لکھی اسٹرنگ اصل قدر ہے۔ ٹیبل پر `autoFill` فعال ہو تو چند سیکنڈ بعد باقی لوکیلز میں ترجمہ ہو جاتا ہے۔
- دوسرے لوکیل میں لکھی قدر دستی ترجمہ ہے۔ Auto Fill اسے صرف تب بدلتا ہے جب ٹیبل پر `overwriteManual: true` مقرر ہو۔
- اصل متن بدلنے پر Auto Fill اپنے ترجمے دوبارہ کرتا ہے اور دستی ترجموں پر `stale` کا نشان لگتا ہے۔
- `locale` سے پڑھتے وقت متبادل کے طور پر پہلے `fallbackLocale`، پھر ڈیفالٹ لوکیل اور آخر میں اصل لوکیل استعمال ہوتا ہے۔

`withTranslationStatus: true` دیں تو `_translation` میں ہر قابل ترجمہ فیلڈ کی حالت ملتی ہے۔ یہ `source`، `manual`، `auto`، `pending`، `stale` (اصل متن بعد میں بدل گیا)، `failed` یا `missing` ہو سکتی ہے۔

## تعلقات

`id('table')` اسی یا کسی دوسری ٹیبل کے ریکارڈ کا حوالہ بناتا ہے۔ ہر بار لکھتے وقت اس ریکارڈ کی موجودگی کی جانچ ہوتی ہے۔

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

جس ریکارڈ کا حوالہ دیا گیا ہے اسے مٹاتے وقت `onDelete` لاگو ہوتا ہے۔

| `onDelete`            | اثر                                                            |
| --------------------- | -------------------------------------------------------------- |
| `'restrict'` (ڈیفالٹ) | جب تک کوئی ریکارڈ اس کا حوالہ دے رہا ہو اسے مٹایا نہیں جا سکتا |
| `'cascade'`           | اس کا حوالہ دینے والے ریکارڈ بھی مٹ جاتے ہیں                   |
| `'unlink'`            | اختیاری فیلڈ ہٹ جاتی ہے یا ارے سے آئی ڈی نکال دی جاتی ہے       |

`include` ایک ہی درخواست میں اسی لوکیل اور ورژن کے ساتھ تعلقات لوڈ کرتا ہے۔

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

- الٹے تعلق میں `{ items, cursor }` کی شکل کا صفحہ `get` سے ملتا ہے اور `{ count: true }` دینے پر `list` میں تعداد ملتی ہے۔
- ہر درخواست میں زیادہ سے زیادہ 5 تعلقات، 2 سطحوں تک۔
- براؤزر میں شامل ٹیبل کو بھی پڑھنے کی اجازت ہونی چاہیے (`publicRead` یا `owner`)۔

## ریکارڈ کے ورژن

[ڈکشنری کے ورژن](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/variants.md) کی طرح ریکارڈ کے بھی ایسے ورژن ہو سکتے ہیں جو چند فیلڈز بدل دیں۔ بنیادی استعمال عنوان یا تفصیل کا A/B ٹیسٹ ہے۔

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

- ورژن صرف بدلی ہوئی فیلڈز محفوظ کرتا ہے۔ باقی اصل ریکارڈ سے آتی ہیں۔
- مطلوبہ ورژن نہ ہو تو اصل ریکارڈ ملتا ہے۔
- `variant` آبجیکٹ (`{ tenant: 'school1' }`) یا ترجیحات کی ترتیب (`['black_friday', 'short_title']`) بھی قبول کرتا ہے۔
- `createDB({ variant: { blogPost: 'short_title' } })` ہر بار پڑھنے کے لیے ڈیفالٹ ورژن مقرر کرتا ہے۔

ٹیسٹ ختم کرنے کے لیے کامیاب ورژن `promoteVariant(postId, 'short_title')` سے رکھیں یا `deleteVariant` سے ہٹا دیں۔

## query اور mutation فنکشن

`query` اور `mutation` سرور کی منطق کو ایسے آرگیومنٹس کے ساتھ سمیٹتے ہیں جن کی جانچ Zod کرتا ہے۔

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

- ہینڈلر کو `{ db, locale, request }` ملتا ہے۔ اپنا سیشن جانچنے کے لیے کال کے اختیارات میں `request` دیں۔
- `query` کے ہینڈلر کو ایسا کلائنٹ ملتا ہے جو لکھ نہیں سکتا۔
- اٹامک رائٹس کے لیے `db.batch` استعمال کریں۔
- یہ فائلیں صرف سرور کوڈ سے امپورٹ کریں۔ براؤزر میں `query` یا `mutation` کی تعریف فائل لوڈ ہوتے ہی `SERVER_ONLY` کے ساتھ ناکام ہوتی ہے تاکہ ہینڈلر انجانے میں کلائنٹ تک نہ پہنچے۔

## اسکیما کی تبدیلیاں اور مائیگریشن

`intlayer config push` ہر ٹیبل کا موازنہ اس کے پہلے پش کیے گئے ورژن سے کرتا ہے۔

- نئی ٹیبلز، نئی اختیاری فیلڈز، `default` والی فیلڈز اور پابندیوں میں نرمی براہ راست لاگو ہوتی ہیں۔
- فیلڈ `translatable` بن جائے تو اس کی موجودہ قدر ڈیفالٹ لوکیل کی قدر رہتی ہے۔
- ہٹائی گئی ٹیبلز آرکائیو ہوتی ہیں، کبھی مٹائی نہیں جاتیں۔
- دوسری تبدیلیاں، مثلاً نئی لازمی فیلڈ یا ٹائپ کی تبدیلی، صرف تب لاگو ہوتی ہیں جب تمام ریکارڈ اب بھی درست ہوں۔ ورنہ پش کے وقت مائیگریشن درکار ہوتی ہے۔

مائیگریشن کی فائلیں `db/migrations` میں رکھ کر کوڈ کے ساتھ کمٹ کریں۔

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

دستیاب مراحل `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop` ہیں۔ تبدیلی کے لیے اپنا کوڈ درکار ہو تو `up: (record) => newRecord` فنکشن لکھ کر `steps` کی جگہ استعمال کریں۔

## عام سوالات

<FAQ>

<Question title="ٹیبلز کہاں محفوظ ہوتی ہیں؟ کیا میں اپنا ڈیٹابیس استعمال کر سکتا ہوں؟">

Intlayer کا بیک اینڈ انہیں Intlayer کلاؤڈ میں یا [خود Intlayer ہوسٹ کرنے پر](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md) آپ کے اپنے سرور پر محفوظ کرتا ہے۔ اپنا SQL ڈیٹابیس (PostgreSQL، MySQL، SQLite) جوڑنے کی سہولت منصوبے میں شامل ہے۔

</Question>
<Question title="ترجمے کی لاگت کیا ہے؟">

Auto Fill آپ کے پلان کے AI کریڈٹ استعمال کرتا ہے۔ صرف `translatable()` والی فیلڈز AI کو جاتی ہیں۔ سلگ، قیمتوں اور تاریخوں کا خرچ نہیں۔ لاگت کم کرنے کے لیے `autoFill: { locales }` سے ہدف لوکیلز محدود کریں یا دستی ترجمے والی فیلڈز پر `autoFill: false` مقرر کریں۔ خود ہوسٹ کرنے پر آپ کی اپنی AI کلید استعمال ہوتی ہے۔

</Question>
<Question title="کتنا ڈیٹا محفوظ کر سکتا ہوں؟">

کوٹا پلان پر منحصر ہے اور ادارے کے تمام پروجیکٹس اور ماحول میں مشترک ہے۔ مفت پلان پر 100 MB، Premium پر 500 MB اور Enterprise یا خود ہوسٹ کیے گئے انسٹینس پر کوئی حد نہیں۔ 10 KB کا مضمون 5 زبانوں میں تقریباً 50 KB لیتا ہے، اس لیے 100 MB میں لگ بھگ 2,000 مضامین آتے ہیں۔

</Question>
<Question title="کیا Intlayer صارفین کو لاگ ان کراتا ہے؟">

نہیں۔ آپ کا تصدیقی فراہم کنندہ لاگ ان کراتا ہے اور Intlayer اس کے ٹوکن جانچتا ہے۔ [صارفین کے اپنے ریکارڈ](#صارفین-کے-اپنے-ریکارڈ) دیکھیں۔

</Question>
<Question title="کیا کئی صارفین ایک ریکارڈ میں ترمیم کر سکتے ہیں؟">

براؤزر سے نہیں کیونکہ مالک ایک ہے۔ مشترکہ تدوین، کوٹے یا کسی اور قاعدے کے لیے `mutation` لکھ کر سرور سے کال کریں جہاں رسائی کی کلید ہر ریکارڈ میں لکھ سکتی ہے۔

</Question>
<Question title="اشاعت سے پہلے صارفین کا مواد کیسے جانچوں؟">

`status` فیلڈ کو `writableFields` سے باہر رکھیں اور اسی کی بنیاد پر `publicRead` فلٹر کریں جیسا کہ [ریستوران کی مثال](#صارفین-کے-اپنے-ریکارڈ) میں ہے۔ نئے ریکارڈ اس وقت تک زائرین سے پوشیدہ رہتے ہیں جب تک سرور `status: 'published'` مقرر نہ کرے۔

</Question>
<Question title="کیا متعلقہ ٹیبل کی فیلڈز سے فلٹر کر سکتا ہوں؟">

نہیں۔ دو مرتبہ پڑھیں۔ پہلے متعلقہ ٹیبل سے آئی ڈیز لیں، پھر `in` سے فلٹر کریں۔

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="کیا فوری اپ ڈیٹ، مکمل متن کی تلاش اور ایگریگیشن دستیاب ہیں؟">

نہیں۔ `contains` بڑے اور چھوٹے حروف میں فرق کیے بغیر ذیلی اسٹرنگ تلاش کرتا ہے اور `{ count: true }` الٹے تعلق کے ریکارڈ گنتا ہے۔

</Question>
<Question title="درخواستوں کی حدیں کیا ہیں؟">

- فی صفحہ 100 ریکارڈ، ڈیفالٹ 20۔
- ہر بیچ میں 500 آپریشن۔
- ہر درخواست میں 5 تعلقات، 2 سطحوں تک۔

</Question>
<Question title="کیا @intlayer/db براؤزر بنڈل کا حجم بڑھاتا ہے؟">

بہت کم۔ gzip کے بعد براؤزر کلائنٹ 3 KB سے چھوٹا ہے۔ `createEndUserAuth` کے ساتھ لکھنے کا کوڈ صرف پہلی مرتبہ لکھتے وقت ڈاؤن لوڈ ہوتا ہے۔

</Question>

</FAQ>
