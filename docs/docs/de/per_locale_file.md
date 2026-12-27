---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Inhaltsdeklarationsdateien pro Locale"
description: Entdecken Sie, wie Inhalte pro Gebietsschema in Intlayer deklariert werden. Folgen Sie der Dokumentation, um die verschiedenen Formate und Anwendungsfälle zu verstehen.
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Deklaration von `Per-Locale` Inhaltsdeklaration in Intlayer

Intlayer unterstützt zwei Möglichkeiten, mehrsprachige Inhalte zu deklarieren:

- Eine einzelne Datei mit allen Übersetzungen
- Eine Datei pro Gebietsschema (Per-Locale-Format)

Das ermöglicht:

- Einfache Migration von anderen i18n-Tools
- Unterstützung für automatisierte Übersetzungs-Workflows
- Klare Organisation der Übersetzungen in separate, gebietsschema-spezifische Dateien

## Einzelne Datei mit mehreren Übersetzungen

Nutzen Sie dieses Format, wenn:

- Schnelle Iteration im Code.
- Nahtlose Integration mit Studio.

Setzen Sie das Feld `locale`, um eine Datei je Sprache zu schreiben:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Übersetzungsobjekt für "hello-world"
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.de.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "de", // Wichtig
  "content": {
    "multilingualContent": "Titel meiner Komponente",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Wichtig: Das Feld `locale` sagt Intlayer, welche Sprache die Datei darstellt.

> Hinweis: In beiden Formaten muss der Dateiname `*.content.{ts,tsx,js,jsx,mjs,cjs,json}` entsprechen. Das Suffix `.[locale]` ist nur eine optionale Namenskonvention.

### Globale Konfiguration für Per-Locale-Dateien

Legen Sie die Standardsprache der Per-Locale-Dateien in `intlayer.config.ts` fest:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Per-Locale-Dateien verwenden dann standardmäßig Englisch, auch die vom Befehl `extract` und vom Compiler erzeugten `.content`-Dateien. (Siehe [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

## Pro-Locale-Format

Ideal für:

- Sie Übersetzungen unabhängig versionieren oder überschreiben möchten.
- Sie maschinelle oder menschliche Übersetzungs-Workflows integrieren.

Für die meisten Fälle empfohlen: Alle Übersetzungen liegen an einem Ort.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Wichtig
  content: { multilingualContent: "Titel meiner Komponente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Wichtig
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Wichtig
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Am besten mit dem visuellen Editor von Intlayer oder wenn Sie Übersetzungen im Code pflegen.

## Formate mischen

Beide Formate lassen sich für denselben Content-Key kombinieren. Zum Beispiel:

- Deklarieren Sie Ihren Basisinhalt statisch in einer Datei wie index.content.ts.
- Fügen Sie spezifische Übersetzungen in separaten Dateien hinzu oder überschreiben Sie sie, z. B. index.fr.content.ts oder index.content.json.

Nützlich, wenn:

- Sie die anfängliche Inhaltsstruktur im Code definieren möchten.
- Sie planen, Übersetzungen später mithilfe eines Studio oder automatisierter Tools zu erweitern oder zu vervollständigen.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Beispiel

Eine Per-Locale-Datei und eine mehrsprachige Datei mit demselben Key:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Titel meiner Komponente",
    projectName: "Mein Projekt",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer führt automatisch eine Zusammenführung von mehrsprachigen und sprachspezifischen Dateien durch.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Standard-Sprache ist ENGLISCH, daher wird der ENGLISCHE Inhalt zurückgegeben

console.log(JSON.stringify(intlayer, null, 2));
// Ergebnis:
// {
//  "multilingualContent": "Titel meiner Komponente",
//  "projectName": "Mein Projekt"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Ergebnis:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Mein Projekt"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Ergebnis:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Mein Projekt"
// }
```

### Automatische Übersetzungserstellung

Füllen Sie fehlende Übersetzungen mit der [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) und dem Dienst Ihrer Wahl.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

## Häufig gestellte Fragen

<FAQ>

<Question title="Was passiert in Intlayer, wenn in einer Sprachdatei eine Übersetzung fehlt?">

Das fehlende Feld wird aus Ihrer `defaultLocale` gelesen. Bei einer regionalen Locale wie `fr-CA` versucht Intlayer zuerst `fr`. Um die fehlenden Werte zu generieren statt zurückzufallen, führen Sie `npx intlayer fill` aus. Siehe den [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md).

</Question>

<Question title="Welche Datei gewinnt, wenn zwei Content-Dateien denselben Key und dasselbe Feld deklarieren?">

Intlayer führt alle Dictionaries mit demselben Key zusammen, unterschiedliche Felder werden also kombiniert. Beim selben Feld gewinnt das Dictionary mit der höheren `priority`, und handgeschriebene Dictionaries überschreiben automatisch befüllte. Standardmäßig überschreiben lokale Dateien auch Remote-Inhalte. Siehe [Dictionary-Merging](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md).

</Question>

</FAQ>
