---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Cập nhật nội dung ứng dụng trên production mà không cần rebuild
description: Cập nhật nội dung của một ứng dụng đang chạy, kể cả trên production, từ Intlayer Studio hoặc trình chỉnh sửa trực quan, không cần build lại hay deploy lại.
keywords:
  - Đồng bộ trực tiếp
  - Live Content
  - Studio
  - Trình chỉnh sửa trực quan
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit và SolidStart render nội dung mới trên server, route `/_intlayer/health`, tùy chọn `--snapshot`, `intlayer live` dừng cùng ứng dụng của bạn. Đổi tên cấu hình `liveSync` thành `liveContent`. Chế độ proxy (`intlayer live 3000:4143`), các route live dưới `/_intlayer`, `liveSyncURL` tùy chọn (chỉ origin), trang cập nhật không cần tải lại ở mọi chế độ import, không ghi gì vào `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Được tách từ tài liệu Intlayer CMS sang trang riêng"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Thêm tài liệu đồng bộ trực tiếp"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Thay thế trường `hotReload` bằng `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content cập nhật nội dung của một ứng dụng đang chạy, kể cả trên production, không cần rebuild hay deploy lại: các thay đổi thực hiện trong [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) hoặc trình chỉnh sửa trực quan sẽ đến được ứng dụng. Các trang đang mở cập nhật mà không cần tải lại, và server của bạn render nội dung mới.

Ứng dụng của bạn giữ nội dung của bản build. `intlayer live` chạy bên cạnh, giữ các thay đổi từ Studio trong bộ nhớ và chỉ phục vụ những dictionary đã thay đổi kể từ lần build. Nó không bao giờ ghi vào `.intlayer`, nên chạy được trong container chỉ đọc.

## Mục lục

<TOC/>

## Bật Live Content

<Steps>
<Step number={1} title="Bật nó trong cấu hình của bạn">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Access key của dự án, để nhận các thay đổi từ Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Hãy build lại ứng dụng sau thay đổi này: mỗi dictionary mang một revision mà Live Content dùng để so sánh. Live Content hoạt động với mọi `importMode`.

Các route live luôn nằm dưới `/_intlayer`. Khi không có `liveContent.url`, các trang tìm chúng trên origin của ứng dụng: chế độ proxy bên dưới phục vụ chúng ở đó, nên nó chạy trên mọi domain mà không cần thay đổi CORS hay CSP.

</Step>
<Step number={2} title="Khởi động ứng dụng phía sau intlayer live">

`intlayer live 3000:4143` lắng nghe cổng `3000`, khởi động ứng dụng của bạn trên cổng `4143`, chuyển tiếp mọi request cho nó và phục vụ các route live dưới `/_intlayer`. Ứng dụng nhận cổng của mình qua biến môi trường `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite không đọc `PORT`: hãy đưa cổng thứ hai cho nó bằng `--port`. Với `--strictPort`, Vite dừng lại thay vì chuyển sang cổng khác khi cổng này đã bị chiếm.

  </Tab>
  <Tab label="Server Node" value="node">

Với server được tạo bởi TanStack Start, React Router, Nuxt, SvelteKit, SolidStart hoặc Astro và đọc `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Ứng dụng chạy trên thiết bị, không nằm sau proxy: hãy chạy `intlayer live` riêng và trỏ `liveContent.url` tới IP của máy tính.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 trên trình giả lập Android
},
```

  </Tab>
</Tabs>

Khi không có cổng, `intlayer live` chạy riêng và không phục vụ ứng dụng của bạn. Đặt `liveContent.url` là origin của nó, không có path: `intlayer live` lắng nghe cổng của URL này (`4000` nếu không có).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` dừng khi khởi động nếu một `liveContent.url` cục bộ không trỏ tới cổng mà nó lắng nghe, ví dụ `http://localhost:4000` với `intlayer live 3000:4143`. Phía sau reverse proxy, nơi URL công khai có cổng khác, hãy đặt `liveContent.port` là cổng mà `intlayer live` lắng nghe.

</Step>
<Step number={3} title="Chỉnh sửa một dictionary trong Studio">

Mở ứng dụng và lưu một thay đổi trong Studio: các component hiển thị dictionary này sẽ cập nhật trong vài giây.

</Step>
</Steps>

## Hai cách chạy intlayer live

|                           | Đứng sau `intlayer live` (proxy)              | Trên cổng riêng                                                           |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------------- |
| Lệnh                      | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                       |
| `liveContent.url`         | Không đặt                                     | Origin công khai của `intlayer live`                                      |
| Cổng công khai            | Một                                           | Hai: ứng dụng và `intlayer live`                                          |
| `connect-src` trong CSP   | Không đổi                                     | Phải cho phép `liveContent.url`                                           |
| Nếu `intlayer live` ngừng | Trang web cũng ngừng                          | Trang web giữ nội dung nhận lần cuối                                      |
| Chọn khi                  | Bạn tự khởi động server của ứng dụng          | Ứng dụng tĩnh trên CDN, chạy trên thiết bị hoặc đã đứng sau proxy của bạn |

