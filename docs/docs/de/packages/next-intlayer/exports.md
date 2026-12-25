---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: next-intlayer Paketdokumentation
description: Next.js-spezifische Integration für Intlayer, die Middleware und Provider für App Router und Page Router bereitstellt.
keywords:
  - next-intlayer
  - nextjs
  - react
  - Internationalisierung
  - i18n
slugs:
  - doc
  - packages
  - next-intlayer
  - exports
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Aktualisierung auf die Next.js >= 9.4.0-Architektur"
  - version: 10.0.0
    date: 2026-06-23
    changes: "usePathname-Dienstprogramm hinzugefügt"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Vereinheitlichte Dokumentation für alle Exporte"
author: aymericzip
---

# next-intlayer-Paket

Das `next-intlayer`-Paket stellt die notwendigen Werkzeuge bereit, um Intlayer in Next.js-Anwendungen zu integrieren. Es unterstützt sowohl den App Router als auch den Page Router und bietet Middleware für locale-basiertes Routing.

## Installation

```bash
npm install next-intlayer
```

## Exporte

### Middleware

Import:

```tsx
import "next-intlayer/middleware";
```

| Funktion             | Beschreibung                                                                                                                                                                   | Zugehörige Dokumentation                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerMiddleware` | Next.js-Middleware, die lokalisierungsbasiertes Routing und Weiterleitungen handhabt. Erkennt die Locale aus Headern/Cookies und leitet zum entsprechenden Locale-Pfad weiter. | [intlayerMiddleware](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/next-intlayer/intlayerMiddleware.md) |

### Konfigurations-Helfer

Importieren:

```tsx
import "next-intlayer/server";
```

| Funktion           | Beschreibung                                                                                                                                                                                                   | Verwandte Doku |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `withIntlayer`     | Asynchroner Helfer zum Umschließen der Next.js-Konfiguration, der sicherstellt, dass Intlayer-Dictionaries vor dem Build vorbereitet werden. Bereitet Content-Dateien vor und richtet webpack/SWC-Plugins ein. | -              |
| `withIntlayerSync` | Synchroner Helfer zum Umschließen der Next.js-Konfiguration, ideal für Konfigurationen, in denen async nicht möglich oder gewünscht ist. Bereitet Dictionaries beim Serverstart nicht vor.                     | -              |

### Provider

Import:

```tsx
import "next-intlayer";
```

oder

```tsx
import "next-intlayer/server";
import "react-intlayer/html"; // HTMLProvider, HTMLRenderer
import "next-intlayer/markdown"; // MarkdownProvider, MarkdownRenderer
import "react-intlayer/server"; // IntlayerServer
```

| Komponente               | Beschreibung                                                                                                                                                                                       | Zugehöriges Doc |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `IntlayerProvider`       | Einheitlicher Provider für den Next.js App Router. Wird einmalig im Locale-Layout montiert, initialisiert den anfragebezogenen Serverkontext _und_ montiert den Client-Provider. (Intlayer >= 9.4) | -               |
| `IntlayerClientProvider` | **Veraltet**, verwenden Sie `IntlayerProvider` aus `next-intlayer/server`. Provider für clientseitige Komponenten im Next.js App Router. Kapselt `IntlayerProvider` aus react-intlayer.            | -               |
| `IntlayerServerProvider` | **Veraltet**, verwenden Sie `IntlayerProvider` aus `next-intlayer/server`. Bietet Locale-Kontext auf dem Server. (Intlayer < 9.4)                                                                  | -               |
| `IntlayerServer`         | Serverseitiger Wrapper für Intlayer-Inhalte im App Router. Gewährleistet korrektes Locale-Handling in Server Components.                                                                           | -               |
| `HTMLProvider`           | Provider für HTML-bezogene Internationalisierungseinstellungen. Ermöglicht Komponentenüberschreibungen für HTML-Tags.                                                                              | -               |
| `HTMLRenderer`           | Rendert HTML-Inhalte mit benutzerdefinierten Komponenten.                                                                                                                                          | -               |
| `MarkdownProvider`       | Provider für Markdown-Rendering-Kontext. Ermöglicht benutzerdefinierte Komponentenüberschreibungen für Markdown-Elemente.                                                                          | -               |
| `MarkdownRenderer`       | Rendert Markdown-Inhalte mit benutzerdefinierten Komponenten.                                                                                                                                      | -               |

### Hooks (Client-seitig)

Import:

```tsx
import "next-intlayer";
import "react-intlayer/html"; // useHTMLRenderer
import "next-intlayer/markdown"; // useMarkdownRenderer
import "next-intlayer/format"; // useIntl
```

Re-exportiert die meisten Hooks aus `react-intlayer`.

| Hook                   | Beschreibung                                                                                                                                                            | Verwandtes Dokument                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Clientseitiger Hook, der ein Wörterbuch anhand seines Schlüssels auswählt und dessen Inhalt zurückgibt. Verwendet die Locale aus dem Context, wenn keine angegeben ist. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useIntlayer.md)     |
| `useDictionary`        | Hook, der ein Wörterbuch-Objekt transformiert und den Inhalt für die aktuelle Locale zurückgibt. Verarbeitet `t()`-Übersetzungen, Enumerationen usw.                    | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useDictionary.md) |
| `useDictionaryAsync`   | Hook, der asynchrone Dictionaries verarbeitet. Akzeptiert eine auf Promises basierende Dictionary-Map und löst sie für die aktuelle locale auf.                         | -                                                                                                                       |
| `useDictionaryDynamic` | Hook, der dynamische Dictionaries behandelt, die per key geladen werden. Verwendet intern React Suspense für Ladezustände.                                              | -                                                                                                                       |
| `useLocale`            | Client-seitiger Hook, um die aktuelle Locale und eine Funktion zum Setzen derselben zu erhalten. Für den Next.js App Router erweitert und mit Navigationsunterstützung. | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useLocale.md)         |
| `usePathname`          | Gibt den aktuellen Pfad ohne das Gebietsschema-Präfix und ohne Gebietsschema-Abfrageparameter zurück.                                                                   | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/next-intlayer/usePathname.md)      |
| `useRewriteURL`        | Client-seitiger Hook zur Verwaltung von URL-Umschreibungen. Aktualisiert die URL automatisch, wenn eine besser lesbare lokalisierte Umschreibregel existiert.           | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/next-intlayer/useRewriteURL.md)  |
| `useLocalePageRouter`  | Spezifischer Hook für den Next.js Page Router zur Verwaltung von Locales. Handhabt Weiterleitungen und Seiten-Neuladungen bei Locale-Änderungen.                        | -                                                                                                                       |
| `useI18n`              | Hook, der eine Übersetzungsfunktion `t()` bereitstellt, um verschachtelte Inhalte per Schlüssel abzurufen. Orientiert sich am i18next/next-intl-Muster.                 | [useI18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/react-intlayer/useI18n.md)             |
| `useIntl`              | Hook, der ein an die Locale gebundenes `Intl`-Objekt bereitstellt. Injiziert automatisch die aktuelle Locale und verwendet optimiertes Caching.                         | -                                                                                                                       |
| `useLoadDynamic`       | Hook zum Laden dynamischer Dictionaries mittels React Suspense. Nimmt einen `key` und ein `promise` entgegen und cached die Ergebnisse.                                 | -                                                                                                                       |
| `useHTMLRenderer`      | Hook, um eine vorkonfigurierte HTML-Renderer-Funktion zu erhalten.                                                                                                      | -                                                                                                                       |
| `useMarkdownRenderer`  | Hook, um eine vorkonfigurierte Markdown-Renderer-Funktion zu erhalten.                                                                                                  | -                                                                                                                       |

### Funktionen (Serverseitig)

Import:

```tsx
import "next-intlayer/server";
```

| Funktion               | Beschreibung                                                                                                                                                            | Zugehöriges Dokument                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `t`                    | Serverseitige Version der Übersetzungsfunktion für den Next.js App Router. Gibt die Übersetzung mehrsprachiger Inhalte für die Server-locale zurück.                    | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md) |
| `getLocale`            | Hilfsfunktion zum Extrahieren der aktuellen locale aus Next.js-Headern und Cookies. Entwickelt für Server Components, Server Actions oder Route Handlers.               | -                                                                                                      |
| `generateStaticParams` | Generiert statische Parameter für Next.js' dynamische Routen basierend auf den konfigurierten Locales. Gibt ein Array von Locale-Objekten zur Vorab-Generierung zurück. | -                                                                                                      |
| `locale`               | Funktion, um die Locale im Server-Kontext (App Router) zu lesen oder zu setzen. Stellt Locale-Verwaltung in Server Components bereit.                                   | -                                                                                                      |

### Typen

Import:

```tsx
import "next-intlayer";
```

| Typ                    | Beschreibung                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `NextPageIntlayer`     | Typ für Next.js-Seiten mit Intlayer-Unterstützung. Generischer Typ, der den locale-Parameter enthält.                                 |
| `Next14PageIntlayer`   | Typ für Next.js 14-Seiten mit Intlayer-Unterstützung.                                                                                 |
| `Next15PageIntlayer`   | Typ für Next.js 15-Seiten mit Intlayer-Unterstützung.                                                                                 |
| `NextLayoutIntlayer`   | Typ für Next.js-Layouts mit Intlayer-Unterstützung. Generischer Typ, der den locale-Parameter enthält.                                |
| `Next14LayoutIntlayer` | Typ für Next.js 14 Layouts mit Intlayer-Unterstützung.                                                                                |
| `Next15LayoutIntlayer` | Typ für Next.js 15 Layouts mit Intlayer-Unterstützung.                                                                                |
| `LocalParams`          | Typ für Next.js Routenparameter mit Locale. Objekt mit der Eigenschaft `locale`.                                                      |
| `LocalPromiseParams`   | Typ für Next.js Routenparameter mit Locale (async-Version). Promise, das zu einem Objekt mit der Eigenschaft `locale` aufgelöst wird. |
