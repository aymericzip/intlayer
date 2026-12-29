---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | 无需 rebuild，即可更新生产环境中应用的内容
description: 从 Intlayer Studio 或可视化编辑器更新正在运行的应用的内容（包括生产环境），无需重新构建或重新部署。
keywords:
  - 实时同步
  - Live Content
  - Studio
  - 可视化编辑器
  - 国际化
  - 文档
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start、React Router、Nuxt、SvelteKit 和 SolidStart 在服务器上渲染新内容，新增 `/_intlayer/health` 路由和 `--snapshot` 选项，`intlayer live` 随应用一起停止。`liveSync` 配置重命名为 `liveContent`。代理模式（`intlayer live 3000:4143`），live 路由位于 `/_intlayer` 下，`liveSyncURL` 为可选（仅 origin），所有 import 模式下页面无需重新加载即可更新，不向 `.intlayer` 写入任何内容"
  - version: 9.0.0
    date: 2026-07-08
    changes: "从 Intlayer CMS 文档中拆分为独立页面"
  - version: 6.0.1
    date: 2025-09-22
    changes: "添加实时同步文档"
  - version: 6.0.0
    date: 2025-09-04
    changes: "用 `liveSync` 字段替换 `hotReload` 字段"
author: aymericzip
---

# Intlayer Live Content

Live Content 可以在不 rebuild、不重新部署的情况下更新正在运行的应用的内容，生产环境同样适用：在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 或可视化编辑器中所做的更改都会同步到应用。已打开的页面无需刷新即可更新，你的服务器会渲染新内容。

你的应用保留其 build 时的内容。`intlayer live` 在它旁边运行，把 Studio 的变更保存在内存中，并且只提供自 build 以来发生变化的字典。它从不写入 `.intlayer`，因此可以在只读容器中运行。

## 目录

<TOC/>

## 启用 Live Content

<Steps>
<Step number={1} title="在配置中启用">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // 你项目的访问密钥，用于接收 Studio 的变更
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

完成此更改后请重新 build 你的应用：每个字典都带有一个修订版本，Live Content 会与之比较。Live Content 适用于所有 `importMode`。

live 路由始终位于 `/_intlayer` 下。没有 `liveContent.url` 时，页面会在你应用的 origin 上查找它们：下面的代理模式会在那里提供它们，因此无需修改 CORS 或 CSP，即可在任何域名上工作。

</Step>
<Step number={2} title="在 intlayer live 之后启动应用">

`intlayer live 3000:4143` 监听端口 `3000`，在端口 `4143` 上启动你的应用，把每个请求转发给它，并在 `/_intlayer` 下提供 live 路由。你的应用通过环境变量 `PORT` 获取端口。

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite 不会读取 `PORT`：请用 `--port` 给它第二个端口。使用 `--strictPort` 时，如果该端口被占用，Vite 会停止，而不是换用其他端口。

  </Tab>
  <Tab label="Node 服务器" value="node">

对于由 TanStack Start、React Router、Nuxt、SvelteKit、SolidStart 或 Astro 构建、并读取 `PORT` 的服务器：

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

应用运行在设备上，而不是代理之后：单独启动 `intlayer live`，并让 `liveContent.url` 指向你电脑的 IP。

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 在 Android 模拟器上为 10.0.2.2
},
```

  </Tab>
</Tabs>

不指定端口时，`intlayer live` 单独运行，不会提供你的应用。把 `liveContent.url` 设置为它的 origin，不带路径：`intlayer live` 会监听此 URL 的端口（没有端口时为 `4000`）。

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

当本地的 `liveContent.url` 没有指向它监听的端口时（例如在 `intlayer live 3000:4143` 下使用 `http://localhost:4000`），`intlayer live` 会在启动时停止。在公共 URL 使用其他端口的反向代理之后，请把 `liveContent.port` 设置为 `intlayer live` 监听的端口。

</Step>
<Step number={3} title="在 Studio 中编辑字典">

打开你的应用并在 Studio 中保存一处更改：显示该字典的组件会在几秒内更新。

</Step>
</Steps>

## 运行 intlayer live 的两种方式

