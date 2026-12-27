---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "访问密钥：创建和管理 Intlayer Studio 凭证"
description: "创建 Intlayer Studio 访问密钥，获取 client ID 和 client secret，选择权限，然后刷新或删除密钥。"
keywords:
  - 访问密钥
  - Client ID
  - Client secret
  - API key
  - 权限
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio 访问密钥

访问密钥由 **client ID** 和 **client secret** 组成，用于将您的应用、CLI 或 CI 连接到 Studio 项目。

**位置：** 选中项目后打开 [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys)

## 目录

<TOC/>

## 创建访问密钥

> 最快的方式：[`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/login.md) 会打开 Studio 并提供凭证。

手动创建：

<Steps>
<Step number={1} title="打开访问密钥">

选择您的项目，打开 [项目 > 访问密钥](https://studio.intlayer.org/projects#access-keys)，然后点击 **创建访问密钥**。

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="命名并设置限制">

- **名称**：每种用途使用一个密钥（`local`、`ci`、`production`），泄露时更容易处理。
- **到期于**：1 天到 3 年、自定义日期或永不过期。
- **权利**：参见[选择权限](#选择权限)。
- **环境范围** 和 **语言范围**：将密钥限制到部分环境或语言。只有当项目有多个环境或语言时才会显示对应选项。仅限部分语言的密钥[不能写入字典](#选择权限)。
- **允许的 IP 地址**（可选）：参见[限制 IP 地址](#限制-ip-地址)。

</Step>
<Step number={3} title="复制凭证">

将 client ID 和 client secret 复制到 `.env` 文件中：

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="在配置中引用">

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

</Step>
</Steps>

> [!WARNING]
> client secret 可能具有内容的写入权限。请将其保存在服务器端，切勿提交到代码库，也不要暴露给浏览器。

## 选择权限

您只能授予密钥您自己拥有的权限。

仅限部分语言的密钥可以读取字典，但不能写入，因为 `intlayer push` 会一次发送所有语言。受语言限制的成员所创建的密钥也是如此。

| 类别   | 权限         | 默认勾选             | 用途                                                                                                                    |
| ------ | ------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 内容   | **字典**     | 是                   | 推送和拉取字典                                                                                                          |
| 数据库 | **表**       | 否                   | 读取或推送 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) 的表 |
| 数据库 | **记录**     | 否                   | 读取或写入记录                                                                                                          |
| 开发   | **功能开关** | **读取** 和 **写入** | 读取和推送[功能标志](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md)                    |
| 洞察   | **分析**     | 否                   | 读取分析数据，例如通过 [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)        |
| 设置   | **项目**     | 是                   | 推送您的配置                                                                                                            |

**数据库**、**开发** 和 **洞察** 类别与侧边栏一致：如果某个部分在侧边栏中被隐藏，点击 **查看更多选项** 即可显示其权限。隐藏类别中已勾选的权限会列在按钮下方。

## 限制 IP 地址

此限制是可选的：默认情况下，密钥可以从任何地址使用。如需设置，请在 **允许的 IP 地址** 中每行输入一个 IPv4 或 IPv6 地址，或一个 CIDR 范围：

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

来自其他地址的请求会被拒绝，并返回错误 `ACCESS_KEY_IP_NOT_ALLOWED`，即使 secret 有效也是如此。

- 适用于出口地址固定的客户端，例如生产服务器。大多数 CI runner 和家庭网络的地址会变化。
- 如果您的服务器还有 IPv6 地址，也请一并添加。
- 地址在创建密钥时设置。如需更改，请创建新的密钥。
- 托管的 MCP 服务器从自己的地址调用 Studio，因此受限的密钥无法与其配合使用。

## 谁可以使用密钥

密钥以创建它的成员身份运行。只有该成员可以查看 client secret、刷新或删除密钥。其他项目成员（包括管理员）只能看到名称、权限和被遮盖的 secret。

## 刷新密钥

点击密钥上的 **刷新** 以生成新的 client secret。旧的 secret 以及用它打开的会话会立即失效，因此请更新所有使用它的地方。client ID 不会改变。

<StudioView page="projects#access-keys" highlight="refresh" />

## 删除密钥

点击密钥上的 **删除**，然后按住按钮确认。此操作无法撤销：使用该密钥的应用将失去对 Studio 的访问权限。

## 常见问题

<FAQ>

<Question title="为什么 client secret 显示为星号？">

该密钥由其他成员创建，或者您没有项目的写入权限。只有密钥的创建者才能看到完整的 secret。请创建您自己的密钥。

</Question>
<Question title="为什么“创建访问密钥”按钮不可用？">

您需要项目的写入权限。请项目管理员在 [项目 > 成员](https://studio.intlayer.org/projects#members) 中更改您的角色。

</Question>
<Question title="为什么 intlayer push 因权限错误而失败？">

该密钥可能仅限部分语言，或属于受语言限制的成员。请使用可访问所有语言的账户创建一个没有语言限制的密钥。

</Question>
<Question title="为什么会出现 ACCESS_KEY_IP_NOT_ALLOWED？">

该密钥仅限部分 IP 地址使用，而您的请求来自其他地址。请检查服务器的出口地址，然后创建允许该地址的密钥。

</Question>
<Question title="我的 secret 泄露了，该怎么办？">

刷新密钥；如果已没有任何地方使用它，则将其删除，然后更新您的环境变量。

</Question>

</FAQ>

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/login.md)
- [认证配置](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#认证配置-(auth)>)
