---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Міграція з Lingui на Intlayer"
description: "Дізнайтеся, як мігрувати вашу програму з Lingui на Intlayer, використовуючи адаптер сумісності."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Додано налаштування для Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Міграція з Lingui на Intlayer

Перехід із Lingui на Intlayer зберігає ваш робочий процес із макросами: макроси залишаються, а повідомлення надає JSON-компіляція Intlayer.

## Що робити

Для початку ініціалізуйте Intlayer у своєму проекті:

```bash
npx intlayer init --interactive
```

Це створює ваш `intlayer.config.ts`. Залиште `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` у збірці, щоб він запускався _перед_ компілятором Intlayer. Потім додайте `lingui()` з `@intlayer/lingui/plugin` до конфігурації Vite: він задає alias для `@lingui/core` та `@lingui/react` на `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

В Astro використовуйте інтеграцію з `astro-intlayer/compat`. Вона замінює `intlayer()` і Vite-плагін, а імпорти `@lingui/*` залишаються без змін:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Як це працює під капотом

Lingui використовує макроси (такі як `` t`Hello ${name}` `` та `<Trans>`), які компілюються в runtime-виклики типу `i18n._(id, values)`.

Під капотом:

- **Макроси:** Вони компілюються як раніше, тому вихідний код не змінюється.
- **Runtime-переклад:** Підмінений через alias `i18n._()` читає словники Intlayer, які [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) будує з ваших каталогів. Використовуйте явні id повідомлень: id, згенеровані з вихідного тексту, не розв'язуються за каталогами.
- **Можливості ICU:** ICU-парсер Intlayer обробляє plural, select та інші варіанти ICU з тим самим результатом рендерингу.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_lingui_to_intlayer.md).

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити каталоги Lingui `.po` з Intlayer?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "lingui"`. Файл на кшталт `locales/en/messages.po` стає словником `messages`, а JSON-каталоги з `@lingui/format-json` працюють із тим самим правилом.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Чи працює `i18n.load()` після переходу на `@intlayer/lingui`?">

Так, як fallback. Повідомлення, передані в `i18n.load()` або `loadAndActivate()`, використовуються, коли id відсутній у скомпільованих словниках, які мають пріоритет. Ці каталоги все ще потрапляють у ваш бандл, а адаптер виводить попередження під час розробки, тож приберіть ці імпорти, щойно правило контенту їх охопить.

</Question>

<Question title="Чому мій застосунок показує вихідне повідомлення замість перекладу?">

Id не знайдено, тому адаптер повертає `message`, написаний у вашому коді, а далі сам id. Зазвичай причина в id, згенерованому з вихідного тексту. Задайте кожному повідомленню явний id, що збігається з вашим каталогом, наприклад `t({ id: "hero.title", message: "Welcome" })` або `<Trans id="hero.title">`.

</Question>

</FAQ>