### Đứng sau intlayer live

![Chế độ proxy: trình duyệt chỉ giao tiếp với intlayer live, thành phần này chuyển tiếp request tới web server và nhận thay đổi từ Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` kết nối với Studio bằng access key và nhận từng thay đổi.
2. Nó chuyển tiếp mọi request tới web server của bạn, trừ các request dưới `/_intlayer`.
3. Trình duyệt nhận trang và thay đổi từ cùng một origin.

### Trên cổng riêng

![Cổng riêng: trình duyệt nhận trang từ web server và thay đổi từ intlayer live đang lắng nghe trên cổng khác](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` kết nối với Studio bằng access key và nhận từng thay đổi.
2. Web server đọc nội dung đã thay đổi từ `intlayer live` để render trang.
3. Trình duyệt nhận trang từ trang web của bạn và thay đổi từ `liveContent.url`.

## Nội dung được cập nhật như thế nào

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Trình duyệt** giữ một luồng sự kiện mở khi component hiển thị nội dung. Khi một dictionary đang hiển thị thay đổi, chúng chỉ tải dictionary đó ở locale đang hiển thị, rồi render lại các component đọc nó.
- **Server của bạn** giữ các dictionary đã thay đổi trong bộ nhớ: render một trang không bao giờ gửi request. Khi được `intlayer live` (`--with`) khởi động, nó bắt đầu với nội dung hiện tại và nhận thay đổi ngay khi xảy ra. Khi chạy riêng, nó kiểm tra trạng thái tối đa một lần mỗi giây khi render và trong lúc đó phục vụ nội dung cũ.
- **React Native** kiểm tra trạng thái mỗi 10 giây khi ứng dụng ở foreground.

Mỗi framework render thay đổi theo cách sau:

| Framework                                                 | Render phía server                                                                 | Trình duyệt                                                    |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Next.js                                                   | Render nội dung mới và gửi cùng HTML. Các trang đang mở làm mới Server Components. | Hydrate với nội dung server đã gửi, rồi theo dõi các thay đổi. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Render nội dung mới và gửi cùng HTML.                                              | Hydrate với nội dung server đã gửi, rồi theo dõi các thay đổi. |
| Server khác (Angular, Preact, Lit, Solid 2, Vue SSR)      | Các component render nội dung của bản build.                                       | Hydrate với nội dung của bản build, rồi hiển thị nội dung mới. |
| Ứng dụng single-page Vite                                 | Không.                                                                             | Hiển thị nội dung mới.                                         |
| Trang Astro, loader, route API (`getIntlayer`)            | Đọc nội dung mới.                                                                  | Các island theo framework của chúng ở trên.                    |
| React Native                                              | Không.                                                                             | Hiển thị nội dung mới.                                         |

SvelteKit cần một hook để gửi nội dung cùng HTML. Nếu không có, component render nội dung của bản build trên server:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` là hook sẵn có của bạn, nếu có
export const handle = sequence(handleLiveContent, handleLocale);
```

Sau một thay đổi, các trang Next.js đang mở làm mới Server Components vào một thời điểm ngẫu nhiên trong 3 giây, để không cùng lúc gọi tới server.

[Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md) dùng cùng kết nối này. Không có Live Content, `intlayer build` sẽ đưa giá trị flag và các thử nghiệm từ Studio vào khi đã cấu hình access key.

## Với Intlayer Database

`intlayer live` cũng phục vụ [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md):

- Các lần đọc bảng `publicRead` từ trình duyệt được giữ trong bộ nhớ cho đến khi một trong các bảng đó thay đổi, tối đa 60 giây. Nếu `intlayer live` không phản hồi, trình duyệt sẽ hỏi backend của Intlayer.
- Với `database.exposeFunctions: true`, trình duyệt có thể gọi các [hàm `query` và `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md#chay-code-cua-ban-tren-server) trong các file `.db` của bạn. Chúng chạy trong `intlayer live`, với các biến môi trường của nó và các file `.env` của bạn.

## Deploy Live Content

<Steps>
<Step number={1} title="Mở một cổng duy nhất">

Ở chế độ proxy, ứng dụng của bạn và các route live dùng chung cổng công khai (`3000` ở trên). Với Docker, chỉ publish cổng này. Phía sau một domain, hãy chuyển tiếp toàn bộ site tới nó: không cần subdomain hay route bổ sung.

</Step>
<Step number={2} title="Giữ luồng sự kiện không bị buffer">

`intlayer live` trả lời `/_intlayer/events` bằng `X-Accel-Buffering: no`, mà nginx tuân theo. Với reverse proxy hoặc load balancer khác, hãy tắt buffering response cho path này và cho phép các kết nối được giữ mở.

</Step>
<Step number={3} title="Cho phép nó truy cập backend của Intlayer">

`intlayer live` giữ một kết nối HTTPS mở tới `studio.backendURL` (mặc định `https://back.intlayer.org`) để nhận các thay đổi từ Studio. Hãy cho phép kết nối đi ra này.

</Step>
<Step number={4} title="Khởi động lại không cần Studio" isOptional={true}>

Khi khởi động, `intlayer live` tải các thay đổi đã thực hiện trong Studio kể từ bản build, rồi khởi động ứng dụng. Nó chờ tối đa 3 giây: nếu Studio không trả lời kịp, ứng dụng khởi động với nội dung bản build và cập nhật khi Studio trả lời.

Để khởi động với nội dung nhận lần cuối, hãy cung cấp một tệp trên volume còn tồn tại sau khi khởi động lại:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Tệp cũ hơn bản build sẽ bị bỏ qua.

</Step>
</Steps>

## Kiểm tra hoạt động

### Bằng tiện ích trình duyệt

[Tiện ích Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/chrome_extension.md) kiểm tra từng liên kết trong các sơ đồ trên ngay trên trang đã triển khai. Trước tiên hãy đẩy cấu hình bằng `npx intlayer config push` để Studio biết dự án dùng Live Content.

1. Mở trang web, rồi mở tiện ích và nhấn **Kiểm tra máy chủ live**.
2. Đăng nhập Studio, rồi nhấn **Kiểm tra máy chủ live** ở dòng **Nội dung live**.

Studio gửi một bài kiểm tra tới `intlayer live`, và tiện ích xác nhận trang của bạn đọc được nó:

| Liên kết                        | Khi thất bại                                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Studio tới `intlayer live`      | Kiểm tra `intlayer live` đang chạy, access key thuộc đúng dự án và môi trường này, và nó truy cập được `studio.backendURL`.      |
| `intlayer live` và web server   | Proxy: ứng dụng phải lắng nghe ở cổng thứ hai. Cổng riêng: chỉ là cảnh báo, vì trang tĩnh không có server đọc thay đổi.          |
| `intlayer live` tới trình duyệt | Kiểm tra `liveContent.url`, `connect-src` của CSP, `auth.applicationURL`, và không reverse proxy nào buffer `/_intlayer/events`. |

### Bằng một request

`/_intlayer/health` trả về trạng thái của `intlayer live`. Ở chế độ proxy, gọi trên trang web. Trên cổng riêng, gọi trên `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, hoặc `standalone` khi ở cổng riêng.
- `isStudioConnected`: kết nối tới Studio có đang mở không.
- `lastCheckId`: bài kiểm tra cuối Studio gửi.
- `isApplicationReachable`: ứng dụng có trả lời trên cổng của nó không. `null` khi ở cổng riêng.
- `isReadByServer`: đã có server đọc các route live kể từ khi `intlayer live` khởi động chưa.

## Ghi chú và ràng buộc

- Trang được render lúc build (tĩnh) được phục vụ với nội dung của bản build. Component trên trang hiển thị thay đổi trong trình duyệt, trừ Server Components của Next.js: hãy để trang là động để cập nhật chúng.
- `intlayer live` dừng khi ứng dụng khởi động bằng `--with` dừng, với cùng exit code: container hoặc trình quản lý tiến trình khởi động lại cả hai.
- Khi `liveContent.url` nằm trên origin khác với trang của bạn, chỉ các trang thuộc tên miền của `auth.applicationURL` và các trang cục bộ mới đọc được các route live. Các origin khác nhận `403`.
- Một `liveContent.url` ở origin khác với site của bạn phải được cho phép trong `connect-src` của chính sách bảo mật (CSP).
- Nếu không thể truy cập `intlayer live`, các trang đang mở giữ nội dung nhận được gần nhất và tự kết nối lại.
- Các route `/_intlayer` là công khai và chỉ đọc. Ngoại lệ là các hàm trong file `.db` của bạn, khi bật `database.exposeFunctions`. Nội dung và flag chỉ thay đổi trong Studio, bằng tài khoản hoặc access key có quyền ghi. `clientSecret` không bao giờ đến trình duyệt.
- Khách truy cập có thể đọc mọi flag và dictionary được phục vụ. Đừng bao giờ đặt secret trong đó, và hãy kiểm tra quyền trên server của bạn, không phải bằng flag.

## FAQ

<FAQ>

<Question title="intlayer live có ghi vào thư mục .intlayer không?">

Không. Nó đọc `.intlayer` khi khởi động và giữ các thay đổi từ Studio trong bộ nhớ. Container của bạn có thể mount nó ở chế độ chỉ đọc.

</Question>
<Question title="Live Content có làm trang của tôi chậm hơn không?">

Không. Các component không bao giờ chờ Live Content: cho đến khi dictionary đã thay đổi được tải, chúng hiển thị nội dung cũ. Chỉ những dictionary đã thay đổi kể từ lần build mới được tải. Một bản build không có `liveContent` sẽ loại mã Live Content khỏi bundle.

</Question>
<Question title="Tôi có cần importMode: 'fetch' không?">

Không. Mọi chế độ import đều theo các thay đổi từ Studio.

</Question>

</FAQ>

## Liên kết hữu ích

- [Tiện ích trình duyệt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Hướng dẫn Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
