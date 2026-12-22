---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Intlayer Compiler | Automatisierte Inhaltsextraktion für i18n
description: "Extrahieren Sie Inhalte automatisch aus Ihren Komponenten mit dem Intlayer-Compiler, für schnellere i18n in Vite, Next.js und mehr."
keywords:
  - Intlayer
  - Compiler
  - Internationalisierung
  - i18n
  - Automatisierung
  - Extraktion
  - Geschwindigkeit
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mit Inhaltsregeln festlegen, wohin extrahierte Inhalte gehen. `compiler.output`, `compiler.noMetadata` und `compiler.dictionaryKeyPrefix` werden ersetzt. Die Extraktion funktioniert ohne Ausgabepfad und in Nachrichtendateien von next-intl, i18next, vue-i18n, react-intl oder Lingui"
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Extraktion von Angular-Templates und Vue-Pug-Templates, `translate="no"` wird übersprungen, Flow-Dateien werden geparst, neu: `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Hinweis zur Compiler-Einrichtung mit `intlayer init --interactive` korrigiert"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-10
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Compiler-Optionen aktualisieren"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Release Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Automatisierte Inhaltsextraktion für i18n

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Was ist der Intlayer Compiler?

Der **Intlayer Compiler** ist ein leistungsstarkes Werkzeug, das entwickelt wurde, um den Prozess der Internationalisierung (i18n) in Ihren Anwendungen zu automatisieren. Er durchsucht Ihren Quellcode (JSX, TSX, Vue, Svelte) nach Inhaltsdeklarationen, extrahiert diese und generiert automatisch die notwendigen Wörterbuchdateien. Dadurch können Sie Ihre Inhalte direkt bei den Komponenten belassen, während Intlayer die Verwaltung und Synchronisierung Ihrer Wörterbücher übernimmt.

## Warum den Intlayer Compiler verwenden?

- **Automatisierung**: Eliminiert das manuelle Kopieren von Inhalten in Wörterbücher.

- **Speed**: Optimierte Content-Extraktion, die sicherstellt, dass dein Build-Prozess schnell bleibt.

- **Developer Experience**: Halten Sie Content-Deklarationen dort, wo sie verwendet werden, um die Wartbarkeit zu verbessern.

- **Automatisierung**: Beseitigt das manuelle Kopieren und Einfügen von Inhalten in Wörterbücher.
- **Geschwindigkeit**: Optimierte Inhaltsextraktion, die sicherstellt, dass Ihr Build-Prozess schnell bleibt.
- **Entwicklererfahrung**: Behalten Sie Inhaltsdeklarationen genau dort, wo sie verwendet werden, und verbessern Sie so die Wartbarkeit.
- **Live-Updates**: Unterstützt Hot Module Replacement (HMR) für sofortiges Feedback während der Entwicklung.

Siehe den Blogbeitrag [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md) für einen tieferen Vergleich.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

## Warum den Intlayer Compiler nicht verwenden?

Während der Compiler eine ausgezeichnete "funktioniert einfach so"-Erfahrung bietet, führt er auch einige Kompromisse ein, die Sie beachten sollten:

- **Heuristische Mehrdeutigkeit**: Der Compiler muss erraten, was benutzerorientierter Inhalt im Gegensatz zur Anwendungslogik ist (z. B. `className="active"`, Statuscodes, Produkt-IDs). In komplexen Codebasen kann dies zu falschen Positiven oder übersehenen Zeichenketten führen, die manuelle Anmerkungen und Ausnahmen erfordern.
- **Nur statische Extraktion**: Die compilerbasierte Extraktion basiert auf statischer Analyse. Zeichenketten, die nur zur Laufzeit existieren (API-Fehlercodes, CMS-Felder usw.), können vom Compiler allein nicht entdeckt oder übersetzt werden, daher benötigen Sie immer noch eine ergänzende Laufzeit-i18n-Strategie.

- **Nur statische Extraktion**: Die compiler-basierte Extraktion basiert auf statischer Analyse. Strings, die nur zur Laufzeit existieren (API-Fehlercodes, CMS-Felder usw.), können vom Compiler allein nicht erkannt oder übersetzt werden, daher benötigen Sie immer noch eine komplementäre i18n-Strategie zur Laufzeit.

Für einen tieferen architektonischen Vergleich siehe den Blogbeitrag [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

Als Alternative, um Ihren i18n-Prozess zu automatisieren und gleichzeitig die volle Kontrolle über Ihren Inhalt zu behalten, bietet Intlayer auch einen Auto-Extraktionsbefehl `intlayer extract` (siehe [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)) oder den Befehl `Intlayer: extract content to Dictionary` aus der Intlayer VS Code-Erweiterung (siehe [VS Code-Erweiterungsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)).

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)
- [VS Code-Erweiterungsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

## Verwendung

> Am schnellsten binden Sie den Compiler mit `npx intlayer init --interactive` ein: Wenn der Befehl fragt, wie Sie Ihre Inhalte deklarieren, wählen Sie ein Layout, und er schreibt die passende Inhaltsregel. Siehe die [Referenz zum Befehl `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md). Bei Next.js und Vite wird der Compiler aktiv, sobald `compiler.enabled` gesetzt ist. Ohne Regel gehen extrahierte Inhalte nach `./{{fileName}}.content.ts` neben jeder Komponente.

