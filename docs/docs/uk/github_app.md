---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App Intlayer: автоматичні переклади в pull request"
description: "Встановіть GitHub App Intlayer, щоб перекладати відсутній контент у pull request, перевіряти обов'язкові локалі та комітити зміни з Intlayer Studio у ваш репозиторій."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Автоматичний переклад
  - CI/CD
  - Intlayer
  - Локалізація
  - Інструменти розробки
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Початкова історія"
author: aymericzip
---

# GitHub App: автоматичні переклади у ваших pull request

[GitHub App Intlayer](https://github.com/apps/intlayer-i18n) з'єднує ваш репозиторій з Intlayer. Після встановлення застосунок:

- відкриває pull request із workflow, які перекладають і перевіряють ваш контент,
- дозволяє [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) комітити у вибрані вами репозиторії, не залежачи від акаунта GitHub учасника команди.

Білд вашого коду виконується у ваших власних GitHub Actions, а не на серверах Intlayer.

## Налаштування застосунку

<Steps>

<Step number={1} title="Підготуйте репозиторій">

У гілці за замовчуванням має бути файл `intlayer.config`. Якщо його ще немає, виконайте:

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

Застосунок можна встановити й заздалегідь: він відкриє pull request, коли файл з'явиться в гілці за замовчуванням.

</Step>

<Step number={2} title="Встановіть застосунок">

Застосунок встановлюється зі своєї сторінки на GitHub. Ця сторінка не є репозиторієм вихідного коду Intlayer, і нічого не додається ні на ваш комп'ютер, ні до залежностей.

1. Відкрийте [сторінку застосунку Intlayer](https://github.com/apps/intlayer-i18n) і натисніть **Install**.
2. Виберіть свій акаунт або організацію.
3. Виберіть **Only select repositories**, а потім репозиторії, які використовують Intlayer.
4. Натисніть **Install**.

GitHub надає застосунку доступ лише до цих репозиторіїв. Потім застосунок відкриває pull request у кожному з них, де є файл `intlayer.config`.

В організації встановлення, можливо, має схвалити власник.

</Step>

<Step number={3} title="Додайте ключ ШІ">

Workflow перекладу потребує доступу до ШІ. У репозиторії відкрийте **Settings → Secrets and variables → Actions** і додайте один із варіантів:

- `AI_API_KEY`: ключ вашого провайдера ШІ. За замовчуванням використовується OpenAI. Щоб вибрати іншого, змініть `AI_PROVIDER` і `AI_MODEL` в `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: ваш [ключ доступу Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/access_keys.md). Також розкоментуйте відповідні рядки в `intlayer-fill.yml`.

Без ключа крок перекладу пропускається, а workflow залишається зеленим.

</Step>

<Step number={4} title="Змерджіть pull request">

Застосунок відкриває pull request із назвою **ci: add Intlayer workflows**. Перегляньте його та змерджіть. Він додає:

| Файл                                  | Для кожного pull request                                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Перекладає відсутній контент і комітить його в гілку                                                                                                  |
| `.github/workflows/intlayer-test.yml` | Завершується помилкою, коли в [обов'язковій локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md) бракує перекладів |

Команди відповідають вашому менеджеру пакетів і монорепозиторію, якщо він є. Наявні файли не змінюються.

</Step>

<Step number={5} title="Під'єднайте репозиторій до Studio" isOptional={true}>

Виконайте цей крок, щоб Studio комітила свої зміни у ваш репозиторій або запускала пайплайн, коли змінюється контент.

1. Відкрийте [/projects#repository](https://studio.intlayer.org/projects#repository) і натисніть **GitHub**.
2. Виберіть репозиторій. Ваш акаунт GitHub повинен мати доступ на запис.
3. Увімкніть потрібні опції, наприклад **Комітити зміни з Studio у репозиторій**.

<StudioView page="projects#repository" highlight="provider" />

Якщо репозиторій був під'єднаний до встановлення застосунку, від'єднайте його та під'єднайте знову. Після цього Studio використовуватиме застосунок замість вашого акаунта GitHub.

</Step>

</Steps>

## Перевірте, що все працює

Відкрийте pull request, який додає текст лише мовою за замовчуванням. **Intlayer Fill** закомітить відсутні переклади в гілку.

## Дозволи

| Дозвіл            | Доступ          | Для чого потрібен                                                                         |
| ----------------- | --------------- | ----------------------------------------------------------------------------------------- |
| **Contents**      | Читання й запис | Знайти вашу конфігурацію та комітити контент                                              |
| **Pull requests** | Читання й запис | Відкрити pull request із налаштуванням і пропонувати зміни зі Studio, коли гілка захищена |
| **Workflows**     | Читання й запис | Додати файли workflow                                                                     |
| **Metadata**      | Лише читання    | GitHub вимагає його для кожного застосунку                                                |

Щоб змінити вибрані репозиторії або видалити застосунок, відкрийте на GitHub **Settings → Applications → Installed GitHub Apps**. Для організації відкрийте в ній **Settings → GitHub Apps**.

## Поширені запитання

<FAQ>

<Question title="Чому застосунок не відкрив pull request?">

Застосунок нічого не робить, якщо:

- у гілці за замовчуванням немає файлу `intlayer.config`,
- обидва файли workflow вже існують,
- він уже відкривав цей pull request, навіть якщо ви його закрили.

В останньому випадку додайте workflow самостійно командою `npx intlayer init ci`.

</Question>

<Question title="Чи потрібен застосунок, щоб використовувати Intlayer у GitHub Actions?">

Ні. `npx intlayer init ci` створює ті самі workflow. Див. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md).

</Question>

<Question title="Чи працює він із GitLab, Bitbucket або Codeberg?">

Застосунок працює лише з GitHub. Для інших провайдерів використовуйте `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Чому мій pull request чекає на перевірки після додавання перекладів?">

Коміт від **Intlayer Fill** не запускає ваші workflow знову. Якщо для гілки обов'язкові перевірки, запуште в pull request ще один коміт, щоб їх запустити.

</Question>

</FAQ>

## Пов'язана документація

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/CI_CD.md)
- [Проєкти Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/studio/projects.md)
- [Доповнення перекладів через CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)
