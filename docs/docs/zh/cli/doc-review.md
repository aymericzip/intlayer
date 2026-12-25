---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review：审阅已翻译的文档"
description: 学习如何审核不同语言版本的文档文件，以确保质量、一致性和完整性。
keywords:
  - 审核
  - 文档
  - 文档管理
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "添加 `--ci` 标志"
  - version: 9.0.0
    date: 2026-06-17
    changes: "添加 --log 选项"
author: aymericzip
---

# 审核文档

`doc review` 命令用于分析不同语言版本的文档文件，检查其质量、一致性和完整性。

## 关键要点：

- 将大型 markdown 文件拆分为适合 AI 模型上下文窗口的块。
- 跳过已翻译且未更改的块。
- 通过队列并行处理文件和语言环境。

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`、`--base-locale` 和 `--locales` 是必填项。下面的示例省略了它们，以便每次只展示一个选项。

用它检查已翻译的文件是否正确。大多数情况下：

- 当翻译文件尚不存在时，使用 `doc translate`。
- 当翻译文件已存在时，使用 `doc review`。

> 审核整个文件比翻译它消耗更多输入 token，但 `doc review` 会跳过未更改的部分。

## 参数：

**文件列表选项：**

- **`--doc-pattern [docPattern...]`**：要审核的文件的 glob 模式。

  > 示例：`npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**：要排除的文件的 glob 模式。

  > 示例：`npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**：如果文件在指定时间之前被修改，则跳过该文件。
  - 绝对时间，例如 "2025-12-05"（字符串或 Date）
  - 以毫秒为单位的相对时间，例如 `1 * 60 * 60 * 1000`（1 小时）
  - 通过 `fs.stat` 读取文件更新时间，因此 Git 或其他修改文件的工具可能影响结果。

  > 示例：`npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**：如果文件在指定时间内被修改，则跳过该文件。
  - 绝对时间，例如 "2025-12-05"（字符串或 Date）
  - 以毫秒为单位的相对时间，例如 `1 * 60 * 60 * 1000`（1 小时）
  - 通过 `fs.stat` 读取文件更新时间，因此 Git 或其他修改文件的工具可能影响结果。

  > 示例：`npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**：如果文件已存在，则跳过该文件。

  > 示例：`npx intlayer doc review --skip-if-exists`

**审核模式选项：**

- **`--mode [mode]`**：审核的运行方式。默认为 `apply`。

  - `apply`：用 AI 翻译有差异的块并写入文件。
  - `report`：不调用 AI。记录需要关注的块（行号和内容、基础和目标语言环境），以便其他代理编写翻译。
  - `synthesis`：不调用 AI，也没有逐块输出。只记录最终汇总。

  > 示例：`npx intlayer doc review --mode report`

  > 示例：`npx intlayer doc review --mode synthesis`

每种模式都以一份汇总结束：与基础文档对齐的文档，以及仍有块需要编辑的文档。

**入口输出选项：**

- **`--locales [locales...]`**：要审核的目标语言环境。

  > 示例：`npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**：源语言（基础文档），用于对比的起始语言。

  > 示例：`npx intlayer doc review --base-locale en`

**文件处理选项：**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**：同时运行的审核数量（一个语言环境中的一个文件）。默认：3，最大：10。

  > 示例：`npx intlayer doc review --nb-simultaneous-file-processed 5`

**AI 选项：**

- **`--model [model]`**：AI 模型（例如 `gpt-3.5-turbo`）。
- **`--provider [provider]`**：AI 提供商。
- **`--temperature [temperature]`**：AI 模型的 temperature。
- **`--api-key [apiKey]`**：你自己的 AI 服务 API 密钥。
- **`--application-context [applicationContext]`**：提供给 AI 的额外上下文。
- **`--data-serialization [dataSerialization]`**：AI 功能的数据格式：`json`（标准、可靠）、`toon`（token 更少，一致性较差）。
- **`--custom-prompt [prompt]`**：自定义基础审核提示词。大多数情况下，建议使用 `--custom-instructions`。

  > 示例：`npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**环境变量选项：**

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file [envFile]`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--no-cache`**：禁用缓存。

  > 示例: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

  > 示例: `npx intlayer doc review --ci`

**日志选项:**

- **`--verbose`**: 启用详细日志以便调试。（CLI 默认启用）

  > 示例: `npx intlayer doc review --verbose`

**自定义指令选项:**

- **`--custom-instructions [customInstructions]`**: 添加到提示词的指令，例如格式或 URL 翻译规则。

  > 示例: `npx intlayer doc review --custom-instructions "避免翻译网址，并保持 markdown 格式"`

  > 示例: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git 选项:**

- **`--git-diff`**: 仅处理基准（默认 `origin/main`）与当前分支（默认 `HEAD`）之间更改过的文件。
- **`--git-diff-base`**: 指定 git diff 的基础参考（默认 `origin/main`）。
- **`--git-diff-current`**: 指定 git diff 的当前参考（默认 `HEAD`）。
- **`--uncommitted`**: 包含未提交的更改。
- **`--unpushed`**: 包含未推送的更改。
- **`--untracked`**: 包含未跟踪的文件。

  > 示例: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > 示例: `npx intlayer doc review --uncommitted --unpushed --untracked`

> 输出文件路径通过替换以下模式生成：
>
> - `/{{baseLocale}}/` 替换为 `/{{locale}}/`（Unix）
> - `\{{baseLocale}}\` 替换为 `\{{locale}}\`（Windows）
> - `_{{baseLocale}}.` 替换为 `_{{locale}}.`
> - `{{baseLocale}}_` 替换为 `{{locale}}_`
> - `.{{baseLocale}}.` 替换为 `.{{locale}}.`
>
> 如果没有匹配的模式，会在文件扩展名前添加 `.{{locale}}`：对于法语，`./my/file.md` 变为 `./my/file.fr.md`。
