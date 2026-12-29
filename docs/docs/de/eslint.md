---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint Plugin | Linting-Regeln für Intlayer
description: "Finden Sie fest codierte Texte, dynamische Aufrufe, die der Intlayer-Compiler nicht optimieren kann, und ungenutzte Inhalte mit eslint-plugin-intlayer, für ESLint und oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Linting
  - i18n
  - Internationalisierung
  - no-raw-text
  - Hartcodierte Zeichenketten
  - Ungenutzte Übersetzungen
  - Toter Inhalt
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access meldet verschachtelte Felder und schlägt select() vor. Regel no-direct-database-import hinzugefügt"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Regel no-node-as-string hinzugefügt"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Initialer Verlauf"
author: aymericzip
---

# ESLint x OXLint Plugin

`eslint-plugin-intlayer` erkennt die typischen i18n-Fehler, die TypeScript nicht erfassen kann:

1. **Hartcodierter Text**, der nie in einem Wörterbuch deklariert wurde.
2. **Dynamische Aufrufe**, die die Typüberprüfung bestehen und ausgeführt werden, die der Intlayer-Compiler jedoch nicht optimieren kann.
3. **Inhalte als String verwendet** ohne `.value`, was die Typen bricht, sobald der visuelle Editor aktiviert ist.
4. **Toter Inhalt**: Wörterbücher und Felder, die an keiner Stelle im Projekt gelesen werden (Opt-in).

Unbekannte Wörterbuchschlüssel, unbekannte Feldpfade und fehlende Locales sind bereits Kompilierungsfehler, weshalb das Plugin diese nicht wiederholt.

## Installation

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Erfordert ESLint 9 oder höher (Flat Config). ESLint 10 wird unterstützt. `bun lint` erfordert Bun 1.5 oder höher.

## Verwendung

