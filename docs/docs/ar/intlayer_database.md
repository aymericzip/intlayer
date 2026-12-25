---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database وجداول متعددة اللغات يترجمها الذكاء الاصطناعي"
description: "خزّن المنتجات والمقالات ومحتوى المستخدمين في جداول ذات أنواع محددة تعرّفها باستخدام Zod. تترجم Auto Fill الحقول متعددة اللغات ويستطيع كل مستخدم تعديل سجلاته من المتصفح أو تطبيق React Native."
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
  - version: 9.12.0
    date: 2026-12-13
    changes: "الإصدار الأول"
author: aymericzip
---

# Intlayer Database

تخزّن Intlayer Database بيانات تطبيقك كالمنتجات والمقالات وصفحات المطاعم في جداول ذات أنواع محددة. تترجم [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md) الحقول متعددة اللغات. عرّف الجداول باستخدام Zod في `intlayer.config.ts` واقرأ بياناتها واكتبها باستخدام العميل `@intlayer/db` وعدّلها في [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

> ‏Intlayer Database في مرحلة المعاينة: الحزمة `@intlayer/db` منشورة فقط بإصدار canary ‏10.0.0 وقد تتغير واجهتها البرمجية.

## المحتويات

<TOC />

<StudioView page="database" />

## لماذا تستخدم Intlayer Database؟

<AccordionGroup>
<Accordion header="المحتوى والبيانات في مكان واحد">

تعرّف نصوص الواجهة في الكود على هيئة [قواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md). أما المنتجات والمقالات ومنشورات المستخدمين فتتغير يوميًا ولا يناسبها التخزين في الكود. عادةً ما تحتاج إلى نظام إدارة محتوى آخر أو قاعدة بيانات خاصة بمسار ترجمة مستقل.

تجمع Intlayer Database الاثنين في مشروع واحد يشتركان فيه في اللغات ونظام إدارة المحتوى وميزة Auto Fill ومفتاح الوصول.

</Accordion>
<Accordion header="ترجمة تلقائية">

اكتب سجلًا بلغة واحدة وستترجم Auto Fill حقوله متعددة اللغات إلى لغات المشروع الأخرى بعد ثوانٍ دون استدعاء واجهة ترجمة. تحافظ على ترجماتك اليدوية وتعيد الترجمة عند تغيّر المصدر.

</Accordion>
<Accordion header="أمثلة على الاستخدام">

- يكتب التاجر وصف المنتج بالفرنسية ويقرؤه العملاء بالإنجليزية أو الإسبانية أو الألمانية.
- في منتدى مثل Reddit يرى الزائر كل منشور وتعليق بلغته.
- يكتب المحررون المقالات وصفحات الهبوط بلغة واحدة وينشرونها بكل اللغات.
- ينشئ المستخدمون ملفات تعريف وإعلانات لمطاعم أو عقارات للإيجار أو وظائف من موقعك أو تطبيق React Native (راجع [سجلات المستخدمين](#سجلات-المستخدمين)).

</Accordion>
</AccordionGroup>

## قاموس أم جدول؟

| الأداة                                                                                             | الاستخدام                                                                  |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [قاموس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md) | نصوص الواجهة التي تعرّفها بجوار المكوّنات                                   |
| جدول                                                                                              | البيانات التي تنشئها وتعرضها وتعدّلها جماعيًا كالمنتجات والمقالات والمراجعات |

لكل سجل معرّف. تدعم `list` التصفية والترتيب وتقسيم النتائج إلى صفحات. استخدم `db.<table>` لقراءة الجداول بدلًا من `useIntlayer`.

## الإعداد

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
<Step number={2} title="عرّف الجداول">

ضع بُنى البيانات في `schemas` وحدد في `database.tables` المخططات التي ستصبح جداول وخياراتها.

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
<Step number={3} title="اضبط مفتاح الوصول">

أنشئ مفتاح وصول في [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) وأضفه إلى `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

يبقى السر على الخادم ولا يتلقى المتصفح سوى `clientId` العام.

</Step>
<Step number={4} title="ارفع الجداول">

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

أضف `--dry-run` لمعاينة التغييرات دون تطبيقها. لكل بيئة في نظام إدارة المحتوى جداولها وبياناتها الخاصة.

</Step>
<Step number={5} title="أنشئ العميل">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

استورد الملف على الخادم وفي المتصفح وفي React Native. تُستنتج أنواع `db.<table>` من إعداداتك.

</Step>
</Steps>

## تعريف الجداول

- اسم الجدول هو مفتاحه في `schemas`. يبدأ بحرف يتبعه حتى 63 حرفًا أو رقمًا أو علامة `_`.
- جذر مخطط الجدول هو `z.object`. لا يجوز أن يبدأ اسم الحقل بـ `_` أو يتضمن `.` أو `$`.
- تشمل الأنواع المدعومة `string` و`number` و`boolean` و`date` و`enum` و`literal` و`array` و`object` متداخلًا و`optional` و`nullable` و`default` إضافةً إلى `id()` و`translatable()`.
- لا يتحقق الخادم الخلفي من `refine` و`transform`. يقوم بذلك فقط عميل الخادم المنشأ عبر `createDB({ schemas })`.
- أضف `.describe('…')` إلى المخطط أو الحقل لتزويد الذكاء الاصطناعي بسياق الترجمة.

خيارات الجدول في `database.tables`

| الخيار       | القيمة الافتراضية | التأثير                                                                                                                                 |
| ------------ | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | لا يوجد           | `['price']` أو `{ fields: ['slug'], unique: true }`. يُطبّق شرط التفرد في فهرس الحقل القابل للترجمة لكل لغة على حدة.                      |
| `autoFill`   | `false`          | يترجم الحقول متعددة اللغات بعد كل كتابة. يقبل `{ locales, mode, overwriteManual }` حيث تكون قيمة `mode` إما `'complete'` أو `'review'`. |
| `publicRead` | `false`          | يتيح `true` للمتصفح قراءة الجدول. يحدّ `{ where, fields }` من السجلات والحقول الظاهرة. راجع [سجلات المستخدمين](#سجلات-المستخدمين).          |
| `owner`      | لا يوجد           | يتيح لكل مستخدم تعديل سجلاته من المتصفح. راجع [سجلات المستخدمين](#سجلات-المستخدمين).                                                       |
| `relations`  | لا يوجد           | علاقات مسمّاة يمكن تحميلها باستخدام `include`. راجع [العلاقات](#العلاقات).                                                                  |
| `variants`   | `false`          | يسمح بإنشاء نسخ مختلفة للسجل. راجع [نسخ السجلات](#نسخ-السجلات).                                                                           |

## قراءة السجلات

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

- تُرجع `select` الحقول المحددة فقط ويتوافق نوع النتيجة معها.
- القيمة الافتراضية لـ `limit` هي 20 والحد الأقصى 100. في الصفحة الأخيرة تكون قيمة `cursor` هي `null`.
- يتضمن كل سجل `_id` و`_createdAt` و`_updatedAt`.

عوامل التصفية هي `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (دون تمييز حالة الأحرف) و`has` (المصفوفة تحتوي على القيمة) و`and` و`or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

استخدم `normalizeId` لتحويل نص غير موثوق مثل معامل URL إلى معرّف. استخدم `TableRecord` لتحديد نوع السجل في مكوّناتك.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## كتابة السجلات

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

- تدرج `insertMany` عدة سجلات بطلب واحد.
- تُرجع `update` السجل المحدّث. مرّر `expectedUpdatedAt` لرفض التحديث إذا عدّل شخص آخر السجل في هذه الأثناء.

تنفّذ `db.batch` حتى 500 عملية كتابة في معاملة واحدة. يمكن للعمليات اللاحقة في الدفعة نفسها استخدام `id` الناتج عن الإدراج.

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

## الخادم والمتصفح

توفّر `createDB()` واجهة API نفسها في كل مكان. تعتمد العمليات المتاحة على بيئة التشغيل.

|                      | الخادم (Node وBun وبيئات الحافة ومكوّنات الخادم) | المتصفح وReact Native                                   |
| -------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| القراءة              | كل الجداول                                      | جداول `publicRead` وسجلات المستخدم المسجّل دخوله          |
| الكتابة              | كل الجداول                                      | سجلات المستخدم المسجّل دخوله في الجداول التي تضبط `owner` |
| دوال النسخ           | نعم                                             | لا، تفشل بالخطأ `SERVER_ONLY`                            |
| `functions.<name>()` | يشغّل المعالج                                    | يستدعي نقطة النهاية الخاصة بك                           |

تفشل بقية عمليات الكتابة من المتصفح بالخطأ `SERVER_ONLY` قبل إرسال أي طلب. عند التصيير على الخادم اقرأ الجداول الخاصة في loader أو مكوّن خادم أو مسار API ومرّر البيانات كخصائص للمكوّنات.

خيارات `createDB`

| الخيار                     | التأثير                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `variant`                  | النسخة الافتراضية لكل قراءة (راجع [نسخ السجلات](#نسخ-السجلات))                                         |
| `schemas`                  | مخططات zod الخاصة بك: يُتحقق من عمليات الكتابة على الخادم محليًا أولًا بما في ذلك `refine` و`transform` |
| `auth`                     | المستخدم المسجّل دخوله عبر `createEndUserAuth()` (راجع [سجلات المستخدمين](#سجلات-المستخدمين))          |
| `backendURL`               | عنوان الخادم الخلفي وقيمته الافتراضية `studio.backendURL`                                            |
| `clientId` و`clientSecret` | مفتاح الوصول وقيمتاه الافتراضيتان `auth.clientId` و`INTLAYER_CLIENT_SECRET`                          |

## سجلات المستخدمين

عندما يكون لكل سجل مالك واحد، كصفحة مطعم أو ملف شخصي أو إعلان، يمكن لموقعك وتطبيق React Native السماح للمستخدمين بإنشاء سجلاتهم وتعديلها وحذفها دون بناء API خاص بك.

لا تتولى Intlayer تسجيل الدخول. تتحقق من الرمز الذي يصدره مزوّد المصادقة لديك. يمكنك استخدام أي مزوّد يوقّع رموز JWT باستخدام `RS256` أو `ES256` أو `EdDSA` وينشر مفاتيحه العامة، مثل Better Auth مع إضافة `jwt` أو Clerk أو Firebase Auth أو Supabase Auth أو Auth0. يمثّل `sub` في الرمز معرّف المستخدم.

<Steps>
<Step number={1} title="اربط مزوّد المصادقة">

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

يجب أن يطابق `issuer` و`audience` قيم الرموز تمامًا. يقبل `jwt` أيضًا مصفوفة للانتقال بين مزوّدين.

</Step>
<Step number={2} title="حدّد مالك كل سجل">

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

- يشير `field` إلى حقل `z.string()` مفهرس يحمل معرّف المستخدم.
- يحدّد `writableFields` الحقول التي يمكن للمستخدمين الكتابة فيها. يكتب الخادم وحده الحقول المتبقية (`ownerId` و`status`) مثلًا عبر `mutation` تنشر صفحة مطعم بعد مراجعتها.

</Step>
<Step number={3} title="مرّر رمز المستخدم إلى العميل">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

يحتفظ العميل بالرمز حتى انتهاء صلاحيته. يتجاهل الخادم `auth` لأن مفتاح الوصول يمنح جميع الصلاحيات.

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

- يُضبط `ownerId` من الرمز عند الإدراج ولا يتغير أبدًا.
- تُرجع أي عملية على سجل مستخدم آخر الخطأ `RECORD_NOT_FOUND`.
- تفشل الكتابة في حقل خارج `writableFields` بالخطأ `PERMISSION_DENIED`.
- في القراءة العامة لا يمكن لـ `where` و`orderBy` استخدام سوى الحقول العامة.
- إذا تعطل مزوّد المصادقة تظل الرموز الصادرة صالحة حتى انتهاء صلاحيتها ولمدة 24 ساعة على الأكثر.

## الحقول متعددة اللغات وميزة Auto Fill

لكل حقل افتراضيًا قيمة مشتركة بين اللغات. غلّف الحقل بـ `translatable()` لحفظ قيمة لكل لغة وترجمتها عبر Auto Fill. لا تُرسل معرّفات الروابط والأسعار والتواريخ إلى الذكاء الاصطناعي ولا تستهلك رصيدًا.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| خيار `translatable()`                               | التأثير                                                                      |
| --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `format` بقيمة `'text'` أو `'markdown'` أو `'html'` | المحرّر المستخدم في نظام إدارة المحتوى والتعليمات المقدّمة إلى الذكاء الاصطناعي |
| `autoFill: false`                                   | قيمة لكل لغة تُكتب يدويًا فقط، مثل معرّفات الروابط المترجمة                     |

عند تحديد `locale` تكون قيمة الحقل القابل للترجمة من نوع `string`. عند إغفاله تحصل على كائن بقيمة لكل لغة.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- النص المكتوب مع `locale` هو القيمة المصدر. عند تفعيل `autoFill` للجدول تُترجم القيمة إلى بقية اللغات بعد ثوانٍ.
- القيمة المكتوبة بلغة أخرى ترجمة يدوية لا تستبدلها Auto Fill إلا إذا ضُبط `overwriteManual: true` في الجدول.
- عند تغيّر المصدر تعيد Auto Fill ترجماتها وتُوسَم الترجمات اليدوية بالحالة `stale`.
- عند القراءة باستخدام `locale` يكون البديل الأول `fallbackLocale` ثم اللغة الافتراضية ثم لغة المصدر.

مرّر `withTranslationStatus: true` للحصول في `_translation` على حالة كل حقل قابل للترجمة. القيم الممكنة هي `source` و`manual` و`auto` و`pending` و`stale` (تغيّر المصدر منذ الترجمة) و`failed` و`missing`.

## العلاقات

يعرّف `id('table')` مرجعًا إلى سجل في الجدول نفسه أو في جدول آخر. تتحقق كل عملية كتابة من وجود السجل المشار إليه.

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
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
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

يسري `onDelete` عند حذف السجل المشار إليه.

| `onDelete`             | التأثير                                        |
| ---------------------- | ---------------------------------------------- |
| `'restrict'` (افتراضي) | يفشل الحذف ما دام هناك سجل يشير إليه           |
| `'cascade'`            | تُحذف السجلات التي تشير إليه أيضًا                |
| `'unlink'`             | يُزال الحقل الاختياري أو يُزال المعرّف من المصفوفة |

يحمّل `include` العلاقات في الطلب نفسه وباللغة والنسخة نفسيهما.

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

- تُرجع العلاقة العكسية صفحة `{ items, cursor }` عند استخدام `get` ويعطي `{ count: true }` عدد السجلات مع `list`.
- الحد الأقصى 5 علاقات في الطلب بعمق مستويين.
- في المتصفح يجب أيضًا السماح بقراءة الجدول المضمّن (`publicRead` أو `owner`).

## نسخ السجلات

قد تكون للسجل نسخ تستبدل بعض حقوله، مثل [نسخ القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/variants.md). الاستخدام الأشيع هو اختبار A/B لعنوان أو وصف.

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

- تخزّن النسخة الحقول التي تستبدلها فقط. تأتي بقية الحقول من السجل الأساسي.
- إذا لم تتوفّر النسخة المطلوبة يُعاد السجل الأساسي.
- يقبل `variant` أيضًا كائنًا (`{ tenant: 'school1' }`) أو سلسلة تفضيلات (`['black_friday', 'short_title']`). لكتابة نسخ على شكل كائنات اضبط `variants: { objects: true }`.
- يحدّد `createDB({ variant: { blogPost: 'short_title' } })` النسخة الافتراضية لكل قراءة.

لإنهاء الاختبار اعتمد النسخة الفائزة باستخدام `promoteVariant(postId, 'short_title')` أو احذفها باستخدام `deleteVariant`.

## دالتا query وmutation

تغلّف `query` و`mutation` منطق الخادم بمعاملات يتحقق منها Zod. عرّفها في وحدة واحدة واذكر هذه الوحدة في الإعدادات:

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

استدعها بالطريقة نفسها في كل مكان: مكوّنات الخادم ومسارات API ومكوّنات العميل وReact Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- على الخادم يعمل المعالج داخل العملية نفسها. في المتصفح وReact Native يكون الاستدعاء طلب `POST` إلى تطبيقك: لا تصل المعالجات ولا مخططات zod ولا استيراداتها إلى حزمة العميل أبدًا.
- يولّد `intlayer build` أنواع `functions` من وحدتك.
- يتلقى المعالج `{ db, locale, request }`. على الخادم مرّر `request` ضمن خيارات الاستدعاء للتحقق من جلستك.
- يتلقى معالج `query` عميلًا لا يدعم الكتابة. استخدم `db.batch` لعمليات الكتابة الذرية.

استقبل استدعاءات المتصفح من نقطة نهاية واحدة:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- يمكن لأي شخص استدعاء هذه الدوال: تحقق من الجلسة داخل المعالج.
- لا يوجد في React Native أصل للصفحة. اضبط نقطة النهاية مرة واحدة: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- على الخادم يُرجع الاستدعاء قيمة المعالج كما هي. من المتصفح تمر القيمة عبر JSON: تصل `Date` على شكل نص.
- استيراد `src/db/functions.ts` نفسه من كود العميل يفشل بالخطأ `SERVER_ONLY` حتى لا ينتقل أي معالج إلى العميل دون علمك.

## تغييرات المخطط وترحيل البيانات

يقارن `intlayer config push` كل جدول بنسخته المرفوعة سابقًا.

- تُطبّق مباشرةً الجداول الجديدة والحقول الاختيارية الجديدة والحقول ذات القيمة `default` وتخفيف القيود.
- عندما يصبح الحقل `translatable` تُحفظ قيمته للغة الافتراضية.
- تُؤرشف الجداول المُزالة ولا تُحذف أبدًا.
- لا تُطبّق التغييرات الأخرى مثل إضافة حقل إلزامي أو تغيير نوع إلا إذا بقيت كل السجلات صالحة. وإلا طُلِب ترحيل البيانات عند الرفع.

احفظ ملفات الترحيل في `db/migrations` وأدرجها مع الكود في نظام إدارة الإصدارات.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

خطوات الترحيل المتاحة هي `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. إذا احتجت إلى كود مخصص فاكتب دالة `up: (record) => newRecord` بدلًا من `steps`.

## الأسئلة الشائعة

<FAQ>

<Question title="أين تُخزّن الجداول؟ هل يمكنني استخدام قاعدة بياناتي الخاصة؟">

يخزّنها خادم Intlayer الخلفي على سحابة Intlayer أو على خادمك إذا كنت [تستضيف Intlayer بنفسك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md). من المخطط دعم ربط قاعدة SQL خاصة بك مثل PostgreSQL أو MySQL أو SQLite.

</Question>
<Question title="ما تكلفة الترجمة؟">

تستخدم Auto Fill رصيد الذكاء الاصطناعي في خطتك. لا تُرسل إلا الحقول المغلّفة بـ `translatable()`، فلا تكلفة لمعرّفات الروابط والأسعار والتواريخ. لتقليل التكلفة حدّد اللغات المستهدفة باستخدام `autoFill: { locales }` أو اضبط `autoFill: false` للحقول المترجمة يدويًا. في الاستضافة الذاتية تستخدم مفتاح الذكاء الاصطناعي الخاص بك.

</Question>
<Question title="ما حجم البيانات الذي يمكنني تخزينه؟">

تعتمد الحصة على خطتك وتتشاركها كل مشاريع مؤسستك وبيئاتها. تبلغ 100 ميغابايت للخطة المجانية و500 ميغابايت لخطة Premium وهي غير محدودة لخطة Enterprise والاستضافة الذاتية. تشغل مقالة بحجم 10 كيلوبايت بخمس لغات نحو 50 كيلوبايت، لذا تكفي 100 ميغابايت لنحو 2000 مقالة.

</Question>
<Question title="هل تتولى Intlayer تسجيل دخول المستخدمين؟">

لا. يتولى مزوّد المصادقة تسجيل الدخول وتتحقق Intlayer من الرموز التي يصدرها. راجع [سجلات المستخدمين](#سجلات-المستخدمين).

</Question>
<Question title="هل يستطيع عدة مستخدمين تعديل السجل نفسه؟">

لا يمكن ذلك من المتصفح لأن السجل له مالك واحد. للتحرير المشترك أو فرض الحصص أو أي قواعد أخرى اكتب `mutation` واستدعها من الخادم حيث يمنح مفتاح الوصول حق الكتابة في كل السجلات.

</Question>
<Question title="كيف أراجع منشورات المستخدمين قبل إتاحتها للجمهور؟">

استبعد حقل `status` من `writableFields` واستخدمه لتصفية `publicRead` كما في [مثال المطاعم](#سجلات-المستخدمين). تظل السجلات الجديدة مخفية عن الزوار حتى يضبط الخادم `status: 'published'`.

</Question>
<Question title="هل يمكنني التصفية حسب حقول جدول مرتبط؟">

لا. نفّذ عمليتي قراءة. اجلب المعرّفات من الجدول المرتبط أولًا ثم صفِّ النتائج باستخدام `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="هل تتوفر تحديثات فورية وبحث في النص الكامل وعمليات تجميع؟">

لا. يبحث `contains` عن جزء من النص دون تمييز حالة الأحرف ويحسب `{ count: true }` سجلات العلاقة العكسية.

</Question>
<Question title="ما حدود الطلبات؟">

- 100 سجل لكل صفحة، والعدد الافتراضي 20.
- 500 عملية في الدفعة الواحدة.
- 5 علاقات في الطلب بعمق مستويين.

</Question>
<Question title="هل يزيد @intlayer/db حجم حزمة المتصفح؟">

بقدر ضئيل جدًا. يقل حجم عميل المتصفح عن 3 كيلوبايت بعد ضغط gzip. مع `createEndUserAuth` لا يُنزّل كود الكتابة إلا عند أول عملية كتابة.

</Question>

</FAQ>
