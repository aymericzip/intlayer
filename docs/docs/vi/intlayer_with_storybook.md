---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Hướng dẫn đầy đủ để dịch ứng dụng của bạn"
description: "Thiết lập Intlayer trong Storybook: decorator story đa ngôn ngữ và chuyển locale, dùng cùng nội dung có kiểu như ứng dụng của bạn."
keywords:
  - Quốc tế hóa
  - Tài liệu
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dùng content rules thay vì `contentDir` và `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Cập nhật cách sử dụng API useIntlayer của Solid sang truy cập thuộc tính trực tiếp"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer với Storybook

## Mục lục

<TOC/>

## Tại sao chọn Intlayer thay vì các giải pháp khác?

So với `storybook-react-i18next` hay `i18next`, Intlayer có sẵn các tối ưu sau:

<AccordionGroup>
<Accordion header="Hỗ trợ Storybook đầy đủ">

**Decorator story đa ngôn ngữ**, **chuyển đổi ngôn ngữ** và những gì cần thiết để mở rộng quốc tế hóa (i18n) trên toàn bộ hệ thống thiết kế.

</Accordion>
<Accordion header="Kích thước bundle">

Trang chỉ tải nội dung cần thiết thay vì các tệp JSON khổng lồ, giúp **giảm kích thước bundle và trang**.

</Accordion>
<Accordion header="Khả năng bảo trì">

Nội dung được phân theo tính năng, giúp **dễ bảo trì** các ứng dụng lớn: nhân bản hoặc xóa một thư mục tính năng mà không cần xem lại toàn bộ codebase nội dung. Nội dung cũng được **định kiểu đầy đủ**.

</Accordion>
<Accordion header="AI Agent">

Nội dung đặt cạnh component **giảm ngữ cảnh** mà một Mô hình ngôn ngữ lớn (LLM) cần. **CLI** kiểm tra bản dịch còn thiếu, cùng **LSP**, **MCP** và **agent skills**, giúp trải nghiệm của nhà phát triển (DX) mượt hơn cho các AI agent.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

Dịch trong pipeline CI/CD bằng LLM bạn chọn, theo chi phí của nhà cung cấp AI của bạn. **Trình biên dịch** tự động trích xuất nội dung, còn Intlayer Studio giúp **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Các tệp JSON khổng lồ gắn vào component có thể làm giảm hiệu suất và khả năng phản hồi. Intlayer tối ưu việc tải nội dung tại thời điểm build.

</Accordion>
<Accordion header="Mở rộng cùng người không phải lập trình viên">

**Trình chỉnh sửa trực quan tự host** và **Intlayer Studio** cho phép người dịch, người viết nội dung và đồng đội cùng bạn quản lý nội dung đa ngôn ngữ theo **thời gian thực**. Nội dung có thể được lưu cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

![Trình soạn thảo trực quan: một văn bản được chọn trong ứng dụng, với giá trị tiếng Anh, tiếng Pháp và tiếng Tây Ban Nha ở bảng bên cạnh](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Tại sao nên sử dụng Intlayer với Storybook?

Storybook dùng để phát triển và lập tài liệu cho các component UI một cách độc lập. Với Intlayer, bạn có thể:

- **Xem trước mọi ngôn ngữ** trong canvas bằng trình chuyển đổi trên thanh công cụ.
- **Phát hiện bản dịch còn thiếu** trước khi lên production.
- **Lập tài liệu cho component đa ngôn ngữ** bằng nội dung an toàn kiểu thay vì các string viết cứng.

## Thiết lập từng bước

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Cài đặt các phụ thuộc">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| Gói              | Vai trò                                                       |
| ---------------- | ------------------------------------------------------------- |
| `intlayer`       | Cốt lõi - cấu hình, biên dịch nội dung, CLI                   |
| `react-intlayer` | Liên kết React - `IntlayerProvider`, hook `useIntlayer`       |
| `vite-intlayer`  | Plugin Vite - theo dõi và biên dịch các tệp khai báo nội dung |

</Step>
<Step number={2} title="Tạo cấu hình Intlayer">

Tạo `intlayer.config.ts` tại thư mục gốc của dự án (hoặc của gói hệ thống thiết kế):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // thêm các ngôn ngữ khác nếu cần
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Tùy chọn: chỉ tìm file *.content.ts trong ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Mọi tùy chọn có trong tài liệu cấu hình.

- [tài liệu cấu hình](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)

</Step>
<Step number={3} title="Thêm Plugin Vite vào Storybook">

Mở rộng cấu hình Vite của Storybook bằng plugin `intlayer()` qua hook `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …các addon khác
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` theo dõi các tệp `*.content.ts` và build lại từ điển khi chúng thay đổi.

</Step>
<Step number={4} title="Thêm Decorator `IntlayerProvider` và Thanh công cụ Ngôn ngữ">

Trong tệp `preview`, bọc mọi story bằng `IntlayerProvider` và thêm trình chuyển đổi ngôn ngữ vào thanh công cụ:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Bao bọc mọi câu chuyện bên trong IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Hiển thị trình chuyển đổi ngôn ngữ trên thanh công cụ Storybook
  globalTypes: {
    locale: {
      description: "Ngôn ngữ đang kích hoạt",
      defaultValue: "en",
      toolbar: {
        title: "Ngôn ngữ",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> Các giá trị `locale` phải khớp với các ngôn ngữ được khai báo trong `intlayer.config.ts` của bạn.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Cài đặt các phụ thuộc">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Tạo cấu hình Intlayer">

Tạo `intlayer.config.ts` tại thư mục gốc của dự án:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Cấu hình Webpack của Storybook">

Với builder Webpack (ví dụ: `@storybook/react-webpack5`), thêm plugin Intlayer qua `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="Thêm Decorator `IntlayerProvider` và Thanh công cụ Ngôn ngữ">

