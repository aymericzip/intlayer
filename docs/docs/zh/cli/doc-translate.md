---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate：翻译 Markdown 文档"
description: 学习如何使用 AI 翻译服务自动翻译文档文件。
keywords:
  - 翻译
  - 文档
  - 文档管理
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# 翻译文档

`doc translate` 命令使用 AI 翻译服务，自动将文档文件从基础语言环境翻译到目标语言环境。

## 关键要点：

- 将大型 markdown 文件拆分为适合 AI 模型上下文窗口的块。
- 当输出格式不正确时，重试该块。
- 发送您的应用上下文和前后相邻的块，以提高准确性。
- 覆盖现有翻译。传入 `--skip-if-exists` 可保留它们。
- 使用队列并行处理文件、块和语言环境。

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`、`--base-locale` 和 `--locales` 为必填项。下面的示例省略了它们，以便每次只展示一个选项。

## 参数：

**文件列表选项：**

- **`--doc-pattern [docPattern...]`**：匹配要翻译的文档文件的全局模式。

  > 示例：`npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**：排除不翻译的文件的全局匹配模式。

  > 示例：`npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**：如果文件在指定时间之前被修改，则跳过该文件。
  - 绝对时间，如 "2025-12-05"（字符串或 Date 类型）
  - 相对时间，单位为毫秒，如 `1 * 60 * 60 * 1000`（1 小时）
  - 通过 `fs.stat` 读取译文文件的更新时间，因此可能受到 Git 或其他修改文件工具的影响。

  > 示例：`npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**：如果文件在指定时间内被修改，则跳过该文件。
  - 绝对时间，如 "2025-12-05"（字符串或 Date 类型）
  - 相对时间，单位为毫秒，如 `1 * 60 * 60 * 1000`（1 小时）
  - 通过 `fs.stat` 读取译文文件的更新时间，因此可能受到 Git 或其他修改文件工具的影响。

  > 示例：`npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**：如果文件已存在，则跳过该文件。

  > 示例：`npx intlayer doc translate --skip-if-exists`

**入口输出选项：**

- **`--locales [locales...]`**：目标语言，用于翻译文档。

  > 示例：`npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**：源语言，用于翻译的起始语言。

  > 示例：`npx intlayer doc translate --base-locale en`

**文件处理选项：**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**：所有文件和语言环境中同时翻译的块数量。默认值：20。

  > 示例：`npx intlayer doc translate --nb-simultaneous-file-processed 5`

**AI 选项：**

- **`--model [model]`**：用于翻译的 AI 模型（例如，`gpt-3.5-turbo`）。
- **`--provider [provider]`**：用于翻译的 AI 提供商。
- **`--temperature [temperature]`**：AI 模型的温度设置。
- **`--api-key [apiKey]`**：为 AI 服务提供您自己的 API 密钥。
- **`--application-context [applicationContext]`**：为 AI 翻译提供额外的上下文信息。
- **`--data-serialization [dataSerialization]`**：Intlayer AI 功能使用的数据序列化格式。选项：`json`（标准、可靠）、`toon`（token 更少、一致性较低）。
- **`--custom-prompt [prompt]`**：自定义基础翻译提示。大多数情况下建议使用 `--custom-instructions`。

  > 示例：`npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**环境变量选项：**

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file [envFile]`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--no-cache`**：禁用缓存。

  > 示例: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

  > 示例: `npx intlayer doc translate --ci`

**日志选项:**

- **`--verbose`**: 启用详细日志以便调试。（CLI 默认启用）

  > 示例: `npx intlayer doc translate --verbose`

**自定义指令选项:**

- **`--custom-instructions [customInstructions]`**: 添加到提示中的指令，例如格式或 URL 翻译规则。

  > 示例: `npx intlayer doc translate --custom-instructions "避免翻译网址，并保持 markdown 格式"`

  > 示例: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git 选项:**

- **`--git-diff`**: 仅针对基础分支（默认 `origin/main`）与当前分支（默认 `HEAD`）之间发生更改的文件运行。
- **`--git-diff-base`**: 指定 git diff 的基础参考（默认 `origin/main`）。
- **`--git-diff-current`**: 指定 git diff 的当前参考（默认 `HEAD`）。
- **`--uncommitted`**: 包含未提交的更改。
- **`--unpushed`**: 包含未推送的更改。
- **`--untracked`**: 包含未跟踪的文件。

  > 示例: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 示例: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> 输出文件路径通过替换以下模式生成：
>
> - `/{{baseLocale}}/` 替换为 `/{{locale}}/`（Unix）
> - `\{{baseLocale}}\` 替换为 `\{{locale}}\`（Windows）
> - `_{{baseLocale}}.` 替换为 `_{{locale}}.`
> - `{{baseLocale}}_` 替换为 `{{locale}}_`
> - `.{{baseLocale}}.` 替换为 `.{{locale}}.`
>
> 如果没有匹配的模式，`.{{locale}}` 会添加在文件扩展名之前：法语版本的 `./my/file.md` 变为 `./my/file.fr.md`。
