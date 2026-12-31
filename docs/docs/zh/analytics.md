---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics：内容曝光与 A/B 测试"
description: 探索 @intlayer/analytics 如何跟踪页面/区域设置浏览量和内容曝光，以及如何使用它对您的 Intlayer 内容运行 A/B 测试。
keywords:
  - 分析 (Analytics)
  - A/B 测试
  - 受众 (Audience)
  - 国际化 (Internationalization)
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "通过 `identify()` 识别已登录用户及其属性，在 Studio 中按语言、身份和属性筛选，报告不再统计团队的访问，`analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` 取代 `useConversion()` 和 `useExperiment()`：实验来自 flag，目标自动归因。Analytics 导出移至 `/analytics` 入口（如 `react-intlayer/analytics`），并从包根入口移除"
  - version: 9.3.3
    date: 2026-08-22
    changes: "安装 `@intlayer/analytics` 后默认启用分析功能"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc，@intlayer/analytics 包，Provider/Node级别跟踪，A/B 测试，仪表板"
author: aymericzip
---

# Intlayer Analytics 文档

`@intlayer/analytics` 是一个可选的配套包，它可以告诉您**哪些内容实际显示给了您的访问者**（哪个页面、哪个区域设置（locale）以及哪个特定的翻译内容片段）从而让您能够了解您的受众并**对内容运行 A/B 测试**。

## 目录

<TOC/>

## 跟踪内容

`@intlayer/analytics` 会批处理三种类型的匿名事件：

| 事件 (Event)       | 捕获位置                               | 它的作用                                                                                                         |
| ------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Provider 级别 (`IntlayerProvider`)     | 会话在首次加载、路由更改或切换区域设置时查看了哪个页面和区域设置。                                               |
| `content_exposure` | Node 级别 (`useIntlayer` / 解释器插件) | 实际解析并显示了哪个字典键 (dictionary key) / 键路径，并且，如果它是实验的一部分，具体是哪个**变体 (variant)**。 |
| `conversion`       | 凡是调用 `track()` 的地方              | 达成的目标（注册、点击、购买……），同时计入每个运行中实验的分组。                                                 |

事件收集在内存中，并作为**大约每 20 秒一次的单一批量请求**发送，而不是在每次击键或渲染时发送，因此分析功能永远不会影响首次渲染时间。例外是 `track()` 目标：它会立即发送。

## 它如何为内容的 A/B 测试提供支持

[实验](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)决定每位访客获得 flag 的哪个值，也就是内容的哪个[变体](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)。Analytics 无需额外代码即可形成闭环：

1. 每次页面浏览都会记录访客参与的每个实验的分组。
2. 每个达成 `track()` 目标的访客，无论在哪个页面，都只为这些分组计一次。
3. 仪表盘的实验页面会比较各分组，并在某个分组胜出时告诉你。

- [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)

## 为什么选择 Intlayer Analytics 而不是 Google Analytics？

Google Analytics 统计的是流量。Intlayer Analytics 还会告诉你每位访客看到了哪段内容、哪个翻译，而且就在你编辑这些内容的同一个平台里。

<AccordionGroup>
<Accordion header="轻量">

客户端 **gzip 后约 4 KB**，从你自己的 bundle 中懒加载（lazy），并且**大约每 20 秒只发送一次批量请求**。Google Analytics 则从第三方域名加载 `gtag.js`：压缩后约 150 KB，需要解析的 JavaScript 达 450 KB（2026 年 12 月实测）。

</Accordion>
<Accordion header="一体化平台">

内容、翻译、变体、A/B 测试、转化和分析都集中在**同一个 dashboard 和同一套 API** 中。自 Google Optimize 于 2023 年 9 月停止服务后，Google Analytics 就不再提供 A/B 测试，你需要第二个工具，以及把两者连接起来的代码。

</Accordion>
<Accordion header="为多语言应用打造">

Intlayer 记录的是**你的应用实际提供的 locale**，而 Google Analytics 的“语言”维度反映的是浏览器设置。locale 和国家是两份独立的报告，因为说法语的人并不都住在法国。每次曝光都会记录字典 key、locale 和所显示的变体，让你看清哪个翻译表现更好。

</Accordion>
<Accordion header="隐私">

