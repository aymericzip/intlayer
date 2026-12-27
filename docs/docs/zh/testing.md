---
createdAt: 2025-03-01
updatedAt: 2026-12-26
priority: 8
title: "使用 Intlayer 测试你的翻译"
description: "测试 Intlayer 内容：检测缺失的翻译、在 CI 中校验字典，并在单元测试中按语言渲染组件。"
keywords:
  - 测试
  - Intlayer
  - 国际化
  - Studio
  - 内容管理系统
  - 可视化编辑器
slugs:
  - doc
  - testing
history:
  - version: 6.1.0
    date: 2026-10-27
    changes: "说明 content test 在缺少必需语言环境时以非零代码退出"
  - version: 6.0.1
    date: 2025-10-05
    changes: "将测试改为异步并添加 build 选项"
  - version: 6.0.0
    date: 2025-09-20
    changes: "引入测试功能"
author: aymericzip
---

# 测试您的内容

本指南展示了如何自动验证您的字典是否完整，在发布前捕获缺失的翻译，并测试您应用中的本地化 UI。

## 您可以测试的内容

- **缺失的翻译**：如果任何字典缺少必需的语言环境，则使 CI 失败。
- **本地化 UI 渲染**：使用特定的语言环境提供者渲染组件，并断言可见的文本/属性。
- **构建时审计**：在本地或 CI 中运行 `npx intlayer content test`；当缺少必需的翻译时，它会以非零代码退出。

## 快速开始：通过 CLI 审计

从您的项目根目录运行审计：

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

有用的参数：

- `--env-file [路径]`：从文件加载环境变量。
- `-e, --env [名称]`：选择环境配置。
- `--base-dir [路径]`：设置应用的基础目录以进行解析。
- `--verbose`：显示详细日志。
- `--prefix [标签]`：为日志行添加前缀。
- `--build [build]`：测试前先构建词典，确保内容是最新的。`true` 强制构建，`false` 跳过构建，不指定则复用构建缓存。

当缺少任何必需的语言环境时，命令会以代码 `1` 退出，否则以 `0` 退出（参见配置中的 `requiredLocales`）。你可以直接用它让 CI 任务或提交钩子失败。下面的编程测试是可选的替代方案。

## 编程测试（Vitest/Jest）

使用 Intlayer CLI API 断言您的必需语言环境没有缺失的翻译。

```ts fileName=i18n.test.ts
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("翻译", () => {
  it("没有缺失的必需语言环境", () => {
    const result = listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      // 当测试在本地或CI中失败时，这很有帮助
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

Jest 等效代码：

```ts fileName=i18n.test.ts
import { listMissingTranslations } from "intlayer/cli";

test("没有缺失的必需语言环境", () => {
  const result = listMissingTranslations();

  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }

  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

工作原理：

- Intlayer 读取您的配置（locales、requiredLocales）和声明的字典，然后报告：
  - `missingTranslations`：按键，缺失了哪些语言及其对应的文件。
  - `missingLocales`：所有缺失语言的合集。
  - `missingRequiredLocales`：限制为 `requiredLocales` 的子集（如果未设置 `requiredLocales`，则为所有语言）。

## 测试本地化 UI（React / Next.js）

在 Intlayer 提供者下渲染组件，并断言可见内容。

React 示例（Testing Library）：

```tsx
import { IntlayerProvider } from "react-intlayer";
import { render, screen } from "@testing-library/react";
import { MyComponent } from "./MyComponent";

test("renders localized title in English", () => {
  render(
    <IntlayerProvider locale="en-US">
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText("预期的英文标题")).toBeInTheDocument();
});
```

Next.js（App Router）示例：使用框架包装器：

```tsx
import { IntlayerClientProvider } from "next-intlayer/client";
import { render, screen } from "@testing-library/react";
import { MyPage } from "./MyPage";

test("渲染法语本地化标题", () => {
  render(
    <IntlayerClientProvider locale="fr-FR">
      <MyPage />
    </IntlayerClientProvider>
  );
  expect(screen.getByRole("heading", { name: "预期标题" })).toBeInTheDocument();
});
```

提示：

- 当你需要属性的原始字符串值（例如 `aria-label`）时，可以访问 React 中 `useIntlayer` 返回的 `.value` 字段。
- 将字典与组件放在一起，便于单元测试和清理。

## 持续集成

在 CI 中运行 CLI 审计。缺少必需的翻译时，它会使任务失败。

`package.json`：

```json
{
  "scripts": {
    "test:i18n": "npx intlayer content test"
  }
}
```

替代方案：Vitest

```json
{
  "scripts": {
    "test:i18n": "vitest run"
  }
}
```

GitHub Actions 示例：

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx intlayer content test
```

可选：在测试的同时运行 CLI 审计以获得人类可读的摘要：

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```

## 故障排除

- 确保您的 Intlayer 配置定义了 `locales` 和（可选的）`requiredLocales`。
- 如果您的应用使用动态或远程字典，请在字典可用的环境中运行测试。
- 对于混合的 monorepos，使用 `--base-dir` 指定 CLI 指向正确的应用根目录。

## 常见问题

<FAQ>

<Question title="为什么有些翻译缺失，`intlayer content test` 仍然通过？">

该命令只对 `requiredLocales` 中列出的 locale 报失败。可选 locale 缺少翻译不会改变退出码。如果不设置 `requiredLocales`，Intlayer 会要求 `locales` 中的所有 locale。当某个语言必须完整时，在[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)中把它加入 `requiredLocales`。

</Question>

<Question title="如何用 Vitest 或 Jest 以多种语言测试 React 组件？">

用 `test.each` 参数化测试，把每个 locale 连同期望文本传给 `IntlayerProvider`：

```tsx
test.each([
  ["en", "Welcome"],
  ["fr", "Bienvenue"],
])("renders the title in %s", (locale, title) => {
  render(
    <IntlayerProvider locale={locale}>
      <MyComponent />
    </IntlayerProvider>
  );

  expect(screen.getByText(title)).toBeInTheDocument();
});
```

</Question>

<Question title="在 CI 中运行测试前需要构建 Intlayer 字典吗？">

组件测试需要：组件读取已构建的字典，而全新的 CI checkout 可能没有。在运行测试前执行 `npx intlayer build`。仅做审计时，`npx intlayer content test --build` 会先重新构建字典，因此检查的是当前内容。参阅 [build 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/build.md)。

</Question>

</FAQ>
