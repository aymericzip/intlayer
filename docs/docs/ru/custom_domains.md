---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Собственные домены: отдельный домен для каждой локали"
description: Узнайте, как настроить маршрутизацию локалей на основе доменов в Intlayer для обслуживания различных локалей с выделенных хост-имен.
keywords:
  - Пользовательские домены
  - Доменная маршрутизация
  - Маршрутизация
  - Интернационализация
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Тип возвращаемого значения getLocalizedUrl и getLocalizedPath сужается по routing.domains, а sitemap получает альтернативные ссылки с учётом доменов."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Добавлена маршрутизация локалей на основе доменов через конфигурацию routing.domains."
author: aymericzip
---

# Пользовательские домены

Intlayer поддерживает маршрутизацию локалей на основе доменов, что позволяет обслуживать определенные локали с выделенных хост-имен. Например, китайские посетители могут быть направлены на `intlayer.cn` вместо `intlayer.org/zh`.

## Как это работает

Карта `domains` в `routing` связывает каждую локаль с хост-именем. Intlayer использует эту карту в двух местах:

1. **Генерация URL** (`getLocalizedUrl`): когда целевая локаль находится на _другом_ домене по сравнению с текущей страницей, возвращается абсолютный URL (например, `https://intlayer.cn/about`). Когда домены совпадают, возвращается относительный URL (например, `/fr/about`).
2. **Серверный прокси** (Next.js и Vite): входящие запросы перенаправляются или перезаписываются в зависимости от домена, на который они поступают.

### Эксклюзивные и общие домены

- **Эксклюзивный домен** - только одна локаль сопоставляется с этим хост-именем (например, `zh → intlayer.cn`). Сам домен идентифицирует локаль, поэтому префикс локали не добавляется к пути. `https://intlayer.cn/about` обслуживает китайский контент.
- **Общий домен** - несколько локалей сопоставляются с одним и тем же хост-именем (например, и `en`, и `fr` сопоставляются с `intlayer.org`). Применяется стандартная маршрутизация на основе префиксов. `intlayer.org/fr/about` обслуживает французский контент.

## Конфигурация

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Общий домен - en и fr используют префиксную маршрутизацию на intlayer.org
      en: "intlayer.org",
      // Эксклюзивный домен - у zh есть собственное имя хоста, префикс /zh/ не нужен
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Локали, не указанные в `domains`, продолжают использовать стандартную префиксную маршрутизацию без переопределения домена.

## Генерация URL

### Локаль на том же домене (относительный URL)

```ts
// Текущая страница: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (локаль по умолчанию, без префикса)
```

### Междоменная локаль (абсолютный URL)

```ts
// Текущая страница: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (эксклюзивный домен, без префикса /zh/)
```

### Обслуживание с собственного домена локали

```ts
// Текущая страница: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (уже на правильном домене - относительный URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (междоменная ссылка обратно на intlayer.org)
```

### Автоматическое определение текущего домена

Параметр `currentDomain` является необязательным. Если он опущен, `getLocalizedUrl` разрешает его в следующем порядке:

