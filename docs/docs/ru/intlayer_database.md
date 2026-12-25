---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: многоязычные таблицы с переводом на базе ИИ"
description: "Храните товары, статьи и пользовательский контент в типизированных таблицах, описанных с помощью Zod. Auto Fill переводит многоязычные поля, а пользователи могут редактировать свои записи в браузере или приложении React Native."
keywords:
  - База данных
  - Многоязычная база данных
  - Переводимые поля
  - Auto Fill
  - Записи пользователей
  - A/B-тестирование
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
    changes: "Первая версия"
author: aymericzip
---

# Intlayer Database

Intlayer Database хранит данные приложения (товары, статьи, страницы ресторанов) в типизированных таблицах. Многоязычные поля переводит [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md). Опишите таблицы с помощью Zod в `intlayer.config.ts`, читайте и записывайте данные через клиент `@intlayer/db` и редактируйте их в [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

> Intlayer Database находится в предварительной версии: `@intlayer/db` опубликован только как canary 10.0.0, а его API ещё может измениться.

## Содержание

<TOC />

<StudioView page="database" />

## Зачем использовать Intlayer Database?

<AccordionGroup>
<Accordion header="Контент и данные в одном месте">

Тексты интерфейса вы объявляете в коде в виде [словарей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md). Товары, статьи и публикации пользователей меняются каждый день, поэтому хранить их в коде неудобно. Обычно для них используют отдельную Studio или собственную базу данных со своим процессом перевода.

В Intlayer Database и то и другое находится в одном проекте с общими локалями, Studio, Auto Fill и ключом доступа.

</Accordion>
<Accordion header="Автоматический перевод">

Создайте запись на одном языке. Через несколько секунд Auto Fill переведёт её многоязычные поля на остальные языки проекта. Вызывать API перевода не нужно. Ручные переводы сохраняются, а при изменении исходного текста автоматический перевод выполняется заново.

</Accordion>
<Accordion header="Примеры использования">

- В карточке товара продавец пишет описание по-французски, а покупатели читают его на английском, испанском или немецком.
- На форумах вроде Reddit посты и комментарии отображаются на языке посетителя.
- Редакторы пишут статьи и тексты лендингов на одном языке и публикуют их во всех локалях.
- Пользователи создают страницы ресторанов, профили, объявления об аренде и вакансии на сайте или в приложении React Native (см. [Записи пользователей](#записи-пользователеи)).

</Accordion>
</AccordionGroup>

## Словарь или таблица?

| Что выбрать                                                                                         | Для каких данных                                                                                 |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [Словарь](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md) | Тексты интерфейса, объявленные рядом с компонентами                                              |
| Таблица                                                                                             | Данные, которые создают, выводят списком и редактируют массово, например товары, статьи и отзывы |

У каждой записи есть идентификатор. Метод `list` поддерживает фильтрацию, сортировку и пагинацию. Для чтения таблиц используйте `db.<table>` вместо `useIntlayer`.

## Настройка

<Steps>
<Step number={1} title="Установите пакет">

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
<Step number={2} title="Объявите таблицы">

Опишите структуру данных в `schemas`. В `database.tables` укажите, какие схемы станут таблицами, и задайте их параметры.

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
<Step number={3} title="Настройте ключ доступа">

Создайте ключ доступа в [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) и добавьте его в файл `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Секрет остаётся на сервере. Браузер получает только публичный `clientId`.

</Step>
<Step number={4} title="Отправьте таблицы на сервер">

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

Добавьте `--dry-run`, чтобы просмотреть изменения без их применения. У каждого окружения Studio свои таблицы и данные.

</Step>
<Step number={5} title="Создайте клиент">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Импортируйте этот файл на сервере, в браузере и в React Native. Тип `db.<table>` определяется по вашей конфигурации.

</Step>
</Steps>

## Объявление таблиц

- Имя таблицы совпадает с её ключом в `schemas`. Первый символ должен быть буквой, за ним могут идти ещё до 63 символов (буквы, цифры или `_`).
- Корневой элемент схемы таблицы должен быть `z.object`. Имена полей не могут начинаться с `_` или содержать `.` либо `$`.
- Поддерживаются типы `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, вложенный `object`, `optional`, `nullable`, `default`, а также `id()` и `translatable()`.
- Бэкенд не проверяет `refine` и `transform`. Это делает только серверный клиент, созданный с `createDB({ schemas })`.
- Добавьте `.describe('…')` к схеме или полю, чтобы дать ИИ контекст для перевода.

Параметры таблицы в `database.tables`

| Параметр     | По умолчанию | Действие                                                                                                                                                                    |
| ------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | нет          | `['price']` или `{ fields: ['slug'], unique: true }`. Уникальность значения переводимого поля проверяется отдельно для каждой локали.                                       |
| `autoFill`   | `false`      | Переводит многоязычные поля после каждой записи данных. Принимает `{ locales, mode, overwriteManual }`, где `mode` имеет значение `'complete'` или `'review'`.              |
| `publicRead` | `false`      | Значение `true` открывает доступ на чтение из браузера. Параметр `{ where, fields }` ограничивает видимые записи и поля. См. [Записи пользователей](#записи-пользователеи). |
| `owner`      | нет          | Позволяет каждому пользователю редактировать свои записи в браузере. См. [Записи пользователей](#записи-пользователеи).                                                     |
| `relations`  | нет          | Именованные связи, которые можно загрузить через `include`. См. [Связи](#связи).                                                                                            |
| `variants`   | `false`      | Разрешает создавать варианты записей. См. [Варианты записей](#варианты-записеи).                                                                                            |

## Чтение записей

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

- `select` возвращает только указанные поля. Тип результата соответствует выборке.
- Значение `limit` по умолчанию равно 20, максимум составляет 100. На последней странице `cursor` равен `null`.
- Каждая запись содержит `_id`, `_createdAt` и `_updatedAt`.

Для фильтрации доступны операторы `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (без учёта регистра), `has` (массив содержит значение), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Используйте `normalizeId`, чтобы преобразовать строку из ненадёжного источника, например параметр URL, в идентификатор. Для типизации записи в компонентах используйте `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Запись данных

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

- `insertMany` добавляет несколько записей за один запрос.
- `update` возвращает обновлённую запись. Передайте `expectedUpdatedAt`, чтобы отклонить обновление, если кто-то успел изменить запись.

`db.batch` выполняет до 500 операций записи в одной транзакции. Полученный при вставке `id` можно использовать в следующих операциях того же пакета.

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

## Сервер и браузер

У `createDB()` везде один и тот же API. Набор доступных операций зависит от среды выполнения.

|                      | Сервер (Node, Bun, edge, серверные компоненты) | Браузер и React Native                                                       |
| -------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------- |
| Чтение               | Все таблицы                                    | Таблицы с `publicRead` и собственные записи вошедшего в систему пользователя |
| Запись               | Все таблицы                                    | Собственные записи вошедшего в систему пользователя в таблицах с `owner`     |
| Методы вариантов     | Да                                             | Нет, возвращается ошибка `SERVER_ONLY`                                       |
| `functions.<name>()` | Выполняет обработчик                           | Вызывает ваш эндпоинт                                                        |

Остальные операции записи из браузера завершаются ошибкой `SERVER_ONLY` ещё до отправки запроса. При серверном рендеринге читайте закрытые таблицы в загрузчике, серверном компоненте или обработчике маршрута API и передавайте данные через пропсы.

Параметры `createDB`

| Параметр                   | Действие                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| `variant`                  | Вариант по умолчанию для всех операций чтения (см. [Варианты записей](#варианты-записеи))         |
| `schemas`                  | Ваши схемы zod: записи с сервера сначала проверяются локально, включая `refine` и `transform`     |
| `auth`                     | Текущий пользователь из `createEndUserAuth()` (см. [Записи пользователей](#записи-пользователеи)) |
| `backendURL`               | URL бэкенда, по умолчанию `studio.backendURL`                                                     |
| `clientId`, `clientSecret` | Ключ доступа, по умолчанию `auth.clientId` и `INTLAYER_CLIENT_SECRET`                             |

## Записи пользователей

Если у каждой записи (страницы ресторана, профиля или объявления) есть владелец, пользователи могут создавать, менять и удалять свои записи на сайте и в приложении React Native. Разрабатывать собственный API не нужно.

За вход отвечает ваш провайдер аутентификации. Intlayer проверяет выданный им токен. Подойдёт любой провайдер, который подписывает JWT с помощью `RS256`, `ES256` или `EdDSA` и публикует открытые ключи, например Better Auth с плагином `jwt`, Clerk, Firebase Auth, Supabase Auth или Auth0. Поле `sub` токена содержит идентификатор пользователя.

<Steps>
<Step number={1} title="Подключите провайдера аутентификации">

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

Значения `issuer` и `audience` должны точно совпадать с данными токенов. Для перехода с одного провайдера на другой в `jwt` можно передать массив.

</Step>
<Step number={2} title="Укажите владельца каждой записи">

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

- `field` указывает на индексированное поле `z.string()` с идентификатором пользователя.
- В `writableFields` перечислены поля, доступные пользователям для записи. Остальные поля (`ownerId` и `status`) изменяет только сервер, например через `mutation`, которая публикует страницу ресторана после модерации.

</Step>
<Step number={3} title="Передайте токен пользователя клиенту">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Клиент хранит токен до истечения срока действия. Сервер игнорирует `auth`, поскольку ключ доступа уже даёт все права.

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

- `ownerId` задаётся при вставке на основе токена и больше не меняется.
- Любая операция с чужой записью возвращает `RECORD_NOT_FOUND`.
- Попытка записать поле вне `writableFields` вызывает ошибку `PERMISSION_DENIED`.
- При публичном чтении в `where` и `orderBy` можно использовать только публичные поля.
- Если провайдер аутентификации недоступен, выпущенные токены работают до истечения срока действия, но не дольше 24 часов.

## Многоязычные поля и Auto Fill

По умолчанию значение поля общее для всех локалей. Оберните поле в `translatable()`, чтобы хранить отдельное значение для каждой локали и переводить его с помощью Auto Fill. Слаги, цены и даты не передаются ИИ и не расходуют ИИ-кредиты.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Параметр `translatable()`                                 | Действие                                                                                      |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `format` со значением `'text'`, `'markdown'` или `'html'` | Определяет редактор в Studio и инструкцию для ИИ                                              |
| `autoFill: false`                                         | Отдельное значение для каждой локали, вводимое только вручную (например, локализованный слаг) |

Если указан `locale`, переводимое поле имеет тип `string`. В противном случае это объект со значением для каждой локали.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Строка, записанная с параметром `locale`, становится исходным значением. Если для таблицы включён `autoFill`, через несколько секунд появляются переводы для остальных локалей.
- Значение, записанное в другой локали, считается ручным переводом. Auto Fill перезапишет его только при настройке `overwriteManual: true` в таблице.
- При изменении оригинала Auto Fill обновляет свои переводы, а ручные получают пометку `stale`.
- Если при чтении с `locale` перевод отсутствует, проверяется `fallbackLocale`, затем локаль по умолчанию и в конце исходная локаль.

Передайте `withTranslationStatus: true`, чтобы получить в `_translation` статус каждого переводимого поля. Возможные значения включают `source`, `manual`, `auto`, `pending`, `stale` (оригинал изменился), `failed` и `missing`.

## Связи

`id('table')` объявляет ссылку на запись в другой или той же таблице. При каждой записи данных проверяется существование целевой записи.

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

Параметр `onDelete` определяет, что происходит при удалении записи, на которую ссылаются другие записи.

| `onDelete`                 | Действие                                                        |
| -------------------------- | --------------------------------------------------------------- |
| `'restrict'`, по умолчанию | Удаление невозможно, пока на запись есть ссылки                 |
| `'cascade'`                | Вместе с записью удаляются все записи, которые на неё ссылаются |
| `'unlink'`                 | Удаляется необязательное поле или идентификатор из массива      |

`include` загружает связанные данные в том же запросе, с той же локалью и тем же вариантом.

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

- Для обратной связи результатом будет страница `{ items, cursor }` при вызове `get`, а параметр `{ count: true }` возвращает количество записей при вызове `list`.
- Один запрос поддерживает до 5 связей и 2 уровней вложенности.
- В браузере связанная таблица тоже должна быть доступна для чтения (`publicRead` или `owner`).

## Варианты записей

Как и [варианты словарей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md), варианты записей переопределяют отдельные поля. Обычно их используют для A/B-тестирования заголовка или описания.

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

- Вариант хранит только изменённые поля. Остальные берутся из базовой записи.
- Если запрошенного варианта нет, возвращается базовая запись.
- `variant` также принимает объект (`{ tenant: 'school1' }`) или список в порядке предпочтения (`['black_friday', 'short_title']`). Чтобы записывать варианты в виде объектов, задайте `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` задаёт вариант по умолчанию для всех операций чтения.

Чтобы завершить тест, сохраните победивший вариант с помощью `promoteVariant(postId, 'short_title')` или удалите его через `deleteVariant`.

## Функции query и mutation

`query` и `mutation` оборачивают серверную логику в функции, аргументы которых проверяет Zod. Объявите их в одном модуле и укажите его в конфигурации:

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

Вызываются они везде одинаково: в серверных компонентах, API-маршрутах, клиентских компонентах и React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- На сервере обработчик выполняется в том же процессе. В браузере и React Native вызов — это `POST` к вашему приложению: обработчики, их схемы zod и импорты никогда не попадают в клиентский бандл.
- `intlayer build` типизирует `functions` по вашему модулю.
- Обработчик получает `{ db, locale, request }`. На сервере передайте `request` в параметрах вызова, чтобы проверить собственную сессию.
- Обработчик `query` получает клиент без прав на запись. Для атомарной записи используйте `db.batch`.

Обслуживайте вызовы из браузера одним эндпоинтом:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Вызвать эти функции может кто угодно: проверяйте сессию в обработчике.
- В React Native нет origin страницы. Задайте эндпоинт один раз: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- На сервере вызов возвращает значение обработчика как есть. Из браузера оно проходит через JSON: `Date` приходит строкой.
- Импорт самого `src/db/functions.ts` из клиентского кода завершается ошибкой `SERVER_ONLY`, поэтому обработчик не попадёт в клиент незаметно.

## Изменения схемы и миграции

`intlayer config push` сравнивает каждую таблицу с ранее отправленной версией.

- Новые таблицы, новые необязательные поля, поля с `default` и менее строгие ограничения применяются сразу.
- Если поле становится `translatable`, его значение сохраняется для локали по умолчанию.
- Убранные из конфигурации таблицы архивируются и никогда не удаляются.
- Остальные изменения (новое обязательное поле, смена типа) применяются, только если все записи по-прежнему проходят проверку. Иначе при отправке потребуется миграция.

Файлы миграций находятся в `db/migrations`. Добавляйте их в репозиторий вместе с кодом.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Доступны шаги `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Если нужен собственный код, напишите функцию `up: (record) => newRecord` вместо `steps`.

## Частые вопросы

<FAQ>

<Question title="Где хранятся таблицы? Можно ли подключить свою базу данных?">

Бэкенд Intlayer хранит их в облаке Intlayer или на вашем сервере, если вы [развернули Intlayer самостоятельно](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md). Поддержка собственных баз SQL (PostgreSQL, MySQL, SQLite) запланирована.

</Question>
<Question title="Сколько стоит перевод?">

Auto Fill расходует ИИ-кредиты вашего тарифа. ИИ получает только поля в `translatable()`, поэтому слаги, цены и даты ничего не стоят. Чтобы сократить расходы, ограничьте целевые локали с помощью `autoFill: { locales }` или задайте `autoFill: false` для полей, которые переводите вручную. При самостоятельном размещении используется ваш ключ ИИ.

</Question>
<Question title="Сколько данных можно хранить?">

Квота зависит от тарифа и распределяется между всеми проектами и окружениями организации. На бесплатном тарифе доступно 100 МБ, на Premium 500 МБ, а на Enterprise и при самостоятельном размещении ограничений нет. Статья размером 10 КБ на 5 языках занимает около 50 КБ. В 100 МБ поместится примерно 2 000 статей.

</Question>
<Question title="Отвечает ли Intlayer за вход пользователей?">

Нет. Вход обеспечивает ваш провайдер аутентификации, а Intlayer проверяет выданные им токены. См. [Записи пользователей](#записи-пользователеи).

</Question>
<Question title="Могут ли несколько пользователей редактировать одну запись?">

В браузере нет, поскольку у записи один владелец. Для совместного редактирования, квот и других правил напишите `mutation` и вызывайте её на сервере, где ключ доступа даёт право изменять любые записи.

</Question>
<Question title="Как проверять материалы пользователей перед публикацией?">

Не включайте `status` в `writableFields` и фильтруйте `publicRead` по этому полю, как в [примере с ресторанами](#записи-пользователеи). Новые записи скрыты от посетителей, пока сервер не установит `status: 'published'`.

</Question>
<Question title="Можно ли фильтровать по полям связанной таблицы?">

Нет. Выполните два запроса. Сначала получите идентификаторы из связанной таблицы, затем примените фильтр `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Поддерживаются ли обновления в реальном времени, полнотекстовый поиск и агрегации?">

Нет. `contains` ищет подстроку без учёта регистра, а `{ count: true }` подсчитывает записи по обратной связи.

</Question>
<Question title="Какие ограничения действуют для запросов?">

- До 100 записей на странице, по умолчанию 20.
- До 500 операций в пакете.
- До 5 связей на запрос и 2 уровней вложенности.

</Question>
<Question title="Насколько @intlayer/db увеличивает размер браузерного бандла?">

Незначительно. После сжатия gzip клиент для браузера занимает менее 3 КБ. При использовании `createEndUserAuth` код для записи загружается только при первой операции записи.

</Question>

</FAQ>
