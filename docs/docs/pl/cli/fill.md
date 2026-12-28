---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: tłumaczenie słowników z AI"
description: "Uzupełniaj brakujące tłumaczenia, sprawdzaj istniejące i tłumacz słowniki Intlayer za pomocą AI z CLI, lokalnie lub w CI."
keywords:
  - Wypełnianie
  - Audyt
  - Tłumaczenie
  - Słowniki
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Wypełnianie / audyt / tłumaczenie słowników

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` sprawdza pliki deklaracji treści pod kątem brakujących tłumaczeń, niespójności strukturalnych i niezgodności typów, a następnie zapisuje aktualizacje, które utrzymują słowniki spójne i kompletne.

<iframe title="Twoje pliki JSON i18n, sprawdzone i uzupełnione przez AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Kluczowe punkty:

- Dzieli duże pliki JSON na fragmenty, aby pozostać w granicach kontekstu modelu AI.
- Ponawia tłumaczenie, jeśli format wyjściowy jest nieprawidłowy.
- Zawiera kontekst specyficzny dla aplikacji i pliku, aby poprawić dokładność tłumaczenia.
- W przypadku treści wyodrębnionych przez kompilator wysyła komponent źródłowy razem ze stringami, aby każdy z nich był tłumaczony ze świadomością, gdzie jest wyświetlany (przycisk, nagłówek, placeholder…).
- W trybie `complete` nigdy nie nadpisuje istniejących tłumaczeń.
- Przetwarza pliki, fragmenty i lokalizacje równolegle przy użyciu systemu kolejki, aby zwiększyć szybkość.

## Alias:

- `fill` nie ma aliasu: `intlayer dictionary` (`dictionaries`, `dic`) grupuje tylko `build`, `watch`, `pull` i `push`.

## Przykłady wyjścia:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Argumenty:

**Opcje listy plików:**

- **`-f, --file [files...]`**: Lista konkretnych plików deklaracji treści do audytu. Jeśli nie zostanie podana, audytowane będą wszystkie znalezione pliki `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` zgodnie z konfiguracją.

  > Przykład: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filtrowanie słowników na podstawie kluczy. Jeśli nie zostanie podane, audytowane będą wszystkie słowniki.

  > Przykład: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filtrowanie słowników na podstawie kluczy (alias dla --keys).

  > Przykład: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Wykluczanie słowników na podstawie kluczy. Jeśli nie zostanie podane, audytowane będą wszystkie słowniki.

  > Przykład: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Wykluczanie słowników na podstawie kluczy (alias dla --excluded-keys).

  > Przykład: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filtruje słowniki po ścieżce pliku. Dopasowanie jest dokładne, względem katalogu bazowego: wzorce glob nie są rozwijane.

  > Przykład: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Opcje wyjścia wpisów:**

- **`--source-locale [sourceLocale]`**: Źródłowa lokalizacja do tłumaczenia. Jeśli nie zostanie podana, zostanie użyta domyślna lokalizacja z Twojej konfiguracji.

- **`--output-locales [outputLocales...]`**: Docelowe lokalizacje do tłumaczenia. Jeśli nie zostaną podane, zostaną użyte wszystkie lokalizacje z Twojej konfiguracji z wyjątkiem lokalizacji źródłowej.

- **`--mode [mode]`**: Tryb tłumaczenia: `complete`, `review`. Domyślnie `complete`. `complete` wypełni wszystkie brakujące treści, `review` wypełni brakujące treści i przejrzy istniejące klucze.

**Opcje Git:**

- **`--git-diff`**: Uruchom tylko na słownikach, które zawierają zmiany od bazy (domyślnie `origin/main`) do bieżącej gałęzi (domyślnie `HEAD`).
- **`--git-diff-base`**: Określ bazowe odniesienie dla różnic git (domyślnie `origin/main`).
- **`--git-diff-current`**: Określ bieżące odniesienie dla różnic git (domyślnie `HEAD`).
- **`--uncommitted`**: Uwzględnij niezacommitowane zmiany.
- **`--unpushed`**: Uwzględnij niepushowane zmiany.
- **`--untracked`**: Uwzględnij nieśledzone pliki.

  > Przykład: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Przykład: `npx intlayer fill --uncommitted --unpushed --untracked`

**Opcje AI:**

- **`--model [model]`**: Model AI do użycia przy tłumaczeniu (domyślnie: `claude-haiku-5-5`). Stosowany tylko z własnym kluczem API albo z `ollama` / `lmstudio`.
- **`--provider [provider]`**: Dostawca AI do użycia przy tłumaczeniu. Domyślnie `ai.provider` z konfiguracji, w przeciwnym razie `anthropic`.
- **`--temperature [temperature]`**: Ustawienie temperatury dla modelu AI.
- **`--api-key [apiKey]`**: Podaj własny klucz API dla usługi AI.
- **`--custom-prompt [prompt]`**: Podaj niestandardowe polecenie dla instrukcji tłumaczenia.
- **`--application-context [applicationContext]`**: Podaj dodatkowy kontekst dla tłumaczenia AI.
- **`--data-serialization [dataSerialization]`**: Format serializacji danych dla funkcji AI w Intlayer. Opcje: `json` (standardowy, niezawodny), `toon` (mniej tokenów, mniej spójny).

  > Przykład: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Moja aplikacja to sklep z kotami"`

  **Opcje zmiennych środowiskowych:**

