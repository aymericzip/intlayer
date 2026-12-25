---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: Bảng đa ngôn ngữ được dịch bằng AI"
description: "Lưu sản phẩm, bài viết và nội dung người dùng trong các bảng có kiểu dữ liệu khai báo bằng Zod. Auto Fill dịch các trường đa ngôn ngữ. Người dùng có thể sửa bản ghi của mình trên trình duyệt hoặc ứng dụng React Native."
keywords:
  - Cơ sở dữ liệu
  - Cơ sở dữ liệu đa ngôn ngữ
  - Trường có thể dịch
  - Auto Fill
  - Bản ghi của người dùng
  - Thử nghiệm A/B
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
    changes: "Phiên bản đầu tiên"
author: aymericzip
---

# Intlayer Database

Intlayer Database lưu dữ liệu ứng dụng (sản phẩm, bài viết, trang nhà hàng) trong các bảng có kiểu dữ liệu. [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/autoFill.md) dịch các trường đa ngôn ngữ. Bạn khai báo bảng bằng Zod trong `intlayer.config.ts`, đọc và ghi bằng client `@intlayer/db` rồi chỉnh sửa trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

> Intlayer Database đang ở giai đoạn xem trước: `@intlayer/db` mới chỉ được phát hành dưới dạng bản canary 10.0.0 và API vẫn có thể thay đổi.

## Mục lục

<TOC />

<StudioView page="database" />

## Vì sao nên dùng Intlayer Database?

<AccordionGroup>
<Accordion header="Quản lý nội dung và dữ liệu ở cùng một nơi">

Bạn khai báo văn bản giao diện trong mã nguồn dưới dạng [từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md). Dữ liệu như sản phẩm, bài viết và bài đăng của người dùng thay đổi hằng ngày nên không phù hợp để đưa vào mã nguồn. Thông thường, bạn phải dùng thêm một Studio hoặc cơ sở dữ liệu riêng với quy trình dịch riêng.

Với Intlayer Database, cả hai nằm trong cùng dự án, dùng chung các locale, Studio, Auto Fill và khóa truy cập.

</Accordion>
<Accordion header="Dịch tự động">

Chỉ cần ghi một bản ghi bằng một ngôn ngữ. Vài giây sau, Auto Fill dịch các trường đa ngôn ngữ sang những locale khác của dự án mà bạn không cần gọi API dịch thuật. Nội dung bạn tự dịch được giữ nguyên và khi bản gốc thay đổi, hệ thống sẽ dịch lại.

</Accordion>
<Accordion header="Trường hợp sử dụng">

