---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: adapter zgodności dla next-intl"
description: "Zachowaj kod next-intl i serwuj go przez Intlayer: zainstaluj @intlayer/next-intl, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: adapter zgodności dla next-intl

Aby zapoznać się z kompletnym i szczegółowym samouczkiem krok po kroku, zapraszamy do naszego pełnego [Przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md).

- [Przewodnika migracji z next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-intl_to_intlayer.md)

Przejście z `next-intl` na Intlayer zachowuje routing i składnię aplikacji.

## Co zrobić

Wykonaj następujące polecenie w swoim repozytorium:

```bash
npx intlayer init --interactive
```

To będzie tworzyć `intlayer.config.ts`. W swoim `next.config.ts`, użyj opakowania wtyczki aby bezproblemowo wstrzyknąć aliasy `next-intl` do `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Co się dzieje za kulisami

Wrapper bundlera przekierowuje `next-intl`, `/server`, `/routing`, `/navigation` i `/middleware` na `@intlayer/next-intl`, więc `Link`, `redirect` i `usePathname` również pochodzą z adaptera. Importy pozostawione jako `next-intl` zachowują jego typy: zmień je na `@intlayer/next-intl`, aby typować klucze na podstawie słowników.

- **Runtime ICU:** Liczby mnogie (`=0`, `one`, `other`), select/selectordinal, `#` i formatowane argumenty (`{ts, date, long}`) działają: reguła treści konwertuje je podczas builda, a adapter je oblicza.
- **`useTranslations()` & `getTranslations()`:** Bez namespace pierwszy segment klucza wskazuje słownik. Zagnieżdżony namespace (`about.counter`) dzieli się na słownik i prefiks klucza.
- **Formatowanie bogate:** `t.rich()` zwraca węzły React, a `t.markup()` string, w obu przypadkach ze znaczników `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` i pozostałe formattery korzystają z natywnego `Intl`. Nazwane formaty są odczytywane z `formats` przekazanych do `createFormatter`, a nie z konfiguracji next-intl.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Czy middleware next-intl nadal działa z Intlayer?">

Tak. `createMiddleware` z adaptera uruchamia proxy Intlayer i dodatkowo zapisuje ciasteczko `NEXT_LOCALE`. Argument `routing` jest akceptowany, ale ignorowany: locales, domyślne locale i tryb URL pochodzą z `intlayer.config.ts`, więc zadeklaruj je tam. Jeśli ustawisz własne `routing.storage`, zastąpi ono domyślne `NEXT_LOCALE` pluginu.

</Question>

<Question title="Czy mogę zachować pliki `messages/en.json` z next-intl?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "next-intl"`, która parsuje placeholdery ICU, takie jak `{count, plural, one {# item} other {# items}}`. Przy jednym pliku na locale każdy klucz najwyższego poziomu jest przestrzenią nazw.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Dlaczego klucze `useTranslations` nie są sprawdzane typami po migracji z next-intl?">

Plugin aliasuje `next-intl` na `@intlayer/next-intl` tylko w czasie budowania, a TypeScript nie śledzi aliasów bundlera. Plik, który nadal importuje z `next-intl`, zachowuje oryginalne typy. Zmień import na `@intlayer/next-intl` (lub `@intlayer/next-intl/server`), aby sprawdzać przestrzenie nazw i klucze względem słowników Intlayer.

</Question>

</FAQ>
