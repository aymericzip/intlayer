---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer push: wysyłanie słowników do Studio"
description: "Wyślij lokalne słowniki Intlayer do edytora wizualnego i Studio, aby tłumacze i menedżerowie treści mogli je edytować."
keywords:
  - Wysyłanie
  - Słowniki
  - CLI
  - Intlayer
  - Edytor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - push
author: aymericzip
---

# Wysyłanie słowników

```bash packageManager="npm"
npx intlayer dictionary push
```

```bash packageManager="yarn"
yarn intlayer dictionary push
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push
```

```bash packageManager="bun"
bun x intlayer dictionary push
```

Przy zainstalowanym [edytorze intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md) `push` udostępnia słowniki w [Studio](https://studio.intlayer.org/), dzięki czemu zespół może edytować treści bez ruszania kodu.

- [edytor intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_visual_editor.md)

## Alias:

- `npx intlayer dictionaries push`
- `npx intlayer dictionary push`
- `npx intlayer dic push`

## Argumenty:

**Opcje słownika:**

- **`-d`, `--dictionaries`**: identyfikatory słowników do wysłania. Jeśli nie zostaną podane, zostaną wysłane wszystkie słowniki.

  > Przykład: `npx intlayer dictionary push -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: identyfikatory słowników do wysłania (alias dla --dictionaries).

  > Przykład: `npx intlayer dictionary push --dictionary my-dictionary-id my-other-dictionary-id`

**Opcje konfiguracji:**

- **`--base-dir`**: Określ katalog bazowy projektu. Aby pobrać konfigurację intlayer, polecenie będzie szukać pliku `intlayer.config.{ts,js,json,cjs,mjs}` w katalogu bazowym.

  > Przykład: `npx intlayer dictionary push --base-dir ./my-project`

- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer dictionary push --no-cache`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer push --ci`

**Opcje zmiennych środowiskowych:**

- **`--env`**: Określ środowisko (np. `development`, `production`). Przydatne, gdy używasz zmiennych środowiskowych w pliku konfiguracyjnym intlayer.
- **`--env-file`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych. Przydatne, gdy używasz zmiennych środowiskowych w pliku konfiguracyjnym intlayer.

  > Przykład: `npx intlayer dictionary push --env-file .env.production.local`

  > Przykład: `npx intlayer dictionary push --env production`

**Opcje wyjścia:**

- **`-r`, `--delete-locale-dictionary`**: Pomija pytanie o usunięcie katalogów lokalizacji po przesłaniu słowników i usuwa je. Domyślnie, jeśli słownik jest zdefiniowany lokalnie, nadpisze zawartość zdalnych słowników.

  > Przykład: `npx intlayer dictionary push -r`

  > Przykład: `npx intlayer dictionary push --delete-locale-dictionary`

- **`-k`, `--keep-locale-dictionary`**: Pomija pytanie o usunięcie katalogów lokalizacji po przesłaniu słowników i zachowuje je. Domyślnie, jeśli słownik jest zdefiniowany lokalnie, nadpisze zawartość zdalnych słowników.

  > Przykład: `npx intlayer dictionary push -k`

  > Przykład: `npx intlayer dictionary push --keep-locale-dictionary`

**Opcje przygotowania:**

- **`--build`**: Buduje słowniki przed przesłaniem, aby zapewnić aktualność zawartości. Wartość true wymusi budowanie, false pominie budowanie, undefined pozwoli na użycie pamięci podręcznej budowania.

**Opcje logowania:**

- **`--verbose`**: Włącza szczegółowe logowanie do celów debugowania. (domyślnie true przy użyciu CLI)

**Opcje Git:**

- **`--git-diff`**: Uruchamia tylko na słownikach, które zawierają zmiany od bazy (domyślnie `origin/main`) do bieżącej gałęzi (domyślnie `HEAD`).
- **`--git-diff-base`**: Określa bazowe odniesienie dla różnic git (domyślnie `origin/main`).
- **`--git-diff-current`**: Określa bieżące odniesienie dla różnic git (domyślnie `HEAD`).
- **`--uncommitted`**: Uwzględnia niezacommitowane zmiany.
- **`--unpushed`**: Uwzględnia zmiany nieprzesłane do zdalnego repozytorium.
- **`--untracked`**: Uwzględnia pliki nieśledzone przez git.

  > Przykład: `npx intlayer dictionary push --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Przykład: `npx intlayer dictionary push --uncommitted --unpushed --untracked`
