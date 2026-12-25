---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - 升级 Intlayer 软件包
description: 了解如何使用 Intlayer CLI upgrade 命令升级项目或 monorepo 中的每个 Intlayer 软件包，并迁移其配置文件和内容文件。
keywords:
  - CLI
  - Upgrade
  - 升级
  - Packages
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "移除已弃用的 Intlayer 软件包。将内容声明文件转换为 `$` 语法。将配置文件迁移到 v10。移除已转换为内容规则的 sync 插件。刷新已安装的 Intlayer skills"
  - version: 9.8.1
    date: 2026-11-13
    changes: "安装并注册 lint / Prettier 插件，更新 MCP 服务器条目"
  - version: 9.5.8
    date: 2026-09-23
    changes: "添加 upgrade 命令"
author: aymericzip
---

# 升级 Intlayer 软件包

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

`upgrade` 命令会列出项目中每个 `package.json`（包括 monorepo 的 workspaces）声明的 Intlayer 包，并将它们升级到最新发布版本：框架集成、`eslint-plugin-intlayer`、`prettier-plugin-intlayer`、`intlayer-editor`、`@intlayer/mcp` 以及所有其他 `@intlayer/*` 包。随后它会迁移你的配置文件和内容声明文件，并更新相关工具。

> **从 v9 升级到 v10？** 运行 `npx intlayer@latest upgrade`。不加 `@latest` 时运行的是你已安装的 v9 CLI，它既不会迁移配置，也不会迁移内容文件。参见 [v10 迁移说明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v10.md#一条命令完成迁移)。

## 参数:

- `--project-root [projectRoot]` - 可选。项目根目录。默认情况下，命令从当前工作目录上方最近的 `package.json` 开始。
- `--dry-run` - 可选。列出各个包及其目标版本，以及需要迁移的配置键和内容文件、过时的 Intlayer skills，不修改任何文件。
- `--tag <tag>` - 可选。要升级到的 npm dist-tag（例如 `canary`）。默认为 `latest`。
- `--no-eslint` - 可选。不安装或注册 Intlayer lint 规则。
- `--no-prettier` - 可选。不安装或注册 Intlayer Prettier 插件。

## 它的工作原理:

1. **列出 Intlayer 软件包** - 扫描项目的每个 `package.json`（跳过 `node_modules` 和构建输出），查找 `intlayer`、`@intlayer/*`、`*-intlayer` 和 `intlayer-*` 依赖项及 devDependencies。
2. **获取目标版本** - 从 npm registry 读取每个软件包所选 dist-tag（默认为 `latest`）的版本。
3. **重写版本范围** - 就地更新每个过期的版本范围，保留其操作符（`^`、`~` 或无）和文件缩进。dist-tag（`latest`、`canary`）会被替换为 `^` 范围：对于标签，npm 会保留任何已安装或已缓存的版本，因此旧软件包可能会一直留在你的 CI 上。不再属于 Intlayer 的软件包，例如 `@intlayer/dictionaries-entry`、`@intlayer/chokidar` 或 `intlayer-cli`，会从 `package.json` 中移除：它们提供的功能已包含在 `intlayer` 中。
4. **单次安装** - 使用拥有锁文件的包管理器，从工作区根目录（带有锁文件的最近目录）执行一次安装：

| 锁文件                         | 命令           |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` 或无锁文件 | `npm install`  |

如果不存在锁文件，则在回退到 npm 之前会先使用 `package.json` 中的 `packageManager` 字段（例如 `"bun@1.2.0"`）。

未指向 registry 的范围（例如 `workspace:*`、`file:`、`link:`、`catalog:` 或 git URL）绝不会被修改。

5. **配置文件** - 像 [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/configuration.md#迁移配置) 一样，将项目及每个 workspace 的 `intlayer.config.*` 或 `.intlayerrc` 文件迁移到当前的键。当所有 `syncJSON`、`loadJSON`、`syncPO` 或 `loadPO` 插件都转换为内容规则后，`@intlayer/sync-json-plugin` 或 `@intlayer/sync-po-plugin` 会从 `package.json` 中移除，并重新运行安装。如果项目中的其他文件仍提到该软件包，则会保留它。
6. **内容声明** - 将项目中每个 `.json`、`.jsonc`、`.json5`、`.yaml` 和 `.yml` 文件（包括 `.content.*` 声明和内容规则的来源文件）中的内容节点，从 v9 的 `nodeType` 形式转换为 [`$` 语法](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v10.md#内容节点改用美元符号语法)：`{ "nodeType": "translation", "translation": { … } }` 变为 `{ "$t": { … } }`。注释和键的顺序会被保留。无法保留时，该文件会根据其数据重新生成，并给出警告。在 `.content.ts` 或 `.content.js` 文件中用 `nodeType` 手写的对象不会被重写，而是连同文件和行号一起列出：请用对应的函数（`t()`、`enu()`…）替换它们。已经使用 `$` 语法的文件保持不变。
7. **Lint 和 Prettier 插件** - 当项目使用 ESLint / oxlint 做 lint 或使用 Prettier 格式化时，若缺少 `eslint-plugin-intlayer` / `prettier-plugin-intlayer` 则安装并注册：在 ESLint flat config 中添加 `...intlayer.configs.recommended`，在 `.oxlintrc.json` 中添加规则，在 Prettier 配置（JSON、YAML、JavaScript 或 TypeScript）中添加插件。对于结构无法安全编辑的配置，会改为给出需要粘贴的 snippet。
8. **MCP 服务器** - 把项目中 stdio 方式的 Intlayer MCP 条目（`.mcp.json`、`.cursor/mcp.json`、`.vscode/mcp.json`…）指向 `@intlayer/mcp@<tag>`，让 `npx` 启动升级后的服务器，而不是缓存的副本。
9. **Skills** - 在每个 AI 工具的文件夹（`.claude/skills`、`.cursor/skills`、`.agents/skills`…）中查找由 [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md) 安装的 Intlayer skills（`intlayer-usage`、`intlayer-react`…），包括各个工作区。与当前版本不同的文件（包括文档参考文件）会被重写，因此你对它们的修改会被替换。不会添加新的 skill，你的其他 skills 保持不变。

## 示例:

### 列出可用的升级而不应用它们:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### 升级到 canary 版本:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## 示例输出:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## 注意事项:

- 从代码仓库根目录运行该命令以升级所有工作区。从某个工作区运行它以仅升级该工作区。
- 如果你自己的代码直接导入了已弃用的软件包，请更新该导入：移除软件包时不会检查你的源文件。
- 无法获取版本的软件包（私有或未发布的软件包）会被列出并保持不变。如果一个版本都无法获取（离线、代理、未知的 dist-tag），命令会在写入任何文件之前停止。
- Skills 来自你所运行的 CLI 版本。使用 `npx intlayer@latest upgrade` 获取最新的 skills。
- 如果安装失败，已升级的范围会保留在 `package.json` 中。请手动运行包管理器的安装命令。
