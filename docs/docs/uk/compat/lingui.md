---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## Як це працює під капотом

Lingui використовує макроси (такі як `` t`Hello ${name}` `` та `<Trans>`), які компілюються в runtime-виклики типу `i18n._(id, values)`.

Під капотом:

- **Макроси:** Вони компілюються як раніше, тому вихідний код не змінюється.
- **Runtime-переклад:** Підмінений через alias `i18n._()` читає словники Intlayer, які [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) будує з ваших каталогів. Використовуйте явні id повідомлень: id, згенеровані з вихідного тексту, не розв'язуються за каталогами.
- **Можливості ICU:** ICU-парсер Intlayer обробляє plural, select та інші варіанти ICU з тим самим результатом рендерингу.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_lingui_to_intlayer.md).
