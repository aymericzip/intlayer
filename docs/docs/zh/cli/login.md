---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login：登录 Studio"
description: 了解如何使用 Intlayer CLI 的 login 命令与 Intlayer Studio 进行身份验证并获取访问凭证。
keywords:
  - CLI
  - 登录
  - 认证
  - Studio
  - Intlayer
  - 凭证
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI 登录命令

## 描述

`login` 命令用于让 CLI 通过 Intlayer Studio 的身份验证。它会打开您的默认浏览器，您可以在其中生成 2 小时有效的会话令牌，或选择一个访问密钥（Client ID 和 Client Secret）。

## 用法

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

或

```bash
intlayer login [options]
```

## 选项

### `--studio-url <url>`

指定用于身份验证的 Intlayer Studio 的 URL。

- **类型**: `string`
- **默认**: 在 `studio.url` 中配置的值，或 `https://studio.intlayer.org`
- **示例**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### 配置选项

您还可以使用常用的配置选项：

- `--env-file <path>`: 环境文件的路径
- `-e, --env <env>`: 执行环境
- `--base-dir <dir>`: 项目的基目录
- `--verbose`: 启用详细输出（默认：true）
- `--prefix <prefix>`: 日志前缀

## 工作原理

1. **启动本地服务器**：该命令在随机端口启动一个本地 HTTP 服务器以接收来自 Studio 的凭证
2. **打开浏览器**：该命令会自动在你的默认浏览器中打开 Studio 的登录 URL
3. **身份验证**：使用 Intlayer 帐户登录，选择组织和项目，然后选择 2 小时会话令牌或访问密钥
4. **接收凭证**：本地服务器从 Studio 接收您的选择。会话令牌保存在 `.intlayer/tmp/cli-session.json` 中，直到过期
5. **说明**：如果选择访问密钥，终端和浏览器页面会显示需要添加到项目中的内容

## 输出

使用会话令牌时，命令会打印其过期时间。使用访问密钥时，命令将显示：

1. **接收到的凭证**（Client ID 和 Client Secret）
2. **`.env` 文件的说明**：

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Intlayer 配置文件的说明**：

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## 保持访问密钥安全

**访问密钥**是一个 `clientId` / `clientSecret` 对，每个需要凭证的命令（`push`, `pull`, `fill`, `configuration push`, `live`, …）都使用它进行身份验证。您可以在 `intlayer login` 过程中创建或选择它。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` 是一个服务器端凭证。** 它授予完整的项目范围 API 访问权限，读取和写入您的字典、项目和组织。将其保存在 `.env`（被 git 忽略）或您的 CI 密钥存储中，切勿在配置文件中直接内联。

Intlayer 强制执行此操作，而不仅仅是记录它：

- `clientSecret` **从您的 bundler 内联的配置中被删除**，因此无论您使用何种框架集成，它都无法到达浏览器包。它仅在服务器端、运行时从环境中读取。
- `clientId` 不同：它是**公开的**项目密钥，可以安全地交付，并由 [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md#configuration) 使用以获取短期的、仅供摄取的 token。

注释掉 `clientId` 足以禁用每个需要凭证的行为（远程字典获取、Studio 访问、分析）即使环境变量仍然已定义。

对于 CI 管道，推荐使用 `--ci` 标志，它在单次运行期间注入凭证，而不是持久化它们。

## 手动配置

如果浏览器没有自动打开，您可以手动访问终端中显示的 URL。

## 示例

### 使用自定义 Studio URL 登录

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### 使用特定环境文件登录

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### 以详细模式登录

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## 故障排除

### 浏览器未打开

如果浏览器没有自动打开，请复制终端中显示的 URL 并在浏览器中手动打开。

### 连接问题

如果遇到连接问题，请验证：

1. 确认 Studio URL 是否正确
2. 确认您的网络连接正常工作
3. 确认没有防火墙阻止连接

### 未收到凭证

如果未收到凭证：

1. 确保在浏览器中完成了身份验证流程
2. 验证本地端口未被阻塞
3. 重新尝试该命令

## 后续步骤

完成登录后：

1. 将凭证添加到您的 `.env` 文件中
2. 在 `intlayer.config.*` 文件中配置这些凭证
3. 使用 CLI 命令管理您的词典：
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)

## 另请参阅

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer 配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