Thêm cùng decorator và global ngôn ngữ vào `.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "Ngôn ngữ đang kích hoạt",
      defaultValue: "en",
      toolbar: {
        title: "Ngôn ngữ",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## Khai báo nội dung

Tạo tệp `*.content.ts` bên cạnh mỗi component. Intlayer nhận diện nó khi biên dịch.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> Các định dạng và tính năng khác có trong tài liệu khai báo nội dung.

- [tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

## Sử dụng `useIntlayer` trong một thành phần

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Sao chép
    </button>
  );
};
```

`useIntlayer` trả về từ điển theo ngôn ngữ của `IntlayerProvider` gần nhất. Đổi ngôn ngữ trên thanh công cụ sẽ render lại story với bản dịch đó.

## Viết các câu chuyện (Story) cho các thành phần đa ngôn ngữ

Khi đã có decorator, các story không cần thay đổi. Thanh công cụ đặt ngôn ngữ cho toàn bộ canvas:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** Câu chuyện mặc định - chuyển đổi ngôn ngữ trên thanh công cụ để xem trước các bản dịch. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Hiển thị nút bên trong một khối mã, một trường hợp sử dụng thực tế phổ biến. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Story kế thừa global `locale` từ thanh công cụ, nên bạn kiểm tra được từng ngôn ngữ mà không cần sửa mã story.

## Kiểm thử các bản dịch trong các câu chuyện

Dùng các hàm `play` của Storybook để kiểm tra văn bản đã dịch được hiển thị cho một ngôn ngữ nhất định:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // Xác minh nút có tên dễ tiếp cận không trống
    await expect(button).toHaveAccessibleName();
    // Xác minh nút không bị vô hiệu hóa
    await expect(button).not.toBeDisabled();
    // Xác minh khả năng tiếp cận bằng bàn phím
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Làm thế nào để xem trước ngôn ngữ viết từ phải sang trái như tiếng Ả Rập trong Storybook?">

Thêm locale vào `intlayer.config.ts` và vào `items` của toolbar, rồi đặt hướng văn bản trong decorator bằng `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Tại sao bản dịch không hiển thị trong Storybook?">

Kiểm tra plugin Intlayer đã được thêm vào `viteFinal` hoặc `webpackFinal`. Sau đó xác nhận các tệp `*.content.*` khớp pattern `content` của `intlayer.config.ts` (`/src/**` trong hướng dẫn này), và mỗi giá trị trên toolbar là một locale đã khai báo. Story cũng cần decorator `IntlayerProvider`.

</Question>

<Question title="Tôi có thể dùng chung nội dung đã dịch giữa ứng dụng và Storybook của design system không?">

Có. Mỗi component giữ nội dung trong tệp `.content.ts` bên cạnh, và Storybook đọc nó bằng cùng hook `useIntlayer` như ứng dụng. Story không cần bản sao của bản dịch: toolbar truyền locale vào `IntlayerProvider`, và component re-render với văn bản tương ứng. Trong monorepo, đặt `intlayer.config.ts` trong package design system.

</Question>

</FAQ>

## Tài nguyên bổ sung

- [Tài liệu cấu hình Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md)
- [Tài liệu khai báo nội dung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)
- [Tài liệu Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)
- [Tài liệu Storybook](https://storybook.js.org/docs)
