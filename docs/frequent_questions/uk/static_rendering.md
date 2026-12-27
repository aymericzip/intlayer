---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Статичний vs динамічний рендеринг з i18n у Next.js
description: "Чому хелпери next-intl роблять i18n-маршрути Next.js динамічними та як зберегти локалізовані сторінки статично відрендереними."
keywords:
  - статичний
  - динамічний
  - рендеринг
  - i18n
  - next.js
  - next-intl
  - intlayer
  - фреймворк
  - middleware
  - конфігурація
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Статичний vs динамічний рендеринг з i18n у Next.js

## Проблема з **next-intl**

- **Що відбувається?**
  Коли ви використовуєте `useTranslations`, `getTranslations`, або будь-який хелпер next-intl _всередині Server Component_ в застосунку з i18n-маршрутизацією (`/en/…`, `/fr/…`), Next.js позначає весь маршрут як **dynamic**. ([Next Intl][1])

- **Чому?**
  next-intl визначає поточну локаль з заголовка, доступного лише в запиті (`x-next-intl-locale`) через `headers()`. Оскільки `headers()`, це **динамічний API**, будь-який компонент, який до нього звертається, втрачає статичну оптимізацію. ([Next Intl][1], [Next.js][2])

- **Офіційне рішення (boilerplate)**
  1. Експортуйте `generateStaticParams` для кожної підтримуваної локалі.
  2. Викликайте `setRequestLocale(locale)` у **кожному** layout/page _перед_ тим, як викликати `useTranslations`. ([Next Intl][1])
     Це усуває залежність від заголовка, але тепер потрібно підтримувати додатковий код.

## Як **intlayer** обходить проблему

**Дизайн-рішення**

1. **Тільки параметр маршруту (route-param only)** – локаль береться з сегмента URL `[locale]`, який Next.js вже передає кожній сторінці.
2. **Бандли на етапі компіляції** – Переклади імпортуються як звичайні ES-модулі, тож вони піддаються tree-shaking і вбудовуються під час збірки.
3. **Без динамічних API** – `useIntlayer()` читає з React context, а не з `headers()` або `cookies()`.
4. **Мінімум налаштувань** – Коли сторінки розміщені в `app/[locale]/`, додайте `export { generateStaticParams } from "next-intlayer";`, щоб Next.js попередньо рендерив по одному HTML-файлу на кожну локаль.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
