---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Інтеграція Intlayer з CI/CD для перекладів"
description: "Дізнайтеся, як інтегрувати Intlayer у ваш CI/CD конвеєр для автоматизованого керування контентом та розгортання."
keywords:
  - CI/CD
  - Безперервна інтеграція
  - Безперервне розгортання
  - Автоматизація
  - Інтернаціоналізація
  - Документація
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Автоматичне генерування перекладів у CI/CD конвеєрі

Intlayer дозволяє автоматично створювати переклади для ваших файлів декларації контенту. Існує кілька способів досягти цього залежно від вашого робочого процесу.

## Зміст

<TOC/>

## Використання Studio

З Intlayer ви можете використовувати робочий процес, у якому локально оголошується лише одна локаль, тоді як усі переклади керуються віддалено через Studio. Це дозволяє повністю відокремити вміст і переклади від codebase, надаючи редакторам вмісту більше гнучкості та забезпечуючи Live Content (немає потреби перебудовувати застосунок, щоб застосувати зміни).

<StudioView page="translate" />

### Приклад конфігурації

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Необов'язкові локалі керуватимуться віддалено
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Облікові дані Studio, якщо ви використовуєте Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Допомагає отримувати узгоджені переклади
  },
};

export default config;
```

Щоб дізнатися більше про Studio, зверніться до [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

## Використання Husky

Ви можете інтегрувати генерацію перекладів у ваш локальний Git-воркфлоу за допомогою [Husky](https://typicode.github.io/husky/).

### Приклад конфігурації

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Необов'язкові локалі керуватимуться віддалено
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Допомагає отримувати узгоджені переклади
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Щоб словники були актуальними
npx intlayer fill --unpushed --mode complete    # Заповнює лише відсутній контент, не оновлюючи наявний
```

> Для отримання додаткової інформації про команди Intlayer CLI та їх використання зверніться до [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

- [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

> Якщо у вашому репозиторії є кілька застосунків, які використовують окремі екземпляри intlayer, ви можете використати аргумент `--base-dir` таким чином:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## У вашому CI-пайплайні

`intlayer init ci` створює дві задачі, які запускаються для кожного pull або merge request:

- **fill** перекладає відсутній контент pull request за допомогою ШІ та комітить його в гілку.
- **test** завершується помилкою, якщо для обов'язкових локалей бракує перекладів.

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

На GitHub ці файли може запропонувати в pull request і [GitHub App Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/github_app.md).

Провайдер визначається за remote `origin`. Задати його можна через `--provider <github|gitlab|bitbucket|codeberg>`.

| Провайдер                      | Файли                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------ |
| GitHub Actions                 | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, зокрема self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, підключається з `.gitlab-ci.yml`             |
| Bitbucket Pipelines            | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)     | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Наявний `.gitlab-ci.yml` або `bitbucket-pipelines.yml` ніколи не змінюється: команда виводить рядки, які треба додати.

### Надайте пайплайну доступ до ШІ

Додайте один із варіантів до секретів або змінних репозиторію:

- `AI_API_KEY`: ваш власний ключ ШІ-провайдера. `AI_PROVIDER` і `AI_MODEL` вибирають модель.
- `INTLAYER_CLIENT_ID` і `INTLAYER_CLIENT_SECRET`: ваш [ключ доступу Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/access_keys.md). На GitHub і Codeberg також розкоментуйте ці рядки у workflow.

Де їх додати:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Залиште «Protect variable» невідміченим.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Дозвольте GitLab надсилати переклади

Задачі GitLab потрібне право на push. Дозвольте Git push-запити в Settings → CI/CD → Job token permissions або додайте змінну `INTLAYER_GIT_TOKEN` з токеном доступу проєкту з областю `write_repository`.

### Код компонентів як контекст

Задача виконується в checkout вашого коду, тому `intlayer fill` надсилає ШІ вихідний код компонентів, видобутих [компілятором](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), так само як локально. Досить змінити компонент, щоб було вибрано його словник. Додайте `--no-component-context` до команди, щоб вимкнути це.

> У монорепозиторії `--ci` виконує кожну команду в усіх проєктах Intlayer репозиторію.

> `--git-diff` вибирає лише контент, змінений відносно цільової гілки, заданої через `--git-diff-base` (за замовчуванням `origin/main`).

- [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

## Поширені запитання

<FAQ>

<Question title="Чому перевірка Intlayer test досі червона після того, як fill job закомітив переклади?">

У GitHub Actions workflow fill і test запускаються на pull request одночасно, тому test job перевіряє коміт, який існував ще до перекладів. Повідомлення коміту від бота містить `[skip ci]`, тож новий запуск не стартує. Перезапустіть test job після того, як fill зробить push, або відправте в гілку ще один коміт.

</Question>

<Question title="Чому Intlayer fill workflow не запускається на pull request з форків?">

Згенерований GitHub workflow навмисно пропускає форки: pull request з форка не має доступу до секретів вашого репозиторію і не може отримати push від job. Test workflow не потребує AI-ключа. Щоб перекласти контент контриб'ютора, запустіть `intlayer fill` самостійно на гілці основного репозиторію.

</Question>

<Question title="Чи перекладає CI job увесь проєкт на кожен pull request?">

Ні. Згенерована команда це `intlayer fill --git-diff --mode complete` з порівнянням із цільовою гілкою. Вона вибирає контент, змінений у pull request, і заповнює відсутні переклади, не переписуючи наявні. Інші фільтри описані в [команді fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md).

</Question>

</FAQ>
