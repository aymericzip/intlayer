---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "Đổi tên cấu hình `liveSync` thành `liveContent`. Chế độ proxy (`intlayer live 3000:4143`), route live nằm dưới `/_intlayer`, `liveSyncURL` không bắt buộc (chỉ origin), trang cập nhật không cần tải lại ở mọi chế độ import, không ghi gì vào `.intlayer`"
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

## Nội dung được cập nhật như thế nào

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Trình duyệt** giữ một luồng sự kiện mở khi component hiển thị nội dung. Khi một dictionary đang hiển thị thay đổi, chúng chỉ tải dictionary đó ở locale đang hiển thị, rồi render lại các component đọc nó.
- **Server của bạn** kiểm tra trạng thái tối đa một lần mỗi giây khi render và trong lúc đó phục vụ nội dung cũ. Khi được khởi động bởi `intlayer live`, nó nhận thay đổi ngay khi chúng xảy ra.
- **React Native** kiểm tra trạng thái mỗi 10 giây khi ứng dụng ở foreground.

Mỗi framework render thay đổi theo cách sau:

| Framework                                                 | Render phía server                                                                 | Trình duyệt                                                    |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Next.js                                                   | Render nội dung mới và gửi cùng HTML. Các trang đang mở làm mới Server Components. | Hydrate với nội dung server đã gửi, rồi theo dõi các thay đổi. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Các component render nội dung của bản build.                                       | Hydrate với nội dung của bản build, rồi hiển thị nội dung mới. |
| Ứng dụng single-page Vite                                 | Không.                                                                             | Hiển thị nội dung mới.                                         |
| Trang Astro, loader, route API (`getIntlayer`)            | Đọc nội dung mới.                                                                  | Các island theo framework của chúng ở trên.                    |
| React Native                                              | Không.                                                                             | Hiển thị nội dung mới.                                         |

[Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md) dùng cùng kết nối này. Không có Live Content, `intlayer build` sẽ đưa giá trị flag và các thử nghiệm từ Studio vào khi đã cấu hình access key.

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
</Steps>

## Ghi chú và ràng buộc

- Một trang Next.js được render lúc build (tĩnh) giữ nội dung của bản build trong Server Components: hãy chuyển nó sang dynamic để hiển thị thay đổi. Các component client cập nhật trên mọi trang.
- Khi `liveContent.url` nằm trên origin khác với trang của bạn, chỉ các trang thuộc tên miền của `auth.applicationURL` và các trang cục bộ mới đọc được các route live. Các origin khác nhận `403`.
- Một `liveContent.url` ở origin khác với site của bạn phải được cho phép trong `connect-src` của chính sách bảo mật (CSP).
- Nếu không thể truy cập `intlayer live`, các trang đang mở giữ nội dung nhận được gần nhất và tự kết nối lại.
- Các route `/_intlayer` là công khai và chỉ đọc. Nội dung và flag chỉ thay đổi trong Studio, bằng tài khoản hoặc access key có quyền ghi. `clientSecret` không bao giờ đến trình duyệt.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Tài liệu tham khảo cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Hướng dẫn Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)
