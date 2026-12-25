---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale-Funktionsdokumentation | intlayer
description: "Nutzen Sie getLocale, um die Locale einer Anfrage aus Cookie oder Headern zu erkennen, mit Fallback auf Ihre Standard-Locale."
keywords:
  - getLocale
  - Übersetzung
  - Intlayer
  - intlayer
  - Internationalisierung
  - Dokumentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Dokumentation initialisiert"
author: aymericzip
---

# getLocale-Funktionsdokumentation

Die Funktion `getLocale` erkennt die Locale einer Anfrage. Sie liest die gespeicherte Locale (Cookie oder Header), dann `Accept-Language` und fällt sonst auf die Standard-Locale zurück. Um die Locale aus einer URL oder einem Pfad zu lesen, verwenden Sie [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/exports.md).

## Verwendung

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Ausgabe: 'fr'
```

## Parameter

| Parameter   | Typ                                             | Beschreibung                                     |
| ----------- | ----------------------------------------------- | ------------------------------------------------ |
| `getHeader` | `(name: string) => string \| null \| undefined` | Liest einen Request-Header nach Namen. Optional. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Liest ein Request-Cookie nach Namen. Optional.   |

## Rückgabewert

Ein `Promise` mit der erkannten Locale oder der Standard-Locale.