|                           | 位于 `intlayer live` 之后（代理）             | 使用独立端口                                                    |
| ------------------------- | --------------------------------------------- | --------------------------------------------------------------- |
| 命令                      | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                             |
| `liveContent.url`         | 不设置                                        | `intlayer live` 的公开 origin                                   |
| 公开端口                  | 一个                                          | 两个：应用和 `intlayer live`                                    |
| CSP 的 `connect-src`      | 无需修改                                      | 必须允许 `liveContent.url`                                      |
| 如果 `intlayer live` 宕机 | 站点也会宕机                                  | 站点保留最后收到的内容                                          |
| 适用场景                  | 由你启动应用服务器                            | 应用是 CDN 上的静态站点、运行在设备上，或已位于你自己的代理之后 |

### 位于 intlayer live 之后

![代理模式：浏览器只与 intlayer live 通信，它将请求转发给 Web 服务器，并接收来自 Studio 的变更](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` 使用你的访问密钥连接 Studio，并接收每一项变更。
2. 它将每个请求转发给你的 Web 服务器，`/_intlayer` 下的请求除外。
3. 浏览器从同一 origin 获取页面和变更。

### 使用独立端口

![独立端口：浏览器从 Web 服务器获取页面，从监听另一端口的 intlayer live 获取变更](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` 使用你的访问密钥连接 Studio，并接收每一项变更。
2. 你的 Web 服务器从 `intlayer live` 读取变更内容来渲染页面。
3. 浏览器从你的站点获取页面，从 `liveContent.url` 获取变更。

## 内容如何更新

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **浏览器**在组件显示内容期间保持一个事件流处于打开状态。当它们显示的字典发生变化时，只会加载当前显示语言下的该字典，然后重新渲染读取它的组件。
- **你的服务器**将变更过的字典保存在内存中：渲染页面从不发送请求。由 `intlayer live`（`--with`）启动时，它以当前内容启动，并即时接收变更。单独启动时，它在渲染时每秒最多检查一次状态，期间继续提供之前的内容。
- **React Native** 在应用处于前台时每 10 秒检查一次状态。

各个框架按以下方式渲染变更：

| 框架                                                      | 服务端渲染                                                           | 浏览器                                            |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| Next.js                                                   | 渲染新内容并随 HTML 一起发送。已打开的页面会刷新 Server Components。 | 使用服务器发送的内容进行 hydrate，然后跟随变更。  |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | 渲染新内容并随 HTML 一起发送。                                       | 使用服务器发送的内容进行 hydrate，然后跟随变更。  |
| 其他服务器（Angular、Preact、Lit、Solid 2、Vue SSR）      | 组件渲染 build 时的内容。                                            | 使用 build 时的内容进行 hydrate，然后显示新内容。 |
| Vite 单页应用                                             | 无。                                                                 | 显示新内容。                                      |
| Astro 页面、loader、API 路由（`getIntlayer`）             | 读取新内容。                                                         | Islands 遵循上面各自的框架。                      |
| React Native                                              | 无。                                                                 | 显示新内容。                                      |

SvelteKit 需要一个 hook 才能随 HTML 发送内容。没有它，组件在服务器上渲染构建时的内容：

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` 是你现有的 hook（如果有）
export const handle = sequence(handleLiveContent, handleLocale);
```

发生变更后，打开的 Next.js 页面会在 3 秒内的随机时刻刷新 Server Components，避免同时请求你的服务器。

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md) 使用同一个连接。 不使用 Live Content 时，只要配置了访问密钥，`intlayer build` 也会包含 Studio 中的 flag 值和实验。

## 与 Intlayer Database 配合

`intlayer live` 也为 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) 提供服务：

