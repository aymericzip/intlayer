---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Optimierung der i18n-Bundle-Größe & Leistung
description: Reduzieren Sie die Bundle-Größe Ihrer Anwendung, indem Sie den Inhalt der Internationalisierung (i18n) optimieren. Erfahren Sie, wie Sie Tree Shaking und Lazy Loading für Wörterbücher mit Intlayer nutzen.
keywords:
  - Bundle Optimierung
  - Inhaltsautomatisierung
  - Dynamischer Inhalt
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "`getIntlayer` mit await aufrufen, damit der Import-Modus auch für Inhalte außerhalb von Komponenten gilt"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Link zur Ladeoptimierung im Abschnitt zum dynamischen Modus ergänzt"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` und `minify` funktionieren jetzt in Next.js über `@intlayer/swc`, kein `babel.config.js` erforderlich"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Babel-Plugins in den Referenztabellen in der erforderlichen Pipeline-Reihenfolge auflisten (extract → purge → minify → optimize). Hinzufügen von `intlayerPurgeBabelPlugin` und `intlayerMinifyBabelPlugin` für Babel/Webpack; Klarstellung der Plugin-Pipeline"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Hinzufügen der Optionen `minify` und `purge` zur Build-Konfiguration"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Optimierung der i18n-Bundle-Größe & Leistung

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Bei i18n-Bibliotheken, die auf JSON-Dateien basieren, laden Benutzer oft die Übersetzungen aller Seiten und womöglich aller Sprachen herunter, um eine einzige Seite anzusehen, sofern Sie den Inhalt nicht manuell in Namespaces aufteilen.

**Intlayer löst das zur Build-Zeit.** Es erkennt, welche Wörterbücher jede Komponente verwendet, und fügt nur diesen Inhalt in Ihr Bundle ein.

## Inhaltsverzeichnis

<TOC />

## Probleme, die man beachten sollte

Eine i18n-Lösung erhöht das Gewicht Ihres Bundles auf fünf Arten. Intlayer adressiert jede davon:

1. **Bibliothekscode.** Die Funktionen von Intlayer sind klein, teilen sich ihre Logik und sind tree-shakable: Ihr Bundler entfernt die, die Sie nicht verwenden.

2. **Inhalt anderer Seiten und Locales.** Eine durchschnittliche i18n-Bibliothek wiegt 5 KB bis 25 KB, während der Textinhalt einer Seite in einem JS-Chunk 20 KB bis 60 KB wiegt. Die tatsächlichen Kosten liegen im Content-Leakage: Eine Anwendung mit 10 Seiten in 10 Locales kann den Inhalt von 100 Seiten ausliefern, obwohl nur **eine** benötigt wird. Zur Build-Zeit (Babel- / SWC- / Vite-Plugins) lädt Intlayer nur den Inhalt der aktuellen Seite und mit dem Importmodus `dynamic` nur die aktuelle Locale.

   ![Theoretisches Content-Leakage nach Architektur](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Das Diagramm schätzt diese Kosten für 1 bis 10 Seiten in 1 bis 10 Locales mit etwa 30 KB Text pro Seite. Dynamische Imports eliminieren die Locale-Achse, komponentenbasierter Inhalt eliminiert die Seiten-Achse, und nur die Kombination hält die Nutzlast flach.

3. **Ungenutzte Funktionen.** Cookies, Local Storage, URL-Präfixe, Content-Fallback, ICU-Nachrichtenformat: Jede bringt Logik mit. Statt Code in Ihre Codebase zu generieren (wie Paraglide), injiziert Intlayer zur Build-Zeit Umgebungsvariablen aus Ihrer Konfiguration, sodass der Bundler ungenutzte Funktionen entfernt.

4. **Ungenutzter und ausschweifender Inhalt.** Unter Vite und Next.js kann Intlayer die Wörterbuchfelder, die Ihr Code nie liest, [bereinigen](#purging-entfernen-ungenutzter-felder) und die übrigen Schlüssel [minimieren](#minifizierung-feld-schlussel-umbennung).

5. **Duplizierter Inhalt.** Wörterbücher, die denselben Schlüssel teilen – egal ob sie aus mehreren `.content`-Dateien oder aus lokalen und entfernten Quellen ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)) stammen –, werden zu einem einzigen Wörterbuch zusammengeführt.

