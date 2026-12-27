---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Интеграция Intlayer с CI/CD для переводов"
description: Узнайте, как интегрировать Intlayer в ваш CI/CD конвейер для автоматизированного управления контентом и развертывания.
keywords:
  - CI/CD
  - Непрерывная интеграция
  - Непрерывное развертывание
  - Автоматизация
  - Интернационализация
  - Документация
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Автоматическая генерация переводов в CI/CD конвейере

Intlayer позволяет автоматически генерировать переводы для ваших файлов декларации контента. Существует несколько способов достичь этого в зависимости от вашего рабочего процесса.

## Содержание

<TOC/>

## В вашем CI-пайплайне

`intlayer init ci` создаёт две задачи, которые запускаются для каждого pull или merge request:

- **fill** переводит недостающий контент pull request с помощью ИИ и коммитит его в ветку.
- **test** завершается ошибкой, если для обязательных локалей не хватает переводов.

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

На GitHub эти файлы может предложить в pull request и [GitHub App Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/github_app.md).

Провайдер определяется по remote `origin`. Задать его можно через `--provider <github|gitlab|bitbucket|codeberg>`.

| Провайдер                      | Файлы                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------ |
| GitHub Actions                 | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, включая self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, подключается из `.gitlab-ci.yml`             |
| Bitbucket Pipelines            | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)     | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Существующий `.gitlab-ci.yml` или `bitbucket-pipelines.yml` никогда не изменяется: команда выводит строки, которые нужно добавить.

### Дайте пайплайну доступ к ИИ

Добавьте один из вариантов в секреты или переменные репозитория:

- `AI_API_KEY`: ваш собственный ключ ИИ-провайдера. `AI_PROVIDER` и `AI_MODEL` выбирают модель.
- `INTLAYER_CLIENT_ID` и `INTLAYER_CLIENT_SECRET`: ваш [ключ доступа Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/studio/access_keys.md). На GitHub и Codeberg также раскомментируйте эти строки в workflow.

Где их добавить:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Оставьте «Protect variable» неотмеченным.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Разрешите GitLab отправлять переводы

Задаче GitLab нужно право на push. Разрешите Git push-запросы в Settings → CI/CD → Job token permissions или добавьте переменную `INTLAYER_GIT_TOKEN` с токеном доступа проекта с областью `write_repository`.

### Код компонентов как контекст

Задача выполняется в checkout вашего кода, поэтому `intlayer fill` отправляет ИИ исходный код компонентов, извлечённых [компилятором](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md), так же как локально. Достаточно изменить компонент, чтобы был выбран его словарь. Добавьте `--no-component-context` к команде, чтобы отключить это.

> В монорепозитории `--ci` выполняет каждую команду во всех проектах Intlayer репозитория.

> `--git-diff` выбирает только контент, изменённый относительно целевой ветки, заданной через `--git-diff-base` (по умолчанию `origin/main`).

- [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

## Использование Studio

С Intlayer вы можете использовать рабочий процесс, при котором локально объявляется только одна локаль, а все переводы управляются удаленно через Studio. Это позволяет полностью отделить контент и переводы от кодовой базы, обеспечивая большую гибкость для редакторов контента и позволяя горячую перезагрузку контента (нет необходимости пересобирать приложение для применения изменений).

<StudioView page="translate" />

### Пример конфигурации

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Необязательные локали будут управляться удалённо
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Учётные данные Studio, если вы используете Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Помогает получать согласованные переводы
  },
};

export default config;
```

Чтобы узнать больше о Studio, обратитесь к [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

## Использование Husky

Вы можете интегрировать генерацию переводов в ваш локальный Git-рабочий процесс с помощью [Husky](https://typicode.github.io/husky/).

### Пример конфигурации

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Необязательные локали будут управляться удалённо
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Помогает получать согласованные переводы
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Чтобы словари были актуальны
npx intlayer fill --unpushed --mode complete    # Заполняет только недостающий контент, не обновляя существующий
```

> Для получения дополнительной информации о командах Intlayer CLI и их использовании обратитесь к [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

- [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

> Если у вас несколько приложений в репозитории, использующих отдельные экземпляры intlayer, вы можете использовать аргумент `--base-dir` следующим образом:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Почему проверка Intlayer test всё ещё красная после того, как fill закоммитил переводы?">

В GitHub Actions воркфлоу fill и test запускаются на pull request одновременно, поэтому job test проверяет коммит, который существовал до переводов. Сообщение коммита бота содержит `[skip ci]`, так что новый запуск не стартует. Перезапустите job test после того, как fill сделает push, или запушьте в ветку ещё один коммит.

</Question>

<Question title="Почему воркфлоу Intlayer fill не запускается на pull request из форков?">

Сгенерированный воркфлоу GitHub намеренно пропускает форки: pull request из форка не имеет доступа к секретам репозитория и не может получить push от job. Воркфлоу test не требует ключа ИИ. Чтобы перевести контент контрибьютора, выполните `intlayer fill` самостоятельно в ветке основного репозитория.

</Question>

<Question title="Переводит ли CI job весь проект на каждом pull request?">

Нет. Сгенерированная команда - `intlayer fill --git-diff --mode complete`, сравнение идёт с целевой веткой. Она выбирает контент, изменённый в pull request, и заполняет недостающие переводы, не переписывая существующие. Остальные фильтры описаны в [команде fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md).

</Question>

</FAQ>
