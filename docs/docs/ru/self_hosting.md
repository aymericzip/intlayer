---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Самостоятельный хостинг Intlayer в Docker"
description: "Запускайте Intlayer на своей инфраструктуре: десктопное приложение, единый Docker-контейнер или стек Docker Compose, без облачного аккаунта."
keywords:
  - Собственный хостинг
  - Docker
  - Docker Compose
  - Десктопное приложение
  - Intlayer
  - Studio
  - Установка
  - Инфраструктура
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Самостоятельный хостинг Intlayer

Intlayer может работать на вашей собственной инфраструктуре без необходимости создания учетной записи Intlayer Cloud. Доступны три конфигурации, устанавливаемые одним и тем же установщиком (`install.sh`, `install.ps1` в Windows или `npx intlayer init infra`):

| Конфигурация              | Описание                                                                                  | Назначение                                         |
| ------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Десктопное приложение** | Нативная панель управления для macOS, Linux и Windows                                     | Локальный клиент, ничего не нужно хостить          |
| **Docker «все в одном»**  | Панель управления, API, MongoDB, Redis и MinIO в **едином контейнере**                    | Пробные и небольшие локальные установки            |
| **Docker Compose**        | **Один контейнер на сервис**, каждое хранилище данных можно заменить управляемым сервисом | Продакшн, масштабирование, управляемые базы данных |

## Содержание

<TOC/>

## Опубликованные образы и пакеты

