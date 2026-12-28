---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Testowanie brakujących tłumaczeń
description: Dowiedz się, jak testować i identyfikować brakujące tłumaczenia w swoich słownikach.
keywords:
  - Test
  - Brakujące tłumaczenia
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Testowanie brakujących tłumaczeń

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Twoje pliki JSON i18n, sprawdzone i uzupełnione przez AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Alias:

- `npx intlayer test`

Wyświetla brakujące tłumaczenia w każdym skonfigurowanym locale, według klucza słownika. Kończy się kodem 1, gdy brakuje wymaganego locale.

## Przykładowy wynik:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Lokalizacje: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Wymagane lokalizacje: en
Brakujące lokalizacje: pl, tr, es
Brakujące wymagane lokalizacje: -
Łączna liczba brakujących lokalizacji: 3
Łączna liczba brakujących wymaganych lokalizacji: 0
```

## Argumenty:

**Opcje konfiguracji:**

- **`--env`**: Określ środowisko (np. `development`, `production`).
- **`--env-file [envFile]`**: Podaj niestandardowy plik środowiskowy do załadowania zmiennych.
- **`--base-dir`**: Określ katalog bazowy dla projektu.

> Przykład: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer test --no-cache`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer test --ci`

**Opcje przygotowania:**

- **`--build`**: Buduje słowniki przed testowaniem, aby zapewnić aktualność treści. Wartość true wymusi budowanie, false pominie budowanie, undefined pozwoli na użycie pamięci podręcznej budowania.

**Opcje logowania:**

- **`--verbose`**: Włącza szczegółowe logowanie do debugowania. (domyślnie true przy użyciu CLI)

  > Przykład: `npx intlayer content test --verbose`

## Przykład:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
