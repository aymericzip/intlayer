---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Documentazione del pacchetto @intlayer/cli"
description: Strumento CLI per Intlayer che fornisce comandi per la costruzione e l'audit dei dizionari.
keywords:
  - "@intlayer/cli"
  - cli
  - strumenti
  - internazionalizzazione
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` rimosso, la CLI è distribuita in `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentazione unificata per tutte le esportazioni"
author: aymericzip
---

# Pacchetto @intlayer/cli

Il pacchetto `@intlayer/cli` fornisce un insieme di comandi per gestire i dizionari e la configurazione di Intlayer.

## Installazione

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Se il pacchetto `intlayer` è già installato, la CLI viene installata automaticamente. Puoi saltare questo passaggio.

## Esportazioni

### Comandi CLI (Funzioni)

Il pacchetto esporta funzioni che alimentano i comandi CLI, permettendoti di avviare operazioni di Intlayer programmaticamente.

Importazione:

```tsx
import { build } from "@intlayer/cli";
```

| Funzione                  | Descrizione                                               |
| ------------------------- | --------------------------------------------------------- |
| `build`                   | Costruisce i dizionari Intlayer.                          |
| `liveContent`             | Sincronizza i dizionari in tempo reale.                   |
| `pull`                    | Scarica i dizionari da una sorgente remota.               |
| `push`                    | Invia i dizionari a una sorgente remota.                  |
| `testMissingTranslations` | Esegue test sui dizionari.                                |
| `fill`                    | Compila i dizionari con traduzioni mancanti usando AI.    |
| `reviewDoc`               | Revisiona la documentazione per l'internazionalizzazione. |
| `translateDoc`            | Traduce la documentazione usando l'AI.                    |
