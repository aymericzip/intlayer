---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio 导航：每个页面和设置在哪里"
description: "按任务找到正确的 Intlayer Studio URL：创建访问密钥、添加成员、管理字典、切换环境、更改计划或删除账户。"
keywords:
  - Intlayer Studio
  - 导航
  - 仪表板
  - 访问密钥
  - 成员
  - 字典
  - 账户设置
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio 导航

[Intlayer Studio](https://studio.intlayer.org) 中每项任务的直达 URL。

自托管？请将 `https://studio.intlayer.org` 替换为您的 URL，路径保持不变。

## 目录

<TOC/>

## 开始之前：组织、项目、环境

Studio 有三个层级：

- **组织** 包含成员、计划和项目。
- **项目** 包含一个应用的内容、访问密钥和配置。
- **环境**（`production`、`staging`…）拥有项目内容的独立版本。

Studio 的 URL 不包含项目名称。**每个页面显示的是顶部栏中选中的组织、项目和环境**：如果链接打开了错误的内容，请先检查它们。

<StudioView page="overview" highlight="projects" />

## 按任务查找页面

### 账户

| 我想要…                       | 前往                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------- |
| 登录                          | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| 创建账户                      | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| 重置忘记的密码                | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| 更改名称、头像或密码          | [/profile](https://studio.intlayer.org/profile)                                 |
| 启用 2FA 或添加通行密钥       | [/profile](https://studio.intlayer.org/profile)                                 |
| 连接 GitHub、GitLab 或 Google | [/profile](https://studio.intlayer.org/profile)，**已连接账户**                 |
| 删除账户                      | [/profile](https://studio.intlayer.org/profile)，页面底部的 **删除账户**        |

参见[管理您的账户](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/account.md)。

### 项目

| 我想要…                         | 前往                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------- |
| 创建、打开或重命名项目          | [/projects](https://studio.intlayer.org/projects)                             |
| 创建、刷新或删除访问密钥        | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| 向项目添加成员、限制其访问权限  | [/projects#members](https://studio.intlayer.org/projects#members)             |
| 更改语言或应用 URL              | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| 创建、迁移或删除环境            | [/projects#general](https://studio.intlayer.org/projects#general)             |
| 使用自己的 AI key、启用自动填充 | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| 连接 Git 仓库、CI 或 webhooks   | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| 查看每日 AI 用量和存储          | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| 删除项目                        | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

参见[管理项目](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md)和[访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)。

### 组织

| 我想要…                  | 前往                                                                              |
| ------------------------ | --------------------------------------------------------------------------------- |
| 重命名组织               | [/organization#general](https://studio.intlayer.org/organization#general)         |
| 邀请或移除成员、更改角色 | [/organization#members](https://studio.intlayer.org/organization#members)         |
| 更改计划、查看发票       | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| 查看 AI 额度和存储       | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| 设置 SSO                 | [/organization#security](https://studio.intlayer.org/organization#security)       |
| 通过自己的提供商发送邮件 | [/organization#email](https://studio.intlayer.org/organization#email)             |
| 删除组织                 | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

参见[成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)和[管理您的组织](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/organization.md)。

### 内容

| 我想要…                    | 前往                                                  |
| -------------------------- | ----------------------------------------------------- |
| 查看翻译进度               | [/](https://studio.intlayer.org)，即 **概览** 页面    |
| 创建、编辑或删除字典       | [/dictionary](https://studio.intlayer.org/dictionary) |
| 打开某个字典               | `/dictionary/<dictionary-key>`                        |
| 并排翻译多个字典           | [/translate](https://studio.intlayer.org/translate)   |
| 直接在网站上编辑内容       | [/editor](https://studio.intlayer.org/editor)         |
| 管理集合                   | [/collection](https://studio.intlayer.org/collection) |
| 管理变体                   | [/variants](https://studio.intlayer.org/variants)     |
| 通过标签向 AI 下达指令     | [/tags](https://studio.intlayer.org/tags)             |
| 设置 AI 遵循的术语表       | [/glossary](https://studio.intlayer.org/glossary)     |
| 上传图片                   | [/assets](https://studio.intlayer.org/assets)         |
| 浏览表和记录               | [/database](https://studio.intlayer.org/database)     |
| 导入或导出记录             | `/database/<table>`                                   |
| 以 JSON 导入或导出其他列表 | 其工具栏中的 **导入 JSON** 和 **导出 JSON**           |
| 查看表的结构               | `/database/<table>/schema`                            |
| 清空或删除表               | `/database/<table>/settings`                          |

参见[管理内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/content.md)和 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md)。

### 发布与度量

| 我想要…                     | 前往                                                                        | 指南                                                                                                       |
| --------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 切换功能开关                | [/flags](https://studio.intlayer.org/flags)                                 | [功能标志](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md)                 |
| 查看或启动 A/B 测试         | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)                    |
| 创建 A/B 测试               | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)                    |
| 查看访问者、页面和语言      | [/analytics](https://studio.intlayer.org/analytics)                         | [分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)                         |
| 查看用 `track()` 发送的目标 | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)                         |
| 创建转化漏斗                | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md#漏斗)                    |
| 删除分析数据                | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md#删除数据)                |
| 重置 A/B 测试的结果         | `/experiments/<experiment-key>/setup`                                       | [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md#修改正在运行的实验) |
| 扫描网站的 i18n SEO 问题    | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                            |
| 在线编辑 GitHub 仓库        | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                            |

## 界面操作

### 顶部栏

- **组织、项目和环境菜单**：在它们之间切换，或创建组织或项目。只有当项目有多个环境时，环境菜单才能打开。
- **应用菜单**：当 `auth.applicationURL` 包含多个 URL 时显示。它选择可视化编辑器、扫描器和访问链接所打开的 URL。Analytics 有自己的域名筛选。
- **搜索**（`Ctrl + K` 或 `⌘ K`）：打开任意页面、字典、数据库表或标签，并可更改主题。
- **用量圆环**：剩余的 AI 额度和存储。
- **AI 助手**：回答关于项目的问题，并可进行更改，更改需先经您批准。

点击页面标题旁的信息图标（**关于此页面**），可查看页面用途并打开其指南。

Studio 的语言和主题位于页面底部。

<StudioView page="assistant" />

### 侧边栏

侧边栏将页面分为 **内容**、**开发**、**洞察** 和 **设置**。

- 点击 **返回所有项目** 离开当前项目并查看列表。在列表中点击 **返回所有组织** 可查看您的组织。
- 点击底部的邮箱可打开个人资料、添加另一个账户或登出。
- 将鼠标悬停在字典、标签、表或编辑器页面上，打开 **更多操作** 可固定或重命名。拖动项目可重新排序。
- 打开字典、标签、表或数据库记录，点击图钉图标（**固定到侧边栏**）即可将其保留在侧边栏中。
- 按 `Alt + ←` 收起侧边栏。

<StudioView page="dictionary" />

### 显示隐藏的分区

默认隐藏的内容：

| 分区                             | 显示方式                                                                                                                               |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 数据库、变体、功能开关、A/B 测试 | 在您推送的配置中声明后显示。要提前显示，请点击设置图标（**可见分区**）。                                                               |
| 集合、标签                       | 当有字典使用它们时显示。要提前显示，请使用 **可见分区**。                                                                              |
| 术语表                           | 初始时始终隐藏。要显示，请使用 **可见分区**。                                                                                          |
| 编辑器                           | 推送的配置中 `editor.enabled` 为 `true` 时显示。要提前显示，请使用 **可见分区**。                                                      |
| IDE                              | 在 [/projects#repository](https://studio.intlayer.org/projects#repository) 中连接 GitHub 仓库后显示。要提前显示，请使用 **可见分区**。 |
| 资源                             | 项目有资源后显示。要上传第一个资源，请使用 **可见分区**。                                                                              |
| 扫描器                           | 项目的应用 URL 为公开地址后显示。`localhost` URL 无法扫描。                                                                            |
| 分析                             | 推送的配置中启用了 `@intlayer/analytics`，或收集到访问数据后显示。要提前显示，请使用 **可见分区**。                                    |

**字典** 和 **翻译** 默认显示。要隐藏其中一个，请在 **可见分区** 中取消勾选。

运行 `npx intlayer config push`，根据您的 `intlayer.config.ts` 更新这些默认值。您仍可在 **可见分区** 中勾选或取消勾选任意分区：浏览器会记住您的选择，直到某次 push 更改默认值。

您的角色也可能隐藏某个分区：数据库、功能开关和 A/B 测试 需要相应的读取权限。

## 常见问题

<FAQ>

<Question title="为什么 /projects 打开的是某个项目的设置而不是列表？">

当前已选择了项目。点击侧边栏顶部的 **返回所有项目** 即可查看列表。

</Question>
<Question title="为什么打开链接后会进入项目或组织页面？">

该页面需要一个项目，而当前没有选择任何项目。请选择组织，再选择项目，然后重新打开链接。

</Question>
<Question title="为什么按钮被禁用或分区缺失？">

您的角色不允许该操作。例如，删除项目仅对项目管理员显示。参见[成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)。

</Question>

</FAQ>
