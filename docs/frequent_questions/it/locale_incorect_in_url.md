---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Locale Errato Recuperato dall'URL
description: "Correggi una locale errata letta dall'URL in Next.js, come «about» invece di «en», usando la struttura di cartelle [locale] prevista da Intlayer."
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configurazione
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Locale Errato Recuperato dall'URL

## Descrizione del Problema

Quando si tenta di accedere al parametro locale dall'URL, potresti incontrare un problema in cui il valore del locale è errato:

```js
const { locale } = await params;
console.log(locale); // restituisce "about" invece del locale previsto
```

## Soluzione

### 1. Verifica la Struttura dei File

Assicurati che il percorso del router della tua app Next.js segua questa struttura:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Verifica la Configurazione del Middleware

Il problema si verifica spesso quando il middleware non è presente o non viene attivato. Il file del middleware dovrebbe trovarsi in:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

Nella modalità predefinita `prefix-no-default`, questo middleware riscrive le rotte senza prefisso. Ad esempio, riscrive internamente `/about` in `/en/about`.

### 3. Modelli di URL Basati sulla Configurazione

#### Configurazione Predefinita (`routing.mode: 'prefix-no-default'`)

- Inglese: `/about`
- Francese: `/fr/about`
- Spagnolo: `/es/about`

#### Con `routing.mode: 'prefix-all'`

- Inglese: `/en/about`
- Francese: `/fr/about`
- Spagnolo: `/es/about`

#### Con `routing.mode: 'no-prefix'`

- Inglese: `/about`
- Francese: `/about`
- Spagnolo: `/about`

Per maggiori dettagli su queste opzioni di configurazione, consulta la [Documentazione sulla Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).
