---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database में AI से अनुवादित बहुभाषी टेबल"
description: "Zod में परिभाषित टाइप वाली टेबल में प्रोडक्ट, लेख और उपयोगकर्ताओं का कॉन्टेंट रखें। Auto Fill बहुभाषी फ़ील्ड का अनुवाद करता है। उपयोगकर्ता ब्राउज़र या React Native ऐप से अपने रिकॉर्ड बदल सकते हैं।"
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
  - version: 9.12.0
    date: 2026-12-13
    changes: "पहला संस्करण"
author: aymericzip
---

# Intlayer Database

Intlayer Database आपके ऐप के प्रोडक्ट, लेख और रेस्तराँ के पेज जैसी जानकारी टाइप वाली टेबल में रखता है। [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md) बहुभाषी फ़ील्ड का अनुवाद करता है। `intlayer.config.ts` में Zod से टेबल परिभाषित करें, `@intlayer/db` क्लाइंट से डेटा पढ़ें और लिखें और [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) में उसे संपादित करें।

> Intlayer Database अभी preview में है: `@intlayer/db` केवल 10.0.0 canary के रूप में प्रकाशित है और इसका API अभी बदल सकता है।

## विषय सूची

<TOC />

<StudioView page="database" />

## Intlayer Database क्यों इस्तेमाल करें?

<AccordionGroup>
<Accordion header="कॉन्टेंट और डेटा एक ही जगह">

आप इंटरफ़ेस का टेक्स्ट कोड में [डिक्शनरी](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) के रूप में परिभाषित करते हैं। प्रोडक्ट, लेख और उपयोगकर्ताओं की पोस्ट रोज़ बदलते हैं। इन्हें कोड में रखने के बजाय आम तौर पर दूसरे Studio या अलग डेटाबेस में रखा जाता है, जिसके लिए अनुवाद की प्रक्रिया भी अलग होती है।

Intlayer Database में दोनों एक ही प्रोजेक्ट के लोकेल, Studio, Auto Fill और ऐक्सेस कुंजी इस्तेमाल करते हैं।

</Accordion>
<Accordion header="अपने आप अनुवाद">

एक भाषा में रिकॉर्ड लिखें। कुछ ही सेकंड में Auto Fill उसके बहुभाषी फ़ील्ड का अनुवाद प्रोजेक्ट के बाकी लोकेल में कर देता है। अनुवाद API कॉल करने की ज़रूरत नहीं पड़ती। आपके हाथ से किए गए अनुवाद सुरक्षित रहते हैं और स्रोत बदलने पर दोबारा अनुवाद होता है।

</Accordion>
<Accordion header="इस्तेमाल के उदाहरण">

