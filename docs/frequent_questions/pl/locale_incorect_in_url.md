---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Niepoprawny lokalizator pobrany z URL
description: "Napraw nieprawidłowe locale odczytane z URL w Next.js, np. „about” zamiast „en”, używając struktury folderów [locale], której oczekuje Intlayer."
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Niepoprawny lokalizator pobrany z URL

## Opis problemu

Podczas próby uzyskania parametru locale z URL możesz napotkać problem, gdzie wartość locale jest niepoprawna:

```js
const { locale } = await params;
console.log(locale); // zwraca "about" zamiast oczekiwanego lokalizatora
```

## Rozwiązanie

### 1. Sprawdź strukturę plików

Upewnij się, że ścieżka routera aplikacji Next.js ma następującą strukturę:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Sprawdź konfigurację middleware

Problem często występuje, gdy middleware nie jest obecny lub nie jest wywoływany. Plik middleware powinien znajdować się w lokalizacji:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

W domyślnym trybie `prefix-no-default` ten middleware przepisuje trasy bez prefiksu. Na przykład wewnętrznie przepisuje `/about` na `/en/about`.

### 3. Wzorce URL w zależności od konfiguracji

#### Domyślna konfiguracja (`routing.mode: 'prefix-no-default'`)

- Angielski: `/about`
- Francuski: `/fr/about`
- Hiszpański: `/es/about`

#### Z `routing.mode: 'prefix-all'`

- Angielski: `/en/about`
- Francuski: `/fr/about`
- Hiszpański: `/es/about`

#### Z `routing.mode: 'no-prefix'`

- Angielski: `/about`
- Francuski: `/about`
- Hiszpański: `/about`

Aby uzyskać więcej informacji na temat tych opcji konfiguracji, zobacz [Dokumentację Konfiguracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/configuration.md).
