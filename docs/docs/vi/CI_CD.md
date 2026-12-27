---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Tích hợp CI/CD của Intlayer cho bản dịch"
description: Tìm hiểu cách tích hợp Intlayer vào pipeline CI/CD của bạn để quản lý và triển khai nội dung tự động.
keywords:
  - CI/CD
  - Tích hợp liên tục
  - Triển khai liên tục
  - Tự động hóa
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Tự động tạo bản dịch trong pipeline CI/CD

Intlayer cho phép tự động tạo các bản dịch cho các file khai báo nội dung của bạn. Có nhiều cách để thực hiện điều này tùy thuộc vào quy trình làm việc của bạn.

## Mục lục

<TOC/>

## Sử dụng Studio

Với Intlayer, bạn có thể áp dụng một quy trình làm việc trong đó chỉ một locale duy nhất được khai báo cục bộ, trong khi tất cả các bản dịch được quản lý từ xa thông qua CMS. Điều này cho phép nội dung và các bản dịch hoàn toàn tách biệt khỏi codebase, mang lại sự linh hoạt hơn cho các biên tập viên nội dung và kích hoạt Live Content (không cần phải xây dựng lại ứng dụng để áp dụng các thay đổi).

<StudioView page="translate" />

### Cấu hình ví dụ

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Các locale tùy chọn sẽ được quản lý từ xa
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Thông tin xác thực Studio nếu bạn dùng Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Giúp bản dịch được tạo ra nhất quán
  },
};

export default config;
```

Để tìm hiểu thêm về Studio, tham khảo [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

## Sử dụng Husky

Bạn có thể tích hợp việc tạo bản dịch vào quy trình làm việc Git cục bộ của mình bằng cách sử dụng [Husky](https://typicode.github.io/husky/).

### Cấu hình ví dụ

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Các locale tùy chọn sẽ được quản lý từ xa
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Giúp bản dịch được tạo ra nhất quán
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Để đảm bảo từ điển được cập nhật
npx intlayer fill --unpushed --mode complete    # Chỉ điền nội dung còn thiếu, không cập nhật nội dung đã có
```

> Để biết thêm thông tin về các lệnh Intlayer CLI và cách sử dụng chúng, hãy tham khảo [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md).

- [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

> Nếu bạn có nhiều ứng dụng trong kho mã của mình sử dụng các instance intlayer riêng biệt, bạn có thể sử dụng đối số `--base-dir` như sau:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Trong pipeline CI của bạn

`intlayer init ci` ghi hai job, chạy trên mỗi pull request hoặc merge request:

- **fill** dùng AI dịch nội dung còn thiếu của pull request, rồi commit vào branch.
- **test** thất bại khi các locale bắt buộc còn thiếu bản dịch.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Trên GitHub, [GitHub App của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/github_app.md) cũng có thể đề xuất các tệp này trong một pull request.

Nhà cung cấp được lấy từ remote `origin` của bạn. Chỉ định bằng `--provider <github|gitlab|bitbucket|codeberg>`.

| Nhà cung cấp                 | Tệp                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions               | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, kể cả bản tự host | `.gitlab/intlayer.gitlab-ci.yml`, được include từ `.gitlab-ci.yml`             |
| Bitbucket Pipelines          | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)   | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

`.gitlab-ci.yml` hoặc `bitbucket-pipelines.yml` đã có không bao giờ bị sửa: lệnh sẽ in ra các dòng cần thêm.

### Cấp quyền truy cập AI cho pipeline

Thêm một trong các mục sau vào secret hoặc biến của repository:

- `AI_API_KEY`: key nhà cung cấp AI của riêng bạn. `AI_PROVIDER` và `AI_MODEL` chọn model.
- `INTLAYER_CLIENT_ID` và `INTLAYER_CLIENT_SECRET`: [access key Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/studio/access_keys.md) của bạn. Trên GitHub và Codeberg, hãy bỏ comment cả các dòng này trong workflow.

Thêm chúng ở đâu:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Để trống ô "Protect variable".
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Cho phép GitLab push bản dịch

Job GitLab cần quyền push. Hoặc cho phép yêu cầu Git push tại Settings → CI/CD → Job token permissions, hoặc thêm biến `INTLAYER_GIT_TOKEN` chứa project access token có scope `write_repository`.

### Mã component làm ngữ cảnh

Job chạy trên bản checkout mã của bạn, nên `intlayer fill` gửi cho AI mã nguồn của các component được [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) trích xuất, giống như khi chạy cục bộ. Chỉ cần sửa một component là từ điển của nó được chọn. Thêm `--no-component-context` vào lệnh để tắt.

> Trong monorepo, `--ci` chạy từng lệnh trong mọi dự án Intlayer của repository.

> `--git-diff` chỉ chọn nội dung thay đổi so với branch đích, đặt bằng `--git-diff-base` (mặc định `origin/main`).

- [tài liệu CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Tại sao kiểm tra test của Intlayer vẫn đỏ sau khi job fill đã commit bản dịch?">

Trên GitHub Actions, workflow fill và workflow test khởi chạy cùng lúc trên pull request, nên job test kiểm tra commit tồn tại trước khi có bản dịch. Message của commit do bot tạo có chứa `[skip ci]`, nghĩa là không có lượt chạy mới nào được bắt đầu. Hãy chạy lại job test sau khi fill đã push, hoặc push thêm một commit lên branch.

</Question>

<Question title="Tại sao workflow Intlayer fill không chạy trên pull request từ fork?">

Workflow GitHub được tạo ra cố ý bỏ qua fork: pull request từ fork không có quyền truy cập secrets của repository và không thể nhận push từ job. Workflow test không cần AI key. Để dịch nội dung của người đóng góp, hãy tự chạy `intlayer fill` trên một branch của repository chính.

</Question>

<Question title="Job CI có dịch toàn bộ dự án ở mỗi pull request không?">

Không. Lệnh được tạo ra là `intlayer fill --git-diff --mode complete`, so sánh với branch đích. Nó chọn nội dung bị pull request thay đổi và điền các bản dịch còn thiếu mà không viết lại những bản đã có. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) để biết các bộ lọc khác.

</Question>

</FAQ>