## Wie es funktioniert

Intlayer verwendet einen **pro-Komponente-Ansatz**. Im Gegensatz zu globalen JSON-Dateien wird Ihr Inhalt neben oder in Ihren Komponenten definiert. Während des Build-Prozesses führt Intlayer Folgendes aus:

1. **Analysiert** Ihren Code, um `useIntlayer`-Aufrufe zu finden.
2. **Baut** den entsprechenden Wörterbuchinhalt auf.
3. **Ersetzt** den `useIntlayer`-Aufruf durch optimierten Code basierend auf Ihrer Konfiguration.

Dies stellt sicher, dass:

- Wenn eine Komponente nicht importiert wird, deren Inhalt nicht im Bundle enthalten ist (Dead Code Elimination).
- Wenn eine Komponente verzögert geladen wird (lazy loaded), ihr Inhalt ebenfalls verzögert geladen wird.

## Setup nach Plattform

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js benötigt das `@intlayer/swc`-Plugin, da Next.js SWC für Builds verwendet. Seit **v9.2.1** deckt dieses eine Paket die gesamte Pipeline ab, Optimierung (Import-Umschreibung), Purge und Minify.

> Dieses Plugin ist nicht standardmäßig installiert, da SWC-Plugins für Next.js noch experimentell sind. Dies kann sich in Zukunft ändern.

> **Next.js 14.2.x oder 15.2.0 und neuer ist erforderlich.** Ein Wasm-Plugin lädt nur in einer Next.js-Version, deren SWC sein Format versteht. Deshalb liefert `@intlayer/swc` einen Build pro Versionsbereich, und `withIntlayer` wählt den passenden. Bei anderen Versionen (unter 14.2, 15.0 und 15.1) wird das Plugin nicht registriert. Diese Builds laufen trotzdem durch, nur ohne Bundle-Optimierung.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Nach der Installation erkennt Intlayer das Plugin automatisch und verwendet es.

Die **Purge- und Minify-Durchläufe** (Feldentfernung und Feldumbenennung) benötigen kein zusätzliches Paket und kein `babel.config.js`. Umschließen Sie Ihre Konfiguration mit `withIntlayer` und schalten Sie die Flags in `intlayer.config.ts` um:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* Ihre Konfiguration */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // entfernt ungenutzte Inhaltsfelder aus dem gebündelten JSON
    minify: true, // benennt Inhaltsfeldschlüssel in kurze Aliase um
  },
};