**不使用 cookie**，而 Google Analytics 会设置有效期两年的 `_ga` cookie。会话 ID 按标签页生成并会轮换；后端只存储其 SHA-256 哈希值，从不存储 IP 地址。每日统计只保留国家，实时视图还会保留城市和精确到约 1 公里的坐标，为期一小时。不会与 Google 共享任何数据，你还可以[自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)后端，把数据保留在自己的基础设施上。 flag 的 rollout 和实验只会添加一个匿名 cookie `INTLAYER_VISITOR`，用于让每位访客保持在同一分组。[`crossDomain`](#跨子域名的访问) 选项默认关闭，启用后会添加 `INTLAYER_SESSION` cookie。

</Accordion>
<Accordion header="即插即用">

无需 script 标签，无需 tag manager，无需事件代码。安装 `@intlayer/analytics` 后，你已经挂载的 Intlayer provider 会使用现有的 `auth` 和 `studio` 配置，自动记录页面浏览、locale 切换和内容曝光。

</Accordion>
<Accordion header="长期历史数据">

页面浏览、内容曝光和转化的每日汇总**永不过期**，方便你做同比分析。活跃用户覆盖最近 400 天。在标准的 Google Analytics 4 媒体资源中，探索报告所用的事件级数据最多只保留 14 个月。

</Accordion>
<Accordion header="AI 代理">

有了访问密钥，[Intlayer MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)就能同时向你的 AI 代理提供分析数据和字典。代理可以找出表现落后的 locale，重写它的翻译或 call to action，然后读取 A/B 测试的结果。

</Accordion>
</AccordionGroup>

## 安装

`@intlayer/analytics` 是每个框架包（`react-intlayer`、`next-intlayer`、`vue-intlayer` 等）的**可选依赖（optional dependency）**，因此大多数项目已经安装了它。如果你的安装流程跳过可选依赖（例如 `npm install --no-optional`、某些包管理器的 `NODE_ENV=production` 安装），请显式安装：

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

只要设置了 `auth.clientId`，安装该包即可启用分析功能：`analytics.enabled` 默认为 `true`，当在你的项目中找不到该包时，`@intlayer/config` 会将其解析为 `false`。如果您不安装它，每个集成点都将解析为空操作 (no-op)，请参阅下文的[未安装时零成本](#未安装时零成本)。

## 配置

分析功能无需任何配置即可启动：它**默认启用**，并**复用现有的 `auth` 和 `studio` 配置块**作为其上报地址和项目密钥。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // 只有项目的域名可以发送事件
    clientId: "your-client-id", // 也用作分析项目密钥
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // 也用作分析数据摄取端点
  },
};

export default config;
```

- `auth.backendURL`：发送分析事件的基本 URL (`POST {backendURL}/api/public/events`)。
- `auth.clientId`：**公开的**项目密钥。当 SDK 请求 ingest token 时用它识别项目，它同时也是**启用开关**：在配置 `clientId` 之前，分析功能保持完全禁用（并通过 tree-shaking 移除，见下文）。
- `auth.clientSecret`：**分析功能从不使用它，也绝不会发送到浏览器。** 它是仅限服务器端的凭据。

发送事件不需要访问密钥具备任何特定权限。`analytics:read` 权限只用于读取报告，例如通过 MCP 服务器读取。

`auth.applicationURL` 为必填项，通过 `npx intlayer config push` 推送到项目。只记录来自该域名及其子域名，或来自[项目的其他域名](#多个域名上的网站)的事件。对于 `https://example.com`，`www.example.com` 和 `fr.example.com` 会被接受。来自 `localhost`、其他域名上的预览部署的事件，以及没有 `Origin` 请求头的请求（例如原生应用的请求）都会被忽略。如果预发布环境使用其他域名，请创建一个[环境](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#use-environments)，并通过 `npx intlayer config push --env staging` 推送其 URL。之后其事件会被接受，并计入相同的报告。

每个应用使用一个项目：这样项目的报告只描述一个受众，其功能标志和访问密钥也只影响该应用。项目之间可以[共享字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#projectids-string)，因此多个应用可以使用相同的内容。

如果访问密钥被拒绝，SDK 会在浏览器控制台记录一条错误。要么该密钥不存在（请检查 `auth.clientId`），要么页面不在[项目的域名](#多个域名上的网站)上。

如果您自托管 Intlayer，分析会自动指向您自己的实例，因为它共享 `auth.backendURL`。

### 如何关闭

可选的 `analytics` 配置块用于调整，或关闭，数据收集：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // 默认值：true, 将整个集成排除在打包结果之外
    flushInterval: 20_000, // 两次批量发送之间的毫秒数
    sampleRate: 1, // 要记录的会话比例，从 0（不记录）到 1（全部记录）
  },
};

