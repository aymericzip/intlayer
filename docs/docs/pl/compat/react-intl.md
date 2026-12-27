---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migracja z React Intl do Intlayer"
description: "Dowiedz się, jak przeprowadzić migrację aplikacji React z react-intl do Intlayer za pomocą adaptera kompatybilności."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migracja z React Intl do Intlayer

Adapter kompatybilności obsługuje ICU MessageFormat i wszystkie istniejące komponenty `Formatted*` z `react-intl` (FormatJS), więc możesz przenieść aplikację React na Intlayer.

## Co zrobić

Zacznij uruchamiając polecenie inicjalizacji w swoim projekcie:

```bash
npx intlayer init --interactive
```

W Vite dodaj `reactIntl()`: podczas builda przekierowuje `react-intl` na `@intlayer/react-intl`. Przy innym bundlerze, na przykład z Next.js, sam zmień importy i dodaj plugin Intlayer dla swojego bundlera (`withIntlayer` z `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

W Astro użyj integracji z `astro-intlayer/compat`. Zastępuje ona `intlayer()` i plugin Vite, a importy `react-intl` pozostają bez zmian:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Co się dzieje za kulisami

Zachowujesz `IntlProvider`, bez propa `messages`: build wyodrębnia klucze, a wiadomości pochodzą w runtime ze słowników Intlayer. Importy pozostawione jako `react-intl` zachowują jego typy: importuj z `@intlayer/react-intl`, aby typować id wiadomości.

- **ICU MessageFormat:** Intlayer używa `resolveMessage(..., 'icu')` resolver, który w pełni obsługuje pluralizację ICU, selekcję, formatowanie daty/liczb i tagi bogatego tekstu natywnie.
- **Metoda i wywoływane JSX:** `intl.formatMessage({ id: 'a.b' })` i `<FormattedMessage id="a.b">` są identyfikowane przez wtyczki kompilera Intlayer (`@intlayer/babel` / `@intlayer/swc`), konwertując płaskie klucze punktowe tak aby pierwszy segment prawidłowo rozwiązywał klucz słownika Intlayer.
- **Formatery:** `<FormattedNumber>`, `<FormattedDate>` itd., stanowią most do natywnego `core/formatters` używając `Intl`.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

Konfigurację krok po kroku opisuje [przewodnik migracji z react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-intl_to_intlayer.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować pliki `lang/en.json` z react-intl?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "react-intl"`, wskazującą pliki takie jak `./src/lang/${locale}.json`. Pierwszy segment każdego id staje się słownikiem Intlayer, więc `home.title` znajduje się w słowniku `home`. Gdy Intlayer zapisuje tłumaczenia z powrotem, plik zachowuje płaską strukturę.

</Question>

<Question title="Czy `createIntl` działa poza komponentami React z Intlayer?">

Tak. `createIntl` z `@intlayer/react-intl` zwraca `IntlShape` oparty na skompilowanych słownikach, którego można użyć w trasie serwerowej lub funkcji pomocniczej. Argumenty `messages` i `cache` są akceptowane, ale nieużywane.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="Czy `formats`, `defaultRichTextElements` i `onError` nadal działają?">

Tak. Nadal przekazuj je do `IntlProvider` lub `createIntl`, razem z `timeZone`: obowiązują dla każdego komunikatu i formattera. `messages` i `onWarn` są akceptowane dla zgodności API i nic nie robią, ponieważ Intlayer ładuje komunikaty z własnych słowników. Usuń importy JSON, które zasilały `messages`, aby nie trafiały do bundle.

</Question>

</FAQ>