export default config;
```

Während `next build` analysiert `withIntlayer` Ihre Quellen, schreibt die kompilierten Wörterbücher neu und übergibt die resultierenden Feldumbenennungstabellen an `@intlayer/swc`, das die passenden Eigenschaftszugriffe in Ihrem Code aktualisiert.

> Verwenden Sie das asynchrone `withIntlayer`, nicht `withIntlayerSync`. Die synchrone Variante führt die Analyse-Pipeline nicht aus, sodass Purge und Minify damit keine Wirkung haben.

> Purge und Minify laufen nur bei `next build`, die Optimierungs-Pipeline ist während `next dev` deaktiviert.

**Frühere Versionen (vor 9.2.1)** benötigten `@intlayer/babel` und eine `babel.config.js`, die `intlayerPurgeBabelPlugin` und `intlayerMinifyBabelPlugin` deklariert. Diese Datei wird nicht mehr benötigt und kann gelöscht werden.

 </Tab>
 <Tab value="vite">

### Vite

Vite verwendet `@intlayer/babel`, eine Abhängigkeit von `vite-intlayer`, Sie müssen also kein Plugin registrieren. Das Umschreiben der Imports läuft standardmäßig bei Production-Builds. Purge und Minify bleiben deaktiviert, bis Sie sie aktivieren.

Aktivieren Sie Purge und Minify, indem Sie die entsprechenden Flags in `intlayer.config.ts` festlegen:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // Entfernt nicht verwendete Inhaltsfelder aus gebündelten JSONs
    minify: true, // Benennt Inhaltsfeld-Schlüssel in kurze Aliase um
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (und Next.js mit Babel)

Installieren Sie `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Fügen Sie alle vier Plugins in der richtigen Reihenfolge zur `babel.config.js` hinzu:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: fest codierten Inhalt in Wörterbücher verschieben (wenn compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: entfernt nicht verwendete Felder aus .intlayer/**/*.json
    //    (liest das Flag build.purge aus intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: benennt Feld-Schlüssel in JSON + Quellcode um
    //    (liest das Flag build.minify aus intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: schreibt useIntlayer('key') → useDictionary(hash) um
    //    Muss zuletzt stehen, da es den Wörterbuchschlüssel löscht.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Plugin-Referenz

Die Build-Optimierung von Intlayer ist auf mehrere diskrete Plugins aufgeteilt, von denen jedes eine einzige Aufgabe hat. Zu verstehen, was jedes Plugin tut, verhindert Verwirrung beim Einrichten.

### Babel Plugins (`@intlayer/babel`)

Diese werden direkt in der `babel.config.js` für Webpack-basierte Setups verwendet (Next.js mit Babel, CRA, benutzerdefiniertes Webpack usw.).

Die folgende Tabelle listet sie in der erforderlichen Pipeline-Reihenfolge auf (dieselbe Reihenfolge, in der sie in `babel.config.js` erscheinen müssen):

| Plugin                        | Was es tut                                                                                                                                               |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: extrahiert fest codierten Inhalt aus Ihren Komponenten in Wörterbücher (nur wenn `compiler.enabled` gesetzt ist)                               |
| `intlayerPurgeBabelPlugin`    | Scannt alle Quelldateien und entfernt **nicht verwendete Inhaltsfelder** aus den kompilierten `.intlayer/**/*.json`-Dateien                              |
| `intlayerMinifyBabelPlugin`   | **Benennt Inhaltsfeld-Schlüssel** im Quellcode in kurze alphabetische Aliase um (`title` → `a`) (der Purge-Durchlauf benennt sie in den JSON-Dateien um) |
| `intlayerOptimizeBabelPlugin` | Schreibt `useIntlayer('key')` → `useDictionary(hash)` um und fügt den passenden `import` des Wörterbuchs ein                                             |

> **Die Reihenfolge der Plugins ist wichtig.** In Ihrer `babel.config.js` müssen das Purge- und Minify-Plugin **vor** dem Optimize-Plugin aufgeführt sein. Der Optimize-Pass ersetzt `useIntlayer('key')` durch einen undurchsichtigen `useDictionary(hash)`-Aufruf, wodurch die Information über den Wörterbuchschlüssel gelöscht wird, die der Purge- und Minify-Pass benötigen, um zu identifizieren, welche Felder verwendet werden.

Jedes Babel-Plugin verfügt über einen entsprechenden Options-Helfer, der Ihre `intlayer.config.ts` einmal zur Konfigurationsladezeit liest und vorab aufgelöste Werte zurückgibt:

| Options-Helfer               | Verwendet mit                 |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite Plugins (`vite-intlayer`)

Vite-Benutzer **konfigurieren diese nie direkt**. Sie werden automatisch eingerichtet, wenn Sie `intlayer()` in der `vite.config.ts` aufrufen. Die Flags `build.purge` und `build.minify` in der `intlayer.config.ts` schalten das entsprechende Verhalten ohne zusätzliche Plugin-Registrierung um.

| Internes Vite Plugin | Äquivalentes Verhalten                                                                               |
| :------------------- | :--------------------------------------------------------------------------------------------------- |
| Usage analyzer       | Gleich wie die Analysephase des `intlayerPurgeBabelPlugin`                                           |
| Dictionary prune     | Gleich wie die JSON-Schreibphase des `intlayerPurgeBabelPlugin`                                      |
| Dictionary minify    | Gleich wie der JSON-Umbenennungsdurchlauf von `intlayerPurgeBabelPlugin`                             |
| Babel transform      | Gleich wie die Quellcode-Umbenennung des `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### SWC-Plugin (`@intlayer/swc`)

Auch Next.js-Nutzer **konfigurieren diese nie direkt**. Seit **v9.2.1** führt `withIntlayer()` in `next.config.ts` die vollständige Pipeline aus (Purge, Minify und Import-Umschreibung) allein anhand der Flags `build.purge` und `build.minify`.

Die Arbeit ist zweigeteilt, denn ein SWC-Wasm-Plugin transformiert jeweils nur eine Datei und hat keinen Dateisystemzugriff:

| Durchlauf                                       | Wo er läuft                          | Was er tut                                                                                              |
| :---------------------------------------------- | :----------------------------------- | :------------------------------------------------------------------------------------------------------ |
| Nutzungsanalyse + JSON-Purge/Minify             | Node, innerhalb von `withIntlayer()` | Liest jede Komponenten-Quelldatei, schreibt `.intlayer/**/*.json` neu, erzeugt die Umbenennungstabellen |
| Quellcode-Umschreibung (`content.title` → `.a`) | `@intlayer/swc` (Wasm)               | Wendet die Umbenennungstabellen auf die passenden Eigenschaftszugriffe in Ihrem Code an                 |
| Import-Umschreibung (`useIntlayer` → dict)      | `@intlayer/swc` (Wasm)               | Wie `intlayerOptimizeBabelPlugin`                                                                       |

Zu entscheiden, _welche_ Felder ungenutzt sind und _welchen_ Alias jedes erhält, erfordert dateiübergreifenden Zustand und Datei-I/O; diese Hälfte läuft daher in Node, und das SWC-Plugin erhält nur die resultierenden Tabellen.

## Konfiguration

Sie können steuern, wie Intlayer Ihr Bundle optimiert, über die Eigenschaft `build` in Ihrer `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.GERMAN],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Ersetzt useIntlayer() Aufrufe zur Build-Zeit durch direkte Wörterbuch-Importe.
    // undefined = auto (aktiviert in der Produktion), true = immer, false = nie.
    optimize: undefined,

    // Benennt Inhaltsfeld-Schlüssel in kompilierten Wörterbüchern in kurze alphabetische
    // Aliase um (z.B. title → a). Reduziert die JSON-Größe; erfordert optimize.
    minify: true,

    // Entfernt Inhaltsfelder, die im Quellcode nie aufgerufen werden.
    // Erfordert optimize.
    purge: true,
  },
};

