---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: багатомовні таблиці з перекладом за допомогою ШІ"
description: "Зберігайте товари, статті й контент користувачів у типізованих таблицях, описаних за допомогою Zod. Auto Fill перекладає багатомовні поля, а користувачі можуть редагувати власні записи в браузері або застосунку React Native."
keywords:
  - База даних
  - Багатомовна база даних
  - Поля для перекладу
  - Auto Fill
  - Записи користувачів
  - A/B-тестування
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
    changes: "Перша версія"
author: aymericzip
---

# Intlayer Database

Intlayer Database зберігає дані застосунку (товари, статті, сторінки ресторанів) у типізованих таблицях. Багатомовні поля перекладає [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/autoFill.md). Оголосіть таблиці за допомогою Zod у `intlayer.config.ts`, читайте й записуйте дані через клієнт `@intlayer/db` і редагуйте їх в [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

> Intlayer Database перебуває на етапі попереднього випуску: `@intlayer/db` опубліковано лише як canary 10.0.0, а його API ще може змінитися.

## Зміст

<TOC />

<StudioView page="database" />

## Навіщо використовувати Intlayer Database?

<AccordionGroup>
<Accordion header="Контент і дані в одному місці">

Тексти інтерфейсу ви оголошуєте в коді у вигляді [словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md). Дані про товари, статті й дописи користувачів змінюються щодня, тож зберігати їх у коді незручно. Зазвичай для них використовують іншу Studio або власну базу даних з окремим процесом перекладу.

В Intlayer Database тексти й дані належать до одного проєкту зі спільними локалями, Studio, Auto Fill і ключем доступу.

</Accordion>
<Accordion header="Автоматичний переклад">

Створіть запис однією мовою. За кілька секунд Auto Fill перекладе його багатомовні поля для решти локалей проєкту. Викликати API перекладу не потрібно. Власні переклади зберігаються, а після зміни оригіналу автоматичний переклад виконується повторно.

</Accordion>
<Accordion header="Приклади використання">

- У картці товару продавець пише опис французькою, а покупці читають його англійською, іспанською чи німецькою.
- На форумах на кшталт Reddit кожен допис і коментар відображається мовою відвідувача.
- Редактори пишуть статті й тексти цільових сторінок однією мовою та публікують їх у всіх локалях.
- Користувачі створюють профілі, сторінки ресторанів, оголошення про оренду й вакансії на сайті чи в застосунку React Native (див. [Записи користувачів](#записи-користувачів)).

</Accordion>
</AccordionGroup>

## Словник чи таблиця?

| Що вибрати                                                                                          | Для яких даних                                                                               |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [Словник](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md) | Тексти інтерфейсу, оголошені поруч із компонентами                                           |
| Таблиця                                                                                             | Дані, які створюють, виводять списком і редагують масово, наприклад товари, статті й відгуки |

Кожен запис має ідентифікатор. Метод `list` підтримує фільтрування, сортування й поділ на сторінки. Для читання таблиць використовуйте `db.<table>` замість `useIntlayer`.

## Налаштування

<Steps>
<Step number={1} title="Установіть пакет">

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
<Step number={2} title="Оголосіть таблиці">

Опишіть структури даних у `schemas`. У `database.tables` вкажіть, які схеми стануть таблицями, і задайте їхні параметри.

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
<Step number={3} title="Налаштуйте ключ доступу">

Створіть ключ доступу в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) і додайте його до файлу `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Секрет залишається на сервері. Браузер отримує лише публічний `clientId`.

</Step>
<Step number={4} title="Надішліть таблиці на сервер">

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

Додайте `--dry-run`, щоб переглянути зміни без застосування. Кожне середовище Studio має власні таблиці й дані.

</Step>
<Step number={5} title="Створіть клієнт">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Імпортуйте цей файл на сервері, у браузері й у React Native. Тип `db.<table>` визначається на основі конфігурації.

</Step>
</Steps>

## Оголошення таблиць

- Назва таблиці збігається з її ключем у `schemas`. Перший символ має бути літерою, за якою можуть іти ще до 63 символів (літери, цифри або `_`).
- Кореневий елемент схеми таблиці має бути `z.object`. Назви полів не можуть починатися з `_` або містити `.` чи `$`.
- Підтримуються типи `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, вкладений `object`, `optional`, `nullable`, `default`, а також `id()` і `translatable()`.
- Бекенд не перевіряє `refine` і `transform`. Це робить лише серверний клієнт, створений із `createDB({ schemas })`.
- Додайте `.describe('…')` до схеми або поля, щоб надати ШІ контекст для перекладу.

Параметри таблиці в `database.tables`

| Параметр     | За замовчуванням | Дія                                                                                                                                                              |
| ------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | немає            | `['price']` або `{ fields: ['slug'], unique: true }`. Унікальність значення перекладного поля перевіряється окремо для кожної локалі.                            |
| `autoFill`   | `false`          | Перекладає багатомовні поля після кожного запису даних. Приймає `{ locales, mode, overwriteManual }`, де `mode` має значення `'complete'` або `'review'`.        |
| `publicRead` | `false`          | Значення `true` дозволяє читати таблицю з браузера. Параметр `{ where, fields }` обмежує видимі записи й поля. Див. [Записи користувачів](#записи-користувачів). |
| `owner`      | немає            | Дозволяє кожному користувачеві редагувати власні записи в браузері. Див. [Записи користувачів](#записи-користувачів).                                            |
| `relations`  | немає            | Іменовані зв’язки, які можна завантажити через `include`. Див. [Відношення](#відношення).                                                                        |
| `variants`   | `false`          | Дозволяє створювати варіанти записів. Див. [Варіанти записів](#варіанти-записів).                                                                                |

## Читання записів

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

- `select` повертає лише перелічені поля. Тип результату відповідає вибірці.
- Значення `limit` за замовчуванням дорівнює 20, максимальне значення становить 100. На останній сторінці `cursor` має значення `null`.
- Кожен запис містить `_id`, `_createdAt` і `_updatedAt`.

Для фільтрування доступні оператори `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (без урахування регістру), `has` (масив містить значення), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Скористайтеся `normalizeId`, щоб перетворити рядок із ненадійного джерела, наприклад параметр URL, на ідентифікатор. Щоб задати тип запису в компонентах, використовуйте `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Запис даних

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

- `insertMany` додає кілька записів за один запит.
- `update` повертає оновлений запис. Передайте `expectedUpdatedAt`, щоб відхилити оновлення, якщо хтось інший устиг змінити запис.

`db.batch` виконує до 500 операцій запису в одній транзакції. Отриманий під час вставлення `id` можна використовувати в наступних операціях того самого пакета.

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

## Сервер і браузер

`createDB()` має однаковий API в усіх середовищах. Доступні операції залежать від місця виконання.

|                      | Сервер (Node, Bun, edge, серверні компоненти) | Браузер і React Native                                                     |
| -------------------- | --------------------------------------------- | -------------------------------------------------------------------------- |
| Читання              | Усі таблиці                                   | Таблиці з `publicRead` і власні записи користувача, який увійшов у систему |
| Запис                | Усі таблиці                                   | Власні записи користувача, який увійшов у систему, у таблицях із `owner`   |
| Методи варіантів     | Так                                           | Ні, повертається помилка `SERVER_ONLY`                                     |
| `functions.<name>()` | Виконує обробник                              | Викликає ваш ендпойнт                                                      |

Інші операції запису з браузера завершуються помилкою `SERVER_ONLY` ще до надсилання запиту. За серверного рендерингу читайте приватні таблиці в завантажувачі, серверному компоненті чи обробнику маршруту API й передавайте дані через пропси.

Параметри `createDB`

| Параметр                   | Дія                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| `variant`                  | Варіант за замовчуванням для кожного читання (див. [Варіанти записів](#варіанти-записів))         |
| `schemas`                  | Ваші схеми zod: записи із сервера спочатку перевіряються локально, зокрема `refine` і `transform` |
| `auth`                     | Поточний користувач із `createEndUserAuth()` (див. [Записи користувачів](#записи-користувачів))   |
| `backendURL`               | URL бекенду, за замовчуванням `studio.backendURL`                                                 |
| `clientId`, `clientSecret` | Ключ доступу, за замовчуванням `auth.clientId` і `INTLAYER_CLIENT_SECRET`                         |

## Записи користувачів

Якщо кожен запис (сторінка ресторану, профіль, оголошення) має власника, користувачі можуть створювати, змінювати й видаляти власні записи на сайті та в застосунку React Native. Створювати власний API не потрібно.

Вхід користувачів забезпечує ваш провайдер автентифікації, а Intlayer перевіряє виданий ним токен. Підійде будь-який провайдер, який підписує JWT за допомогою `RS256`, `ES256` або `EdDSA` і публікує відкриті ключі, наприклад Better Auth із плагіном `jwt`, Clerk, Firebase Auth, Supabase Auth чи Auth0. Поле `sub` токена містить ідентифікатор користувача.

<Steps>
<Step number={1} title="Підключіть провайдера автентифікації">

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

Значення `issuer` і `audience` мають точно збігатися з даними токенів. Для переходу між провайдерами в `jwt` можна передати масив.

</Step>
<Step number={2} title="Укажіть власника кожного запису">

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

- `field` указує на індексоване поле `z.string()` з ідентифікатором користувача.
- У `writableFields` перелічено поля, які можуть змінювати користувачі. Решту полів (`ownerId` і `status`) змінює лише сервер, наприклад через `mutation`, яка публікує сторінку ресторану після модерації.

</Step>
<Step number={3} title="Передайте токен користувача клієнту">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Клієнт зберігає токен до завершення строку дії. Сервер ігнорує `auth`, оскільки ключ доступу вже надає всі права.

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

- `ownerId` визначається з токена під час вставлення й більше не змінюється.
- Будь-яка операція з чужим записом повертає `RECORD_NOT_FOUND`.
- Спроба записати поле поза `writableFields` спричиняє помилку `PERMISSION_DENIED`.
- Під час публічного читання в `where` і `orderBy` можна використовувати лише публічні поля.
- Якщо провайдер автентифікації недоступний, видані токени працюють до завершення терміну дії, але не довше 24 годин.

## Багатомовні поля й Auto Fill

За замовчуванням значення поля спільне для всіх локалей. Обгорніть поле в `translatable()`, щоб зберігати окреме значення для кожної локалі й перекладати його за допомогою Auto Fill. Слаги, ціни й дати не надсилаються до ШІ та не витрачають ШІ-кредитів.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Параметр `translatable()`                                 | Дія                                                                                        |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `format` зі значенням `'text'`, `'markdown'` або `'html'` | Визначає редактор у Studio та інструкцію для ШІ                                            |
| `autoFill: false`                                         | Окреме значення для кожної локалі, яке вводять лише вручну (наприклад, локалізований слаг) |

Якщо вказано `locale`, перекладне поле має тип `string`. Без цього параметра повертається об’єкт зі значенням для кожної локалі.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Рядок, записаний із параметром `locale`, стає вихідним значенням. Якщо для таблиці ввімкнено `autoFill`, за кілька секунд з’являться переклади для решти локалей.
- Значення, записане в іншій локалі, вважається ручним перекладом. Auto Fill перезапише його, лише якщо в таблиці задано `overwriteManual: true`.
- Коли оригінал змінюється, Auto Fill оновлює свої переклади, а ручні отримують позначку `stale`.
- Якщо під час читання з `locale` перекладу немає, перевіряється `fallbackLocale`, потім локаль за замовчуванням і нарешті локаль оригіналу.

Передайте `withTranslationStatus: true`, щоб отримати в `_translation` статус кожного перекладного поля. Можливі значення включають `source`, `manual`, `auto`, `pending`, `stale` (оригінал змінився), `failed` та `missing`.

## Відношення

`id('table')` оголошує посилання на запис в іншій або тій самій таблиці. Під час кожного запису даних перевіряється, чи існує цільовий запис.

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

Параметр `onDelete` визначає, що відбувається під час видалення запису, на який є посилання.

| `onDelete`                     | Дія                                                        |
| ------------------------------ | ---------------------------------------------------------- |
| `'restrict'`, за замовчуванням | Видалення неможливе, поки на запис є посилання             |
| `'cascade'`                    | Усі записи, які посилаються на нього, також видаляються    |
| `'unlink'`                     | Видаляється необов’язкове поле або ідентифікатор із масиву |

`include` завантажує пов’язані дані в тому самому запиті, з тією самою локаллю й тим самим варіантом.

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

- Для зворотного зв’язку результатом буде сторінка `{ items, cursor }` під час виклику `get`, а параметр `{ count: true }` повертає кількість записів під час виклику `list`.
- Один запит підтримує до 5 зв’язків і 2 рівнів вкладеності.
- У браузері пов’язана таблиця також має бути доступною для читання (`publicRead` або `owner`).

## Варіанти записів

Як і [варіанти словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md), варіанти записів перевизначають окремі поля. Найчастіше їх використовують для A/B-тестування заголовка чи опису.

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

- Варіант зберігає лише змінені поля. Решту полів надає базовий запис.
- Якщо запитаного варіанта немає, повертається базовий запис.
- `variant` також приймає об’єкт (`{ tenant: 'school1' }`) або список у порядку пріоритету (`['black_friday', 'short_title']`). Щоб записувати варіанти у вигляді об’єктів, задайте `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` задає варіант за замовчуванням для всіх операцій читання.

Щоб завершити тест, збережіть варіант, що переміг, за допомогою `promoteVariant(postId, 'short_title')` або видаліть його через `deleteVariant`.

## Функції query та mutation

`query` і `mutation` обгортають серверну логіку у функції, аргументи яких перевіряє Zod. Оголосіть їх в одному модулі та вкажіть його в конфігурації:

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

Викликаються вони всюди однаково: у серверних компонентах, API-маршрутах, клієнтських компонентах і React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- На сервері обробник виконується в тому самому процесі. У браузері та React Native виклик — це `POST` до вашого застосунку: обробники, їхні схеми zod та імпорти ніколи не потрапляють у клієнтський бандл.
- `intlayer build` типізує `functions` за вашим модулем.
- Обробник отримує `{ db, locale, request }`. На сервері передайте `request` у параметрах виклику, щоб перевірити власну сесію.
- Обробник `query` отримує клієнт без права запису. Для атомарного запису використовуйте `db.batch`.

Обслуговуйте виклики з браузера одним ендпойнтом:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Викликати ці функції може будь-хто: перевіряйте сесію в обробнику.
- У React Native немає origin сторінки. Задайте ендпойнт один раз: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- На сервері виклик повертає значення обробника без змін. Із браузера воно проходить через JSON: `Date` надходить рядком.
- Імпорт самого `src/db/functions.ts` із клієнтського коду завершується помилкою `SERVER_ONLY`, тож обробник не потрапить у клієнт непомітно.

## Зміни схеми й міграції

`intlayer config push` порівнює кожну таблицю з раніше надісланою версією.

- Нові таблиці, нові необов’язкові поля, поля з `default` і послаблені обмеження застосовуються одразу.
- Якщо поле стає `translatable`, його значення зберігається для локалі за замовчуванням.
- Вилучені з конфігурації таблиці архівуються й ніколи не видаляються.
- Інші зміни (нове обов’язкове поле, зміна типу) застосовуються лише тоді, коли всі записи й надалі проходять перевірку. Інакше під час надсилання знадобиться міграція.

Файли міграцій містяться в `db/migrations`. Додавайте їх до репозиторію разом із кодом.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Доступні кроки `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Якщо потрібен власний код, напишіть функцію `up: (record) => newRecord` замість `steps`.

## Поширені запитання

<FAQ>

<Question title="Де зберігаються таблиці? Чи можна підключити власну базу даних?">

Бекенд Intlayer зберігає їх у хмарі Intlayer або на вашому сервері, якщо ви [розгорнули Intlayer самостійно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md). Підтримку власних баз SQL (PostgreSQL, MySQL, SQLite) заплановано.

</Question>
<Question title="Скільки коштує переклад?">

Auto Fill використовує ШІ-кредити вашого тарифу. ШІ отримує лише поля в `translatable()`, тому слаги, ціни й дати нічого не коштують. Щоб зменшити витрати, обмежте цільові локалі за допомогою `autoFill: { locales }` або задайте `autoFill: false` для полів, які перекладаєте вручну. У разі самостійного розміщення використовується ваш ключ ШІ.

</Question>
<Question title="Скільки даних можна зберігати?">

Квота залежить від тарифу й розподіляється між усіма проєктами та середовищами організації. На безкоштовному тарифі доступно 100 МБ, на Premium 500 МБ, а на Enterprise й за самостійного розміщення обмежень немає. Стаття розміром 10 КБ п’ятьма мовами займає близько 50 КБ. У 100 МБ поміститься приблизно 2 000 статей.

</Question>
<Question title="Чи забезпечує Intlayer вхід користувачів?">

Ні. За вхід відповідає ваш провайдер автентифікації, а Intlayer перевіряє видані ним токени. Див. [Записи користувачів](#записи-користувачів).

</Question>
<Question title="Чи можуть кілька користувачів редагувати один запис?">

У браузері ні, бо запис має одного власника. Для спільного редагування, квот та інших правил напишіть `mutation` і викликайте її на сервері, де ключ доступу дає право змінювати будь-які записи.

</Question>
<Question title="Як перевіряти матеріали користувачів перед публікацією?">

Не додавайте `status` до `writableFields` та фільтруйте `publicRead` за цим полем, як у [прикладі з ресторанами](#записи-користувачів). Нові записи приховано від відвідувачів, поки сервер не встановить `status: 'published'`.

</Question>
<Question title="Чи можна фільтрувати за полями пов’язаної таблиці?">

Ні. Виконайте два запити. Спочатку отримайте ідентифікатори з пов’язаної таблиці, а потім застосуйте фільтр `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Чи підтримуються оновлення в реальному часі, повнотекстовий пошук і агрегації?">

Ні. `contains` шукає підрядок без урахування регістру, а `{ count: true }` підраховує записи за зворотним зв’язком.

</Question>
<Question title="Які обмеження діють для запитів?">

- До 100 записів на сторінці, за замовчуванням 20.
- До 500 операцій у пакеті.
- До 5 зв’язків на запит і 2 рівнів вкладеності.

</Question>
<Question title="Наскільки @intlayer/db збільшує розмір браузерного бандла?">

Несуттєво. Після стиснення gzip клієнт для браузера займає менш як 3 КБ. У разі використання `createEndUserAuth` код для запису завантажується лише під час першої операції запису.

</Question>

</FAQ>
