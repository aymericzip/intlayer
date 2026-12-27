---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | 翻译、数据库与分析"
description: "在 Intlayer Studio 中管理翻译和数据库，查看项目分析数据。"
keywords:
  - Intlayer Studio
  - CMS
  - 可视化编辑器
  - 国际化
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "将「实时同步」章节移动到独立页面（live-sync.md），此处仅保留简短介绍和链接"
  - version: 6.0.1
    date: 2025-09-22
    changes: "添加实时同步文档"
  - version: 6.0.0
    date: 2025-09-04
    changes: "用 `liveSync` 字段替换 `hotReload` 字段"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
---

# Intlayer Studio

<iframe title="适用于您的 Web 应用的可视化编辑器 + Studio：Intlayer 详解" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

在 [Intlayer Studio](https://studio.intlayer.org) 的多语言 CMS 中编辑翻译，管理数据库记录，并查看网站访问情况。

![Intlayer Studio 界面](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## 目录

<TOC/>

## 在 Studio 中快速定位

| 指南                                                                                            | 内容                                        |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------- |
| [导航](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)      | 每项任务应打开哪个 URL                      |
| [访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md) | 创建、刷新和删除 client ID 与 client secret |
| [成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)   | 邀请团队、选择角色、限制访问                |
| [项目](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md)        | 配置、环境、Git 仓库、AI 设置、删除         |
| [内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/content.md)         | 字典、翻译、可视化编辑器、标签、图片        |
| [组织](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/organization.md)    | 套餐、发票、AI 额度、SSO、删除              |
| [账户](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/account.md)         | 密码、2FA、passkey、删除账户                |

<StudioView page="overview" />

## 用 AI 代理操控 Studio

你可以把 Studio 中的工作交给 AI 代理，而不必逐页点击。字典、标签、功能开关、A/B 测试和数据库记录都可以通过两种方式管理：

- **在 Studio 中**：打开顶部栏的 AI 助手。它会先展示每项更改，经你批准后再应用。
- **在代码编辑器中**：将 [Intlayer MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)连接到 Claude Code、Cursor、VS Code 或其他 MCP 客户端。你的编码代理还可以创建项目、环境和访问密钥，并读取分析数据。

两者都受你自身权限的限制。管理成员、更改套餐以及删除项目或组织仍需在仪表板中完成。MCP 服务器会将 A/B 测试准备为草稿，请在 Studio 中启动。AI 助手可以添加数据库记录，但不能编辑或删除。

<StudioView page="assistant" />

## 理解远程字典

Intlayer 区分“本地”字典和“远程”字典。

- “本地”字典是指在您的 Intlayer 项目中声明的字典。例如按钮的声明文件，或您的导航栏。在这种情况下，将内容外部化没有意义，因为这些内容通常不需要频繁更改。

- “远程”字典是通过 Intlayer Studio 管理的字典。它可以让您的团队直接在网站上管理内容，同时也支持使用 A/B 测试功能和 SEO 自动优化。

## 可视化编辑器与 Studio

[Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 编辑器是一个工具，允许您在本地字典的可视化编辑器中管理内容。一旦进行更改，内容将被替换到代码库中。这意味着应用程序将被重新构建，页面将重新加载以显示新内容。

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

相比之下，Intlayer Studio 在可视化编辑器中管理远程字典。更改**不会**触及您的代码库，启用 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 后，网站会自动显示这些更改。

## 集成

有关如何安装该包的更多详细信息，请参阅下面的相关部分：

### 与 Next.js 集成

对于与 Next.js 的集成，请参阅[安装指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)。

- [Next.js 15 i18n - 翻译你的应用的完整指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)

### 与 Create React App 集成

对于与 Create React App 的集成，请参阅[安装指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)。

- [Create React App i18n：完整翻译指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)

### 与 Vite + React 集成

对于与 Vite + React 的集成，请参阅[安装指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)。

- [Vite + React i18n - 翻译你的应用的完整指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)

## 安装编辑器和分析包

要完整使用 Studio，您的应用需要两个包：

- **`@intlayer/editor`** 让 Studio 在其可视化编辑器中打开您的应用，您可以直接在页面上编辑内容。
- **`@intlayer/analytics`** 记录访客看到的内容和变体。这些数据用于 Studio 的受众报告和 A/B 测试。

两者都是框架包（`react-intlayer`、`vue-intlayer`…）的可选依赖，因此通常已经安装。如果您的包管理器跳过可选依赖（例如 `npm install --omit=optional`），请显式安装它们：

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

然后按下方所示，在配置中将 `editor.enabled` 设为 `true`。安装该包并设置 `auth.clientId` 后，分析功能会自动启动。

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)
- [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)

## 配置

运行以下命令登录 Intlayer Studio：

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

这将打开您的默认浏览器以完成身份验证过程并接收使用 Intlayer 服务所需的凭据（客户端 ID 和客户端密钥）。

在您的 Intlayer 配置文件中，您可以自定义 Studio 设置：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 其他配置设置
  auth: {
    /**
     * 必填
     *
     * 应用程序的 URL。
     * 这是可视化编辑器所针对的 URL。
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * 必填
     *
     * 启用编辑器需要客户端 ID 和客户端密钥。
     * 它们用于识别正在编辑内容的用户。
     * 可以通过在 Intlayer Studio - 项目 (https://studio.intlayer.org/projects) 中创建新客户端来获取。
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * 从 Studio 编辑您的应用时必填
     *
     * 允许 Studio 可视化编辑器与您的应用交互。
     * 默认值：`false`。
     */
    enabled: true,
  },
  studio: {
    /**
     * 可选
     *
     * 如果您自行托管 Intlayer Studio，您可以设置 Studio 的 URL。
     *
     * Intlayer Studio 的 URL。
     * 默认情况下，设置为 https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * 可选
     *
     * 如果您自行托管 Intlayer Studio，您可以设置后端的 URL。
     *
     * 后端的 URL。
     * 默认情况下，设置为 https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> 如果您没有客户端 ID 和客户端密钥，可以通过在[Intlayer Studio - 项目](https://studio.intlayer.org/projects)中创建新客户端来获取。

<StudioView page="projects#access-keys" highlight="create" />

> 要查看所有可用参数，请参考[配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [配置文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## 使用 Studio

### 推送您的配置

要配置 Intlayer Studio，您可以使用[intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)命令。

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> 如果您在 `intlayer.config.ts` 配置文件中使用了环境变量，可以通过 `--env` 参数指定所需的环境：

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

此命令会将您的配置上传到 Intlayer Studio。

### 推送字典

要将您的本地化字典转换为远程字典，您可以使用[intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)命令。

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> 如果您在 `intlayer.config.ts` 配置文件中使用环境变量，可以使用 `--env` 参数指定所需的环境：

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

此命令会上传您的初始内容字典，使其可通过 Intlayer 平台进行异步获取和编辑。

### 编辑字典

然后，您将能够在 [Intlayer Studio](https://studio.intlayer.org/dictionary) 中查看和管理您的字典。

<StudioView page="dictionary" />

## 使用 `@intlayer/api` SDK 进行编程访问

除了 CLI 和可视化编辑器，Intlayer 在 [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api) 包中提供了一个类型化的 SDK。它让你可以将 Studio 视为一个**无头内容数据库**：你可以直接从自己的应用程序、脚本或 CI 流水线中获取项目、获取字典，以及推送或更新它们。

SDK 为你处理身份验证。只要你的 `clientId` 和 `clientSecret` 可用（在你的 Intlayer 配置或环境中），它就会自动获取和刷新 OAuth2 访问令牌，并对每个请求进行签名。

### 安装

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### 工作原理：身份验证器 + 端点

SDK 被拆分为**两个独立的导入**，目的是保持您的包体积小：

1. `createIntlayerCMS`：创建一个轻量级**身份验证器**。它只携带凭证和托管的访问令牌；对任何特定的域一无所知。
2. `dictionaryEndpoint`、`projectEndpoint` 等，按域名的**端点绑定器**，每个都从自己的子路径导入（`@intlayer/api/dictionary`、`@intlayer/api/project` 等）。您将身份验证器传递给您需要的端点。

因为每个端点都是单独导入的，您的包只包含您实际使用的域，导入 `dictionaryEndpoint` 永远不会拉入项目、AI 或任何其他域客户端。

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// 配置是可选的：当省略时，凭证从
// `@intlayer/config/built` 读取，该配置解析 INTLAYER_CLIENT_ID 和
// INTLAYER_CLIENT_SECRET 环境变量。
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Studio 凭证（`clientId` / `clientSecret`）授予您的内容**写入访问权限**。只在**服务器端**创建身份验证器（服务器操作、路由处理程序、脚本、CI）。永远不要将其导入客户端代码或向浏览器暴露您的凭证。

如果您更倾向于不依赖构建时配置，请显式传递凭证：

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // 可选的，用于自托管后端：
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> 通过在 [Intlayer Studio - 项目](https://studio.intlayer.org/projects)中创建新的访问密钥来获取您的凭证。

### 获取项目

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// 列出您的凭证可访问的项目
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// 读取所选项目的聚合本地化见解
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### 获取字典

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// 列出项目的所有远程字典
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// 或按 key 获取单个字典
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### 推送和更新字典

使用 Studio 作为数据库来写回内容：

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// 创建一个新的字典
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// 批量插入字典（在一次调用中创建或更新它们）
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// 更新现有字典
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> 提示：重复使用绑定的端点以避免重复代码：
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### 提取单个方法

每个端点方法都已经过身份验证且独立（它包含自己的令牌处理），因此您可以提取一个并将其传递，例如将其注入作为依赖项：

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// 已认证, 每次调用时自动刷新令牌
export const pushDictionaries = dictionary.pushDictionaries;

// 使用示例
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

实时同步让您的应用在运行时反映 Studio 内容的更改。无需重新构建或重新部署。启用后，更新会被流式传输到实时同步服务器，刷新您的应用读取的字典。

完整的设置指南（启用方式、启动 Live Content 服务器、本地开发工作流程和限制条件）请参阅 [Live Content 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

- [Live Content 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)

## 自托管

Intlayer 可以完全在您自己的基础设施上运行。以下命令会准备 Docker Compose 堆栈（仪表板、API、数据库和对象存储），电子邮件通过您的 Resend 密钥或 SMTP 中继发送：

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

有关完整的设置指南、环境变量参考、升级说明和备份/恢复过程，请参阅[自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

## 调试

如果您遇到 Studio 的任何问题，请检查以下内容：

- 应用程序正在运行。

- [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#auth-configuration) 配置在您的 Intlayer 配置文件中设置正确。
  - 必需字段：
    - `auth.applicationURL` 与您的应用 URL 一致。
    - 如果您自行托管 Studio，还需设置 Studio URL（`studio.url`）。

- 确保项目配置已推送到 Intlayer Studio。

- 确保您的应用已安装 `@intlayer/editor` 包，并且 `editor.enabled` 为 `true`。

- 可视化编辑器使用 iframe 来显示您的网站。确保您的网站的内容安全策略 (CSP) 允许 Studio URL 作为 `frame-ancestors`（默认为 'https://studio.intlayer.org'）。检查编辑器控制台中的任何错误。

## 常见问题

<FAQ>

<Question title="Intlayer Studio 与可视化编辑器有什么区别？">

[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 编辑本地字典并将更改写入代码库：应用会重新构建，更改走常规的审查和部署流程。Studio 编辑远程字典：代码库不受影响，启用 Live Content 后，运行中的站点无需部署即可应用更改。团队通常两者兼用：开发者维护的内容用编辑器，市场团队每周修改的内容用 Studio。

- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

</Question>
<Question title="i18n 会给我的 bundle 体积增加多少？">

远少于基于命名空间的方案，因为页面永远不会下载它不渲染的语言目录。服务端渲染的标记在服务端直接解析内容，而构建时编译器将 `useIntlayer` 调用替换为组件使用的确切字典条目，因此未使用的键和未使用的语言都会被自动丢弃。[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md) 会按语言环境拆分剩余内容。与常规替代方案相比，Intlayer 可将 bundle 和页面体积减少高达 50%。请参阅 [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md) 和 [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以，有两条迁移路径。您可以使用 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 或 [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md) 逐步迁移内容。或者，您可以完全保留当前的 API：[兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) 公开与 `i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n` 和 `Lingui` 完全相同的 API，但底层由 Intlayer 字典驱动，因此只需更改导入语句，组件代码无需修改。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。[JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 将您的 `/messages/{locale}/{namespace}.json` 文件作为单一真实来源（source of truth），并双向生成 Intlayer 字典。[PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 对 gettext 目录执行相同的操作，而 [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md) 允许您按语言拆分内容，而不是将所有语言打包到一个文件中。

- [JSON 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md)
- [PO 同步插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。运行 `npx intlayer extract`，Intlayer 会读取您的源码文件，提取面向用户的字符串，并在每个组件旁边生成 `.content` 文件，这样您只需审查 diff，而无需手动逐一复制字符串到语言目录中。请参阅 [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

如需全自动流程，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 可以在构建时对 JSX、TSX、Vue 和 Svelte 源码执行相同操作，在每次更改时自动生成字典，完全无需手动维护键名。它通过静态分析工作，因此仅在运行时存在的字符串无法被捕获，并且需要少量注解以区分用户文本和应用程序逻辑。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Question>
<Question title="有哪些可用的编辑器和 AI 代理工具？">

共有 5 个工具，均为可选：

- **[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)**：从 `useIntlayer` 键跳转到声明它的内容文件，从组件中提取内容，并从命令面板或专属的 Intlayer 选项卡运行 build、fill、test、push 和 pull。
- **[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**：在任何支持 LSP 的编辑器中提供相同的感知能力，支持跳转到定义、查找所有引用、悬停预览翻译值、键和字段的自动补全，以及在键未声明时发出警告。它还可以解析 `i18next`、`react-i18next`、`next-intl` 和 `use-intl` 调用，助力平滑迁移。
- **[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)**：向 Cursor、VS Code、Claude Desktop、Claude Code 和 ChatGPT 公开 Intlayer 文档与 CLI，使 AI 助手能够基于最新文档进行准确回答，并能自行运行 `intlayer fill` 等命令。
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**：针对特定领域的技能（如 `intlayer-config`、`intlayer-cli` 和 `intlayer-content`，以及每个框架对应的专属技能），教导 AI 代理您的路由配置和内容节点类型。
- **[ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)**：`no-raw-text` 规则标记硬编码字符串，并提供针对静态字典键和未使用内容的额外规则。

</Question>
<Question title="哪些内容应该迁移到 Studio 中？">

经常变化且不属于版本发布周期的一部分的内容：落地页文案、定价方案措辞、活动公告等任何由市场团队负责的内容。而作为界面核心组成部分的内容（如按钮标签和表单验证错误信息）更适合作为本地字典保留在代码库中，以便与使用它的代码一同进行代码审查。

</Question>
<Question title="如果 Studio 无法访问会发生什么？">

应用程序会自动回退到字典的本地声明，因此网络故障或外部中断只会降级为使用构建时打包的本地内容，绝不会渲染出空白页面。这正是为每个远程字典保留本地声明至关重要的原因。

</Question>
<Question title="我可以自托管 Studio 吗？">

可以。Studio 完全可以在您自己的基础设施上运行，这非常适合内容不能离开内部网络的私有化合规场景。请参阅 [自托管 Intlayer 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管 Intlayer 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>
<Question title="内容编辑人员发布更改需要开发者介入吗？">

不需要，这正是远程字典的意义：编辑人员在 Studio 中修改文案，启用 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md) 后，运行中的站点无需等待构建即可反映更新。

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/live.md)

</Question>
<Question title="除了使用图形界面外，我可以对 Studio 进行自动化操作吗？">

可以。`@intlayer/api` SDK 公开了与图形界面完全相同的 API 端点，因此您可以通过脚本或 CI/CD 流水线拉取项目、读取字典并推送更新。上方章节展示了身份认证及各端点的调用方法。

</Question>
<Question title="Studio 是否支持 A/B 测试翻译？">

支持。远程字典支持 [内容变体 (variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)，并且 [数据分析 (analytics)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md) 会报告每个变体的曝光数据，使文案效果能够通过数据直接衡量，而无需无谓争论。

- [内容变体 (variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)
- [数据分析 (analytics)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)

</Question>
<Question title="Studio 是免费的吗？">

Intlayer 的核心库、CLI、编译器和可视化编辑器均在 Apache 2.0 许可证下完全开源免费。云端托管版 Studio 是一项可选的付费服务，您也可以选择完全免费的 [自托管方案](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

- [自托管方案](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

</Question>

</FAQ>