export default config;
```

> Es wird empfohlen, in den meisten Fällen den Standardwert (`undefined`) für `optimize` beizubehalten.

> Siehe die Konferenzreferenz für alle Optionen: [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

### Build-Optionen

| Eigenschaft    | Typ                   | Standard    | Beschreibung                                                                                                                                                                                                                    |
| :------------- | :-------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`optimize`** | `boolean / undefined` | `undefined` | Aktiviert den Import-Umschreibungspass. `undefined` = nur in Produktionsbuilds aktiv. `false` deaktiviert auch Purge und Minify.                                                                                                |
| **`minify`**   | `boolean`             | `false`     | Benennt Inhaltsfeld-Schlüssel in kompilierten JSON-Dateien in kurze alphabetische Aliase um. Schreibt auch entsprechende Eigenschaftszugriffe im Quellcode um. Hat keine Auswirkungen, wenn `optimize` auf `false` gesetzt ist. |
| **`purge`**    | `boolean`             | `false`     | Entfernt Inhaltsfelder, auf die nie statisch im Quellcode zugegriffen wird, aus den kompilierten JSON-Dateien. Hat keine Auswirkungen, wenn `optimize` auf `false` gesetzt ist.                                                 |

### Minifizierung (Feld-Schlüssel-Umbennung)

`build.minify` verkleinert **nicht** Ihr JavaScript-Bundle, das erledigt Ihr Bundler. Stattdessen schrumpft es die kompilierten Wörterbuch-JSON-Dateien, indem jeder benutzerdefinierte Inhaltsfeld-Schlüssel durch einen kurzen alphabetischen Alias ersetzt wird:

```
// Vor der Minifizierung
{ "title": "Hallo", "subtitle": "Welt" }

