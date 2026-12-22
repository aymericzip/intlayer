---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "i18n 安全：内容篡改、XSS 与供应链风险"
description: "谁能修改你网站上的文字？本文对比十种 i18n 库的攻击面、安全公告、补丁速度及供应链数据，并分析 Intlayer 编译方案的差异。"
keywords:
  - i18n 安全
  - 内容篡改
  - XSS
  - 原型污染
  - 供应链
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# 理解 i18n 安全：风险、影响，以及谁能修改你网站上的文字

翻译层最可能遭受的攻击，是一句话被改动：支付链接指向别处，法律声明遭到修改，或在团队无人能读懂的语言中加入推荐竞争对手的文字。

翻译库还会读取文件、合并对象、插值变量，有时会重建标记。这些操作都是常见的漏洞发生点。

我是 Intlayer 的维护者。本文评述架构与公开安全公告，并非渗透测试或独立审计。

<TOC/>

## 三类需要保护的对象

- **内容：**谁能修改用户读到的文字，包括支付链接和法律声明。
- **应用：**翻译后的字符串是否可能执行代码或破坏对象。
- **开发链路：**你的机器和 CI 上运行什么，以及从 npm 安装什么。

## 各类架构的攻击面

| 架构           | 示例                                        | 谁能修改生产文本           | 主要攻击面               |
| -------------- | ------------------------------------------- | -------------------------- | ------------------------ |
| 构建时编译     | Intlayer, Paraglide, Lingui                 | 能合并并部署的人           | 内容文件、编译器、CI     |
| 运行时解析消息 | 使用本地文件的 i18next、next-intl、vue-i18n | 能合并并部署的人           | 插值、解析、文件加载     |
| 远程词典       | i18next HTTP 后端、OTA 服务、CMS 驱动       | 任何拥有写权限的账户或密钥 | 账户、API 密钥、远程来源 |
| 浏览器翻译脚本 | DOM 翻译服务                                | 提供商                     | 页面上的第三方脚本       |
| 翻译反向代理   | 基于代理的服务                              | 提供商                     | 流量经过第三方           |
| 运行时 AI 翻译 | 每个请求都调用模型的工具                    | 模型及其读取的内容         | 外发数据、被操纵的输出   |

一个项目可以结合多种架构。Intlayer 默认编译本地词典，也能从其 CMS 加载远程词典。

## 内容篡改

只要拥有文本存储位置的写入权限，就能修改文本。

远程词典无需部署即可上线。在 OTA 翻译服务或无头 CMS 中修改内容，几秒内就能触达用户，仓库中没有 diff，也没有代码审查。

本地文件也有盲区。当语言达到十种以上时，修改阿拉伯语或韩语文件的 pull request 可能仅凭信任就获批，加入的品牌名或链接能留存数月。AI 翻译会加剧问题：源字符串中针对模型的指令，可能变成每个语言版本中的植入内容。

两种情况都需要有人审查 diff，并检查实际发布的内容。

## 风险矩阵

七类攻击向量在各个 i18n 库中反复出现。我按可能性和影响程度对它们进行了排布。这是基于已发布的安全公告和对各库代码的阅读所作的判断。

