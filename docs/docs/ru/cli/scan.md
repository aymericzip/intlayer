---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: аудит i18n и SEO сайта"
description: Узнайте, как использовать команду scan в Intlayer CLI для измерения размера страницы и аудита i18n/SEO любого веб-сайта.
keywords:
  - Scan
  - SEO
  - i18n
  - Аудит
  - CLI
  - Intlayer
  - Размер страницы
  - Сборка
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Добавлены проверки индексируемости и перевода title / description"
  - version: 9.5.11
    date: 2026-09-26
    changes: "Определение стратегии маршрутизации и i18n-стека (библиотеки, TMS); добавление проверок взаимности hreflang, og:locale и переключателя языков; поддержка карт сайта из robots.txt, индексов sitemap и sitemap в формате gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "Добавлен флаг `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "Добавлена команда scan"
author: aymericzip
---

# Scan Website

Команда `scan` запрашивает публичный URL, измеряет общий размер страницы и оценивает состояние ее i18n и SEO по шкале от 0 до 100. Она проверяет HTML-атрибуты, канонические ссылки, теги hreflang и обратные ссылки на них, robots.txt, карты сайта, локализованные внутренние ссылки и вес локалей в JavaScript-бандлах.

Отчет также показывает, как сайт кодирует локаль в URL (стратегия маршрутизации) и какой фреймворк, библиотеку i18n, систему управления переводами (TMS) или прокси переводов он использует. [Онлайн i18n SEO-сканер](https://intlayer.org/i18n-seo-scanner) и расширение Intlayer для Chrome выполняют те же проверки.

Дополнительные зависимости не требуются. Если установлен [puppeteer](https://pptr.dev/), сканирование также захватывает lazy-loaded JavaScript-чанки для более точного анализа сборки. Без него проверяются только объявленные в HTML скрипты с немедленной загрузкой.

## Использование

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### Пример

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

Пример вывода:

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## Параметры

### `<url>` (обязательно)

URL для сканирования (например, `https://example.com`). Можно указать просто домен: `https://` подставится автоматически.

### `--no-deep`

Пропустить сканирование с рендерингом.

