---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Адаптери сумісності Intlayer для i18n-бібліотек"
description: "Мігруйте своє існуюче рішення i18n на Intlayer без зусиль, використовуючи адаптери сумісності."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Compat адаптери Intlayer

Intlayer надає **compat-адаптери** для найпопулярніших i18n-бібліотек, тож велику програму можна мігрувати без переписування.

Ці пакети адаптерів надають **точно такий самий публічний API**, як ваші існуючі i18n бібліотеки, але делегують усю роботу перекладу в Intlayer під час виконання.

## Як це працює

Коли ви використовуєте compat adapter, вам не потрібно переписувати імпорти вашої програми або змінювати те, як ви користуєтеся translation hooks та компонентами. Замість цього, плагіни bundler Intlayer автоматично створюють alias ваших існуючих імпортів на Intlayer compat пакети.

Наприклад, розробник замінює `import { useTranslation } from 'react-i18next'` на `import { useTranslation } from '@intlayer/react-i18next'` (робиться автоматично через плагін bundler), і програма продовжує працювати з перекладами, які тепер надаються з Intlayer словників. Ключі також типізуються за вашими словниками Intlayer, якщо ви імпортуєте з пакета `@intlayer/*`: TypeScript не враховує alias збирача.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Доступні адаптери сумісності

Виберіть вашу існуючу бібліотеку нижче, щоб дізнатися, як легко перейти:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)

Покрокові посібники наведено в [огляді міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration.md).

## Поширені запитання

<FAQ>

<Question title="Чи працюють compat-адаптери Intlayer лише з Vite?">

Ні. `next-intl` і `next-i18next` мають плагін для Next.js, `@nuxtjs/i18n` замінюється модулем Nuxt, а `ngx-translate` має esbuild-плагін для Angular CLI поряд із Vite-плагіном. В інших випадках можна перейменувати імпорти на пакет `@intlayer/*` і додати плагін Intlayer для вашого bundler, як описано в [посібниках з міграції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration.md). Для Astro `astro-intlayer/compat` експортує по одній інтеграції на адаптер.

</Question>

<Question title="Яка різниця між compat-адаптером і повною міграцією на Intlayer?">

Compat-адаптер зберігає ваші поточні виклики, як-от `t()` або `<FormattedMessage>`, і обслуговує їх зі словників Intlayer. Повна міграція замінює ці виклики на `useIntlayer` і переносить контент у файли `.content.ts` поруч із компонентами. Можна почати з адаптера і конвертувати по одному компоненту.

</Question>

<Question title="Чи потрібно конвертувати JSON-файли перекладів, щоб використовувати compat-адаптер?">

Ні. [Правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) вказує Intlayer на ваші наявні файли повідомлень і оголошує їхній `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` або `po`. Intlayer компілює їх у словники під час збирання, тож ваші перекладачі можуть працювати з тими самими файлами.

</Question>

</FAQ>