// Nach der Minifizierung
{ "a": "Hallo", "b": "Welt" }
```

Dieselbe Umbenennung wird auf alle Eigenschaftszugriffe in Ihrem Quellcode angewendet, sodass `content.title` in der kompilierten Ausgabe zu `content.a` wird. Das Verhalten zur Laufzeit bleibt identisch.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Die Minifizierung wird übersprungen, wenn `optimize` auf `false` gesetzt ist. Wenn `editor.enabled` auf `true` steht, läuft sie weiterhin, jedoch ohne den Schritt zur Feldumbenennung, der visuelle Editor löst Bearbeitungen über `keyPath` auf, daher müssen die ursprünglichen Feldnamen erhalten bleiben.

> Unter Next.js wird die Minifizierung außerdem übersprungen, wenn `@intlayer/swc` nicht installiert ist oder nicht geladen werden kann (Next.js < 14.2, 15.0, 15.1). Das Plugin ist die Hälfte, die die Quellcode-Zugriffe umschreibt; die Wörterbücher ohne es umzubenennen, würde Ihren Code Feldnamen lesen lassen, die es nicht mehr gibt.

> Die Minifizierung wird ebenfalls für Wörterbücher übersprungen, die über `importMode: 'fetch'` geladen werden, da deren JSON von einer Remote-API mit den ursprünglichen Feldnamen bereitgestellt wird, das Umbenennen der clientseitigen Schlüssel würde den Server/Client-Vertrag brechen.

### Purging (Entfernen ungenutzter Felder)

`build.purge` analysiert, auf welche Inhaltsfelder in Ihrem Quellcode tatsächlich zugegriffen wird, und entfernt alle anderen aus den kompilierten JSON-Dateien.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Beispiel:** Ein Wörterbuch mit fünf Feldern, von denen nur zwei verwendet werden:

```
// Vor dem Purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Nach dem Purge (nur auf title + subtitle wird im Quellcode zugegriffen)
{ "title": "…", "subtitle": "…" }
```

> Der Purge wird übersprungen, wenn `optimize` auf `false` gesetzt ist. Er bleibt aktiv, wenn `editor.enabled` auf `true` steht, ein bereinigtes Feld wird von keiner Komponente gelesen, daher rendert der Editor es nie. Unter Next.js wird er zudem übersprungen, wenn `@intlayer/swc` nicht verfügbar ist. Caller der Compat-Adapter deaktivieren ihn nicht.

> Der Purge wird auch konservativ übersprungen, wenn eine Quelldatei nicht analysiert werden kann, oder wenn das Ergebnis von `useIntlayer` einer Variablen zugewiesen und auf eine Weise weitergegeben wird, die der statische Analysator nicht verfolgen kann (z.B. in ein Objekt eingefügt oder als Prop ohne Destrukturierung übergeben). In diesen Fällen wird das gesamte Wörterbuch beibehalten.

### Import-Modus

Bei mehreren Seiten und Locales kann JSON einen großen Teil Ihres Bundles ausmachen. Die Option `importMode` steuert, wie Wörterbücher geladen werden.

### Globale Definition

Der Import-Modus kann global in Ihrer `intlayer.config.ts`-Datei definiert werden.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Standard ist 'static'
  },
};

export default config;
```

### Pro-Wörterbuch-Definition

Sie können den Import-Modus für einzelne Wörterbücher in deren `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`-Dateien überschreiben.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Überschreibt den standardmäßigen Import-Modus
  content: {
    // ...
  },
};

