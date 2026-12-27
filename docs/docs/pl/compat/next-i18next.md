---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: adapter zgodności dla next-i18next"
description: "Zachowaj kod next-i18next i serwuj go przez Intlayer: zainstaluj @intlayer/next-i18next, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Opisano wykrywanie języka przez `getT` w Next.js 14 i 15 oraz callery buildu dla `getT`, `useT` i `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: adapter zgodności dla next-i18next

Aby zapoznać się z kompletnym i szczegółowym samouczkiem krok po kroku, zapraszamy do naszego pełnego [Przewodnika migracji z next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-i18next_to_intlayer.md).

- [Przewodnika migracji z next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_next-i18next_to_intlayer.md)

Adapter obejmuje zarówno Pages Router, jak i App Router, a twój kod `next-i18next` pozostaje bez zmian.

## Co zrobić

Aby rozpocząć, uruchom:

```bash
npx intlayer init --interactive
```

To tworzy wymagany plik konfiguracji Intlayer. Aby przełączyć się na Intlayer za kulisami, zaktualizuj swój `next.config.ts`:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Co się dzieje za kulisami

Plugin `createNextI18n` komponuje natywne zachowanie Next.js wraz z podstawową wtyczką `next-intlayer`, wstrzykując wszystkie wymagane aliasy Webpack/Turbopack dla `next-i18next`, `react-i18next` i `i18next`.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation` opakowuje twój `App` w `IntlayerProvider`. `serverSideTranslations` nie ładuje żadnego JSON do props strony, ponieważ słowniki są kompilowane podczas builda: zwraca jedynie strukturę `_nextI18Next`, której oczekują twoje strony.
- **Hooki klienckie:** Delegują natychmiast do `@intlayer/react-i18next` zachowując wszystkie funkcje formatowania, liczby mnogiej i zagnieżdżone przestrzenie nazw.
- **`getT` (App Router):** język pochodzi z opcji `lng`, potem z root param `localeParamName`, nagłówka `headerName`, cookie `cookieName`, locale rozpoznanej przez `next-intlayer` (nagłówek `x-intlayer-locale`, cookie locale, `Accept-Language`), a na końcu z `fallbackLng`. Plugin włącza root params tylko tam, gdzie Next.js udostępnia `next/root-params`: w Next.js 16 lub w Next.js 15 z `experimental.rootParams` / `cacheComponents`. W Next.js 14, a także w 15 bez tej flagi, `getT` nigdy nie importuje tego modułu, więc build nie wymaga żadnego obejścia: przekaż `lng` albo pozwól, by proxy ustawił nagłówek locale.
- **Optymalizacja buildu:** build zna `getT`, `useT` i `<Trans>` z `next-i18next/server` i `next-i18next/client` oraz zachowuje i przycina ich słowniki tak jak dla `useIntlayer`.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Czy z Intlayer nadal potrzebuję `public/locales` i `next-i18next.config.js`?">

Możesz zachować oba. [Reguła treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "i18next"` czyta pliki JSON z `public/locales` w czasie budowania. Plugin odczytuje `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` i `interpolation.escapeValue` z `next-i18next.config.js` i wstawia je inline, więc strony zachowują te ustawienia.

</Question>

<Question title="Jak zmienić język w App Router z `@intlayer/next-i18next`?">

Użyj `useChangeLanguage` z `next-i18next/client`, tak jak wcześniej. Zapisuje ciasteczko języka (domyślnie `i18next`), przełącza język po stronie klienta i wywołuje `router.refresh()`, aby Server Components wyrenderowały się ponownie. URL się nie zmienia.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="Czy adapter `next-i18next` działa z Turbopack i webpack?">

Tak. `createNextI18n()` zapisuje aliasy dla `next-i18next`, `react-i18next` i `i18next` zarówno w `turbopack.resolveAlias`, jak i w webpackowym `resolve.alias`, oraz dodaje te pakiety do `transpilePackages`. Pages Router wymaga tego ostatniego kroku, inaczej Node załadowałby na serwerze oryginalną bibliotekę. Twoja istniejąca funkcja `webpack` nadal się wykonuje.

</Question>

</FAQ>
