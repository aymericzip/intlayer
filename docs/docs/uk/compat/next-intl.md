---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: адаптер сумісності для next-intl

Для повного та детального покрокового посібника, будь ласка, см. наш повний [посібник з міграції next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md).

- [посібник з міграції next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)

Переміщення з `next-intl` на Intlayer дозволяє вам повністю зберегти маршрутизацію та синтаксис вашої програми без змін.

## Що робити

Виконайте наступну команду у вашому репозиторії:

```bash
npx intlayer init --interactive
```

Це створить файл `intlayer.config.ts`. У вашому `next.config.ts` використовуйте обгортку плагіна, щоб безперешкодно вприскити `next-intl` aliases до `@intlayer/next-intl`.

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## Що це робить під капотом

Обгортка bundler перенаправляє `next-intl`, `/server`, `/routing`, `/navigation` та `/middleware` на `@intlayer/next-intl`, тому `Link`, `redirect` і `usePathname` теж беруться з адаптера.

Під капотом:

- **ICU runtime:** Множини (`=0`, `one`, `other`), select/selectordinal, аргументи `#` та форматовані аргументи (`{ts, date, long}`) працюють правильно за допомогою спільного резолвера `resolveMessage(..., 'icu')`.
- **`useTranslations()` & `getTranslations()`:** Виклики без області видимості витягують перший сегмент ключа як правильний ідентифікатор словника. Вкладені простори імен грацильно розділяються на шляхи словника та префікси.
- **Rich formatting:** Обидва `t.rich()` і `t.markup()` повністю рідко реалізовані, перетворюючи HTML-подібні вузли на відтворені React-куски.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` та названі формати з конфігурації переходять до основних нативних форматерів `Intl`.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)
