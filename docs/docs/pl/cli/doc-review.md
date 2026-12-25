---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: przegląd przetłumaczonej dokumentacji"
description: Dowiedz się, jak przeglądać pliki dokumentacji pod kątem jakości, spójności i kompletności w różnych lokalizacjach.
keywords:
  - Przegląd
  - Dokument
  - Dokumentacja
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Dodanie flagi `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Dodaj opcję --log"
author: aymericzip
---

# Przegląd dokumentu

Polecenie `doc review` analizuje pliki dokumentacji pod kątem jakości, spójności i kompletności w różnych lokalizacjach.

## Kluczowe punkty:

- Dzieli duże pliki markdown na chunki mieszczące się w oknie kontekstu modelu AI.
- Pomija chunki już przetłumaczone i niezmienione.
- Przetwarza pliki i locales równolegle za pomocą kolejki.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` i `--locales` są wymagane. Poniższe przykłady je pomijają, aby pokazywać po jednej opcji.

Użyj go, aby sprawdzić, czy już przetłumaczone pliki są poprawne. W większości przypadków:

- Użyj `doc translate`, gdy przetłumaczony plik jeszcze nie istnieje.
- Użyj `doc review`, gdy już istnieje.

> Przegląd całego pliku zużywa więcej tokenów wejściowych niż jego tłumaczenie, ale `doc review` pomija niezmienione części.

## Argumenty:

**Opcje listy plików:**

- **`--doc-pattern [docPattern...]`**: Wzorce glob plików do przeglądu.

  > Przykład: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Wzorce glob plików do wykluczenia.

  > Przykład: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Pomiń plik, jeśli został zmodyfikowany przed podanym czasem.
  - Czas bezwzględny, np. "2025-12-05" (string lub Date)
  - Czas względny w ms, np. `1 * 60 * 60 * 1000` (1 godzina)
  - Odczytuje czas aktualizacji pliku przez `fs.stat`, więc Git lub inne narzędzia modyfikujące pliki mogą na niego wpływać.

  > Przykład: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Pomiń plik, jeśli został zmodyfikowany w podanym czasie.
  - Czas bezwzględny, np. "2025-12-05" (string lub Date)
  - Czas względny w ms, np. `1 * 60 * 60 * 1000` (1 godzina)
  - Odczytuje czas aktualizacji pliku przez `fs.stat`, więc Git lub inne narzędzia modyfikujące pliki mogą na niego wpływać.

  > Przykład: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Pomiń plik, jeśli już istnieje.

  > Przykład: `npx intlayer doc review --skip-if-exists`

**Opcje trybu przeglądu:**

- **`--mode [mode]`**: Sposób działania przeglądu. Domyślnie `apply`.

  - `apply`: tłumaczy rozbieżne bloki za pomocą AI i zapisuje pliki.
  - `report`: bez wywołań AI. Loguje bloki wymagające uwagi (numery linii i treść, bazowe i docelowe locales), aby inny agent mógł napisać tłumaczenia.
  - `synthesis`: bez wywołań AI i bez wyjścia dla poszczególnych bloków. Loguje tylko końcowe podsumowanie.

  > Przykład: `npx intlayer doc review --mode report`

  > Przykład: `npx intlayer doc review --mode synthesis`

Każdy tryb kończy się podsumowaniem: dokumenty zgodne z dokumentem bazowym oraz te z blokami do edycji.

**Opcje wyjścia wpisu:**

- **`--locales [locales...]`**: Docelowe locales do przeglądu.

  > Przykład: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Źródłowa lokalizacja (bazowy dokument), z którą należy porównać.

  > Przykład: `npx intlayer doc review --base-locale en`

**Opcje przetwarzania plików:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Liczba jednocześnie wykonywanych przeglądów (jeden plik w jednym locale). Domyślnie: 3, maks.: 10.

  > Przykład: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Opcje AI:**

- **`--model [model]`**: Model AI (np. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Dostawca AI.
- **`--temperature [temperature]`**: Temperatura modelu AI.
- **`--api-key [apiKey]`**: Własny klucz API do usługi AI.
- **`--application-context [applicationContext]`**: Dodatkowy kontekst dla AI.
- **`--data-serialization [dataSerialization]`**: Format danych funkcji AI: `json` (standardowy, niezawodny), `toon` (mniej tokenów, mniej spójny).
- **`--custom-prompt [prompt]`**: Dostosowuje bazowy prompt przeglądu. W większości przypadków lepiej użyć `--custom-instructions`.

  > Przykład: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Moja aplikacja to sklep z kotami"`

**Opcje zmiennych środowiskowych:**

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file [envFile]`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer doc review --ci`

**Opcje logowania:**

- **`--verbose`**: Włącz szczegółowe logowanie do debugowania. (domyślnie true przy użyciu CLI)

  > Przykład: `npx intlayer doc review --verbose`

**Opcje niestandardowych instrukcji:**

- **`--custom-instructions [customInstructions]`**: Instrukcje dodawane do promptu, np. reguły formatowania lub tłumaczenia URL-i.

  > Przykład: `npx intlayer doc review --custom-instructions "Unikaj tłumaczenia URL-i i zachowaj format markdown"`

  > Przykład: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Opcje Git:**

- **`--git-diff`**: Działa tylko na plikach zmienionych między bazą (domyślnie `origin/main`) a bieżącą gałęzią (domyślnie `HEAD`).
- **`--git-diff-base`**: Określ bazowe odniesienie dla git diff (domyślnie `origin/main`).
- **`--git-diff-current`**: Określ bieżące odniesienie dla git diff (domyślnie `HEAD`).
- **`--uncommitted`**: Uwzględnij niezacommitowane zmiany.
- **`--unpushed`**: Uwzględnij niepushowane zmiany.
- **`--untracked`**: Uwzględnij nieśledzone pliki.

  > Przykład: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Przykład: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Ścieżka pliku wyjściowego powstaje przez zastąpienie tych wzorców:
>
> - `/{{baseLocale}}/` na `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` na `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` na `_{{locale}}.`
> - `{{baseLocale}}_` na `{{locale}}_`
> - `.{{baseLocale}}.` na `.{{locale}}.`
>
> Jeśli żaden wzorzec nie pasuje, `.{{locale}}` jest dodawane przed rozszerzeniem pliku: `./my/file.md` staje się `./my/file.fr.md` dla języka francuskiego.
