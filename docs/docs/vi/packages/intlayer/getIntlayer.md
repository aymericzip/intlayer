---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: Tài liệu Hàm getIntlayer | intlayer
description: "Dùng getIntlayer để đọc nội dung từ điển cho một locale ở bất kỳ đâu, đọc đồng bộ hoặc dùng await để chỉ tải một locale khi cần."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Kết quả có thể được await để chỉ tải một locale khi cần, thay thế getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Khi không có locale, resolve locale của request hoặc locale đã lưu trước locale mặc định"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Tài liệu ban đầu"
author: aymericzip
---

# Tài liệu: Hàm `getIntlayer` trong `intlayer`

## Mô tả

Hàm `getIntlayer` chọn một từ điển theo khóa của nó và trả về nội dung được diễn giải cho một locale nhất định. Đây là phiên bản độc lập với framework tương ứng với hook `useIntlayer`: cùng nội dung, cùng selectors, nhưng có thể sử dụng ở bất kỳ đâu mà React context không khả dụng, các script Node, server functions, route loaders, metadata builders, Express/Fastify handlers, tests.

Nó đọc các từ điển được tạo bởi Intlayer trong `.intlayer/`, vì vậy argument `key` được gõ và tự động hoàn thành từ các khai báo nội dung của bạn, và đối tượng được trả về được gõ đầy đủ đến từng leaf.

**Các tính năng chính:**

- Các khóa từ điển được gõ và nội dung được trả về được gõ
- Diễn giải mọi nút nội dung (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Chấp nhận một locale hoặc một đối tượng selector (collections, variants)
- Đọc đồng bộ, hoặc await để chỉ tải một locale khi cần
- Kết quả được ghi nhớ mỗi `key + locale + selector`
- Quay lại một proxy an toàn trong quá trình phát triển khi một từ điển bị thiếu, thay vì gặp lỗi

## Chữ ký hàm

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Bắt buộc
  localeOrSelector?: LocalesValues | DictionarySelector, // Tùy chọn
  plugins?: Plugins[]                         // Tùy chọn
): AwaitableContent<DeepTransformContent<...>>
```

## Tham số

- `key: DictionaryKeys`
  - **Mô tả**: Khóa của từ điển cần đọc, được khai báo trong các tệp nội dung của bạn.
  - **Kiểu**: `DictionaryKeys`, một union của mọi khóa từ điển được khai báo.
  - **Bắt buộc**: Có

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Mô tả**: Locale để diễn giải nội dung với, hoặc một object selector cho [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md).
    - `'fr'`: một locale
    - `{ item: 2 }`: một mục [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/collections.md) (bỏ qua `item` để lấy mọi mục dưới dạng mảng)
    - `{ variant: 'black-friday' }`: một [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md) được đặt tên (bỏ qua để lấy variant `default`)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: một variant có cấu trúc
    - Bất kỳ selector nào cũng có thể mang theo một locale: `{ item: 2, locale: 'fr' }`
  - **Kiểu**: `LocalesValues | DictionarySelector`
  - **Bắt buộc**: Không (tùy chọn). Nếu bỏ qua, xem [Không có locale](#không-có-locale).

- `plugins: Plugins[]`
  - **Mô tả**: Các node transformers tùy chỉnh thay thế các plugins interpreter cơ bản. Chỉ dùng cho các trường hợp nâng cao; bỏ qua để giữ hành vi mặc định.
  - **Kiểu**: `Plugins[]`
  - **Bắt buộc**: Không (tùy chọn)

### Returns

- **Kiểu**: Nội dung được diễn giải của từ điển, được gõ từ khai báo của bạn.
- **Mô tả**: Một object phản ánh trường `content` của từ điển của bạn, trong đó mỗi nút Intlayer đã được giải quyết thành giá trị cuối cùng cho ngôn ngữ được yêu cầu. Nó cũng có thể được `await`, khi đó trả về plain object chứa nội dung, xem [Await nội dung](#await-noi-dung).

## Ví dụ sử dụng

### Cách Sử Dụng Cơ Bản

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      vi: "Xin chào",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### Không có locale

Khi không truyền locale nào, `getIntlayer` không chuyển ngay sang locale mặc định. Nó resolve theo thứ tự:

1. **Locale của request hiện tại**, trên server, khi một tích hợp Intlayer xử lý request đó: các middleware `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer` và `elysia-intlayer`, các middleware `remix-intlayer` và `astro-intlayer`, và `IntlayerProvider` / `setLocale` trong React Server Components. Mỗi request được resolve từ cookies và headers của chính nó, nên những người dùng đồng thời không bao giờ dùng chung locale.
2. **Locale được lưu trong trình duyệt** (cookie, `localStorage`, `sessionStorage`), locale mà bộ chuyển ngôn ngữ lưu lại.
3. **`defaultLocale`** được khai báo trong [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) của bạn.

- [cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // Locale của request, nếu không thì locale đã lưu, nếu không thì locale mặc định
```