<Tabs>
 <Tab value='vite'>

### Vite

Für Vite-basierte Anwendungen (React, Vue, Svelte usw.) ist der einfachste Weg, den Compiler zu verwenden, das `vite-intlayer` Plugin.

#### Installation

```bash
npm install vite-intlayer
```

#### Konfiguration

Das Plugin `intlayer()` enthält den Compiler bereits. Er wird aktiv, sobald `compiler.enabled` in Ihrer `intlayer.config.ts` gesetzt ist (siehe [Benutzerdefinierte Konfiguration](#benutzerdefinierte-konfiguration) unten):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> Das eigenständige `intlayerCompiler()`-Plugin wird weiterhin für erweiterte Setups exportiert. Die Registrierung zusammen mit `intlayer()` ist sicher, der Compiler dedupliziert sich selbst und wird nur einmal ausgeführt.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)

#### Framework-Unterstützung

Das Vite-Plugin erkennt und verarbeitet automatisch verschiedene Dateitypen:

- **React / JSX / TSX**: Nativ unterstützt.

- **Vue**: Wird von `@intlayer/vue-compiler` verarbeitet, das in `vue-intlayer` enthalten ist.

- **Svelte**: Wird von `@intlayer/svelte-compiler` verarbeitet, das in `svelte-intlayer` enthalten ist.

- **Vue mit Pug** (`<template lang="pug">`): wird über das Paket `pug` gelesen, das Ihr Projekt bereits zum Kompilieren installiert.

Es ist kein zusätzliches Paket nötig: Die Extraktoren für Vue und Svelte sind in `vue-intlayer` und `svelte-intlayer` enthalten, die Ihr Projekt bereits installiert.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Unter Next.js läuft der Compiler als Bundler-Loader, `next-intlayer/extractor-loader`. `withIntlayer` registriert ihn für Sie auf **sowohl** Turbopack als auch webpack, es muss keine `babel.config.js` geschrieben werden.

#### Installation

```bash
npm install @intlayer/babel
```

#### Konfiguration

Nichts zu konfigurieren. Solange Ihre `next.config.ts` über `withIntlayer` läuft, reicht die Installation von `@intlayer/babel` aus, damit der Loader registriert wird:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Der Loader läuft auf `.tsx`- und `.jsx`-Dateien vor `next-swc-loader`, liest also Ihr originales JSX. In Ihren Komponenten deklarierter Inhalt wird in `.content`-Dateien extrahiert und beim Kompilieren der Datei in `.intlayer` eingebunden.

</Tab>

 <Tab value="Babel">

### Babel

Für Next.js oder andere Webpack-basierte Anwendungen, die Babel verwenden, können Sie den Compiler mit dem `@intlayer/babel` Plugin konfigurieren.

#### Installation

```bash
npm install @intlayer/babel
```

#### Konfiguration

Aktualisieren Sie Ihre `babel.config.js` (oder `babel.config.json`), um das Extraktions-Plugin einzubinden. Wir stellen einen Helfer `getExtractPluginOptions` bereit, der Ihre Intlayer-Konfiguration automatisch lädt.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Diese Konfiguration stellt sicher, dass Inhalte, die in Ihren Komponenten deklariert sind, automatisch extrahiert und während Ihres Build-Prozesses zur Generierung von Wörterbüchern verwendet werden.

 </Tab>
</Tabs>

### Benutzerdefinierte Konfiguration

Um das Verhalten des Compilers anzupassen, bearbeiten Sie die Datei `intlayer.config.ts` im Stammverzeichnis Ihres Projekts. Wohin der Inhalt jeder Komponente geht, ihr Wörterbuchschlüssel und das Zielformat werden durch [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) festgelegt. Führen Sie `npx intlayer config explain <component>` aus, um die für eine Komponente geltende Regel zu sehen.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Wohin extrahierte Inhalte geschrieben werden: Der genaueste `code`-Glob gewinnt.
   * Ohne Regel `./{{fileName}}.content.ts` neben jeder Komponente.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Seiten gehen in next-intl-Nachrichtendateien, ein Schlüssel pro Komponente
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Gibt an, ob der Compiler aktiviert werden soll.
     * Stellen Sie build-only ein, um den Compiler während der Entwicklung zu überspringen und die Startzeiten zu beschleunigen.
     */
    enabled: true,

    /**
     * Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen.
     *
     * - Wenn `true`, schreibt der Compiler die Komponentendatei auf die Festplatte um. Die Transformation ist also dauerhaft und der Compiler überspringt die Transformation für den nächsten Prozess. Auf diese Weise kann der Compiler die App transformieren und anschließend entfernt werden.
     *
     * - Wenn `false`, fügt der Compiler den `useIntlayer()` Funktionsaufruf nur in den Code der Build-Ausgabe ein und lässt die Basis-Code-Basis intakt. Die Transformation erfolgt nur im Speicher.
     */
    saveComponents: false,

    /**
     * Attribute, die auf jedem Element extrahiert werden, zusätzlich zu den integrierten
     * `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Auch String-Props von Komponenten extrahieren, die Fließtext enthalten
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Die Extraktion unveränderter Komponenten zwischen Builds wiederverwenden.
     */
    cache: true,
  },
};

