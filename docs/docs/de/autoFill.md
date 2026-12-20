---
createdAt: 2025-03-13
updatedAt: 2026-12-19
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
  - version: 6.0.0
    date: 2025-09-20
    changes: "Globale Konfiguration hinzugefügt"
  - version: 6.0.0
    date: 2025-09-17
    changes: "Variable `{{fileName}}` hinzugefügt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Füllen Sie Content Declaration File Translations aus

**Autofill content declaration files** in Ihrer CI sind eine Möglichkeit, Ihren Entwicklungs-Workflow zu beschleunigen.

## Das Verhalten verstehen

Der `fill`-Befehl umfasst zwei Modi:

- **Complete**: Füllt automatisch alle fehlenden Inhalte für jedes Locale aus und bearbeitet die aktuelle Datei oder eine andere angegebene Datei. Das heißt, der Complete-Modus überspringt die Übersetzung bereits vorhandener Inhalte, falls diese bereits übersetzt wurden.
- **Review**: Füllt automatisch **alle** Inhalte für jedes Locale aus und generiert für eine bestimmte Datei oder eine andere angegebene Datei.

Der `fill`-Befehl verarbeitet alle Ihre Locale-Content-Deklarationsdateien. Das heißt, er verarbeitet nicht Ihre Remote-Inhalte aus dem CMS. Das CMS umfasst sein eigenes Übersetzungsverwaltungssystem.
Nachrichtendateien, die über [Inhaltsregeln](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) gelesen werden (next-intl, i18next, vue-i18n, react-intl, Lingui…), werden ebenfalls gefüllt, in ihrem eigenen Format.

Die neu generierten Dateien enthalten eine `filled`-Anweisung als Dictionary-Metadaten. Diese Anweisung wird von Intlayer verwendet, um zu erkennen, ob die Datei automatisch ausgefüllt wurde oder nicht, und überspringt diese Datei, falls vorhanden, vor erneuter Übersetzung.

Intlayer berücksichtigt auch die folgende Anweisung zum automatischen Ausfüllen:

- Aus Ihrer `.content.{ts|js|json}` → `fill`-Anweisung
- Aus Ihrer Konfigurationsdatei `intlayer.config.ts` → `fill` der Inhaltsregel der Datei
- Wird standardmäßig auf `true` gesetzt, ansonsten

Bei einer Inhaltsdeklarationsdatei pro Locale wird jede andere Locale daneben geschrieben: Aus `example.en.content.ts` entstehen `example.fr.content.json`, `example.es.content.json`…

## Standardverhalten

Standardmäßig ist `fill` global auf `true` eingestellt, was bedeutet, dass Intlayer automatisch alle Content-Dateien ausfüllt und die Datei selbst bearbeitet. Dieses Verhalten kann auf verschiedene Weise angepasst werden:

### Globale Konfigurationsoptionen

1. **`fill: true` (Standard)** - Füllt automatisch alle Locales aus und bearbeitet die aktuelle Datei
2. **`fill: false`** - Deaktiviert das automatische Ausfüllen für diese Content-Datei
3. **`fill: "./relative/path/to/file"`** - Erstellt/aktualisiert die angegebene Datei, ohne die aktuelle zu bearbeiten, indem auf einen relativen Pfad verwiesen wird, der basierend auf dem Speicherort der aktuellen Datei aufgelöst wird
4. **`fill: "/absolute/path/to/file"`** - Erstellt/aktualisiert die angegebene Datei, ohne die aktuelle zu bearbeiten, indem auf einen relativen Pfad verwiesen wird, der basierend auf dem Speicherort des Basisverzeichnisses aufgelöst wird (Feld `baseDir` in der Konfigurationsdatei `.intlayer.config.ts`)
5. **`fill: "C:\\absolute\path\to\file"`** - Erstellt/aktualisiert die angegebene Datei, ohne die aktuelle zu bearbeiten, indem auf einen absoluten Pfad verwiesen wird, der basierend auf Ihrem Betriebssystem aufgelöst wird
6. **`fill: { [key in Locales]?: string }`** - Erstellt/aktualisiert die angegebene Datei für jede Locale

### v7 Behavior Changes

In v7 hat sich das Verhalten des `fill`-Befehls aktualisiert:

- **`fill: true`** - Schreibt die aktuelle Datei mit gefülltem Inhalt für alle Locales um
- **`fill: "path/to/file"`** - Füllt die angegebene Datei, ohne die aktuelle Datei zu ändern
- **`fill: false`** - Deaktiviert Auto-Fill vollständig

Bei Verwendung einer Path-Option zum Schreiben in eine andere Datei funktioniert der Fill-Mechanismus über eine _Master-Slave_-Beziehung zwischen Content-Declaration-Dateien. Die Hauptdatei (Master) dient als Single Source of Truth, und wenn sie aktualisiert wird, wendet Intlayer diese Änderungen automatisch auf die abgeleiteten (gefüllten) Declaration-Dateien an, die durch den Path angegeben werden.

### Pro-Locale-Anpassung

Sie können das Verhalten für jedes Locale auch anpassen, indem Sie ein Objekt verwenden:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Empfohlen, um zu vermeiden, dass Property 'pl' in type '{ en: string; xxx } on your t function fehlt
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
```

Dies ermöglicht es Ihnen, verschiedene Fill-Verhalten für verschiedene Locales innerhalb desselben Projekts zu haben.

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

Hier ist eine [Pro-Locale-Inhaltsdeklarationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md), die die `fill`-Anweisung verwendet.

- [Pro-Locale-Inhaltsdeklarationsdatei](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

Wenn Sie dann den folgenden Befehl ausführen:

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
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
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
  autoFill: "./example.filled.content.ts",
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

Das Feld `autoFill` unterstützt auch absolute Pfade.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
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

Das Feld `autoFill` unterstützt auch die Generierung von **pro Locale** Inhaltsdeklarationsdateien.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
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

Die Verwendung eines Objekts für das Feld `autoFill` ermöglicht es Ihnen, Filter anzuwenden und nur bestimmte Sprachdateien zu generieren.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Ihr Inhalt
  },
};
```

Dies generiert nur die französische Übersetzungsdatei.

## Pfadvariablen

Sie können Variablen im `autoFill`-Pfad verwenden, um die Zielpfade für die generierten Dateien dynamisch aufzulösen.

**Verfügbare Variablen:**

- `{{locale}}` – Sprachcode (z. B. `fr`, `es`)
- `{{fileName}}` – Dateiname (z. B. `index`)
- `{{key}}` – Wörterbuchschlüssel (z. B. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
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
  autoFill: "./{{fileName}}.content.json",
  content: {
    // Ihr Inhalt
  },
};
```

Dies erzeugt:

- `./index.content.json`
- `./index.content.json`
