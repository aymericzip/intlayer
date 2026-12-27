---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Пакет angular-intlayer, документація
description: Інтеграція Intlayer, специфічна для Angular; надає провайдери та сервіси для Angular-застосунків.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Додано утиліту usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Єдина документація для всіх експортів"
author: aymericzip
---

# Пакет angular-intlayer

Пакет `angular-intlayer` надає необхідні інструменти для інтеграції Intlayer в Angular-застосунки. Він включає провайдери та сервіси для роботи з багатомовним контентом.

## Встановлення

```bash
npm install angular-intlayer
```

## Експорти

Імпорт:

```tsx
import "angular-intlayer";
```

### Налаштування

| Функція           | Опис                                                     |
| ----------------- | -------------------------------------------------------- |
| `provideIntlayer` | Функція, яка реєструє Intlayer у вашому Angular-додатку. |

### Хуки

| Хук                    | Опис                                                                                                               | Пов'язаний документ                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | На основі `useDictionary`, але інжектує оптимізовану версію словника з згенерованої декларації.                    | -                                                                                                                     |
| `useDictionary`        | Обробляє об'єкти, що схожі на словники (ключ, вміст). Обробляє переклади `t()`, перелічення (enumerations) тощо.   | -                                                                                                                     |
| `useDictionaryAsync`   | Те саме, що `useDictionary`, але працює з асинхронними словниками.                                                 | -                                                                                                                     |
| `useDictionaryDynamic` | Те саме, що `useDictionary`, але працює з динамічними словниками.                                                  | -                                                                                                                     |
| `useLocale`            | Повертає поточну локаль і функцію для її встановлення.                                                             | -                                                                                                                     |
| `usePathname`          | Повертає поточний шлях як `Signal<string>` з видаленим сегментом локалі. Реакгує на `popstate` через `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Повертає об'єкт Intl для поточної локалі (`angular-intlayer/format`).                                              | -                                                                                                                     |
| `useLoadDynamic`       | Хук для завантаження динамічних словників.                                                                         | -                                                                                                                     |

### HTML і Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Функція                             | Опис                                                                                                                     | Пов'язаний документ                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Повертає функцію, яка рендерить вузол `html()` або `md()` для `[innerHTML]`. Будь-яке інше значення повертається рядком. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Реєструє компоненти кастомних тегів вузлів `html()`.                                                                     | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Реєструє компоненти кастомних тегів вузлів `md()`.                                                                       | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/angular-intlayer/useTrustedHTML.md) |

### Компоненти

| Компонент                                   | Опис                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Відображає вузол контенту; вузли `html()` та `md()` рендеряться як HTML. |