- **`-e, --env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file [envFile]`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.

  > Przykład: `npx intlayer fill --env-file .env.production.local`

  > Przykład: `npx intlayer fill --env production`

**Opcje konfiguracji:**

- **`--base-dir`**: Określ katalog bazowy dla projektu.

  > Przykład: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer fill --no-cache`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer fill --ci`

**Opcje przygotowania:**

- **`--build`**: Wymusza zbudowanie słowników przed uzupełnianiem, `--build false` je pomija. Bez tej opcji używana jest pamięć podręczna budowania.

- **`--skip-metadata`**: Pomiń uzupełnianie brakujących metadanych (opis, tytuł, tagi) dla słowników.

- **`--no-component-context`**: Nie wysyłaj do AI komponentu źródłowego słowników wyodrębnionych przez kompilator. Domyślnie kod komponentu (obcięty do 30 000 znaków) jest dołączany do żądania tłumaczenia jako kontekst.

**Opcje logowania:**

- **`--verbose`**: Włącz szczegółowe logowanie do debugowania. (domyślnie true przy użyciu CLI)

## Tłumaczenie z Claude Code, Codex lub OpenCode

Jeśli jesteś już zalogowany do agenta do kodowania, `intlayer fill` może tłumaczyć za jego pomocą. Klucz API nie jest potrzebny:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Aby używać go domyślnie, ustaw providera w konfiguracji:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Zainstaluj CLI agenta i zaloguj się, a potem zainstaluj `@intlayer/ai` w projekcie.
- Intlayer uruchamia CLI na Twoim komputerze i nigdy nie odczytuje jego danych logowania. Użycie jest liczone na Twoim koncie i w jego limitach.
- `claude-code` domyślnie używa modelu `haiku`, a `codex` i `opencode` wybierają własny. Zmienisz go przez `--model`.
- Jeśli w środowisku jest ustawiony `ANTHROPIC_API_KEY`, Claude Code używa tego klucza zamiast Twojej subskrypcji.
- Ci providerzy działają tylko w CLI, nie w Studio. `--temperature` nie ma na nich wpływu.

## Przykład:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

To polecenie przetłumaczy zawartość z angielskiego na francuski i hiszpański dla wszystkich plików deklaracji zawartości w katalogu `src/home/` używając modelu Claude Haiku 5.5.

## Często Zadawane Pytania

<FAQ>

<Question title="Czy potrzebuję konta Intlayer, aby tłumaczyć za pomocą intlayer fill?">

Nie. Z własnym kluczem dostawcy AI (`--api-key` lub `ai.apiKey` w konfiguracji) i zainstalowanym pakietem `@intlayer/ai` tłumaczenie działa na Twoim komputerze, a płacisz swojemu dostawcy. Ollama nie wymaga klucza. Bez lokalnego klucza polecenie przechodzi przez backend Intlayer, który wymaga danych dostępowych do Studio (`npx intlayer login`).

</Question>

<Question title="Jakich dostawców AI obsługuje intlayer fill?">

Domyślny jest Anthropic. Możesz też ustawić `ai.provider` lub `--provider` na OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI albo lokalny model z Ollama i inne. [Opis konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md) wymienia wszystkie akceptowane wartości. Model wybierzesz przez `ai.model` lub `--model`.

</Question>

<Question title="Jak przetłumaczyć tylko treść zmienioną w pull requeście?">

Uruchom `fill` z `--git-diff`. Ogranicza to działanie do słowników ze zmianami między referencją bazową a bieżącą, domyślnie `origin/main` i `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

W CI pobierz wystarczająco dużo historii git, aby gałąź bazowa była dostępna.

</Question>

</FAQ>
