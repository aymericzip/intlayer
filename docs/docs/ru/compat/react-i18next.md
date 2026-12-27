---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: адаптер совместимости для react-i18next"
description: "Сохраните код на react-i18next и обслуживайте его через Intlayer: установите @intlayer/react-i18next, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/react-i18next: адаптер совместимости для react-i18next

Для полного и подробного пошагового учебника см. наше полное [руководство по миграции react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md).

- [руководство по миграции react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md)

Использование адаптера совместимости Intlayer позволяет вам переместить с `react-i18next` без каких-либо изменений в импортах исходного кода.

## Что делать

Чтобы инициализировать проект, запустите:

```bash
npx intlayer init --interactive
```

Во время инициализации Intlayer установит `@intlayer/react-i18next` и создаст `intlayer.config.ts`. В вашем bundler (например, Vite) примените плагин Intlayer:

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

В Astro используйте интеграцию из `astro-intlayer/compat`. Она заменяет `intlayer()` и Vite-плагин, а импорты `react-i18next` остаются без изменений:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Что происходит под капотом

`reactI18next()` оборачивает основной плагин `vite-intlayer` и впрыскивает resolve псевдонимы для `react-i18next` и `i18next`, перенаправляя их на `@intlayer/react-i18next` и `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Переписаны на встроенных хуках Intlayer, с автодополнением TypeScript для ключей словаря. Поддерживают пространства имён (например, `t('namespace:key')`) и `fallbackNS`, заданный на экземпляре i18next, зарегистрированном через `initReactI18next`. Ключи из пространств имён, объявленных в `CustomTypeOptions['fallbackNS']` i18next, тоже проходят проверку типов. Интерполируемые значения не экранируются как HTML, поскольку React сам экранирует отображаемый текст.
- **Множественное число и контекст:** Обрабатывает множественное число на основе суффиксов i18next (`key_one`, `key_other`), используя встроенный `Intl.PluralRules` и суффиксы контекста (`key_male`).
- **Компонент `<Trans>`:** реализован заново с поддержкой prop `components`, объектной и массивной форм и нумерованных тегов `<1>...</1>`, напрямую сопоставляемых с вашими узлами React, включая вложенные теги (`<1>a <1>b</1></1>`). Без `defaults` дочерние элементы служат сообщением по умолчанию, а при отсутствии `i18nKey` и ключом. Значения, переданные в `values`, отображаются как текст: разметка в значении никогда не становится элементом, как и в react-i18next.
- **Экземпляр `i18n`:** разрешает ключи прямо из Intlayer без загрузки больших JSON-файлов, что значительно уменьшает bundle. Язык экземпляра, зарегистрированного через `initReactI18next` или переданного в `I18nextProvider`, управляет компонентами: `init({ lng })` и `i18n.changeLanguage()` переключают локаль, а локаль провайдера Intlayer (маршрутизация, хранилище) синхронизируется с ней.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить `initReactI18next` и `I18nextProvider` при использовании Intlayer?">

Да. Язык экземпляра, зарегистрированного через `initReactI18next` или переданного в `I18nextProvider`, управляет компонентами, а `i18n.changeLanguage()` переключает локаль. Provider Intlayer синхронизируется с ним. Удалите опцию `resources` и её JSON-импорты: адаптер игнорирует их и читает скомпилированные словари.

</Question>

<Question title="Почему переведённое значение не экранируется в HTML при `useTranslation`?">

`useTranslation` и `<Trans>` не экранируют интерполируемые значения, потому что React и так экранирует отображаемый текст, и двойное экранирование показало бы на экране сущности вроде `&amp;`. Значения, переданные в `<Trans>` через `values`, тоже выводятся как текст, поэтому разметка внутри значения от пользователя никогда не становится элементом.

</Question>

<Question title="Нужен ли собственный алиас Vite для `react-i18next` и `i18next`?">

Нет. `reactI18next()` из `@intlayer/react-i18next/plugin` добавляет оба алиаса и запускает сборку Intlayer, так что ваши импорты остаются как есть. TypeScript не следует алиасу бандлера: импортируйте из `@intlayer/react-i18next` там, где хотите проверять ключи по своим словарям.

</Question>

</FAQ>
