---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "在 Intlayer Studio 中管理内容：字典与翻译"
description: "在 Intlayer Studio 中创建、编辑、翻译、合并和删除字典，在网站上直接编辑内容，并用标签、集合和变体进行整理。"
keywords:
  - 字典
  - 翻译
  - 内容管理
  - 可视化编辑器
  - 标签
  - 集合
  - 变体
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# 在 Intlayer Studio 中管理内容

内容存放在字典中。您可以从列表中编辑字典、并排翻译，或直接在网站上编辑。

| 页面                                                  | 用途                       |
| ----------------------------------------------------- | -------------------------- |
| [/](https://studio.intlayer.org)                      | 查看翻译进度和缺失内容     |
| [/dictionary](https://studio.intlayer.org/dictionary) | 查找、创建、编辑和删除字典 |
| [/translate](https://studio.intlayer.org/translate)   | 在一个页面上翻译多个字典   |
| [/editor](https://studio.intlayer.org/editor)         | 在运行中的网站上编辑内容   |

这四个页面都使用顶部栏中选中的环境。编辑前请先确认。

> 项目成员可以创建和编辑字典，但只有管理员可以删除字典。审阅者编辑翻译，但不能编辑源语言。参见[成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md#项目角色)。

## 目录

<TOC/>

## 添加字典

- **从代码添加**：运行 [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/push.md)。
- **从 Studio 添加**：打开 [/dictionary](https://studio.intlayer.org/dictionary)，点击 **创建** 并输入键。您的应用通过该键读取字典。

<StudioView page="dictionary" highlight="create" />

## 调整列表的列顺序

向左或向右拖动列标题；如果列表有 **列** 菜单，也可以拖动其中的一行。使用键盘时，将焦点移到列标题，然后按 `Alt + Shift + ←` 或 `→`。浏览器会记住每个列表的顺序。

## 导入和导出列表

点击列表工具栏中的 **导出 JSON**，即可下载其中的项目。选择文件包含的内容：

| 选项             | 导出的项目                                     |
| ---------------- | ---------------------------------------------- |
| **全部数据**     | 列表所有页面中的全部项目                       |
| **页面筛选**     | 符合搜索和筛选条件的项目。使用搜索或筛选时显示 |
| **已选**         | 您勾选的行。至少勾选一行时显示                 |
| **限制项目数量** | 不超过您输入的数量                             |

**导入 JSON** 读取从同一页面导出的文件。检查项目数量，然后点击 **导入**。已存在的项目会更新，其余项目会添加，不会删除任何内容。最后，对话框会列出未能导入的项目。

| 列表             | 以下内容相同时更新项目     | 导入所需权限             |
| ---------------- | -------------------------- | ------------------------ |
| 字典、集合、变体 | ID，或键、item 和变体      | 编辑内容，且没有语言限制 |
| 标签             | 键                         | 编辑标签                 |
| 术语表           | 术语。配置中的术语保持不变 | 编辑术语表               |
| 漏斗             | 名称                       | 编辑分析                 |
| 表的记录         | ID                         | 编辑记录                 |

表、资源、feature flag 和实验只能导出，不能导入。资源的导出文件包含其详细信息，不包含图片文件。

## 编辑字典

在[列表](https://studio.intlayer.org/dictionary)中点击一个字典，或打开 `/dictionary/<dictionary-key>`。页面包含以下标签页：

- **内容**：字段及其翻译。
- **详情**：标题、描述、标签、位置和类型。
- **元数据**：额外数据，例如 slug 或日期。

编辑字段后，点击 **保存更改**。将鼠标悬停在按钮上可在保存前查看每项更改。**放弃更改** 会恢复到已保存的版本。

网站会在下次构建时显示新内容，或通过 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 立即生效。

## 翻译内容

- **单个字典**：在 **内容** 标签页中按 **缺失** 过滤，然后手动输入翻译，或使用 AI 按钮填充一行或一列。保存前请检查 AI 生成的值。
- **多个字典**：打开 [/translate](https://studio.intlayer.org/translate)，编辑后点击 **全部保存**。
- **自动**：启用[自动填充](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#设置-ai-和自动填充)。之后顶部栏会出现 **翻译状态** 按钮，显示正在运行的任务。

AI 翻译使用组织的 [AI 额度](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/organization.md#查看-ai-额度和存储)，除非项目拥有自己的 AI key。

<StudioView page="translate" />

## 设置术语表

打开 [/glossary](https://studio.intlayer.org/glossary)，选择 AI 如何翻译您的产品名称和关键术语。在 **可见分区** 中勾选 **术语表** 之前，该页面不会显示在侧边栏中。

点击 **添加术语**，然后输入每种语言的翻译。对于品牌名等需要保持原样的术语，请勾选 **不翻译**。当一个词有多个意思时，**含义** 可以帮助 AI 理解。

| 来源       | 编辑位置                                                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio** | 在此页面                                                                                                                                                                                                  |
| **配置**   | 在 `intlayer.config.ts` 的 [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md#ai-配置-(ai)>) 中编辑，然后运行 `npx intlayer config push`。在 Studio 中为只读 |

如果两处声明了同一术语，以配置为准。

- **管理员**可以添加、编辑和删除术语。
- **成员**可以添加和编辑术语。仅限部分语言的成员，在这些语言上拥有审阅者的权限。
- **审阅者**可以编辑其负责语言的翻译，源语言除外。他们也可以为这些语言添加术语。

> 在 Studio 中添加的术语适用于 Intlayer 完成的翻译：auto-fill，以及使用 Intlayer 账户运行的 `intlayer fill`。如果使用 `@intlayer/ai` 和您自己的密钥运行 `fill`，则只应用配置中的术语表。

新术语不会更改现有翻译。

## 在网站上编辑内容

打开 [/editor](https://studio.intlayer.org/editor)。Studio 会显示您的应用：长按某段文字，或 `Ctrl`/`⌘` + 点击，即可编辑其字典。

该页面需要在[项目配置](https://studio.intlayer.org/projects#configuration)中设置应用 URL，并在应用中安装 `@intlayer/editor` 包。参见[设置指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md#安装编辑器和分析包)。

<StudioView page="editor" />

## 删除字典

- **单个**：打开字典，点击 **删除字典**，然后长按按钮确认。
- **多个**：在[列表](https://studio.intlayer.org/dictionary)中勾选它们，点击 **删除**，然后长按按钮确认。

在 Studio 中删除字典不会删除代码中的 `.content` 文件。

## 合并重复项

如果两个字典共享同一个键，[列表](https://studio.intlayer.org/dictionary)上方会出现 **合并** 按钮。选择要保留的字典：它的值优先，另一个会被删除。

## 用标签、集合和变体进行整理

| 页面                                                  | 用途                                                                                                                                    |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | 为字典分组，并向 AI 提供指令，例如语气                                                                                                  |
| [/collection](https://studio.intlayer.org/collection) | 管理共享同一键的项目列表。参见[集合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | 管理同一内容的多个版本。参见[变体](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)      |

这些页面可能在侧边栏中被隐藏。参见[显示隐藏的分区](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md#显示隐藏的分区)。

## 上传图片

打开 [/assets](https://studio.intlayer.org/assets)，点击 **上传图片**，然后点击 **复制链接**，即可在内容中使用该图片。

使用搜索栏按名称查找图片，使用 **显示模式** 在网格和列表之间切换。

### 按语言显示不同图片

在多语言项目中，每次上传后都会打开 **语言**。对于已有图片，点击其卡片上的 **语言** 图标。点击某个语言旁的 **添加图片** 即可设置该语言的图片。

在图片上点击 **查看大图** 可浏览其各个版本：先是默认图片，然后是各语言版本，您可以在此替换或移除。

内容中使用的 URL 不会改变。图片按以下顺序选取：

1. `locale` 搜索参数：`https://…/image.png?locale=fr`
2. 访问者的 `INTLAYER_LOCALE` cookie
3. 默认图片

如果 `fr-CA` 没有图片，则使用 `fr` 的图片。如果在添加语言之前该 URL 已在使用，缓存最多可能在一小时内继续返回旧图片。

> 浏览器只会将 cookie 发送到设置它的域名。如果您的网站和 Intlayer API 位于不同域名（托管版本始终如此），请在 URL 中添加 `?locale=`。

## 常见问题

<FAQ>

<Question title="为什么我的字典不在列表中？">

请检查顶部栏中的项目和环境，以及列表的过滤条件。如果字典只存在于代码中，请先推送它。

</Question>
<Question title="为什么我无法编辑或保存字典？">

创建和编辑字典需要项目中的 **管理员** 或 **成员** 角色。审阅者只能编辑翻译，不能编辑源语言；受语言限制的成员只能编辑这些语言。部分字段还因来自代码而为只读。

</Question>
<Question title="应该使用字典还是数据库表？">

界面文本请使用字典，产品、文章等数据请使用[表](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md#字典还是数据表？)。

</Question>

</FAQ>

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [Intlayer Studio 设置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
- [功能标志](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md)
