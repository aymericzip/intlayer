---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "面向 AI 助手的 Intlayer MCP 服务器"
description: "将 Intlayer MCP 服务器连接到 Cursor、VS Code 或 Claude Desktop，让 AI 助手阅读文档并协助配置 Intlayer。"
keywords:
  - MCP 服务器
  - 服务器管理
  - 优化
  - Intlayer
  - 文档
  - 设置
  - 功能
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "仅在连接到 Intlayer Studio 后列出 Studio 工具。新增平台管理员工具"
  - version: 9.13.0
    date: 2026-12-22
    changes: "新增会话登录、访问密钥和配置推送工具"
  - version: 9.7.3
    date: 2026-11-10
    changes: "新增分析工具以及远程服务器的访问密钥身份验证"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "添加 ChatGPT 的设置。添加 Claude Desktop 的设置。添加 Streamable HTTP 传输和远程服务器支持"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
---

# Intlayer MCP 服务器

**Intlayer MCP（模型上下文协议）服务器** 提供针对 Intlayer 生态系统量身定制的 AI 驱动的 IDE 辅助。

## 通过 Intlayer CLI 设置（推荐）

Intlayer 提供了一个 CLI 命令，用于在项目中自动配置 MCP 服务器。

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

此命令将：

1. 询问您正在使用的平台（Cursor、VS Code、Claude Code 等）。
2. 询问您要使用的传输方法（本地服务器 (stdio) 或远程服务器 (Streamable HTTP)）。
3. 更新您的配置文件（例如 `.cursor/mcp.json`、`.vscode/mcp.json`，或 Claude Code 使用的 `.mcp.json`）。

## 我可以在哪里使用它？

- 在现代开发环境中，如 **Cursor**、**VS Code**，以及任何支持 MCP 协议的 IDE。
- 在您喜欢的 AI 助手上，如 **Claude Desktop**、**Gemini**、**ChatGPT** 等。

## 为什么使用 Intlayer MCP 服务器？

通过在您的 IDE 中启用 Intlayer MCP 服务器，您将解锁以下功能：

- **上下文感知文档**
  MCP 服务器加载并展示 Intlayer 的文档，以加快您的设置、迁移等过程。
  这确保代码建议、命令选项和说明始终是最新且相关的。