- दुकानदार प्रोडक्ट का विवरण फ़्रेंच में लिखता है और ग्राहक उसे अंग्रेज़ी, स्पैनिश या जर्मन में पढ़ते हैं।
- Reddit जैसे फ़ोरम में हर पोस्ट और टिप्पणी पाठक की भाषा में दिखती है।
- संपादक लेख और लैंडिंग पेज एक भाषा में लिखकर सभी लोकेल में प्रकाशित करते हैं।
- उपयोगकर्ता आपकी वेबसाइट या React Native ऐप से रेस्तराँ के प्रोफ़ाइल, किराए के विज्ञापन और नौकरी के ऑफ़र बनाते हैं ([उपयोगकर्ता के अपने रिकॉर्ड](#उपयोगकर्ता-के-अपने-रिकॉर्ड) देखें)।

</Accordion>
</AccordionGroup>

## डिक्शनरी या टेबल?

| विकल्प                                                                                               | इस्तेमाल                                                              |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [डिक्शनरी](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) | कंपोनेंट के साथ परिभाषित इंटरफ़ेस का टेक्स्ट                                  |
| टेबल                                                                                                 | एक साथ बड़ी संख्या में बनाए, सूचीबद्ध और बदले जाने वाले प्रोडक्ट, लेख और समीक्षाएँ |

हर रिकॉर्ड की एक आईडी होती है। `list` फ़िल्टर, सॉर्ट और पेजिनेशन संभालता है। टेबल पढ़ने के लिए `db.<table>` इस्तेमाल करें, `useIntlayer` नहीं।

## सेटअप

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
<Step number={2} title="टेबल परिभाषित करें">

डेटा की संरचना `schemas` में रखें। `database.tables` में चुनें कि किन स्कीमा से टेबल बनेंगी और उनके विकल्प क्या होंगे।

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
<Step number={3} title="ऐक्सेस कुंजी सेट करें">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) में ऐक्सेस कुंजी बनाकर अपनी `.env` फ़ाइल में जोड़ें।

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

सीक्रेट सर्वर पर रहता है। ब्राउज़र को केवल सार्वजनिक `clientId` मिलता है।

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

बदलाव लागू किए बिना देखने के लिए `--dry-run` जोड़ें। हर Studio एनवायरनमेंट की अपनी टेबल और डेटा होते हैं।

</Step>
<Step number={5} title="क्लाइंट बनाएँ">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

इस फ़ाइल को सर्वर, ब्राउज़र और React Native में इंपोर्ट करें। `db.<table>` का टाइप आपके कॉन्फ़िगरेशन से तय होता है।

</Step>
</Steps>

## टेबल की परिभाषा

- टेबल का नाम `schemas` की कुंजी है। पहले एक अक्षर और फिर अधिकतम 63 अक्षर, अंक या `_` रखें।
- टेबल स्कीमा का रूट `z.object` होता है। फ़ील्ड का नाम `_` से शुरू नहीं हो सकता और उसमें `.` या `$` नहीं आ सकता।
- समर्थित टाइप हैं `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, नेस्टेड `object`, `optional`, `nullable`, `default` और साथ ही `id()` व `translatable()`।
- Backend `refine` और `transform` की जाँच नहीं करता। यह काम केवल `createDB({ schemas })` से बना server client करता है।
- अनुवाद करने वाले AI को संदर्भ देने के लिए स्कीमा या फ़ील्ड में `.describe('…')` जोड़ें।

`database.tables` में टेबल के विकल्प

| विकल्प        | डिफ़ॉल्ट  | असर                                                                                                                                                    |
| ------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | कोई नहीं | `['price']` या `{ fields: ['slug'], unique: true }`। अनुवाद योग्य फ़ील्ड का यूनिक इंडेक्स हर लोकेल पर अलग लागू होता है।                                           |
| `autoFill`   | `false` | हर बार लिखने के बाद बहुभाषी फ़ील्ड का अनुवाद करता है। `{ locales, mode, overwriteManual }` स्वीकार करता है जहाँ `mode` का मान `'complete'` या `'review'` होता है। |
| `publicRead` | `false` | `true` से ब्राउज़र टेबल पढ़ सकता है। `{ where, fields }` दिखने वाले रिकॉर्ड और फ़ील्ड सीमित करता है। [उपयोगकर्ता के अपने रिकॉर्ड](#उपयोगकर्ता-के-अपने-रिकॉर्ड) देखें।         |
| `owner`      | कोई नहीं | हर उपयोगकर्ता को ब्राउज़र से अपने रिकॉर्ड बदलने देता है। [उपयोगकर्ता के अपने रिकॉर्ड](#उपयोगकर्ता-के-अपने-रिकॉर्ड) देखें।                                                  |
| `relations`  | कोई नहीं | नाम वाले संबंध जिन्हें `include` लोड कर सकता है। [संबंध](#संबंध) देखें।                                                                                              |
| `variants`   | `false` | रिकॉर्ड के अलग वेरिएंट बनाने देता है। [रिकॉर्ड के वेरिएंट](#रिकॉर्ड-के-वेरिएंट) देखें।                                                                                   |

## रिकॉर्ड पढ़ना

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

- `select` केवल चुने हुए फ़ील्ड लौटाता है। नतीजे का टाइप उसी हिसाब से बदलता है।
- `limit` का डिफ़ॉल्ट मान 20 और अधिकतम 100 है। आखिरी पेज पर `cursor` का मान `null` है।
- हर रिकॉर्ड में `_id`, `_createdAt` और `_updatedAt` होते हैं।

फ़िल्टर ऑपरेटर हैं `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (बड़े और छोटे अक्षरों में फ़र्क नहीं), `has` (ऐरे में मान मौजूद है), `and` और `or`।

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL पैरामीटर जैसी अविश्वसनीय स्ट्रिंग को आईडी बनाने के लिए `normalizeId` इस्तेमाल करें। कंपोनेंट में रिकॉर्ड का टाइप तय करने के लिए `TableRecord` इस्तेमाल करें।

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## रिकॉर्ड लिखना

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

- `insertMany` एक ही अनुरोध में कई रिकॉर्ड जोड़ता है।
- `update` बदला हुआ रिकॉर्ड लौटाता है। अगर इस बीच किसी और ने रिकॉर्ड बदला हो तो अपडेट रोकने के लिए `expectedUpdatedAt` पास करें।

`db.batch` एक ट्रांज़ैक्शन में अधिकतम 500 बार लिख सकता है। नए रिकॉर्ड की `id` उसी बैच के बाद के ऑपरेशन में इस्तेमाल कर सकते हैं।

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

## सर्वर और ब्राउज़र

`createDB()` का API हर जगह एक जैसा है। उपलब्ध ऑपरेशन इस पर निर्भर हैं कि कोड कहाँ चल रहा है।

|                      | सर्वर (Node, Bun, एज, सर्वर कंपोनेंट) | ब्राउज़र और React Native                                 |
| -------------------- | -------------------------------- | ------------------------------------------------------ |
| पढ़ना                 | सभी टेबल                          | `publicRead` वाली टेबल और लॉग इन उपयोगकर्ता के अपने रिकॉर्ड |
| लिखना                | सभी टेबल                          | `owner` वाली टेबल में लॉग इन उपयोगकर्ता के अपने रिकॉर्ड       |
| Variant methods      | हाँ                               | नहीं, `SERVER_ONLY` की त्रुटि आती है                       |
| `functions.<name>()` | Handler चलाता है                  | आपके endpoint को call करता है                            |

ब्राउज़र से लिखने की बाकी कोशिशें अनुरोध भेजने से पहले ही `SERVER_ONLY` के साथ विफल होती हैं। सर्वर पर रेंडर करते समय निजी टेबल को लोडर, सर्वर कंपोनेंट या API रूट में पढ़ें और डेटा को props के रूप में पास करें।

`createDB` के विकल्प

| विकल्प                      | असर                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `variant`                  | हर बार पढ़ने के लिए डिफ़ॉल्ट वेरिएंट ([रिकॉर्ड के वेरिएंट](#रिकॉर्ड-के-वेरिएंट) देखें)                                 |
| `schemas`                  | आपके zod schemas: server से होने वाले writes पहले local रूप से validate होते हैं, `refine` और `transform` सहित |
| `auth`                     | `createEndUserAuth()` से मिला लॉग इन उपयोगकर्ता ([उपयोगकर्ता के अपने रिकॉर्ड](#उपयोगकर्ता-के-अपने-रिकॉर्ड) देखें) |
| `backendURL`               | बैकएंड URL, डिफ़ॉल्ट रूप से `studio.backendURL`                                                            |
| `clientId`, `clientSecret` | ऐक्सेस कुंजी, डिफ़ॉल्ट रूप से `auth.clientId` और `INTLAYER_CLIENT_SECRET`                                    |

## उपयोगकर्ता के अपने रिकॉर्ड

जब हर रिकॉर्ड का एक मालिक हो, जैसे रेस्तराँ का पेज, प्रोफ़ाइल या विज्ञापन, तो उपयोगकर्ता आपकी वेबसाइट और React Native ऐप से अपने रिकॉर्ड बना, बदल और मिटा सकते हैं। इसके लिए अपना API बनाने की ज़रूरत नहीं है।

Intlayer उपयोगकर्ताओं को लॉग इन नहीं कराता। यह आपके ऑथ प्रोवाइडर का टोकन जाँचता है। आप ऐसा कोई भी प्रोवाइडर चुन सकते हैं जो `RS256`, `ES256` या `EdDSA` से JWT साइन करे और अपनी सार्वजनिक कुंजियाँ प्रकाशित करे, जैसे `jwt` प्लगइन के साथ Better Auth, Clerk, Firebase Auth, Supabase Auth या Auth0। टोकन का `sub` उपयोगकर्ता की आईडी है।

<Steps>
<Step number={1} title="ऑथ प्रोवाइडर जोड़ें">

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

`issuer` और `audience` टोकन के मानों से पूरी तरह मेल खाने चाहिए। एक प्रोवाइडर से दूसरे पर जाने के लिए `jwt` ऐरे भी स्वीकार करता है।

</Step>
<Step number={2} title="हर रिकॉर्ड का मालिक तय करें">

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

- `field` एक इंडेक्स किया हुआ `z.string()` फ़ील्ड है जिसमें उपयोगकर्ता की आईडी होती है।
- `writableFields` में वे फ़ील्ड हैं जिन्हें उपयोगकर्ता लिख सकते हैं। बाकी फ़ील्ड (`ownerId` और `status`) केवल सर्वर लिखता है, जैसे समीक्षा के बाद रेस्तराँ प्रकाशित करने वाले `mutation` से।

</Step>
<Step number={3} title="उपयोगकर्ता का टोकन क्लाइंट को दें">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

क्लाइंट टोकन की वैधता खत्म होने तक उसे रखता है। सर्वर `auth` को अनदेखा करता है क्योंकि ऐक्सेस कुंजी के पास पहले से सभी अधिकार हैं।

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

- रिकॉर्ड जोड़ते समय `ownerId` टोकन से तय होता है और कभी नहीं बदलता।
- दूसरे उपयोगकर्ता के रिकॉर्ड पर हर ऑपरेशन `RECORD_NOT_FOUND` लौटाता है।
- `writableFields` के बाहर किसी फ़ील्ड में लिखने पर `PERMISSION_DENIED` मिलता है।
- सार्वजनिक डेटा पढ़ते समय `where` और `orderBy` में केवल सार्वजनिक फ़ील्ड इस्तेमाल कर सकते हैं।
- अगर आपका auth provider बंद है, तो जारी किए गए tokens expire होने तक काम करते रहते हैं, अधिकतम 24 घंटे तक।

## बहुभाषी फ़ील्ड और Auto Fill

डिफ़ॉल्ट रूप से फ़ील्ड का मान सभी लोकेल में एक है। हर लोकेल के लिए अलग मान रखने और Auto Fill से अनुवाद कराने के लिए फ़ील्ड को `translatable()` में लपेटें। स्लग, कीमत और तारीख AI को नहीं भेजी जातीं और उन पर AI क्रेडिट खर्च नहीं होते।

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` का विकल्प                     | असर                                                    |
| --------------------------------------------- | ------------------------------------------------------ |
| `format` में `'text'`, `'markdown'` या `'html'` | Studio में इस्तेमाल होने वाला एडिटर और AI को दिया गया निर्देश |
| `autoFill: false`                             | हर लोकेल के लिए केवल हाथ से लिखा मान, जैसे स्थानीय स्लग        |

`locale` देने पर अनुवाद योग्य फ़ील्ड का टाइप `string` है। इसके बिना हर लोकेल के लिए एक मान वाला ऑब्जेक्ट मिलता है।

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale` के साथ लिखी स्ट्रिंग स्रोत मान है। टेबल पर `autoFill` चालू हो तो कुछ ही सेकंड में बाकी लोकेल में अनुवाद होता है।
- दूसरे लोकेल में लिखा मान मैन्युअल अनुवाद है। Auto Fill उसे तभी बदलता है जब टेबल पर `overwriteManual: true` सेट हो।
- स्रोत बदलने पर Auto Fill अपने अनुवाद दोबारा करता है और मैन्युअल अनुवादों पर `stale` का निशान लगता है।
- `locale` के साथ पढ़ते समय पहले `fallbackLocale`, फिर डिफ़ॉल्ट लोकेल और आखिर में स्रोत लोकेल का सहारा लिया जाता है।

`withTranslationStatus: true` पास करने पर `_translation` में हर अनुवाद योग्य फ़ील्ड की स्थिति मिलती है। यह `source`, `manual`, `auto`, `pending`, `stale` (स्रोत बदल गया है), `failed` या `missing` हो सकती है।

## संबंध

`id('table')` उसी या किसी दूसरी टेबल के रिकॉर्ड का संदर्भ बनाता है। हर बार लिखते समय जाँच होती है कि वह रिकॉर्ड मौजूद है।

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

जिस रिकॉर्ड का संदर्भ है, उसे मिटाते समय `onDelete` लागू होता है।

| `onDelete`            | असर                                                     |
| --------------------- | ------------------------------------------------------- |
| `'restrict'` (डिफ़ॉल्ट) | जब तक कोई रिकॉर्ड इसका संदर्भ देता है, इसे मिटाया नहीं जा सकता |
| `'cascade'`           | इसका संदर्भ देने वाले रिकॉर्ड भी मिट जाते हैं                    |
| `'unlink'`            | वैकल्पिक फ़ील्ड हटता है या ऐरे से आईडी हटती है                  |

`include` उसी अनुरोध में उसी लोकेल और वेरिएंट के साथ संबंध लोड करता है।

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

- उलटे संबंध में `{ items, cursor }` का पेज `get` पर मिलता है और `{ count: true }` से `list` पर गिनती मिलती है।
- हर अनुरोध में अधिकतम 5 संबंध और 2 स्तर।
- ब्राउज़र में शामिल टेबल भी पढ़ने की अनुमति होनी चाहिए (`publicRead` या `owner`)।

## रिकॉर्ड के वेरिएंट

[डिक्शनरी के वेरिएंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md) की तरह रिकॉर्ड के वेरिएंट कुछ फ़ील्ड बदल सकते हैं। इनका मुख्य इस्तेमाल शीर्षक या विवरण का A/B टेस्ट करना है।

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

- वेरिएंट केवल बदले हुए फ़ील्ड सहेजता है। बाकी मूल रिकॉर्ड से आते हैं।
- माँगा गया वेरिएंट न होने पर मूल रिकॉर्ड मिलता है।
- `variant` ऑब्जेक्ट (`{ tenant: 'school1' }`) या प्राथमिकताओं का क्रम (`['black_friday', 'short_title']`) भी स्वीकार करता है। Object variants लिखने के लिए `variants: { objects: true }` सेट करें।
- `createDB({ variant: { blogPost: 'short_title' } })` पढ़ने के लिए डिफ़ॉल्ट वेरिएंट तय करता है।

टेस्ट पूरा करने के लिए विजेता को `promoteVariant(postId, 'short_title')` से रखें या `deleteVariant` से हटाएँ।

## query और mutation फ़ंक्शन

`query` और `mutation` सर्वर लॉजिक को ऐसे आर्ग्युमेंट के साथ लपेटते हैं जिनकी जाँच Zod करता है। इन्हें एक module में declare करें और configuration में उस module का नाम दें:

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

इन्हें हर जगह एक ही तरह call करें: server components, API routes, client components, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Server पर handler उसी process में चलता है। Browser और React Native में call आपके app पर एक `POST` होती है: handlers, उनके zod schemas और imports कभी client bundle तक नहीं पहुँचते।
- `intlayer build` आपके module से `functions` के types बनाता है।
- Handler को `{ db, locale, request }` मिलता है। Server पर अपना session जाँचने के लिए call options में `request` पास करें।
- `query` के हैंडलर को लिखने की सुविधा के बिना क्लाइंट मिलता है। एटॉमिक राइट के लिए `db.batch` इस्तेमाल करें।

Browser से आने वाली calls को एक endpoint से serve करें:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- इन functions को कोई भी call कर सकता है: handler में session की जाँच करें।
- React Native में कोई page origin नहीं होता। Endpoint एक बार सेट करें: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`।
- Server पर call handler की value को ज्यों का त्यों लौटाती है। Browser से यह JSON से होकर गुज़रती है: `Date` string के रूप में पहुँचती है।
- Client code से स्वयं `src/db/functions.ts` को import करने पर `SERVER_ONLY` error आता है, इसलिए कोई handler अनजाने में client तक नहीं पहुँचता।

## स्कीमा में बदलाव और माइग्रेशन

`intlayer config push` हर टेबल की तुलना उसके पिछले पुश किए गए संस्करण से करता है।

- नई टेबल, नए वैकल्पिक फ़ील्ड, `default` वाले फ़ील्ड और ढीले किए गए प्रतिबंध सीधे लागू होते हैं।
- फ़ील्ड के `translatable` बन जाने पर उसका मौजूदा मान डिफ़ॉल्ट लोकेल का मान रहता है।
- हटाई गई टेबल आर्काइव होती हैं, कभी मिटती नहीं हैं।
- बाकी बदलाव, जैसे नया ज़रूरी फ़ील्ड या टाइप बदलना, तभी लागू होते हैं जब सभी रिकॉर्ड जाँच में पास हों। वरना पुश करते समय माइग्रेशन माँगा जाता है।

माइग्रेशन फ़ाइलें `db/migrations` में रखकर कोड के साथ कमिट करें।

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

उपलब्ध चरण हैं `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`। बदलाव के लिए अपना कोड चाहिए तो `up: (record) => newRecord` फ़ंक्शन लिखें और `steps` की जगह उसका इस्तेमाल करें।

## अक्सर पूछे जाने वाले सवाल

<FAQ>

<Question title="टेबल कहाँ रहती हैं? क्या मैं अपना डेटाबेस इस्तेमाल कर सकता हूँ?">

Intlayer का बैकएंड उन्हें Intlayer क्लाउड में या [खुद Intlayer होस्ट करने पर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) आपके अपने सर्वर पर रखता है। अपना SQL डेटाबेस (PostgreSQL, MySQL, SQLite) जोड़ने की सुविधा की योजना है।

</Question>
<Question title="अनुवाद का खर्च कितना है?">

Auto Fill आपके प्लान के AI क्रेडिट इस्तेमाल करता है। केवल `translatable()` वाले फ़ील्ड AI को भेजे जाते हैं। स्लग, कीमत और तारीख का खर्च नहीं है। खर्च घटाने के लिए `autoFill: { locales }` से लक्ष्य लोकेल सीमित करें या हाथ से अनुवाद किए जाने वाले फ़ील्ड पर `autoFill: false` सेट करें। खुद होस्ट करने पर आपकी अपनी AI कुंजी इस्तेमाल होती है।

</Question>
<Question title="कितना डेटा रख सकते हैं?">

प्लान का कोटा संगठन के सभी प्रोजेक्ट और एनवायरनमेंट में साझा होता है। मुफ़्त प्लान में 100 MB, Premium में 500 MB और Enterprise व खुद होस्ट किए गए इंस्टेंस में असीमित जगह है। 10 KB का लेख 5 भाषाओं में लगभग 50 KB लेता है। इस तरह 100 MB में करीब 2,000 लेख आ जाते हैं।

</Question>
<Question title="क्या Intlayer उपयोगकर्ताओं को लॉग इन कराता है?">

नहीं। आपका ऑथ प्रोवाइडर लॉग इन कराता है और Intlayer उसके जारी किए टोकन जाँचता है। [उपयोगकर्ता के अपने रिकॉर्ड](#उपयोगकर्ता-के-अपने-रिकॉर्ड) देखें।

</Question>
<Question title="क्या कई उपयोगकर्ता एक ही रिकॉर्ड बदल सकते हैं?">

ब्राउज़र से नहीं क्योंकि रिकॉर्ड का एक ही मालिक है। साझा संपादन, कोटे या किसी अन्य नियम के लिए `mutation` लिखें और उसे सर्वर से कॉल करें जहाँ ऐक्सेस कुंजी हर रिकॉर्ड बदल सकती है।

</Question>
<Question title="प्रकाशन से पहले उपयोगकर्ताओं की पोस्ट कैसे जाँचूँ?">

`status` फ़ील्ड को `writableFields` से बाहर रखें और उसी से `publicRead` फ़िल्टर करें, जैसा [रेस्तराँ के उदाहरण](#उपयोगकर्ता-के-अपने-रिकॉर्ड) में है। जब तक सर्वर `status: 'published'` सेट नहीं करता, नए रिकॉर्ड आगंतुकों से छिपे रहते हैं।

</Question>
<Question title="क्या संबंधित टेबल के फ़ील्ड से फ़िल्टर कर सकता हूँ?">

नहीं। दो बार पढ़ें। पहले संबंधित टेबल से आईडी लें, फिर `in` से फ़िल्टर करें।

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="क्या रीयल टाइम अपडेट, फ़ुल टेक्स्ट सर्च और एग्रीगेशन उपलब्ध हैं?">

नहीं। `contains` बड़े और छोटे अक्षरों में फ़र्क किए बिना सबस्ट्रिंग खोजता है और `{ count: true }` उलटे संबंध के रिकॉर्ड गिनता है।

</Question>
<Question title="अनुरोधों की सीमाएँ क्या हैं?">

- हर पेज पर 100 रिकॉर्ड, डिफ़ॉल्ट 20।
- हर बैच में 500 ऑपरेशन।
- हर अनुरोध में 5 संबंध और 2 स्तर।

</Question>
<Question title="क्या @intlayer/db ब्राउज़र बंडल का आकार बढ़ाता है?">

बहुत कम। gzip के बाद ब्राउज़र क्लाइंट 3 KB से छोटा है। `createEndUserAuth` के साथ लिखने वाला कोड केवल पहली बार लिखते समय डाउनलोड होता है।

</Question>

</FAQ>
