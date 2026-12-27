---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "成员与角色：邀请团队加入 Intlayer Studio"
description: "邀请成员加入 Intlayer Studio 组织，将其添加到项目，选择角色，并限制其可访问的环境或语言。"
keywords:
  - 成员
  - 角色
  - 权限
  - 团队
  - 邀请
  - 审阅者
  - 译者访问权限
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Intlayer Studio 的成员与角色

先邀请对方加入 **组织**，再将其添加到所参与的每个 **项目**。

| 层级 | 位置                                                                      |
| ---- | ------------------------------------------------------------------------- |
| 组织 | [/organization#members](https://studio.intlayer.org/organization#members) |
| 项目 | [/projects#members](https://studio.intlayer.org/projects#members)         |

## 目录

<TOC/>

## 邀请他人

<Steps>
<Step number={1} title="邀请加入组织">

打开 [组织 > 成员](https://studio.intlayer.org/organization#members)，在 **邀请成员** 下输入对方邮箱，选择角色并点击 **邀请**。对方会收到一封邮件。如果对方还没有账户，系统会为该地址创建一个。

只有组织管理员可以邀请。成员数量取决于您的[计划](https://studio.intlayer.org/pricing)。

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="添加到项目">

选择项目，打开 [项目 > 成员](https://studio.intlayer.org/projects#members)，在 **添加成员** 下选择人员和角色，然后点击 **添加**。

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## 组织角色

| 角色       | 权限范围                               |
| ---------- | -------------------------------------- |
| **管理员** | 管理成员、角色、账单、SSO 以及所有项目 |
| **成员**   | 隶属于该组织，并在被添加的项目中工作   |

## 项目角色

| 角色       | 权限范围                                                               |
| ---------- | ---------------------------------------------------------------------- |
| **管理员** | 管理项目的设置、成员、访问密钥和全部内容，包括字典                     |
| **成员**   | 创建和编辑字典、标签和数据库记录，查看分析数据，切换功能开关并运行实验 |
| **审阅者** | 查看内容和分析数据，编辑字典和数据库记录的翻译，但不能编辑源语言       |

组织管理员在每个项目上都拥有项目管理员的权限，但数据库记录除外，它需要项目上的角色。

> 只有管理员可以删除字典和标签。

## 更改角色

打开组织或项目的成员列表，在 **角色** 列中选择另一个角色。更改会立即保存。

您也可以在组织或项目页面的页头点击成员头像。打开其资料后，管理员可以在此更改角色或移除该成员。

组织和项目始终至少保留一名管理员。作为最后一名管理员要卸任时，请先提升他人。

<StudioView page="projects#members" highlight="role" />

## 将成员限制到部分环境或语言

例如，只处理内容法语版本的人员，或不得触碰生产环境的外包人员。

1. 打开 [项目 > 成员](https://studio.intlayer.org/projects#members)。
2. 在该成员所在行点击 **配置访问权限**。项目管理员始终拥有完整访问权限，因此不会为其显示此按钮。
3. 选择 **限制到特定环境** 或 **限制到特定语言**，并勾选其可使用的项。
4. 点击 **保存**。

受语言限制的成员只能编辑字典中这些语言的翻译。他们不能创建字典、添加或删除字段，也不能修改所有语言共享的值。他们的[访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md#选择权限)不能写入字典。

无法使用生产环境的成员打开 Studio 时，会进入其可访问的第一个环境。

## 移除成员

- **从项目移除**：在 [项目 > 成员](https://studio.intlayer.org/projects#members) 中点击 **移除成员**。该成员仍留在组织中。
- **从组织移除**：在 [组织 > 成员](https://studio.intlayer.org/organization#members) 中点击 **移除成员**，然后长按按钮确认。
- **从资料移除**：点击页头中的成员头像，然后长按 **移除成员**。这会将其从您当前查看的项目或组织中移除。

访问密钥属于项目，而不属于个人。如果该成员知道某个 client secret，请[刷新密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md#刷新密钥)。

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)
- [设置 SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/organization.md#设置-sso)
