---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: adapter zgodności dla i18next"
description: "Zachowaj kod i18next i serwuj go przez Intlayer: zainstaluj @intlayer/i18next, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Dodano konfigurację dla Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: adapter zgodności dla i18next

Aby zapoznać się z szczegółowym samouczkiem krok po kroku, zapraszamy do naszego pełnego [Przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md).

- [Przewodnika migracji z i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next` odwzorowuje podstawowe zachowanie `i18next` w czasie działania: twoje aplikacje vanilla i moduły wewnętrzne zachowują tę samą składnię.

## Co zrobić

Aby rozpocząć, zainicjuj Intlayer w swoim projekcie:

```bash
npx intlayer init --interactive
```

Jeśli używasz Vite, dołącz plugin Intlayer aby przekierować importy do `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` już dodaje plugin Vite Intlayer i wykrywa `@intlayer/i18next` po instalacji: nie dodawaj `i18nextVitePlugin()`. Alias zachowuje importy `i18next` w twoim kodzie:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Co się dzieje za kulisami

Plugin `i18nextVitePlugin` aliasuje importy `i18next` do `@intlayer/i18next`, unikając obciążenia bundle z włączeniami plików JSON.

- **Konfiguracja instancji:** `createInstance` poprawnie parsuje i stosuje rezerwowe ustawienia przestrzeni nazw, korzystając z rurociągu kompilacji Intlayer dla pobierania słownika.
- **Interpolacja:** Natywna obsługa zamian `{{name}}` i zagnieżdżania `$t(key)` rekursywnie.
- **Kontekst i liczba mnoga:** Identyfikuje i rozwiązuje formaty sufiksów takie jak `key_male` i `key_one`/`key_other`, obliczając względem standardu `Intl.PluralRules`.
- **Zwracanie obiektów:** Tryb `returnObjects: true` bezpiecznie wyodrębnia drzewa ze słowników Intlayer.
- **Typowanie:** klucze i typy zwracane przez `getFixedT` pochodzą z twoich słowników Intlayer. Klucze z przestrzeni nazw zadeklarowanych w `CustomTypeOptions['fallbackNS']` i18next również przechodzą sprawdzanie typów.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Dlaczego `t()` zwraca klucz po przejściu na `@intlayer/i18next`?">

Adapter nie znalazł pasującego wpisu w skompilowanych słownikach. Każda przestrzeń nazw i18next jest kluczem słownika, więc sprawdź, czy istnieje słownik o tej nazwie i czy zawiera dany klucz. Dla domyślnej przestrzeni `translation` adapter sięga awaryjnie do słownika `index`, budowanego z jednego pliku na locale. Opcja `resources` jest ignorowana, więc komunikaty przekazane do `init()` nigdy nie są czytane.

</Question>

<Question title="Czy pluginy backendu i wykrywania języka i18next działają z Intlayer?">

Adapter nie używa ich do ładowania ani wykrywania czegokolwiek. Komunikaty pochodzą ze słowników skompilowanych w czasie budowania, więc `i18next-http-backend` nie ma czego pobierać i możesz go usunąć. Metoda `detect()` detektora języka nigdy nie jest wywoływana: ustaw język opcją `lng` lub przez `i18next.changeLanguage()`. Pluginy loggera zarejestrowane przez `use()` nadal działają.

</Question>

<Question title="Czy mogę zachować pliki tłumaczeń JSON z i18next w Intlayer?">

Tak. Wskaż je [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "i18next"`, aby placeholdery `{{name}}` były parsowane. Intlayer czyta pliki w czasie budowania i obserwuje je w trybie developerskim.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
