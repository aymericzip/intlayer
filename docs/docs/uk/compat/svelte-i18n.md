---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Міграція з Svelte I18n на Intlayer"
description: "Дізнайтеся, як мігрувати вашу Svelte-програму з svelte-i18n на Intlayer за допомогою адаптера сумісності."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Міграція з Svelte I18n на Intlayer

Перенесення вашого Svelte додатку з `svelte-i18n` на Intlayer займає всього кілька хвилин за допомогою адаптера сумісності.

## Що робити

Виконайте команду init у своєму проєкті:

```bash
npx intlayer init --interactive
```

Це генерує `intlayer.config.ts`. Потім додайте `svelteI18n()` з `@intlayer/svelte-i18n/plugin` до плагінів SvelteKit / Vite: він задає alias `svelte-i18n` на `@intlayer/svelte-i18n`. У правилі контенту вкажіть `format: "icu"`: `init` наразі записує `i18next`, через що `{name}` виводиться як звичайний текст.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

В Astro використовуйте інтеграцію з `astro-intlayer/compat`. Вона замінює `intlayer()` і Vite-плагін, а імпорти `svelte-i18n` залишаються без змін:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Як це працює під капотом

svelte-i18n побудований на stores (`$_`, `$t`, `$format` тощо) та ICU MessageFormat.

Під капотом:

- **Store:** `@intlayer/svelte-i18n` реалізує їх заново. `$_` — це store, похідний від поточної локалі, який повертає resolver Intlayer.
- **Ключі:** У плоскому ключі на кшталт `$_('home.title')` перший сегмент називає словник Intlayer.
- **ICU Syntax:** Його розбирає спільний ICU-resolver, як `intl-messageformat`.
- **Форматери:** `$date`, `$time` і `$number` використовують кешовані екземпляри `Intl.DateTimeFormat` / `Intl.NumberFormat` та враховують ваші іменовані формати.
- **Babel/SWC Analysis:** Аналізатор Intlayer під час збірки читає виклики stores (`$_`) у ваших файлах `.svelte`, щоб знати, які словники та поля ви використовуєте.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_svelte-i18n_to_intlayer.md).

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити JSON-файли svelte-i18n з Intlayer?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "icu"`, оскільки svelte-i18n використовує ICU MessageFormat. Intlayer читає файли під час збирання. Якщо на простір імен припадає один файл, `$_('home.title')` читає `title` з `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="Чи працюють `addMessages`, `register` та `waitLocale` з Intlayer?">

Так, для повідомлень, які ви тримаєте поза Intlayer, наприклад каталогів, що завантажуються під час виконання. `addMessages()` компілює їхній ICU-синтаксис, `register()` завантажує їх асинхронно, а `waitLocale()` резолвиться, коли завантажувачі завершать роботу. Словникам Intlayer жоден із цих викликів не потрібен, а `$isLoading` завжди `false`.

</Question>

<Question title="Що показує `$_`, коли переклад відсутній?">

Порядок такий самий, як у svelte-i18n: запитана локаль, потім `fallbackLocale`, передана в `init()`, далі ваш callback `handleMissingMessage`, потім значення `default` із виклику і, нарешті, сам id. Якщо на екрані видно `home.title`, зазвичай це означає, що жоден словник `home` не має поля `title`.

</Question>

</FAQ>