export default config;
```

卸载 `@intlayer/analytics` 与设置 `enabled: false` 效果相同。完整字段列表请参阅[配置参考](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#分析配置-(analytics)>)。

- [配置参考](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#分析配置-(analytics)>)

## 使用方法

### 自动 Provider 级别跟踪

无需更改代码。一旦安装了 `@intlayer/analytics` 并配置了 `auth.clientId`，`IntlayerProvider` 会自动：

- 在挂载时初始化分析客户端，
- 在初始加载时记录一个 `page_view`，
- 在每次路由或区域设置变化时记录一个 `page_view`，
- 启动约 20 秒的刷新循环，并在卸载/关闭选项卡时刷新任何剩余事件（通过 `fetch(..., { keepalive: true })`，回退至 `navigator.sendBeacon`）。

每个框架的接入点不同，但都是你搭建 Intlayer 时已经使用过的那个位置，因此无需额外添加任何代码：

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` 会在内部挂载分析 provider。

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` 重新导出了 React 的 `IntlayerProvider`，所以分析功能以同样的方式接入。

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    `intlayer` 插件会在根组件的生命周期中注册分析Hook。

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > 使用 Nuxt 时，`nuxt-intlayer` 会替你安装该插件，无需任何操作。

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` 会从设置 Intlayer 的组件中启动分析功能。

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // 在区域设置之间导航时保持 locale 同步
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` 会在内部挂载分析 provider。

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` 会以懒加载（lazy）方式挂载分析 provider，因此该代码块不会阻塞关键渲染路径。

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` 已经包含了 `provideIntlayerAnalytics()`。

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > 仅当你需要单独管理各个 provider 时，才单独使用 `provideIntlayerAnalytics()` (`angular-intlayer/analytics`)。

  </Tab>
</Tabs>

### 自动 Node 级别跟踪

每次 `useIntlayer` 解析用于显示的内容片段时，解释器都会为该确切的 `dictionaryKey` + 键路径 + 区域设置报告一个 `content_exposure` 事件，同样，无需更改代码。每个节点在每次页面浏览中只计一次，因此重新渲染 50 次的列表只发送 1 个事件，而不是 50 个。

### 追踪目标

在访客达成目标的地方调用 `track()`：注册、点击 call to action、购买。`useTracker()` 在以下每个框架包中签名相同：

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

传入一个值即可按目标求和，例如收入：`track("purchase", { value: 49 })`。

每个目标都会出现在 Analytics 页面的 **信号** 区域。当访客参与某个[实验](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)时，目标也会计入其获得的分组，无需传入任何参数。

- [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)

### 已登录用户

`identify()` 使用你的应用已经发给用户的 JWT，告诉 Intlayer 当前是哪位用户在访问。这样，即使使用多台设备，一位用户每天也只计一次。你还可以描述用户，以便在报告中比较不同群体。

声明由谁签发 token，然后运行 `npx intlayer config push`。如果你已经为 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) 设置了 `database.auth.jwt`，请跳过此步骤：analytics 默认使用相同的签发方。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

用户登录时调用 `identify()`，退出登录时调用 `identify(null)`：

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // 你的身份验证库

  const token: string = getToken(); // 用户的 JWT

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // 可选：你所了解的用户信息
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` 在每个框架的包中都会返回 `identify`。当身份验证库续期 token 时，请再次调用它，就像上面的 effect 那样。如果 token 已过期，后续事件将不计入任何用户。

- Intlayer 服务器会验证 token 的签名。token 被拒绝不会阻塞任何功能：该访问按匿名统计。
- `session` 接受你的应用所知道的任何属性，例如 `plan` 或 `company_size`。没有必填属性：没有的属性可以省略，即使只是部分用户没有。
- 最多保留 20 个属性，总计 2 KB。名称以字母开头，可包含字母、数字、`_` 或 `-`。值可以是文本、数字或布尔值。名称和值最多 64 个字符。其余的会被忽略。
- 服务器会将 `age` 转换为年龄段，例如 `25-34`，不保留确切年龄。
- 以数字形式提供的 `company_size` 也会转换为区间，例如 `11-50`。请以 ISO 代码提供 `country`，例如 `FR`：Studio 会显示国家名称。
- 属性会显示在受众的**已登录用户**下、[漏斗](#漏斗)的**对比**部分以及[筛选器](#筛选访客)中。
- 属性仅适用于新的访问。过去的统计数据不会改变。

> 切勿发送能识别个人身份的属性，例如邮箱或姓名。年龄和性别属于个人数据：请告知访客你会收集这些信息。

### 你的团队

项目成员的访问带有 `team` 身份，除非你选择它，否则报告不会统计。实验结果也不会统计这些访问。符合以下任一情况的访问属于团队：

- **与 Studio 相同的设备**：某位成员在过去 30 天内使用相同的网络和相同的浏览器打开过 Studio。
- **相同的邮箱**：传给 `identify()` 的 JWT 包含某位成员的邮箱，且 `email_verified` claim 为 `true`。

如果成员从未打开过 Studio 的网络访问你的网站，则会被计为访客。反之，如果访客与某位成员使用相同的网络和完全相同的浏览器版本，例如在同一间办公室，则会被视为团队成员。启用 `deviceSignature` 即可区分他们：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // 默认值: false
  },
};