export default appContent;
```

| Eigenschaft      | Typ                                | Standard   | Beschreibung                                              |
| :--------------- | :--------------------------------- | :--------- | :-------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Legt fest, wie Wörterbücher geladen werden (siehe unten). |

`importMode` legt fest, wie der Wörterbuchinhalt in Ihre Komponente gelangt. Setzen Sie ihn global unter `dictionary` in `intlayer.config.ts` oder pro Wörterbuch in dessen `.content`-Datei.

### 1. Statischer Modus (`default`)

Im statischen Modus ersetzt Intlayer `useIntlayer` durch `useDictionary` und injiziert das Wörterbuch direkt ins JavaScript-Bundle.

- **Vorteile:** Sofortiges Rendering (synchron), keine zusätzlichen Netzwerkanfragen während der Hydratation.
- **Nachteile:** Das Bundle enthält Übersetzungen für **alle** verfügbaren Sprachen für diese spezifische Komponente.
- **Am besten für:** Single Page Applications (SPA).

**Beispiel für transformierten Code:**

```tsx
// Ihr Code
const content = useIntlayer("my-key");

// Veranschaulichung des optimierten Codes nach der Transformation (Statisch)
// Dies dient nur zur Veranschaulichung, der tatsächliche Code unterscheidet sich aus Optimierungsgründen
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      de: "Mein Titel",
    },
  },
});
```

### 2. Dynamischer Modus

Im dynamischen Modus ersetzt Intlayer `useIntlayer` durch `useDictionaryDynamic`. Dies verwendet `import()` (ähnlich dem Suspense-Mechanismus), um spezifisch das JSON für die aktuelle Sprache verzögert zu laden.

- **Vorteile:** **Tree Shaking auf Länderebene.** Ein Benutzer, der die englische Version ansieht, wird _nur_ das englische Wörterbuch herunterladen. Das deutsche Wörterbuch wird nie geladen.
- **Nachteile:** Eine Netzwerkanfrage pro Wörterbuch während der Hydratation (Vite gruppiert sie pro Seitenabschnitt).
- **Am besten für:** Große Textblöcke, Artikel oder Anwendungen, die viele Sprachen unterstützen, bei denen die Bundle-Größe entscheidend ist.

**Beispiel für transformierten Code:**

```tsx
// Ihr Code
const content = useIntlayer("my-key");

// Veranschaulichung des optimierten Codes nach der Transformation (Dynamisch)
// Dies dient nur zur Veranschaulichung, der tatsächliche Code unterscheidet sich aus Optimierungsgründen
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    de: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/de.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> In Produktionsbuilds startet Intlayer diese Downloads frühzeitig und wartet vor der Seitenanzeige auf ihren Abschluss. Der dynamische Modus rendert dadurch ohne Lade-Fallback. Ausnahmen sind Next.js 14 sowie Next.js 15 mit Turbopack. Siehe [Ladeoptimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/load_optimization.md).

> Wenn Sie `importMode: 'dynamic'` verwenden und auf einer einzigen Seite 100 Komponenten haben, die `useIntlayer` aufrufen, versucht der Browser, 100 separate Abrufe durchzuführen. Um diese "Wasserfall"-Anfragen zu vermeiden, gruppieren Sie Inhalte in weniger `.content`-Dateien (z.B. ein Wörterbuch pro Seitenabschnitt) anstatt in eines pro Atom-Komponente. Sie können auch mehrere `.content`-Dateien mit demselben Schlüssel verwenden. Intlayer wird sie dann zu einem einzigen Wörterbuch zusammenführen.

### 3. Fetch-Modus

Verhält sich ähnlich wie der dynamische Modus, versucht jedoch zuerst, Wörterbücher von der Intlayer Live Content API abzurufen. Wenn der API-Aufruf fehlschlägt oder der Inhalt nicht für Live-Updates markiert ist, wird auf den dynamischen Import zurückgegriffen.

**Beispiel für transformierten Code:**

