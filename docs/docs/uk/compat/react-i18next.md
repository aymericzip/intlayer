---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: адаптер сумісності для react-i18next"
description: "Збережіть код на react-i18next і обслуговуйте його через Intlayer: встановіть @intlayer/react-i18next, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: адаптер сумісності для react-i18next

Для повного та детального покрокового посібника дивіться наш повний [Посібник міграції з react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-i18next_to_intlayer.md).

- [Посібник міграції з react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-i18next_to_intlayer.md)

Використання адаптера сумісності Intlayer дозволяє вам перейти з `react-i18next` без будь-яких змін у імпортах вихідного коду.

## Що робити

Щоб ініціалізувати проект, виконайте:

```bash
npx intlayer init --interactive
```

Під час ініціалізації Intlayer встановить `@intlayer/react-i18next` і створить `intlayer.config.ts`. У вашому bundler (наприклад, Vite) застосуйте плагін Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

В Astro використовуйте інтеграцію з `astro-intlayer/compat`. Вона замінює `intlayer()` і Vite-плагін, а імпорти `react-i18next` залишаються без змін:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Що воно робить під капотом

`reactI18next()` обгортає основний плагін `vite-intlayer` і вводить alias'и розділення для `react-i18next` та `i18next`, перенаправляючи їх на `@intlayer/react-i18next` та `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Переписані на нативних хуках Intlayer, з автодоповненням TypeScript для ключів словника. Підтримують простори імен (наприклад `t('namespace:key')`) та `fallbackNS`, заданий на екземплярі i18next, зареєстрованому через `initReactI18next`. Ключі з просторів імен, оголошених у `CustomTypeOptions['fallbackNS']` i18next, також проходять перевірку типів. Інтерпольовані значення не екрануються як HTML, оскільки React сам екранує відрендерений текст.
- **Множини & Контекст:** Обробляє pluralization на основі суфіксів в i18next (`key_one`, `key_other`) з використанням нативного `Intl.PluralRules` та суфіксів контексту (`key_male`).
- **Компонент `<Trans>`:** реалізований заново з підтримкою пропса `components`, форм об'єкта та масиву і нумерованих тегів `<1>...</1>`, що напряму відображаються на ваші React-вузли, включно з вкладеними тегами (`<1>a <1>b</1></1>`). Без `defaults` дочірні елементи слугують повідомленням за замовчуванням, а за відсутності `i18nKey` і ключем. Значення, передані у `values`, рендеряться як текст: розмітка у значенні ніколи не стає елементом, як і в react-i18next.
- **Екземпляр `i18n`:** розв'язує ключі безпосередньо з Intlayer без завантаження великих JSON-файлів, що значно зменшує bundle. Мова екземпляра, зареєстрованого через `initReactI18next` або переданого в `I18nextProvider`, керує компонентами: `init({ lng })` та `i18n.changeLanguage()` перемикають локаль, а локаль провайдера Intlayer (маршрутизація, сховище) синхронізується з нею.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити `initReactI18next` і `I18nextProvider` з Intlayer?">

Так. Мова інстансу, зареєстрованого через `initReactI18next` або переданого в `I18nextProvider`, керує вашими компонентами, а `i18n.changeLanguage()` перемикає локаль. Provider Intlayer синхронізується з нею. Приберіть опцію `resources` та її JSON-імпорти: адаптер їх ігнорує й читає скомпільовані словники.

</Question>

<Question title="Чому перекладене значення не проходить HTML-екранування з `useTranslation`?">

`useTranslation` і `<Trans>` не екранують інтерпольовані значення, бо React уже екранує текст, який рендерить, тож подвійне екранування показало б на екрані сутності на кшталт `&amp;`. Значення, передані в `<Trans>` через `values`, також рендеряться як текст, тому розмітка всередині значення від користувача ніколи не стає елементом.

</Question>

<Question title="Чи потрібен власний Vite alias для `react-i18next` та `i18next`?">

Ні. `reactI18next()` з `@intlayer/react-i18next/plugin` додає обидва aliases і запускає збирання Intlayer, тож ваші імпорти залишаються як є. TypeScript не враховує alias bundler: імпортуйте з `@intlayer/react-i18next` там, де потрібно, щоб ключі перевірялися за вашими словниками.

</Question>

</FAQ>
