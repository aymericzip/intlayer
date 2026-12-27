---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: fehlende Inhalte automatisch übersetzen"
description: "Nutzen Sie Intlayer Auto Fill, um fehlende Übersetzungen aus Ihrer Ausgangssprache zu erzeugen und in die richtigen Inhaltsdateien zu schreiben."
keywords:
  - Automatisches Ausfüllen
  - Inhaltsautomatisierung
  - Dynamische Inhalte
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` durch das `fill` der Inhaltsregeln ersetzt. Nachrichtendateien (next-intl, i18next…) werden ebenfalls gefüllt"
  - version: 7.0.0
    date: 2025-10-23
    changes: "`autoFill` in `fill` umbenannt und Verhalten geändert"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Globale Konfiguration hinzugefügt. Variable `{{fileName}}` hinzugefügt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Füllen Sie Content Declaration File Translations aus

Füllen Sie Ihre Inhaltsdeklarationsdateien in der CI automatisch aus, um die Entwicklung zu beschleunigen.

![Der Befehl npx intlayer fill übersetzt einen Titel ins Englische, Französische und Spanische](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Das Verhalten verstehen

Der `fill`-Befehl hat zwei Modi, die mit `--mode` gewählt werden:

- **Complete** (Standard): füllt nur die fehlenden Inhalte jedes Locales, in der aktuellen oder einer angegebenen Datei. Vorhandene Übersetzungen werden übersprungen.
- **Review**: füllt **alle** Inhalte jedes Locales, in der aktuellen oder einer angegebenen Datei.

Der `fill`-Befehl verarbeitet Ihre lokalen Inhaltsdeklarationsdateien, nicht die Remote-Inhalte von Studio, das seine Übersetzungen selbst verwaltet.
Nachrichtendateien, die über [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) gelesen werden (next-intl, i18next, vue-i18n, react-intl, Lingui…), werden ebenfalls gefüllt, in ihrem eigenen Format.

Neben einer Inhaltsdeklaration generierte Dateien tragen `filled` in ihren Dictionary-Metadaten. Intlayer übersetzt eine solche Datei nicht erneut.

Intlayer liest die Autofill-Anweisung in dieser Reihenfolge:

- Aus Ihrer `.content.{ts|js|json}` → `fill`-Anweisung
- Aus Ihrer Konfigurationsdatei `intlayer.config.ts` → `fill` der Inhaltsregel der Datei
- Wird standardmäßig auf `true` gesetzt, ansonsten

Bei einer Inhaltsdeklarationsdatei pro Locale wird jede andere Locale daneben geschrieben: Aus `example.en.content.ts` entstehen `example.fr.content.json`, `example.es.content.json`…

## Standardverhalten

`fill` ist standardmäßig `true`: `intlayer fill` schreibt die Übersetzungen in die Content-Datei selbst, sofern ihre Inhaltsregel sie nicht woandershin schickt. Das lässt sich ändern:

### Globale Konfigurationsoptionen

1. **`fill: true` (Standard)** - Füllt automatisch alle Locales aus und bearbeitet die aktuelle Datei
2. **`fill: false`** - Deaktiviert das automatische Ausfüllen für diese Content-Datei
3. **`fill: "./relative/path/to/file"`** - In diese Datei schreiben, aufgelöst von der aktuellen Datei aus, die unverändert bleibt
4. **`fill: "/absolute/path/to/file"`** - In diese Datei schreiben, aufgelöst vom Projektstamm aus (`baseDir` in `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - In diesen absoluten Pfad Ihres Betriebssystems schreiben, innerhalb des Projekts
6. **`fill: { [key in Locales]?: string }`** - Erstellt/aktualisiert die angegebene Datei für jede Locale

### v7 Behavior Changes

In v7 wurde `autoFill` in `fill` umbenannt und das Verhalten geändert:

- **`fill: true`** - Schreibt die aktuelle Datei mit gefülltem Inhalt für alle Locales um
- **`fill: "path/to/file"`** - Füllt die angegebene Datei, ohne die aktuelle Datei zu ändern
- **`fill: false`** - Deaktiviert Auto-Fill vollständig

Mit einem Pfad bilden Inhaltsdeklarationsdateien eine _Master-Slave_-Beziehung: Die Hauptdatei (Master) ist die Source of Truth. Führen Sie nach einer Änderung `intlayer fill` aus, um sie auf die abgeleiteten (gefüllten) Dateien anzuwenden.

### Pro-Locale-Anpassung

Sie können das Verhalten für jedes Locale auch anpassen, indem Sie ein Objekt verwenden:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Empfohlen: vermeidet Typfehler "Property 'pl' is missing" bei t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Aktuelle Datei für Englisch ausfüllen und bearbeiten
      fr: "./translations/fr.json", // Separate Datei für Französisch erstellen
      pl: false, // Fill für Polnisch deaktivieren
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

Die obige Datei ist eine [Pro-Locale-Inhaltsdeklarationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md), die die `fill`-Anweisung verwendet.

