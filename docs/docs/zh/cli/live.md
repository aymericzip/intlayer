---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live：运行时同步 Studio 内容"
description: "使用 Intlayer Live Content，将 Studio 中的内容修改应用到运行中的应用，无需重新构建或部署。"
keywords:
  - 实时同步
  - Studio
  - 运行时
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content 命令

Live Content 在运行时将 Studio 的内容变更应用到您的应用，无需重新构建或部署。更新会推送到 Live Content 服务器，由它刷新应用读取的字典。参见 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` 可运行在应用前面（`npx intlayer live 3000:4143 --with 'next start'`），也可使用独立端口（`npx intlayer live --with 'next start'`）。参见[两种部署的示意图](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)以及[如何检查是否生效](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

## 参数：

- **`[ports]`**：公共端口和应用端口，例如 `3000:4143`。`intlayer live` 在第一个端口上同时提供您的应用和 live 路由。参见 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

- **`--with`**：启动应用的命令。应用停止时 `intlayer live` 以相同的退出码停止。

  > 示例：`npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**：在两次运行之间保存 Studio 内容的文件。启动时若无法访问 Studio 则使用该文件；若其早于构建版本则忽略。

  > 示例：`npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**配置选项：**

- **`--base-dir`**：指定项目的基础目录。命令将在该基础目录中查找 `intlayer.config.{ts,js,json,cjs,mjs}` 文件以获取 intlayer 配置。

- **`--no-cache`**：禁用缓存。

  > 示例：`npx intlayer live --no-cache`

- **`--ci`**：在 monorepo 的每个 Intlayer 项目中执行该命令（在项目目录内运行时仅处理当前项目）。可通过 `INTLAYER_PROJECT_CREDENTIALS`（将项目路径映射到 `{ "clientId", "clientSecret" }` 的 JSON 对象）为每个项目注入凭据。

  > 示例：`npx intlayer live --ci`

**日志选项：**

- **`--verbose`**：启用详细日志以便调试。（CLI 默认启用）
