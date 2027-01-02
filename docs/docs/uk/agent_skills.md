---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Agent Skills для ШІ-агентів розробки"
description: "Дайте своєму ШІ-агенту навички Intlayer: посібники з налаштування контенту, метаданих, sitemap і server actions."
keywords:
  - Intlayer
  - Agent Skills
  - AI-агент
  - Інтернаціоналізація
  - Документація
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Ініціалізація"
author: aymericzip
---

# Agent Skills

## Налаштування

### Використання CLI

`intlayer init skills` - найпростіший спосіб налаштувати Agent Skills. Команда визначає ваше середовище й встановлює конфігураційні файли, потрібні вашим платформам.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Використання Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### Використання розширення VS Code

1. Відкрийте палітру команд (Ctrl+Shift+P або Cmd+Shift+P).
2. Введіть `Intlayer: Setup AI Agent Skills`
3. Виберіть платформу, яку ви використовуєте (наприклад, `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` тощо).
4. Виберіть Agent Skills, які ви хочете встановити (наприклад, `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Натисніть Enter.

## Список Agent Skills

**intlayer-config**

- Знайомить агента з налаштуваннями i18n вашого проєкту, щоб він точно налаштовував локалі, патерни маршрутизації та стратегії відкату.

**intlayer-cli**

- Дозволяє агенту самостійно керувати перекладами з командного рядка: перевіряти відсутні переклади, збирати словники та синхронізувати контент.

**intlayer-angular**

- Навчає агента впроваджувати реактивні патерни i18n та сигнали за найкращими практиками Angular.

**intlayer-astro**

- Охоплює серверні переклади та патерни локалізованої маршрутизації, характерні для Astro.

**intlayer-content**

- Навчає агента створювати багаті, динамічні, локалізовані словники з вузлами контенту: плюралізація, умови, markdown.

**intlayer-next-js**

- Охоплює i18n у серверних і клієнтських компонентах Next.js, з SEO-оптимізацією та локалізованою маршрутизацією.

**intlayer-react**

- Охоплює декларативні компоненти та хуки i18n у будь-якому середовищі на базі React.

**intlayer-preact**

- Навчає агента писати легковажні локалізовані компоненти Preact з хуком `useIntlayer`.

**intlayer-solid**

- Використовує дрібнозернисту реактивність SolidJS для продуктивного локалізованого контенту.

**intlayer-svelte**

- Навчає агента використовувати stores Svelte та ідіоматичний синтаксис для реактивного типобезпечного локалізованого контенту в застосунках Svelte і SvelteKit.

**intlayer-remote-content**

- Дозволяє агенту інтегрувати віддалений контент і керувати ним, зокрема live-синхронізацією та віддаленим перекладом через Intlayer Studio.

**intlayer-usage**

- Навчає агента найефективнішій структурі проєкту та робочим процесам оголошення контенту для i18n.

**intlayer-vue**

- Охоплює патерни Vue, зокрема Composables та підтримку Nuxt, для локалізованих вебзастосунків.

**intlayer-compiler**

- Агент пише перекладні рядки прямо у вашому коді: контент витягується автоматично, без ручних файлів словників.

**intlayer-bundle-optimization**

- Навчає агента зменшувати розмір бандла, видаляючи невикористані поля словників за допомогою `build.purge`, скорочуючи ключі за допомогою `build.minify` і вибираючи спосіб завантаження словників через `importMode`.

**intlayer-dynamic-dictionaries**

- Навчає агента об’єднувати кілька файлів контенту під одним ключем словника й вибирати в `useIntlayer` елемент колекції через `item` або варіант контенту через `variant`.

**intlayer-lit**

- Навчає агента перекладати вебкомпоненти Lit за допомогою ReactiveControllers `useIntlayer` та `useLocale`.

**intlayer-vanilla**

- Дозволяє агенту локалізувати сторінки на чистому JavaScript / TypeScript за допомогою `vanilla-intlayer`, з бандлером або без нього.

**intlayer-remix**

- Надає агенту middleware маршрутизатора Remix 3 та хуки `useIntlayer` / `useLocale`, прив'язані до запиту.

**intlayer-backend**

- Дає агенту змогу перекладати відповіді сервера в Express, Fastify, Hono, NestJS, AdonisJS та Elysia за допомогою єдиного спільного шаблону middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Дозволяє агенту налаштувати інструменти Intlayer навколо вашого коду: правила ESLint для захардкоджених рядків, Language Server, розширення VS Code та Chrome, MCP-сервер і перевірки перекладів у CI/CD.

**intlayer-markdown**

- Навчає агента оголошувати Markdown-контент (`md()`, файли `.content.md`, зовнішні файли) та рендерити його за допомогою MDX-компонентів, глобального `MarkdownProvider`, Suspense і парсингу на стороні сервера.

**intlayer-compat**

- Проводить агента через міграцію з i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n або Lingui за допомогою адаптерів сумісності, які зберігають оригінальний API, тож виклики перекладу не потрібно переписувати.

**intlayer-database**

- Навчає агента оголошувати багатомовні таблиці за допомогою Zod, читати й записувати дані через `@intlayer/db`, налаштовувати переклад за допомогою Auto Fill і дозволяти користувачам редагувати власні записи в браузері.

**intlayer-analytics**

- Навчає агента відстежувати перегляди сторінок і покази контенту за допомогою `@intlayer/analytics`, відстежувати цілі через `useTracker` та читати результати A/B-тестів для кожного варіанта.

**intlayer-feature-flags**

- Навчає агента оголошувати типізовані прапорці функцій у `intlayer.config.ts`, читати їхні значення за допомогою `useFlag` або `getFlag` у будь-якому фреймворку й змінювати їх із Studio через Live Content без повторної збірки.

**intlayer-ab-testing**

- Навчає агента проводити A/B-тест контенту або коду: оголошувати експеримент, писати по варіанту на групу, вибирати аудиторію, відстежувати цілі та завершувати тест.

**intlayer-live-content**

- Навчає агента налаштовувати, розгортати та налагоджувати `intlayer live`, щоб зміни зі Studio потрапляли до запущеного застосунку без повторної збірки.

## Поширені запитання

<FAQ>

<Question title="Які AI-агенти для кодування можуть використовувати Intlayer Agent Skills?">

`intlayer init skills` підтримує Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro та інші. За можливості команда сама визначає вашу платформу. Інакше вкажіть її вручну:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Куди встановлюються Intlayer skills у моєму проєкті?">

Кожен skill це тека з файлом `SKILL.md`, розміщена в директорії skills вашого агента: `.claude/skills` для Claude Code, `.cursor/skills` для Cursor, `.windsurf/skills` для Windsurf, `.github/skills` для GitHub Copilot. Закомітьте їх, якщо хочете, щоб агенти вашої команди дотримувалися тих самих інструкцій.

</Question>

<Question title="Як оновити Intlayer Agent Skills після оновлення Intlayer?">

Виконайте `npx intlayer upgrade`. Разом із міграцією пакетів і конфігурації команда оновлює Intlayer skills, уже встановлені в проєкті та його workspaces. Можна також ще раз запустити `npx intlayer init skills`, щоб додати skills, які ви не обрали першого разу. Див. [команду upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/upgrade.md).

</Question>

</FAQ>
