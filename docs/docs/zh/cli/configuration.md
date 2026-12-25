---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration：获取与推送配置"
description: "使用 Intlayer CLI 输出解析后的配置并推送到 Intlayer Studio，让控制台与项目保持同步。"
keywords:
  - 配置
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "记录取代 `system` 各文件夹的 `system.dir`。在 `configuration migrate` 中把 `codeDir` 和 `excludedPath` 转换为内容规则的 `code` 和 `exclude`。在 `configuration migrate` 中把 `content`、`compiler`、`dictionary.fill` 和 sync 插件转换为内容规则，并新增 `configuration explain`。新增 `configuration migrate` 命令"
author: aymericzip
---

# 管理配置

## 获取配置

`configuration get` 命令输出解析后的 Intlayer 配置，包括语言环境设置。可用它验证您的设置。

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## 别名：

- `npx intlayer config get`
- `npx intlayer conf get`

## 参数：

- **`--env`**：指定环境（例如，`development`，`production`）。
- **`--env-file`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--verbose`**：启用详细日志以进行调试。（默认通过 CLI 设置为 true）
- **`--no-cache`**：禁用缓存。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

## 推送配置

`configuration push` 命令将您的配置上传到 Intlayer Studio 和编辑器，如有 feature flags 和数据库表，也会一并上传。要在 Intlayer 可视化编辑器中使用远程词典，必须先执行此命令。

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## 别名：

- `npx intlayer config push`
- `npx intlayer conf push`

## 参数：

- **`--env`**：指定环境（例如，`development`，`production`）。使用 `--env staging` 时，配置仅保存到 `staging` [环境](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments)。默认情况下，更新的是项目本身。
- **`--env-file`**：提供自定义环境文件以加载变量。
- **`--base-dir`**：指定项目的基础目录。
- **`--verbose`**：启用详细日志以便调试。（CLI 默认启用）
- **`--no-cache`**：禁用缓存。
- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。
- **`--dry-run`**：报告数据库表的变更但不应用。配置和 feature flags 不会被推送。
- **`--force`**：应用不兼容的数据表变更。不符合新 schema 的记录会被标记为无效。

推送后，您的项目即连接到 Intlayer Studio，团队可以管理其词典。

## 迁移配置

`configuration migrate` 命令会把配置文件中的 v9 键移动到它们在 v10 中的位置。它就地编辑文件，并按原样保留每个值，包括 `process.env` 引用和注释。它支持 TypeScript、JavaScript 和 JSON 文件（`.json`、`.jsonc`、`.json5`、`.intlayerrc`），也会迁移项目下各 workspace 的配置文件。

如果从 v9 升级，请改为运行 `npx intlayer@latest upgrade`：它会先升级包，再执行此迁移。

- 迁移会将 `cms` 重命名为 `studio`，将 `liveSync` 重命名为 `liveContent`。如果两个部分都存在，它会保持原样，由您自行合并。
- `build.outputFormat` 移到 `system`。`content`、`build` 或 `system` 中的 `codeDir` 和 `excludedPath` 变为内容规则的 `code` 和 `exclude`：只有项目之外的代码目录会变成规则，其他的会被丢弃，因为项目始终会被读取。
- `system` 的各个文件夹（`dictionariesDir`、`mainDir`、`cacheDir`…）在共享同一父目录时变为 `system.dir`，保持默认值时则被删除。
- `editor` 的键移到 `auth`、`studio` 和 `liveContent`。
- `content.contentDir`、`compiler.output`、`compiler.dictionaryKeyPrefix` 和 `dictionary.fill` 变为[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。`watch` 和 `formatCommand` 移到 `build`。
- `syncJSON`、`syncPO`、`loadJSON` 和 `loadPO` 插件变为内容规则，它们的 import 会被删除，并列出需要卸载的包。当 `next-intl`、`react-intl`、`lingui` 中只安装了一个时，`format: 'icu'` 会变为该值。
- 无法转换的内容（例如运行时计算的 `contentDir`）会保留原样，并附上原因报告出来。

没有 `content` 的配置不会被添加任何规则：默认读取所有 `.content.*` 文件。再次运行命令不会有任何变化。

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## 别名：

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## 参数：

- **`--file`**：要迁移的配置文件，相对于基础目录，例如一个 preset（默认：项目及其 workspaces 的配置文件）。
- **`--dry-run`**：列出变更但不写入文件。
- **`--base-dir`**：指定项目的基础目录。

## 解释文件

`configuration explain` 命令会显示哪条[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)适用于某个组件或内容文件、被排除的规则及原因，以及其内容的去向。规则按精确度而不是顺序选择：当两条规则重叠时使用它。

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

对于消息文件，它会输出所属规则、消息语法，以及每个顶层键是否为一个字典。

## 参数：

- **`<file>`**：组件或内容文件，相对于基础目录。
- **`--base-dir`**：指定项目的基础目录。
