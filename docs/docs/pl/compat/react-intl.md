---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

W Vite dodaj `reactIntlVitePlugin()`: podczas builda przekierowuje `react-intl` na `@intlayer/react-intl`. Przy innym bundlerze, na przykład z Next.js, sam zmień importy i dodaj plugin Intlayer dla swojego bundlera (`withIntlayer` z `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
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
