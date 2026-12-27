---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: адаптер сумісності для vue-i18n"
description: "Збережіть код на vue-i18n і обслуговуйте його через Intlayer: встановіть @intlayer/vue-i18n, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: адаптер сумісності для vue-i18n

Якщо ваша програма використовує `vue-i18n`, compat-адаптер повторює його API, тож можна перейти на Intlayer без переписування компонентів і хуків перекладу.

## Що робити

Щоб почати роботу, просто запустіть команду ініціалізації у вашому проєкті:

```bash
npx intlayer init --interactive
```

Це створить `intlayer.config.ts`. Потім додайте плагін Intlayer у конфігурацію Vite, щоб перенаправити імпорти `vue-i18n`, і залиште `createI18n()` та `app.use(i18n)`: вони реєструють `$t`, `<i18n-t>` і `v-t`.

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

В Astro використовуйте інтеграцію з `astro-intlayer/compat`. Вона замінює `intlayer()` і Vite-плагін, а імпорти `vue-i18n` залишаються без змін:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Що це робить під капотом

`vueI18n()` впроваджує псевдонім модуля в ваш bundler. Будь-який імпорт `vue-i18n` у вашій кодовій базі буде прозоро перенаправлений на `@intlayer/vue-i18n`.

**Під капотом адаптер обробляє складний синтаксис `vue-i18n` нативно:**

- **Інтерполяція та множина:** Розв'язує `{name}` та списковану `{0}` інтерполяцію. Pipe множини (`"car | cars"`) конвертуються у вузли перерахування/множини Intlayer на основі позиційної семантики.
- **Формати:** Функції як `d()` та `n()` обгортають `Intl` під капотом, дотримуючись `datetimeFormats` та `numberFormats`, визначених у ваших опціях.
- **Глобальний та локальний стан:** `global.locale` відображається на `WritableComputedRef`, підкріплений Intlayer client, тому реактивність працює саме так як очікується (напр. `locale.value = 'fr'`).
- **Директиви:** Директива `v-t` реєструється та функціонує нормально.

Програма рендериться як раніше, з контентом зі словників Intlayer, кращою оптимізацією бандла та інтеграцією зі Studio. Ключі перевіряються типами, коли ви імпортуєте `useI18n` з `@intlayer/vue-i18n` і передаєте `namespace`.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити JSON-файли локалей vue-i18n з Intlayer?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "vue-i18n"`, яке парсить плейсхолдери `{name}` і множину з вертикальною рискою. Intlayer читає файли під час збирання і стежить за ними під час розробки.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Що відбувається з опцією `messages` у `createI18n()`?">

Адаптер і далі читає її як fallback для пошуку, тож частково мігрований застосунок продовжує рендеритися. Ці JSON-імпорти залишаються у вашому бандлі, тому приберіть їх, щойно словники охоплять ті самі ключі. Runtime-сеттери, як-от `setLocaleMessage()` і `mergeLocaleMessage()`, лише виводять попередження, бо словники компілюються під час збирання.

</Question>

<Question title="Чи працює Legacy API (`$t`, `this.$i18n`) з `@intlayer/vue-i18n`?">

Так. `app.use(i18n)` реєструє в застосунку `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` і `$i18n`, а також компоненти `<i18n-t>`, `<i18n-n>` та `<i18n-d>` і директиву `v-t`. Присвоєння `this.$i18n.locale` змінює локаль через клієнт Intlayer, тож обидва API мають одну активну мову.

</Question>

</FAQ>
