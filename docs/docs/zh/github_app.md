---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App：在 Pull Request 中自动翻译"
description: "安装 Intlayer GitHub App，翻译 Pull Request 中缺失的内容，检查必需的语言环境，并将 Intlayer Studio 的编辑提交到你的代码仓库。"
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - 自动翻译
  - CI/CD
  - Intlayer
  - 本地化
  - 开发工具
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "初始历史"
author: aymericzip
---

# GitHub App：在你的 Pull Request 中自动翻译

[Intlayer GitHub App](https://github.com/apps/intlayer-i18n) 将你的代码仓库连接到 Intlayer。安装后，它会：

- 打开一个 Pull Request，其中包含翻译和检查内容的 workflow，
- 让 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 向你选择的仓库提交，而不依赖某位团队成员的 GitHub 账号。

你的代码在你自己的 GitHub Actions 中构建，而不是在 Intlayer 的服务器上。

## 设置应用

<Steps>

<Step number={1} title="准备代码仓库">

你的默认分支需要有 `intlayer.config` 文件。如果还没有，请运行：

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

你也可以先安装应用：该文件进入默认分支后，应用就会打开 Pull Request。

</Step>

<Step number={2} title="安装应用">

应用通过其 GitHub 页面安装。该页面不是 Intlayer 的源代码仓库，也不会向你的电脑或依赖中添加任何内容。

1. 打开 [Intlayer 应用页面](https://github.com/apps/intlayer-i18n)，点击 **Install**。
2. 选择你的账号或组织。
3. 选择 **Only select repositories**，然后选择使用 Intlayer 的仓库。
4. 点击 **Install**。

GitHub 只授予应用访问这些仓库的权限。随后，应用会在每个包含 `intlayer.config` 文件的仓库中打开一个 Pull Request。

在组织中，安装可能需要所有者批准。

</Step>

<Step number={3} title="添加 AI 密钥">

翻译 workflow 需要访问 AI。在你的仓库中打开 **Settings → Secrets and variables → Actions**，添加以下任意一项：

- `AI_API_KEY`： 你的 AI 提供方密钥。默认使用 OpenAI。如需使用其他提供方，请修改 `intlayer-fill.yml` 中的 `AI_PROVIDER` 和 `AI_MODEL`。
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`： 你的 [Studio 访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)。同时取消 `intlayer-fill.yml` 中对应行的注释。

没有密钥时，翻译步骤会被跳过，workflow 仍显示为通过。

</Step>

<Step number={4} title="合并 Pull Request">

应用会打开一个名为 **ci: add Intlayer workflows** 的 Pull Request。检查后将其合并。它会添加：

| 文件                                  | 在每个 Pull Request 上                                                                                         |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | 翻译缺失的内容并提交到分支                                                                                     |
| `.github/workflows/intlayer-test.yml` | [必需的语言环境](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)缺少翻译时失败 |

命令会匹配你的包管理器，以及你的 monorepo（如果有）。已存在的文件不会被更改。

</Step>

<Step number={5} title="将仓库连接到 Studio" isOptional={true}>

如果希望 Studio 将编辑提交到你的仓库，或在内容变更时运行流水线，请执行此步骤。

1. 打开 [/projects#repository](https://studio.intlayer.org/projects#repository)，点击 **GitHub**。
2. 选择仓库。你的 GitHub 账号需要拥有该仓库的写入权限。
3. 开启所需选项，例如 **将 Studio 编辑提交到代码仓库**。

<StudioView page="projects#repository" highlight="provider" />

如果仓库在安装应用之前就已连接，请断开后重新连接。之后 Studio 会使用应用，而不是你的 GitHub 账号。

</Step>

</Steps>

## 确认是否生效

打开一个只添加默认语言文本的 Pull Request。**Intlayer Fill** 会将缺失的翻译提交到该分支。

## 权限

| 权限              | 访问       | 用途                                                          |
| ----------------- | ---------- | ------------------------------------------------------------- |
| **Contents**      | 读取和写入 | 查找你的配置并提交内容                                        |
| **Pull requests** | 读取和写入 | 打开设置用的 Pull Request，并在分支受保护时提议 Studio 的编辑 |
| **Workflows**     | 读取和写入 | 添加 workflow 文件                                            |
| **Metadata**      | 只读       | GitHub 对所有应用的要求                                       |

如需更改所选仓库或卸载应用，请在 GitHub 上打开 **Settings → Applications → Installed GitHub Apps**。对于组织，请在组织中打开 **Settings → GitHub Apps**。

## 常见问题

<FAQ>

<Question title="为什么应用没有打开 Pull Request？">

以下情况下应用不会执行任何操作：

- 默认分支没有 `intlayer.config` 文件，
- 两个 workflow 文件都已存在，
- 它之前已经打开过这个 Pull Request，即使你已将其关闭。

对于最后一种情况，请使用 `npx intlayer init ci` 自行添加 workflow。

</Question>

<Question title="在 GitHub Actions 中使用 Intlayer 需要该应用吗？">

不需要。`npx intlayer init ci` 会写入相同的 workflow。参见 [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)。

</Question>

<Question title="它支持 GitLab、Bitbucket 或 Codeberg 吗？">

该应用仅适用于 GitHub。对于其他提供方，请使用 `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`。

</Question>

<Question title="为什么添加翻译后，我的 Pull Request 一直在等待检查？">

**Intlayer Fill** 的提交不会重新启动你的 workflow。如果你的分支要求通过检查，请向 Pull Request 再推送一个提交来运行它们。

</Question>

</FAQ>

## 相关文档

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md)
- [Studio 项目](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/projects.md)
- [使用 CLI 补全翻译](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)
