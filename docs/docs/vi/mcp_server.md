---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Máy chủ MCP Intlayer cho trợ lý AI"
description: "Kết nối máy chủ MCP Intlayer với Cursor, VS Code hoặc Claude Desktop để trợ lý AI đọc tài liệu và hỗ trợ thiết lập Intlayer."
keywords:
  - Máy chủ MCP
  - Quản lý máy chủ
  - Tối ưu hóa
  - Intlayer
  - Tài liệu
  - Thiết lập
  - Tính năng
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Chỉ liệt kê công cụ Studio khi đã kết nối với Intlayer Studio. Thêm công cụ quản trị nền tảng"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Thêm công cụ đăng nhập theo phiên, access key và đẩy cấu hình"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Thêm công cụ analytics và xác thực bằng access key trên máy chủ từ xa"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Thêm thiết lập ChatGPT. Thêm thiết lập Claude Desktop. Thêm giao thức Streamable HTTP và máy chủ từ xa"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Máy chủ MCP Intlayer

Máy chủ **Intlayer MCP (Model Context Protocol)** cung cấp hỗ trợ IDE được trang bị AI, được thiết kế riêng cho hệ sinh thái Intlayer.

## Thiết lập qua Intlayer CLI (khuyên dùng)

Intlayer cung cấp lệnh CLI để tự động cấu hình máy chủ MCP trong dự án của bạn.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Lệnh này sẽ:

1. Hỏi bạn đang sử dụng nền tảng nào (Cursor, VS Code, Claude Code, v.v.).
2. Hỏi bạn muốn sử dụng phương thức vận chuyển nào (Máy chủ cục bộ (stdio) hoặc Máy chủ từ xa (Streamable HTTP)).
3. Cập nhật tệp cấu hình của bạn (ví dụ `.cursor/mcp.json`, `.vscode/mcp.json`, hoặc `.mcp.json` cho Claude Code).

## Tôi có thể sử dụng nó ở đâu?

- Trên các môi trường phát triển hiện đại như **Cursor**, **VS Code**, và bất kỳ IDE nào hỗ trợ giao thức MCP.
- Trên các trợ lý AI yêu thích của bạn như **Claude Desktop**, **Gemini**, **ChatGPT**, v.v.

## Tại sao nên sử dụng Máy chủ Intlayer MCP?

Bằng cách kích hoạt Máy chủ Intlayer MCP trong IDE của bạn, bạn sẽ mở khóa:

- **Tài liệu nhận biết ngữ cảnh**
  Máy chủ MCP tải và cung cấp tài liệu của Intlayer. Giúp tăng tốc quá trình thiết lập, di chuyển dữ liệu, v.v.
  Điều này đảm bảo các gợi ý mã, tùy chọn lệnh và giải thích luôn được cập nhật và phù hợp.

- **Tích hợp CLI thông minh**
  Truy cập và chạy các lệnh Intlayer CLI trực tiếp từ giao diện IDE của bạn. Sử dụng máy chủ MCP, bạn có thể để trợ lý AI của mình chạy các lệnh như `intlayer dictionaries build` để cập nhật từ điển, hoặc `intlayer dictionaries fill` để điền các bản dịch còn thiếu.