export default config;
```

### Compiler-Konfigurationsreferenz

Die folgenden Eigenschaften können im Block `compiler` Ihrer Datei `intlayer.config.ts` konfiguriert werden:

- **enabled**:
  - _Typ_: `boolean | 'build-only'`
  - _Standard_: `true`
  - _Beschreibung_: Gibt an, ob der Compiler aktiviert werden soll.

- **saveComponents**:
  - _Typ_: `boolean`
  - _Standard_: `false`
  - _Beschreibung_: Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen.
    - Wenn `true`, schreibt der Compiler die Komponentendatei auf die Festplatte um. Die Transformation ist dauerhaft und der Compiler kann anschließend entfernt werden.
    - Wenn `false`, fügt der Compiler den `useIntlayer()` Funktionsaufruf nur in den Code der Build-Ausgabe ein und lässt die Basis-Code-Basis intakt. Die Transformation erfolgt nur im Speicher.

- **extractAttributes**:
  - _Typ_: `string[]`
  - _Standard_: `undefined`
  - _Beschreibung_: Attribute, die auf jedem Element extrahiert werden, zusätzlich zu den integrierten `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`. Gilt für React-, Vue- und Svelte-Komponenten.
  - _Beispiel_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Typ_: `boolean`
  - _Standard_: `false`
  - _Beschreibung_: Extrahiert zusätzlich String-Props von Komponenten, die Fließtext enthalten, wie `<SettingsRow hint="Shown in the sidebar" />`.
  - _Hinweis_: Gilt nur für großgeschriebene Elemente (`SettingsRow`, `Menu.Item`) und für Werte aus zwei oder mehr Wörtern. Bezeichner- und Style-Props werden nie extrahiert: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Typ_: `boolean`
  - _Standard_: `true`
  - _Beschreibung_: Verwendet die Extraktion einer Komponente wieder, wenn sich seit dem letzten Build weder ihr Quellcode noch die Compiler-Konfiguration noch ihre Content-Deklaration geändert hat. So extrahiert ein zweiter Build dieselben Komponenten nicht erneut. Die Ergebnisse werden in `.intlayer/cache/compiler` gespeichert.
  - _Hinweis_: Wird eine Komponente oder die Content-Datei, in die sie extrahiert wurde, bearbeitet, wird nur diese Komponente erneut extrahiert. Auf `false` setzen, um bei jedem Build alle Komponenten zu extrahieren.

### Extrahierte Attribute

In JSX-, Vue- und Svelte-Templates extrahiert der Compiler den String-Wert dieser Attribute auf jedem Element: `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Fügen Sie weitere Attribute mit `compiler.extractAttributes` hinzu, oder lassen Sie den Compiler mit `compiler.extractComponentProps` die Fließtext-Props Ihrer Komponenten auswählen. Um einen Wert aus dem Wörterbuch herauszuhalten, markieren Sie ihn mit `intlayer-ignore-next-line` (siehe unten).

### Auf Modulebene deklarierte Strings

