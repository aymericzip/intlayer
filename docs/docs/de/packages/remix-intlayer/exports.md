---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: remix-intlayer Paketdokumentation
description: Remix 3 Integration für Intlayer, die Middleware, Kontext, Hooks und Formatierer für sprachenbasiertes Routing und Inhaltsverwaltung bereitstellt.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - internationalisierung
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "`setVariant`, `serializeLocaleCookies` und die Unterpfade `remix-intlayer/flags` und `remix-intlayer/analytics` hinzugefügt sowie den Rückgabewert von `useIntl` dokumentiert"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Subpaths `remix-intlayer/navigation` und `remix-intlayer/jsx-runtime` hinzugefügt"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Einheitliche Dokumentation für alle Exporte"
author: aymericzip
---

# remix-intlayer Paket

Das `remix-intlayer`-Paket bietet die erforderlichen Werkzeuge zur Integration von Intlayer in Remix 3-Anwendungen. Vollständig auf Webstandards aufgebaut (`Request`, `Response`, `Headers` und `URL`), bietet es eine Router-Middleware für sprachenbasiertes Routing und interne Umschreibungen, Kontextspeicherung, Hooks und Formatierungsdienstprogramme für die Verwaltung mehrsprachiger Inhalte.

## Installation

```bash
npm install remix-intlayer
```

## Exporte

### Middleware

Import:

```tsx
import { intlayer } from "remix-intlayer";
```

| Funktion   | Beschreibung                                                                                                                                                                                                               | Zugehörige Doc                                                                                                          |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Remix 3-Router-Middleware, die sprachenbasiertes Routing (Weiterleitungen und interne Umschreibungen) handhabt, die Request-Locale auflöst, sie in Cookies/Headern speichert und den Request-Kontextbereich initialisiert. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/remix-intlayer/intlayerMiddleware.md) |

### Kontext

Import:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Export                      | Typ          | Beschreibung                                                                                                                                         | Zugehörige Doc                                                                                                |
| --------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | RequestContext-Schlüssel, der den `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) für die aktuelle Anfrage enthält.                  | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | Eigenschaftsname (`'intlayer'`), der direkt auf dem Request-Kontext installiert ist, zugänglich über `context.intlayer` und `context.get(Intlayer)`. | -                                                                                                             |

### Hooks

Import:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Hook            | Beschreibung                                                                                                                                                     | Zugehörige Doc                                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Wählt ein Wörterbuch anhand seines Schlüssels aus und gibt dessen Inhalt für die Locale der aktuellen Anfrage zurück. Liest automatisch aus dem Request-Kontext. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Transformiert ein importiertes Wörterbuchobjekt und gibt dessen Inhalt für die aktuelle Request-Locale zurück. Unterstützt Selektoren.                           | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Gibt die aufgelöste Locale der aktuellen Anfrage zusammen mit `defaultLocale` und `availableLocales` zurück.                                                     | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/remix-intlayer/useLocale.md)         |

### Hilfsprogramme

Import:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Funktion                 | Beschreibung                                                                                                                                                                     | Zugehörige Doc |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `createLocaleRouting`    | Reine Funktion, die Routing-Entscheidungen (`redirect`, `rewrite` oder `pass`) basierend auf Anfrage, Konfiguration und Optionen berechnet.                                      | -              |
| `getIntlayerState`       | Liest den aktuellen `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) aus dem `AsyncLocalStorage`-Requestbereich.                                                  | -              |
| `setVariant`             | Setzt die Ambient-Variante des aktuellen Requests: Jedes spätere `useIntlayer` / `useDictionary` dieses Requests liest sie, wie die Prop `variant` des React-`IntlayerProvider`. | -              |
| `serializeLocaleCookies` | Gibt die `document.cookie`-Strings zurück, die eine Locale speichern. Übergeben Sie sie an einen Client Entry eines Sprachumschalters, der sie vor der Navigation schreibt.      | -              |
| `getAnalyticsProps`      | Props des Client Entry `IntlayerAnalytics` für den aktuellen Request: Client-Einstellungen aus `intlayer.config.ts`, Locale, Besucher und Experimente.                           | -              |

### Formatierer (remix-intlayer/format)

Import:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Beschreibung                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Gibt `{ intl, subscribe }` zurück: `intl` ist das gecachte Intl für die Locale des Requests. Siehe Hinweis unten. |
| `useDate`         | Gibt eine an die Request-Locale gebundene Datumsformatierungsfunktion zurück (`Intl.DateTimeFormat`).             |
| `useNumber`       | Gibt eine an die Request-Locale gebundene Zahlenformatierungsfunktion zurück (`Intl.NumberFormat`).               |
| `useCurrency`     | Gibt eine an die Request-Locale gebundene Währungsformatierungsfunktion zurück.                                   |
| `usePercentage`   | Gibt eine an die Request-Locale gebundene Prozentformatierungsfunktion zurück.                                    |
| `useRelativeTime` | Gibt eine an die Request-Locale gebundene relative Zeitformatierungsfunktion zurück (`Intl.RelativeTimeFormat`).  |
| `useList`         | Gibt eine an die Request-Locale gebundene Listenformatierungsfunktion zurück (`Intl.ListFormat`).                 |
| `useUnit`         | Gibt eine an die Request-Locale gebundene Einheitenformatierungsfunktion zurück.                                  |
| `useCompact`      | Gibt eine an die Request-Locale gebundene kompakte Zahlenformatierungsfunktion zurück (z. B. `1.5K`).             |

