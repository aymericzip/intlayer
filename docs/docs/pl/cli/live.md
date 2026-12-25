---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: synchronizacja treści Studio w runtime"
description: "Użyj Live Content w Intlayer, aby wprowadzać zmiany z Studio do działającej aplikacji bez przebudowy i ponownego wdrożenia."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Polecenia Live Content

Live Content stosuje zmiany treści ze Studio w działającej aplikacji, bez przebudowy i ponownego wdrożenia. Aktualizacje są przesyłane strumieniowo do serwera Live Content, który odświeża słowniki czytane przez aplikację. Zobacz [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` działa przed aplikacją (`npx intlayer live 3000:4143 --with 'next start'`) albo na własnym porcie (`npx intlayer live --with 'next start'`). Zobacz [schematy obu konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) oraz [jak sprawdzić, czy to działa](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

## Argumenty:

- **`[ports]`**: Port publiczny i port aplikacji, np. `3000:4143`. `intlayer live` obsługuje aplikację i trasy live na pierwszym porcie. Zobacz [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md).

- **`--with`**: Polecenie uruchamiające aplikację. `intlayer live` kończy się razem z nią, z tym samym kodem wyjścia.

  > Przykład: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Plik przechowujący treść ze Studio między uruchomieniami. Jest serwowany przy starcie, gdy Studio jest nieosiągalne, i ignorowany, jeśli jest starszy niż build.

  > Przykład: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Opcje konfiguracji:**

- **`--base-dir`**: Określ katalog bazowy projektu. Aby pobrać konfigurację intlayer, polecenie będzie szukać pliku `intlayer.config.{ts,js,json,cjs,mjs}` w katalogu bazowym.

- **`--no-cache`**: Wyłącz pamięć podręczną.

  > Przykład: `npx intlayer live --no-cache`

- **`--ci`**: Uruchamia polecenie w każdym projekcie Intlayer w monorepo (lub tylko w bieżącym, gdy uruchomione z katalogu projektu). Dane uwierzytelniające dla poszczególnych projektów można wstrzyknąć przez `INTLAYER_PROJECT_CREDENTIALS`, obiekt JSON mapujący ścieżkę projektu na `{ "clientId", "clientSecret" }`.

  > Przykład: `npx intlayer live --ci`

**Opcje logowania:**

- **`--verbose`**: Włącz szczegółowe logowanie do debugowania. (domyślnie włączone przy użyciu CLI)