> Xem danh sách đầy đủ các lệnh và tùy chọn trong [tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- **Truy cập Studio và Analytics**
  Sau khi đăng nhập, trợ lý có thể thiết lập dự án Intlayer Studio, quản lý dictionary và phân tích người dùng: lưu lượng theo locale và trang, lượt hiển thị nội dung, chuyển đổi và A/B test.

## Máy chủ cục bộ (stdio) và máy chủ từ xa (Streamable HTTP)

Máy chủ MCP có thể được sử dụng theo hai cách:

- Máy chủ cục bộ (stdio)
- Máy chủ từ xa (Streamable HTTP)

### Máy chủ cục bộ (stdio) (khuyến nghị)

Intlayer cung cấp một gói NPM có thể được cài đặt cục bộ trên máy của bạn. Nó có thể được cài đặt trong IDE yêu thích của bạn, như VS Code, Cursor, cũng như trong ứng dụng trợ lý địa phương của bạn, như ChatGPT, Claude Desktop, v.v.

Máy chủ này là cách được khuyến nghị để sử dụng máy chủ MCP. Vì nó tích hợp tất cả các tính năng của máy chủ MCP, bao gồm cả các công cụ CLI.

### Máy chủ từ xa (Streamable HTTP)

Intlayer host máy chủ này tại https://mcp.intlayer.org, dùng transport Streamable HTTP. Máy chủ công khai, miễn phí và không cần xác thực.

Nó không có công cụ CLI, tự động hoàn thành bằng AI, v.v. Không có thông tin xác thực thì chỉ công cụ tài liệu hoạt động. Gửi access key để dùng thêm công cụ Studio và analytics, xem [Công cụ analytics](#cong-cu-analytics).

> Do chi phí lưu trữ máy chủ, không thể đảm bảo tính khả dụng của máy chủ từ xa. Chúng tôi giới hạn số lượng kết nối đồng thời. Chúng tôi khuyến nghị sử dụng phương thức truyền máy chủ cục bộ (stdio) để có trải nghiệm ổn định nhất.

## Setup via Intlayer VS Code extension

1. Mở Command Palette (Ctrl+Shift+P hoặc Cmd+Shift+P).
2. Nhập `Intlayer: Setup MCP`
3. Chọn nền tảng bạn sử dụng (ví dụ: `VSC Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, v.v.).
4. Chọn MCP để cài đặt (stdio, Streamable HTTP)
5. Nhấn Enter.

## Thiết lập thủ công

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Cài đặt trong Cursor

Theo dõi [tài liệu chính thức](https://docs.cursor.com/context/mcp) để cấu hình máy chủ MCP trong Cursor.

Trong thư mục gốc dự án của bạn, thêm tệp cấu hình `.cursor/mcp.json` sau:

#### Máy chủ cục bộ (stdio) (khuyến nghị)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Máy chủ từ xa (Streamable HTTP)

Trỏ MCP client của bạn tới dịch vụ được host:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Với `@latest`, `npx` lấy phiên bản phát hành mới nhất mỗi lần khởi động thay vì dùng lại bản trong cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Cài đặt trong VS Code

Theo dõi [tài liệu chính thức](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) để cấu hình máy chủ MCP trong VS Code.

Để sử dụng Intlayer MCP Server với VS Code, bạn cần cấu hình nó trong workspace hoặc cài đặt người dùng của bạn.

#### Máy chủ cục bộ (stdio) (khuyến nghị)

Tạo một file `.vscode/mcp.json` trong thư mục gốc dự án của bạn:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Máy chủ từ xa (Streamable HTTP)

Trỏ MCP client của bạn tới dịch vụ được host:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Cài đặt trong ChatGPT

#### Máy chủ từ xa (Streamable HTTP)

Theo dõi [tài liệu chính thức](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) để cấu hình máy chủ MCP trong ChatGPT.

1. Truy cập vào [bảng điều khiển promt](https://platform.openai.com/prompts)
2. Nhấn vào `+ Create`
3. Nhấn vào `Tools (Create or +)`
4. Chọn `MCP Server`
5. Nhấn vào `Add new`
6. Điền các trường sau:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Nhấn vào `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Cài đặt trong Claude Desktop

Theo dõi [tài liệu chính thức](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) để cấu hình máy chủ MCP trong Claude Desktop.

Đường dẫn file cấu hình:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Máy chủ cục bộ (stdio) (khuyến nghị)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Máy chủ từ xa (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Thiết Lập trong Claude Code (CLI)

Theo dõi [tài liệu chính thức](https://modelcontextprotocol.io/quickstart/user) để cấu hình MCP server trong Claude Code.

#### Local server (stdio) (recommended)

Để kết nối máy chủ Intlayer MCP với Claude Code bằng stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Remote server (Streamable HTTP)

Để kết nối máy chủ Intlayer MCP với Claude Code bằng Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Sử dụng MCP Server qua CLI

Bạn cũng có thể chạy trực tiếp máy chủ Intlayer MCP từ dòng lệnh để thử nghiệm, gỡ lỗi hoặc tích hợp với các công cụ khác.

```bash
# Cài đặt toàn cục
npm install -g @intlayer/mcp

# Hoặc sử dụng trực tiếp với npx (khuyến nghị)
npx @intlayer/mcp
```

## Thiết lập Intlayer Studio từ trợ lý của bạn

Trên máy chủ cục bộ, trợ lý có thể đăng nhập thay bạn và kết nối ứng dụng của bạn với Intlayer Studio. Ví dụ, hãy yêu cầu:

> Đăng nhập cho tôi vào Intlayer Studio, tạo dự án cho ứng dụng này, kết nối nó, rồi đẩy cấu hình và nội dung lên.

| Công cụ                                          | Dùng để                                                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| `intlayer-login`                                 | Đăng nhập qua trình duyệt. Phiên kéo dài 2 giờ và dùng chung với CLI         |
| `intlayer-session-get`                           | Hiển thị người dùng đã đăng nhập cùng tổ chức, dự án và môi trường đang chọn |
| `intlayer-organization-select`                   | Làm việc trong tổ chức khác                                                  |
| `intlayer-cms-project-create`, `-select`         | Tạo hoặc chọn dự án                                                          |
| `intlayer-cms-environment-create`, `-select`     | Tạo hoặc chọn môi trường                                                     |
| `intlayer-access-key-create`, `-list`, `-delete` | Quản lý access key của dự án                                                 |
| `intlayer-config-push`                           | Xuất bản cấu hình cục bộ: locale, editor, feature flag                       |
| `intlayer-push`                                  | Xuất bản nội dung cục bộ                                                     |
| `intlayer-logout`                                | Xóa phiên khỏi máy của bạn                                                   |

`intlayer-access-key-create` ghi `INTLAYER_CLIENT_ID` và `INTLAYER_CLIENT_SECRET` vào tệp môi trường của ứng dụng, thêm tệp đó vào `.gitignore` và bật thông tin xác thực trong `intlayer.config`. Secret không hiển thị trong cuộc trò chuyện. Mặc định, key có thể đọc và ghi nội dung, cấu hình và feature flag, nhưng không được xóa.

Tổ chức, dự án và môi trường chọn theo cách này chỉ áp dụng cho phiên: dashboard của bạn không đổi. CLI dùng chung phiên, nên `intlayer push` dùng môi trường được chọn gần nhất. Truyền `--env production` để quay lại production.

> Phiên có cùng quyền với tài khoản của bạn, trừ việc xóa dự án và tổ chức.

### Những công cụ nào được liệt kê

Để ngữ cảnh của trợ lý luôn gọn, máy chủ chỉ liệt kê những công cụ có thể dùng được:

- **Chưa kết nối với Studio**: tài liệu, các công cụ CLI cục bộ và `intlayer-login` trên máy chủ cục bộ.
- **Đã kết nối** bằng phiên hoặc access key: thêm nội dung, dự án, access key, analytics, cơ sở dữ liệu, feature flag, `intlayer-push` và `intlayer-pull`.

Danh sách được cập nhật sau khi bạn đăng nhập hoặc đăng xuất. Nếu client không hiển thị công cụ mới, hãy kết nối lại máy chủ MCP.

Trên máy chủ từ xa, `intlayer-login` không khả dụng. Gửi session token trong header `Authorization: Bearer <session-token>`, hoặc dùng access key. Khi đó `intlayer-access-key-create` trả về secret ngay trong cuộc trò chuyện.

## Công cụ quản trị nền tảng

Các công cụ này dành cho admin của nền tảng, ví dụ trên một instance self-hosted. Chúng chỉ được liệt kê trên máy chủ cục bộ, sau khi admin đăng nhập bằng `intlayer-login`. Access key của admin cũng dùng được nếu có quyền `user:admin`.

| Công cụ                               | Dùng để                                                                                       |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Liệt kê các tài khoản, đăng ký mới nhất trước                                                 |
| `intlayer-admin-user-deletion-impact` | Xem các phiên, workspace và dự án bị xóa cùng với một tài khoản                               |
| `intlayer-admin-user-sessions-revoke` | Đăng xuất một tài khoản khỏi mọi trình duyệt và CLI                                           |
| `intlayer-admin-user-delete`          | Xóa vĩnh viễn một tài khoản, các phiên của tài khoản đó và những workspace không ai khác dùng |

Việc đóng phiên và xóa tài khoản cần email của tài khoản và một lý do. Máy chủ ghi lại cùng với admin đã yêu cầu. Không thể xóa theo cách này tài khoản của chính bạn, các admin khác và tài khoản có gói đăng ký đang hoạt động.

## Công cụ analytics

Máy chủ trả lời các câu hỏi như "locale nào tăng trưởng trong tháng này?", "khách truy cập người Pháp vào trang nào đầu tiên?" hay "vì sao chuyển đổi giảm tuần trước?" dựa trên analytics do dự án Intlayer Studio của bạn thu thập.

| Công cụ                                  | Dùng để                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Liệt kê các dimension và metric có sẵn, thời gian lưu dữ liệu, locale và thử nghiệm A/B                    |
| `intlayer-analytics-run-report`          | Lượt xem trang, khách truy cập, trang đích, lượt hiển thị nội dung và chuyển đổi theo ngày, locale, trang… |
| `intlayer-analytics-run-realtime-report` | Hoạt động trong 60 phút gần nhất                                                                           |
| `intlayer-analytics-list-annotations`    | Các sự kiện có ngày giải thích một thay đổi: chỉnh sửa nội dung, commit repository, locale mới, thử nghiệm |
| `intlayer-analytics-page-flow`           | Luồng điều hướng từ một trang                                                                              |

Báo cáo chỉ chứa dữ liệu tổng hợp, ẩn danh. Mọi ngày tháng theo UTC.

### Phễu

Một phễu theo dõi các lượt truy cập qua những bước có thứ tự, mỗi bước đạt được bằng một trang hoặc một mục tiêu `track()`.

| Công cụ                   | Dùng để                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `intlayer-funnel-list`    | Liệt kê các phễu đã lưu và các bước của chúng                                              |
| `intlayer-funnel-targets` | Liệt kê các trang và mục tiêu `track()` mà một bước có thể dùng                            |
| `intlayer-funnel-report`  | Tỷ lệ chuyển đổi, thời gian trung vị và lượt thoát của mỗi bước, theo ngôn ngữ và quốc gia |
| `intlayer-funnel-create`  | Lưu một phễu, hiển thị trên trang **Analytics** của dashboard                              |
| `intlayer-funnel-update`  | Đổi tên phễu hoặc thay các bước của phễu                                                   |
| `intlayer-funnel-delete`  | Xóa một phễu đã lưu                                                                        |

Tạo, sửa và xóa phễu cần quyền **ANALYTICS : WRITE**.

### Xác thực

Trên máy chủ cục bộ, đăng nhập bằng `intlayer-login`. Để truy cập lâu dài, tạo access key trong dashboard dự án (**Project settings > Access keys**) và bật quyền **ANALYTICS : READ**. Chỉ giữ những quyền trợ lý cần.

<Tabs>
  <Tab label="Máy chủ cục bộ (stdio)" value="local-server">

Đặt thông tin xác thực làm biến môi trường của máy chủ:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Máy chủ từ xa (Streamable HTTP)" value="remote-server">

Gửi thông tin xác thực dưới dạng header:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Tránh dán client secret vào chat: nó sẽ được lưu trong lịch sử trò chuyện.

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tôi có cần tài khoản Intlayer để dùng MCP server không?">

Với các tính năng cơ bản thì không. Không cần đăng nhập, bạn vẫn tìm kiếm được tài liệu, và server cục bộ còn chạy các công cụ CLI như build và content test. Công cụ Studio và analytics cần `intlayer-login` hoặc access key. Dịch bằng `intlayer-fill` cần quyền truy cập AI, bằng API key của nhà cung cấp riêng hoặc tài khoản Intlayer.

</Question>

<Question title="Trợ lý AI có thể dịch ứng dụng của tôi qua Intlayer MCP server không?">

Có, trên server cục bộ. Tool `intlayer-fill` dịch nội dung còn thiếu, và bạn có thể giới hạn theo khóa từ điển, tệp, locale đầu ra hoặc thay đổi git. Nó ghi vào tệp nội dung, nên hãy review diff sau đó. Yêu cầu trợ lý chạy `intlayer-content-test` để xem còn thiếu gì. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md).

</Question>

<Question title="Intlayer MCP server và Agent Skills khác nhau thế nào?">

MCP server là một tiến trình đang chạy, cung cấp các tool để trợ lý gọi: tra cứu tài liệu, lệnh CLI và thao tác Studio. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md) là các tệp hướng dẫn được sao chép vào dự án, giải thích cách viết code Intlayer cho framework của bạn. Hai thứ phối hợp tốt với nhau.

</Question>

</FAQ>
