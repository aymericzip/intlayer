---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Адаптеры совместимости Intlayer для i18n-библиотек"
description: "Переведите ваше существующее решение i18n на Intlayer без трения, используя адаптеры совместимости."
keywords:
  - compat
  - миграция
  - интернационализация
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
    changes: "Инициализация истории"
author: aymericzip
---

# Адаптеры совместимости Intlayer

Intlayer предоставляет **compat-адаптеры** для самых популярных i18n-библиотек, поэтому большое приложение можно мигрировать без переписывания.

Эти пакеты адаптеров предоставляют **точно такой же публичный API**, как ваши существующие библиотеки i18n, но делегируют всю работу по переводу Intlayer во время выполнения.

## Как это работает

Когда вы используете адаптер совместимости, вам не нужно переписывать импорты приложения или изменять способ использования ваших хуков перевода и компонентов. Вместо этого плагины bundler Intlayer автоматически создают псевдонимы ваших существующих импортов для пакетов совместимости Intlayer.

Например, разработчик заменяет `import { useTranslation } from 'react-i18next'` на `import { useTranslation } from '@intlayer/react-i18next'` (выполняется автоматически через плагин bundler), и приложение продолжает работать с переводами, поступающими из словарей Intlayer. Ключи также типизируются по вашим словарям Intlayer, если вы импортируете из пакета `@intlayer/*`: TypeScript не учитывает alias сборщика.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Доступные адаптеры совместимости

Выберите вашу существующую библиотеку ниже, чтобы увидеть, как перейти на него легко:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)

Пошаговые руководства перечислены в [обзоре миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Работают ли compat-адаптеры Intlayer только с Vite?">

Нет. `next-intl` и `next-i18next` поставляются с плагином Next.js, `@nuxtjs/i18n` заменяется модулем Nuxt, а для `ngx-translate` помимо плагина Vite есть плагин esbuild для Angular CLI. В остальных случаях можно переименовать импорты в пакет `@intlayer/*` и добавить плагин Intlayer для вашего бандлера, как описано в [руководствах по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration.md). Для Astro `astro-intlayer/compat` экспортирует по одной интеграции на адаптер.

</Question>

<Question title="Чем compat-адаптер отличается от полной миграции на Intlayer?">

Compat-адаптер сохраняет текущие вызовы, такие как `t()` или `<FormattedMessage>`, и обслуживает их из словарей Intlayer. Полная миграция заменяет эти вызовы на `useIntlayer` и переносит контент в файлы `.content.ts` рядом с компонентами. Можно начать с адаптера и переводить по одному компоненту.

</Question>

<Question title="Нужно ли конвертировать JSON-файлы переводов, чтобы использовать compat-адаптер?">

Нет. [Content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) указывает Intlayer на существующие файлы сообщений и объявляет их `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` или `po`. Intlayer компилирует их в словари во время сборки, поэтому переводчики продолжают работать в тех же файлах.

</Question>

</FAQ>
