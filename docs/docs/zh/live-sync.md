---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "将 `liveSync` 配置重命名为 `liveContent`。代理模式（`intlayer live 3000:4143`）、`/_intlayer` 下的 live 路由、`liveSyncURL` 变为可选（仅 origin）、所有 import 模式下页面无需刷新即可更新、不再向 `.intlayer` 写入任何内容"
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

## 内容如何更新

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **浏览器**在组件显示内容期间保持一个事件流处于打开状态。当它们显示的字典发生变化时，只会加载当前显示语言下的该字典，然后重新渲染读取它的组件。
- **你的服务器**在渲染时每秒最多检查一次状态，期间继续提供之前的内容。由 `intlayer live` 启动时，它会即时收到变更。
- **React Native** 在应用处于前台时每 10 秒检查一次状态。

各个框架按以下方式渲染变更：

| 框架                                                      | 服务端渲染                                                           | 浏览器                                            |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| Next.js                                                   | 渲染新内容并随 HTML 一起发送。已打开的页面会刷新 Server Components。 | 使用服务器发送的内容进行 hydrate，然后跟随变更。  |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | 组件渲染 build 时的内容。                                            | 使用 build 时的内容进行 hydrate，然后显示新内容。 |
| Vite 单页应用                                             | 无。                                                                 | 显示新内容。                                      |
| Astro 页面、loader、API 路由（`getIntlayer`）             | 读取新内容。                                                         | Islands 遵循上面各自的框架。                      |
| React Native                                              | 无。                                                                 | 显示新内容。                                      |

[Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md) 使用同一个连接。 不使用 Live Content 时，只要配置了访问密钥，`intlayer build` 也会包含 Studio 中的 flag 值和实验。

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
</Steps>

## 注意事项与限制

- 在 build 时渲染的（静态）Next.js 页面会在 Server Components 中保留其 build 时的内容：请将其改为动态，才能显示变更。客户端组件会在每个页面上更新。
- 当 `liveContent.url` 与您的网站不同源时，只有 `auth.applicationURL` 域名下的页面和本地页面可以读取 live 路由。其他源会收到 `403`。
- 位于与你的站点不同 origin 上的 `liveContent.url`，必须在安全策略（CSP）的 `connect-src` 中被允许。
- 如果无法访问 `intlayer live`，已打开的页面会保留它们最后收到的内容，并自行重新连接。
- `/_intlayer` 路由是公开且只读的。内容和 flags 只能在 Studio 中更改，并且需要具有写入权限的账户或访问密钥。`clientSecret` 绝不会到达浏览器。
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