Cách resolve tương tự áp dụng cho `getDictionary`, cho các lời gọi được [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) viết lại, và cho `useIntlayer` / `useDictionaryDynamic` được render bên ngoài provider. Locale được truyền rõ ràng luôn được ưu tiên.

- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

> `getIntlayer` không reactive: sau khi đổi locale, hãy gọi lại để đọc locale mới. Trên một trang được render ở server, lời gọi bên ngoài mọi provider sẽ render locale mặc định trên server và locale đã lưu trong trình duyệt, điều này có thể gây ra hydration mismatch. Khi đó, hãy mount provider của framework hoặc truyền locale.

### Await nội dung

Kết quả của `getIntlayer` có thể được `await`.

```ts
const content = getIntlayer("my-key", "fr"); // Lấy nội dung bằng tiếng Pháp, chunk do trang tải chứa tất cả các locale

const content = await getIntlayer("my-key", "fr"); // Lấy nội dung bằng tiếng Pháp qua dynamic import, chỉ tải locale cần thiết trong chunk
```

- **Chỉ locale được yêu cầu mới được tải.** Với các từ điển ở [chế độ import](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md#thiet-lap-nap-(import-mode)>) `dynamic` hoặc `fetch`, các [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) viết lại `await getIntlayer(...)`, `getIntlayer(...).then(...)` và `Promise.all([getIntlayer(...), ...])` để tải chunk của từ điển theo từng locale thay vì bundle mọi locale. Các lời gọi khác, và các từ điển `static`, vẫn đọc từ điển đã được bundle.

- [chế độ import](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md#thiet-lap-nap-(import-mode)>)
- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

> Dùng ở những nơi nội dung được đọc bên ngoài rendering: trình tạo metadata, `head` của route, loaders, server functions.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Đọc nhiều từ điển song song với `Promise.all`, thay vì await từng cái một:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> Await trả về một plain object chứa nội dung. Giá trị trả về khi không có `await` vẫn đọc được một cách đồng bộ, nên code hiện có không thay đổi.
>
> Để ép kiểu kết quả, hãy ép kiểu giá trị đã await (`(await getIntlayer('doc-data', locale)) as Section`), hoặc ép kiểu thành `PromiseLike<Section>` bên trong `Promise.all`.

### Bên trong một server handler

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### Với selector (collections và variants)

```typescript
import { getIntlayer } from "intlayer";

// Một item của collection
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Mọi item của collection, dưới dạng một mảng có thứ tự
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Một variant được đặt tên
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Ghi chú về Hành vi

### Caching

Kết quả được memoized trong một module-level cache được khóa bằng `key + locale + selector`. Gọi `getIntlayer("app", "fr")` nhiều lần sẽ chỉ diễn dịch dictionary một lần và trả về cùng một object sau đó.

### Từ điển bị thiếu

Trong quá trình phát triển, yêu cầu một khóa không có từ điển được tạo sẽ ghi lại một cảnh báo một lần và trả về một proxy dự phòng an toàn: đọc `content.title` sẽ trả về chuỗi `"app.title"` thay vì ném lỗi. Điều này giữ cho trang có thể sử dụng được trong khi khai báo bị thiếu được sửa chữa. Chạy bản dựng Intlayer (hoặc máy chủ dev) để từ điển được tạo.

### Kích thước Bundle

Khi đọc đồng bộ, `getIntlayer` đọc từ từ điển hợp nhất, chứa **mọi** locale. Trong client bundles, các [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) viết lại cuộc gọi để chỉ nội dung cần thiết được gửi đi. Để chỉ tải một locale khi cần, hãy [await lời gọi](#await-noi-dung).

- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

## Các Hàm Liên Quan

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** Đọc được đồng bộ, và await sẽ trả về cùng nội dung */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
