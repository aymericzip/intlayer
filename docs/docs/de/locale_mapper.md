---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Transformieren Sie Locale-Daten mit localeMap, localeFlatMap und localeRecord, um Routen, statische Parameter und Objekte pro Locale zu erzeugen."
keywords:
  - Locale Mapper
  - Erste Schritte
  - Intlayer
  - Anwendung
  - Pakete
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Hinzufügen der Dokumentation zum Locale Mapper"
author: aymericzip
---

# Locale Mapper

Der Locale Mapper erzeugt Daten für jede Ihrer Locales mit drei Funktionen: `localeMap`, `localeFlatMap` und `localeRecord`.

## Wie der Locale Mapper funktioniert

Der Locale Mapper arbeitet mit einem `LocaleData`-Objekt, das alle notwendigen Informationen über eine Locale enthält:

```typescript
type LocaleData = {
  locale: LocalesValues; // Aktueller Locale-Code (z.B. 'en', 'fr')
  defaultLocale: LocalesValues; // Standard-Locale-Code
  isDefault: boolean; // Ob dies die Standard-Locale ist
  locales: LocalesValues[]; // Array aller verfügbaren Locales
  urlPrefix: string; // URL-Präfix für diese Locale (z.B. '/fr' oder '')
};
```

Die Mapper-Funktionen generieren diese Daten automatisch für jede Locale in Ihrer Konfiguration unter Berücksichtigung von:

- Ihrer konfigurierten Locales-Liste
- Der Einstellung der Standard-Locale
- Ob die Standard-Locale in URLs mit einem Präfix versehen werden soll

## Kernfunktionen

### `localeMap`

Transformiert jede Locale in ein einzelnes Objekt mithilfe einer Mapper-Funktion.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Beispiel: Erstellen von Routenobjekten**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Ergebnis:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Ähnlich wie `localeMap`, aber die Mapper-Funktion gibt ein Array von Objekten zurück, das zu einem einzigen Array zusammengeführt wird.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Beispiel: Erstellen mehrerer Routen pro Locale**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Ergebnis:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Erstellt ein Record-Objekt, bei dem jede Locale ein Schlüssel ist, der auf einen durch die Mapper-Funktion transformierten Wert abbildet.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Beispiel: Laden von Übersetzungsdateien**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Ergebnis:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Einrichtung des Locale Mappers

Der Locale Mapper verwendet automatisch Ihre Intlayer-Konfiguration, aber Sie können die Standardwerte durch Übergabe von Parametern überschreiben:

### Verwendung der Standardkonfiguration

```typescript
import { localeMap } from "intlayer";

// Verwendet die Konfiguration aus intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Überschreiben der Konfiguration

```typescript
import { localeMap } from "intlayer";

// Überschreibt Locales und Standard-Locale
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Benutzerdefinierte Sprachen
  "en", // Benutzerdefinierte Standardsprache
  "prefix-all" // Routing-Modus: jede Locale voranstellen, auch die Standard-Locale
);
```

## Erweiterte Anwendungsbeispiele

### Erstellen von Navigationsmenüs

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Generieren von Sitemap-Daten

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monatlich",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Dynamisches Laden von Übersetzungen

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr", // Schreibrichtung: rechts-nach-links für bestimmte Sprachen
  },
}));
```

## Konfigurationsintegration

Der Locale Mapper liest Ihre Intlayer-Konfiguration:

- **Locales**: Verwendet automatisch `configuration.internationalization.locales`
- **Standard-Sprache**: Verwendet `configuration.internationalization.defaultLocale`
- **URL-Präfixierung**: Berücksichtigt `configuration.routing.mode`

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie generiere ich im Next.js App Router statische Params für jede Locale?">

Re-exportieren Sie in Ihrem `[locale]`-Layout oder Ihrer Seite die fertige Funktion aus `next-intlayer`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Sie gibt pro konfigurierter Locale ein Objekt `{ locale }` zurück. Verwenden Sie `localeMap(({ locale }) => ({ locale }))` aus `intlayer`, wenn Sie die Liste filtern oder mit anderen Routen-Parametern kombinieren müssen.

</Question>

<Question title="Wie liste ich alle Sprachen meiner App mit ihren Eigennamen auf?">

Kombinieren Sie `localeMap` mit `getLocaleName`, das bei einem Argument den Namen einer Locale in derselben Sprache zurückgibt:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Sollte ich für eine mehrsprachige Sitemap localeFlatMap oder generateSitemap verwenden?">

Verwenden Sie `generateSitemap` aus `intlayer` für eine XML-Sitemap. Es nimmt Ihre kanonischen Pfade und eine `siteUrl` und schreibt dann die `hreflang`-Alternates und den Eintrag `x-default`, gemäß Ihrem Routing-Modus, Ihren Rewrites und Domains. `localeFlatMap` passt zu eigenen Strukturen, etwa einer Routentabelle oder einem Sitemap-Objekt im Format Ihres Frameworks. Siehe den [Next.js-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_16.md).

</Question>

<Question title="Warum ist urlPrefix für meine Default-Locale leer?">

Der Standard-Routing-Modus `prefix-no-default` liefert die Default-Locale ohne Präfix aus, ihr `urlPrefix` ist also `''`. Setzen Sie `routing.mode` auf `prefix-all` oder übergeben Sie ihn als viertes Argument der Mapper-Funktion, um `/en` zu erhalten. In den Modi `no-prefix` und `search-params` ist `urlPrefix` für jede Locale leer.

</Question>

</FAQ>
