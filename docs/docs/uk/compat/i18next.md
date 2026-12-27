---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: адаптер сумісності для i18next"
description: "Збережіть код на i18next і обслуговуйте його через Intlayer: встановіть @intlayer/i18next, налаштуйте аліаси імпортів і дізнайтеся, що адаптер змінює під капотом."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Додано налаштування для Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: адаптер сумісності для i18next

Для детального покрокового посібника дивіться наш повний [Посібник з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md).

- [Посібник з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` відтворює основну поведінку `i18next` під час виконання: ваші vanilla-застосунки та внутрішні модулі зберігають той самий синтаксис.

## Що робити

Щоб розпочати, ініціалізуйте Intlayer у своєму проекті:

```bash
npx intlayer init --interactive
```

Якщо ви використовуєте Vite, включіть плагін Intlayer для маршрутизації імпортів до `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` уже додає Vite-плагін Intlayer і виявляє `@intlayer/i18next` після встановлення: не додавайте `i18nextVitePlugin()`. Аліас зберігає імпорти `i18next` у вашому коді:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Як це працює під капотом

`i18nextVitePlugin` переспрямовує імпорти `i18next` на `@intlayer/i18next`, уникаючи збільшення розміру bundle через включення JSON файлів.

- **Конфігурація екземпляра:** `createInstance` правильно парсить та застосовує fallbacks простору імен, одночасно використовуючи конвеєр компіляції Intlayer для отримання словників.
- **Інтерполяція:** Нативна підтримка замін `{{name}}` та вкладеного `$t(key)` рекурсивно.
- **Контекст і плюралізація:** Визначає та розв'язує формати суфіксів на кшталт `key_male` та `key_one`/`key_other`, оцінюючи їх за стандартом `Intl.PluralRules`.
- **Повернення об'єктів:** Режим `returnObjects: true` безпечно витягує дерева з словників Intlayer.
- **Типізація:** ключі та типи, які повертає `getFixedT`, беруться з ваших словників Intlayer. Ключі з просторів імен, оголошених у `CustomTypeOptions['fallbackNS']` i18next, також проходять перевірку типів.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Поширені запитання

<FAQ>

<Question title="Чому `t()` повертає ключ після переходу на `@intlayer/i18next`?">

Адаптер не знайшов відповідного запису у ваших скомпільованих словниках. Кожен простір імен i18next це ключ словника, тож перевірте, що словник із такою назвою існує і містить цей ключ. Для простору імен `translation` за замовчуванням адаптер звертається до словника `index`, зібраного з одного файлу на локаль. Опція `resources` ігнорується, тому повідомлення, передані в `init()`, ніколи не читаються.

</Question>

<Question title="Чи працюють з Intlayer плагіни i18next для бекенду та визначення мови?">

Адаптер не використовує їх для завантаження чи визначення чогось. Повідомлення беруться зі словників, скомпільованих під час збирання, тому `i18next-http-backend` нема чого завантажувати і його можна видалити. `detect()` детектора мови ніколи не викликається: задавайте мову опцією `lng` або через `i18next.changeLanguage()`. Плагіни логування, зареєстровані через `use()`, працюють як і раніше.

</Question>

<Question title="Чи можна залишити JSON-файли перекладів i18next з Intlayer?">

Так. Вкажіть на них [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "i18next"`, щоб плейсхолдери `{{name}}` парсилися. Intlayer читає файли під час збирання і стежить за ними під час розробки.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