- **智能 CLI 集成**
  直接从您的 IDE 界面访问并运行 Intlayer CLI 命令。使用 MCP 服务器，您可以让您的 AI 助手运行诸如 `intlayer dictionaries build` 来更新词典，或 `intlayer dictionaries fill` 来填充缺失的翻译。

  > 查看完整的命令和选项列表，请参阅 [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

- **访问 Studio 和分析数据**
  登录后，助手可以配置您的 Intlayer Studio 项目、管理其词典并分析受众：各语言区域和页面的流量、内容曝光、转化和 A/B 测试。

## 本地服务器（stdio）与远程服务器（Streamable HTTP）

MCP 服务器可以通过两种方式使用：

- 本地服务器（stdio）
- 远程服务器（Streamable HTTP）

### 本地服务器（stdio）（推荐）

Intlayer 提供了一个可以在您的机器上本地安装的 NPM 包。它可以安装在您喜欢的 IDE 中，如 VS Code、Cursor，以及您的本地助手应用程序，如 ChatGPT、Claude Desktop 等。

这是使用 MCP 服务器的推荐方式，因为它集成了 MCP 服务器的所有功能，包括 CLI 工具。

### 远程服务器（Streamable HTTP）

由 Intlayer 托管在 https://mcp.intlayer.org，使用 Streamable HTTP 传输。它公开、免费，无需身份验证。

它不提供 CLI 工具、AI 自动补全等。没有凭据时，只有文档工具可用。发送访问密钥即可同时使用 Studio 和分析工具，参见[分析工具](#分析工具)。

> 由于服务器托管成本，远程服务器的可用性无法保证。我们限制同时连接的数量。我们建议使用本地服务器（stdio）传输方式，以获得最可靠的体验。

## Setup via Intlayer VS Code extension

1. 打开命令面板 (Ctrl+Shift+P 或 Cmd+Shift+P)。
2. 输入 `Intlayer: Setup MCP`
3. 选择您使用的平台（例如 `VS Code`、`Cursor`、`Windsurf`、`OpenCode`、`Claude Code`、`GitHub Copilot Workspace` 等）。
4. 选择要安装的 MCP (stdio, Streamable HTTP)
5. 按 Enter 键。

## 手动配置

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### 在 Cursor 中的设置

请按照[官方文档](https://docs.cursor.com/context/mcp)配置 Cursor 中的 MCP 服务器。

在您的项目根目录下，添加以下 `.cursor/mcp.json` 配置文件：

#### 本地服务器（stdio）（推荐）

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### 远程服务器（Streamable HTTP）

将您的 MCP 客户端指向托管服务：

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

使用 `@latest` 后，`npx` 每次启动都会获取最新发布版本，而不是复用缓存副本。

  </Tab>
  <Tab label="VS Code" value="vscode">

### 在 VS Code 中设置

请参阅[官方文档](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)以配置 VS Code 中的 MCP 服务器。

要在 VS Code 中使用 Intlayer MCP 服务器，您需要在工作区或用户设置中进行配置。

#### 本地服务器（stdio）（推荐）

在你的项目根目录下创建一个 `.vscode/mcp.json` 文件：

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### 远程服务器（Streamable HTTP）

将您的 MCP 客户端指向托管服务：

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### 在 ChatGPT 中设置

#### 远程服务器（Streamable HTTP）

请按照[官方文档](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server)配置 ChatGPT 中的 MCP 服务器。

1. 访问 [promt dashboard](https://platform.openai.com/prompts)
2. 点击 “+ Create”
3. 点击 “Tools (Create or +)”
4. 选择 “MCP Server”
5. 点击 “Add new”
6. 填写以下字段：
   - URL: https://mcp.intlayer.org
   - Label: Intlayer MCP 服务器
   - Name: intlayer-mcp-server
   - Authentication: 无

7. 点击 “Save”

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### 在 Claude Desktop 中设置

按照[官方文档](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server)配置 Claude Desktop 中的 MCP 服务器。

配置文件路径：

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### 本地服务器（stdio）（推荐）

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### 远程服务器（Streamable HTTP）

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### 在 Claude Code (CLI) 中设置

按照[官方文档](https://modelcontextprotocol.io/quickstart/user)来配置 MCP server 在 Claude Code 中。

#### 本地服务器 (stdio) (推荐)

要通过 stdio 将 Intlayer MCP 服务器连接到 Claude Code：

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### 远程服务器 (Streamable HTTP)

要使用 Streamable HTTP 将 Intlayer MCP 服务器连接到 Claude Code：

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## 通过 CLI 使用 MCP Server

您也可以直接从命令行运行 Intlayer MCP server，用于测试、调试或与其他工具集成。

```bash
# 全局安装
npm install -g @intlayer/mcp

# 或使用 npx 直接运行（推荐）
npx @intlayer/mcp
```

## 通过助手配置 Intlayer Studio

在本地服务器上，助手可以以您的身份登录，并将您的应用连接到 Intlayer Studio。例如，您可以这样提问：

> 帮我登录 Intlayer Studio，为这个应用创建一个项目并连接，然后推送它的配置和内容。

| 工具                                             | 用途                                             |
| ------------------------------------------------ | ------------------------------------------------ |
| `intlayer-login`                                 | 通过浏览器登录。会话有效期 2 小时，并与 CLI 共享 |
| `intlayer-session-get`                           | 显示已登录用户以及所选的组织、项目和环境         |
| `intlayer-organization-select`                   | 在其他组织中工作                                 |
| `intlayer-cms-project-create`, `-select`         | 创建或选择项目                                   |
| `intlayer-cms-environment-create`, `-select`     | 创建或选择环境                                   |
| `intlayer-access-key-create`, `-list`, `-delete` | 管理项目的访问密钥                               |
| `intlayer-config-push`                           | 发布本地配置：语言区域、编辑器、feature flag     |
| `intlayer-push`                                  | 发布本地内容                                     |
| `intlayer-logout`                                | 从您的计算机上移除会话                           |

`intlayer-access-key-create` 会将 `INTLAYER_CLIENT_ID` 和 `INTLAYER_CLIENT_SECRET` 写入应用的环境文件，将该文件加入 `.gitignore`，并在 `intlayer.config` 中启用这些凭据。Secret 不会显示在对话中。默认情况下，该密钥可以读写内容、配置和 feature flag，但不能删除它们。

以这种方式选择的组织、项目和环境仅对当前会话生效：您的控制面板不会改变。CLI 共享该会话，因此 `intlayer push` 使用最后选择的环境。传入 `--env production` 即可切回生产环境。

> 除删除项目和组织外，会话拥有与您账户相同的权限。

### 会列出哪些工具

为了减少助手的上下文占用，服务器只列出可以使用的工具：

- **未连接到 Studio**：文档、本地 CLI 工具，以及本地服务器上的 `intlayer-login`。
- 通过会话或访问密钥**已连接**：还包括内容、项目、访问密钥、分析、数据库、feature flag、`intlayer-push` 和 `intlayer-pull`。

登录或退出后，列表会更新。如果您的客户端没有显示新工具，请重新连接 MCP 服务器。

在远程服务器上无法使用 `intlayer-login`。请以 `Authorization: Bearer <session-token>` 请求头发送会话令牌，或使用访问密钥。此时 `intlayer-access-key-create` 会在对话中返回 secret。

## 平台管理员工具

这些工具供平台管理员使用，例如在自托管实例上。只有管理员通过 `intlayer-login` 登录后，它们才会在本地服务器上列出。管理员的访问密钥如果拥有 `user:admin` 权限，也可以使用。

| 工具                                  | 用途                                           |
| ------------------------------------- | ---------------------------------------------- |
| `intlayer-admin-users-list`           | 列出账户，最新注册的排在最前                   |
| `intlayer-admin-user-deletion-impact` | 查看随账户一起删除的会话、工作区和项目         |
| `intlayer-admin-user-sessions-revoke` | 让账户从所有浏览器和 CLI 中退出登录            |
| `intlayer-admin-user-delete`          | 永久删除账户、其会话以及没有其他人使用的工作区 |

关闭会话和删除账户需要提供该账户的电子邮件和原因。服务器会将其与发起请求的管理员一并记录。您自己的账户、其他管理员以及有有效订阅的账户无法通过这种方式删除。

## 分析工具

服务器可以利用 Intlayer Studio 项目收集的分析数据回答诸如“本月哪些语言区域增长了？”、“法语访客会进入哪些页面？”或“上周转化为何下降？”之类的问题。

| 工具                                     | 用途                                                                   |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | 列出可用的维度和指标、数据保留期、语言区域和 A/B 实验                  |
| `intlayer-analytics-run-report`          | 按日期、语言区域、页面等统计的页面浏览量、访客、着陆页、内容曝光和转化 |
| `intlayer-analytics-run-realtime-report` | 最近 60 分钟的活动                                                     |
| `intlayer-analytics-list-annotations`    | 解释变化的带日期事件：内容编辑、代码仓库提交、新增语言区域、实验       |
| `intlayer-analytics-page-flow`           | 从某个页面出发的导航路径                                               |

报告仅包含聚合后的匿名数据。所有日期均为 UTC。

### 漏斗

漏斗按顺序步骤跟踪访问，每个步骤通过访问某个页面或达成某个 `track()` 目标来完成。

| 工具                      | 用途                                                     |
| ------------------------- | -------------------------------------------------------- |
| `intlayer-funnel-list`    | 列出已保存的漏斗及其步骤                                 |
| `intlayer-funnel-targets` | 列出步骤可以使用的页面和 `track()` 目标                  |
| `intlayer-funnel-report`  | 每个步骤的转化率、耗时中位数和流失去向，按语言和国家划分 |
| `intlayer-funnel-create`  | 保存漏斗，并显示在控制面板的 **Analytics** 页面          |
| `intlayer-funnel-update`  | 重命名漏斗或替换其步骤                                   |
| `intlayer-funnel-delete`  | 删除已保存的漏斗                                         |

创建、更新和删除漏斗需要 **ANALYTICS : WRITE** 权限。

### 身份验证

在本地服务器上，使用 `intlayer-login` 登录。如需长期访问，请在项目控制面板（**Project settings > Access keys**）中创建访问密钥，并启用 **ANALYTICS : READ** 权限。只保留助手所需的权限。

<Tabs>
  <Tab label="本地服务器（stdio）" value="local-server">

将凭据设置为服务器的环境变量：

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="远程服务器（Streamable HTTP）" value="remote-server">

以请求头的形式发送凭据：

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> 请勿在聊天中粘贴 client secret：它会被保存在对话历史中。

## 常见问题

<FAQ>

<Question title="使用 MCP server 需要 Intlayer 账号吗？">

基础功能不需要。不登录也可以搜索文档，本地服务器还能运行 build 和 content test 等 CLI 工具。Studio 和 analytics 工具需要 `intlayer-login` 或 access key。用 `intlayer-fill` 翻译需要 AI 访问权限，可以是你自己的 provider API key 或 Intlayer 账号。

</Question>

<Question title="AI 助手能通过 Intlayer MCP server 翻译我的应用吗？">

能，在本地服务器上。`intlayer-fill` 工具翻译缺失的内容，你可以按字典 key、文件、输出 locale 或 git 改动限定范围。它会写入内容文件，因此事后请检查 diff。让助手运行 `intlayer-content-test` 查看还缺什么。参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。

</Question>

<Question title="Intlayer MCP server 和 Agent Skills 有什么区别？">

MCP server 是一个运行中的进程，暴露助手可调用的工具：文档查询、CLI 命令和 Studio 操作。[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md) 是复制到项目中的指令文件，说明如何为你的框架编写 Intlayer 代码。两者配合很好。

</Question>

</FAQ>