export default config;
```

此时 SDK 还会比较设备的屏幕尺寸、处理器核心数、平台、触控点、时区和语言。报告还会统计访客的屏幕尺寸，并区分 iPad 与 Mac。

> 读取这些特征属于指纹识别（fingerprinting），在欧盟需要征得访客同意。当 Intlayer provider 的 `isCookieEnabled` 选项为 `false` 时，SDK 不会读取这些特征。该选项默认为 `true`：如果你的网站有同意横幅，请在访客同意之前传入 `false`。

## 多个域名上的网站

应用可以通过子域名（`fr.example.com`）或其他域名（`example.cn`）提供各种语言。请在所有地方使用同一个访问密钥：这样访问会计入相同的报告。

- `auth.applicationURL` 的**子域名**始终被接受。
- 在 [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#路由配置-(routing)>) 中设置的**各语言环境的域名**同样被接受。
- **任何其他域名**，例如网站的镜像，请填入 `auth.applicationURL`，该选项接受列表。Studio 和可视化编辑器默认打开第一个 URL。可在顶部栏切换到其他 URL。

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

修改这些域名后，请运行 `npx intlayer config push`：后端会从项目中读取它们。每个域名也接受其子域名。来自其他任何域名的访问都会被拒绝，即使使用了您的访问密钥。

要查看单个域名的访问，请按域名[筛选报告](#筛选访客)。只有新的访问才会记录域名。

## 跨子域名的访问

默认情况下，访客从 `example.com` 进入 `app.example.com` 时会开始一次新的访问。在每个应用的配置中启用 `crossDomain`，即可保留相同的访问 ID：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // 默认值: false
  },
};

export default config;
```

SDK 将访问 ID 存储在 `INTLAYER_SESSION` cookie 中，并使用浏览器接受的最宽域名，因此无需填写域名。如果 30 分钟内没有页面浏览或目标，该 cookie 会被删除。此时，在网站上打开的多个标签页计为一次访问。

- 不同的域名（`example.com` 和 `example.app`）仍保留各自的访问。
- 报告和漏斗仍然一次只读取一个项目。

> 该 cookie 可能需要访客同意，尤其是在欧盟。当 Intlayer provider 的 `isCookieEnabled` 选项为 `false` 时，SDK 不会写入该 cookie，并会将其删除。

## 隐私与性能

