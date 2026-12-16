---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Dokumentation des @intlayer/cli-Pakets"
description: CLI-Tool für Intlayer, das Befehle zum Erstellen und Prüfen von Wörterbüchern bereitstellt.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - Internationalisierung
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` entfernt, das CLI wird über `@intlayer/cli` ausgeliefert"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Vereinheitlichte Dokumentation für alle Exporte"
author: aymericzip
---

# Paket @intlayer/cli

Das Paket `@intlayer/cli` bietet eine Reihe von Befehlen zum Verwalten von Intlayer-Wörterbüchern und der Konfiguration.

## Installation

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

> Wenn das Paket `intlayer` bereits installiert ist, wird das CLI automatisch mitinstalliert. Sie können diesen Schritt überspringen.

## Exporte

### CLI-Befehle (Funktionen)

Das Paket exportiert Funktionen, die die CLI-Befehle antreiben und es Ihnen ermöglichen, Intlayer-Operationen programmgesteuert auszulösen.

Importieren:

```tsx
import { build } from "@intlayer/cli";
```

| Funktion                  | Beschreibung                                                    |
| ------------------------- | --------------------------------------------------------------- |
| `build`                   | Erstellt die Intlayer-Wörterbücher.                             |
| `liveSync`                | Synchronisiert Wörterbücher in Echtzeit.                        |
| `pull`                    | Holt Wörterbücher aus einer entfernten Quelle.                  |
| `push`                    | Schiebt Wörterbücher zu einer entfernten Quelle.                |
| `testMissingTranslations` | Führt Tests für Wörterbücher durch.                             |
| `fill`                    | Füllt Wörterbücher mit fehlenden Übersetzungen mithilfe von KI. |
| `reviewDoc`               | Überprüft die Dokumentation auf Internationalisierungsaspekte.  |
| `translateDoc`            | Übersetzt die Dokumentation mithilfe von KI.                    |