| Артефакт                     | Docker Hub                                                                | Зеркало GHCR                               | Содержимое                                                                       |
| ---------------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| Контейнер «все в одном»      | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Панель управления (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | Панель управления TanStack Start на Bun                                          |
| API (backend)                | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API на Bun + Chromium                                               |
| Десктопное приложение        | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | ,                                          | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Все три образа собираются из одного и того же [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) и публикуются при каждом релизе. Стек Compose также загружает официальные образы `mongo:8`, `redis:8-alpine` и `quay.io/minio/minio`.

## Настройка

Установщик запрашивает желаемую конфигурацию, проверяет предварительные требования (предлагая установить Docker), записывает файл переменных окружения с уже сгенерированными секретами и загружает образы.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

Он никогда ничего не запускает сам: режимам Docker сначала требуется почтовый сервис, поэтому в конце выводится команда для запуска. Повторный запуск безопасен: существующий файл окружения не перезаписывается, что делает его также способом обновления.

<Tabs group="mode">
<Tab label="Десктопное приложение" value="desktop">

Intlayer Studio в виде нативного приложения, созданного на Tauri. Оно подключается к Intlayer Cloud (`https://studio.intlayer.org`), поэтому хостить ничего не требуется. Это отличный выбор, если вы предпочитаете локальный клиент вместо вкладки браузера.

### Установка

Установщик загружает пакет для вашей ОС и процессора, а затем открывает его (macOS), устанавливает (`dpkg` / `rpm` в Linux) или запускает мастер установки (Windows). Вы также можете загрузить его вручную со [страницы релизов](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

В PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Требования

- **Node.js**: приложение содержит сервер панели управления и запускает его с помощью бинарного файла `node`, установленного в системе. Установите его с [nodejs.org](https://nodejs.org), если приложение не запускается.

> Опубликованная десктопная сборка взаимодействует с бэкендом Intlayer Cloud. Подключение её к собственному бэкенду требует пересборки приложения с переменной `VITE_BACKEND_URL`, указывающей на ваш API, смотрите [Ограничения](#ограничения).

</Tab>
<Tab label="Docker «все в одном»" value="docker">

Все работает внутри одного контейнера `intlayer/cms-all` под управлением [s6-overlay](https://github.com/just-containers/s6-overlay), а все хранилища данных сохраняются в едином томе.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Сервис      | Порт(ы) хоста    | Назначение                                                               |
| ----------- | ---------------- | ------------------------------------------------------------------------ |
| **app**     | `3000`           | Панель управления (интерфейс Studio)                                     |
| **backend** | `3100`           | REST API (эндпоинт `/health`), также отдаёт загруженные файлы по `/s3/…` |
| **mongo**   | внутренний       | MongoDB 8, набор реплик из одного узла `rs0`                             |
| **redis**   | внутренний       | Очереди задач (BullMQ) и кэширование                                     |
| **minio**   | `9001` (консоль) | S3-совместимое объектное хранилище для аватаров, скриншотов и ассетов    |
| **mailpit** | `8025`           | Перехватчик писем для тестов, включается только с `MAIL_CATCHER=true`    |

Порядок запуска определяется зависимостями s6 (`mongod` → инициализация replica-set, `minio` → создание бакета, затем `backend`, затем `app`), а службы перезапускаются при завершении, поэтому первый запуск восстанавливается автоматически.

Браузер никогда не обращается к MinIO напрямую: аватары, скриншоты и ассеты загружаются через API (`BACKEND_URL/s3/…`).

### Предварительные требования

- **Docker** ≥ 24: установщик предлагает установить его (через [get.docker.com](https://get.docker.com) в Linux, Homebrew в macOS). В Windows сначала установите [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (бэкенд WSL 2).
- Свободные порты `3000`, `3100` и `9001` на хосте.
- Почтовый сервис: API-ключ [Resend](https://resend.com) или SMTP-реле. Для пробного запуска его может заменить [встроенный перехватчик писем](#глобальныи-почтовыи-сервис).

### 1. Установка

Записывает `./intlayer.env` со сгенерированными `BETTER_AUTH_SECRET` и `S3_SECRET_ACCESS_KEY`, задает несколько вопросов, чтобы заполнить остальное, и загружает `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Ответы на вопросы настройки

Установщик запрашивает (нажмите Enter, чтобы принять предложенное значение; любой ответ можно позже изменить в файле):

- **Домен**, на котором работает Intlayer. Оставьте поле пустым, чтобы остаться на `localhost`. Для домена вида `example.org` он предлагает `https://studio.example.org` для панели управления и `https://back.example.org` для API, и записывает `DOMAIN`, `STUDIO_URL` и `BACKEND_URL`. Дальнейшие шаги описаны в разделе [Пользовательский домен](#пользовательскии-домен).
- **Почтовый сервис**: Resend (API-ключ) или SMTP-релей (хост, порт, учетные данные), а также адрес отправителя. Этот шаг можно пропустить и выполнить вручную позже.
- Необязательный **API-ключ OpenAI** для функций ИИ.

Без терминала (например, когда скрипт запускается из CI) вопросы пропускаются и генерируются только секреты. Откройте `intlayer.env` и вручную укажите Resend **или** SMTP (подробнее в разделе [Глобальный почтовый сервис](#глобальныи-почтовыи-сервис)).

### 3. Запуск

Эту команду выводит установщик (при пользовательском домене ей предшествует `docker build`, который создает `intlayer/cms-all:custom`, см. [Пользовательский домен](#пользовательскии-домен)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

CLI запускает установщик, выводящий команду `docker run …`, показанную на других вкладках. Скопируйте её в терминал после настройки почты.

</Tab>
</Tabs>

Откройте **http://localhost:3000** (или URL вашей панели управления) и выполните шаги [Первоначальной настройки](#первоначальная-настроика). При первом запуске инициализируются набор реплик и бакет, поэтому подождите минуту.

С `MAIL_CATCHER=true` добавьте также `-p 8025:8025`, чтобы открыть [перехватчик писем](#глобальныи-почтовыи-сервис).

### Резервное копирование и обновление

Все данные хранятся в томе `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Для обновления повторно запустите установщик (он загрузит свежий образ и сохранит `intlayer.env`), затем выполните `docker rm -f intlayer` и снова запустите команду старта.

Чтобы использовать управляемую MongoDB вместо встроенной, задайте `MONGODB_URI` в `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Один контейнер на сервис в изолированной сети Compose. Панель управления и API используют опубликованные образы `intlayer/cms-frontend` и `intlayer/cms-backend`; базы данных используют официальные образы `mongo`, `redis` и `minio`.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Сервис       | Образ                   | Роль                                                                        |
| ------------ | ----------------------- | --------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Панель управления на `:3000`; ожидает готовности бэкенда                    |
| `backend`    | `intlayer/cms-backend`  | API на `:3100` с Chromium; ожидает Mongo, Redis и бакет MinIO               |
| `mongo`      | `mongo:8`               | Набор реплик из одного узла `rs0`, инициализируемый собственным healthcheck |
| `redis`      | `redis:8-alpine`        | Очереди и кэш, постоянство только для добавления                            |
| `minio`      | `quay.io/minio/minio`   | Внутреннее хранилище S3 (файлы отдаёт backend); консоль на `:9001`          |
| `minio-init` | `quay.io/minio/mc`      | Однократный запуск: создает приватный бакет                                 |

Данные сохраняются в томах `intlayer_mongo-data`, `intlayer_redis-data` и `intlayer_minio-data`.

Compose-файл фиксирует связи между сервисами (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), и они имеют приоритет над `.env`. В `.env` хранятся секреты, публичные URL и опциональные интеграции.

### Предварительные требования

- **Docker** ≥ 24 с плагином Compose: установщик предлагает установить его в Linux и macOS. В Windows сначала установите [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (бэкенд WSL 2).
- Свободные порты `3000`, `3100` и `9001` на хосте.
- Почтовый сервис: API-ключ [Resend](https://resend.com) или SMTP-реле.

### 1. Установка

Записывает `docker-compose.yml` и `.env` со сгенерированными секретами в `./intlayer/`, задает те же вопросы настройки, что и режим «все в одном» (домен, почтовый сервис, ключ OpenAI), и загружает образы.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Настройка почтового сервиса

Если вы пропустили вопрос о почтовом сервисе, заполните Resend **или** SMTP в `intlayer/.env` точно так же, как для контейнера «все в одном» (см. [Глобальный почтовый сервис](#глобальныи-почтовыи-сервис)). Встроенный перехватчик писем доступен только в образе «все в одном».

### 3. Запуск

```sh
cd intlayer && docker compose up -d
```

При пользовательском домене установщик также загружает `docker-compose.build.yml`, и команда запуска становится `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (см. [Пользовательский домен](#пользовательскии-домен)).

Откройте **http://localhost:3000** (или URL вашей панели управления) и выполните шаги [Первоначальной настройки](#первоначальная-настроика).

### Управляемые хранилища данных

Удалите заменяемый сервис из compose-файла (а также его упоминание в `depends_on` у `backend`), затем переопределите соответствующую переменную. Чтобы заменить MinIO, удалите также `minio-init`: именно от этой записи зависит `backend`:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` сохраняют свое значение для любого S3-совместимого провайдера.

### Масштабирование

`app` и `backend` не сохраняют состояние (stateless).

За балансировщиком нагрузки команда `docker compose up -d --scale backend=3` работает после удаления жестких сопоставлений портов хоста, когда прокси обращается к службам по имени. Фоновые задачи координируются через Redis (BullMQ), поэтому несколько реплик бэкенда безопасно разделяют очередь.

### Сборка из исходного кода

Файл переопределения переключает оба сервиса Intlayer с `image:` на `build:`. Из клона репозитория:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Без клона укажите сам репозиторий в качестве контекста сборки, задав `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` в `.env`.

Аргументы сборки `VITE_*` панели управления берутся из `DOMAIN`, `STUDIO_URL` и `BACKEND_URL` того же файла , именно так применяется [пользовательский домен](#пользовательскии-домен).

### Резервное копирование и обновление

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Параметры установщика

Без флага `--mode` (или `INTLAYER_MODE`) установщик отображает меню: `desktop`, `docker` (все в одном) или `compose`.

Он также считывает несколько переменных окружения. Поскольку запуск происходит через пайплайн в оболочке, передавайте их оболочке, а не `curl`:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                      |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`               |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Куда сохраняется установщик приложения                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | Образ «все в одном» для загрузки                                 |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Куда записывать файл переменных окружения                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Имя контейнера                                                   |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Именованный том, монтируемый в `/data`                           |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Порт хоста для панели управления                                 |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Порт хоста для API                                               |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Порт хоста для консоли MinIO                                     |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written                |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref, из которого загружаются compose-файл и шаблон env       |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Контекст сборки при необходимости пересборки под кастомный домен |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Тег образа «все в одном», собранного для кастомного домена       |

> Переменные портов изменяют только сторону **хоста** сопоставления. В опубликованных образах `http://localhost:3000` и `http://localhost:3100` встроены в сборку панели управления, поэтому сохраняйте значения по умолчанию, если не собираете собственные образы, смотрите [Ограничения](#ограничения).

## Первоначальная настройка

На новом экземпляре (пустая база данных) открытие панели перенаправляет на страницу **`/init`**:

1. Создайте первую учетную запись. Поскольку коллекция пользователей пуста, эта учетная запись автоматически становится **суперадминистратором**.
2. Письмо с подтверждением отправляется через Resend или ваше SMTP-реле. Подтверждение электронной почты является **обязательным**, поэтому почтовый сервис должен быть настроен до начала работы. На экране подтверждения указан адрес, на который отправлено письмо. Без почтового сервиса регистрация останавливается с ошибкой «Email delivery not configured».
3. Перейдите по ссылке в письме и войдите в систему.

Когда администратор уже существует, `/init` перенаправляет на стандартную страницу входа.

## Переменные окружения

Оба режима Docker читают один и тот же файл (`intlayer.env` для контейнера, `.env` для Compose), сгенерированный из [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Обязательные

| Variable               | Example       | Description                                                                                                                                                |
| ---------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-байтный секрет для подписи сессий                                                                                                                       |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Секретный ключ для встроенного MinIO                                                                                                                       |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#глобальныи-почтовыи-сервис)) |

> Образ all-in-one также допускает пустой `S3_SECRET_ACCESS_KEY`: он генерирует его при первом запуске и сохраняет в `/data/.s3-secret-access-key`. Для Docker Compose он по-прежнему обязателен.

### Фиксированные развертыванием

Эти переменные задаются образом («все в одном») или файлом compose, и переопределять их нужно только для нестандартной топологии.

Исключение составляют `DOMAIN`, `STUDIO_URL` и `BACKEND_URL`: заданные в env-файле, они имеют приоритет в обоих режимах (см. [Пользовательский домен](#пользовательскии-домен)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Порт прослушивания бэкенда                                                    |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Публичный URL панели управления                                               |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Публичный URL API бэкенда                                                     |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Отключает облачные эндпоинты API (биллинг, подписки, маркетплейс)             |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

Служба `app` в Compose использует сеть службы `backend` (`network_mode: service:backend`): SSR обращается к API через `localhost:3100`, как и браузер.

Поэтому порт дашборда публикует `backend`, а `app` нужно пересоздавать каждый раз, когда пересоздаётся `backend` (`docker compose up -d --force-recreate app`).

### Пользовательский домен

Бэкенд считывает свои публичные URL во время выполнения, но в панели управления они **вкомпилированы**: опубликованные образы `intlayer/cms-frontend` и `intlayer/cms-all` работают только на `http://localhost:3000`.

Поэтому для работы Intlayer на собственном домене нужны две вещи, и обе подготавливает установщик, когда вы отвечаете на вопрос о домене:

1. **Три переменные в env-файле**, которые считывает бэкенд (cookie, ссылки в письмах, OAuth-колбэки, URL ресурсов) и которые `docker-compose.build.yml` использует как аргументы сборки:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Образ панели управления, собранный с этими URL.** Docker собирает его прямо из репозитория, клонировать ничего не нужно:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Затем поставьте перед контейнером обратный прокси с TLS: `studio.example.org` → порт `3000`, `back.example.org` → `3100`. Оба хоста должны иметь общий суффикс `DOMAIN`, так как область действия сессионного cookie ограничена им.

[Ключи доступа, ограниченные IP-адресами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/access_keys.md#ограничение-ip-адресов), берут адрес клиента из заголовка `X-Forwarded-For`, который задаёт этот прокси. Если перед ним стоит другой публичный прокси или балансировщик нагрузки, кроме Cloudflare, проверяется адрес последнего.

### Необязательные (функции мягко деградируют при отсутствии)

| Variable                                         | Feature                           |
| ------------------------------------------------ | --------------------------------- |
| `OPENAI_API_KEY`                                 | ИИ-перевод и аудит контента       |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | Авторизация через GitHub OAuth    |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Авторизация через Google OAuth    |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | Авторизация через GitLab OAuth    |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Авторизация через Microsoft OAuth |

### Глобальный почтовый сервис

Все транзакционные письма, включая сброс пароля и magic links, проходят через одну глобальную настройку:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` должен использовать домен, подтвержденный в вашем аккаунте Resend, иначе Resend отклонит письмо.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

Как только задан `MAIL_SMTP_HOST`, используется SMTP, а `RESEND_API_KEY` игнорируется. Для порта `465` задайте `MAIL_SMTP_SECURE=true`.

</Tab>
<Tab label="Перехватчик писем (все в одном)" value="mail-catcher">

Образ «все в одном» включает [Mailpit](https://github.com/axllent/mailpit), по умолчанию отключенный. Он нужен, чтобы попробовать Intlayer или завершить первоначальную настройку без почтового провайдера: письма перехватываются и никогда не доставляются.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Добавьте `-p 8025:8025` к команде `docker run`, затем откройте **http://localhost:8025**, чтобы читать каждое письмо (подтверждение, magic links, сброс пароля, приглашения) и переходить по его ссылкам.

- Пока он включен, он заменяет `RESEND_API_KEY` и `MAIL_SMTP_*`. Сообщения хранятся в `/data/mailpit`.
- Любой, у кого есть доступ к порту `8025`, может прочитать ссылки для сброса пароля: не открывайте его на публичном хосте или задайте `MP_UI_AUTH`.
- Остальные [параметры Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) читаются из того же env-файла.

</Tab>
</Tabs>

`MAIL_PROVIDER` требуется только для принудительного выбора транспорта, когда настроены оба (например, `MAIL_PROVIDER=resend`, чтобы сохранить Resend при наличии SMTP-хоста).

| Variable             | Example                        | Description                                                                     |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Заголовок отправителя для любого транспорта. Принимает адрес или `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | Хост SMTP. Установка этого значения выбирает транспорт SMTP                     |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                   |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                         |
| `MAIL_SMTP_USER`     | _(your user)_                  | Имя пользователя SMTP (необязательно; опустите для релеев без аутентификации)   |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | Пароль SMTP                                                                     |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select               |

> Приоритет: собственный почтовый сервис организации (настроенный в панели управления **Организация**) имеет приоритет над глобальным почтовым сервисом, который, в свою очередь, имеет приоритет над ключом Resend по умолчанию.

## Подключение вашего проекта Intlayer

После запуска стека настройте свой проект на использование собственного бэкенда и панели управления вместо `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Конфигурация проекта

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Укажите переменные окружения в файле `.env` вашего проекта:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Создайте учетные данные доступа в панели управления собственного сервера в разделе **Проекты → Ключи доступа** по адресу `http://localhost:3000/projects`.

### SDK `@intlayer/api`

При программном использовании SDK `@intlayer/api` передавайте `backendURL` явно:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Ограничения

- **Пользовательский домен требует пересборки.** Все URL-адреса `VITE_*` для браузера встроены в панель управления во время сборки, а опубликованные образы (и десктопное приложение) поставляются со значениями `localhost` / Intlayer Cloud. По умолчанию панель управления должна быть доступна по адресу `http://localhost:3000`, а API , по адресу `:3100`; переназначение портов хоста приводит к тому же. Когда вы указываете домен, установщик готовит все для пересборки из репозитория (см. [Пользовательский домен](#пользовательскии-домен)), но сама сборка занимает несколько минут. Подключение десктопного приложения к собственному бэкенду не поддерживается.
- **Для работы почты требуется рабочий почтовый сервис.** При первой настройке требуется подтверждение электронной почты, поэтому необходимо настроить `RESEND_API_KEY` или [SMTP-реле](#глобальныи-почтовыи-сервис) (`MAIL_SMTP_*`). После входа первого администратора каждая организация может настроить собственный SMTP или Resend из панели управления. Для пробного запуска образ «все в одном» может вместо этого перехватывать письма [встроенным перехватчиком](#глобальныи-почтовыи-сервис).
- **Десктопному приложению требуется Node.js** на компьютере для запуска встроенного сервера.
- **Нет ассистента по документации.** ИИ-ассистент по документации intlayer.org (`/api/ai/ask`, `/api/search/doc`) опирается на ~130 МБ предварительно вычисленных эмбеддингов документации, которые не входят в образы для самостоятельного размещения; в этом режиме эти два маршрута не регистрируются. Собственные функции ИИ панели управления (перевод, аудит, автодополнение, чат) не затронуты и требуют только `OPENAI_API_KEY`.

## Часто задаваемые вопросы

<FAQ>

<Question title="Что выбрать для self-hosting Intlayer: all-in-one Docker-образ или Docker Compose?">

Используйте all-in-one образ `intlayer/cms-all` для пробы или небольшой установки на одном сервере: dashboard, API, MongoDB, Redis и MinIO работают в одном контейнере с одним volume. Для production используйте Docker Compose. Он запускает по контейнеру на сервис, позволяет масштабировать backend и заменять любое хранилище управляемым сервисом.

</Question>

<Question title="Можно ли использовать MongoDB Atlas и AWS S3 с self-hosted Intlayer?">

Да. Любой кластер `mongodb://` или `mongodb+srv://` подключается через `MONGODB_URI`, а любое S3-совместимое хранилище через `S3_ENDPOINT` и учётные данные `S3_*`. В Docker Compose удалите заменяемый сервис и его запись `depends_on`, затем переопределите переменную у `backend`. Redis тоже может быть внешним, через `REDIS_URL`.

</Question>

<Question title="Почему self-hosted dashboard Intlayer не работает на собственном домене?">

В опубликованные образы dashboard вшиты `http://localhost:3000` и `http://localhost:3100`. Для собственного домена нужны два изменения: задать `DOMAIN`, `STUDIO_URL` и `BACKEND_URL` в env-файле и пересобрать образ dashboard с соответствующими build-аргументами `VITE_*`. Установщик готовит и то и другое, когда вы отвечаете на его вопрос о домене. Затем добавьте reverse proxy с TLS.

</Question>

<Question title="Почему при регистрации появляется ошибка Email delivery not configured?">

Подтверждение email обязательно, а в вашем экземпляре нет рабочей отправки почты. Задайте в env-файле `RESEND_API_KEY` или `MAIL_SMTP_HOST` с портом и учётными данными, а также адрес `MAIL_FROM`. Для пробы all-in-one образа задайте `MAIL_CATCHER=true`, опубликуйте порт `8025` и откройте ссылку подтверждения из встроенного ящика Mailpit.

</Question>

</FAQ>

## Полезные ссылки

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Релизы десктопного приложения](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), зеркало на GHCR: `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml` и `.env.template`