`useIntl()` gibt `{ intl, subscribe }` zurück, während `react-intlayer` das Intl-Objekt selbst zurückgibt. Destrukturieren Sie es: `const { intl } = useIntl();`. `subscribe` ruft mit einem neuen `intl` zurück, wenn sich die Locale im Browser ändert. Eine Server-Komponente rendert einmal pro Request: Lesen Sie `intl` direkt.

### HTML-Dienstprogramme (remix-intlayer/html)

Import:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Export            | Typ        | Beschreibung                                                                         |
| ----------------- | ---------- | ------------------------------------------------------------------------------------ |
| `renderHTML`      | `Function` | Dienstprogrammfunktion zum Rendern von HTML-Knoten außerhalb der Benutzeroberfläche. |
| `useHTML`         | `Hook`     | Hook zum Abrufen des HTML-Provider-Kontexts und der Konfiguration.                   |
| `useHTMLRenderer` | `Hook`     | Hook zum Abrufen einer vorkonfigurierten HTML-Renderer-Funktion.                     |

### Markdown-Dienstprogramme (remix-intlayer/markdown)

Import:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Export                | Typ        | Beschreibung                                                         |
| --------------------- | ---------- | -------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Kompiliert Markdown-Zeichenfolgen in eine strukturierte Darstellung. |
| `renderMarkdown`      | `Function` | Rendert Markdown-Inhalte in Ausgabeknoten.                           |
| `parseMarkdown`       | `Function` | Analysiert rohen Markdown-Inhalt in einen AST.                       |
| `useMarkdown`         | `Hook`     | Hook für den Zugriff auf den Markdown-Provider-Kontext.              |
| `useMarkdownRenderer` | `Hook`     | Hook zum Abrufen einer vorkonfigurierten Markdown-Renderer-Funktion. |

### Lokalisierte Navigation

Lokalisiert Links und Redirects für die Sprache des Requests: `/about` führt zu `/fr/about`. Siehe [Internationalisierte Links](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_remix_3.md).

| Export (`remix-intlayer/navigation`) | Beschreibung                                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `localize`                           | Umschließt eine Funktion, etwa `redirect` (`remix/response/redirect`), damit ihre Ziele der Sprache des Requests folgen. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Setzen Sie `"jsxImportSource": "remix-intlayer"` in `tsconfig.json` (`remix-intlayer/jsx-runtime`), um das `href` Ihrer `<a>`-Elemente beim Rendern zu lokalisieren.

### Feature Flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Beschreibung                                                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useFlag` / `getFlag`   | Wert eines Flags aus `intlayer.config.ts` für den Besucher des Requests: sein `INTLAYER_VISITOR`-Cookie, Locale, Pfad, Land, Gerät und die mit `?intlayer_force=` erzwungenen Werte. |
| `useFlags` / `getFlags` | Werte aller Flags, nach Schlüssel, für den Besucher des Requests.                                                                                                                    |

Die Middleware `intlayer()` setzt den Besucher jedes Requests. Das Cookie `INTLAYER_VISITOR` wird nur geschrieben, wenn ein Flag oder ein Experiment die Besucher-ID liest.

### Analytics (remix-intlayer/analytics)

Installieren Sie `@intlayer/analytics` und rendern Sie dann den Client Entry im Dokument mit den auf dem Server gelesenen Props:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Beschreibung                                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client Entry, der den Analytics-Client im Browser startet: Seitenaufrufe, Locale-Wechsel und Content-Einblendungen.                                                     |
| `useTracker`        | Gibt `{ track }` zurück, um ein Ziel aus einem Client Entry zu erfassen: `track('signup', { value: 49 })`. Ohne Wirkung auf dem Server und bei deaktivierter Analytics. |

Die Einstellungen kommen als Props vom Server, der Browser liest also nie die Konfiguration. Liefern Sie `remix-intlayer` über den Asset-Server aus (`allowPackages`).

### Visueller Editor (remix-intlayer/editor)

Installieren Sie `@intlayer/editor` und rendern Sie dann den Client Entry im Dokument mit den auf dem Server gelesenen Props:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Beschreibung                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client Entry, der die Seite mit dem visuellen Editor und Intlayer Studio verbindet. Lädt nichts, wenn die Seite nicht in einem Frame ist. |

`getEditorProps` stammt aus `remix-intlayer`. Liefern Sie `remix-intlayer` über den Asset-Server aus (`allowPackages`).

### Typen

Import:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Typ                         | Beschreibung                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Zustandsobjekt mit `locale`, `defaultLocale` und `availableLocales`, das im Remix-Kontext gespeichert ist. |
| `IntlayerMiddlewareOptions` | Konfigurationsoptionen für die `intlayer()`-Middleware.                                                    |
| `LocaleRoutingOptions`      | Optionen zur Anpassung von Locale-Präfixen, Erkennung und Weiterleitungen.                                 |
| `LocaleRoutingAction`       | Diskriminierte Union, die die Routing-Entscheidung darstellt: `redirect`, `rewrite` oder `pass`.           |
| `LocaleRoutingRequest`      | Minimale Anfrage-Darstellung für `createLocaleRouting`.                                                    |
| `UseLocaleResult`           | Rückgabetyp von `useLocale()`, der `locale`, `defaultLocale` und `availableLocales` enthält.               |
