---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документація пакета preact-intlayer
description: Інтеграція Intlayer, специфічна для Preact, що надає провайдери та хуки для Preact-застосунків.
keywords:
  - preact-intlayer
  - preact
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - preact-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-06-23
    changes: "Додано утиліту usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Уніфікована документація для всіх експортів"
author: aymericzip
---

# Пакет preact-intlayer

Пакет `preact-intlayer` надає необхідні інструменти для інтеграції Intlayer у Preact-застосунки. Він включає провайдери та хуки для роботи з багатомовним контентом.

## Встановлення

```bash
npm install preact-intlayer
```

## Експорти

### Провайдер

| Компонент          | Опис                                                                     |
| ------------------ | ------------------------------------------------------------------------ |
| `IntlayerProvider` | Головний провайдер, який обгортає ваш додаток і надає контекст Intlayer. |

### Хуки

| Hook            | Опис                                                                                                                               | Пов'язаний документ                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Базується на `useDictionary`, але інжектує оптимізовану версію словника зі згенерованої декларації.                                | -                                                                                                                    |
| `useDictionary` | Обробляє об'єкти, що нагадують словники (key, content). Опрацьовує переклади через `t()`, перерахування тощо.                      | -                                                                                                                    |
| `useLocale`     | Повертає поточну локаль та функцію для її встановлення.                                                                            | -                                                                                                                    |
| `usePathname`   | Хук, що повертає поточний шлях (pathname) з видаленим сегментом локалі. Реактивно реагує на навігацію в браузері через `popstate`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/preact-intlayer/usePathname.md) |
| `t`             | Вибирає вміст на основі поточної локалі.                                                                                           | [переклад](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)                  |

### Компоненти

| Component          | Description                                                                           |
| ------------------ | ------------------------------------------------------------------------------------- |
| `MarkdownProvider` | Провайдер контексту рендерингу Markdown (`preact-intlayer/markdown`).                 |
| `MarkdownRenderer` | Рендерить Markdown-вміст з користувацькими компонентами (`preact-intlayer/markdown`). |
