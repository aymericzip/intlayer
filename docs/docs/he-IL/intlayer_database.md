---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database עם טבלאות רב־לשוניות בתרגום בינה מלאכותית"
description: "שמרו מוצרים, מאמרים ותוכן משתמשים בטבלאות עם טיפוסים מוגדרים ב־Zod. ‏Auto Fill מתרגם שדות רב־לשוניים וכל משתמש יכול לערוך את הרשומות שלו מהדפדפן או מאפליקציית React Native."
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
  - version: 9.12.0
    date: 2026-12-13
    changes: "גרסה ראשונה"
author: aymericzip
---

# Intlayer Database

Intlayer Database שומר את נתוני האפליקציה שלכם, כמו מוצרים, מאמרים ודפי מסעדות, בטבלאות עם טיפוסים מוגדרים. [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/autoFill.md) מתרגם את השדות הרב־לשוניים. הגדירו את הטבלאות בעזרת Zod בקובץ `intlayer.config.ts`, קראו וכתבו נתונים באמצעות הלקוח `@intlayer/db` וערכו אותם ב־[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/intlayer_studio.md).

> ‏Intlayer Database נמצא בגרסת תצוגה מקדימה: `@intlayer/db` פורסם רק כגרסת canary ‏10.0.0 וה-API שלו עדיין עשוי להשתנות.

## תוכן עניינים

<TOC />

<StudioView page="database" />

## למה להשתמש ב־Intlayer Database?

<AccordionGroup>
<Accordion header="התוכן והנתונים שלכם במקום אחד">

את הטקסטים של הממשק מגדירים בקוד בתור [מילונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md). מוצרים, מאמרים ופוסטים של משתמשים משתנים מדי יום ואינם מתאימים לאחסון בקוד. לרוב שומרים אותם במערכת ניהול תוכן נוספת או במסד נתונים משלכם עם תהליך תרגום משלו.

עם Intlayer Database הכול נמצא באותו פרויקט, עם אותן הגדרות שפה, אותה מערכת ניהול תוכן, אותו Auto Fill ואותו מפתח גישה.

</Accordion>
<Accordion header="תרגום אוטומטי">

כתבו רשומה בשפה אחת ותוך שניות Auto Fill יתרגם את השדות הרב־לשוניים לשאר שפות הפרויקט ללא קריאה ל־API לתרגום. תרגומים ידניים נשמרים וכשהמקור משתנה הוא מתורגם מחדש.

</Accordion>
<Accordion header="דוגמאות לשימוש">

