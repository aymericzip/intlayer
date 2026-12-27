---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'Mit Inhaltsregeln festlegen, wohin extrahierte Inhalte gehen. `compiler.output`, `compiler.noMetadata` und `compiler.dictionaryKeyPrefix` werden ersetzt. Die Extraktion funktioniert ohne Ausgabepfad und in Nachrichtendateien von next-intl, i18next, vue-i18n, react-intl oder Lingui. Extraktion von Angular-Templates und Vue-Pug-Templates, `translate="no"` wird übersprungen, Flow-Dateien werden geparst, neu: `intlayer extract --check`'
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

Der **Intlayer Compiler** automatisiert die Internationalisierung (i18n). Er durchsucht Ihren Quellcode (JSX, TSX, JS, TS, Vue, Svelte, Astro sowie Angular-Templates über `intlayer extract`), extrahiert die Inhalte und erzeugt die Wörterbuchdateien. Die Inhalte bleiben bei Ihren Komponenten, und Intlayer hält die Wörterbücher synchron.

![Der Intlayer Compiler überführt den Text aus Home.tsx in eine Datei home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Warum den Intlayer Compiler verwenden?

- **Automatisierung**: Beseitigt das manuelle Kopieren und Einfügen von Inhalten in Wörterbücher.
- **Geschwindigkeit**: Optimierte Inhaltsextraktion, die sicherstellt, dass Ihr Build-Prozess schnell bleibt.
- **Entwicklererfahrung**: Behalten Sie Inhaltsdeklarationen genau dort, wo sie verwendet werden, und verbessern Sie so die Wartbarkeit.
- **Live-Updates**: Nutzt Hot Module Replacement (HMR), sodass eine geänderte Komponente während der Entwicklung neu extrahiert wird.

Siehe den Blogbeitrag [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md) für einen tieferen Vergleich.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

## Warum den Intlayer Compiler nicht verwenden?

Der Compiler funktioniert sofort, hat aber Nachteile:

- **Heuristische Mehrdeutigkeit**: Der Compiler muss raten, was für Nutzer sichtbarer Inhalt ist und was Anwendungslogik (`className="active"`, Statuscodes, Produkt-IDs). In einer komplexen Codebase ist mit False Positives oder übersehenen Strings zu rechnen, die Sie mit Annotationen und Ausnahmen beheben.
- **Nur statische Extraktion**: Die Extraktion beruht auf statischer Analyse. Strings, die erst zur Laufzeit existieren (API-Fehlercodes, CMS-Felder usw.), können weder erkannt noch übersetzt werden. Dafür brauchen Sie weiterhin eine Runtime-i18n-Strategie.

Für einen tieferen architektonischen Vergleich siehe den Blogbeitrag [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/de/compiler_vs_declarative_i18n.md)

Um i18n zu automatisieren und die volle Kontrolle über Ihre Inhalte zu behalten, können Sie stattdessen den Befehl `intlayer extract` ausführen (siehe [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)) oder den Befehl `Intlayer: extract content to Dictionary` der Intlayer VS Code Extension (siehe [Dokumentation der VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)).

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)
- [VS Code-Erweiterungsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

## Verwendung

> Am schnellsten binden Sie den Compiler mit `npx intlayer init --interactive` ein: Wenn der Befehl fragt, wie Sie Ihre Inhalte deklarieren, wählen Sie ein Layout, und er schreibt die passende Inhaltsregel. Siehe die [Referenz zum Befehl `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md). Bei Next.js und Vite wird der Compiler aktiv, sobald `compiler.enabled` gesetzt ist. Ohne Regel gehen extrahierte Inhalte nach `./{{fileName}}.content.ts` neben jeder Komponente.

<Tabs>
 <Tab value='vite'>

### Vite

In Vite-Apps (React, Vue, Svelte usw.) ist der Compiler Teil des `intlayer()`-Plugins aus `vite-intlayer`. Es muss kein separates Plugin registriert werden.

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

Vollständiges Tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)

#### Framework-Unterstützung

Das Vite-Plugin erkennt und verarbeitet automatisch verschiedene Dateitypen:

- **React / JSX / TSX**: Nativ unterstützt.

- **Vue**: Wird von `@intlayer/vue-compiler` verarbeitet, das in `vue-intlayer` enthalten ist.

- **Svelte**: Wird von `@intlayer/svelte-compiler` verarbeitet, das in `svelte-intlayer` enthalten ist.

- **Vue mit Pug** (`<template lang="pug">`): wird über das Paket `pug` gelesen, das Ihr Projekt bereits zum Kompilieren installiert.

Es ist kein zusätzliches Paket nötig: Beide Extraktoren kommen mit dem bereits installierten Framework-Paket.

 </Tab>
 <Tab value='nextjs'>

### Next.js

Unter Next.js läuft der Compiler als Bundler-Loader, `next-intlayer/extractor-loader`. `withIntlayer` registriert ihn für **beide**, Turbopack und webpack, eine `babel.config.js` ist also nicht nötig.

#### Installation

```bash
npm install @intlayer/babel
```

#### Konfiguration

Installieren Sie `@intlayer/babel` und umschließen Sie Ihre `next.config.ts` mit `withIntlayer`, das dann den Loader registriert:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Der Loader läuft auf `.tsx`-, `.jsx`- und `.js`-Dateien (mit Turbopack vor Next.js 16 nur `.tsx` und `.jsx`), nicht auf `.ts`. Er läuft vor `next-swc-loader` und liest daher Ihr originales JSX. Beim Kompilieren jeder Datei werden deren Inhalte in `.content`-Dateien extrahiert und nach `.intlayer` gebaut.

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

Die Inhalte Ihrer Komponenten werden dann während des Builds in Wörterbücher extrahiert.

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

Diese Optionen setzen Sie im `compiler`-Block der `intlayer.config.ts`:

- **enabled**:
  - _Typ_: `boolean | 'build-only'`
  - _Standard_: `false`
  - _Beschreibung_: Gibt an, ob der Compiler aktiviert werden soll.

- **saveComponents**:
  - _Typ_: `boolean`
  - _Standard_: `false`
  - _Beschreibung_: Gibt an, ob die Komponenten nach der Transformation gespeichert werden sollen.
    - Bei `true` schreibt der Compiler die Komponentendatei auf der Festplatte um. Die Änderung ist dauerhaft, danach können Sie den Compiler entfernen.
    - Bei `false` fügt er den `useIntlayer()`-Aufruf nur im Build-Output ein, im Arbeitsspeicher. Ihre Quelldateien bleiben unverändert.

- **extractAttributes**:
  - _Typ_: `string[]`
  - _Standard_: `undefined`
  - _Beschreibung_: Attribute, die auf jedem Element extrahiert werden, zusätzlich zu den eingebauten `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`. Gilt für React-, Vue-, Svelte- und Angular-Komponenten.
  - _Beispiel_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Typ_: `boolean`
  - _Standard_: `false`
  - _Beschreibung_: Extrahiert zusätzlich String-Props von Komponenten, die Fließtext enthalten, wie `<SettingsRow hint="Shown in the sidebar" />`.
  - _Hinweis_: Gilt nur für großgeschriebene Elemente (`SettingsRow`, `Menu.Item`) und für Werte aus zwei oder mehr Wörtern. Bezeichner- und Style-Props werden nie extrahiert: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Typ_: `boolean`
  - _Standard_: `true`
  - _Beschreibung_: Verwendet die Extraktion einer Komponente wieder, wenn Quelltext, Compiler-Konfiguration und Content-Deklaration seit dem letzten Build unverändert sind. Die Ergebnisse liegen in `.intlayer/cache/compiler`.
  - _Hinweis_: Wird eine Komponente oder die Content-Datei, in die sie extrahiert wurde, bearbeitet, wird nur diese Komponente erneut extrahiert. Auf `false` setzen, um bei jedem Build alle Komponenten zu extrahieren.

### Extrahierte Attribute

In JSX-, Vue-, Svelte- und Angular-Templates extrahiert der Compiler auf jedem Element den Textwert dieser Attribute: `title`, `description`, `placeholder`, `alt`, `aria-label` und `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Fügen Sie weitere Attribute mit `compiler.extractAttributes` hinzu, oder lassen Sie den Compiler mit `compiler.extractComponentProps` die Fließtext-Props Ihrer Komponenten auswählen. Um einen Wert aus dem Wörterbuch herauszuhalten, markieren Sie ihn mit `intlayer-ignore-next-line` (siehe unten).

### Auf Modulebene deklarierte Strings

Strings, die außerhalb einer Komponente deklariert sind (eine Konstante, ein Konfigurations-Array), werden nur einmal beim Laden des Moduls gelesen. Deshalb liest der Compiler ihr Wörterbuch bei jedem Zugriff, und sie folgen einem Locale-Wechsel:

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

Objekteigenschaften werden zu Gettern, und Funktionen lesen das Wörterbuch beim Aufruf. Ein einmal auf Modulebene berechneter Wert (`const LABEL = "Theme"` oder ein String in einem Array) behält die Locale dieses Moments, und der Build listet ihn in einer Warnung auf. Verschieben Sie ihn in eine Komponente, eine Funktion oder eine Objekteigenschaft, damit er der Locale folgt.

### Strings von der Extraktion ausschließen

Der Compiler extrahiert jeden String, der wie Text für Nutzer aussieht, auch einzelne Wörter (`Save`, `Settings`, `Counter`). Er kann ein Label nicht von einem Eigennamen oder Markennamen unterscheiden, markieren Sie diese daher mit einer Kommentar-Direktive:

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

Die [VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md) schreibt diese Kommentare für Sie: In React-, Vue-, Svelte- und Angular-Dateien endet jede Zeile mit hartcodiertem Text mit `Extract · Ignore` (`Ignore` erscheint, wenn der Compiler aktiviert ist).

- [VS Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

Ein Element mit `translate="no"` behält Text und Attribute unverändert, in JSX-, Vue-, Svelte- und Angular-Templates:

```html
<span translate="no">Intlayer</span>
```

Die ESLint-Regel `intlayer/no-raw-text` liest dieselben Direktiven, ignorierte Strings werden also auch nicht gemeldet.

### Fehlende Übersetzungen ausfüllen

Mit der CLI finden Sie fehlende Übersetzungen und füllen sie anschließend:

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

Um Inhalte aus Ihrem Code zu extrahieren, führen Sie aus:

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

In einem Angular-Projekt schreibt `intlayer extract` jede Komponente samt Template um, inline (`template`) oder in ihrer `templateUrl`-Datei. Die Klasse liest ihre Inhalte über ein Signal-Feld, `content = useIntlayer('key')`: `content().title` im Template, `this.content().title.value` in Methoden. Ein Textfeld wird zum Getter, damit es der Locale folgt; ein vom Code zugewiesenes Feld behält die Locale, mit der es gebaut wurde.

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

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie extrahiere ich hartcodierte Strings automatisch in Übersetzungsdateien?">

Führen Sie `npx intlayer extract` aus, um den Text Ihrer Komponenten einmalig in Content-Dateien zu verschieben. Um das bei jedem Build zu tun, setzen Sie `compiler.enabled: true` in `intlayer.config.ts`: Bei Vite übernimmt dann das Plugin `intlayer()` die Extraktion, bei Next.js `withIntlayer`, sobald `@intlayer/babel` installiert ist. Standardmäßig erhält jede Komponente eine `.content.ts`-Datei daneben.

</Question>

<Question title="Warum extrahiert der Intlayer Compiler manchen hartcodierten Text nicht?">

Die Extraktion beruht auf statischer Analyse, Text, der nur zur Laufzeit existiert, etwa eine API-Fehlermeldung, kann also nicht gefunden werden. Ein eigenes Attribut braucht `compiler.extractAttributes`, und als Komponenten-Prop übergebener Fließtext braucht eventuell `compiler.extractComponentProps`. Prüfen Sie auch auf `translate="no"` oder einen Kommentar `intlayer-ignore`. Bei Next.js verarbeitet der Loader keine `.ts`-Dateien.

</Question>

<Question title="Übersetzt der Intlayer Compiler meine Inhalte?">

Extraktion und Übersetzung sind zwei Schritte. Der Compiler verschiebt Ihren Text in Dictionaries, in der Sprache, in der Sie ihn geschrieben haben. Um die anderen Locales hinzuzufügen, führen Sie `npx intlayer test` aus, um fehlende Übersetzungen aufzulisten, und dann [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md), um sie mit AI zu übersetzen. Reviewen Sie die generierten Übersetzungen wie jede andere Codeänderung.

</Question>

<Question title="Kann der Intlayer Compiler in JSON-Dateien von next-intl oder i18next schreiben?">

Ja. Eine Content Rule mit einem `format` schickt den extrahierten Text in die Nachrichtendateien von next-intl, i18next, vue-i18n, react-intl oder Lingui statt in `.content.ts`-Dateien. Komponenten wählen Sie mit einem `code`-Glob aus, so können Sie für einen Teil der App Ihre aktuelle Dateistruktur beibehalten. Siehe [Content Rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md).

</Question>

</FAQ>
