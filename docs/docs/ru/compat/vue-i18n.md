---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: адаптер совместимости для vue-i18n"
description: "Сохраните код на vue-i18n и обслуживайте его через Intlayer: установите @intlayer/vue-i18n, настройте алиасы импортов и узнайте, что адаптер меняет под капотом."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# @intlayer/vue-i18n: адаптер совместимости для vue-i18n

Если приложение использует `vue-i18n`, compat-адаптер повторяет его API, поэтому можно перейти на Intlayer, не переписывая компоненты и хуки переводов.

## Что делать

Чтобы начать, просто запустите команду инициализации в вашем проекте:

```bash
npx intlayer init --interactive
```

Это создаст `intlayer.config.ts`. Затем добавьте плагин Intlayer в конфигурацию Vite, чтобы перенаправить импорты `vue-i18n`, и оставьте `createI18n()` и `app.use(i18n)`: они регистрируют `$t`, `<i18n-t>` и `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

В Astro используйте интеграцию из `astro-intlayer/compat`. Она заменяет `intlayer()` и Vite-плагин, а импорты `vue-i18n` остаются без изменений:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Что происходит под капотом

`vueI18n()` впрыскивает псевдоним модуля в ваш bundler. Любой импорт `vue-i18n` в вашей кодовой базе будет прозрачно перенаправлен на `@intlayer/vue-i18n`.

**Под капотом адаптер обрабатывает сложный синтаксис `vue-i18n` изначально:**

- **Интерполяция и множественное число:** Разрешает интерполяции `{name}` и список `{0}`. Трубные множественные числа (`"car | cars"`) преобразуются в перечисление/плюральные узлы Intlayer на основе позиционной семантики.
- **Форматы:** Функции как `d()` и `n()` оборачивают `Intl` под капотом, соблюдая `datetimeFormats` и `numberFormats`, определенные в ваших опциях.
- **Глобальное и локальное состояние:** `global.locale` отображается на `WritableComputedRef`, поддерживаемый клиентом Intlayer, поэтому реактивность ведет себя точно, как ожидалось (например, `locale.value = 'fr'`).
- **Директивы:** Директива `v-t` зарегистрирована и функционирует нормально.

Приложение рендерится как раньше, с контентом из словарей Intlayer, лучшей оптимизацией бандла и интеграцией со Studio. Ключи проверяются типами, когда вы импортируете `useI18n` из `@intlayer/vue-i18n` и передаёте `namespace`.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить JSON-файлы локалей vue-i18n при использовании Intlayer?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "vue-i18n"`, которое разбирает плейсхолдеры `{name}` и множественные формы через вертикальную черту. Intlayer читает файлы во время сборки и следит за ними в режиме разработки.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Что происходит с опцией `messages` в `createI18n()`?">

Адаптер по-прежнему читает её как fallback при поиске, поэтому частично мигрированное приложение продолжает рендериться. Эти JSON-импорты остаются в бандле, так что удалите их, когда словари покроют те же ключи. Runtime-сеттеры вроде `setLocaleMessage()` и `mergeLocaleMessage()` только выводят предупреждение, потому что словари компилируются во время сборки.

</Question>

<Question title="Работает ли Legacy API (`$t`, `this.$i18n`) с `@intlayer/vue-i18n`?">

Да. `app.use(i18n)` регистрирует в приложении `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` и `$i18n`, а также компоненты `<i18n-t>`, `<i18n-n>` и `<i18n-d>` и директиву `v-t`. Присвоение `this.$i18n.locale` меняет локаль через клиент Intlayer, так что оба API используют один активный язык.

</Question>

</FAQ>
