---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Falsche Locale aus URL abgerufen
description: "Beheben Sie eine falsche Locale aus der URL in Next.js, etwa „about“ statt „en“, mit der von Intlayer erwarteten [locale]-Ordnerstruktur."
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - konfiguration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Falsche Locale aus URL abgerufen

## Problembeschreibung

Beim Versuch, den Locale-Parameter aus der URL abzurufen, kann es vorkommen, dass der Locale-Wert falsch ist:

```js
const { locale } = await params;
console.log(locale); // gibt "about" zurück anstelle der erwarteten Locale
```

## Lösung

### 1. Überprüfen Sie die Dateistruktur

Stellen Sie sicher, dass Ihr Next.js App-Router-Pfad dieser Struktur folgt:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Überprüfen Sie die Middleware-Konfiguration

Das Problem tritt häufig auf, wenn die Middleware nicht vorhanden ist oder nicht ausgelöst wird. Die Middleware-Datei sollte sich befinden unter:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

Im Standardmodus `prefix-no-default` schreibt diese Middleware Routen ohne Präfix um. Zum Beispiel schreibt sie `/about` intern in `/en/about` um.

### 3. URL-Muster basierend auf der Konfiguration

#### Standardkonfiguration (`routing.mode: 'prefix-no-default'`)

- Englisch: `/about`
- Französisch: `/fr/about`
- Spanisch: `/es/about`

#### Mit `routing.mode: 'prefix-all'`

- Englisch: `/en/about`
- Französisch: `/fr/about`
- Spanisch: `/es/about`

#### Mit `routing.mode: 'no-prefix'`

- Englisch: `/about`
- Französisch: `/about`
- Spanisch: `/about`
- Spanisch: `/es/about`

Für weitere Details zu diesen Konfigurationsoptionen siehe die [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).