![按可能性和影响程度排布的七类 i18n 攻击向量风险矩阵](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

最可能出现的向量是任何库都修复不了的：团队里没人读得懂的语言版本。影响最大的是：来自请求的 locale 进入文件路径或 URL，以及在构建期间运行的代码。

![十个 i18n 库对七类攻击向量的暴露情况](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

“Mechanism” 表示库中存在有风险的步骤，例如把消息渲染为 HTML，但没有已知漏洞。Intlayer 不受 V1 影响。它的暴露面来自构建时运行的代码、可选的 CMS、HTML 与 Markdown 渲染，以及路由 middleware。

## 逐库查看安全公告

数据来自 OSV.dev（同步 GitHub Advisory Database），涵盖各库及其官方包，查阅日期为 2026 年 12 月 4 日：

| 库                                                                                            | 安全公告 | 过去 12 个月 | 严重 / 高危 | 披露前已修复 |
| --------------------------------------------------------------------------------------------- | -------- | ------------ | ----------- | ------------ |
| i18next 及官方插件                                                                            | 15       | 13           | 2 / 5       | 15 / 15      |
| vue-i18n                                                                                      | 6        | 2            | 0 / 2       | 6 / 6        |
| next-intl                                                                                     | 2        | 2            | 0 / 0       | 2 / 2        |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0        | 0            | -           | -            |

![按库和严重程度划分的已发布安全公告，2024 年 10 月至 2026 年 12 月](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

大部分发布于 2026 年，其中 i18next 仅 4 月 22 日一天就发布了六条公告。

i18next 的数量包含文件和 HTTP 后端、HTTP 中间件及 Locize SDK。所有修复都在公告公开前发布到了 npm，说明维护者妥善处理了披露流程。仍有风险的是从不更新的项目。

值得了解的公告：

| 包                        | 问题                                              | 修复版本 | 公告                                                                     |
| ------------------------- | ------------------------------------------------- | -------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | 通过缺失键字符串造成原型污染                      | 2.6.6    | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | 通过语言和命名空间进行路径遍历                    | 2.6.4    | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | 通过相同输入进行路径遍历和 SSRF                   | 3.9.3    | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | 破坏共享内置对象（DoS）                           | 26.3.4   | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | 启用 `escapeParameter` 仍可通过 `srcdoc` 触发 XSS | 11.4.14  | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | 开放重定向                                        | 4.9.1    | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

修复已经存在，请更新。其中三个问题有共同原因：请求中的值（语言、命名空间或缺失的键）在运行时进入文件路径、URL 或对象键。

没有公告并不能证明库安全。i18next 每周约有 3,700 万次下载，Intlayer 约 12 万次：使用越广泛，阅读其代码的人就越多。

## 维护与响应时间

修复漏洞需要仍然活跃的维护者。以下统计过去十二个月各项目仓库中的人工提交（不含机器人与合并提交）、主包在 npm 发布的版本（含预发布版），以及过去 180 天内新建的 issue：

![过去 52 周各库每周的人工提交数](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| 库             | 提交数 | 有提交的天数 | npm 发布数 | 7 天内关闭的 issue | 关闭天数中位数 | 最近提交   |
| -------------- | ------ | ------------ | ---------- | ------------------ | -------------- | ---------- |
| Intlayer       | 3,859  | 324          | 231        | 70%                | 1.1            | 2026-12-03 |
| FormatJS       | 1,450  | 208          | 67         | 94%                | 0.5            | 2026-12-04 |
| i18next + 插件 | 917    | 142          | 101        | 91%                | 0.1            | 2026-12-04 |
| Paraglide      | 426    | 120          | 54         | 58%                | 3.5            | 2026-12-03 |
| next-intl      | 238    | 80           | 103        | 69%                | 1.7            | 2026-12-03 |
| Lingui         | 229    | 113          | 29         | 28%                | 25.3           | 2026-12-04 |
| vue-i18n       | 206    | 67           | 44         | 65%                | 1.1            | 2026-12-04 |
| ngx-translate  | 171    | 27           | 11         | 12%                | 1,923          | 2026-12-03 |
| typesafe-i18n  | 5      | 3            | 1          | -                  | -              | 2026-02-11 |
| svelte-i18n    | 0      | 0            | 0          | -                  | -              | 2024-10-21 |

ngx-translate 在此期间集中关闭了一批积压多年的 issue，因此中位数较高。

过去 365 天中，Intlayer 有 324 天存在提交。稳定版发布间隔的中位数为 1.1 天，90% 在上一版本后的四天内发布，因此修复无需等待很久。两点需注意：年轻项目自然会产生更多提交，且 Intlayer 的 57% 提交来自同一位作者。另一端，svelte-i18n 自 2024 年 10 月起没有提交，typesafe-i18n 一年只有五次。今天在这些项目中发现的漏洞，可能永远得不到修复。

## 供应链规模

各库常规组合安装的包数量（不含 peer dependencies），以及主包的发布指标：

| 库                                         | 安装包数 | npm 来源证明 | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | -------- | ------------ | ----------- | ----------------- |
| typesafe-i18n                              | 1        | 是           | 否          | 未评级            |
| ngx-translate                              | 2        | 是           | 否          | 4.2               |
| i18next (react-i18next, backend, detector) | 6        | 否           | 否          | 4.6               |
| FormatJS (react-intl)                      | 6        | 是           | 否          | 4.2               |
| vue-i18n                                   | 7        | 是           | 是          | 未评级            |
| next-intl                                  | 51       | 是           | 是          | 6.9               |
| svelte-i18n                                | 55       | 否           | 否          | 2.9               |
| Paraglide                                  | 70       | 是           | 否          | 未评级            |
| Lingui (core, react, CLI)                  | 128      | 是           | 否          | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154      | 是           | 是          | 未评级            |

对这些依赖树运行 `npm audit`，除 svelte-i18n 依赖中的两个中危问题外，没有报告其他问题。

Intlayer 的依赖树最大，因为包含编译器、CLI 与构建插件。大部分代码在构建时而非浏览器中运行，但 CI 依然会执行它们。i18next、FormatJS 等运行时库几乎不安装其他包，而是将工作移到浏览器。

## 决策矩阵

同样的数据，按每个因素 0 到 10 分打分后加权：响应速度 25%、攻击面 20%、过去 12 个月的安全公告 15%、供应链 15%、使用规模 15%、巴士因子 10%。权重由我选定，换一组权重，排名就会变化。

![十个 i18n 库的安全决策矩阵：六个因素按 0 到 10 分打分，并给出加权总分](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS 排名第一：没有安全公告，只安装六个包，issue 处理迅速。Intlayer 在响应速度上领先，但在攻击面、使用规模和巴士因子上失分。i18next 因过去 12 个月的 13 条公告排在最后，尽管每一条都在披露前已修复。

## Intlayer 方案的对比

**文本修改默认经过 Git。**本地词典被编译进应用。每项修改都有提交、diff、审查与回退。没有可被攻陷的翻译 CDN，也没有可被接管的 OTA 通道。风险转移到了你已经保护的仓库和 CI。

**请求从不选择文件。**词典在构建时导入。URL 中的 locale 只选择构建生成的映射条目，不会成为文件路径、远程 URL 或合并对象中的键。上面的路径遍历和 SSRF 公告恰恰依赖这一运行时步骤。

**Schema 检查值。**你可以给词典关联 [Zod schema](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/schema.md)。构建会检查每个 locale，生产构建遇到无效内容就会失败。类型能发现错误的键，schema 能发现错误的值：指向你域名之外的链接、绝不应发布的词语或过长的标题。

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

然后给需要的词典设置 `schema: "pricing"`。Schema 只验证声明了它的词典，因此每个包含链接或法律文本的词典都应关联一个。

**向浏览器发送更少内容。**通过[构建优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)，页面只接收使用的内容。全局目录可能向任何打开网络面板的人暴露未发布功能或管理消息。这不是访问控制：机密文本应保留在服务器。

**内容紧邻组件。**审查者在同一份 diff 中看到文字与渲染代码，比在 3,000 行的 `fr.json` 中更容易发现异常链接或名称。

Paraglide、Lingui 等编译型替代方案也具备部分特性。要声称 Intlayer 更安全，需要进行代码对比审计。

## 使用 Intlayer 时需关注什么

### 内容文件就是代码

`.content.ts` 文件在构建期间执行。能编辑它的人，就能访问构建可访问的资源，包括环境变量和 CI 凭据。像审查其他源码一样审查这些文件，AI 生成的也不例外。对于外部贡献者，优先采用 JSON 内容文件，并同样审查。

[`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md) 函数读取相对和绝对路径。绝不要用不可信输入构造其参数。

### CMS 与实时同步

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 重新引入了远程模型，有两条进入生产的路径：

- **构建时拉取。**构建持有 CMS 凭据时，远程词典会与本地词典合并。修改在下次部署时触达用户，无需提交。
- **运行时获取。**使用 `importMode: "fetch"` 和实时同步服务器，修改无需构建就能触达用户。通过 HTTPS 提供实时同步，并将其视为生产基础设施。

远程词典还能添加本地文件未定义的字段、locale 或列表项，即使本地内容享有优先权。

因此：

- 将支付链接、法律文本及任何不能承受被修改的内容保留在本地词典中。
- 为每个账户和访问密钥分配最小权限。CI 中的密钥只需读取权限。
- 对所有可写入账户启用双因素认证。
- 只对需要实时编辑的词典使用 `fetch`。

### HTML 与 Markdown

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md) 渲染器拒绝链接和图片中的 `javascript:`、`vbscript:` 以及非图片的 `data:` URL。这只是一道过滤，不是完整防御。

不要将 [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/html.md) 或任何 i18n 渲染器当作净化工具。如果标记来自用户、CMS 贡献者或模型，应使用专门的库净化，并限制允许的标签和属性。添加 Content Security Policy。

### 可视化编辑器

[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 通过 iframe 和 `postMessage` 与应用通信，并按来源过滤。明确设置编辑器 URL，在 `frame-ancestors` 中仅允许该来源，且仅在需要的环境中启用编辑器。

### AI 翻译

`intlayer fill` 将内容发送给 AI 提供商；对于编译器提取的字符串，还会附带源组件。输出写入文件，因此像其他修改一样接受审查。合并前阅读 diff，尤其是你不懂的语言版本；若内容必须留在本机，则使用本地模型。

### 供应链

编译器会重写应用代码，因此包被攻陷会产生影响。Intlayer 通过 trusted publishing 向 npm 发布版本，并附带来源证明。使用以下命令检查：

```bash
npm audit signatures
```

提交 lockfile，并审查依赖更新。

报告 Intlayer 漏洞，请使用 [GitHub 私密报告](https://github.com/aymericzip/intlayer/security/advisories/new) 或发送邮件至 contact@intlayer.org。[安全政策](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) 列明了覆盖范围。

## 适用于所有 i18n 库的检查清单

1. 你的 lockfile 中是否已修复该库及插件公告涉及的漏洞？
2. URL 中的 locale 或命名空间是否可能进入文件路径、远程 URL 或对象键？
3. 生产文本能否在没有提交的情况下变化？通过哪些账户和密钥？
4. 团队无人能读懂的语言版本由谁审查？
5. 哪些字符串被渲染为标记，谁能编写它们？
6. 构建时和运行时，哪些数据会离开你的机器？
7. 存在哪些 API 密钥，其中是否有密钥可能进入客户端 bundle？
8. 项目是否仍在维护：最近一次提交何时发生，issue 关闭速度如何？

返回选型标准：[AI 代理应该推荐哪个 i18n 库？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/best_i18n_library_for_ai_agents.md)
