---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: tłumaczenie dokumentacji Markdown"
description: Dowiedz się, jak automatycznie tłumaczyć pliki dokumentacji za pomocą usług tłumaczenia AI.
keywords:
  - Tłumaczenie
  - Dokument
  - Dokumentacja
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Tłumaczenie dokumentu

Polecenie `doc translate` automatycznie tłumaczy pliki dokumentacji z bazowego języka na docelowe lokalizacje, wykorzystując usługi tłumaczenia AI.

## Kluczowe punkty:

- Dzieli duże pliki markdown na fragmenty mieszczące się w oknie kontekstowym modelu AI.
- Ponawia fragment, gdy format wyjściowy jest nieprawidłowy.
- Wysyła kontekst aplikacji i sąsiednie fragmenty, aby poprawić dokładność.
- Nadpisuje istniejące tłumaczenia. Użyj `--skip-if-exists`, aby je zachować.
- Przetwarza pliki, fragmenty i lokalizacje równolegle przy użyciu kolejki.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` i `--locales` są wymagane. Poniższe przykłady je pomijają, aby pokazywać jedną opcję naraz.

## Argumenty:

**Opcje listy plików:**

- **`--doc-pattern [docPattern...]`**: Wzorce glob do dopasowania plików dokumentacji do tłumaczenia.

  > Przykład: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Wzorce glob do wykluczenia z tłumaczenia.

  > Przykład: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Pomiń plik, jeśli został zmodyfikowany przed podanym czasem.
  - Czas absolutny, np. "2025-12-05" (string lub Date)
  - Czas względny w ms, np. `1 * 60 * 60 * 1000` (1 godzina)
  - Odczytuje czas aktualizacji przetłumaczonego pliku za pomocą `fs.stat`, więc Git lub inne narzędzia modyfikujące pliki mogą na niego wpływać.

  > Przykład: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Pomiń plik, jeśli został zmodyfikowany w podanym czasie.
  - Czas absolutny, np. "2025-12-05" (string lub Date)
  - Czas względny w ms, np. `1 * 60 * 60 * 1000` (1 godzina)
  - Odczytuje czas aktualizacji przetłumaczonego pliku za pomocą `fs.stat`, więc Git lub inne narzędzia modyfikujące pliki mogą na niego wpływać.

  > Przykład: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Pomiń plik, jeśli już istnieje.

  > Przykład: `npx intlayer doc translate --skip-if-exists`

**Opcje wyjścia wpisu:**

- **`--locales [locales...]`**: Docelowe lokalizacje, na które ma być przetłumaczona dokumentacja.

  > Przykład: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Źródłowa lokalizacja, z której ma być wykonane tłumaczenie.

  > Przykład: `npx intlayer doc translate --base-locale en`

**Opcje przetwarzania plików:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Liczba fragmentów tłumaczonych jednocześnie, łącznie dla wszystkich plików i lokalizacji. Domyślnie: 20.

  > Przykład: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Opcje AI:**

- **`--model [model]`**: Model AI używany do tłumaczenia (np. `gpt-3.5-turbo`).
- **`--provider [provider]`**: Dostawca AI używany do tłumaczenia.
- **`--temperature [temperature]`**: Ustawienie temperatury dla modelu AI.
- **`--api-key [apiKey]`**: Podaj własny klucz API dla usługi AI.
- **`--application-context [applicationContext]`**: Podaj dodatkowy kontekst dla tłumaczenia AI.
- **`--data-serialization [dataSerialization]`**: Format serializacji danych dla funkcji AI w Intlayer. Opcje: `json` (standardowy, niezawodny), `toon` (mniej tokenów, mniej spójny).
- **`--custom-prompt [prompt]`**: Dostosowuje bazowy prompt tłumaczenia. W większości przypadków lepiej użyć `--custom-instructions`.

  > Przykład: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Moja aplikacja to sklep z kotami"`

**Opcje zmiennych środowiskowych:**

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file [envFile]`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer doc translate --ci`

**Opcje logowania:**

- **`--verbose`**: Włącz szczegółowe logowanie do debugowania. (domyślnie true przy użyciu CLI)

  > Przykład: `npx intlayer doc translate --verbose`

**Opcje niestandardowych instrukcji:**

- **`--custom-instructions [customInstructions]`**: Instrukcje dodawane do promptu, np. reguły formatowania lub tłumaczenia URL.

  > Przykład: `npx intlayer doc translate --custom-instructions "Unikaj tłumaczenia URL-i i zachowaj format markdown"`

  > Przykład: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Opcje Git:**

- **`--git-diff`**: Uruchom tylko na plikach zmienionych między bazą (domyślnie `origin/main`) a bieżącą gałęzią (domyślnie `HEAD`).
- **`--git-diff-base`**: Określ bazowe odniesienie dla git diff (domyślnie `origin/main`).
- **`--git-diff-current`**: Określ bieżące odniesienie dla git diff (domyślnie `HEAD`).
- **`--uncommitted`**: Uwzględnij niezacommitowane zmiany.
- **`--unpushed`**: Uwzględnij niepushowane zmiany.
- **`--untracked`**: Uwzględnij nieśledzone pliki.

  > Przykład: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Przykład: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Ścieżka pliku wyjściowego powstaje przez zastąpienie tych wzorców:
>
> - `/{{baseLocale}}/` na `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` na `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` na `_{{locale}}.`
> - `{{baseLocale}}_` na `{{locale}}_`
> - `.{{baseLocale}}.` na `.{{locale}}.`
>
> Jeśli żaden wzorzec nie pasuje, `.{{locale}}` jest dodawane przed rozszerzeniem pliku: `./my/file.md` staje się `./my/file.fr.md` dla francuskiego.