1. Имя хоста из абсолютного входного URL (например, `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` в браузерной среде.
3. Если ни один вариант недоступен (SSR, статическая генерация), возвращается абсолютный URL на домене локали: это безопасный резервный вариант. Относительному URL здесь доверять нельзя: префикс локали с эксклюзивным доменом уже удалён, поэтому на домене, отдающем страницу, он привёл бы к неверной локали.

```ts
// Браузер - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (автоматически определено из window)

// Из абсолютного URL - домен определяется автоматически
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` с доменами

`getMultilingualUrls` вызывает `getLocalizedUrl` для каждой локали, поэтому он создает смесь относительных и абсолютных URL в зависимости от домена вызывающей стороны:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Эти абсолютные URL готовы к использованию в тегах `<link rel="alternate" hreflang="...">` для SEO.

## Вывод типов

`routing.domains` сериализуется в созданное расширение модуля, поэтому
`getLocalizedUrl` и `getLocalizedPath` сужают тип возвращаемого значения до точного
URL-адреса, на который разрешается локаль с маршрутизацией по доменам, включая подавление префикса.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (никогда не является origin, и нет префикса /zh/)
```

Тип URL является **объединением** двух значений, которые может вернуть функция: абсолютный
URL-адрес на домене локали и относительный, который она возвращает, когда
визуализируемая страница уже находится на этом домене. `getLocalizedPath` не имеет такой
неоднозначности, она никогда не выдает origin, поэтому остается одним литералом.

Локали, которые используют один домен, сохраняют свой обычный префикс в типе:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Повторно создайте типы (`npx intlayer build` или любой запуск dev server) после
> изменения `routing.domains`, сужение берется из созданного
> `__RoutingRegistry`, а не из самого файла конфигурации.

## Поведение прокси

### Next.js

Посредник (middleware) `intlayerProxy` автоматически обрабатывает доменную маршрутизацию. Добавьте его в ваш `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Перенаправление (Redirect)** - запрос поступает на неправильный домен для данного префикса локали:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Перезапись (Rewrite)** - запрос поступает на эксклюзивный домен локали без префикса:

```
GET intlayer.cn/about
→ перезапись на /zh/about  (только внутренняя маршрутизация Next.js, URL остается чистым)
```

### Vite

Плагин Vite `intlayerProxy` применяет ту же логику во время разработки:

> Начиная с Intlayer v9, `intlayerProxy()` встроен непосредственно в плагин `intlayer()` и включен по умолчанию через опцию `routing.enableProxy` (`true` по умолчанию). Регистрация его отдельно, как показано ниже, теперь опциональна, она сохранена для обратной совместимости и для конфигураций, которым нужно контролировать порядок плагинов. Установите `routing.enableProxy: false`, чтобы отказаться.

- [примечания к выпуску v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Примечание**: при локальной разработке вы обычно используете `localhost`, поэтому междоменные перенаправления будут указывать на живые домены, а не на другой локальный порт. Используйте переопределение файла hosts (например, `127.0.0.1 intlayer.cn`) или обратный прокси, если вам нужно протестировать многодоменную маршрутизацию локально.

## Переключатель локалей

Хук `useLocale` из `next-intlayer` автоматически обрабатывает навигацию с учетом доменов. Когда пользователь переключается на локаль, находящуюся на другом домене, хук выполняет полную навигацию по странице (`window.location.href`) вместо изменения состояния роутера на стороне клиента, так как роутер Next.js не может переходить между разными источниками (origins).

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Никакой дополнительной настройки не требуется - `useLocale` внутренне определяет `window.location.hostname` и выбирает между `router.replace` (тот же домен) и `window.location.href` (другой домен).

## SEO: альтернативные ссылки `hreflang`

Маршрутизация на основе доменов часто используется вместе с `hreflang`, чтобы сообщить поисковым системам, какой URL индексировать для каждого языка. Используйте `getMultilingualUrls` для генерации полного набора альтернативных URL:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // например, "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Это создает:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Основные утилиты

| Утилита                                           | Описание                                                                                                          |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Возвращает относительный или абсолютный URL в зависимости от того, находится ли целевая локаль на текущем домене. |
| `getMultilingualUrls(url, { currentDomain })`     | Возвращает карту локализованных URL по локалям, смешивая относительные и абсолютные URL по мере необходимости.    |
| `getPrefix(locale, { domains })`                  | Возвращает пустой префикс для локалей с эксклюзивным доменом, в противном случае - обычный префикс.               |
| `getLocalizedPath(path, locale, { domains })`     | Возвращает путь, обслуживаемый на домене локали, без префикса и никогда без origin.                               |
| `generateSitemap(entries, { domains })`           | Создаёт альтернативные ссылки `hreflang` на собственный домен каждой локали.                                      |

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли использовать поддомены вроде fr.example.com для каждого языка в Intlayer?">

Да. Каждое значение `routing.domains` - это hostname, поэтому поддомен работает как отдельный домен. С `{ en: "example.com", fr: "fr.example.com" }` французские страницы отдаются с `fr.example.com` без префикса `/fr`, потому что этот hostname принадлежит одной локали. Направьте все поддомены на одно и то же приложение, а proxy Intlayer определит локаль по hostname запроса.

</Question>

<Question title="Что использовать для многоязычного сайта: отдельные домены, поддомены или подпапки?">

Intlayer поддерживает все три варианта. Подпапки (`/fr/about`) используются по умолчанию и требуют одного hostname. Поддомены (`fr.example.com`) и национальные домены (`example.fr`) настраиваются через `routing.domains` и требуют настройки DNS и хостинга для каждого hostname. Поисковики принимают любую схему, если страницы объявляют альтернативы `hreflang`. Варианты можно и сочетать: дать одной локали собственный домен, а остальные оставить на префиксах. См. [настройку маршрутизации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

</Question>

<Question title="Переносится ли выбранный пользователем язык между доменами локалей?">

При префиксной маршрутизации домен, привязанный к одной локали, решает всё сам: `intlayer.cn/about` отдаёт китайский независимо от ранее сохранённой локали. К тому же браузеры ограничивают cookie и `localStorage` их хостом, так что выбор, сохранённый на `intlayer.org`, недоступен на `intlayer.cn`. Используйте переключатель локалей, который ведёт на целевой домен, - `useLocale` из `next-intlayer` делает это за вас.

</Question>

</FAQ>
