---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Intlayer 翻译的 CI/CD 集成"
description: 了解如何将 Intlayer 集成到您的 CI/CD 流水线中，实现内容管理和部署的自动化。
keywords:
  - CI/CD
  - 持续集成
  - 持续部署
  - 自动化
  - 国际化
  - 文档
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史记录"
author: aymericzip
---

# 在 CI/CD 流水线中自动生成翻译

Intlayer 允许自动生成内容声明文件的翻译。根据您的工作流程，有多种方式可以实现这一点。

## 使用 Studio

<TOC/>

## 在 CI 流水线中

`intlayer init ci` 会写入两个任务，在每个 pull request 或 merge request 上运行：

- **fill** 用 AI 翻译 pull request 中缺失的内容，然后提交到分支。
- **test** 在必需语言缺少翻译时失败。

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

在 GitHub 上，[Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/github_app.md) 也可以通过 Pull Request 提议这些文件。

提供方根据你的 `origin` 远程仓库确定。也可用 `--provider <github|gitlab|bitbucket|codeberg>` 指定。

| 提供方                     | 文件                                                                           |
| -------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions             | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI（包括自托管）    | `.gitlab/intlayer.gitlab-ci.yml`, 引入自 `.gitlab-ci.yml`                      |
| Bitbucket Pipelines        | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions) | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

已有的 `.gitlab-ci.yml` 或 `bitbucket-pipelines.yml` 永远不会被修改：命令会打印需要添加的行。

### 为流水线提供 AI 访问权限

将以下任一项添加到仓库的 secrets 或变量中：

- `AI_API_KEY`：你自己的 AI 提供方密钥。`AI_PROVIDER` 和 `AI_MODEL` 用于选择模型。
- `INTLAYER_CLIENT_ID` 和 `INTLAYER_CLIENT_SECRET`：你的 [Studio 访问密钥](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/studio/access_keys.md)。在 GitHub 和 Codeberg 上，还需取消 workflow 中这些行的注释。

添加位置：

- **GitHub**：Settings → Secrets and variables → Actions
- **GitLab**：Settings → CI/CD → Variables. 不要勾选 "Protect variable"。
- **Bitbucket**：Repository settings → Repository variables
- **Codeberg**：Settings → Actions → Secrets

### 允许 GitLab 推送翻译

GitLab 任务需要推送权限。可以在 Settings → CI/CD → Job token permissions 中允许 Git push 请求，或添加 `INTLAYER_GIT_TOKEN` 变量，存放带 `write_repository` 权限范围的项目访问令牌。

### 将组件代码作为上下文

任务在代码的 checkout 中运行，因此 `intlayer fill` 会像在本地一样，将 [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 提取的组件源码发送给 AI。只要编辑组件，就足以选中它的词典。给命令添加 `--no-component-context` 可关闭此功能。

> 在 monorepo 中，`--ci` 会在仓库的每个 Intlayer 项目中运行各条命令。

> `--git-diff` 只选择自目标分支以来变更的内容，目标分支用 `--git-diff-base` 设置（默认 `origin/main`）。

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

## 使用 Studio

使用 Intlayer，您可以采用一种工作流程，其中仅在本地声明单个语言环境，而所有翻译都通过 Studio 远程管理。这样可以使内容和翻译完全与代码库分离，为内容编辑人员提供更多灵活性，并支持实时同步（无需重建应用程序即可应用更改）。

<StudioView page="translate" />

### 示例配置

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 可选语言将远程管理
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // 使用 Studio 时的 Studio 凭据
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // 有助于保证翻译生成的一致性
  },
};

export default config;
```

要了解有关 Studio 的更多信息，请参阅[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)。

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

## 使用 Husky

您可以使用 [Husky](https://typicode.github.io/husky/) 将翻译生成集成到本地 Git 工作流中。

### 示例配置

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // 可选语言将远程管理
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // 有助于保证翻译生成的一致性
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # 确保词典是最新的
npx intlayer fill --unpushed --mode complete    # 只填充缺失内容，不更新已有内容
```

> 有关 Intlayer CLI 命令及其用法的更多信息，请参阅 [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)。

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

> 如果您的仓库中有多个应用使用独立的 intlayer 实例，可以使用 `--base-dir` 参数，如下所示：

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## 常见问题

<FAQ>

<Question title="fill job 已经提交了翻译，为什么 Intlayer 测试检查还是失败？">

在 GitHub Actions 上，fill 和 test 两个 workflow 会在 pull request 上同时启动，因此 test job 检查的是翻译提交之前的 commit。bot 的 commit message 包含 `[skip ci]`，所以不会触发新的运行。请在 fill 推送完成后重新运行 test job，或者向该分支再推送一个 commit。

</Question>

<Question title="为什么来自 fork 的 pull request 不会运行 Intlayer fill workflow？">

生成的 GitHub workflow 会有意跳过 fork：来自 fork 的 pull request 无法访问你的仓库 secrets，job 也无法向它推送。test workflow 不需要 AI key。要翻译贡献者的内容，请在主仓库的某个分支上自行运行 `intlayer fill`。

</Question>

<Question title="CI job 会在每个 pull request 上翻译整个项目吗？">

不会。生成的命令是 `intlayer fill --git-diff --mode complete`，与目标分支进行比较。它只选取该 pull request 改动过的内容并补全缺失的翻译，不会重写已有翻译。其他过滤条件请参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。

</Question>

</FAQ>