```tsx
// Ihr Code
const content = useIntlayer("my-key");

// Veranschaulichung des optimierten Codes (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    de: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/de"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Weitere Details finden Sie in der Studio-Dokumentation: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

> Der Fetch-Modus bereinigt das von der Remote-API ausgelieferte JSON nicht und benennt nichts um, es behält seine ursprünglichen Feldnamen.

### Inhalte außerhalb von Komponenten lesen

Um den von clientseitigen Funktionen geladenen Inhalt zu optimieren, machen Sie aus `getIntlayer("my-key", locale)` einen async Aufruf, `await getIntlayer("my-key", locale)`. In den Modi `dynamic` und `fetch` wird dann nur der benötigte Inhalt geladen.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/packages/intlayer/getIntlayer.md#inhalt-mit-await-laden)

## Zusammenfassung: Statisch vs Dynamisch

| Feature                   | Statischer Modus                                  | Dynamischer Modus                      |
| :------------------------ | :------------------------------------------------ | :------------------------------------- |
| **JS Bundle-Größe**       | Größer (enthält alle Sprachen für die Komponente) | Kleinstmöglich (nur Code, kein Inhalt) |
| **Initiales Laden**       | Sofortig (Inhalt ist im Bundle)                   | Leichte Verzögerung (lädt JSON)        |
| **Netzwerkanfragen**      | 0 zusätzliche Anfragen                            | 1 Anfrage pro Wörterbuch-Schlüssel     |
| **Tree Shaking**          | Auf Komponentenebene                              | Auf Komponenten- + Länderebene         |
| **Bester Anwendungsfall** | UI-Komponenten, Kleine Apps                       | Textreiche Seiten, Viele Sprachen      |

## Analysieren Sie Ihr Bundle

Ein Bundle-Analyzer zeichnet eine Treemap Ihres kompilierten Codes. Er zeigt, welche JSON-Dateien schwer sind, welche Bibliotheken am meisten Platz belegen und wo sich Code aufteilen lässt.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite verwendet Rollup im Hintergrund. Das Plugin `rollup-plugin-visualizer` generiert eine interaktive HTML-Datei, die die Größe jedes Moduls in Ihrem Diagramm anzeigt.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Öffnet den Bericht automatisch in Ihrem Browser
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Für Projekte, die den App Router und Turbopack verwenden, bietet Next.js einen integrierten experimentellen Analyzer, der keine zusätzlichen Abhängigkeiten erfordert.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Wenn Sie Next.js mit Webpack bauen, verwenden Sie den offiziellen Bundle-Analyzer, den Sie beim Build über eine Umgebungsvariable aktivieren.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Ihre Next.js Konfiguration
});
```

**Verwendung:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standard Webpack

Verwenden Sie für Create React App (ejected), Angular oder benutzerdefinierte Webpack-Setups den branchenüblichen `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie wende ich Tree-Shaking auf JSON-Übersetzungsdateien an?">

Ein Bundler kann ungenutzte Keys nicht aus einer JSON-Datei entfernen, die über String-Lookups gelesen wird. Intlayer arbeitet stattdessen zur Build-Zeit: Jeder Aufruf von `useIntlayer('key')` wird durch einen Import nur dieses Dictionarys ersetzt, sodass Komponenten, die Sie nicht importieren, keine Inhalte mitbringen. Setzen Sie `build.purge: true`, um auch ungenutzte Felder zu entfernen, und `dictionary.importMode: 'dynamic'`, um jeweils nur eine Locale zu laden.

</Question>

<Question title="Warum sind nach dem Aktivieren von purge noch ungenutzte Übersetzungsfelder in meinem Bundle?">

Prüfen Sie, dass Sie einen Production-Build ansehen und `build.optimize` nicht `false` ist. Installieren Sie bei Next.js `@intlayer/swc` und verwenden Sie `withIntlayer`, nicht `withIntlayerSync`. Purge behält außerdem ein ganzes Dictionary, wenn eine Quelldatei nicht geparst werden kann oder das Ergebnis von `useIntlayer` so weitergereicht wird, dass die statische Analyse ihm nicht folgen kann, etwa per Spread in ein Objekt.

</Question>

<Question title="Wie prüfe ich, ob mein Bundle Übersetzungen ausliefert, die es nicht braucht?">

Bauen Sie für Production und öffnen Sie dann einen Bundle Analyzer: `rollup-plugin-visualizer` für Vite, `next experimental-analyze` für Turbopack oder `@next/bundle-analyzer` und `webpack-bundle-analyzer` für Webpack. Durchsuchen Sie dann die von einer Seite geladenen Chunks nach einem Satz einer anderen Seite und nach einer Übersetzung in einer anderen Sprache. Finden Sie eines von beiden, liegt ein Content Leak vor.

</Question>

</FAQ>
