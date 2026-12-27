---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App của Intlayer: tự động dịch trong pull request"
description: "Cài đặt GitHub App của Intlayer để dịch nội dung còn thiếu trong pull request, kiểm tra các locale bắt buộc và commit các chỉnh sửa từ Intlayer Studio vào kho mã của bạn."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Dịch tự động
  - CI/CD
  - Intlayer
  - Bản địa hóa
  - Công cụ phát triển
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Lịch sử ban đầu"
author: aymericzip
---

# GitHub App: tự động dịch trong pull request của bạn

[GitHub App của Intlayer](https://github.com/apps/intlayer-i18n) kết nối kho mã của bạn với Intlayer. Sau khi cài đặt, app sẽ:

- mở một pull request chứa các workflow dịch và kiểm tra nội dung của bạn,
- cho phép [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) commit vào các kho mã bạn đã chọn, không phụ thuộc vào tài khoản GitHub của một thành viên trong nhóm.

Mã của bạn được build trong GitHub Actions của chính bạn, không phải trên máy chủ của Intlayer.

## Thiết lập app

<Steps>

<Step number={1} title="Chuẩn bị kho mã">

Nhánh mặc định của bạn cần có tệp `intlayer.config`. Nếu chưa có, hãy chạy:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Bạn cũng có thể cài app trước: app sẽ mở pull request khi tệp này có trên nhánh mặc định.

</Step>

<Step number={2} title="Cài đặt app">

App được cài đặt từ trang của nó trên GitHub. Trang này không phải là kho mã nguồn của Intlayer, và không có gì được thêm vào máy tính hay các dependency của bạn.

1. Mở [trang app Intlayer](https://github.com/apps/intlayer-i18n) và nhấp vào **Install**.
2. Chọn tài khoản hoặc tổ chức của bạn.
3. Chọn **Only select repositories**, rồi chọn các kho mã dùng Intlayer.
4. Nhấp vào **Install**.

GitHub chỉ cấp cho app quyền truy cập vào các kho mã này. Sau đó app mở một pull request trong mỗi kho mã có tệp `intlayer.config`.

Trong một tổ chức, có thể cần một owner phê duyệt việc cài đặt.

</Step>

<Step number={3} title="Thêm khóa AI">

Workflow dịch cần truy cập vào một AI. Trong kho mã của bạn, mở **Settings → Secrets and variables → Actions** và thêm một trong các mục sau:

- `AI_API_KEY`: khóa của nhà cung cấp AI của bạn. Mặc định là OpenAI. Để dùng nhà cung cấp khác, hãy đổi `AI_PROVIDER` và `AI_MODEL` trong `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [khóa truy cập Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md) của bạn. Hãy bỏ comment cả các dòng tương ứng trong `intlayer-fill.yml`.

Nếu không có khóa, bước dịch được bỏ qua và workflow vẫn xanh.

</Step>

<Step number={4} title="Merge pull request">

App mở một pull request có tên **ci: add Intlayer workflows**. Hãy xem lại rồi merge. Pull request này thêm:

| Tệp                                   | Trên mỗi pull request                                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Dịch nội dung còn thiếu và commit vào nhánh                                                                                           |
| `.github/workflows/intlayer-test.yml` | Thất bại khi một [locale bắt buộc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md) còn thiếu bản dịch |

Các lệnh phù hợp với trình quản lý gói và monorepo của bạn, nếu có. Các tệp đã tồn tại không bị thay đổi.

</Step>

<Step number={5} title="Kết nối kho mã với Studio" isOptional={true}>

Thực hiện bước này để Studio commit các chỉnh sửa vào kho mã của bạn, hoặc chạy pipeline khi nội dung thay đổi.

1. Mở [/projects#repository](https://studio.intlayer.org/projects#repository) và nhấp vào **GitHub**.
2. Chọn kho mã. Tài khoản GitHub của bạn cần có quyền ghi vào kho mã đó.
3. Bật các tùy chọn bạn muốn, ví dụ **Commit các chỉnh sửa CMS vào kho mã**.

<StudioView page="projects#repository" highlight="provider" />

Nếu kho mã đã được kết nối trước khi cài app, hãy ngắt kết nối rồi kết nối lại. Khi đó Studio dùng app thay cho tài khoản GitHub của bạn.

</Step>

</Steps>

## Kiểm tra hoạt động

Mở một pull request chỉ thêm văn bản bằng ngôn ngữ mặc định của bạn. **Intlayer Fill** sẽ commit các bản dịch còn thiếu vào nhánh.

## Quyền

| Quyền             | Truy cập   | Dùng để                                                                             |
| ----------------- | ---------- | ----------------------------------------------------------------------------------- |
| **Contents**      | Đọc và ghi | Tìm cấu hình của bạn và commit nội dung                                             |
| **Pull requests** | Đọc và ghi | Mở pull request thiết lập, và đề xuất các chỉnh sửa từ Studio khi nhánh được bảo vệ |
| **Workflows**     | Đọc và ghi | Thêm các tệp workflow                                                               |
| **Metadata**      | Chỉ đọc    | GitHub yêu cầu với mọi app                                                          |

Để thay đổi các kho mã đã chọn hoặc gỡ cài đặt app, mở **Settings → Applications → Installed GitHub Apps** trên GitHub. Với một tổ chức, mở **Settings → GitHub Apps** trong tổ chức đó.

## Câu hỏi thường gặp

<FAQ>

<Question title="Vì sao app không mở pull request?">

App không làm gì khi:

- nhánh mặc định không có tệp `intlayer.config`,
- cả hai tệp workflow đã tồn tại,
- app đã từng mở pull request này, kể cả khi bạn đã đóng nó.

Trong trường hợp cuối, hãy tự thêm các workflow bằng `npx intlayer init ci`.

</Question>

<Question title="Tôi có cần app để dùng Intlayer trong GitHub Actions không?">

Không. `npx intlayer init ci` ghi ra cùng các workflow đó. Xem [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

</Question>

<Question title="App có hoạt động với GitLab, Bitbucket hay Codeberg không?">

App chỉ dành cho GitHub. Với các nhà cung cấp khác, hãy dùng `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Vì sao pull request của tôi chờ các check sau khi có bản dịch?">

Commit của **Intlayer Fill** không khởi chạy lại các workflow của bạn. Nếu nhánh của bạn yêu cầu check, hãy push thêm một commit vào pull request để chạy chúng.

</Question>

</FAQ>

## Tài liệu liên quan

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)
- [Dự án Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/projects.md)
- [Bổ sung bản dịch bằng CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
