---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: angular-intlayer Paketdokumentation
description: Angular-spezifische Integration für Intlayer, stellt Provider und Services für Angular-Anwendungen bereit.
keywords:
  - angular-intlayer
  - angular
  - Internationalisierung
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. usePathname-Dienstprogramm hinzugefügt"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Vereinheitlichte Dokumentation für alle Exporte"
author: aymericzip
---

# angular-intlayer Paket

Das Paket `angular-intlayer` stellt die notwendigen Werkzeuge zur Integration von Intlayer in Angular-Anwendungen bereit. Es enthält Provider und Services zur Handhabung mehrsprachiger Inhalte.

## Installation

```bash
npm install angular-intlayer
```

## Exporte

Import:

```tsx
import "angular-intlayer";
```

### Einrichtung

| Funktion          | Beschreibung                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `provideIntlayer` | Funktion, um Intlayer in Ihrer Angular-Anwendung bereitzustellen. |

### Hooks

| Hook                   | Beschreibung                                                                                                                 | Zugehöriges Dokument                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Basierend auf `useDictionary`, injiziert es jedoch eine optimierte Version des Dictionarys aus der generierten Deklaration.  | -                                                                                                                     |
| `useDictionary`        | Verarbeitet Objekte, die wie Dictionaries aussehen (key, content). Verarbeitet `t()`-Übersetzungen, Enumerationen usw.       | -                                                                                                                     |
| `useDictionaryAsync`   | Wie `useDictionary`, behandelt jedoch asynchrone Dictionaries.                                                               | -                                                                                                                     |
| `useDictionaryDynamic` | Wie `useDictionary`, behandelt jedoch dynamische Dictionaries.                                                               | -                                                                                                                     |
| `useLocale`            | Gibt die aktuelle Locale und eine Funktion zurück, um diese zu setzen.                                                       | -                                                                                                                     |
| `usePathname`          | Gibt den aktuellen Pfad als `Signal<string>` ohne das Gebietsschema-Segment zurück. Reaktiv auf `popstate` via `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Gibt das Intl-Objekt für die aktuelle Locale zurück (`angular-intlayer/format`).                                             | -                                                                                                                     |
| `useLoadDynamic`       | Hook zum Laden dynamischer Dictionaries.                                                                                     | -                                                                                                                     |

### HTML und Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Funktion                            | Beschreibung                                                                                                                            | Zugehöriges Dokument                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Gibt eine Funktion zurück, die einen `html()`- oder `md()`-Knoten für `[innerHTML]` rendert. Jeder andere Wert kommt als String zurück. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Registriert die Komponenten der eigenen Tags von `html()`-Knoten.                                                                       | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Registriert die Komponenten der eigenen Tags von `md()`-Knoten.                                                                         | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/angular-intlayer/useTrustedHTML.md) |

### Komponenten

| Komponente                                  | Beschreibung                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Rendert einen Content-Knoten; `html()`- und `md()`-Knoten werden als HTML gerendert. |
