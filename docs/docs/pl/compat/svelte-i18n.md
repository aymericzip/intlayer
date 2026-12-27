---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migracja z Svelte I18n do Intlayer"
description: "Dowiedz się, jak przeprowadzić migrację aplikacji Svelte z svelte-i18n do Intlayer za pomocą adaptera kompatybilności."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `svelteI18n()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migracja z Svelte I18n do Intlayer

Przeniesienie aplikacji Svelte z `svelte-i18n` do Intlayer trwa zaledwie chwilę, korzystając z adaptera compat.

## Co zrobić

Uruchom polecenie init w swoim projekcie:

```bash
npx intlayer init --interactive
```

To generuje `intlayer.config.ts`. Następnie dodaj `svelteI18n()` z `@intlayer/svelte-i18n/plugin` do wtyczek SvelteKit / Vite: ustawia alias `svelte-i18n` na `@intlayer/svelte-i18n`. W regule treści ustaw `format: "icu"`: `init` obecnie zapisuje `i18next`, który wypisuje `{name}` jako zwykły tekst.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

W Astro użyj integracji z `astro-intlayer/compat`. Zastępuje ona `intlayer()` i plugin Vite, a importy `svelte-i18n` pozostają bez zmian:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

## Co się dzieje za kulisami

svelte-i18n opiera się na store'ach (`$_`, `$t`, `$format` itd.) i ICU MessageFormat.

Za kulisami:

- **Sklepy:** `@intlayer/svelte-i18n` implementuje je na nowo. `$_` to store pochodny od bieżącej locale, który zwraca resolver Intlayer.
- **Klucze:** W płaskim kluczu takim jak `$_('home.title')` pierwszy segment wskazuje słownik Intlayer.
- **Składnia ICU:** Parsuje ją współdzielony resolver ICU, podobnie jak `intl-messageformat`.
- **Formatery:** `$date`, `$time` i `$number` używają buforowanych instancji `Intl.DateTimeFormat` / `Intl.NumberFormat` i respektują nazwane formaty.
- **Analiza Babel/SWC:** Analizator Intlayer w czasie budowania czyta wywołania store'ów (`$_`) w plikach `.svelte`, aby wiedzieć, których słowników i pól używasz.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

Konfigurację krok po kroku opisuje [przewodnik migracji z svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_svelte-i18n_to_intlayer.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować pliki JSON z svelte-i18n w Intlayer?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "icu"`, ponieważ svelte-i18n używa ICU MessageFormat. Intlayer czyta pliki w czasie budowania. Przy jednym pliku na przestrzeń nazw `$_('home.title')` odczytuje `title` z `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="Czy `addMessages`, `register` i `waitLocale` nadal działają z Intlayer?">

Tak, dla komunikatów trzymanych poza Intlayer, na przykład katalogów pobieranych w runtime. `addMessages()` kompiluje ich składnię ICU, `register()` ładuje je asynchronicznie, a `waitLocale()` rozwiązuje się po zakończeniu loaderów. Słowniki Intlayer nie wymagają żadnego z tych wywołań, a `$isLoading` to zawsze `false`.

</Question>

<Question title="Co pokazuje `$_`, gdy brakuje tłumaczenia?">

Stosuje kolejność svelte-i18n: żądane locale, potem `fallbackLocale` przekazane do `init()`, potem Twój callback `handleMissingMessage`, potem wartość `default` z wywołania, a na końcu samo id. Widok `home.title` na ekranie zwykle oznacza, że żaden słownik `home` nie ma pola `title`.

</Question>

</FAQ>
