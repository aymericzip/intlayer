---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 1
title: Intlayer 隐私声明
description: 了解 Intlayer 如何处理通过我们的网站和 CMS 收集的信息。请参阅文档以了解不同的格式和使用场景。
keywords:
  - 国际化
  - 文档
  - Intlayer
  - 隐私
  - 声明
  - Cookie
  - 跟踪
  - 分析
  - Google Analytics
  - Meta（Facebook）Pixel
  - 认证
  - 用户数据
slugs:
  - privacy-notice
author: aymericzip
---

# Intlayer 隐私声明

## 介绍

在 Intlayer，我们非常重视隐私。本声明解释了我们如何处理通过我们的网站和 CMS 收集的信息。

## 联系方式

如果您对隐私有任何疑问或担忧，请通过以下地址联系我们：[contact@intlayer.org](mailto:contact@intlayer.org)。

## Cookie 和跟踪技术的使用

我们使用 **Google Analytics** 和 **Meta（Facebook）Pixel** 来分析我们网站的使用情况并改进我们的服务。这些工具通过存储在用户设备上的 Cookie 生成网站的统计数据和其他信息。

更多信息请参阅：

- [Google 隐私政策](https://policies.google.com/privacy)
- [Meta 隐私政策](https://www.facebook.com/privacy/policy)

## 认证和用户数据

访问 Intlayer Studio 需要用户认证。我们提供电子邮件/密码认证以及通过 **Google** 和 **GitHub** 的第三方登录。

在认证过程中，我们会收集：

- 电子邮件地址
- 显示名称（或选择的名称）

用户也可以通过与其账户关联的访问令牌访问 CMS。这些令牌与相同的认证数据相关联。

## Intlayer i18n Scanner（Chrome 扩展）

**Intlayer i18n Scanner** Chrome 扩展用于检查当前标签页中所打开页面的国际化配置。

- **本地分析：** 打开扩展弹出窗口时，扩展会直接在您的浏览器中读取当前页面（语言属性、hreflang 链接、meta 标签、框架全局变量）。这些页面内容不会发送到我们的服务器。
- **审计扫描：** 仅当您点击扫描按钮时，当前页面的 URL 才会发送至 Intlayer API（`back.intlayer.org`）以执行审计。为计算汇总统计数据，我们仅保存被扫描页面的**域名**、得出的**分数**以及扫描**日期**。该记录不会与您的身份或 Intlayer 账户关联。
- **无其他数据收集：** 该扩展不收集个人信息、认证数据或用户活动，不跟踪您访问的页面，不使用 Cookie 或分析工具，也不运行远程代码。

## 数据存储与安全

用户认证数据存储在托管于 **cloud.mongodb.com** 的 **MongoDB 数据库** 中：

- **区域：** AWS / 俄勒冈（us-west-2）
- **类型：** 副本集（3 个节点）
- **密码安全：** 所有密码均采用行业标准的哈希方法进行加密。

我们不会存储除认证和安全访问 CMS 所需之外的任何不必要的个人数据。

## 与第三方共享数据

我们**不会**出售或与第三方共享您的个人数据，除非是出于分析目的（如 Google Analytics、Facebook Pixel）或作为身份验证过程的一部分（如 Google 或 GitHub 登录）。

## 用户权利

作为用户，您有权：

- 访问我们持有的关于您的个人数据
- 请求更正或删除您的数据
- 撤销访问权限或删除您的账户

如有任何关于您数据的请求，请通过 [contact@intlayer.org](mailto:contact@intlayer.org) 与我们联系。

## 本通知的变更

我们可能会不时更新本隐私声明。建议用户定期查看此页面，以了解任何变更。
