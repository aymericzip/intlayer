---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database：用 AI 翻译多语言数据表"
description: "用 Zod 声明带类型的数据表，存储商品、文章和用户内容。Auto Fill 自动翻译多语言字段，用户可在浏览器或 React Native 应用中编辑自己的记录。"
keywords:
  - 数据库
  - 多语言数据库
  - 可翻译字段
  - Auto Fill
  - 用户自己的记录
  - A/B 测试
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
    changes: "初始版本"
author: aymericzip
---

# Intlayer Database

Intlayer Database 将应用数据（商品、文章、餐厅页面等）存入带类型的数据表，由 [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md) 翻译多语言字段。你可以在 `intlayer.config.ts` 中用 Zod 声明表，通过 `@intlayer/db` 客户端读写数据，并在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中编辑。

> Intlayer Database 目前处于预览阶段：`@intlayer/db` 仅发布了 10.0.0 canary 版本，其 API 仍可能变化。

## 目录

<TOC />

<StudioView page="database" />

## 为什么使用 Intlayer Database？

<AccordionGroup>
<Accordion header="集中管理内容和数据">

界面文案以[字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)的形式声明在代码中。商品、文章和用户帖子等数据每天都在变化，不适合写在代码里。通常还得用另一个 Studio 或自建数据库来存储这些数据，并单独安排翻译流程。

借助 Intlayer Database，两者可以放在同一个项目里，共用语言区域设置、Studio、Auto Fill 和访问密钥。

</Accordion>
<Accordion header="自动翻译">

用一种语言写入记录，几秒后 Auto Fill 就会把多语言字段翻译成项目中的其他语言，无需自行调用翻译 API。手动翻译的内容会保留，原文改动后系统会重新翻译。

</Accordion>
<Accordion header="使用场景">

- 商品详情页：商家用法语撰写描述，客户用英语、西班牙语或德语阅读。
- 社区帖子：在 Reddit 这类论坛上，每篇帖子和评论都以访客的语言显示。
- 文章和落地页：编辑用一种语言撰稿，发布时覆盖所有语言区域。
- 信息发布和个人资料：用户通过网站或 React Native 应用发布餐厅、租房或招聘信息（参见[用户自己的记录](#用户自己的记录)）。

</Accordion>
</AccordionGroup>

## 选字典还是表？

| 使用                                                                                             | 适用内容                                           |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md) | 与组件放在一起声明的界面文案                       |
| 表                                                                                               | 需要批量创建、列出和编辑的数据，如商品、文章、评价 |

每条记录都有 ID，`list` 支持筛选、排序和分页。读取表时使用 `db.<table>`，而非 `useIntlayer`。

## 配置

<Steps>
<Step number={1} title="安装依赖包">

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
<Step number={2} title="声明表">

在 `schemas` 中定义数据结构，在 `database.tables` 中列出要用作表的 schema 及其选项。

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
<Step number={3} title="设置访问密钥">

在 [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) 中创建访问密钥并写入 `.env` 文件。

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

客户端密钥只保存在服务器上，浏览器只接收公开的 `clientId`。

</Step>
<Step number={4} title="推送表">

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

添加 `--dry-run` 即可预览变更而不应用。每个 Studio 环境都有独立的表和数据。

</Step>
<Step number={5} title="创建客户端">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

在服务器、浏览器和 React Native 中都可以导入这个文件。`db.<table>` 的类型由配置推导得出。

</Step>
</Steps>

## 声明表

- 表名是 `schemas` 中的键。首字符必须是字母，后面最多可跟 63 个字母、数字或 `_`。
- 表结构的根节点必须是 `z.object`。字段名不能以 `_` 开头，也不能包含 `.` 或 `$`。
- 支持的类型包括 `string`、`number`、`boolean`、`date`、`enum`、`literal`、`array`、嵌套的 `object`、`optional`、`nullable`、`default`，以及 `id()` 和 `translatable()`。
- 后端不会检查 `refine` 和 `transform`。只有用 `createDB({ schemas })` 创建的服务端客户端会检查。
- 为 schema 或字段添加 `.describe('…')`，向翻译 AI 提供上下文。

`database.tables` 中各表的选项如下。

