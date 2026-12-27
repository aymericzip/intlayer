---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z @nuxtjs/i18n do Intlayer"
description: "Przenieś aplikację Nuxt z @nuxtjs/i18n do Intlayer krok po kroku, zaczynając od adaptera @intlayer/nuxtjs-i18n, aby niczego nie zepsuć."
keywords:
  - "@nuxtjs/i18n"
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
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z @nuxtjs/i18n do Intlayer

## Dlaczego migrować z @nuxtjs/i18n do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. Intlayer pomaga **zmniejszyć bundle i rozmiary stron nawet o 50%**.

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

Ponieważ `@nuxtjs/i18n` jest zasilany przez `vue-i18n` za kulisami, istnieją dwie komplementarne strategie migracji do Intlayer:

1. **Adapter compat (zalecany dla istniejących aplikacji)**: zainstaluj `@intlayer/nuxtjs-i18n`, który zawiera `@intlayer/vue-i18n` i `nuxt-intlayer`. Udostępnia **to samo API** co `@nuxtjs/i18n`, ale tłumaczy za pomocą Intlayer. Twoje `$t`, `useI18n()` i routing Nuxt pozostają bez zmian; zmienia się tylko moduł.

2. **Pełna migracja**: Stopniowo zastępuj API `@nuxtjs/i18n` natywnymi hakami Intlayer (`useIntlayer`) i umieszczaj zawartość w plikach `.content.ts` obok komponentów.

Ten przewodnik obejmuje **Strategię 1** najpierw (adapter compat drop-in), a następnie przechodzi przez opcjonalną pełną migrację.

## Spis treści

<TOC/>

## Szybka migracja

Poniższe kroki to minimum wymagane, aby uruchomić istniejącą aplikację Nuxt w Intlayer bez żadnych zmian kodu w komponentach.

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

Wykrywa `@nuxtjs/i18n` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/nuxtjs-i18n`
- przenosi `@nuxtjs/i18n` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje moduł `@intlayer/nuxtjs-i18n` do `nuxt.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj główne pakiety Intlayer i adapter kompatybilności:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` zawiera `nuxt-intlayer` i `@intlayer/vue-i18n`. `@nuxtjs/i18n` może pozostać zainstalowany (`devDependencies`), gdy usuniesz go z konfiguracji Nuxt.

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Polecenie `intlayer init` tworzy początkowy plik `intlayer.config.ts`. Zaktualizuj go, aby odpowiadał istniejącym locale, i skieruj regułę treści na swoje pliki komunikatów:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Dodaj wszystkie istniejące lokalizacje tutaj
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // pasuje do składni placeholdera vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** mapuje locale na ścieżkę jego pliku JSON od katalogu głównego projektu. Intlayer obserwuje te pliki podczas developmentu. Opcja `format: 'vue-i18n'` zapewnia poprawne parsowanie placeholderów `vue-i18n`.

</Step>
<Step number={4} title="Aktualizacja konfiguracji Nuxt">

Zastąp moduł `@nuxtjs/i18n` modułem `@intlayer/nuxtjs-i18n` w `nuxt.config.ts`. Instaluje on `nuxt-intlayer`, udostępnia `$t` i `<NuxtLinkLocale>`, automatycznie importuje `useI18n()`, `useLocalePath()` i pozostałe composables oraz tworzy alias `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Zastępuje "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Brak konfiguracji i18n do utrzymywania.** Słowniki są kompilowane w czasie **builda**. Lokalizacje, lokalizacja domyślna i routing pochodzą z `intlayer.config.ts` (`routing.mode` zastępuje `strategy`); pozostały klucz `i18n` jest ignorowany.

</Step>

</Steps>

To wszystko dla szybkiej migracji. Twoja aplikacja Nuxt działa teraz na Intlayer, zachowując każdy `$t` i `useI18n()` bez zmian.

## Pełna migracja

Poniższe kroki są opcjonalne i można je wykonywać przyrostowo. Odblokują one pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, typed content files, tłumaczenie wspierane sztuczną inteligencją i wiele więcej.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

Moduł tworzy alias `#i18n` i automatycznie importuje `useI18n()`, ale **nie** tworzy aliasu dla `vue-i18n`. Jeśli Twój kod importuje z `vue-i18n`, zmień te importy:

| Before                               | After                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

To są **drop-in replacements**, nie są wymagane żadne zmiany sygnatur funkcji, argumentów ani typów zwracanych.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Gdy Intlayer jest już skonfigurowany, użyj jego CLI do automatycznego uzupełniania brakujących tłumaczeń:

```bash packageManager="npm"
# Test dla brakujących tłumaczeń (dodaj do CI)
npx intlayer test

# Uzupełnij brakujące tłumaczenia za pomocą AI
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
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> Zobacz [dokumentację CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md) dla wszystkich dostępnych opcji.

- [dokumentację CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co możesz usunąć po migracji

Gdy adapter kompatybilności jest już na miejscu, poniższy boilerplate można usunąć:

| File / pattern                            | Why it's no longer needed                                                                                                                |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | Moduł ją ignoruje: lokalizacje, lokalizacja domyślna i routing pochodzą z `intlayer.config.ts`.                                          |
| `@nuxtjs/i18n` from `package.json`        | Zastąpiony przez `@intlayer/nuxtjs-i18n`. To tylko opcjonalna peer dependency ze względu na typy.                                        |
| JSON language bundles (`locales/*.json`)  | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON. |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (domyślnie w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `my-component.content.ts` obok `MyComponent.vue`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfiguruj TypeScript

Intlayer używa module augmentation, aby zapewnić pełny TypeScript intellisense dla twoich kluczy tłumaczeń. Upewnij się, że twój `tsconfig.json` zawiera auto-generowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Uwzględnij auto-generowane typy
  ],
}
```

Moduł Nuxt już dodaje je do tsconfig generowanego przez Nuxt.

## Konfiguracja Git

Dodaj wygenerowany przez Intlayer katalog do `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Jak przełożyć opcję strategy z @nuxtjs/i18n na Intlayer?">

Ustaw `routing.mode` w `intlayer.config.ts`: `prefix_except_default` to `'prefix-no-default'` (domyślny), `prefix` to `'prefix-all'`, a `no_prefix` to `'no-prefix'`. Nie ma odpowiednika `prefix_and_default`, więc jeśli na nim polegasz, zaplanuj przekierowania.

</Question>

<Question title="Czy odwiedzający zachowają preferencję języka po rezygnacji z @nuxtjs/i18n?">

Domyślnie nie. `@nuxtjs/i18n` zwykle zapisuje ją w ciasteczku `i18n_redirected`, a Intlayer czyta `INTLAYER_LOCALE`. Aby uwzględnić istniejące ciasteczka, wskaż swoje w konfiguracji: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Jeśli zmieniałeś `cookieKey`, użyj własnej nazwy.

</Question>

<Question title="Czy muszę zmieniać importy #i18n i vue-i18n w Nuxt?">

Importy `#i18n` nadal działają: moduł je aliasuje i auto-importuje `useI18n()`, `useLocalePath()` i `useSwitchLocalePath()`. Nie aliasuje `vue-i18n`, więc każdy bezpośredni import z `vue-i18n` zmień na `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+vue.md)
