---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: адаптер сумісності для next-i18next"
description: "Збережіть код на next-i18next і обслуговуйте його через Intlayer: встановіть @intlayer/next-i18next, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Описано визначення мови в `getT` на Next.js 14 і 15, а також build-callers для `getT`, `useT` і `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: адаптер сумісності для next-i18next

Для повного та детального покрокового посібника, будь ласка, див. наш [Посібник з міграції next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-i18next_to_intlayer.md).

- [Посібник з міграції next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-i18next_to_intlayer.md)

Адаптер охоплює і Pages Router, і App Router, а ваш код `next-i18next` залишається без змін.

## Що робити

Для початку виконайте:

```bash
npx intlayer init --interactive
```

Це створює необхідний файл конфігурації Intlayer. Щоб інтегрувати Intlayer в фоновому режимі, оновіть ваш `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Що він робить під капотом

`createNextI18n` поєднує нативну поведінку Next.js разом з основним плагіном `next-intlayer`, інжектуючи всі необхідні псевдоніми Webpack/Turbopack для `next-i18next`, `react-i18next` та `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` обгортає ваш `App` в `IntlayerProvider`. `serverSideTranslations` не завантажує JSON у props сторінки, оскільки словники компілюються під час збірки: він лише повертає структуру `_nextI18Next`, яку очікують ваші сторінки.
- **Client hooks:** Негайно делегує до `@intlayer/react-i18next`, збереження всі функції форматування, множин та вкладених просторів імен.
- **`getT` (App Router):** мова береться з опції `lng`, потім з root param `localeParamName`, заголовка `headerName`, cookie `cookieName`, локалі, яку визначає `next-intlayer` (заголовок `x-intlayer-locale`, cookie локалі, `Accept-Language`), і наостанок з `fallbackLng`. Плагін вмикає root params лише там, де Next.js надає `next/root-params`: у Next.js 16 або в Next.js 15 з `experimental.rootParams` / `cacheComponents`. У Next.js 14, а також у 15 без цього прапорця, `getT` ніколи не імпортує цей модуль, тож збірці не потрібні обхідні шляхи: передайте `lng` або дозвольте proxy встановити заголовок локалі.
- **Оптимізація збірки:** збірка знає `getT`, `useT` і `<Trans>` з `next-i18next/server` і `next-i18next/client` та зберігає й скорочує їхні словники так само, як для `useIntlayer`.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Поширені запитання

<FAQ>

<Question title="Чи потрібні ще `public/locales` і `next-i18next.config.js` з Intlayer?">

Можна залишити обидва. [Правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "i18next"` читає JSON-файли з `public/locales` під час збирання. Плагін зчитує `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` та `interpolation.escapeValue` з `next-i18next.config.js` і вбудовує їх, тож ваші сторінки зберігають ці налаштування.

</Question>

<Question title="Як змінити мову в App Router з `@intlayer/next-i18next`?">

Використовуйте `useChangeLanguage` з `next-i18next/client`, як і раніше. Він записує мовну cookie (`i18next` за замовчуванням), перемикає мову на клієнті та викликає `router.refresh()`, щоб Server Components відрендерилися заново. URL не змінюється.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Чи працює адаптер `next-i18next` з Turbopack і webpack?">

Так. `createNextI18n()` записує aliases для `next-i18next`, `react-i18next` та `i18next` і в `turbopack.resolveAlias`, і у webpack `resolve.alias`, а також додає ці пакети в `transpilePackages`. Pages Router потребує цього останнього кроку, інакше Node завантажив би на сервері оригінальну бібліотеку. Ваша наявна функція `webpack` і далі виконується.

</Question>

</FAQ>