| 选项         | 默认值  | 作用                                                                                                                 |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | 无      | `['price']` 或 `{ fields: ['slug'], unique: true }`。可翻译字段的唯一索引在每个语言区域内分别生效。                  |
| `autoFill`   | `false` | 每次写入后翻译多语言字段。可传入 `{ locales, mode, overwriteManual }`，其中 `mode` 可选 `'complete'` 或 `'review'`。 |
| `publicRead` | `false` | 设为 `true` 允许浏览器读取该表。用 `{ where, fields }` 限制可见的记录和字段。参见[用户自己的记录](#用户自己的记录)。 |
| `owner`      | 无      | 允许用户在浏览器中编辑自己的记录。参见[用户自己的记录](#用户自己的记录)。                                            |
| `relations`  | 无      | 可通过 `include` 加载的命名关联。参见[表关联](#表关联)。                                                             |
| `variants`   | `false` | 允许使用记录变体。参见[记录变体](#记录变体)。                                                                        |

## 读取记录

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

- `select` 只返回列出的字段，结果类型也会相应变化。
- `limit` 默认为 20，最大为 100。最后一页的 `cursor` 为 `null`。
- 每条记录都包含 `_id`、`_createdAt` 和 `_updatedAt`。

筛选运算符包括 `eq`、`ne`、`in`、`nin`、`gt`、`gte`、`lt`、`lte`、`exists`、`contains`（不区分大小写）、`has`（数组中包含该值）、`and` 和 `or`。

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

使用 `normalizeId` 将 URL 参数等不可信字符串转换为 ID。在组件中用 `TableRecord` 指定记录类型。

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## 写入记录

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

- `insertMany` 可在一次请求中插入多条记录。
- `update` 返回更新后的记录。传入 `expectedUpdatedAt` 后，如果期间其他人修改了该记录，更新会被拒绝。

`db.batch` 在一个事务中最多执行 500 次写入。同一批次的后续操作可以使用插入操作的 `id`。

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

## 服务器和浏览器

`createDB()` 在各环境中提供相同的 API，可执行的操作取决于运行环境。

|                      | 服务器（Node、Bun、边缘运行时、服务端组件） | 浏览器和 React Native                              |
| -------------------- | ------------------------------------------- | -------------------------------------------------- |
| 读取                 | 所有表                                      | 启用了 `publicRead` 的表以及当前登录用户自己的记录 |
| 写入                 | 所有表                                      | 启用了 `owner` 的表中属于当前登录用户的记录        |
| 变体方法             | 支持                                        | 不支持，会返回 `SERVER_ONLY`                       |
| `functions.<name>()` | 运行 handler                                | 调用你的端点                                       |

在浏览器中执行其他写入操作会在发出请求前报错 `SERVER_ONLY`。使用服务端渲染时，请在 loader、服务端组件或 API 路由中读取私有表，再通过 props 传递数据。

`createDB` 的选项如下。

| 选项                       | 作用                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `variant`                  | 每次读取时默认使用的变体（参见[记录变体](#记录变体)）                                |
| `schemas`                  | 你的 zod schema：服务端写入会先在本地校验，包括 `refine` 和 `transform`              |
| `auth`                     | 由 `createEndUserAuth()` 提供的当前登录用户（参见[用户自己的记录](#用户自己的记录)） |
| `backendURL`               | 后端地址，默认为 `studio.backendURL`                                                 |
| `clientId`、`clientSecret` | 访问密钥，默认使用 `auth.clientId` 和 `INTLAYER_CLIENT_SECRET`                       |

## 用户自己的记录

如果每条记录（餐厅页面、个人资料或广告等）都归一个用户所有，网站和 React Native 应用就可以让用户自行创建、编辑和删除自己的记录，无需自建 API。

Intlayer 不负责用户登录，只验证身份验证服务签发的令牌。只要服务使用 `RS256`、`ES256` 或 `EdDSA` 签署 JWT 并公开公钥即可，例如启用 `jwt` 插件的 Better Auth、Clerk、Firebase Auth、Supabase Auth 或 Auth0。令牌中的 `sub` 就是用户 ID。

<Steps>
<Step number={1} title="连接身份验证服务">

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

`issuer` 和 `audience` 必须与令牌中的值完全一致。更换服务时，`jwt` 也可以接受数组。

</Step>
<Step number={2} title="声明每条记录的所有者">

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

- `field` 指向存有用户 ID 且已建立索引的 `z.string()` 字段。
- `writableFields` 列出允许用户写入的字段。其他字段（`ownerId`、`status`）只能由服务器写入，例如通过 `mutation` 在审核通过后发布餐厅信息。

</Step>
<Step number={3} title="将用户令牌传给客户端">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

客户端会保留令牌直至过期。服务器上的访问密钥已有全部权限，因此会忽略 `auth`。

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

- `ownerId` 在插入时从令牌中获取，之后不可更改。
- 对其他用户的记录执行任何操作都会返回 `RECORD_NOT_FOUND`。
- 写入 `writableFields` 之外的字段会返回 `PERMISSION_DENIED`。
- 公开读取时，`where` 和 `orderBy` 只能使用公开字段。
- 如果认证提供商不可用，已签发的令牌在过期前仍然有效，最长 24 小时。

## 多语言字段与 Auto Fill

默认情况下，所有语言区域共用一个字段值。用 `translatable()` 包装字段后，每个语言区域可单独存值，并由 Auto Fill 翻译。slug、价格和日期不会发送给 AI，也不消耗 AI 点数。

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` 选项                        | 作用                                                      |
| -------------------------------------------- | --------------------------------------------------------- |
| `format`：`'text'`、`'markdown'` 或 `'html'` | 指定 Studio 使用的编辑器及给 AI 的指令                    |
| `autoFill: false`                            | 每个语言区域各有一个值，只能手动填写（例如本地化的 slug） |

指定 `locale` 时，可翻译字段的类型为 `string`。省略时则返回一个对象，包含各语言区域的值。

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- 指定 `locale` 写入的字符串是原文。如果表中启用了 `autoFill`，几秒后即可得到其他语言区域的译文。
- 在其他语言区域写入的值视为人工翻译。除非表设置了 `overwriteManual: true`，否则 Auto Fill 不会覆盖它。
- 原文变更时，Auto Fill 会重新生成自动译文，人工译文则标记为 `stale`。
- 指定 `locale` 读取时，若找不到对应值，会依次尝试 `fallbackLocale`、默认语言区域和原文语言区域。

传入 `withTranslationStatus: true`，即可在 `_translation` 中查看每个可翻译字段的状态，包括 `source`、`manual`、`auto`、`pending`、`stale`（原文已改动）、`failed` 或 `missing`。

## 表关联

`id('table')` 声明对其他表或本表中某条记录的引用。每次写入时都会检查目标记录是否存在。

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

删除被引用的记录时，系统按 `onDelete` 执行操作。

| `onDelete`           | 作用                              |
| -------------------- | --------------------------------- |
| `'restrict'`（默认） | 仍有记录引用该记录时，删除失败    |
| `'cascade'`          | 一并删除引用该记录的所有记录      |
| `'unlink'`           | 删除可选字段，或从数组中移除该 ID |

`include` 在同一次请求中使用相同的语言区域和变体加载关联。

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

- 对于反向关联，`get` 返回一页数据 `{ items, cursor }`，使用 `list` 时可传入 `{ count: true }` 获取数量。
- 每次请求最多加载 5 个关联，深度最多为 2 层。
- 在浏览器中，被包含的表也必须可读（`publicRead` 或 `owner`）。

## 记录变体

与[字典变体](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)类似，记录也可以有变体，覆盖部分字段。常见用途是对标题或描述做 A/B 测试。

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

- 变体只存储覆盖的字段，其余字段从基础记录中读取。
- 请求的变体不存在时，返回基础记录。
- `variant` 也接受对象（`{ tenant: 'school1' }`）或按优先级排列的列表（`['black_friday', 'short_title']`）。要写入对象变体，请设置 `variants: { objects: true }`。
- `createDB({ variant: { blogPost: 'short_title' } })` 为每次读取设置默认变体。

测试结束时，用 `promoteVariant(postId, 'short_title')` 保留胜出的变体，或用 `deleteVariant` 删除变体。

## query 和 mutation 函数

`query` 和 `mutation` 封装服务器逻辑，参数由 Zod 校验。在一个模块中声明它们，并在配置中指定该模块：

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

在任何地方都用同样的方式调用：服务端组件、API 路由、客户端组件、React Native：

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- 在服务端，handler 在当前进程中运行。在浏览器和 React Native 中，调用是发往你应用的一个 `POST` 请求：handler、它们的 zod schema 及其 import 永远不会进入客户端 bundle。
- `intlayer build` 根据你的模块为 `functions` 生成类型。
- handler 接收 `{ db, locale, request }`。在服务端，请在调用选项中传入 `request`，以检查你自己的会话。
- `query` 处理函数接收只读客户端。使用 `db.batch` 进行原子写入。

用一个端点处理来自浏览器的调用：

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- 任何人都可以调用这些函数：请在 handler 中检查会话。
- React Native 中没有页面 origin。只需设置一次端点：`configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`。
- 在服务端，调用原样返回 handler 的值。从浏览器调用时会经过 JSON：`Date` 会以字符串形式到达。
- 从客户端代码导入 `src/db/functions.ts` 本身会以 `SERVER_ONLY` 失败，因此 handler 不会在你不知情时发送到客户端。

## 结构变更和迁移

`intlayer config push` 会将每张表与之前推送的版本进行比较。

- 新表、新增的可选字段、带 `default` 的字段以及放宽的约束会直接生效。
- 字段改为 `translatable` 时，其原值会保留为默认语言区域的值。
- 移除的表只会归档，不会删除。
- 其他变更（如新增必填字段或更改类型）只有在所有记录仍然通过校验时才会生效，否则推送时会提示需要迁移。

迁移文件位于 `db/migrations` 中，随代码一起提交。

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

可用的迁移步骤有 `rename`、`wrap`、`unwrap`、`toArray`、`cast`、`toTranslatable`、`fromTranslatable`、`setDefault`、`mapEnum` 和 `drop`。如需自定义代码，请编写 `up: (record) => newRecord` 函数代替 `steps`。

## 常见问题

<FAQ>

<Question title="表存储在哪里？可以用自己的数据库吗？">

Intlayer 后端将表存储在 Intlayer 云端。如果你[自行托管 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)，表就存储在自己的服务器上。计划支持连接自有 SQL 数据库（PostgreSQL、MySQL、SQLite）。

</Question>
<Question title="翻译如何收费？">

Auto Fill 使用套餐中的 AI 点数。只有 `translatable()` 包装的字段会发送给 AI，slug、价格和日期不收费。要降低费用，可以用 `autoFill: { locales }` 限制目标语言区域，或为手动翻译的字段设置 `autoFill: false`。自托管实例使用你自己的 AI 密钥。

</Question>
<Question title="能存储多少数据？">

组织中的所有项目和环境共享套餐额度。免费版为 100 MB，Premium 为 500 MB，Enterprise 和自托管实例不限量。一篇 10 KB 的文章存储 5 种语言约需 50 KB，100 MB 可存约 2,000 篇。

</Question>
<Question title="Intlayer 会负责用户登录吗？">

不会。登录由身份验证服务处理，Intlayer 验证该服务签发的令牌。参见[用户自己的记录](#用户自己的记录)。

</Question>
<Question title="多人可以编辑同一条记录吗？">

浏览器中不行，每条记录只有一个所有者。如需协作编辑、配额或其他规则，请编写 `mutation` 并在服务器上调用，服务器的访问密钥可写入所有记录。

</Question>
<Question title="如何在发布前审核用户内容？">

将 `status` 字段排除在 `writableFields` 之外，并用它筛选 `publicRead`，参见[餐厅示例](#用户自己的记录)。服务器设置 `status: 'published'` 之前，访客无法看到新记录。

</Question>
<Question title="能按关联表的字段筛选吗？">

不能。请分两次读取，先从关联表中获取 ID，再用 `in` 筛选。

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="支持实时更新、全文搜索和聚合吗？">

不支持。`contains` 可查找子字符串，不区分大小写。`{ count: true }` 可统计反向关联的记录数。

</Question>
<Question title="请求有哪些限制？">

- 每页最多 100 条记录，默认 20 条。
- 每批最多 500 次操作。
- 每次请求最多 5 个关联，深度最多为 2 层。

</Question>
<Question title="@intlayer/db 会增加浏览器端的包体积吗？">

影响很小。浏览器客户端经 gzip 压缩后不足 3 KB。使用 `createEndUserAuth` 时，只有首次写入才会下载写入代码。

</Question>

</FAQ>