По умолчанию [puppeteer](https://pptr.dev/) рендерит страницу в headless-браузере, захватывает lazy-loaded JavaScript-чанки и измеряет размер каждого загруженного ответа. Без puppeteer команда переключается в базовый режим.

`--no-deep` принудительно включает базовый режим, даже если puppeteer установлен.

> Пример: `npx intlayer scan https://example.com --no-deep`

### `--json`

Выводит полный результат в виде JSON-объекта вместо форматированного отчета, для скриптов и CI-пайплайнов.

> Пример: `npx intlayer scan https://example.com --json`

### Стандартные параметры конфигурации

- **`--base-dir`**: Базовая директория для поиска файла `intlayer.config.*`.
- **`-e, --env`**: Целевое окружение (например, `development`, `production`).
- **`--env-file`**: Путь к кастомному файлу `.env`.
- **`--no-cache`**: Отключить кэширование конфигурации.
- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.
- **`--verbose`**: Включить подробное логирование (по умолчанию включено в режиме CLI).
- **`--prefix`**: Кастомный префикс для логов.

## Стратегия маршрутизации

Общий шаблон альтернатив hreflang страницы показывает стратегию маршрутизации. Если альтернатив меньше двух, используется только сканируемый URL (низкий уровень уверенности).

| Стратегия           | Пример                                      |
| ------------------- | ------------------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`                    |
| `prefix-no-default` | `/about` (локаль по умолчанию), `/fr/about` |
| `search-params`     | `/about?lang=fr`                            |
| `subdomain`         | `fr.example.com`                            |
| `domain`            | `example.fr`, `example.de`                  |
| `no-prefix`         | Один URL для всех локалей (cookie)          |

Проверки ссылок, канонических URL и карты сайта анализируют каждый URL через эту стратегию. Например, ссылка без префикса корректна для локали по умолчанию на сайте с `prefix-no-default`, а ссылка без `?lang=` приводит к выходу из локали на сайте с `search-params`.

## Обнаруженный стек

Фреймворки, библиотеки интернационализации (Intlayer, i18next, react-i18next, next-i18next, next-intl, use-intl, react-intl, vue-i18n, @nuxtjs/i18n, Lingui, svelte-i18n, Paraglide, ngx-translate, Transloco, Polylang, WPML…), системы управления переводами (Crowdin, Phrase, Lokalise, locize, Transifex, Tolgee, Localazy, SimpleLocalize, Localizely, Smartling, Intlayer Studio) и прокси переводов (Weglot, Localize, GTranslate…) определяются по HTML, загруженным ресурсам и JavaScript-бандлам. В глубоком режиме также проверяются глобальные переменные window и cookie.

## Что проверяется

| Проверка                           | Описание                                                                                           | Вес в оценке |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- | ------------ |
| `html lang`                        | `<html lang>` присутствует и содержит корректный тег BCP 47                                        | 9            |
| `html dir`                         | `dir="rtl"` задан для языков с письмом справа налево (`ltr` используется по умолчанию)             | 3            |
| `locale signals consistent`        | `<html lang>`, локаль URL и собственная запись hreflang согласуются между собой                    | 5            |
| `og:locale`                        | `og:locale` задан и совпадает с `<html lang>`                                                      | 3            |
| `page open to indexing`            | Нет директивы `noindex` или `none` в мета-тегах `robots` и `googlebot`                             | 10           |
| `title and description translated` | Title и description отличаются от тех, что на других языках (пропускается без альтернатив)         | 6            |
| `canonical`                        | Каноническая ссылка существует и не указывает на версию для другой локали                          | 10           |
| `hreflang`                         | Теги hreflang присутствуют с валидными кодами, абсолютными URL, без дубликатов и с ссылкой на себя | 9            |
| `x-default hreflang`               | Присутствует альтернативный hreflang `x-default`                                                   | 7            |
| `hreflang alternates link back`    | Альтернативные страницы отвечают кодом 200, не перенаправляют, ссылаются в ответ и объявляют язык  | 8            |
| `localized links`                  | Внутренние ссылки указывают на текущую локаль страницы                                             | 8            |
| `all links keep the locale`        | Ни одна внутренняя ссылка не переключает и не сбрасывает локаль                                    | 6            |
| `language switcher`                | Присутствуют доступные для сканирования ссылки `<a href>` на другие языковые версии страницы       | 6            |
| `robots.txt present`               | `/robots.txt` возвращает ответ 200                                                                 | 10           |
| `robots.txt localized URLs`        | Ни сайт, ни его локализованные URL не заблокированы для Googlebot                                  | 8            |
| `sitemap present`                  | Карта сайта найдена (директивы `Sitemap:` в robots.txt, `/sitemap.xml`, `/sitemap_index.xml`)      | 10           |
| `sitemap locale coverage`          | Каждая локаль указана, а записи с альтернативами содержат ссылку на самих себя                     | 9            |
| `sitemap alternates`               | Карта сайта содержит альтернативные ссылки `hreflang`                                              | 8            |
| `sitemap x-default`                | Карта сайта содержит альтернативную ссылку `x-default`                                             | 7            |
| `unused bundle content`            | Основной JS-бандл не содержит переводов для других локалей                                         | 8            |

Предупреждение дает половину веса. Оценка представляет собой взвешенную сумму выполненных проверок в процентах (0–100). Предупреждения и ошибки выводят первые обнаруженные проблемы; используйте `--json` для полной информации.

## Использование функции сканирования в коде

Функция `scan` также экспортируется из пакета `@intlayer/cli`, поэтому её можно вызывать в ваших собственных скриптах:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

Для более низкоуровневого доступа функция `scanWebsite` из модуля `@intlayer/engine/scan` возвращает структурированный объект `ScanResult`:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
