---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migracja z next-intl do Intlayer"
description: "Przenieś aplikację Next.js z next-intl do Intlayer krok po kroku, zaczynając od adaptera @intlayer/next-intl, aby niczego nie zepsuć."
keywords:
  - next-intl
  - intlayer
  - migracja
  - internacjonalizacja
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Pliki komunikatów odczytywane regułą treści zamiast pluginu `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migracja z next-intl do Intlayer

## Dlaczego migrować z next-intl do Intlayer?

<AccordionGroup>
<Accordion header="Rozmiar bundle">

Ładuj tylko treść potrzebną danej stronie, a nie całe pliki JSON. W statycznym buildzie Next.js biblioteka `next-intlayer` waży **5,2 KiB** po gzip, wobec 13,2 KiB dla `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/benchmark/nextjs.md)).

![Rozmiar bibliotek po gzip w statycznym buildzie Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

## Strategia migracji

W istniejącej aplikacji użyj **adaptera kompatybilności**. `@intlayer/next-intl` udostępnia **dokładnie to samo API** co `next-intl`, a Intlayer wykonuje pod spodem pracę tłumaczeniową.

Zachowaj `useTranslations`, `getTranslations`, `NextIntlClientProvider` i resztę: **zmienia się tylko ścieżka importu**, a nie sygnatury wywołań, propsy czy struktura komponentów.

Później możesz przenosić pliki jeden po drugim do bogatszego formatu `.content.ts`, aby zyskać edytor wizualny, Intlayer Studio i treść na poziomie komponentów. To opcjonalne.

## Spis treści

<TOC/>

## Szybka migracja

Poniższe kroki stanowią minimum wymagane do uruchomienia istniejącej aplikacji `next-intl` na Intlayer bez zmian w kodzie.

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

Wykrywa `next-intl` i podłącza za nią Intlayer, bez zmieniania Twoich komponentów:

- instaluje Intlayer i adapter `@intlayer/next-intl`
- przenosi `next-intl` do `devDependencies`, ponieważ adapter zajmuje jej miejsce w bundlu
- tworzy `intlayer.config.ts` z [regułą treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazującą na istniejące pliki komunikatów
- opakowuje `next.config.ts` w plugin adaptera
- nie zmienia Twoich tras, providerów ani layoutów

Z flagą `--interactive` możesz też dodać opcjonalne narzędzia: tłumaczenie przez AI, workflowy GitHub Actions, skille dla agentów, serwer MCP, rozszerzenie VS Code i Studio.

> Agenci AI i joby CI nie mogą odpowiadać na pytania w terminalu: uruchom `npx intlayer init` bez `--interactive`.

Polecenie pomija to, co już jest skonfigurowane, więc można je bezpiecznie uruchomić ponownie. Wszystkie opcje i podpolecenia znajdziesz w [dokumentacji polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md).

- [Dokumentacja polecenia `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/init.md)

Jeśli uruchomiono `init`, kroki od 2 do 4 są już wykonane: sprawdź wygenerowane pliki, aby dokończyć szybką migrację.

</Step>
<Step number={2} title="Instalacja pakietów Intlayer">

Zainstaluj podstawowe pakiety Intlayer i adapter kompatybilności `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Zostaw `next-intl` zainstalowany: adapter deklaruje go jako peer dependency i korzysta z jego typów (wystarczy `devDependencies`). Adapter obsługuje też **routing URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' pasuje do składni ICU placeholder next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** przypisuje locale do jego pliku JSON, licząc od katalogu głównego projektu. W trybie deweloperskim Intlayer obserwuje te pliki. `format: 'next-intl'` parsuje placeholdery ICU, takie jak `{name}` i `{count, plural, one {# item} other {# items}}`.

> Aby zobaczyć pełną listę opcji konfiguracji, zobacz [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).

- [dokumentację konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md)

</Step>
<Step number={4} title="Dodaj plugin Intlayer do Next.js">

Opakuj istniejącą konfigurację Next.js za pomocą `createNextIntlPlugin` z `@intlayer/next-intl/plugin`. To opakowanie komponuje `withIntlayer` **i** rejestruje aliasy `next-intl` → `@intlayer/next-intl` dla Ciebie:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* twoje istniejące opcje konfiguracji */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` opakowuje `withIntlayer`: wykrywa **Webpack** lub **Turbopack**, obserwuje treść, kompiluje słowniki i **wstrzykuje aliasy**, które podczas builda kierują Twoje `import … from 'next-intl'`, w tym `/server`, `/routing`, `/navigation` i `/middleware`, do `@intlayer/next-intl`. Bez zmian w kodzie źródłowym.
>
> Przy zwykłym `withIntlayer` z `next-intlayer/server` słowniki się kompilują, ale aliasy `next-intl` **nie** są dodawane: zmień importy samodzielnie (krok 5).

> **Nie potrzebujesz już `getRequestConfig` ani `loadMessages`.** Intlayer kompiluje wszystkie słowniki w **czasie builda**, więc możesz usunąć `src/i18n.ts`, który ładował bundle JSON przy każdym żądaniu (zostaw tylko części routingu, jeśli nadal używasz `createNavigation`).

</Step>

</Steps>

To wszystko dla szybkiej migracji. Twoja aplikacja teraz działa na Intlayer, zachowując każdy import i API `next-intl`.

> **Typowane klucze tłumaczeń.** Po skompilowaniu słowników zaimportuj `useTranslations` z `@intlayer/next-intl` oraz `getTranslations` z `@intlayer/next-intl/server` (patrz krok 5), aby były typowane na podstawie Twojej treści: IDE podpowiada klucze, a błędne ścieżki to błędy TypeScript podczas builda. Niezmienione importy z `next-intl` zachowują typy oryginalnej biblioteki. Żadna inna konfiguracja nie jest potrzebna.
>
> ```tsx
> // Komponent klienta, 'about' to zarejestrowany klucz słownika
> const t = useTranslations("about");
> t("counter.label"); // ✓ autouzupełnione
> t("does.not.exist"); // ✗ Błąd TypeScript
>
> // Komponent serwera
> const t = await getTranslations("about");
> t("counter.label"); // ✓ typowane
> ```

## Pełna migracja

Poniższe kroki są opcjonalne i można je wykonywać stopniowo. Odblokowują pełny zestaw funkcji Intlayer: edytor wizualny, Intlayer Studio, typizowane pliki zawartości, automatyczne tłumaczenie oparte na AI i wiele innych.

<Steps>
<Step number={5} title="Jawne zmianę nazwy importu (opcjonalnie)" isOptional={true}>

`createNextIntlPlugin()` już tworzy w bundlerze alias `next-intl` → `@intlayer/next-intl`. Aby zależność była jawna w kodzie źródłowym (i używać zwykłego pluginu `withIntlayer`), zmień importy:

| Przed                                                 | Po                                                              |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Importy routingu też mają wersje w adapterze, zmień je tak samo. `createMiddleware` odczytuje locale z `intlayer.config.ts` i ignoruje swój argument:
>
> ```ts
> // Wersje adaptera dla importów routingu z next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` z `@intlayer/next-intl/routing` automatycznie dołącza konfigurację locale z Twojego `intlayer.config.ts`.

</Step>
<Step number={6} title="Włącz automatyzację tłumaczenia opartą na AI" isOptional={true}>

Po podłączeniu Intlayer, możesz użyć jego CLI, aby automatycznie wypełnić brakujące tłumaczenia, korzystając z wybranego przez siebie LLM:

```bash packageManager="npm"
# Test dla brakujących tłumaczeń (dodaj do CI)
npx intlayer test

# Wypełnij brakujące tłumaczenia za pomocą AI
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

Dodaj `OPENAI_API_KEY` (lub klucz preferowanego dostawcy) do pliku `.env`, a następnie rozszerz swój `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> Zapoznaj się z [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md), aby poznać wszystkie dostępne opcje.

- [dokumentacją CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)

</Step>

</Steps>

## Co można usunąć po migracji

Po wdrożeniu `@intlayer/next-intl` można usunąć następujący boilerplate `next-intl`:

| Plik / wzorzec                                        | Dlaczego już nie jest potrzebny                                                                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/i18n.ts` → eksport `getRequestConfig`            | Intlayer kompiluje słowniki w czasie budowania; nie ma ładowania wiadomości dla każdego żądania. Zachowaj plik tylko jeśli eksportuje również pomocniki routingu `createNavigation`. |
| Wywołanie `loadMessages()` / `getMessages()` w layout | `NextIntlClientProvider` z `@intlayer/next-intl` czyta ze skompilowanych danych wyjściowych; prop `messages` nie jest wymagany.                                                      |
| Importy `locales/{locale}/*.json` w layout            | Paczki JSON są potrzebne tylko tak długo, jak reguła treści je odczytuje. Po migracji do plików `.content.ts` możesz usunąć folder JSON.                                             |

Co więcej, Intlayer **wykrywa każdy plik `.content.ts` i `.content.json`** w Twojej codebase (w dowolnym miejscu projektu, poza `node_modules` i wynikami builda). Umieść `about.content.ts` obok `about/page.tsx`, a zostanie uwzględniony podczas builda: bez konfiguracji, importów, rejestracji i centralnego indeksu.

## Konfiguracja TypeScript

Intlayer używa module augmentation aby zapewnić pełny TypeScript intellisense dla Twoich kluczy tłumaczeń. Upewnij się, że Twój `tsconfig.json` zawiera auto-generowane typy:

```json5 fileName="tsconfig.json"
{
  // ... Twoje istniejące konfiguracje TypeScript
  "include": [
    // ... Twoje istniejące konfiguracje TypeScript
    ".intlayer/**/*.ts", // Dołącz auto-generowane typy
  ],
}
```

## Konfiguracja Git

Dodaj wygenerowany katalog Intlayer do swoją `.gitignore`:

```plaintext fileName=".gitignore"
# Ignoruj pliki wygenerowane przez Intlayer
.intlayer
```

## Często Zadawane Pytania

<FAQ>

<Question title="Czy po migracji z next-intl na Intlayer zmienią się moje adresy URL?">

Mogą. Middleware i API nawigacji adaptera stosują `routing.mode` z `intlayer.config.ts`. Domyślne `'prefix-no-default'` odpowiada `localePrefix: 'as-needed'`. next-intl domyślnie ma `'always'`, więc ustaw `mode: 'prefix-all'`, aby zachować `/en/about`. Dla `'never'` użyj `'no-prefix'`.

</Question>

<Question title="Dlaczego przekierowania locale next-intl przestały działać po uruchomieniu intlayer init?">

W nowej konfiguracji dla aplikacji, która ma już bibliotekę i18n, `intlayer init` zapisuje `routing.enableProxy: false`. `createMiddleware` z adaptera używa proxy Intlayer, które wtedy przepuszcza każde żądanie. Usuń tę linię lub ustaw ją na `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Jak przenieść zlokalizowane pathnames z next-intl?">

Przenieś je do `routing.rewrite`. Adapter akceptuje `pathnames` dla zgodności API, ale ich nie stosuje. Zadeklaruj każdą przetłumaczoną ścieżkę przez `nextjsRewrite` z `intlayer/routing`, używając we wzorcach segmentu `[locale]`. Zobacz [niestandardowe przepisania URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/custom_url_rewrites.md).

</Question>

<Question title="Czy odwiedzający zachowają zapisany język po migracji z next-intl?">

Domyślnie nie. next-intl zapisuje wybór w ciasteczku `NEXT_LOCALE`, a Intlayer czyta `INTLAYER_LOCALE`. Middleware adaptera nadal zapisuje `NEXT_LOCALE`, ale aby czytać istniejące ciasteczka, wskaż je w konfiguracji storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Idź dalej

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_with_nextjs_16.md)
