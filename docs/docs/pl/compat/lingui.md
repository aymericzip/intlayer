---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migracja z Lingui do Intlayer"
description: "Dowiedz się, jak przeprowadzić migrację aplikacji z Lingui do Intlayer za pomocą adaptera kompatybilności."
keywords:
  - lingui
  - intlayer
  - migracja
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

# Migracja z Lingui do Intlayer

Przejście z Lingui na Intlayer zachowuje twój workflow z makrami: makra zostają, a komunikaty dostarcza kompilacja JSON Intlayer.

## Co zrobić

Aby rozpocząć, zainicjuj Intlayer w swoim projekcie:

```bash
npx intlayer init --interactive
```

To tworzy twój `intlayer.config.ts`. Zachowaj `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` w buildzie, uruchamiany _przed_ kompilatorem Intlayer. Następnie dodaj `lingui()` z `@intlayer/lingui/plugin` do konfiguracji Vite: ustawia aliasy `@lingui/core` i `@lingui/react` na `@intlayer/lingui`.

## Co się dzieje za kulisami

Lingui wykorzystuje makra (takie jak `` t`Hello ${name}` `` i `<Trans>`) które są kompilowane w wywołania czasu wykonywania takie jak `i18n._(id, values)`.

Za kulisami:

- **Makra:** Kompilują się jak wcześniej, więc kod źródłowy się nie zmienia.
- **Tłumaczenie czasu wykonywania:** Podstawione aliasem `i18n._()` czyta słowniki Intlayer, budowane z twoich katalogów przez [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md). Używaj jawnych id komunikatów: id generowane z tekstu źródłowego nie są rozwiązywane w katalogach.
- **Możliwości ICU:** Parser ICU Intlayer obsługuje plural, select i pozostałe warianty ICU, z takim samym wynikiem renderowania.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

Konfigurację krok po kroku opisuje [przewodnik migracji z Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_lingui_to_intlayer.md).
