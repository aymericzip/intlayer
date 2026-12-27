---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: адаптер сумісності для next-intl"
description: "Збережіть код на next-intl і обслуговуйте його через Intlayer: встановіть @intlayer/next-intl, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: адаптер сумісності для next-intl

Для повного та детального покрокового посібника, будь ласка, см. наш повний [посібник з міграції next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md).

- [посібник з міграції next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)

Перехід з `next-intl` на Intlayer зберігає маршрутизацію та синтаксис вашої програми.

## Що робити

Виконайте наступну команду у вашому репозиторії:

```bash
npx intlayer init --interactive
```

Це створить файл `intlayer.config.ts`. У вашому `next.config.ts` використовуйте обгортку плагіна, щоб безперешкодно вприскити `next-intl` aliases до `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Що це робить під капотом

Обгортка bundler перенаправляє `next-intl`, `/server`, `/routing`, `/navigation` та `/middleware` на `@intlayer/next-intl`, тому `Link`, `redirect` і `usePathname` теж беруться з адаптера. Імпорти, залишені як `next-intl`, зберігають його типи: перейменуйте їх на `@intlayer/next-intl`, щоб типізувати ключі за вашими словниками.

- **ICU runtime:** Форми множини (`=0`, `one`, `other`), select/selectordinal, `#` та форматовані аргументи (`{ts, date, long}`) працюють: правило контенту перетворює їх під час збірки, а адаптер обчислює.
- **`useTranslations()` & `getTranslations()`:** Без namespace перший сегмент ключа визначає словник. Вкладений namespace (`about.counter`) розділяється на словник і префікс ключа.
- **Rich formatting:** `t.rich()` повертає вузли React, а `t.markup()` рядок, в обох випадках із розмітки `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` та інші форматери використовують нативний `Intl`. Іменовані формати читаються з `formats`, переданих у `createFormatter`, а не з конфігурації next-intl.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Поширені запитання

<FAQ>

<Question title="Чи працює middleware next-intl з Intlayer?">

Так. `createMiddleware` з адаптера запускає proxy Intlayer і також записує cookie `NEXT_LOCALE`. Аргумент `routing` приймається, але ігнорується: локалі, локаль за замовчуванням і режим URL беруться з `intlayer.config.ts`, тому оголошуйте їх там. Якщо ви задаєте власний `routing.storage`, він замінює значення `NEXT_LOCALE` за замовчуванням із плагіна.

</Question>

<Question title="Чи можна залишити файли `messages/en.json` від next-intl?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "next-intl"`, яке парсить ICU-плейсхолдери, як-от `{count, plural, one {# item} other {# items}}`. Коли на локаль припадає один файл, кожен ключ верхнього рівня це простір імен.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Чому після міграції з next-intl мої ключі `useTranslations` не перевіряються за типами?">

Плагін робить alias `next-intl` на `@intlayer/next-intl` лише під час збирання, а TypeScript не враховує aliases bundler. Файл, який досі імпортує з `next-intl`, зберігає оригінальні типи. Змініть імпорт на `@intlayer/next-intl` (або `@intlayer/next-intl/server`), щоб простори імен і ключі перевірялися за вашими словниками Intlayer.

</Question>

</FAQ>
