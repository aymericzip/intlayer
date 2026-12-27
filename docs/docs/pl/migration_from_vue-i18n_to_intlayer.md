---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z vue-i18n do Intlayer"
description: "Przenieś aplikację Vue lub Nuxt z vue-i18n do Intlayer krok po kroku, zaczynając od adaptera @intlayer/vue-i18n, aby niczego nie zepsuć."
keywords:
  - vue-i18n
  - intlayer
  - migracja
  - internacjonalizacja
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z vue-i18n do Intlayer

## Dlaczego migrować z vue-i18n do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. Natywna biblioteka `vue-intlayer` waży **5,3 KiB** po gzip, wobec 27,3 KiB dla `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/vue.md)).

![Rozmiar biblioteki (gzip): 5,3 KiB dla vue-intlayer, 27,3 KiB dla vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

</Accordion>
<Accordion header="Łatwość utrzymania">

Treść o ograniczonym zakresie **ułatwia utrzymanie** dużych aplikacji: duplikuj lub usuwaj folder funkcjonalności bez przeglądania całej codebase z treścią. Intlayer jest też **w pełni typowany**, co pomaga zachować poprawność treści.

Intlayer ma też **najaktywniejszy rozwój** w ekosystemie i18n: szybkie poprawki, regularnie nowe adaptery frameworków i core API dopracowywane na podstawie opinii z produkcji.

</Accordion>
<Accordion header="Agent AI">

Kolokacja treści **zmniejsza kontekst** potrzebny LLM-om. **CLI** do wykrywania brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** i **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)** poprawiają też developer experience przy pracy z agentami AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)

</Accordion>
<Accordion header="Automatyzacja">

Użyj automatyzacji do tłumaczenia w pipeline CI/CD korzystając z wybranego LLM za koszt dostawcy AI. Intlayer oferuje również **kompilator** do automatycznego wyodrębniania zawartości, a także [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md), która pomaga **tłumaczyć w tle**.