Das Plugin funktioniert in ESLint, [oxlint](https://oxc.rs) und [`bun lint`](https://bun.com/docs/lint), dieselben Regeln, dieselben Optionen.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Oder fügen Sie eine Konfiguration ein und legen die Schweregrade selbst fest:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Zwei Hinweise: Die JS-Plugin-Unterstützung von oxlint befindet sich noch im Alpha-Stadium und oxlint unterstützt keine benutzerdefinierten Parser, `.vue`-, `.svelte`-, `.astro`-Dateien und Angular-Templates werden dort daher nicht geprüft. Führen Sie oxlint für Ihre JS/TS/JSX-Dateien aus und behalten Sie ESLint für den Rest bei.

`no-unused-content` wird oben absichtlich weggelassen: Die Regel benötigt das Arbeitsverzeichnis und den Pfad der geprüften Datei aus dem Regelkontext, was die Alpha-Bridge für JS-Plugins nicht garantiert. Führen Sie diese Regel unter ESLint oder `bun lint` aus.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` liest dieselbe `.oxlintrc.json` wie oxlint. Alle Regeln laufen dort, auch `no-unused-content`:

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Wenn Ihr Projekt bereits eine `eslint.config.mjs` hat, führt `bun lint` sie unverändert aus, Parser eingeschlossen. Dateien, die ein eigener Parser liest (`.vue` mit `vue-eslint-parser`, …), werden also ebenfalls geprüft. Siehe [Frameworks](#frameworks). Existieren beide Dateien, wählen Sie mit `--flavor=eslint` oder `--flavor=oxlint` eine aus.

Hat die `package.json` ein `lint`-Script, führt `bun lint` stattdessen dieses Script aus. Setzen Sie das Script auf `bun lint` oder übergeben Sie `--no-script`.

  </Tab>
</Tabs>

### Konfigurationen

| Konfiguration   | `no-raw-text`                     | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | --------------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                              | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ Nicht-JSX-Zeichenfolgen) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                               | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` belässt `no-raw-text` absichtlich bei `warn`: Bei Anwendung auf eine bestehende Codebasis werden alle unübersetzten Zeichenfolgen auf einmal gemeldet, was Ihren Build nicht von Tag eins an blockieren sollte.

`enforce-adapter-import` ist standardmäßig deaktiviert, aktivieren Sie die Regel bei Bedarf explizit.

`no-unused-content` ist in allen Konfigurationen standardmäßig deaktiviert, einschließlich `strict`. Es ist die einzige Regel, die Ihre Intlayer-Konfiguration liest und Ihre Quelldateien vom Dateisystem durchsucht. Die Aktivierung sollte daher eine bewusste Entscheidung sein und nicht automatisch über ein Preset erfolgen.

## Regeln

### `no-raw-text`

Meldet benutzerorientierten Text, der nicht in einem Wörterbuch deklariert ist. Verwendet dieselbe Erkennung wie `intlayer extract`, sodass Markennamen, CSS-Klassen und technische Bezeichner ignoriert werden.

```jsx
// ✗ Gemeldet
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Gültig
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Inhaltsdeklarationsdateien (`*.content.ts`, …) werden übersprungen.

Um eine Datei vollständig auf einmal zu korrigieren, führen Sie `npx intlayer extract` aus und lassen Sie den Compiler die Strings in ein Wörterbuch überführen.

**Optionen**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Attribute, deren Wert benutzerorientierter Text ist.
      // Standard: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Elemente, deren Inhalt niemals benutzerorientierter Text ist.
      // Standard: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Reguläre Ausdrücke für Text, der niemals gemeldet werden soll.
      ignorePatterns: ["^Powered by"],

      // Auch Zeichenketten-Literale außerhalb von Markup melden. Standard: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Erfordert, dass der Wörterbuchschlüssel ein Zeichenfolgen-Literal ist.

Der Compiler kann ein Wörterbuch nur dann vorladen, wenn er den Schlüssel direkt am Aufrufort lesen kann. Bei einem dynamisch berechneten Schlüssel wird die Optimierung stillschweigend übersprungen und stattdessen jedes Wörterbuch gebündelt.

```typescript
// ✗ Gemeldet
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Eine Variable ist immer noch kein Literal
const key = "home";
useIntlayer(key);

// ✓ Gültig
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Dies gilt für `useIntlayer`, `getIntlayer` und jeden Kompatibilitätsadapter (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Erfordert, dass das Feld, das Sie aus einem Wörterbuch lesen, statisch bekannt ist.

Der Compiler kann nicht erkennen, welchen Schlüssel ein berechneter Zugriff liest. Er behält daher den gesamten Zweig im Bundle und minifiziert dessen Schlüssel nicht. Der Zugriff wird in jeder Tiefe gemeldet.

```typescript
// ✗ Gemeldet
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Gültig
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` mit select() deklariert
t("hero.title");
```

Um Inhalte anhand eines Laufzeitwerts zu lesen, deklarieren Sie das Feld mit [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md) und rufen Sie es auf:

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Verlangt `.value`, wenn Inhalt als String verwendet wird. Automatisch behebbar.

Mit `editor.enabled: true` ist jedes von `useIntlayer` / `getIntlayer` zurückgegebene Feld ein renderbarer Knoten (`ReactNode`, `JSX.Element`, `VNode`…) und kein String, daher bestehen die folgenden Formen den Type-Check nicht mehr. `.value` enthält in beiden Modi den String.

```tsx
const content = useIntlayer("home");

// ✗ Gemeldet
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Gültig
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // als Knoten gerendert
<Card title={content.title} />; // Komponenten-Props können einen Knoten annehmen
html`<h1>${content.title}</h1>`; // Tagged Templates (Lit) erhalten den Knoten
```

Außerdem wird `.value` aus einem JSX-Child entfernt: `<h1>{content.title.value}</h1>` wird zu `<h1>{content.title}</h1>`, damit der visuelle Editor den Text auswählen kann. Gilt für React, Next.js, Preact, Solid und React Native.

Abgedeckt sind React, Next.js, Preact, Solid, React Native, Vue (Script und `:attr`-Bindings), Svelte (Script und `$content`-Zugriffe im Markup), Angular (`content().title`), Lit, Vanilla und Astro. `getIntlayer` aus `intlayer` und die Server-Adapter liefern einfache Strings und werden nicht geprüft.

### `no-direct-database-import`

Meldet den Import einer Query oder Mutation aus ihrer `.db`-Datei. In einem Client-Bundle schlägt dieser Import mit `SERVER_ONLY` fehl und kann Servercode ausliefern. Rufe die Funktion stattdessen über ihren `key` aus `@intlayer/db` auf, auch auf dem Server. Typ-Importe sind erlaubt.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Bevorzugt den Kompatibilitätsadapter `@intlayer/*` gegenüber dem Originalpaket. Das Originalpaket löst nur dann zu Intlayer auf, wenn der Bundler-Alias konfiguriert ist; der Adapter funktioniert immer. Automatisch behebbar mit `--fix`.

```typescript
// ✗ Gemeldet
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Gültig
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Standardmäßig deaktiviert.** Meldet Inhalte, die im Projekt nirgends gelesen werden, sowie Wörterbuchschlüssel, die an mehr als einer Stelle deklariert sind.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Gemeldet, wenn kein Aufrufer im Projekt "home" abfragt
  content: {
    title: t({ de: "Titel", en: "Title" }),

    // ✗ Gemeldet, wenn nichts `hero` liest
    hero: {
      subtitle: t({ de: "Untertitel", en: "Subtitle" }),
    },
  },
};
```

Anders als die übrigen Regeln kann diese nicht allein anhand der vorliegenden Datei antworten: Ein Feld ist nur im Verhältnis zum gesamten Projekt ungenutzt. Bei der ersten Inhaltsdeklaration eines Lint-Laufs lädt sie Ihre Intlayer-Konfiguration, durchsucht die darin deklarierten Quelldateien (`build.traversePattern`, die `code`-Globs der Inhaltsregeln) und führt denselben Nutzungsanalysator aus, der auch `@intlayer/lsp` und die Durchstreichung "unused" in der VS-Code-Erweiterung antreibt. Das Ergebnis wird für `cacheTtl` Millisekunden gecacht, der Scan läuft also einmal pro Lauf statt einmal pro Datei.

**Optionen**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Wörterbuchschlüssel melden, auf die nichts verweist. Standard: true
      reportUnusedDictionaries: true,

      // Inhaltsfelder melden, die nichts liest. Standard: true
      reportUnusedFields: true,

      // Schlüssel melden, die an mehr als einer Stelle deklariert sind. Standard: true
      reportDuplicateKeys: true,

      // Reguläre Ausdrücke für Feldpfade, die niemals gemeldet werden sollen.
      ignoreFields: ["^meta"],

      // Projekt-Root, ab dem der Scan startet. Standard: ESLint-Arbeitsverzeichnis
      baseDir: process.cwd(),

      // Wie lange ein Projektscan wiederverwendet wird, in ms. Standard: 30000
      cacheTtl: 30000,
    },
  ],
}
```

Verringern Sie `cacheTtl`, wenn Sie mit einem langlebigen Editor-Server linten und Ihre Änderungen schneller sehen möchten; setzen Sie `baseDir`, wenn ein einzelner Lint-Lauf mehrere Intlayer-Projekte in einem Monorepo umfasst.

> **Neigt zur Zurückhaltung.** Ein Fehlalarm würde eine Übersetzung löschen. Daher wird nichts gemeldet, wenn das Wörterbuch auf eine Weise verwendet wird, die die Analyse nicht nachverfolgen kann: das Inhaltsobjekt als Ganzes übergeben, eine gebundene Übersetzerfunktion (`const t = useTranslations("home")`), eine über direkten Import erreichte Deklaration (`useDictionary(myDictionary)`), ein `nest()` aus einem anderen Wörterbuch oder eine Feldliste, die durch einen Spread nicht-exhaustiv ist. Single-File-Komponenten (`.vue`, `.svelte`, `.astro`) gelten als Verwender aller Felder der genannten Wörterbücher, da ihre Script-Blöcke hier nicht analysiert werden.

`reportDuplicateKeys` liest die unzusammengeführten Wörterbücher, die der Build unter `.intlayer/` schreibt, und bleibt daher stumm, bis das Projekt mindestens einmal gebaut wurde. Zwei Deklarationen mit demselben Schlüssel werden zusammengeführt, was ein legitimes Muster ist, die Meldung existiert, da bei einem beidseitig definierten Feld stillschweigend nur einer der beiden Werte beibehalten wird.

Der Analysator wird aus `@intlayer/lsp` geladen, welches als ESM ausgeliefert wird. Die Regel benötigt daher eine Node-Version, die ein ES-Modul via `require()` laden kann, Node 20.19+ oder 22.12+. Bei älteren Versionen meldet sie nichts, anstatt den Lint-Lauf abbrechen zu lassen.

## Frameworks

Jede Regel funktioniert über alle Intlayer-Integrationen hinweg, einschließlich innerhalb von Vue-, Svelte- und Angular-Templates. Sie müssen ESLint lediglich mitteilen, welcher Parser jeden Dateityp liest.

| Framework                 | Dateien           | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular-Templates         | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

Installieren Sie nur die Parser, die Ihr Projekt benötigt.

> **Bekannte Einschränkung.** In Vue- und Angular-Templates wird ein Ausdruck wie `{{ content[key] }}` nicht von `no-dynamic-field-access` geprüft. Dynamische Zugriffe im Script-Block werden normal erkannt.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie erkenne ich mit ESLint hartcodierte Strings in React oder Vue?">

Installieren Sie `eslint-plugin-intlayer` und spreaden Sie seine empfohlene Flat Config. Die Regel `intlayer/no-raw-text` meldet dann Text, der direkt im Markup und in Attributen wie `placeholder` oder `alt` steht:

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Setzen Sie für `.vue`-Dateien zusätzlich `vue-eslint-parser`, wie unter [Frameworks](#frameworks) gezeigt.

</Question>

<Question title="Wie finde ich mit ESLint ungenutzte Übersetzungs-Keys?">

Aktivieren Sie `intlayer/no-unused-content`, das in keinem Preset aktiviert ist:

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Die Regel meldet Dictionaries und Felder, die keine Datei Ihres Projekts liest. Prüfen Sie jede Meldung, bevor Sie etwas löschen, vor allem wenn Ihr Code Keys zusammenbaut oder Inhalte so liest, dass ein statischer Scan nicht folgen kann.

</Question>

<Question title="Warum meldet `intlayer/no-unused-content` nichts?">

Prüfen Sie zuerst Ihre Node.js-Version: Die Regel braucht 20.19+ oder 22.12+ und bleibt bei älteren stumm. Sie überspringt außerdem ein Dictionary, dessen Nutzung sie nicht verfolgen kann, zum Beispiel wenn Sie das gesamte Content-Objekt an eine andere Funktion übergeben. Doppelte Keys erscheinen erst, nachdem Sie das Projekt einmal gebaut haben.

</Question>

</FAQ>
