---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: adapter zgodności dla react-i18next"
description: "Zachowaj kod react-i18next i serwuj go przez Intlayer: zainstaluj @intlayer/react-i18next, ustaw aliasy importów i zobacz, co adapter zmienia pod spodem."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: adapter zgodności dla react-i18next

Aby zapoznać się z kompletnym i szczegółowym samouczkiem krok po kroku, zapraszamy do naszego pełnego [Przewodnika migracji z react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md).

- [Przewodnika migracji z react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_react-i18next_to_intlayer.md)

Korzystając z adaptera compat Intlayer możesz przeprowadzić migrację z `react-i18next` bez żadnych zmian importów kodu źródłowego.

## Co zrobić

Aby zainicjować projekt, uruchom:

```bash
npx intlayer init --interactive
```

Podczas inicjalizacji, Intlayer zainstaluje `@intlayer/react-i18next` i stworzy `intlayer.config.ts`. W swoim bundlerze (takim jak Vite), zastosuj wtyczkę Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

W Astro użyj integracji z `astro-intlayer/compat`. Zastępuje ona `intlayer()` i plugin Vite, a importy `react-i18next` pozostają bez zmian:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Co się dzieje za kulisami

Plugin `reactI18next()` opakuje podstawową wtyczkę `vite-intlayer` i wstrzykuje aliasy rozwiązania dla `react-i18next` i `i18next`, przekierowując je do `@intlayer/react-i18next` i `@intlayer/i18next`.

- **`useTranslation` & `withTranslation`:** Przepisane na natywnych hookach Intlayer, z uzupełnianiem TypeScript dla kluczy słownika. Obsługują przestrzenie nazw (np. `t('namespace:key')`) oraz `fallbackNS` ustawione na instancji i18next zarejestrowanej przez `initReactI18next`. Klucze z przestrzeni nazw zadeklarowanych w `CustomTypeOptions['fallbackNS']` i18next również przechodzą sprawdzanie typów. Interpolowane wartości nie są escapowane do HTML, ponieważ React sam escapuje renderowany tekst.
- **Liczba mnoga i kontekst:** Obsługuje sufiks-bazowaną pluralizację i18next (`key_one`, `key_other`) używając natywnego `Intl.PluralRules` i sufiksów kontekstu (`key_male`).
- **Komponent `<Trans>`:** wdrożony ponownie, obsługuje prop `components`, formy obiektu i tablicy oraz numerowane tagi `<1>...</1>` mapowane bezpośrednio na węzły React, w tym tagi zagnieżdżone (`<1>a <1>b</1></1>`). Bez `defaults` children służą jako domyślna wiadomość, a gdy brakuje `i18nKey`, także jako klucz. Wartości przekazane w `values` renderują się jako tekst: znaczniki w wartości nigdy nie stają się elementem, tak jak w react-i18next.
- **Instancja `i18n`:** rozwiązuje klucze bezpośrednio ze słowników Intlayer bez pobierania dużych plików JSON, co znacznie zmniejsza bundle. Język instancji zarejestrowanej przez `initReactI18next` lub przekazanej do `I18nextProvider` steruje komponentami: `init({ lng })` i `i18n.changeLanguage()` przełączają locale, a locale providera Intlayer (routing, pamięć) pozostaje z nim zsynchronizowane.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować `initReactI18next` i `I18nextProvider` z Intlayer?">

Tak. Język instancji zarejestrowanej przez `initReactI18next` lub przekazanej do `I18nextProvider` steruje komponentami, a `i18n.changeLanguage()` przełącza locale. Provider Intlayer jest z nią synchronizowany. Usuń opcję `resources` i jej importy JSON: adapter je ignoruje i czyta skompilowane słowniki.

</Question>

<Question title="Dlaczego przetłumaczona wartość nie jest escapowana jako HTML w `useTranslation`?">

`useTranslation` i `<Trans>` zostawiają interpolowane wartości bez escapowania, ponieważ React już escapuje renderowany tekst, więc podwójne escapowanie pokazałoby na ekranie encje takie jak `&amp;`. Wartości przekazane do `<Trans>` przez `values` też renderują się jako tekst, więc markup w wartości od użytkownika nigdy nie staje się elementem.

</Question>

<Question title="Czy potrzebuję własnego aliasu Vite dla `react-i18next` i `i18next`?">

Nie. `reactI18next()` z `@intlayer/react-i18next/plugin` dodaje oba aliasy i uruchamia build Intlayer, więc importy zostają bez zmian. TypeScript nie śledzi aliasów bundlera: importuj z `@intlayer/react-i18next` tam, gdzie chcesz sprawdzać klucze względem słowników.

</Question>

</FAQ>
