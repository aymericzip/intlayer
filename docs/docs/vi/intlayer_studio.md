---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Bản dịch, cơ sở dữ liệu và phân tích"
description: "Quản lý bản dịch, cơ sở dữ liệu và theo dõi số liệu phân tích dự án trong Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Trình chỉnh sửa trực quan
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Chuyển phần 'Đồng bộ trực tiếp' sang trang riêng (live-sync.md), chỉ giữ lại phần giới thiệu ngắn gọn và liên kết ở đây"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Thêm tài liệu đồng bộ trực tiếp"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Thay thế trường `hotReload` bằng `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Intlayer Studio

<iframe title="Trình chỉnh sửa trực quan + Studio cho Ứng dụng Web của bạn: Giải thích về Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Chỉnh sửa bản dịch trong CMS đa ngôn ngữ của [Intlayer Studio](https://studio.intlayer.org), quản lý bản ghi cơ sở dữ liệu và theo dõi lưu lượng truy cập trang web.

![Giao diện Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Mục lục

<TOC/>

## Tìm đường trong Studio

| Hướng dẫn                                                                                                | Nội dung                                                    |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Điều hướng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)         | Mở URL nào cho từng công việc                               |
| [Khóa truy cập](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md)     | Tạo, làm mới và xóa client ID và client secret              |
| [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md) | Mời nhóm của bạn, chọn vai trò, giới hạn quyền truy cập     |
| [Dự án](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md)                | Cấu hình, môi trường, repository Git, cài đặt AI, xóa       |
| [Nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/content.md)              | Từ điển, bản dịch, trình chỉnh sửa trực quan, thẻ, hình ảnh |
| [Tổ chức](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/organization.md)          | Gói, hóa đơn, tín dụng AI, SSO, xóa                         |
| [Tài khoản](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/account.md)             | Mật khẩu, 2FA, passkey, xóa tài khoản                       |

<StudioView page="overview" />

## Điều khiển Studio bằng agent AI

Bạn có thể giao công việc trong Studio cho một agent AI thay vì mở từng trang. Từ điển, tag, feature flag, A/B test và bản ghi cơ sở dữ liệu đều có thể được quản lý theo hai cách:

- **Từ Studio**: mở trợ lý AI trên thanh trên cùng. Trợ lý hiển thị từng thay đổi trước và chỉ áp dụng sau khi bạn phê duyệt.
- **Từ trình soạn thảo code**: kết nối [máy chủ MCP của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md) với Claude Code, Cursor, VS Code hoặc một MCP client khác. Agent lập trình của bạn cũng có thể tạo dự án, môi trường và access key, và đọc dữ liệu analytics.

Cả hai đều bị giới hạn theo quyền của chính bạn. Quản lý thành viên, đổi gói và xóa dự án hoặc tổ chức vẫn thực hiện trong dashboard. Máy chủ MCP chuẩn bị A/B test dưới dạng bản nháp: hãy khởi chạy chúng từ Studio. Trợ lý AI có thể thêm bản ghi vào cơ sở dữ liệu, nhưng không thể sửa hoặc xóa chúng.

<StudioView page="assistant" />

## Hiểu về từ điển từ xa

Intlayer phân biệt giữa 'từ điển cục bộ' và 'từ điển từ xa'.

- 'Từ điển cục bộ' là từ điển được khai báo trong dự án Intlayer của bạn. Ví dụ như file khai báo của một nút bấm, hoặc thanh điều hướng của bạn. Việc đưa nội dung ra ngoài không có ý nghĩa trong trường hợp này vì nội dung này không được dự kiến thay đổi thường xuyên.

- 'Từ điển từ xa' là từ điển được quản lý thông qua Intlayer Studio. Điều này có thể hữu ích để cho phép nhóm của bạn quản lý nội dung trực tiếp trên trang web của bạn, đồng thời nhằm sử dụng các tính năng thử nghiệm A/B và tối ưu hóa SEO tự động.

## Trình chỉnh sửa trực quan và Studio

[Trình chỉnh sửa Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) là một công cụ cho phép bạn quản lý nội dung trong trình chỉnh sửa trực quan dành cho các từ điển cục bộ. Khi có sự thay đổi, nội dung sẽ được thay thế trong code-base. Điều này có nghĩa là ứng dụng sẽ được xây dựng lại và trang sẽ được tải lại để hiển thị nội dung mới.

- [Trình chỉnh sửa Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

Ngược lại, Intlayer Studio quản lý các từ điển từ xa trong một trình chỉnh sửa trực quan. Các thay đổi **không** đụng đến codebase của bạn, và khi bật [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md), trang web tự động hiển thị chúng.

## Tích hợp

Để biết thêm chi tiết về cách cài đặt gói, xem phần liên quan bên dưới:

### Tích hợp với Next.js

Để tích hợp với Next.js, tham khảo [hướng dẫn cài đặt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_nextjs_15.md)

### Tích hợp với Create React App

Để tích hợp với Create React App, tham khảo [hướng dẫn cài đặt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md).

- [i18n Create React App: hướng dẫn dịch đầy đủ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_create_react_app.md)

### Tích hợp với Vite + React

Để tích hợp với Vite + React, tham khảo [hướng dẫn cài đặt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md).

- [Vite + React i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_with_vite+react.md)

## Cài đặt gói trình chỉnh sửa và phân tích

Để Studio hoạt động đầy đủ, ứng dụng của bạn cần hai gói:

- **`@intlayer/editor`** cho phép Studio mở ứng dụng của bạn trong trình chỉnh sửa trực quan, để bạn chỉnh sửa nội dung ngay trên các trang của mình.
- **`@intlayer/analytics`** ghi lại nội dung và biến thể mà khách truy cập của bạn nhìn thấy. Dữ liệu này được dùng cho báo cáo đối tượng và các thử nghiệm A/B của CMS.

Cả hai đều là phụ thuộc tùy chọn của các gói framework (`react-intlayer`, `vue-intlayer`…), nên thường đã được cài sẵn. Hãy cài đặt chúng một cách tường minh nếu trình quản lý gói của bạn bỏ qua các phụ thuộc tùy chọn (ví dụ `npm install --omit=optional`):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Sau đó đặt `editor.enabled` thành `true` trong cấu hình của bạn, như minh họa bên dưới. Phân tích tự khởi động khi gói đã được cài đặt và `auth.clientId` đã được thiết lập.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)
- [Thử nghiệm A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/ab_testing.md)

## Cấu hình

Chạy lệnh sau để đăng nhập vào Intlayer Studio:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Điều này sẽ mở trình duyệt mặc định của bạn để hoàn tất quá trình xác thực và nhận thông tin đăng nhập cần thiết (Client ID và Client Secret) để sử dụng các dịch vụ Intlayer.

Trong file cấu hình Intlayer của bạn, bạn có thể tùy chỉnh các thiết lập Studio:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... các thiết lập cấu hình khác
  auth: {
    /**
     * Bắt buộc
     *
     * URL của ứng dụng.
     * Đây là URL mà trình chỉnh sửa trực quan sẽ hướng tới.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Bắt buộc
     *
     * Client ID và client secret là bắt buộc để kích hoạt trình chỉnh sửa.
     * Chúng cho phép xác định người dùng đang chỉnh sửa nội dung.
     * Có thể lấy được bằng cách tạo một client mới trong Intlayer Studio - Projects (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Bắt buộc để chỉnh sửa ứng dụng của bạn từ Studio
     *
     * Cho phép trình chỉnh sửa trực quan của CMS tương tác với ứng dụng của bạn.
     * Mặc định: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Tùy chọn
     *
     * Trong trường hợp bạn tự lưu trữ Intlayer Studio, bạn có thể thiết lập URL của Studio.
     *
     * URL của Intlayer Studio.
     * Mặc định, nó được đặt là https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Tùy chọn
     *
     * Trong trường hợp bạn tự lưu trữ Intlayer Studio, bạn có thể thiết lập URL của backend.
     *
     * URL của backend.
     * Mặc định, nó được đặt là https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Nếu bạn chưa có client ID và client secret, bạn có thể lấy chúng bằng cách tạo một client mới trong [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Để xem tất cả các tham số có sẵn, hãy tham khảo [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

## Sử dụng Studio

### Đẩy cấu hình của bạn

Để cấu hình Intlayer Studio, bạn có thể sử dụng các lệnh của [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Nếu bạn sử dụng biến môi trường trong tệp cấu hình `intlayer.config.ts`, bạn có thể chỉ định môi trường mong muốn bằng cách sử dụng đối số `--env`:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Lệnh này sẽ tải cấu hình của bạn lên Intlayer Studio.

### Đẩy một từ điển

Để chuyển đổi các từ điển locale của bạn thành một từ điển từ xa, bạn có thể sử dụng các lệnh của [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Nếu bạn sử dụng biến môi trường trong tệp cấu hình `intlayer.config.ts`, bạn có thể chỉ định môi trường mong muốn bằng cách sử dụng đối số `--env`:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Lệnh này sẽ tải các từ điển nội dung ban đầu của bạn lên, giúp chúng có thể được lấy và chỉnh sửa bất đồng bộ thông qua nền tảng Intlayer.

### Chỉnh sửa từ điển

Sau đó, bạn sẽ có thể xem và quản lý từ điển của mình trong [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Truy cập lập trình với SDK `@intlayer/api`

Ngoài CLI và trình chỉnh sửa trực quan, Intlayer cung cấp một SDK được gõ kiểu trong gói [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Nó cho phép bạn coi Studio như một **cơ sở dữ liệu nội dung headless**: bạn có thể lấy dự án, lấy từ điển và đẩy hoặc cập nhật chúng trực tiếp từ ứng dụng, tập lệnh hoặc CI pipeline của riêng bạn.

SDK xử lý xác thực cho bạn. Miễn là `clientId` và `clientSecret` của bạn có sẵn (trong cấu hình Intlayer hoặc môi trường của bạn), nó sẽ lấy và làm mới token truy cập OAuth2 tự động và ký mọi yêu cầu.

### Cài đặt

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Cách hoạt động: authenticator + endpoints

SDK được chia thành **hai import riêng biệt** có mục đích, để giữ bundle của bạn nhỏ gọn:

1. `createIntlayerCMS`: tạo một **authenticator** nhẹ. Nó chỉ chứa thông tin xác thực và mã token được quản lý; nó không biết gì về bất kỳ domain cụ thể nào.
2. `dictionaryEndpoint`, `projectEndpoint`, …, **endpoint binders** theo từng domain, mỗi cái được import từ đường dẫn con của nó (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Bạn truyền authenticator vào endpoint mà bạn cần.

Vì mỗi endpoint được import riêng biệt, bundle của bạn chỉ bao gồm những domain mà bạn thực sự sử dụng, import `dictionaryEndpoint` không bao giờ kéo theo project, AI, hoặc bất kỳ domain client nào khác.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// Cấu hình là tùy chọn: khi bị bỏ qua, thông tin xác thực được đọc từ
// `@intlayer/config/built`, cái mà phân giải các biến môi trường
// INTLAYER_CLIENT_ID và INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Thông tin xác thực Studio (`clientId` / `clientSecret`) cấp quyền **write access** vào nội dung của bạn. Chỉ tạo authenticator trên **phía server** (server actions, route handlers, scripts, CI). Không bao giờ import nó vào code phía client hoặc để lộ thông tin xác thực của bạn cho trình duyệt.

Nếu bạn không muốn dựa vào cấu hình build-time, hãy truyền thông tin xác thực một cách rõ ràng:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Tùy chọn, cho các backend tự lưu trữ:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Lấy thông tin xác thực của bạn bằng cách tạo khóa truy cập mới trong [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

### Lấy các dự án

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Liệt kê các dự án có thể truy cập với thông tin xác thực của bạn
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Đọc thông tin chi tiết bản địa hóa tổng hợp của dự án đã chọn
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Tìm nạp từ điển

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Liệt kê mọi từ điển từ xa của dự án
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Hoặc lấy một từ điển duy nhất theo khóa
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Đẩy và cập nhật từ điển

Sử dụng Studio như một cơ sở dữ liệu để ghi nội dung trở lại:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Tạo một từ điển mới
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert một loạt từ điển (tạo hoặc cập nhật chúng trong một lệnh gọi)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Cập nhật một từ điển hiện có
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Mẹo: tái sử dụng endpoint đã liên kết để tránh lặp lại:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Trích xuất một phương thức duy nhất

Mỗi phương thức endpoint đã được xác thực và độc lập (nó mang theo xử lý token riêng của mình), vì vậy bạn có thể trích xuất một phương thức và truyền nó xung quanh, ví dụ để inject nó như một dependency:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Đã được xác thực, tự động làm mới token trên mỗi lần gọi
export const pushDictionaries = dictionary.pushDictionaries;

// Cách sử dụng
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Live Content cho phép ứng dụng của bạn phản ánh các thay đổi nội dung Studio trong thời gian chạy. Không cần xây dựng lại hoặc triển khai lại. Khi được bật, các cập nhật sẽ được truyền đến máy chủ Live Content để làm mới các từ điển mà ứng dụng của bạn đang đọc.

Để xem hướng dẫn thiết lập đầy đủ (kích hoạt, khởi động máy chủ Live Content, quy trình phát triển cục bộ và các giới hạn), xem [tài liệu Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md).

- [tài liệu Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/live-sync.md)

## Tự Hosting

Intlayer có thể chạy hoàn toàn trên cơ sở hạ tầng của riêng bạn. Lệnh này chuẩn bị stack Docker Compose (dashboard, API, database và object storage), còn email được gửi qua key Resend của bạn hoặc một SMTP relay:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Để biết hướng dẫn thiết lập hoàn chỉnh, tham khảo biến môi trường, hướng dẫn nâng cấp và các thủ tục sao lưu/khôi phục, hãy xem [Hướng dẫn Tự Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [Hướng dẫn Tự Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

## Gỡ lỗi

Nếu bạn gặp bất kỳ vấn đề nào với Studio, hãy kiểm tra các điều sau:

- Ứng dụng đang chạy.

- Cấu hình [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#auth-configuration) được thiết lập chính xác trong file cấu hình Intlayer của bạn.
  - Các trường bắt buộc:
    - `auth.applicationURL` khớp với URL ứng dụng của bạn.
    - URL Studio (`studio.url`), nếu bạn tự host Studio.

- Đảm bảo rằng cấu hình dự án đã được đẩy lên Intlayer Studio.

- Gói `@intlayer/editor` đã được cài đặt trong ứng dụng của bạn và `editor.enabled` là `true`.

- Trình chỉnh sửa trực quan sử dụng iframe để hiển thị trang web của bạn. Đảm bảo rằng Chính sách Bảo mật Nội dung (CSP) của trang web cho phép URL Studio làm `frame-ancestors` (mặc định là 'https://studio.intlayer.org'). Kiểm tra bảng điều khiển của editor để phát hiện lỗi.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Sự khác biệt giữa Intlayer Studio và visual editor là gì?">

[Trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md) chỉnh sửa từ điển cục bộ và ghi thay đổi vào codebase: ứng dụng được build lại và thay đổi đi qua quy trình review và triển khai thường lệ. Studio chỉnh sửa từ điển từ xa: codebase không bị đụng đến và, khi bật Live Content, trang đang chạy nhận thay đổi mà không cần triển khai. Các nhóm thường dùng cả hai: trình chỉnh sửa cho nội dung do developer sở hữu, Studio cho nội dung mà marketing thay đổi hằng tuần.

- [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)

</Question>
<Question title="i18n làm tăng kích thước bundle của tôi bao nhiêu?">

Ít hơn nhiều so with các cấu hình dựa trên namespace, vì trang không bao giờ tải catalog mà nó không hiển thị. Mã hiển thị trên server phân giải nội dung ngay trên server, và compiler tại thời điểm build thay thế các lệnh gọi `useIntlayer` bằng chính xác các mục từ điển mà component sử dụng, do đó các khóa và ngôn ngữ không sử dụng sẽ bị loại bỏ. [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md) chia phần còn lại theo từng locale. So với các giải pháp thông thường, Intlayer giảm kích thước bundle và trang tới 50%. Xem [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) và [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md).

- [Từ điển động](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/index.md)
- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/benchmark/index.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18next, next-intl hoặc react-i18next mà không cần viết lại component không?">

Có, theo hai cách. Bạn có thể di chuyển nội dung dần dần bằng [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md) hoặc [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md). Hoặc bạn có thể giữ nguyên API hiện tại: [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md) cung cấp chính xác các API tương tự như `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` và `Lingui`, nhưng chạy trên các từ điển Intlayer, nhờ đó chỉ có các lệnh import thay đổi còn mã component vẫn giữ nguyên.

- [hướng dẫn di chuyển từ i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_i18next_to_intlayer.md)
- [hướng dẫn di chuyển từ next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_next-intl_to_intlayer.md)
- [adapter tương thích](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp nguồn của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Đối với quy trình làm việc hoàn toàn tự động, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build trên mã JSX, TSX, Vue và Svelte, tạo từ điển trên mỗi thay đổi mà không cần quản lý khóa thủ công.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: trải nghiệm tương tự trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa, và cảnh báo khi khóa chưa được khai báo ở bất kỳ đâu. Hỗ trợ cả các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa.

</Question>
<Question title="Những nội dung nào nên đưa lên Studio?">

Nội dung thường xuyên thay đổi và không gắn liền với chu kỳ phát hành mã: văn bản trang đích (landing page), bảng giá, thông báo, banner khuyến mãi và các bài viết blog.

</Question>
<Question title="Điều gì xảy ra nếu không thể kết nối tới Studio?">

Ứng dụng sẽ tự động chuyển về khai báo từ điển cục bộ trong codebase, đảm bảo sự cố mạng không bao giờ hiển thị trang trống cho người dùng.

</Question>
<Question title="Tôi có thể tự lưu trữ (self-host) Studio không?">

Có. Studio có thể chạy trên cơ sở hạ tầng của chính bạn cho các nhu cầu mà nội dung không được phép ra khỏi mạng nội bộ. Xem [hướng dẫn self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [hướng dẫn self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>
<Question title="Biên tập viên nội dung có cần nhà phát triển để xuất bản các thay đổi không?">

Không, đó chính là mục đích của từ điển từ xa: biên tập viên đổi văn bản trong Studio và, khi bật [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md), trang đang chạy phản ánh thay đổi mà không phải chờ build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/live.md)

</Question>
<Question title="Tôi có thể tự động hóa CMS thay vì dùng giao diện người dùng không?">

Có. SDK `@intlayer/api` cung cấp các endpoint tương tự như giao diện, cho phép bạn đọc project, lấy từ điển và tự động hóa việc xuất bản thông qua script.

</Question>
<Question title="Studio có hỗ trợ thử nghiệm A/B cho các bản dịch không?">

Có. Từ điển từ xa hỗ trợ [biến thể nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md), và [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md) báo cáo cách mỗi biến thể được hiển thị, nhờ đó một thay đổi về cách diễn đạt có thể được đo lường thay vì tranh luận.

- [biến thể nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/analytics.md)

</Question>
<Question title="Studio có miễn phí không?">

Thư viện Intlayer, CLI, compiler và visual editor miễn phí và mã nguồn mở theo giấy phép Apache 2.0. Studio được host là dịch vụ trả phí tùy chọn, và bạn có thể [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md) thay thế.

- [tự host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
