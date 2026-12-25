---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Dokumentation der validatePrefix-Funktion | intlayer
description: "Nutzen Sie validatePrefix, um zu prüfen, ob ein URL-Segment laut Ihrer Intlayer-Konfiguration ein gültiges Locale-Präfix ist."
keywords:
  - validatePrefix
  - Übersetzung
  - Intlayer
  - intlayer
  - Internationalisierung
  - Dokumentation
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Dokumentation initialisiert"
author: aymericzip
---

# Dokumentation der validatePrefix-Funktion

Die Funktion `validatePrefix` prüft, ob ein URL-Segment laut Konfiguration ein gültiges Locale-Präfix ist.

## Verwendung

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Ausgabe: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Ausgabe: { isValid: false, localePrefix: undefined }
```

## Parameter

| Parameter | Typ      | Beschreibung                                                                                                                              |
| --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | Das zu prüfende Segment, ohne Schrägstriche (`'fr'`). Ein optionales zweites Argument überschreibt `locales`, `defaultLocale` und `mode`. |

## Rückgabewert

Ein Objekt `{ isValid, localePrefix }`. `isValid` ist in den Modi `no-prefix` und `search-params` immer `true`, ebenso für Segmente, die nicht wie ein Locale-Code aussehen.