Strings, die außerhalb einer Komponente deklariert werden (eine Konstante, ein Konfigurations-Array), werden beim Laden des Moduls gelesen. Der Compiler liest ihr Wörterbuch stattdessen bei jedem Zugriff, sodass sie einem Locale-Wechsel folgen:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Kompiliert zu:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Objekteigenschaften werden zu Gettern, und Funktionen lesen das Wörterbuch, wenn sie aufgerufen werden. Ein Wert, der einmalig auf Modulebene berechnet wird, wie `const LABEL = "Theme"` oder ein String in einem Array, behält die Locale dieses Moments. Der Build listet diese Strings in einer Warnung auf. Verschieben Sie sie in eine Komponente, eine Funktion oder eine Objekteigenschaft, damit sie der Locale folgen.

### Strings von der Extraktion ausschließen

Der Compiler extrahiert jeden String, der wie sichtbarer Text aussieht, auch einzelne Wörter wie `Save`, `Settings` oder `Counter`. Er kann ein Label nicht von einem Eigennamen oder einem Markennamen unterscheiden. Markieren Sie diese daher mit einer Kommentar-Direktive:

- `intlayer-ignore-next-line`: überspringt die Strings der nächsten Zeile. Über einem JSX-, Vue- oder Svelte-Element platziert, überspringt sie auch dessen Text und Attribute.
- `intlayer-ignore-line`: überspringt die Strings der eigenen Zeile.
- `intlayer-ignore-file`: überspringt die gesamte Datei. Platzieren Sie sie am Anfang der Datei.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Verwenden Sie in Vue-, Svelte- und Angular-Templates einen HTML-Kommentar: `<!-- intlayer-ignore-next-line -->`. In einem Pug-Template verwenden Sie `//- intlayer-ignore-next-line`.

Die [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) schreibt diese Kommentare für Sie: Jede Zeile mit hartkodiertem Text endet mit `Extract · Ignore`, in React-, Vue-, Svelte- und Angular-Dateien.

- [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

Ein Element mit `translate="no"` behält Text und Attribute unverändert, in JSX-, Vue-, Svelte- und Angular-Templates:

```html
<span translate="no">Intlayer</span>
```

Die ESLint-Regel `intlayer/no-raw-text` liest dieselben Direktiven, ignorierte Strings werden also auch nicht gemeldet.

### Fehlende Übersetzungen ausfüllen

Intlayer bietet ein CLI-Tool an, mit dem Sie fehlende Übersetzungen ausfüllen können. Sie können den Befehl `intlayer` verwenden, um fehlende Übersetzungen in Ihrem Code zu testen und auszufüllen.

```bash packageManager="npm"
npx intlayer test         # Testen, ob Übersetzungen fehlen
```

```bash packageManager="yarn"
yarn intlayer test         # Testen, ob Übersetzungen fehlen
```

```bash packageManager="pnpm"
pnpm intlayer test         # Testen, ob Übersetzungen fehlen
```

```bash packageManager="bun"
bun x intlayer test         # Testen, ob Übersetzungen fehlen
```

```bash packageManager="npm"
npx intlayer fill         # Fehlende Übersetzungen ausfüllen
```

```bash packageManager="yarn"
yarn intlayer fill         # Fehlende Übersetzungen ausfüllen
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Fehlende Übersetzungen ausfüllen
```

```bash packageManager="bun"
bun x intlayer fill         # Fehlende Übersetzungen ausfüllen
```

### Extraktion

Intlayer bietet ein CLI-Tool, um Inhalte aus Ihrem Code zu extrahieren. Sie können den Befehl `intlayer extract` verwenden, um Inhalte aus Ihrem Code zu extrahieren.

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

In einem Angular-Projekt schreibt `intlayer extract` jede Komponente samt Template um, inline (`template`) oder in der Datei `templateUrl`. Die Klasse liest ihren Inhalt über ein Signal-Feld, `content = useIntlayer('key')`: das Template mit `content().title`, die Methoden mit `this.content().title.value`. Ein Textfeld wird zum Getter, damit es der Locale folgt; ein Feld, das der Code neu zuweist, behält den Text der Locale, in der es erstellt wurde.

### Prüfung in der CI

`intlayer extract --check` extrahiert alle Komponenten im Speicher und schreibt nichts. Es endet mit Code 1, wenn ein Text in seinem Dictionary fehlt (Extraktion beim Build) oder eine Komponente noch zu extrahierenden Text enthält (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Weitere Informationen finden Sie in der [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
