---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: adapter zgodności dla vue-i18n"
description: "Zachowaj kod vue-i18n i serwuj go przez Intlayer: zainstaluj @intlayer/vue-i18n, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: adapter zgodności dla vue-i18n

Jeśli aplikacja używa `vue-i18n`, adapter kompatybilności odwzorowuje jego API, więc możesz przejść na Intlayer bez przepisywania komponentów i hooków tłumaczeń.

## Co zrobić

Aby rozpocząć, po prostu uruchom polecenie inicjalizacji w swoim projekcie:

```bash
npx intlayer init --interactive
```

To tworzy `intlayer.config.ts`. Następnie dodaj plugin Intlayer do konfiguracji Vite, aby przekierować importy `vue-i18n`, i zachowaj `createI18n()` oraz `app.use(i18n)`: rejestrują `$t`, `<i18n-t>` i `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

W Astro użyj integracji z `astro-intlayer/compat`. Zastępuje ona `intlayer()` i plugin Vite, a importy `vue-i18n` pozostają bez zmian:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Co się dzieje za kulisami

Plugin `vueI18n()` wstrzykuje alias modułu do bundlera. Każdy import `vue-i18n` w twoim kodzie będzie transparentnie przekierowany do `@intlayer/vue-i18n`.

**Za kulisami, adapter obsługuje złożoną składnię `vue-i18n` natywnie:**

- **Interpolacja i liczba mnoga:** Rozwiązuje interpolacje `{name}` i listy `{0}`. Liczby mnoga pipe (`"car | cars"`) są konwertowane do węzłów wyliczenia/liczby mnogiej Intlayer na podstawie semantyki pozycjonalnej.
- **Formaty:** Funkcje takie jak `d()` i `n()` opakują `Intl` za kulisami, honorując `datetimeFormats` i `numberFormats` zdefiniowane w opcjach.
- **Stan globalny i lokalny:** `global.locale` jest mapowany na `WritableComputedRef` wspieraną przez klienta Intlayer, tak aby reaktywność zachowywała się dokładnie jak oczekiwana (np. `locale.value = 'fr'`).
- **Dyrektywy:** Dyrektywa `v-t` jest rejestrowana i funkcjonuje normalnie.

Aplikacja renderuje się jak wcześniej, z treścią ze słowników Intlayer, lepszą optymalizacją bundla i integracją ze Studio. Klucze są sprawdzane przez typy, gdy zaimportujesz `useI18n` z `@intlayer/vue-i18n` i przekażesz `namespace`.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować pliki JSON z locale vue-i18n w Intlayer?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "vue-i18n"`, która parsuje placeholdery `{name}` i liczby mnogie rozdzielane pionową kreską. Intlayer czyta pliki w czasie budowania i obserwuje je w trybie developerskim.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="Co dzieje się z opcją `messages` w `createI18n()`?">

Adapter nadal czyta ją jako fallback przy wyszukiwaniu, więc częściowo zmigrowana aplikacja dalej się renderuje. Te importy JSON zostają w bundle, więc usuń je, gdy słowniki obejmą te same klucze. Settery w runtime, takie jak `setLocaleMessage()` i `mergeLocaleMessage()`, tylko logują ostrzeżenie, bo słowniki są kompilowane w czasie budowania.

</Question>

<Question title="Czy Legacy API (`$t`, `this.$i18n`) działa z `@intlayer/vue-i18n`?">

Tak. `app.use(i18n)` rejestruje w aplikacji `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` i `$i18n`, a także komponenty `<i18n-t>`, `<i18n-n>` i `<i18n-d>` oraz dyrektywę `v-t`. Ustawienie `this.$i18n.locale` zmienia locale przez klienta Intlayer, więc oba API współdzielą jeden aktywny język.

</Question>

</FAQ>
