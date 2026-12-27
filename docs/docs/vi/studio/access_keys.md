---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Khóa truy cập: tạo và quản lý thông tin xác thực Intlayer Studio"
description: "Tạo khóa truy cập Intlayer Studio, lấy client ID và client secret, chọn quyền, rồi làm mới hoặc xóa khóa."
keywords:
  - Khóa truy cập
  - Client ID
  - Client secret
  - API key
  - Quyền
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Khóa truy cập Intlayer Studio

Khóa truy cập gồm một **client ID** và một **client secret** để kết nối ứng dụng, CLI hoặc CI của bạn với một dự án Studio.

**Ở đâu:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), khi đã chọn dự án.

## Mục lục

<TOC/>

## Tạo khóa truy cập

> Nhanh nhất: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/login.md) mở Studio và cung cấp thông tin xác thực cho bạn.

Làm thủ công:

<Steps>
<Step number={1} title="Mở phần khóa truy cập">

Chọn dự án, mở [Dự án > Khóa truy cập](https://studio.intlayer.org/projects#access-keys) rồi nhấp **Tạo khóa truy cập**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Đặt tên và giới hạn">

- **Tên**: mỗi mục đích một khóa (`local`, `ci`, `production`) giúp xử lý dễ hơn khi bị rò rỉ.
- **Ngày hết hạn**: từ 1 ngày đến 3 năm, một ngày tùy chỉnh hoặc không hết hạn.
- **Quyền**: xem [Chọn quyền](#chon-quyen).
- **Phạm vi môi trường** và **Phạm vi ngôn ngữ**: giới hạn khóa ở một số môi trường hoặc ngôn ngữ. Mỗi tùy chọn chỉ hiện khi dự án có nhiều hơn một. Khóa giới hạn ở một số ngôn ngữ [không thể ghi từ điển](#chon-quyen).
- **Địa chỉ IP được phép** (không bắt buộc): xem [Giới hạn địa chỉ IP](#gioi-han-đia-chi-ip).

</Step>
<Step number={3} title="Sao chép thông tin xác thực">

Sao chép client ID và client secret vào tệp `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Tham chiếu trong cấu hình">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Client secret có thể cho quyền ghi vào nội dung của bạn. Hãy giữ nó ở phía server, không bao giờ commit và không để lộ ra trình duyệt.

## Chọn quyền

Bạn chỉ có thể cấp cho khóa những quyền mà chính bạn có.

Khóa giới hạn ở một số ngôn ngữ có thể đọc từ điển nhưng không thể ghi, vì `intlayer push` gửi tất cả ngôn ngữ cùng lúc. Điều này cũng áp dụng cho khóa của thành viên bị giới hạn ở một số ngôn ngữ.

| Danh mục           | Quyền            | Được chọn mặc định | Cần để                                                                                                                             |
| ------------------ | ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Nội dung           | **Từ điển**      | Có                 | Push và pull từ điển                                                                                                               |
| Cơ sở dữ liệu      | **Bảng**         | Không              | Đọc hoặc push các bảng của [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_database.md) |
| Cơ sở dữ liệu      | **Bản ghi**      | Không              | Đọc hoặc ghi bản ghi                                                                                                               |
| Phát triển         | **Cờ tính năng** | **Đọc** và **Ghi** | Đọc và push [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/feature_flags.md)                         |
| Thông tin chi tiết | **Phân tích**    | Không              | Đọc số liệu phân tích, ví dụ qua [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)         |
| Cài đặt            | **Dự án**        | Có                 | Push cấu hình của bạn                                                                                                              |

Các danh mục **Cơ sở dữ liệu**, **Phát triển** và **Thông tin chi tiết** theo thanh bên: nếu mục đó bị ẩn, hãy nhấp **Xem thêm tùy chọn** để hiện các quyền của nó. Những quyền đã chọn trong danh mục bị ẩn được liệt kê bên dưới nút.

## Giới hạn địa chỉ IP

Giới hạn này không bắt buộc: mặc định, khóa hoạt động từ mọi địa chỉ. Để thiết lập, hãy nhập vào **Địa chỉ IP được phép** mỗi dòng một địa chỉ IPv4 hoặc IPv6, hoặc một dải CIDR:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Request từ bất kỳ địa chỉ nào khác đều bị từ chối với lỗi `ACCESS_KEY_IP_NOT_ALLOWED`, kể cả khi secret hợp lệ.

- Hãy dùng cho các client có địa chỉ đi ra cố định, chẳng hạn server production. Hầu hết CI runner và kết nối gia đình đều đổi địa chỉ.
- Nếu server của bạn cũng có địa chỉ IPv6, hãy thêm cả địa chỉ đó.
- Địa chỉ được đặt khi tạo khóa. Để thay đổi, hãy tạo khóa mới.
- MCP server được lưu trữ sẵn gọi Studio từ địa chỉ của chính nó, nên khóa bị giới hạn không hoạt động với server này.

## Ai có thể dùng khóa

Khóa hoạt động với tư cách thành viên đã tạo ra nó. Chỉ thành viên đó mới xem được client secret, làm mới hoặc xóa khóa. Các thành viên khác của dự án, kể cả admin, chỉ thấy tên, quyền và secret đã che.

## Làm mới khóa

Nhấp **Làm mới** trên khóa để tạo client secret mới. Secret cũ và các phiên mở bằng nó ngừng hoạt động ngay, vì vậy hãy cập nhật mọi nơi đang dùng. Client ID không đổi.

<StudioView page="projects#access-keys" highlight="refresh" />

## Xóa khóa

Nhấp **Xóa** trên khóa, rồi giữ nút để xác nhận. Không thể hoàn tác thao tác này: các ứng dụng dùng khóa sẽ mất quyền truy cập Studio.

## Các câu hỏi thường gặp

<FAQ>

<Question title="Vì sao client secret bị che bằng dấu sao?">

Khóa do thành viên khác tạo, hoặc bạn không có quyền ghi vào dự án. Chỉ người tạo khóa mới thấy toàn bộ secret. Hãy tạo khóa của riêng bạn.

</Question>
<Question title="Vì sao nút Tạo khóa truy cập bị vô hiệu hóa?">

Bạn cần quyền ghi vào dự án. Hãy nhờ admin của dự án đổi vai trò của bạn trong [Dự án > Thành viên](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Vì sao intlayer push thất bại với lỗi quyền?">

Có thể khóa bị giới hạn ở một số ngôn ngữ, hoặc thuộc về một thành viên bị giới hạn như vậy. Hãy tạo khóa không giới hạn ngôn ngữ từ tài khoản có quyền truy cập mọi ngôn ngữ.

</Question>
<Question title="Vì sao tôi nhận được ACCESS_KEY_IP_NOT_ALLOWED?">

Khóa bị giới hạn ở một số địa chỉ IP và request của bạn đến từ địa chỉ khác. Hãy kiểm tra địa chỉ đi ra của server, rồi tạo khóa cho phép địa chỉ đó.

</Question>
<Question title="Secret của tôi bị rò rỉ. Tôi nên làm gì?">

Làm mới khóa, hoặc xóa nếu không còn gì dùng nó, rồi cập nhật các biến môi trường.

</Question>

</FAQ>

## Liên kết hữu ích

- [Tìm mọi thứ trong Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/navigation.md)
- [Thành viên và vai trò](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/login.md)
- [Cấu hình xác thực](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md#cau-hinh-auth-(auth)>)
