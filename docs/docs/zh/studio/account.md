---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "管理 Intlayer Studio 账户：密码、2FA 和账户删除"
description: "更改 Intlayer Studio 的名称、头像或密码，启用双因素认证，添加通行密钥，连接 GitHub，或删除账户。"
keywords:
  - 账户
  - 个人资料
  - 密码
  - 双因素认证
  - 通行密钥
  - 删除账户
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# 管理您的 Intlayer Studio 账户

所有个人设置都集中在一个页面上。

**位置：** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile)，或点击侧边栏底部的邮箱，然后点击 **查看个人资料**。

## 目录

<TOC/>

## 更改名称或头像

- **名称**：点击 **编辑个人资料**。
- **头像**：点击当前图片，选择 JPEG、PNG、WebP 或 GIF 文件。

<StudioView page="profile" highlight="rename" />

## 更改或重置密码

- **您知道密码**：在个人资料页点击 **更改密码**，或打开 [/auth/password/change](https://studio.intlayer.org/auth/password/change)。勾选 **退出我的其他设备** 可关闭其他会话。
- **您还没有密码**（因为您是通过 GitHub、Google 或其他提供商注册的）：同一页面会向您发送邮件链接以设置密码。
- **您忘记了密码**：打开 [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) 并输入邮箱。如果链接已过期，页面会提供一个新链接。

## 启用双因素认证

1. 在 **双因素认证** 下，点击 **启用双因素认证** 并输入密码。
2. 使用身份验证器应用扫描二维码，或将密钥复制到应用中，然后输入 6 位验证码。
3. 妥善保存备用代码。如果设备丢失，登录时点击 **使用备用代码**。

<StudioView page="profile" highlight="two-factor" />

## 添加通行密钥

在 **通行密钥** 下添加通行密钥，即可用指纹、面部或安全密钥代替密码登录。

## 连接 GitHub、GitLab 或其他账户

在 **已连接账户** 下，点击提供商旁边的 **连接**：Google、GitHub、GitLab、Atlassian、Codeberg、Gitee、LinkedIn 或 Microsoft。

要将代码库关联到项目，请参见[连接 Git 仓库](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md#连接-git-仓库)。

## 使用多个账户

点击侧边栏底部的邮箱，然后点击 **添加另一个帐户**。同一菜单可在账户间切换，并分别退出每个账户。

## 删除账户

> [!WARNING]
> 此操作无法撤销。您还会从所有组织和项目中移除。

您的组织和项目不会随账户一起删除。如果您是某个组织唯一的管理员，请先[提升另一位成员](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md#更改角色)或[删除该组织](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/organization.md#删除组织)。否则将无人能管理它。

1. 打开[个人资料](https://studio.intlayer.org/profile)，滚动到底部的危险区域。
2. 点击 **删除账户**。
3. 输入您的邮箱地址，然后长按按钮确认。

<StudioView page="profile" highlight="delete" />

## 相关链接

- [在 Studio 中查找各项功能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/navigation.md)
- [成员与角色](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/members.md)
