---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Це генерує `intlayer.config.ts`. Потім додайте `svelteI18nVitePlugin()` з `@intlayer/svelte-i18n/plugin` до плагінів SvelteKit / Vite: він задає alias `svelte-i18n` на `@intlayer/svelte-i18n`. У правилі контенту вкажіть `format: "icu"`: `init` наразі записує `i18next`, через що `{name}` виводиться як звичайний текст.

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
