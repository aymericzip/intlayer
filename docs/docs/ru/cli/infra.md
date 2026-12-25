---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: самостоятельный хостинг Intlayer Studio"
description: "Установите десктопное приложение Intlayer или разверните Intlayer Studio у себя в Docker: единым контейнером или стеком Docker Compose."
keywords:
  - CLI
  - Инфраструктура
  - Собственный хостинг
  - Десктопное приложение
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
    changes: "Добавить команду init infra"
author: aymericzip
---

# Команда Intlayer CLI Init Infra

## Описание

`init infra` разворачивает Intlayer на вашем компьютере: десктопное приложение или Studio на собственном хостинге. Команда загружает размещенный установщик (`https://intlayer.org/install.sh` на macOS / Linux, `https://intlayer.org/install.ps1` на Windows) и запускает его в вашем терминале, так что вопросы и ход выполнения отображаются без изменений.

Команда спрашивает, как запускать Intlayer, и позволяет пропустить этот шаг:

- **Десктопное приложение**: загружает нативное приложение для вашей ОС и процессора, затем открывает или устанавливает его. Оно взаимодействует с бэкендом Intlayer Cloud.
- **Docker «все в одном» (All-in-one)**: панель управления + API + MongoDB + Redis + MinIO в одном контейнере с одним томом. Записывает сгенерированные секреты в `./intlayer.env` и загружает `intlayer/cms-all`.
- **Docker Compose**: один контейнер на сервис для масштабируемого хостинга. Записывает `docker-compose.yml` и `.env` в `./intlayer/` и загружает образы.

CLI запускает размещенный установщик, а не реализует его шаги заново, поэтому `npx intlayer init infra` и `curl -fsSL https://intlayer.org/install.sh | sh` выполняют одну и ту же установку.

## Использование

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

Этот же шаг предлагается в интерактивном списке `npx intlayer init --interactive` в пункте **Инфраструктура (десктопное приложение / собственный хостинг)**.

## Опции

- `-m, --mode <mode>` - Необязательно, но требуется без терминала. Пропускает меню: `desktop`, `docker` (all-in-one) или `compose`. При любом другом значении команда завершается с ошибкой, перечисляющей эти режимы.

## Примеры

### Интерактивный выбор режима

```bash
npx intlayer init infra
```

### Установка десктопного приложения

```bash
npx intlayer init infra --mode desktop
```

### Собственный хостинг в контейнере «все в одном»

```bash
npx intlayer init infra --mode docker
```

### Собственный хостинг с Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Пример вывода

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

Если указан домен (например, `example.org`), установщик предлагает `https://studio.example.org` для панели управления и `https://back.example.org` для API и записывает их в файл окружения. Опубликованный образ панели работает только на `localhost`, поэтому далее нужно собрать образ из репозитория.

- [Пользовательский домен](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md#custom-domain)

## Параметры установщика

CLI передает установщику эти переменные окружения. Задайте их перед запуском команды:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Переменная                | По умолчанию              | Применяется к | Описание                                                                |
| ------------------------- | ------------------------- | ------------- | ----------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(запрашивается)_         | все           | `desktop`, `docker` или `compose`, при прямом запуске (в CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop       | Куда сохраняется установщик приложения                                  |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker        | Образ «все в одном» для загрузки                                        |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker        | Куда записывать файл переменных окружения                               |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker        | Имя контейнера                                                          |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker        | Именованный том, монтируемый в `/data`                                  |
| `INTLAYER_APP_PORT`       | `3000`                    | docker        | Порт хоста для панели управления                                        |
| `INTLAYER_API_PORT`       | `3100`                    | docker        | Порт хоста для API                                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker        | Порт хоста для консоли MinIO                                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose       | Куда записываются `docker-compose.yml` и `.env`                         |
| `INTLAYER_SELFHOST_REF`   | `main`                    | оба           | Git ref, из которого загружаются compose-файл и шаблон env              |

> Переменные портов изменяют только сторону **хоста**. В опубликованных образах `http://localhost:3000` и `http://localhost:3100` скомпилированы в бандл панели управления, поэтому оставляйте значения по умолчанию, если не собираете собственные образы.

- [руководство по самостоятельному хостингу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md#limitations)

## Требования

- **Десктопное приложение** требует [Node.js](https://nodejs.org): приложение включает сервер панели управления и запускает его с помощью установленного бинарного файла `node`.
- **Режимы Docker** требуют [Docker](https://docs.docker.com/get-docker/) (Docker Desktop с WSL 2 в Windows). Для режима Compose также требуется плагин `docker compose`.

## Примечания

- Повторный запуск безопасен и служит обновлением: установщик не перезаписывает существующий файл окружения, загружает свежие образы и сохраняет ваши секреты.
- Установщик загружается во временную директорию и удаляется после завершения независимо от результата.
- Команда завершается с кодом установщика. Если загрузка не удалась, CLI выводит команду `curl … | sh` (или `irm … | iex`) для прямого запуска установщика.
- Режимам Docker нужен почтовый сервис для отправки писем для входа. Установщик спрашивает о нем. Если пропустить вопрос или запустить без терминала (тогда все вопросы пропускаются), настройте Resend или SMTP в созданном файле окружения: смотрите [Глобальный почтовый сервис](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md#global-mailer).

## Связанные документы

- [Руководство по самостоятельному хостингу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md)
- [Инициализация Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
