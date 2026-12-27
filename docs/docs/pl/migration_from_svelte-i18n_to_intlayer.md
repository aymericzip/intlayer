---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migracja z svelte-i18n do Intlayer"
description: "Przenieś aplikację Svelte lub SvelteKit z svelte-i18n do Intlayer krok po kroku. Stores $_, $date i $number działają dalej dzięki compat adapterowi @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migracja z svelte-i18n do Intlayer

## Dlaczego warto przejść z svelte-i18n na Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundla">

Intlayer wysyła tylko słowniki używane przez każdą stronę, a nie całe pliki locale. Natywna biblioteka `svelte-intlayer` waży **3,8 KiB** po gzip, wobec 16,6 KiB dla `svelte-i18n`. W tej samej aplikacji z 10 stronami w 10 językach strona pobiera **42,7 KB** JavaScriptu zamiast 55,9 KB przy dynamicznym ładowaniu z podziałem oraz 62,2 KB zamiast 106,3 KB przy ładowaniu statycznym ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/svelte.md)). Liczby dotyczą natywnego `svelte-intlayer`, a nie compat adaptera.

![Rozmiar biblioteki zmierzony w Svelte, gzip: 3,8 KiB dla svelte-intlayer, 16,6 KiB dla svelte-i18n, 1,8 KiB dla paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Łatwość utrzymania">

Słowniki są **typowane**: z `useIntlayer` błędny klucz lub pole to błąd TypeScript. Identyfikatory `$_` pozostają zwykłymi stringami. Treści mogą leżeć obok komponentów, które ich używają.

</Accordion>
<Accordion header="Agent AI">

Treść obok komponentów **zmniejsza potrzebny kontekst** dla LLM. Intlayer udostępnia **CLI** do wykrywania brakujących tłumaczeń, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/lsp.md)**, **[serwer MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/mcp_server.md)** oraz **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/agent_skills.md)**.

</Accordion>
<Accordion header="Automatyzacja">

Tłumacz brakujące komunikaty w pipeline CI/CD za pomocą wybranego LLM albo w tle przez [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

</Accordion>
<Accordion header="Skalowanie z osobami nietechnicznymi">

Intlayer udostępnia self-hosted **[edytor wizualny](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)** i **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)**, dzięki którym tłumacze i copywriterzy edytują treść w czasie rzeczywistym.

</Accordion>
</AccordionGroup>

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj [historię i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md).

## Strategie migracji

1. **Compat adapter (zalecany dla istniejących aplikacji)**: zainstaluj `@intlayer/svelte-i18n`. Udostępnia to samo API co `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) i serwuje komunikaty ze słowników Intlayer. ICU MessageFormat działa jak wcześniej.
2. **Pełna migracja**: stopniowo zastępuj stores svelte-i18n przez `useIntlayer` z `svelte-intlayer` i pliki `.content.ts` obok komponentów.

## Spis treści

<TOC/>

## Szybka migracja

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

Wykrywa `svelte-i18n` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/svelte-i18n`
- przenosi `svelte-i18n` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- dodaje `svelteI18n()` do `vite.config.ts`
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, a potem przejdź do kroku 5. W regule treści ustaw `format: "icu"`: `init` zapisuje obecnie `i18next`, który wypisuje `{name}` jako zwykły tekst.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj pakiety Intlayer i adapter zgodności:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Pozostaw `svelte-i18n` zainstalowany (wystarczy w `devDependencies`): niezmienione importy `svelte-i18n` biorą z niego typy TypeScript.

</Step>
<Step number={3} title="Konfiguracja Intlayer">

Skieruj regułę treści na istniejące pliki tłumaczeń. Przy jednym pliku na namespace (`src/locales/en/home.json`) każdy plik staje się słownikiem:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` jest rozwiązywane do pola `title` słownika `home`. Jeśli używasz jednego pliku na locale (`src/locales/en.json`) z zagnieżdżonymi namespaces, użyj zamiast tego `content: ({ locale }) => \`./src/locales/${locale}.json\``: każdy klucz najwyższego poziomu staje się słownikiem.

</Step>
<Step number={4} title="Dodanie pluginu Vite">

`svelteI18n()` uruchamia build Intlayer i tworzy alias `svelte-i18n` na `@intlayer/svelte-i18n`, bez zmian w plikach źródłowych.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> W SvelteKit dodaj `svelteI18n()` po `sveltekit()` w tej samej tablicy `plugins`.

</Step>
<Step number={5} title="Uproszczenie konfiguracji i18n">

Zachowaj `init()`, ale usuń `register()` i `addMessages()`: komunikaty pochodzą ze słowników Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Twoje komponenty działają dalej bez zmian:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Ustawienie `$locale = 'fr'` zmienia język zarówno dla stores svelte-i18n, jak i dla `useIntlayer`.

## Pełna migracja

<Steps>
<Step number={6} title="Jawna zmiana nazw importów (opcjonalnie)" isOptional={true}>

Plugin Vite już obsługuje aliasy. Aby zależność była jawna:

| Przed                                        | Po                                                     |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Przeniesienie treści do plików .content.ts" isOptional={true}>

Nowe komponenty mogą używać natywnej treści Intlayer obok istniejących wywołań svelte-i18n:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Włączenie tłumaczenia przez AI" isOptional={true}>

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

Uzupełnione tłumaczenia są zapisywane z powrotem w Twoich plikach JSON. Konfigurację AI opisuje [dokumentacja CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md).

</Step>
</Steps>

## Co możesz usunąć po migracji

| Plik / wzorzec                           | Dlaczego nie jest już potrzebny                      |
| ---------------------------------------- | ---------------------------------------------------- |
| Wywołania `register()` / `addMessages()` | Słowniki kompiluje i ładuje Intlayer.                |
| `waitLocale()` przed renderowaniem       | Komunikaty są dostępne od razu po ustawieniu locale. |

## Konfiguracja TypeScript

Dodaj wygenerowane typy do `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Konfiguracja Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę nadal ładować część komunikatów w runtime przez register() z svelte-i18n?">

Tak. Adapter zachowuje `register()`, `addMessages()` i `waitLocale()` dla katalogów żyjących poza Intlayer, np. komunikatów pobieranych z własnego API. Komunikaty z plików objętych regułą treści nie potrzebują żadnej z nich, więc usuń loadery, które importowały te pliki.

</Question>

<Question title="Jak przejść z jednego pliku en.json na treść per komponent w Svelte?">

Zacznij od ``content: ({ locale }) => `./src/locales/${locale}.json` ``, aby każdy klucz pierwszego poziomu stał się słownikiem, a wywołania `$_` pozostały bez zmian. Potem przenoś po jednym kluczu do pliku `.content.ts` obok komponentu, czytaj go przez `useIntlayer` z `svelte-intlayer` i usuwaj klucz z każdego pliku JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter dla svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)
- [Reguły treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md)
- [Intlayer z Vite i Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_vite+svelte.md)
- [Intlayer z SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_svelte_kit.md)
- [Edytor wizualny Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
