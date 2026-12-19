---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: pobieranie i wysyłanie konfiguracji"
description: "Wyświetl rozwiązaną konfigurację za pomocą CLI Intlayer i wyślij ją do Intlayer CMS, aby panel i projekt pozostały zsynchronizowane."
keywords:
  - Konfiguracja
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Dodano polecenie `configuration migrate`"
author: aymericzip
---

# Zarządzanie konfiguracją

## Pobierz konfigurację

Polecenie `configuration get` pobiera aktualną konfigurację dla Intlayer, w szczególności ustawienia lokalizacji. Jest to przydatne do weryfikacji Twojej konfiguracji.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumenty:

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--verbose`**: Włącz szczegółowe logowanie w celu debugowania. (domyślnie true przy użyciu CLI)
- **`--no-cache`**: Wyłącz pamięć podręczną.
- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

## Prześlij konfigurację

Polecenie `configuration push` przesyła Twoją konfigurację do Intlayer CMS i edytora. Ten krok jest niezbędny, aby umożliwić korzystanie z zewnętrznych słowników w Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumenty:

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file`**: Podaj niestandardowy plik środowiskowy do ładowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy projektu.
- **`--verbose`**: Włącz szczegółowe logowanie w celu debugowania. (domyślnie true przy użyciu CLI)
- **`--no-cache`**: Wyłącz pamięć podręczną.
- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

Poprzez przesłanie konfiguracji, Twój projekt jest w pełni zintegrowany z Intlayer CMS, co umożliwia płynne zarządzanie słownikami w zespołach.

## Migracja konfiguracji

Polecenie `configuration migrate` przenosi klucze z v9 w pliku konfiguracyjnym na ich miejsce w v10: `editor` do `auth`, `cms` i `liveSync`. Edytuje plik w miejscu i zachowuje każdą wartość w zapisanej postaci, łącznie z odwołaniami do `process.env`. `npx intlayer upgrade` uruchamia je za Ciebie.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumenty:

- **`--file`**: Plik konfiguracyjny do migracji, względem katalogu bazowego, na przykład preset (domyślnie: `intlayer.config.*`).
- **`--dry-run`**: Wyświetla klucze do przeniesienia bez zapisywania pliku.
- **`--base-dir`**: Określ katalog bazowy projektu.