- Trang sản phẩm cho phép người bán viết mô tả bằng tiếng Pháp và khách hàng đọc bằng tiếng Anh, Tây Ban Nha hoặc Đức.
- Trên diễn đàn như Reddit, mỗi bài đăng và bình luận đều hiển thị bằng ngôn ngữ của khách truy cập.
- Với bài viết và trang đích, biên tập viên viết bằng một ngôn ngữ rồi xuất bản cho tất cả locale.
- Người dùng có thể tạo hồ sơ nhà hàng, tin cho thuê hoặc tuyển dụng trên website hay ứng dụng React Native của bạn (xem [Bản ghi của người dùng](#ban-ghi-cua-nguoi-dung)).

</Accordion>
</AccordionGroup>

## Nên dùng từ điển hay bảng?

| Công cụ                                                                                             | Mục đích                                                                          |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [Từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md) | Văn bản giao diện khai báo cạnh các component                                     |
| Bảng                                                                                                | Dữ liệu được tạo, liệt kê và chỉnh sửa hàng loạt như sản phẩm, bài viết, đánh giá |

Mỗi bản ghi có một ID. Dùng `list` để lọc, sắp xếp và phân trang. Đọc bảng bằng `db.<table>` thay vì `useIntlayer`.

## Thiết lập

<Steps>
<Step number={1} title="Cài đặt gói">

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
<Step number={2} title="Khai báo bảng">

Khai báo cấu trúc trong `schemas`. Liệt kê các schema cần dùng làm bảng và tùy chọn tương ứng trong `database.tables`.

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
<Step number={3} title="Thiết lập khóa truy cập">

Tạo khóa truy cập trong [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) rồi thêm vào tệp `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Giữ phần bí mật trên máy chủ. Trình duyệt chỉ nhận `clientId` công khai.

</Step>
<Step number={4} title="Đẩy bảng lên Studio">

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

Thêm `--dry-run` để xem trước thay đổi mà chưa áp dụng. Mỗi môi trường Studio có bảng và dữ liệu riêng.

</Step>
<Step number={5} title="Tạo client">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Import tệp này trên máy chủ, trình duyệt và React Native. Kiểu của `db.<table>` được suy ra từ cấu hình.

</Step>
</Steps>

## Khai báo bảng

- Tên bảng là khóa trong `schemas`, bắt đầu bằng một chữ cái, theo sau là tối đa 63 ký tự gồm chữ cái, chữ số hoặc `_`.
- Gốc của schema bảng là một `z.object`. Tên trường không được bắt đầu bằng `_` hay chứa `.` hoặc `$`.
- Các kiểu được hỗ trợ gồm `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` lồng nhau, `optional`, `nullable`, `default` cùng với `id()` và `translatable()`.
- Backend không kiểm tra `refine` và `transform`. Chỉ client phía server được tạo bằng `createDB({ schemas })` mới kiểm tra.
- Thêm `.describe('…')` vào schema hoặc trường để cung cấp ngữ cảnh cho AI khi dịch.

Các tùy chọn của bảng trong `database.tables` gồm có:

| Tùy chọn     | Mặc định | Tác dụng                                                                                                                                                               |
| ------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | Không có | `['price']` hoặc `{ fields: ['slug'], unique: true }`. Với trường có thể dịch, chỉ mục duy nhất áp dụng riêng cho từng locale.                                         |
| `autoFill`   | `false`  | Dịch các trường đa ngôn ngữ sau mỗi lần ghi. Nhận `{ locales, mode, overwriteManual }`, trong đó `mode` là `'complete'` hoặc `'review'`.                               |
| `publicRead` | `false`  | Đặt thành `true` để trình duyệt đọc được bảng. Dùng `{ where, fields }` để giới hạn bản ghi và trường hiển thị. Xem [Bản ghi của người dùng](#ban-ghi-cua-nguoi-dung). |
| `owner`      | Không có | Cho phép mỗi người dùng chỉnh sửa bản ghi của mình trên trình duyệt. Xem [Bản ghi của người dùng](#ban-ghi-cua-nguoi-dung).                                            |
| `relations`  | Không có | Các quan hệ có tên mà `include` có thể tải. Xem [Quan hệ](#quan-he).                                                                                                   |
| `variants`   | `false`  | Cho phép tạo biến thể của bản ghi. Xem [Biến thể của bản ghi](#bien-the-cua-ban-ghi).                                                                                  |

## Đọc bản ghi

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

- `select` chỉ trả về các trường được liệt kê và kiểu kết quả cũng thay đổi tương ứng.
- `limit` mặc định là 20, tối đa 100. Ở trang cuối, `cursor` là `null`.
- Mỗi bản ghi đều có `_id`, `_createdAt` và `_updatedAt`.

Các toán tử lọc gồm `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (không phân biệt chữ hoa và chữ thường), `has` (mảng chứa giá trị), `and` và `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Dùng `normalizeId` để chuyển một chuỗi không đáng tin cậy, chẳng hạn tham số URL, thành ID. Để khai báo kiểu bản ghi trong component, dùng `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Ghi bản ghi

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

- `insertMany` chèn nhiều bản ghi trong một yêu cầu.
- `update` trả về bản ghi đã cập nhật. Truyền `expectedUpdatedAt` để từ chối cập nhật nếu người khác đã sửa bản ghi trong thời gian đó.

`db.batch` thực hiện tối đa 500 lần ghi trong một giao dịch. Các thao tác tiếp theo trong cùng lô có thể dùng `id` của thao tác chèn.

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

## Máy chủ và trình duyệt

`createDB()` có cùng API ở mọi nơi. Các thao tác được phép phụ thuộc vào môi trường chạy.

|                      | Máy chủ (Node, Bun, edge, server component) | Trình duyệt và React Native                                                 |
| -------------------- | ------------------------------------------- | --------------------------------------------------------------------------- |
| Đọc                  | Mọi bảng                                    | Bảng bật `publicRead` và bản ghi thuộc sở hữu của người dùng đang đăng nhập |
| Ghi                  | Mọi bảng                                    | Bản ghi của người dùng đang đăng nhập trên các bảng có `owner`              |
| Phương thức biến thể | Có                                          | Không, thao tác thất bại với lỗi `SERVER_ONLY`                              |
| `functions.<name>()` | Chạy handler                                | Gọi endpoint của bạn                                                        |

Các thao tác ghi khác từ trình duyệt gặp lỗi `SERVER_ONLY` trước khi gửi yêu cầu. Khi render phía máy chủ, hãy đọc bảng riêng tư trong loader, server component hoặc route API rồi truyền dữ liệu qua props.

Các tùy chọn của `createDB` gồm có:

| Tùy chọn                   | Tác dụng                                                                                                        |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Biến thể mặc định cho mỗi lần đọc (xem [Biến thể của bản ghi](#bien-the-cua-ban-ghi))                           |
| `schemas`                  | Schema zod của bạn: thao tác ghi từ server được xác thực cục bộ trước, gồm cả `refine` và `transform`           |
| `auth`                     | Người dùng đang đăng nhập, lấy từ `createEndUserAuth()` (xem [Bản ghi của người dùng](#ban-ghi-cua-nguoi-dung)) |
| `backendURL`               | URL của backend, mặc định là `studio.backendURL`                                                                |
| `clientId`, `clientSecret` | Khóa truy cập, mặc định là `auth.clientId` và `INTLAYER_CLIENT_SECRET`                                          |

## Bản ghi của người dùng

Khi mỗi bản ghi thuộc về một người dùng (trang nhà hàng, hồ sơ, tin đăng), website và ứng dụng React Native có thể cho phép họ tạo, sửa và xóa bản ghi của chính mình mà không cần xây dựng API riêng.

Intlayer không xử lý đăng nhập mà xác minh token do nhà cung cấp dịch vụ xác thực cấp. Bạn có thể dùng bất kỳ dịch vụ nào ký JWT bằng `RS256`, `ES256` hoặc `EdDSA` và công bố khóa công khai, chẳng hạn Better Auth với plugin `jwt`, Clerk, Firebase Auth, Supabase Auth hoặc Auth0. Trường `sub` của token là ID người dùng.

<Steps>
<Step number={1} title="Kết nối nhà cung cấp dịch vụ xác thực">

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

`issuer` và `audience` phải khớp chính xác với giá trị trong token. `jwt` cũng chấp nhận một mảng để hỗ trợ chuyển đổi nhà cung cấp.

</Step>
<Step number={2} title="Khai báo chủ sở hữu của từng bản ghi">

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

- `field` là trường `z.string()` có chỉ mục và chứa ID người dùng.
- `writableFields` liệt kê các trường người dùng được phép ghi. Chỉ máy chủ mới có thể ghi các trường khác (`ownerId`, `status`), chẳng hạn thông qua một `mutation` để công khai trang nhà hàng sau khi duyệt.

</Step>
<Step number={3} title="Truyền token của người dùng cho client">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Client giữ token cho đến khi hết hạn. Trên máy chủ, `auth` bị bỏ qua vì khóa truy cập đã có đầy đủ quyền.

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

- `ownerId` được lấy từ token khi chèn và không bao giờ thay đổi.
- Mọi thao tác trên bản ghi của người khác đều trả về `RECORD_NOT_FOUND`.
- Ghi vào trường ngoài `writableFields` sẽ gây lỗi `PERMISSION_DENIED`.
- Khi đọc công khai, `where` và `orderBy` chỉ được dùng các trường công khai.
- Nếu nhà cung cấp xác thực gặp sự cố, các token đã cấp vẫn hoạt động cho đến khi hết hạn, tối đa 24 giờ.

## Trường đa ngôn ngữ và Auto Fill

Theo mặc định, các locale dùng chung một giá trị cho mỗi trường. Bọc trường bằng `translatable()` để lưu một giá trị cho mỗi locale và để Auto Fill dịch. Slug, giá và ngày tháng không được gửi đến AI nên không tốn tín dụng AI.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Tùy chọn của `translatable()`                      | Tác dụng                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| `format` nhận `'text'`, `'markdown'` hoặc `'html'` | Xác định trình soạn thảo trong Studio và chỉ dẫn gửi cho AI               |
| `autoFill: false`                                  | Mỗi locale có một giá trị chỉ được nhập thủ công (ví dụ slug bản địa hóa) |

Khi chỉ định `locale`, trường có thể dịch có kiểu `string`. Nếu bỏ qua, trường là một đối tượng chứa giá trị cho từng locale.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Chuỗi ghi cùng `locale` là giá trị nguồn. Khi bảng bật `autoFill`, các locale còn lại sẽ có bản dịch sau vài giây.
- Giá trị ghi ở locale khác là bản dịch thủ công. Auto Fill chỉ ghi đè nếu bảng đặt `overwriteManual: true`.
- Khi nguồn thay đổi, Auto Fill dịch lại các bản dịch tự động và đánh dấu bản dịch thủ công là `stale`.
- Khi đọc với `locale` mà không tìm thấy giá trị, hệ thống lần lượt dùng `fallbackLocale`, locale mặc định rồi locale nguồn.

Truyền `withTranslationStatus: true` để nhận trạng thái từng trường có thể dịch trong `_translation`. Các trạng thái gồm `source`, `manual`, `auto`, `pending`, `stale` (nguồn đã thay đổi), `failed` hoặc `missing`.

## Quan hệ

`id('table')` khai báo tham chiếu đến một bản ghi trong bảng khác hoặc cùng bảng. Mỗi lần ghi đều kiểm tra bản ghi đích có tồn tại hay không.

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

Khi xóa bản ghi được tham chiếu, hệ thống áp dụng `onDelete`.

| `onDelete`             | Tác dụng                                            |
| ---------------------- | --------------------------------------------------- |
| `'restrict'`, mặc định | Không thể xóa khi vẫn còn bản ghi tham chiếu đến nó |
| `'cascade'`            | Xóa cả các bản ghi tham chiếu đến nó                |
| `'unlink'`             | Xóa trường không bắt buộc hoặc loại ID khỏi mảng    |

`include` tải các quan hệ trong cùng yêu cầu, sử dụng cùng locale và biến thể.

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

- Với quan hệ ngược, `get` trả về một trang `{ items, cursor }`. Truyền `{ count: true }` cho `list` để lấy số lượng.
- Mỗi yêu cầu hỗ trợ tối đa 5 quan hệ, sâu 2 cấp.
- Trên trình duyệt, bảng được tải kèm cũng phải cho phép đọc (`publicRead` hoặc `owner`).

## Biến thể của bản ghi

Tương tự [biến thể từ điển](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md), mỗi bản ghi có thể có các biến thể ghi đè một số trường. Cách dùng phổ biến nhất là thử nghiệm A/B cho tiêu đề hoặc mô tả.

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

- Biến thể chỉ lưu các trường mà nó ghi đè. Những trường còn lại lấy từ bản ghi gốc.
- Nếu không có biến thể được yêu cầu, hệ thống trả về bản ghi gốc.
- `variant` cũng nhận một đối tượng (`{ tenant: 'school1' }`) hoặc danh sách theo thứ tự ưu tiên (`['black_friday', 'short_title']`). Để ghi biến thể dạng object, hãy đặt `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` đặt biến thể mặc định cho mọi lần đọc.

Khi kết thúc thử nghiệm, dùng `promoteVariant(postId, 'short_title')` để giữ biến thể thắng hoặc `deleteVariant` để xóa biến thể.

## Hàm query và mutation

`query` và `mutation` đóng gói logic phía máy chủ với các đối số được Zod kiểm tra. Khai báo chúng trong một module và chỉ định module đó trong cấu hình:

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

Gọi chúng theo cùng một cách ở mọi nơi: server component, API route, client component, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Trên server, handler chạy ngay trong tiến trình. Trên trình duyệt và React Native, lời gọi là một `POST` đến ứng dụng của bạn: các handler, schema zod và import của chúng không bao giờ vào bundle của client.
- `intlayer build` tạo kiểu cho `functions` từ module của bạn.
- Handler nhận `{ db, locale, request }`. Trên server, truyền `request` trong tùy chọn lời gọi để kiểm tra phiên của chính bạn.
- Hàm xử lý của `query` nhận một client chỉ có quyền đọc. Dùng `db.batch` để ghi dữ liệu theo nguyên tắc tất cả cùng thành công hoặc cùng thất bại.

Phục vụ các lời gọi từ trình duyệt qua một endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Ai cũng có thể gọi các hàm này: hãy kiểm tra phiên trong handler.
- Trong React Native không có origin của trang. Đặt endpoint một lần: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Trên server, lời gọi trả về nguyên giá trị của handler. Từ trình duyệt, giá trị đi qua JSON: một `Date` sẽ đến dưới dạng string.
- Import chính `src/db/functions.ts` từ mã client sẽ thất bại với `SERVER_ONLY`, nhờ đó handler không bị đưa lên client mà bạn không hay biết.

## Thay đổi schema và di chuyển dữ liệu

`intlayer config push` so sánh mỗi bảng với phiên bản đã đẩy trước đó.

- Bảng mới, trường mới không bắt buộc, trường có `default` và các ràng buộc được nới lỏng sẽ được áp dụng ngay.
- Khi trường chuyển thành `translatable`, giá trị hiện có được giữ lại cho locale mặc định.
- Các bảng bị loại bỏ được lưu trữ chứ không bị xóa.
- Các thay đổi khác như thêm trường bắt buộc hoặc đổi kiểu chỉ được áp dụng nếu tất cả bản ghi vẫn hợp lệ. Nếu không, lệnh đẩy sẽ yêu cầu di chuyển dữ liệu.

Tệp migration nằm trong `db/migrations` và được commit cùng mã nguồn.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Các bước có sẵn gồm `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` và `drop`. Nếu cần xử lý riêng, hãy viết hàm `up: (record) => newRecord` thay cho `steps`.

## Câu hỏi thường gặp

<FAQ>

<Question title="Bảng được lưu ở đâu? Tôi có thể dùng cơ sở dữ liệu riêng không?">

Backend Intlayer lưu bảng trên đám mây của Intlayer hoặc trên máy chủ của bạn nếu bạn [tự lưu trữ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md). Tính năng kết nối với cơ sở dữ liệu SQL riêng (PostgreSQL, MySQL, SQLite) đang nằm trong kế hoạch.

</Question>
<Question title="Chi phí dịch là bao nhiêu?">

Auto Fill dùng tín dụng AI trong gói dịch vụ của bạn. Chỉ các trường bọc bằng `translatable()` mới được gửi đến AI nên slug, giá và ngày tháng không mất phí. Để tiết kiệm, hãy giới hạn locale đích bằng `autoFill: { locales }` hoặc đặt `autoFill: false` cho trường dịch thủ công. Khi tự lưu trữ, bạn dùng khóa AI của mình.

</Question>
<Question title="Tôi có thể lưu bao nhiêu dữ liệu?">

Hạn mức tùy gói dịch vụ và được chia sẻ giữa mọi dự án và môi trường của tổ chức. Gói miễn phí có 100 MB, Premium có 500 MB, Enterprise và bản tự lưu trữ không giới hạn. Một bài 10 KB với 5 ngôn ngữ chiếm khoảng 50 KB nên 100 MB chứa được khoảng 2.000 bài.

</Question>
<Question title="Intlayer có xử lý đăng nhập cho người dùng không?">

Không. Nhà cung cấp dịch vụ xác thực xử lý đăng nhập và Intlayer xác minh token do dịch vụ đó cấp. Xem [Bản ghi của người dùng](#ban-ghi-cua-nguoi-dung).

</Question>
<Question title="Nhiều người có thể cùng chỉnh sửa một bản ghi không?">

Không thể từ trình duyệt vì mỗi bản ghi chỉ có một chủ sở hữu. Để hỗ trợ chỉnh sửa chung, hạn mức hoặc quy tắc khác, hãy viết một `mutation` và gọi từ máy chủ, nơi khóa truy cập có thể ghi mọi bản ghi.

</Question>
<Question title="Làm sao duyệt nội dung người dùng trước khi công khai?">

Không đưa trường `status` vào `writableFields` và dùng trường này để lọc `publicRead` như trong [ví dụ nhà hàng](#ban-ghi-cua-nguoi-dung). Khách truy cập sẽ không thấy bản ghi mới cho đến khi máy chủ đặt `status: 'published'`.

</Question>
<Question title="Có thể lọc theo trường của bảng liên quan không?">

Không. Hãy đọc hai lần, lấy ID từ bảng liên quan trước rồi lọc bằng `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Có hỗ trợ cập nhật theo thời gian thực, tìm kiếm toàn văn và tổng hợp dữ liệu không?">

Không. `contains` tìm chuỗi con mà không phân biệt chữ hoa và chữ thường, còn `{ count: true }` đếm bản ghi của quan hệ ngược.

</Question>
<Question title="Mỗi yêu cầu có giới hạn gì?">

- 100 bản ghi mỗi trang, mặc định là 20.
- 500 thao tác mỗi lô.
- 5 quan hệ mỗi yêu cầu, sâu 2 cấp.

</Question>
<Question title="@intlayer/db có làm tăng dung lượng bundle trình duyệt không?">

Rất ít. Client cho trình duyệt chiếm chưa đến 3 KB sau khi nén gzip. Với `createEndUserAuth`, mã ghi dữ liệu chỉ được tải khi ghi lần đầu.

</Question>

</FAQ>