- [Pro-Locale-Inhaltsdeklarationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

Führen Sie aus:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer generiert automatisch die abgeleitete Deklarationsdatei unter `src/components/example/example.content.json` und füllt alle Locales aus, die nicht bereits in der Hauptdatei deklariert sind.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Danach werden beide Deklarationsdateien in ein einzelnes Wörterbuch zusammengeführt, das mit dem Standard-`useIntlayer("example")`-Hook (React) / Composable (Vue) zugänglich ist.

## Globale Konfiguration

Legen Sie mit dem Feld `fill` der [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) in `intlayer.config.ts` fest, wohin Übersetzungen gehen. `fill: true` ist der Standard, `fill: false` deaktiviert Fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Alle .content-Dateien: Übersetzungen in einer anderen Datei
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Nachrichtendateien einer Bibliothek: eine Datei pro Locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Eine schreibgeschützte Quelle, ihre Übersetzungen in einem anderen Ordner
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Kein Spanisch
      },
    },
  ],
};

export default config;
```

Übersetzungen gehen in dieser Reihenfolge an das `fill` der Inhaltsdatei, das `fill` ihrer Regel, das `content` der Regel, wenn es von `{{locale}}` abhängt, sonst in dieselbe Datei.

## Automatisch ausgefülltes Dateiformat

Das empfohlene Format für automatisch ausgefüllte Deklarationsdateien ist **JSON**, da es Formatierungsbeschränkungen vermeidet. Intlayer unterstützt jedoch auch `.ts`, `.js`, `.mjs`, `.cjs` und andere Formate.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt die Datei unter:

```
src/components/example/example.filled.content.ts
```

> Die Generierung von `.js`, `.ts` und ähnlichen Dateien funktioniert wie folgt:
>
> - Wenn die Datei bereits existiert, analysiert Intlayer sie mithilfe des AST (Abstract Syntax Tree), um jedes Feld zu finden und fehlende Übersetzungen einzufügen.
> - Wenn die Datei nicht existiert, generiert Intlayer sie mit der Standardvorlage für Inhaltsdeklarationsdateien.

## Absolute Pfade

Das Feld `fill` unterstützt auch absolute Pfade, aufgelöst vom Projektstamm aus (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt die Datei unter:

```
/messages/example.content.json
```

## Automatische Generierung von Inhaltsdeklarationsdateien pro Locale

Das Feld `fill` unterstützt auch die Generierung von **pro Locale** Inhaltsdeklarationsdateien.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt zwei separate Dateien:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> In diesem Fall, wenn das Objekt nicht alle Sprachen enthält, überspringt Intlayer die Generierung der verbleibenden Sprachen.

## Filter für bestimmte Sprach-Autofill

Die Verwendung eines Objekts für das Feld `fill` ermöglicht es Ihnen, Filter anzuwenden und nur bestimmte Sprachdateien zu generieren.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Ihr Inhalt
  },
};
```

Dies generiert nur die französische Übersetzungsdatei.

## Pfadvariablen

Sie können Variablen im `fill`-Pfad verwenden, um die Zielpfade für die generierten Dateien dynamisch aufzulösen.

**Verfügbare Variablen:**

- `{{locale}}` – Sprachcode (z. B. `fr`, `es`)
- `{{fileName}}` – Dateiname (z. B. `index`)
- `{{key}}` – Wörterbuchschlüssel (z. B. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt:

- `./index.fr.content.json`
- `./index.es.content.json`

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann Intlayer JSON-Dateien von next-intl oder i18next automatisch mit AI übersetzen?">

Ja. Deklarieren Sie die Dateien mit einer [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) und führen Sie dann `npx intlayer fill` aus. Der Befehl schreibt die fehlenden Übersetzungen im Format der Bibliothek und behält vorhandene bei.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Überschreibt intlayer fill meine vorhandenen Übersetzungen?">

Standardmäßig nicht. Der Modus `complete` ergänzt nur, was in jeder Locale fehlt, und überspringt vorhandene Übersetzungen. Übergeben Sie `--mode review`, wenn die AI erneut den gesamten Inhalt jeder Locale durchgehen soll. Um eine Datei vollständig zu schützen, setzen Sie `fill: false` in ihrer Content-Deklaration oder in der Content Rule, die die Datei abdeckt.

</Question>

<Question title="Warum überspringt intlayer fill eine meiner Content-Dateien?">

Prüfen Sie drei Dinge. Die Datei oder ihre Content Rule kann `fill: false` setzen. Eine von einem früheren Lauf generierte Datei trägt `filled: true` in ihren Metadaten, und Intlayer übersetzt sie nicht erneut, bearbeiten Sie also stattdessen die Quelldatei. Schließlich liest der Befehl nur lokale Deklarationsdateien: Im Studio verwaltete Inhalte haben einen eigenen Übersetzungs-Workflow.

</Question>

</FAQ>