- **设计上匿名**：会话由轮换 ID 标识；后端永远只存储该 ID 的 **SHA-256 哈希值**，从不存储原始 ID，从不存储 IP 地址。
- **已登录用户**：使用 [`identify()`](#已登录用户) 后，数据变为假名化数据。后端存储用户 ID 的带密钥哈希值（每个项目各不相同）以及 `session` 的属性，从不存储 token 或邮箱。请在隐私政策中说明这一点。
- **团队设备**：仅存储打开 Studio 的成员的设备，以带密钥哈希值的形式保存 30 天。访客的哈希值与其比对后即被丢弃。
- **实验**：`INTLAYER_VISITOR` id 只会随实验的曝光和目标一起发送，因此每位访客只计数一次。
- **访问**：为了计算[漏斗](#漏斗)，每个会话的页面和目标会按顺序保留 91 天，同时保存哈希后的会话 ID、语言环境和国家/地区代码。
- **位置**：每日统计和访问只保留国家/地区代码。实时视图还会保留城市和精确到约 1 公里的坐标，为期一小时。两者都来自 CDN 地理位置标头 (`cf-ipcountry`, `x-vercel-ip-country`, …)。如果标头中没有坐标，后端会在本地数据库中查询该 IP，然后将其丢弃（自托管时可用 `GEOIP_DISABLED=true` 关闭）。
- **设备**：每日统计会保留设备类型、操作系统和浏览器，不含版本号。后端从 `User-Agent` 标头读取这些信息，但不存储该标头。只有启用 `deviceSignature` 时才会加入屏幕尺寸。
- **默认情况下 URL 排除搜索参数**，因此永远不会捕获查询字符串。
- **采样**：`sampleRate` 在高流量应用中只记录一部分会话。目标和实验曝光始终会记录。当该值小于 `1` 时，同时包含页面和目标的漏斗会缺少未被采样的访问。
- **批处理**：大约每 20 秒发送一个请求 (`flushInterval`)，缓冲区积累到 500 个事件时会提前发送。只有 `track()` 目标会立即发送。

### 未安装时零成本

未安装 `@intlayer/analytics`、设置 `analytics.enabled: false` 或未配置 `auth.clientId` 时，集成会在构建时从 bundle 中移除：没有额外代码、请求或错误。

Intlayer 可视化编辑器中的会话永远不会被计入。

## 检查是否正常工作

新事件需要一点时间才会出现在 Studio 中。如需无需等待即可测试配置，请使用以下任一方式：

- **在 Studio 中**：当 **Analytics** 页面还没有数据时，页面会显示一个用于测试配置的按钮。
- **在您的网站上**：打开 [Intlayer 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/chrome_extension.md#测试网站的-intlayer-功能)，点击 **测试 Intlayer 功能**，登录，然后点击 **检查分析**。

这两种方式都不需要在您的应用中添加路由。Intlayer 服务器会像访问者一样访问您的 `auth.applicationURL`，并查看 SDK 发送的内容。它会检查：

1. 页面中包含 SDK：已安装 `@intlayer/analytics`，且构建时已设置 `auth.clientId`。
2. 访问密钥存在且属于您的项目。
3. 页面位于[项目的域名](#多个域名上的网站)上。

此次访问不计入您的统计数据。网站必须可公开访问：无法测试 `localhost`。

## 仪表板：Analytics 页面

一旦您的项目收集了事件，[Intlayer Studio](https://studio.intlayer.org/analytics) 中的 **Analytics（分析）** 页面（选择项目后在侧边栏中可见）会显示：

- **活跃用户**：所选时间窗口内的独立访客，从实时视图和最近一小时到 3 年，或全部时间。超过 30 天的窗口在历史数据足够后出现。
- **今日用户** 和 **过去 7 天的用户**。
- 选定窗口内的 **页面浏览量**。
- 每日独立访客的 **演变图**。
- **区域设置 (Locales)**、**位置 (Location)** 和**页面**细分选项卡，按区域设置、国家/地区和页面对受众进行排名。
- **设备**：按设备类型（桌面设备、手机、平板电脑、电视）、操作系统、浏览器和屏幕尺寸统计访客。屏幕尺寸需要启用 `deviceSignature`。仅统计新的访问。
- **信号**：通过 `track()` 发送的每个目标各有一张按天统计的图表，并列出计入它的实验。
- **漏斗**：从一个步骤进入下一个步骤的访问占比，按语言环境和国家/地区统计。

默认情况下，除[你的团队](#你的团队)外，所有访客都会被统计。

<StudioView page="analytics" />

### 筛选访客

受众、信号和漏斗共用一个筛选器：在其中一处的选择也会应用于另外两处，Studio 会为每个项目记住该选择。选择要统计的访客：

- **语言**：项目的各种语言。漏斗会保留第一步使用其中某种语言的访问。
- **域名**：当应用在多个域名上被访问时显示。与身份一样，此筛选最多涵盖最近 90 天。
- **身份**：所有访客、[已登录用户](#已登录用户)或匿名访客。
- **我的团队**：[你的团队](#你的团队)默认被排除。可以将其与其他访客一起统计，或仅显示你的团队。
- **属性**：过去 90 天内你的应用发送给 `identify()` 的每个属性各有一个部分，显示其最常见的 50 个值。**未提供**会选择没有该属性的已登录用户。`age` 和 `company_size` 按最小值和最大值进行筛选。

同一属性的多个值会累加。多个属性会缩小范围：`plan: pro` 和 `region: Brittany` 只保留同时符合两者的用户。

仅按语言筛选时，所有时间范围仍可用，但用户流最多涵盖最近 90 天。按身份或属性筛选的报告根据访问计算，访问保留 91 天：

- 超过 90 天的时间范围不可用。
- `/fr/pricing` 计为 `/pricing`，连续重新加载的页面只计一次，因此页面浏览量可能低于未筛选时。
- 信号不会显示统计了它们的实验。

### 漏斗

漏斗是一组有顺序的步骤，例如首页、定价、注册、购买。打开[“漏斗”部分](https://studio.intlayer.org/analytics#funnels)，所有漏斗会以网格显示。点击**创建**可添加漏斗。

- 可以按名称搜索漏斗，也可以按其步骤中的页面或目标搜索。在筛选器中，**信号**和**页面**只保留使用所选项的漏斗。
- 拖动卡片的手柄可排列网格，也可以聚焦手柄后按方向键。顺序保存在您的浏览器中。
- 点击卡片上的**展开**可查看详情，切换到列表可以全宽显示每个漏斗。

打开的漏斗可以在**结果**和**编辑**之间切换。在**编辑**中修改名称。未命名的漏斗会使用第一个和最后一个步骤的名称，例如 `/pricing → signup`。

在**编辑**中构建步骤：

- 将页面或目标拖到两个步骤之间即可插入，点击则添加到末尾。
- 将其放到某个步骤上，该步骤便接受其中任意一个。适用于翻译后的路径，例如 `/pricing` 或 `/tarifs`。
- 拖动步骤可调整顺序，也可以聚焦其手柄后按上下方向键。
- 在搜索框中输入带 `*` 的路径可匹配多个页面，例如 `/blog/*`。

**结果**会绘制漏斗：随着访问流失，漏斗逐渐变窄。在每个步骤下方，可以查看流失了多少访问、它们接下来去了哪里，以及到下一步骤的时间中位数。展开**对比**可对各语言环境、国家/地区或[已登录用户](#已登录用户)的属性进行排名，并查看哪些步骤中某一项明显低于其他项。

访问的计算方式：

- 一次访问对应一个浏览器标签页。访客可以在两个步骤之间打开其他页面。
- 语言环境前缀会被忽略：`/fr/pricing` 计为 `/pricing`。
- 时间范围为 7、30 或 90 天。漏斗功能发布之前的访问不包含在内。

项目成员可以保存漏斗。审阅者可以构建和查看漏斗，但不能保存。

### 删除数据

项目管理员可以在 [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) 中删除已收集的数据，例如用于移除测试期间的访问：

- **删除受众数据**：页面浏览量、访客、地理位置和导航。漏斗会从零重新开始。
- **删除信号数据**：通过 `track()` 发送的目标。
- **删除内容曝光数据**：每项内容的展示次数。
- **删除所有实验的结果**：A/B 测试的参与者和转化。
- **删除所有分析数据**：以上所有数据。

删除会影响项目的所有环境，且无法撤销。已保存的漏斗、实验和内容会保留，新的访问仍会被记录。

## 常见问题

<FAQ>

<Question title="为什么 Intlayer Analytics 在 localhost 上没有任何数据？">

只有来自 `auth.applicationURL` 域名、其子域名或[项目的其他域名](#多个域名上的网站)的事件才会被记录。Intlayer 会忽略来自 `localhost`、其他域名上的预览部署的事件，以及没有 `Origin` header 的请求。对于 staging 域名，请创建一个环境，并通过 `npx intlayer config push --env staging` 推送其 URL。要检查公开网站，请使用 Studio 或 Intlayer 浏览器扩展中的设置测试。

</Question>

<Question title="如何查看我的 React 或 Next.js 应用的访问者使用哪些语言？">

安装 `@intlayer/analytics`，设置 `auth.clientId`，并保持 `IntlayerProvider` 处于挂载状态。首次加载、路由切换和语言切换时，每次页面浏览都会记录应用实际提供的 locale。在 Intlayer Studio 中打开 Analytics 页面，再进入 **Locales** 标签页，即可按语言对受众排名。**Location** 是独立的标签页，你可以对比提供的语言与访问者所在国家。

</Question>

<Question title="能否在不编写事件代码的情况下追踪哪些翻译展示给了用户？">

可以。当 `useIntlayer` 解析内容用于展示时，interpreter 会发送一个 `content_exposure` 事件，包含字典 key、key 路径和 locale。如果内容属于某个实验，还会附带 variant。每个节点在每次页面浏览中只计一次，因此重新渲染不会使数字虚高。只有注册或购买这类目标才需要编写 `track()` 调用。

</Question>

</FAQ>

## 有用的链接

- [动态字典 - 集合与变体 (Collections & Variants)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
