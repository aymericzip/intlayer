---
createdAt: 2024-08-11
updatedAt: 2026-12-20
priority: 5
title: "intlayer standalone: Intlayer dla dowolnej strony"
description: "Zbuduj jeden bundle JavaScript z Intlayer i potrzebnymi pakietami, do użycia na stronach bez menedżera pakietów i bundlera."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Dodanie flagi `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Inicjalizacja dokumentacji polecenia standalone"
author: aymericzip
---

# Samodzielny Pakiet (Standalone Bundle)

Polecenie `standalone` pozwala na utworzenie samodzielnego pakietu JavaScript zawierającego Intlayer oraz inne określone pakiety. Jest to szczególnie przydatne przy używaniu Intlayer w środowiskach bez menedżera pakietów lub bundlera, takich jak prosta aplikacja HTML/JS.

Pakiet wykorzystuje [esbuild](https://esbuild.github.io/) do połączenia żądanych pakietów i ich zależności w jeden plik, który można łatwo zaimportować do dowolnego projektu internetowego.

## Użycie

```bash packageManager="npm"
npx intlayer standalone --packages [pakiety...] [opcje]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [pakiety...] [opcje]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [pakiety...] [opcje]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [pakiety...] [opcje]
```

## Opcje

- `-o, --outfile [outfile]` - Opcjonalnie. Nazwa pliku wyjściowego. Domyślnie: `intlayer-bundle.js`.
- `--packages [pakiety...]` - Wymagane. Lista pakietów do dołączenia do pakietu (np. `intlayer`, `vanilla-intlayer`).
- `--version [version]` - Opcjonalnie. Wersja pakietów do spakowania. Jeśli nie określono, domyślnie używana jest wersja Intlayer CLI.
- `--minify` - Opcjonalnie. Czy zminimalizować wynik. Domyślnie: `true`.
- `--platform [platform]` - Opcjonalnie. Platforma docelowa dla pakietu (np. `browser`, `node`). Domyślnie: `browser`.
- `--format [format]` - Opcjonalnie. Format wyjściowy pakietu (np. `esm`, `cjs`, `iife`). Domyślnie: `esm`.

## Opcje Ogólne

- `--env-file [envFile]` - Plik środowiskowy.
- `-e, --env [env]` - Środowisko.
- `--base-dir [baseDir]` - Katalog bazowy.
- `--no-cache` - Wyłącz pamięć podręczną.
- `--ci` - Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.
- `--verbose` - Szczegółowe dane wyjściowe.

## Przykłady:

### Tworzenie pakietu dla Vanilla JS:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

Utworzy to plik `intlayer.js` zawierający pakiety `intlayer` i `vanilla-intlayer`, zminimalizowany i w formacie ESM, gotowy do użycia w przeglądarce za pomocą tagu `<script>`.

### Pakowanie konkretnej wersji:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Pakowanie w innym formacie:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## Co to robi:

1. **Tworzy tymczasowe środowisko** - Konfiguruje tymczasowy katalog do zarządzania zależnościami.
2. **Instaluje pakiety** - Używa `npm` lub `bun` (jeśli jest dostępny) do zainstalowania żądanych pakietów i ich zależności.
3. **Generuje punkt wejścia** - Tworzy tymczasowy plik punktu wejścia, który eksportuje wszystkie żądane pakiety i udostępnia je jako zmienne globalne podczas uruchamiania w przeglądarce.
4. **Pakuje za pomocą esbuild** - Używa esbuild do połączenia wszystkiego w jeden plik, stosując minimalizację i formatowanie zgodnie z żądaniem.
5. **Generuje plik** - Zapisuje wynikowy pakiet do określonej ścieżki wyjściowej.

## Zmienne Globalne

Gdy pakiet zostanie załadowany w przeglądarce, udostępnia żądane pakiety jako zmienne globalne w obiekcie `window`. Nazwy zmiennych pochodzą od nazw pakietów (np. `intlayer` staje się `Intlayer`, `vanilla-intlayer` staje się `VanillaIntlayer`).

```javascript
// Dostęp do Intlayer z pakietu
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