- [platforma internetowa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
<Accordion header="Wydajność">

Łączenie dużych plików JSON z komponentami może prowadzić do problemów z wydajnością i reaktywnością. Intlayer optymalizuje ładowanie zawartości w czasie budowania.

</Accordion>
<Accordion header="Skalowanie wraz z non-dev">

**Self-hostowany [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)** pozwalają tłumaczom, copywriterom i współpracownikom zarządzać wielojęzyczną treścią w **czasie rzeczywistym**. Treść można przechowywać lokalnie, zdalnie lub w obu miejscach.

- [edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Strategie migracji

Istnieją dwie komplementarne strategie migracji z `vue-i18n` do Intlayer:

1. **Adapter compat (rekomendowany dla istniejących aplikacji)**: Zainstaluj `@intlayer/vue-i18n` (dla komponentów Vue). Ten pakiet ujawnia **dokładnie ten sam API** co `vue-i18n`, ale deleguje całą pracę tłumaczenia do Intlayer za kulisami. Zachowujesz istniejące `$t`, `useI18n()` i `<i18n-t>`, jedyną zmianą jest ścieżka importu i inicjalizacja.

2. **Pełna migracja**: Stopniowo zastępuj API `vue-i18n` natywnymi hakami Intlayer (`useIntlayer`) i umieszczaj zawartość w plikach `.content.ts` obok komponentów.

Ten przewodnik obejmuje **Strategię 1** najpierw (adapter compat drop-in), a następnie przechodzi przez opcjonalną pełną migrację.

## Spis treści

<TOC/>

## Szybka migracja

Następujące kroki są minimalne wymagane aby uruchomić istniejącą aplikację `vue-i18n` na Intlayer bez zmian kodu w komponentach.

<Steps>
<Step number={1} title="Szybka konfiguracja z `intlayer init`">

Uruchom polecenie `init` w katalogu głównym projektu:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Wykrywa `vue-i18n` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/vue-i18n`
- przenosi `vue-i18n` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje `vueI18nVitePlugin` do `vite.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety rdzenia Intlayer i adapter compat:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Zostaw `vue-i18n` zainstalowany: adapter deklaruje go jako peer dependency i korzysta z jego typów (wystarczy `devDependencies`).

</Step>
<Step number={3} title="Konfiguruj Intlayer">

Polecenie `intlayer init` tworzy początkowy plik `intlayer.config.ts`. Zaktualizuj go, aby odpowiadał istniejącym locale, i skieruj regułę treści na swoje pliki komunikatów:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Dodaj wszystkie istniejące lokale tutaj
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // pasuje do składni placeholdera vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** mapuje locale na ścieżkę jego pliku JSON od katalogu głównego projektu. Intlayer obserwuje te pliki podczas developmentu. Opcja `format: 'vue-i18n'` zapewnia poprawne parsowanie placeholderów `vue-i18n`.

</Step>
<Step number={4} title="Dodaj wtyczkę Intlayer do swojego bundlera">

Opakuj konfigurację bundlera pluginem compat. Łączy on podstawowy plugin Intlayer, obserwuje treść i **wstrzykuje alias modułu**, który podczas builda kieruje Twoje `import … from 'vue-i18n'` do `@intlayer/vue-i18n`. Bez zmian w kodzie źródłowym.

**Dla Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` opakowuje plugin `intlayer()` z `vite-intlayer` i dodaje alias `vue-i18n`. Zwykły plugin `intlayer()` kompiluje słowniki, ale **nie** dodaje aliasu: wtedy zmień importy samodzielnie (krok 5).

**Dla Nuxt:**

Jeśli używasz `@nuxtjs/i18n`, zastąp go przez [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md), który zawiera `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Zastępuje "@nuxtjs/i18n"
});
```

> **Nie ma komunikatów locale do ładowania.** Intlayer kompiluje wszystkie słowniki podczas **builda**. W aplikacji Vue zostaw `createI18n()` i `app.use(i18n)`: rejestrują `$t`, `<i18n-t>` i `v-t`.

</Step>

</Steps>

To koniec szybkiej migracji. Twoja aplikacja działa teraz na Intlayer, zachowując każdy import `vue-i18n` i API bez zmian.

> **Typowane klucze tłumaczeń.** Po skompilowaniu słowników zaimportuj `useI18n` z `@intlayer/vue-i18n` (patrz krok 5) i przekaż opcję `namespace`, aby był typowany na podstawie Twojej treści: IDE podpowiada klucze, a błędne ścieżki to błędy TypeScript podczas builda. Niezmienione importy z `vue-i18n` zachowują typy oryginalnej biblioteki. Żadna inna konfiguracja nie jest potrzebna.
>
> ```ts
> // 'about' to zarejestrowany klucz słownika
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
> ```

## Pełna migracja

Poniższe kroki są opcjonalne i mogą być wykonywane stopniowo. Odblokowują pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, pliki zawartości z typami, tłumaczenie wspierane przez AI i wiele więcej.

<Steps>
<Step number={5} title="Jawne zmianę nazwy importu (opcjonalnie)" isOptional={true}>

`vueI18nVitePlugin()` już tworzy w bundlerze alias `vue-i18n` → `@intlayer/vue-i18n`. Aby zależność była jawna w kodzie źródłowym, zmień importy:

| Przed                                   | Po                                                |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

Są to **zamiany plug-and-play**, nie są wymagane żadne zmiany w sygnaturach funkcji, argumentach ani typach zwracanych.

</Step>
<Step number={6} title="Włącz automatyczne tłumaczenie wspierane przez AI" isOptional={true}>

Po połączeniu Intlayer, użyj jego CLI, aby automatycznie uzupełnić brakujące tłumaczenia:

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Dodaj konfigurację AI do `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Aby uzyskać wszystkie dostępne opcje, zapoznaj się z [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

- [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co możesz usunąć po migracji

Gdy adapter compat jest już na miejscu, oto który boilerplate `vue-i18n` usunąć, a który zostawić:

| File / pattern                            | Co zrobić                                                                                                                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Opcja `messages` w `createI18n()`         | Usuń: słowniki są kompilowane podczas builda, `messages` to tylko fallback. Wywołanie `createI18n()` zostaw.                                 |
| Rejestracja pluginu Vue (`app.use(i18n)`) | Z adapterem zostaw: rejestruje `$t`, `<i18n-t>` i `v-t`. Po pełnej migracji na `useIntlayer` zastąp ją `app.use(intlayer)` z `vue-intlayer`. |
| JSON language bundles (`locales/*.json`)  | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON.     |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `my-component.content.ts` obok `MyComponent.vue`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfiguruj TypeScript

Intlayer używa module augmentation, aby zapewnić pełną intellisense TypeScript dla twoich kluczy tłumaczeń. Upewnij się, że twój `tsconfig.json` zawiera auto-generowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Uwzględnij auto-generowane typy
  ],
}
```

## Konfiguracja Git

Dodaj wygenerowany przez Intlayer katalog do `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Czy muszę przejść na Composition API, aby migrować z vue-i18n?">

Nie. `createI18n()` z adaptera akceptuje `legacy: true` i rejestruje `$t`, `$tc`, `$te`, `$d`, `$n` i `$i18n` dla komponentów Options API. Możesz zachować ten styl podczas migracji i przenosić komponenty na `useI18n()` lub `useIntlayer`, gdy będziesz je przerabiać.

</Question>

<Question title="Czy mogę migrować aplikację Vue z vue-i18n na useIntlayer po jednym komponencie?">

Tak. Z adapterem `app.use(i18n)` instaluje też Intlayer, więc komponenty używające `$t` i komponenty wywołujące `useIntlayer` z `vue-intlayer` działają obok siebie. Przenoś do pliku `.content.ts` po jednym kluczu pierwszego poziomu z JSON i usuwaj go z JSON, aby deklarowało go jedno źródło.

</Question>

<Question title="Dlaczego po migracji zmiany w opcji messages z createI18n są ignorowane?">

Po wdrożeniu adaptera `messages` to tylko fallback: treść pochodzi ze słowników skompilowanych z Twoich plików. Edytuj plik komunikatów wskazany przez regułę treści, a potem usuń opcję `messages` i jej importy JSON, które inaczej zostałyby w bundle.

</Question>

</FAQ>

## Przejdź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)