- בדף מוצר הסוחר כותב תיאור בצרפתית והלקוחות קוראים אותו באנגלית, בספרדית או בגרמנית.
- בפורום כמו Reddit כל פוסט ותגובה מוצגים בשפת המבקר.
- עורכים כותבים מאמרים ודפי נחיתה בשפה אחת ומפרסמים בכל השפות.
- משתמשים יוצרים פרופילים ומודעות למסעדות, להשכרה או למשרות באתר או באפליקציית React Native (ראו [רשומות בבעלות משתמשים](#רשומות-בבעלות-משתמשים)).

</Accordion>
</AccordionGroup>

## מילון או טבלה?

| כלי                                                                                                  | שימוש                                                                              |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [מילון](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dictionary/content_file.md) | טקסטים לממשק המוגדרים לצד הרכיבים                                                  |
| טבלה                                                                                                 | נתונים שיוצרים, מציגים ברשימות ועורכים בכמויות גדולות, כמו מוצרים, מאמרים וביקורות |

לכל רשומה יש מזהה. `list` מאפשרת סינון, מיון וחלוקה לעמודים. לקריאה מטבלאות השתמשו ב־`db.<table>` במקום ב־`useIntlayer`.

## הגדרה ראשונית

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
<Step number={2} title="הגדירו את הטבלאות">

הגדירו את מבני הנתונים ב־`schemas`. ב־`database.tables` ציינו אילו סכמות יהפכו לטבלאות ומהן האפשרויות שלהן.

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
<Step number={3} title="הגדירו מפתח גישה">

צרו מפתח גישה ב־[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) והוסיפו אותו לקובץ `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

הסוד נשאר בשרת. הדפדפן מקבל רק את `clientId` הציבורי.

</Step>
<Step number={4} title="העלו את הטבלאות">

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

הוסיפו `--dry-run` כדי לראות את השינויים בלי להחיל אותם. לכל סביבת Studio טבלאות ונתונים משלה.

</Step>
<Step number={5} title="צרו את הלקוח">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

ייבאו קובץ זה בשרת, בדפדפן וב־React Native. הטיפוס של `db.<table>` נגזר מההגדרות שלכם.

</Step>
</Steps>

## הגדרת טבלאות

- שם הטבלה הוא המפתח שלה ב־`schemas`. הוא מתחיל באות ואחריה עד 63 אותיות, ספרות או תווי `_`.
- שורש הסכמה של טבלה הוא `z.object`. שמות שדות אינם יכולים להתחיל ב־`_` או להכיל `.` או `$`.
- הטיפוסים הנתמכים הם `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` מקונן, `optional`, `nullable`, `default` וכן `id()` ו־`translatable()`.
- ה-backend לא בודק את `refine` ואת `transform`. רק לקוח שרת שנוצר עם `createDB({ schemas })` עושה זאת.
- הוסיפו `.describe('…')` לסכמה או לשדה כדי לספק הקשר למודל הבינה המלאכותית שמתרגם אותם.

אפשרויות הטבלה ב־`database.tables`

| אפשרות       | ברירת מחדל | השפעה                                                                                                                                            |
| ------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | אין        | `['price']` או `{ fields: ['slug'], unique: true }`. אינדקס ייחודי בשדה שניתן לתרגם נאכף לכל שפה בנפרד.                                          |
| `autoFill`   | `false`    | מתרגם שדות רב־לשוניים אחרי כל כתיבה. מקבל `{ locales, mode, overwriteManual }` כאשר `mode` הוא `'complete'` או `'review'`.                       |
| `publicRead` | `false`    | הערך `true` מאפשר לדפדפן לקרוא מהטבלה. `{ where, fields }` מגביל את הרשומות והשדות הגלויים. ראו [רשומות בבעלות משתמשים](#רשומות-בבעלות-משתמשים). |
| `owner`      | אין        | מאפשר לכל משתמש לערוך את הרשומות שלו בדפדפן. ראו [רשומות בבעלות משתמשים](#רשומות-בבעלות-משתמשים).                                                |
| `relations`  | אין        | קשרים בעלי שם שאפשר לטעון באמצעות `include`. ראו [קשרים](#קשרים).                                                                                |
| `variants`   | `false`    | מאפשר גרסאות של רשומות. ראו [גרסאות של רשומות](#גרסאות-של-רשומות).                                                                               |

## קריאת רשומות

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

- `select` מחזירה רק את השדות שצוינו וטיפוס התוצאה מותאם לבחירה.
- ברירת המחדל של `limit` היא 20 והערך המרבי הוא 100. בעמוד האחרון הערך של `cursor` הוא `null`.
- כל רשומה כוללת `_id`, `_createdAt` ו־`_updatedAt`.

אופרטורים לסינון כוללים `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (ללא הבחנה בין אותיות גדולות לקטנות), `has` (הערך נמצא במערך), `and` ו־`or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

להמרת מחרוזת ממקור לא מהימן כמו פרמטר בכתובת URL למזהה השתמשו ב־`normalizeId`. להגדרת טיפוס הרשומה ברכיבים השתמשו ב־`TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## כתיבת רשומות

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

- `insertMany` מוסיפה כמה רשומות בבקשה אחת.
- `update` מחזירה את הרשומה המעודכנת. העבירו `expectedUpdatedAt` כדי לדחות את העדכון אם מישהו שינה את הרשומה בינתיים.

`db.batch` מבצעת עד 500 כתיבות בטרנזקציה אחת. פעולות בהמשך אותה אצווה יכולות להשתמש ב־`id` של רשומה שנוספה.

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

## שרת ודפדפן

ל־`createDB()` אותו API בכל סביבה. הפעולות המותרות תלויות בסביבת ההרצה.

|                      | שרת (Node, Bun, edge ורכיבי שרת) | דפדפן ו־React Native                                |
| -------------------- | -------------------------------- | --------------------------------------------------- |
| קריאה                | כל הטבלאות                       | טבלאות עם `publicRead` וגם הרשומות של המשתמש המחובר |
| כתיבה                | כל הטבלאות                       | הרשומות של המשתמש המחובר בטבלאות עם `owner`         |
| מתודות וריאנטים      | כן                               | לא, מתקבלת שגיאת `SERVER_ONLY`                      |
| `functions.<name>()` | מריץ את ה-handler                | קורא ל-endpoint שלכם                                |

כתיבות אחרות מהדפדפן נכשלות עם `SERVER_ONLY` עוד לפני שליחת בקשה. ברינדור בצד השרת קראו טבלאות פרטיות מתוך loader, רכיב שרת או נתיב API והעבירו את הנתונים בתור props.

אפשרויות `createDB`

| אפשרות                     | השפעה                                                                                              |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `variant`                  | גרסת ברירת המחדל לכל קריאה (ראו [גרסאות של רשומות](#גרסאות-של-רשומות))                             |
| `schemas`                  | סכמות zod שלכם: כתיבות בשרת מאומתות קודם מקומית, כולל `refine` ו-`transform`                       |
| `auth`                     | המשתמש המחובר שמתקבל מ־`createEndUserAuth()` (ראו [רשומות בבעלות משתמשים](#רשומות-בבעלות-משתמשים)) |
| `backendURL`               | כתובת השרת, כברירת מחדל `studio.backendURL`                                                        |
| `clientId`, `clientSecret` | מפתח הגישה, כברירת מחדל `auth.clientId` ו־`INTLAYER_CLIENT_SECRET`                                 |

## רשומות בבעלות משתמשים

כאשר לכל רשומה יש בעלים יחיד, למשל דף מסעדה, פרופיל או מודעה, האתר ואפליקציית React Native שלכם יכולים לאפשר למשתמשים ליצור, לערוך ולמחוק את הרשומות שלהם בלי לפתח API משלכם.

Intlayer אינו מבצע את הכניסה לחשבון. הוא מאמת את הטוקן שספק האימות מנפיק. אפשר להשתמש בכל ספק שחותם על JWT באמצעות `RS256`, `ES256` או `EdDSA` ומפרסם את המפתחות הציבוריים שלו, למשל Better Auth עם התוסף `jwt`, ‏Clerk, Firebase Auth, Supabase Auth או Auth0. השדה `sub` בטוקן הוא מזהה המשתמש.

<Steps>
<Step number={1} title="חברו את ספק האימות">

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

הערכים של `issuer` ושל `audience` חייבים להתאים בדיוק לטוקנים. `jwt` מקבל גם מערך למעבר בין ספקים.

</Step>
<Step number={2} title="הגדירו בעלים לכל רשומה">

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

- `field` הוא שדה `z.string()` עם אינדקס שמכיל את מזהה המשתמש.
- `writableFields` מפרט את השדות שהמשתמשים יכולים לכתוב בהם. רק השרת כותב לשאר השדות (`ownerId` ו־`status`), למשל דרך `mutation` שמפרסמת מסעדה לאחר בדיקה.

</Step>
<Step number={3} title="העבירו את הטוקן של המשתמש ללקוח">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

הלקוח שומר את הטוקן עד שתוקפו פג. השרת מתעלם מ־`auth` כי למפתח הגישה יש כבר את כל ההרשאות.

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

- הערך של `ownerId` נקבע מהטוקן בעת ההוספה ואינו משתנה.
- כל פעולה על רשומה של משתמש אחר מחזירה `RECORD_NOT_FOUND`.
- כתיבה לשדה שאינו ב־`writableFields` נכשלת עם `PERMISSION_DENIED`.
- בקריאה ציבורית `where` ו־`orderBy` יכולים להשתמש רק בשדות ציבוריים.
- אם ספק האימות אינו זמין, אסימונים שכבר הונפקו ממשיכים לעבוד עד שיפוגו, לכל היותר 24 שעות.

## שדות רב־לשוניים ו־Auto Fill

כברירת מחדל לכל שדה ערך אחד משותף לכל השפות. עטפו שדה ב־`translatable()` כדי לשמור ערך נפרד לכל שפה ולאפשר ל־Auto Fill לתרגם אותו. מזהי כתובות, מחירים ותאריכים אינם נשלחים למודל ואינם צורכים קרדיטים של AI.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| אפשרות של `translatable()`                       | השפעה                                                       |
| ------------------------------------------------ | ----------------------------------------------------------- |
| `format` בערך `'text'`, `'markdown'` או `'html'` | העורך שמשמש ב־Studio וההנחיה שניתנת למודל                   |
| `autoFill: false`                                | ערך לכל שפה שנכתב ידנית בלבד, למשל מזהי כתובות מותאמים לשפה |

עם `locale`, שדה שניתן לתרגם הוא `string`. בלעדיו מתקבל אובייקט עם ערך לכל שפה.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- מחרוזת שנכתבת עם `locale` היא ערך המקור. אם `autoFill` פעיל בטבלה, התרגומים לשאר השפות מתקבלים תוך שניות.
- ערך שנכתב בשפה אחרת הוא תרגום ידני. Auto Fill אינו מחליף אותו אלא אם הוגדר בטבלה `overwriteManual: true`.
- כשהמקור משתנה Auto Fill מתרגם מחדש והתרגומים הידניים מסומנים כ־`stale`.
- בקריאה עם `locale` סדר החלופות הוא `fallbackLocale`, שפת ברירת המחדל ולבסוף שפת המקור.

העבירו `withTranslationStatus: true` כדי לקבל ב־`_translation` את המצב של כל שדה שניתן לתרגם. המצבים הם `source`, `manual`, `auto`, `pending`, `stale` (המקור השתנה מאז), `failed` או `missing`.

## קשרים

`id('table')` מגדיר הפניה לרשומה בטבלה אחרת או באותה טבלה. כל כתיבה בודקת שהרשומה שאליה מפנים קיימת.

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

`onDelete` קובע מה קורה כשמוחקים את הרשומה שאליה מפנים.

| `onDelete`                | השפעה                                      |
| ------------------------- | ------------------------------------------ |
| `'restrict'` (ברירת מחדל) | המחיקה נכשלת כל עוד רשומה מפנה אליה        |
| `'cascade'`               | גם הרשומות שמפנות אליה נמחקות              |
| `'unlink'`                | השדה האופציונלי מוסר או שהמזהה מוסר מהמערך |

`include` טוען את הקשרים באותה בקשה, באותה שפה ובאותה גרסה.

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

- קשר הפוך מחזיר עמוד `{ items, cursor }` ב־`get` והאפשרות `{ count: true }` מחזירה ספירה ב־`list`.
- עד 5 קשרים לבקשה בעומק 2 רמות.
- בדפדפן יש צורך בהרשאת קריאה גם לטבלה המצורפת (`publicRead` או `owner`).

## גרסאות של רשומות

לרשומה יכולות להיות גרסאות שמחליפות חלק מהשדות, בדומה ל[גרסאות של מילונים](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/dynamic_dictionaries/variants.md). השימוש העיקרי הוא בדיקת A/B לכותרת או לתיאור.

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

- גרסה שומרת רק את השדות שהיא מחליפה. יתר השדות מגיעים מרשומת הבסיס.
- אם הגרסה המבוקשת אינה קיימת, מוחזרת רשומת הבסיס.
- `variant` מקבל גם אובייקט (`{ tenant: 'school1' }`) או רשימת העדפות לפי סדר (`['black_friday', 'short_title']`). כדי לכתוב וריאנטים מסוג אובייקט, הגדירו `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` מגדיר גרסת ברירת מחדל לכל קריאה.

לסיום הבדיקה שמרו את הגרסה המנצחת באמצעות `promoteVariant(postId, 'short_title')` או הסירו אותה באמצעות `deleteVariant`.

## הפונקציות query ו־mutation

`query` ו־`mutation` עוטפות לוגיקה בצד השרת עם ארגומנטים שנבדקים באמצעות Zod. הגדירו אותן במודול אחד וציינו אותו בתצורה:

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

קוראים להן באותה דרך בכל מקום: רכיבי שרת, נתיבי API, רכיבי לקוח ו-React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- בשרת ה-handler רץ בתוך התהליך. בדפדפן וב-React Native הקריאה היא `POST` לאפליקציה שלכם: ה-handlers, סכמות ה-zod והייבואים שלהם לעולם לא מגיעים ל-bundle של הלקוח.
- `intlayer build` יוצר את הטיפוסים של `functions` מתוך המודול שלכם.
- ה-handler מקבל `{ db, locale, request }`. בשרת, העבירו את `request` באפשרויות הקריאה כדי לבדוק את ה-session שלכם.
- ה־handler של `query` מקבל לקוח ללא אפשרות כתיבה. השתמשו ב־`db.batch` לכתיבות אטומיות.

שרתו את הקריאות מהדפדפן מ-endpoint אחד:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- כל אחד יכול לקרוא לפונקציות האלה: בדקו את ה-session בתוך ה-handler.
- ב-React Native אין origin של דף. הגדירו את ה-endpoint פעם אחת: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- בשרת, קריאה מחזירה את הערך של ה-handler כפי שהוא. מהדפדפן הוא עובר דרך JSON: ‏`Date` מגיע כמחרוזת.
- ייבוא של `src/db/functions.ts` עצמו מקוד לקוח נכשל עם `SERVER_ONLY`, כך ש-handler לא יגיע ללקוח בלי שתשימו לב.

## שינויי סכמה ומיגרציות

`intlayer config push` משווה כל טבלה לגרסה שהועלתה בעבר.

- טבלאות חדשות, שדות אופציונליים חדשים, שדות עם `default` והקלות באילוצים מוחלים ישירות.
- כאשר שדה הופך ל־`translatable`, ערכו נשמר כערך בשפת ברירת המחדל.
- טבלאות שהוסרו מועברות לארכיון ולעולם אינן נמחקות.
- שינויים אחרים כמו שדה חובה חדש או שינוי טיפוס מוחלים רק אם כל הרשומות עדיין תקינות. אחרת ההעלאה דורשת מיגרציה.

שמרו את קובצי המיגרציות ב־`db/migrations` והוסיפו אותם לבקרת הגרסאות עם הקוד.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

השלבים הזמינים הם `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. אם השינוי דורש קוד משלכם, כתבו פונקציית `up: (record) => newRecord` במקום `steps`.

## שאלות נפוצות

<FAQ>

<Question title="איפה נשמרות הטבלאות? אפשר להשתמש במסד נתונים משלי?">

השרת של Intlayer שומר אותן בענן של Intlayer או בשרת שלכם אם אתם [מארחים את Intlayer בעצמכם](https://github.com/aymericzip/intlayer/blob/main/docs/docs/he-IL/self_hosting.md). מתוכננת תמיכה בחיבור מסד SQL משלכם (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="כמה עולה התרגום?">

Auto Fill משתמש בקרדיטים של AI בתוכנית שלכם. רק שדות עטופים ב־`translatable()` נשלחים למודל, כך שמזהי כתובות, מחירים ותאריכים אינם כרוכים בתשלום. כדי לחסוך הגבילו את שפות היעד בעזרת `autoFill: { locales }` או הגדירו `autoFill: false` בשדות שאתם מתרגמים ידנית. באירוח עצמי משתמשים במפתח AI משלכם.

</Question>
<Question title="כמה נתונים אפשר לאחסן?">

המכסה משותפת לכל הפרויקטים והסביבות בארגון ותלויה בתוכנית. בתוכנית החינמית מקבלים 100 MB, ב־Premium מקבלים 500 MB וב־Enterprise ובאירוח עצמי אין הגבלה. מאמר של 10 KB בחמש שפות תופס כ־50 KB, כך ש־100 MB מספיקים לכ־2,000 מאמרים.

</Question>
<Question title="האם Intlayer מחבר את המשתמשים לחשבון?">

לא. ספק האימות מטפל בכניסה ו־Intlayer מאמת את הטוקנים שהוא מנפיק. ראו [רשומות בבעלות משתמשים](#רשומות-בבעלות-משתמשים).

</Question>
<Question title="האם כמה משתמשים יכולים לערוך את אותה רשומה?">

לא מהדפדפן, כי לכל רשומה יש בעלים יחיד. לעריכה משותפת, למכסות או לכל כלל אחר כתבו `mutation` וקראו לה מהשרת, שבו מפתח הגישה מאפשר כתיבה לכל רשומה.

</Question>
<Question title="איך בודקים פרסומי משתמשים לפני שהם מוצגים לציבור?">

השאירו שדה `status` מחוץ ל־`writableFields` וסננו את `publicRead` לפיו כמו ב[דוגמת המסעדות](#רשומות-בבעלות-משתמשים). הרשומות החדשות יישארו מוסתרות מהמבקרים עד שהשרת יגדיר `status: 'published'`.

</Question>
<Question title="האם אפשר לסנן לפי שדות בטבלה מקושרת?">

לא. בצעו שתי קריאות. קבלו את המזהים מהטבלה המקושרת ואז סננו באמצעות `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="האם יש תמיכה בעדכונים בזמן אמת, בחיפוש טקסט מלא ובאגרגציות?">

לא. `contains` מאתר תת־מחרוזת ללא הבחנה בין אותיות גדולות לקטנות ו־`{ count: true }` סופר את הרשומות בקשר הפוך.

</Question>
<Question title="מהן מגבלות הבקשות?">

- 100 רשומות לעמוד, 20 כברירת מחדל.
- 500 פעולות לאצווה.
- 5 קשרים לבקשה בעומק 2 רמות.

</Question>
<Question title="האם @intlayer/db מגדיל את חבילת הקוד לדפדפן?">

מעט מאוד. גודל הלקוח לדפדפן קטן מ־3 KB אחרי דחיסת gzip. עם `createEndUserAuth` הקוד לכתיבה יורד רק בכתיבה הראשונה.

</Question>

</FAQ>
