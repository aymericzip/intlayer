---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App Intlayer: автоматические переводы в pull request"
description: "Установите GitHub App Intlayer, чтобы переводить недостающий контент в pull request, проверять обязательные локали и коммитить изменения из Intlayer Studio в ваш репозиторий."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Автоматический перевод
  - CI/CD
  - Intlayer
  - Локализация
  - Инструменты разработки
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Начальная история"
author: aymericzip
---

# GitHub App: автоматические переводы в ваших pull request

[GitHub App Intlayer](https://github.com/apps/intlayer-i18n) связывает ваш репозиторий с Intlayer. После установки приложение:

- открывает pull request с workflow, которые переводят и проверяют ваш контент,
- позволяет [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) коммитить в выбранные вами репозитории, не завися от аккаунта GitHub участника команды.

Билд вашего кода выполняется в ваших собственных GitHub Actions, а не на серверах Intlayer.

## Настройка приложения

<Steps>

<Step number={1} title="Подготовьте репозиторий">

В ветке по умолчанию должен быть файл `intlayer.config`. Если его ещё нет, выполните:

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

Приложение можно установить и заранее: оно откроет pull request, когда файл появится в ветке по умолчанию.

</Step>

<Step number={2} title="Установите приложение">

Приложение устанавливается со своей страницы на GitHub. Эта страница не является репозиторием исходного кода Intlayer, и ничего не добавляется ни на ваш компьютер, ни в зависимости.

1. Откройте [страницу приложения Intlayer](https://github.com/apps/intlayer-i18n) и нажмите **Install**.
2. Выберите свой аккаунт или организацию.
3. Выберите **Only select repositories**, затем репозитории, в которых используется Intlayer.
4. Нажмите **Install**.

GitHub даёт приложению доступ только к этим репозиториям. Затем приложение открывает pull request в каждом из них, где есть файл `intlayer.config`.

В организации установку, возможно, должен будет одобрить владелец.

</Step>

<Step number={3} title="Добавьте ключ ИИ">

Workflow перевода нужен доступ к ИИ. В репозитории откройте **Settings → Secrets and variables → Actions** и добавьте один из вариантов:

- `AI_API_KEY`: ключ вашего провайдера ИИ. По умолчанию используется OpenAI. Чтобы выбрать другого, измените `AI_PROVIDER` и `AI_MODEL` в `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: ваш [ключ доступа Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/access_keys.md). Также раскомментируйте соответствующие строки в `intlayer-fill.yml`.

Без ключа шаг перевода пропускается, а workflow остаётся зелёным.

</Step>

<Step number={4} title="Смержите pull request">

Приложение открывает pull request с названием **ci: add Intlayer workflows**. Проверьте его и смержите. Он добавляет:

| Файл                                  | При каждом pull request                                                                                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/intlayer-fill.yml` | Переводит недостающий контент и коммитит его в ветку                                                                                                   |
| `.github/workflows/intlayer-test.yml` | Завершается ошибкой, если в [обязательной локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md) не хватает переводов |

Команды соответствуют вашему менеджеру пакетов и монорепозиторию, если он есть. Уже существующие файлы не изменяются.

</Step>

<Step number={5} title="Подключите репозиторий к Studio" isOptional={true}>

Выполните этот шаг, чтобы Studio коммитила свои изменения в ваш репозиторий или запускала пайплайн при изменении контента.

1. Откройте [/projects#repository](https://studio.intlayer.org/projects#repository) и нажмите **GitHub**.
2. Выберите репозиторий. Вашему аккаунту GitHub нужен доступ на запись.
3. Включите нужные опции, например **Коммитить изменения из Studio в репозиторий**.

<StudioView page="projects#repository" highlight="provider" />

Если репозиторий был подключён до установки приложения, отключите его и подключите снова. После этого Studio будет использовать приложение вместо вашего аккаунта GitHub.

</Step>

</Steps>

## Проверьте, что всё работает

Откройте pull request, который добавляет текст только на языке по умолчанию. **Intlayer Fill** закоммитит недостающие переводы в ветку.

## Разрешения

| Разрешение        | Доступ          | Для чего нужно                                                                           |
| ----------------- | --------------- | ---------------------------------------------------------------------------------------- |
| **Contents**      | Чтение и запись | Найти вашу конфигурацию и коммитить контент                                              |
| **Pull requests** | Чтение и запись | Открыть pull request с настройкой и предлагать изменения из Studio, когда ветка защищена |
| **Workflows**     | Чтение и запись | Добавить файлы workflow                                                                  |
| **Metadata**      | Только чтение   | GitHub требует его для каждого приложения                                                |

Чтобы изменить выбранные репозитории или удалить приложение, откройте на GitHub **Settings → Applications → Installed GitHub Apps**. Для организации откройте в ней **Settings → GitHub Apps**.

## Часто задаваемые вопросы

<FAQ>

<Question title="Почему приложение не открыло pull request?">

Приложение ничего не делает, если:

- в ветке по умолчанию нет файла `intlayer.config`,
- оба файла workflow уже существуют,
- оно уже открывало этот pull request, даже если вы его закрыли.

В последнем случае добавьте workflow сами командой `npx intlayer init ci`.

</Question>

<Question title="Нужно ли приложение, чтобы использовать Intlayer в GitHub Actions?">

Нет. `npx intlayer init ci` создаёт те же workflow. См. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md).

</Question>

<Question title="Работает ли оно с GitLab, Bitbucket или Codeberg?">

Приложение работает только с GitHub. Для других провайдеров используйте `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Почему мой pull request ждёт проверок после добавления переводов?">

Коммит от **Intlayer Fill** не запускает ваши workflow заново. Если для ветки обязательны проверки, запушьте в pull request ещё один коммит, чтобы их запустить.

</Question>

</FAQ>

## Связанная документация

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/CI_CD.md)
- [Проекты Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/projects.md)
- [Дополнение переводов через CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)
