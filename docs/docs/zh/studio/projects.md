---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "管理 Intlayer Studio 项目：环境、Git 和设置"
description: "创建 Intlayer Studio 项目，更改语言和应用 URL，添加环境，连接 Git 仓库，设置 AI 以及删除项目。"
keywords:
  - 项目
  - 环境
  - Git 仓库
  - 配置
  - Webhooks
  - 自动填充
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# 在 Intlayer Studio 中管理项目

项目包含一个应用的内容、访问密钥和配置。

每个应用对应一个项目，可将分析数据、功能开关和访问密钥彼此隔离。项目之间可以[共享字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#projectids-string)。

**位置：** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects)。它显示所选项目的设置（各分区在侧边栏中），若未选择项目则显示项目列表。点击侧边栏中的 **返回所有项目** 可回到列表。

## 目录

<TOC/>

## 查找项目

按名称搜索列表，然后点击项目将其打开。要从其他页面切换，请打开顶部栏中的项目菜单。

名称旁的标志是项目所用的框架。对于 TanStack Start，则是 UI 库：React 或 Solid。当设置或更改应用 URL 时，Studio 会检测框架并截取项目截图。[`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/configuration.md) 则从您的 `package.json` 中读取框架。在此之前，Studio 显示名称的首字母。

## 创建项目

在列表中点击 **创建项目**，或打开顶部栏中的项目菜单并点击 **创建新的项目**。然后任选其一：

- **导入 Git 仓库**：Studio 找到您的 `intlayer.config` 并据此创建项目。
- **从空项目开始**：输入名称。

代码库风格的名称会变得易读：`intlayer-vite-react-template` 会创建 **Intlayer Vite React Template**。要重命名项目，请打开 [/projects#general](https://studio.intlayer.org/projects#general)。

项目数量取决于您的[计划](https://studio.intlayer.org/pricing)。接下来，[创建访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)以连接您的应用。

## 更改配置

**位置：** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

该分区保存项目的语言、应用 URL 和 AI 设置。更新方式：

- 使用 [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/configuration.md) 从代码推送。
- 作为项目管理员，使用该分区的按钮：**编辑配置**、**上传配置文件** 或 **从仓库导入**。项目有了配置后才会显示。

<StudioView page="projects#configuration" highlight="locales" />

[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/content.md#在网站上编辑内容)需要应用 URL。

## 使用环境

**位置：** [/projects#general](https://studio.intlayer.org/projects#general)，在 **环境** 下

每个环境都有自己的内容。`production` 始终存在且无法删除。只有项目管理员可以创建、迁移或删除环境。

- **创建**：点击 **添加环境**，输入名称（例如 `staging`），然后点击 **创建**。
- **切换**：在列表中选择，或使用顶部栏中的环境菜单。
- **设置 URL**：点击铅笔图标，输入应用运行地址，例如 `https://my-app-staging.vercel.app`。之后分析功能、可视化编辑器以及使用公钥的浏览器请求即可在该域名上工作。未设置 URL 时，环境使用项目的 URL。
- **复制内容**：点击 **迁移**，选择来源和目标，再选择要复制的内容。**仅填充缺失** 保留目标中已有内容，**全部覆盖** 则替换。
- **删除**：点击垃圾桶图标，然后长按按钮确认。该环境的内容和设置将丢失。

在 CLI 中，`--env staging` 会加载 `.env.staging`：

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` 会将配置保存到该环境上，包括 `auth.applicationURL`。项目的设置不会改变。

<StudioView page="projects#general" highlight="environments" />

## 设置 AI 和自动填充

**位置：** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **使用 OpenRouter**：使用您自己的 OpenRouter key 和模型运行 AI 功能，不再消耗计划中的 AI 额度。
- **推送时自动填充**：字典变化时自动翻译缺失内容。

<StudioView page="projects#ai" highlight="auto-fill" />

要从代码库翻译，请参见 [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md)。

## 连接 Git 仓库

**位置：** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio 支持 GitHub、GitLab（含自托管）、Bitbucket、Codeberg 和 Gitee。点击某个提供商：如果账户尚未连接，其授权页面会立即打开。然后选择仓库。如果其中只有一个 Intlayer 配置文件，Studio 会直接使用而不再询问。

连接后，若项目还没有访问密钥，对话框会建议创建一个[访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)。

您还可以：

- **更改分支**：在已连接的仓库中编辑 **分支**，然后点击 **保存**。该分支必须包含配置文件。
- **将 Studio 编辑提交到代码仓库**：在 Studio 中编辑位置为 `hybrid` 的字典时，其 `.content` 文件会被更新并提交。
- **将组件代码用作翻译上下文**：当 Studio 翻译由[编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)提取的字典时，AI 会从仓库接收组件源码，从而知道每段文本显示在何处。CSS 类会被移除，检测到的密钥会被脱敏。默认开启。
- **配置 CI**：检查仓库是否有 CI 工作流，并添加一个在内容变化时构建应用的工作流。
- **添加 Webhook**：内容变化时调用 Vercel、Netlify 或您自己的流水线。

<StudioView page="projects#repository" highlight="provider" />

参见 [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)。

## 查看项目用量

**位置：** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **AI 用量**：按天显示最近 7、30 或 90 天的额度、token 和请求。使用您自己的 AI key 的调用计入 token，不计入额度。
- **功能**、**模型** 和 **访问密钥** 对该用量进行细分。成员只能看到自己创建的访问密钥。
- **成员** 显示每位成员的用量，仅管理员可见。
- **存储**：项目数据库表和资源的大小，以及组织计划的剩余量。自托管实例没有存储限制，因此隐藏该项。

组织管理员可以从 **项目** 切换为 **组织**，以一并查看所有项目。

<StudioView page="projects#usage" />

## 删除项目

> [!WARNING]
> 此操作无法撤销。项目中所有环境的全部内容都会被删除：字典、标签、资源及其文件、数据库表、功能开关、实验、分析数据、访问密钥和设置。

只有项目管理员能看到该分区。

1. 打开 [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)，点击 **删除项目**。
2. 检查将随项目删除的内容列表。
3. 输入项目名称，或用按钮复制后粘贴。
4. 长按 **删除** 确认。

与其他项目共享的字典会保留，只是从当前项目中移除。项目成员的账户也会保留。

<StudioView page="projects#danger-zone" highlight="delete" />

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)
- [成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)
- [配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
