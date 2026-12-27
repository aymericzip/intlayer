---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Dodano konfigurację dla Astro"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

W Astro użyj integracji z `astro-intlayer/compat`. Zastępuje ona `intlayer()` i plugin Vite, a importy `@lingui/*` pozostają bez zmian:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Co się dzieje za kulisami

Lingui wykorzystuje makra (takie jak `` t`Hello ${name}` `` i `<Trans>`) które są kompilowane w wywołania czasu wykonywania takie jak `i18n._(id, values)`.

Za kulisami:

- **Makra:** Kompilują się jak wcześniej, więc kod źródłowy się nie zmienia.
- **Tłumaczenie czasu wykonywania:** Podstawione aliasem `i18n._()` czyta słowniki Intlayer, budowane z twoich katalogów przez [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md). Używaj jawnych id komunikatów: id generowane z tekstu źródłowego nie są rozwiązywane w katalogach.
- **Możliwości ICU:** Parser ICU Intlayer obsługuje plural, select i pozostałe warianty ICU, z takim samym wynikiem renderowania.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

Konfigurację krok po kroku opisuje [przewodnik migracji z Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_lingui_to_intlayer.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować katalogi `.po` z Lingui w Intlayer?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "lingui"`. Plik taki jak `locales/en/messages.po` staje się słownikiem `messages`, a katalogi JSON z `@lingui/format-json` działają z tą samą regułą.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="Czy `i18n.load()` nadal działa po przejściu na `@intlayer/lingui`?">

Tak, jako fallback. Komunikaty przekazane do `i18n.load()` lub `loadAndActivate()` są używane, gdy id brakuje w skompilowanych słownikach, które mają pierwszeństwo. Te katalogi nadal trafiają do bundle, a adapter loguje ostrzeżenie w trybie developerskim, więc usuń importy, gdy reguła treści je obejmie.

</Question>

<Question title="Dlaczego aplikacja pokazuje komunikat źródłowy zamiast tłumaczenia?">

Nie znaleziono id, więc adapter sięga po `message` zapisane w kodzie, a potem po id. Zwykle przyczyną jest id wygenerowane z tekstu źródłowego. Nadaj każdemu komunikatowi jawne id zgodne z katalogiem, na przykład `t({ id: "hero.title", message: "Welcome" })` lub `<Trans id="hero.title">`.

</Question>

</FAQ>
