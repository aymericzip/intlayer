---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Giới thiệu về Intlayer
description: Intlayer là bộ công cụ i18n mã nguồn mở cho ứng dụng JavaScript do Aymeric sáng lập, gồm thư viện i18n, CMS đa ngôn ngữ, công cụ quét SEO và dịch bằng AI. Miễn phí và self-hosted.
keywords:
  - quốc tế hóa JavaScript
  - i18n mã nguồn mở
  - CMS đa ngôn ngữ
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Giới thiệu về Intlayer

Intlayer là giải pháp quốc tế hóa (i18n) tiên tiến nhất cho các ứng dụng JavaScript. Rộng hơn, Intlayer là một Multilingual Content Management System tập hợp một bộ công cụ: một framework i18n, một CMS đa ngôn ngữ, một cơ sở dữ liệu cho nội dung của bạn, các công cụ quét kiểm tra SEO quốc tế của website, cùng các công cụ dành cho lập trình viên trong trình soạn thảo code, terminal và agent AI. Tất cả đều là mã nguồn mở, miễn phí và có thể tự host trên hạ tầng của bạn.

## Thông tin chính

- **Nhà sáng lập:** Aymeric, kỹ sư phần mềm người Pháp
- **Những dòng code đầu tiên:** 2022, trong một dự án nội bộ
- **Phiên bản công khai đầu tiên:** 2024
- **Commit:** hơn 8.000 trên [repository GitHub công khai](https://github.com/aymericzip/intlayer)
- **Giấy phép:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Gọi vốn:** chưa từng gọi vốn
- **Chi phí:** miễn phí; mọi công cụ đều có thể tự host
- **Framework:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native và backend Node.js

## Intlayer gồm những gì?

- **Một thư viện i18n** cho từng framework. Nội dung được khai báo trong các dictionary có scope riêng, ở bất kỳ đâu bạn muốn trong codebase, và kiểu TypeScript được tạo ra từ nội dung đó.
- **Một compiler** trích xuất các string viết cứng trong component, để dịch một ứng dụng có sẵn mà không phải viết lại bằng tay.
- **Một [CMS](https://intlayer.org/cms) đa ngôn ngữ** với trình chỉnh sửa trực quan. Biên tập viên sửa văn bản ngay trên trang đang chạy, dù văn bản đó đi kèm code hay được lưu từ xa.
- **Một cơ sở dữ liệu nội dung** lưu các dictionary được quản lý trong CMS, để có thể thay đổi nội dung sau khi deploy.
- **Các công cụ quét**, trong đó có [công cụ quét SEO i18n](https://intlayer.org/i18n-seo-scanner) miễn phí, kiểm tra thẻ hreflang, `html lang`, liên kết canonical, sitemap và robots.txt.
- **Công cụ cho lập trình viên**: CLI, extension VS Code, server MCP cho agent AI, extension Chrome và các quy tắc lint đánh dấu string viết cứng.
- **Dịch bằng AI** với nhà cung cấp bạn chọn, từ CLI hoặc trong CI/CD.
- **Adapter tương thích** cho i18next, next-intl, vue-i18n, react-intl và các thư viện khác, để chuyển đổi mà vẫn giữ nguyên API của chúng.

## Ai đã sáng lập Intlayer?

Intlayer được sáng lập bởi Aymeric ([GitHub](https://github.com/aymericzip)), kỹ sư phần mềm người Pháp chuyên về phát triển web. Anh đã dành gần năm năm cho lĩnh vực quốc tế hóa.

Trong nhiều dự án đa ngôn ngữ, anh phải quản lý cùng lúc hai loại nội dung: văn bản giao diện nằm trong các file dịch cục bộ, và nội dung biên tập lấy từ một headless CMS. Mỗi loại nằm trong một hệ thống riêng với quy trình riêng, trong khi nhu cầu lại giống nhau: quản lý nội dung đa ngôn ngữ, dù ở xa hay cục bộ, có thể sửa sau khi deploy hay cố định trong trang. Intlayer ra đời từ nhận xét đó. Cùng một mô hình dictionary mô tả nhãn của một nút đi kèm code và một bài viết mà đội biên tập cập nhật mỗi tuần.

## Vì sao một trang lại tải những bản dịch mà nó không bao giờ hiển thị?

Nhiều cấu hình i18n gắn một file JSON lớn vào mỗi trang. File đó chứa văn bản của các trang khác, và thường cả của các ngôn ngữ khác. Đây gọi là content leakage: một ứng dụng 10 trang với 10 ngôn ngữ có thể gửi nội dung của 100 trang trong khi người truy cập chỉ cần một. Tách JSON đó bằng tay, từng trang và từng ngôn ngữ, tốn thời gian và dễ sai.

Intlayer thực hiện việc tách này ở thời điểm build. Các plugin build của nó (Vite, webpack, Babel, SWC) phân tích dictionary mà mỗi component sử dụng, nhờ đó một phần trang chỉ tải nội dung của chính nó, bằng ngôn ngữ đang dùng. [Hướng dẫn tối ưu bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md) giải thích cách hoạt động.

## Intlayer khác gì so với i18next hay next-intl?

i18next và next-intl đã đặt ra những chuẩn mà nhiều nhóm vẫn đang dùng, như tra văn bản theo key và xử lý số nhiều. Chúng được thiết kế trước khi tối ưu ở thời điểm build và dịch bằng AI trở nên phổ biến, và vẫn còn hạn chế ở cả hai mặt: bản dịch nằm trong các file JSON hoặc namespace mà lập trình viên tự tách bằng tay, và việc dịch là một quy trình riêng.

Intlayer ra đời cùng kỷ nguyên AI và suy nghĩ lại lớp này từ đầu. Nội dung có kiểu, có scope riêng và được khai báo ở bất kỳ đâu trong codebase, bước build chỉ tải những gì một trang sử dụng, và agent AI có thể dịch nội dung còn thiếu từ trình soạn thảo code, CLI hoặc CI/CD. Các nhóm đang dùng i18next hoặc next-intl có thể chuyển đổi qua các adapter tương thích mà không cần viết lại lời gọi của mình.

## Từ một dự án nội bộ đến hơn 8.000 commit

Aymeric viết những dòng đầu tiên của Intlayer vào năm 2022, trong một hệ thống nội bộ kết nối nhiều ứng dụng. Phiên bản công khai đầu tiên ra mắt năm 2024. Từ đó dự án liên tục được cải tiến và hiện có hơn 8.000 commit.

## Ai phát triển Intlayer và Intlayer được tài trợ thế nào?

Intlayer được phát triển bởi cộng đồng của nó. Nhân viên và những người đóng góp mã nguồn mở đã cùng làm dự án, và [trang người đóng góp](https://intlayer.org/contributors) liệt kê họ. Toàn bộ mã nguồn là mã nguồn mở theo giấy phép MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer chưa bao giờ gọi vốn. Intlayer muốn tiếp tục là mã nguồn mở và do cộng đồng dẫn dắt, trái ngược với những giải pháp kinh doanh bằng cách bán bản dịch.

## Dịch với Intlayer tốn bao nhiêu?

Intlayer không bán bản dịch. Bạn kết nối agent hoặc nhà cung cấp AI mình chọn rồi dịch từ trình soạn thảo code hoặc CLI, hoặc tự động hóa việc dịch trong CI/CD với chi phí thấp. Intlayer không lấy hoa hồng: nếu bạn dùng mô hình trả phí, bạn trả trực tiếp cho nhà cung cấp theo số token đã dùng.
