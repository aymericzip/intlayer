---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "管理 Intlayer Studio 组织：计划、账单和 SSO"
description: "更改 Intlayer Studio 计划、查找发票、查看 AI 额度和存储、设置 SSO 或自定义邮件服务，以及删除组织。"
keywords:
  - 组织
  - 账单
  - 计划
  - 发票
  - AI 额度
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# 管理您的 Intlayer Studio 组织

组织将您的成员、项目和计划归集在一起。只有组织管理员可以更改其设置。

**位置：** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization)。打开该页面后，其分区会显示在侧边栏中。

## 目录

<TOC/>

## 创建或切换组织

打开顶部栏中的组织菜单。选择另一个组织，或点击 **创建新的组织**。像 `my-company` 这样的名称会变为 **My Company**。

要重命名当前组织，请打开 [/organization#general](https://studio.intlayer.org/organization#general)。

<StudioView page="organization#general" highlight="rename" />

## 更改计划和查找发票

**位置：** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **升级**：打开[定价页面](https://studio.intlayer.org/pricing)。
- **查看账单**：显示发票和支付方式。订阅后才会出现。
- **取消计划**：结束订阅。

自托管实例没有计划，因此该分区只显示 AI 额度。

<StudioView page="organization#plan" highlight="upgrade" />

## 查看 AI 额度和存储

- [/organization#plan](https://studio.intlayer.org/organization#plan)：本月已用额度和组织存储。
- [/projects#usage](https://studio.intlayer.org/projects#usage)：每日 AI 用量。组织管理员可将其从 **项目** 切换为 **组织**。参见[查看项目用量](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#查看项目用量)。
- 当项目拥有自己的 key 后，**个人用量** 会显示当前项目的 AI 提供商、模型和 key。项目管理员可点击 **模型** 旁的铅笔图标进行更改。
- 顶部栏中的圆环显示剩余量。

额度用尽后，AI 功能会停止，直到每月重置。要继续使用，请升级计划或[使用您自己的 AI key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#设置-ai-和自动填充)。

## 设置 SSO

**位置：** [/organization#security](https://studio.intlayer.org/organization#security)

1. 开启 **启用 SSO**，选择提供商类型：OIDC 或 SAML。
2. 输入公司的邮箱域名。使用这些域名的用户必须通过 SSO 登录。
3. 输入身份提供商的详细信息：OIDC 需要 issuer URL、client ID 和 client secret，SAML 需要 entity ID、SSO URL 和证书。
4. 点击 **保存 SSO 配置**。

## 使用自己的提供商发送邮件

**位置：** [/organization#email](https://studio.intlayer.org/organization#email)

开启 **使用自定义邮件服务**，即可通过 SMTP 或 Resend 发送邀请和通知，而不使用默认的 Intlayer 邮件服务。

## 删除组织

> [!WARNING]
> 此操作无法撤销。其成员的账户会保留。

1. 先[删除该组织的所有项目](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#删除项目)。仍有项目的组织无法删除。
2. 打开 [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone)，点击 **删除组织**，然后长按按钮确认。

<StudioView page="organization#danger-zone" highlight="delete" />

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)
- [自托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
