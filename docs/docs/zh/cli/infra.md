---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra：自托管 Intlayer Studio"
description: "安装 Intlayer 桌面应用，或使用 Docker 自托管 Intlayer Studio，可选一体化容器或 Docker Compose 部署。"
keywords:
  - CLI
  - 基础设施
  - 自行托管
  - 桌面应用
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "添加 init infra 命令"
author: aymericzip
---

# Intlayer CLI Init Infra 命令

## 描述

`init infra` 在您的机器上设置 Intlayer：桌面应用或自托管的 Studio。它会下载托管安装程序（macOS / Linux 上为 `https://intlayer.org/install.sh`，Windows 上为 `https://intlayer.org/install.ps1`）并在您的终端中运行，因此提示和进度会原样显示。

该命令会询问您希望如何运行 Intlayer，也可以跳过此步骤：

- **桌面应用**：下载适用于您的操作系统和 CPU 的原生控制面板，然后打开或安装。它连接至 Intlayer Cloud 后端。
- **多合一 Docker**：在一个带单个卷的容器中运行控制面板 + API + MongoDB + Redis + MinIO。将生成的密钥写入 `./intlayer.env` 并拉取 `intlayer/cms-all`。
- **Docker Compose**：每个服务一个容器，用于可扩展的自行托管。将 `docker-compose.yml` 和 `.env` 写入 `./intlayer/` 并拉取镜像。

CLI 直接运行托管安装程序，而不是重新实现其步骤，因此 `npx intlayer init infra` 与 `curl -fsSL https://intlayer.org/install.sh | sh` 执行相同的安装流程。

## 用法

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

`npx intlayer init --interactive` 的检查列表中也提供了相同的步骤，位于 **基础设施 (桌面应用 / 自行托管)** 下。

## 选项

- `-m, --mode <mode>` - 可选，但没有终端时必填。跳过菜单：`desktop`、`docker`（多合一）或 `compose`。其他值会报错退出，并列出这些模式。

## 示例

### 以交互方式选择模式

```bash
npx intlayer init infra
```

### 安装桌面应用

```bash
npx intlayer init infra --mode desktop
```

### 使用多合一容器自行托管

```bash
npx intlayer init infra --mode docker
```

### 使用 Docker Compose 自行托管

```bash
npx intlayer init infra --mode compose
```

## 示例输出

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

提供域名（例如 `example.org`）时，安装程序会为控制面板建议 `https://studio.example.org`，为 API 建议 `https://back.example.org`，并写入环境文件。由于已发布的控制面板镜像只能在 `localhost` 上运行，之后需要从仓库构建。

- [自定义域名](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md#custom-domain)

## 安装程序设置

CLI 会将这些环境变量传给安装程序。请在运行命令前设置：

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| 变量                      | 默认值                    | 适用于  | 描述                                                                        |
| ------------------------- | ------------------------- | ------- | --------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(询问)_                  | 全部    | `desktop`、`docker` 或 `compose`，直接运行安装脚本时使用（CLI 用 `--mode`） |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop | 应用安装程序保存位置                                                        |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker  | 要拉取的多合一镜像                                                          |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker  | 环境文件写入位置                                                            |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker  | 容器名称                                                                    |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker  | 挂载在 `/data` 的具名卷                                                     |
| `INTLAYER_APP_PORT`       | `3000`                    | docker  | 控制面板主机端口                                                            |
| `INTLAYER_API_PORT`       | `3100`                    | docker  | API 主机端口                                                                |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker  | MinIO 控制台主机端口                                                        |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose | 写入 `docker-compose.yml` 和 `.env` 的位置                                  |
| `INTLAYER_SELFHOST_REF`   | `main`                    | 两者    | 获取 compose 文件和 env 模板的 Git ref                                      |

> 端口变量仅更改映射的 **主机** 端。已发布镜像的控制面板包中预编译了 `http://localhost:3000` 和 `http://localhost:3100`，因此除非您构建自己的镜像，否则请保留默认值。

- [自行托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md#limitations)

## 环境要求

- **桌面应用** 需要 [Node.js](https://nodejs.org)：该应用内嵌了控制面板服务器，并使用机器自身的 `node` 二进制文件启动。
- **Docker 模式** 需要 [Docker](https://docs.docker.com/get-docker/)（Windows 上需要带有 WSL 2 后端的 Docker Desktop）。Compose 模式还需要 `docker compose` 插件。

## 注意事项

- 重新运行是安全的，同时也是升级方式：安装程序绝不会覆盖现有的环境文件，会拉取最新镜像并保留您的密钥。
- 安装程序下载到临时目录，退出时无论结果如何都会删除。
- 该命令以安装程序的退出代码退出。如果下载失败，CLI 会打印 `curl … | sh`（或 `irm … | iex`）命令，供您直接运行安装程序。
- Docker 模式需要邮件发送服务来发送登录邮件。安装程序会询问相关配置。如果您跳过该问题，或在没有终端的情况下运行（所有问题都会跳过），请在生成的环境文件中配置 Resend 或 SMTP：请参阅[全局邮件程序](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md#global-mailer)。

## 相关内容

- [自行托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)
- [初始化 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)
