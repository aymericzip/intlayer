---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: власний хостинг Intlayer Studio"
description: "Встановіть десктопний застосунок Intlayer або розгорніть Intlayer Studio у себе в Docker: єдиним контейнером або стеком Docker Compose."
keywords:
  - CLI
  - Інфраструктура
  - Власний хостинг
  - Десктопний застосунок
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
    changes: "Додати команду init infra"
author: aymericzip
---

# Команда Intlayer CLI Init Infra

## Опис

`init infra` розгортає Intlayer на вашому комп'ютері: десктопний застосунок або Studio на власному хостингу. Команда завантажує розміщений інсталятор (`https://intlayer.org/install.sh` на macOS / Linux, `https://intlayer.org/install.ps1` на Windows) і запускає його у вашому терміналі, тож запитання та вивід прогресу відображаються без змін.

Команда запитує, як запускати Intlayer, і дозволяє пропустити цей крок:

- **Десктопний застосунок**: завантажує нативну панель керування для вашої ОС та процесора, потім відкриває або встановлює її. Вона взаємодіє з бекендом Intlayer Cloud.
- **All-in-one Docker**: панель керування + API + MongoDB + Redis + MinIO в одному контейнері з одним томом. Записує згенеровані секрети в `./intlayer.env` і завантажує `intlayer/cms-all`.
- **Docker Compose**: один контейнер на сервіс для масштабованого власного хостингу. Записує `docker-compose.yml` та `.env` у `./intlayer/` і завантажує образи.

CLI запускає розміщений інсталятор замість повторної реалізації його кроків, тому `npx intlayer init infra` та `curl -fsSL https://intlayer.org/install.sh | sh` виконують те саме встановлення.

## Використання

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

Цей самий крок пропонується в інтерактивному списку `npx intlayer init --interactive` у пункті **Інфраструктура (десктопний застосунок / власний хостинг)**.

## Опції

- `-m, --mode <mode>` - Необов'язково, але потрібно без термінала. Пропускає меню: `desktop`, `docker` (all-in-one) або `compose`. За будь-якого іншого значення команда завершується з помилкою, що перелічує ці режими.

## Приклади

### Інтерактивний вибір режиму

```bash
npx intlayer init infra
```

### Встановлення десктопного застосунку

```bash
npx intlayer init infra --mode desktop
```

### Власний хостинг з all-in-one контейнером

```bash
npx intlayer init infra --mode docker
```

### Власний хостинг з Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Приклад виводу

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

Якщо вказано домен (наприклад, `example.org`), інсталятор пропонує `https://studio.example.org` для панелі керування та `https://back.example.org` для API і записує їх у файл середовища. Опублікований образ панелі працює лише на `localhost`, тому далі потрібно зібрати образ із репозиторію.

- [Власний домен](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md#custom-domain)

## Налаштування інсталятора

CLI передає інсталятору ці змінні середовища. Задайте їх перед запуском команди:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Змінна                    | За замовчуванням          | Застосовується до | Опис                                                                     |
| ------------------------- | ------------------------- | ----------------- | ------------------------------------------------------------------------ |
| `INTLAYER_MODE`           | _(запитується)_           | всі               | `desktop`, `docker` або `compose`, при прямому запуску (в CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop           | Куди зберігається інсталятор застосунку                                  |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker            | Образ all-in-one для завантаження                                        |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker            | Куди записувати файл середовища                                          |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker            | Назва контейнера                                                         |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker            | Іменований том, змонтований у `/data`                                    |
| `INTLAYER_APP_PORT`       | `3000`                    | docker            | Порт хоста для панелі керування                                          |
| `INTLAYER_API_PORT`       | `3100`                    | docker            | Порт хоста для API                                                       |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker            | Порт хоста для консолі MinIO                                             |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose           | Куди записуються `docker-compose.yml` та `.env`                          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | обидва            | Git-посилання, з якого завантажуються compose-файл та шаблон env         |

> Змінні портів змінюють лише сторону **хоста**. В опублікованих образах `http://localhost:3000` та `http://localhost:3100` скомпільовані в бандл панелі керування, тому залишайте значення за замовчуванням, якщо не збираєте власні образи.

- [посібник із власного хостингу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md#limitations)

## Вимоги

- **Десктопний застосунок** потребує [Node.js](https://nodejs.org): застосунок містить сервер панелі керування та запускає його за допомогою системного бінарного файлу `node`.
- **Режими Docker** потребують [Docker](https://docs.docker.com/get-docker/) (Docker Desktop із бекендом WSL 2 на Windows). Для режиму Compose також потрібен плагін `docker compose`.

## Примітки

- Повторний запуск безпечний і слугує оновленням: інсталятор не перезаписує наявний файл середовища, завантажує найновіші образи та зберігає ваші секрети.
- Інсталятор завантажується в тимчасовий каталог і видаляється після завершення незалежно від результату.
- Команда завершується з кодом інсталятора. Якщо завантаження не вдалося, CLI виводить команду `curl … | sh` (або `irm … | iex`) для прямого запуску інсталятора.
- Режимам Docker потрібен поштовий сервіс для надсилання листів для входу. Інсталятор запитує про нього. Якщо пропустити запитання або запустити без термінала (тоді всі запитання пропускаються), налаштуйте Resend або SMTP у згенерованому файлі середовища: див. [Глобальний поштовий сервіс](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md#global-mailer).

## Пов'язані посилання

- [Посібник із власного хостингу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/self_hosting.md)
- [Ініціалізація Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