- 浏览器对 `publicRead` 表的读取会保存在内存中，直到其中一张表发生变化，最长 60 秒。如果 `intlayer live` 没有响应，浏览器会改为请求 Intlayer 后端。
- 设置 `database.exposeFunctions: true` 后，浏览器可以调用 `.db` 文件中的 [`query` 和 `mutation` 函数](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md#在服务器上运行自己的代码)。它们在 `intlayer live` 中运行，使用其环境变量和你的 `.env` 文件。

## 部署 Live Content

<Steps>
<Step number={1} title="只暴露一个端口">

在代理模式下，你的应用和 live 路由共用公共端口（上面的 `3000`）。使用 Docker 时，只发布这个端口。在域名之后，把整个站点转发到它：不需要子域名或额外的路由。

</Step>
<Step number={2} title="保持事件流不被缓冲">

`intlayer live` 会用 `X-Accel-Buffering: no` 响应 `/_intlayer/events`，nginx 会遵循它。对于其他反向代理或负载均衡器，请关闭该路径的响应缓冲，并允许保持打开的连接。

</Step>
<Step number={3} title="允许它访问 Intlayer 后端">

`intlayer live` 会保持一个到 `studio.backendURL`（默认为 `https://back.intlayer.org`）的 HTTPS 连接，以接收 Studio 的变更。请允许这一出站连接。

</Step>
<Step number={4} title="在没有 Studio 的情况下重启" isOptional={true}>

启动时，`intlayer live` 加载构建之后在 Studio 中所做的变更，然后启动你的应用。最多等待 3 秒：如果 Studio 未及时响应，应用以构建时的内容启动，并在 Studio 响应后更新。

若要改用最后收到的内容启动，请在重启后仍保留的卷上提供一个文件：

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

早于构建的文件会被忽略。

</Step>
</Steps>

## 检查是否正常工作

### 使用浏览器扩展

[Intlayer 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/chrome_extension.md)会在已部署的站点上测试上述示意图中的每一段链路。请先用 `npx intlayer config push` 推送配置，让 Studio 知道该项目使用 Live Content。

1. 打开你的站点，再打开扩展，点击**实时服务器测试**。
2. 登录 Studio，然后在 **Live content** 一行点击**测试实时服务器**。

Studio 向 `intlayer live` 发送测试，扩展检查你的页面能否读取到：

| 链路                          | 失败时                                                                                                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Studio 到 `intlayer live`     | 检查 `intlayer live` 是否在运行、访问密钥是否属于此项目和环境，以及能否访问 `studio.backendURL`。                 |
| `intlayer live` 与 Web 服务器 | 代理：应用必须监听第二个端口。独立端口：仅为警告，因为静态站点没有读取变更的服务器。                              |
| `intlayer live` 到浏览器      | 检查 `liveContent.url`、CSP 的 `connect-src`、`auth.applicationURL`，并确保没有反向代理缓冲 `/_intlayer/events`。 |

### 使用请求

`/_intlayer/health` 返回 `intlayer live` 的状态。代理模式下在你的站点上调用；独立端口时在 `liveContent.url` 上调用：

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`：`proxy`，独立端口时为 `standalone`。
- `isStudioConnected`：与 Studio 的连接是否打开。
- `lastCheckId`：Studio 发送的最后一次测试。
- `isApplicationReachable`：应用是否在其端口上响应。独立端口时为 `null`。
- `isReadByServer`：自 `intlayer live` 启动以来是否有服务器读取过 live 路由。

## 注意事项与限制

- 构建时渲染的（静态）页面以构建时的内容提供。其组件会在浏览器中显示变更，Next.js Server Components 除外：请将页面设为动态以更新它们。
- 当 `--with` 启动的应用停止时，`intlayer live` 以相同的退出码停止：由容器或进程管理器重启两者。
- 当 `liveContent.url` 与您的网站不同源时，只有 `auth.applicationURL` 域名下的页面和本地页面可以读取 live 路由。其他源会收到 `403`。
- 位于与你的站点不同 origin 上的 `liveContent.url`，必须在安全策略（CSP）的 `connect-src` 中被允许。
- 如果无法访问 `intlayer live`，已打开的页面会保留它们最后收到的内容，并自行重新连接。
- `/_intlayer` 路由是公开且只读的。唯一的例外是启用 `database.exposeFunctions` 后 `.db` 文件中的函数。内容和 flags 只能在 Studio 中更改，并且需要具有写入权限的账户或访问密钥。`clientSecret` 绝不会到达浏览器。
- 访客可以读取所有提供的 flag 和字典。切勿在其中放置密钥，并在你的服务器上检查权限，而不是用 flag。

## FAQ

<FAQ>

<Question title="intlayer live 会写入 .intlayer 文件夹吗？">

不会。它在启动时读取 `.intlayer`，并把 Studio 的变更保存在内存中。你的容器可以以只读方式挂载它。

</Question>
<Question title="Live Content 会让我的页面变慢吗？">

不会。组件从不等待 Live Content：在变更后的字典加载完成之前，它们会显示之前的内容。只会加载自 build 以来发生变化的字典。不带 `liveContent` 的 build 会从 bundle 中移除 Live Content 代码。

</Question>
<Question title="我需要 importMode: 'fetch' 吗？">

不需要。所有 import 模式都会跟随 Studio 的变更。

</Question>

</FAQ>

## Useful links

- [浏览器扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
