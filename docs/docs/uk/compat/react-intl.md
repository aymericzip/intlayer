---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Міграція з React Intl на Intlayer"
description: "Дізнайтеся, як перенести вашу React-додаток з react-intl на Intlayer, використовуючи адаптер сумісності."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагін перейменовано на `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Перехід від React Intl до Intlayer

Compat-адаптер підтримує ICU MessageFormat та всі компоненти `Formatted*` з `react-intl` (FormatJS), тож ваш React-застосунок можна перевести на Intlayer.

## Що робити

Почніть із запуску команди ініціалізації у вашому проекті:

```bash
npx intlayer init --interactive
```

З Vite додайте `reactIntl()`: під час збірки він перенаправляє `react-intl` на `@intlayer/react-intl`. З іншим збирачем, наприклад із Next.js, перейменуйте імпорти самостійно та додайте плагін Intlayer для вашого збирача (`withIntlayer` з `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

В Astro використовуйте інтеграцію з `astro-intlayer/compat`. Вона замінює `intlayer()` і Vite-плагін, а імпорти `react-intl` залишаються без змін:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Що він робить під капотом

Ви зберігаєте свій `IntlProvider`, але без пропа `messages`: збірка витягує ключі, а повідомлення надходять зі словників Intlayer під час виконання. Імпорти, залишені як `react-intl`, зберігають його типи: імпортуйте з `@intlayer/react-intl`, щоб типізувати id повідомлень.

- **ICU MessageFormat:** Intlayer використовує resolver `resolveMessage(..., 'icu')` який повністю підтримує ICU множину, вибір, форматування дати/числа та теги багатого тексту нативно.
- **Методи та JSX callers:** `intl.formatMessage({ id: 'a.b' })` та `<FormattedMessage id="a.b">` ідентифікуються плагінами компілятора Intlayer (`@intlayer/babel` / `@intlayer/swc`), конвертуючи плоскі ключі з крапками так, щоб перший сегмент коректно розв'язувався на ключ словника Intlayer.
- **Форматери:** `<FormattedNumber>`, `<FormattedDate>` тощо мостять до нативних `core/formatters` використовуючи `Intl`.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-intl_to_intlayer.md).

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити файли `lang/en.json` від react-intl?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "react-intl"`, що вказує на файли на кшталт `./src/lang/${locale}.json`. Перший сегмент кожного id стає словником Intlayer, тому `home.title` живе у словнику `home`. Коли Intlayer записує переклади назад, файл зберігає пласку структуру.

</Question>

<Question title="Чи працює `createIntl` поза React-компонентами з Intlayer?">

Так. `createIntl` з `@intlayer/react-intl` повертає `IntlShape` на основі скомпільованих словників, який можна використовувати в серверному маршруті чи утиліті. Аргументи `messages` і `cache` приймаються, але не використовуються.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Чи досі діють `formats`, `defaultRichTextElements` та `onError`?">

Так. Передавайте їх і далі в `IntlProvider` або `createIntl` разом із `timeZone`: вони застосовуються до кожного повідомлення та форматера. `messages` і `onWarn` приймаються для сумісності API і нічого не роблять, оскільки Intlayer завантажує повідомлення з власних словників. Приберіть JSON-імпорти, якими ви заповнювали `messages`, щоб вони не потрапляли в бандл.

</Question>

</FAQ>
