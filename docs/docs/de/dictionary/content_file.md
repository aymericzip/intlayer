---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "Inhaltsdeklarationsdateien (.content.ts)"
description: "Deklarieren Sie mehrsprachige Inhalte in .content-Dateien neben Ihren Komponenten: unterstützte Formate, Dateiendungen und wie Intlayer sie findet."
keywords:
  - Inhaltsdatei
  - Dokumentation
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Die `$`-Syntax der Inhaltsknoten in JSON- und YAML-Dateien dokumentieren"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Link zum Leitfaden für die Schema-Validierung"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Auswahlbasierten Inhalt eingeführt"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Unterstützung für YAML- und Markdown-Dateiformate hinzugefügt"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Inhaltstyp `plural` hinzufügen"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Inhaltstyp-Knoten `html` hinzugefügt. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Wörterbuchoptionen `location` und `schema` hinzugefügt"
  - version: 7.5.13
    date: 2026-01-10
    changes: "Unterstützung für JSON5- und JSONC-Dateiformate hinzugefügt"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Unterstützung für ICU- und i18next-Formate hinzugefügt"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Felddokumentation hinzugefügt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Inhaltsdatei

<iframe title="i18n, Markdown, JSON… eine einzige Lösung, um alles zu verwalten | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Was ist eine Inhaltsdatei?

Eine Inhaltsdatei in Intlayer ist eine Datei, die Wörterbuchdefinitionen enthält.
Diese Dateien deklarieren den Textinhalt, die Übersetzungen und Ressourcen Ihrer Anwendung.
Inhaltsdateien werden von Intlayer verarbeitet, um Wörterbücher zu generieren.

Die Wörterbücher sind das Endergebnis, das Ihre Anwendung mit dem `useIntlayer` Hook importieren wird.

### Schlüsselkonzepte

#### Wörterbuch

Ein Wörterbuch ist eine strukturierte Sammlung von Inhalten, die nach Schlüsseln organisiert ist. Jedes Wörterbuch enthält:

- **Schlüssel**: Ein eindeutiger Bezeichner für das Wörterbuch
- **Inhalt**: Die tatsächlichen Inhaltswerte (Text, Zahlen, Objekte usw.)
- **Metadaten**: Zusätzliche Informationen wie Titel, Beschreibung, Tags usw.

#### Inhaltsdatei

Beispiel einer Inhaltsdatei:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string; // Zeichenketteninhalt
      numberContent: number; // Zahleninhalt
      booleanContent: boolean; // Wahrheitswertinhalt
      javaScriptContent: string; // JavaScript-Inhalt
    };
  };
  multilingualContent: string; // Mehrsprachiger Inhalt
  quantityContent: string;
  pluralContent: string; // Mengeninhalt
  conditionalContent: string; // Bedingter Inhalt
  selectContent: string; // Auswahlinhalt
  genderContent: string; // Geschlechtsspezifischer Inhalt
  markdownContent: never; // Markdown-Inhalt
  htmlContent: never; // HTML-Inhalt
  externalContent: string; // Externer Inhalt
  insertionContent: string; // Einfügeinhalt
  nestedContent: string; // Verschachtelter Inhalt
  fileContent: string; // Dateiinhalt
  jsxContent: ReactNode; // JSX-Inhalt
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      de: "Deutscher Inhalt",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Weniger als minus ein Auto",
      "-1": "Minus ein Auto",
      "0": "Keine Autos",
      "1": "Ein Auto",
      ">5": "Einige Autos",
      ">19": "Viele Autos",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Validierung ist aktiviert",
      false: "Validierung ist deaktiviert",
    }),
    selectContent: select({
      draft: "Dieser Beitrag ist ein Entwurf",
      published: "Dieser Beitrag ist online",
      fallback: "Unbekannter Status",
    }),
    genderContent: gender({
      male: "Er ist Entwickler",
      female: "Sie ist Entwicklerin",
      fallback: "Sie sind Entwickler",
    }),
    insertionContent: insert("Hallo {{name}}!"),
    nestedContent: nest(
      "navbar", // Der Schlüssel des Wörterbuchs zum Verschachteln
      "login.button" // [Optional] Der Pfad zum Inhalt, der verschachtelt werden soll
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Markdown-Beispiel"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Nur verfügbar mit `react-intlayer` oder `next-intlayer`
     */
    jsxContent: <h1>Mein Titel</h1>,
  },
} satisfies Dictionary<Content>; // [optional] Dictionary ist generisch und ermöglicht es Ihnen, die Formatierung Ihres Wörterbuchs zu stärken
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Hallo Welt",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Keine Autos",
        "1": "Ein Auto",
        "<-1": "Weniger als minus ein Auto",
        "-1": "Minus ein Auto",
        ">5": "Einige Autos",
        ">19": "Viele Autos",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Validierung ist aktiviert",
        "false": "Validierung ist deaktiviert",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Dieser Beitrag ist ein Entwurf",
        "published": "Dieser Beitrag ist online",
        "fallback": "Unbekannter Status",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Er ist Entwickler",
        "female": "Sie ist Entwicklerin",
        "fallback": "Sie sind Entwickler",
      },
    },
    "insertionContent": { "$insert": "Hallo {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Markdown-Beispiel" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Mein Titel"],
      },
    },
  },
}
```

#### Inhaltsknoten

Inhaltsknoten sind die Bausteine des Wörterbuchinhalts. Sie können sein:

- **Primitive Werte**: Zeichenketten, Zahlen, Booleans, null, undefined
- **Typisierte Knoten**: Spezielle Inhaltstypen wie Übersetzungen, Bedingungen, Markdown usw.
- **Funktionen**: Dynamische Inhalte, die zur Laufzeit ausgewertet werden können [siehe Funktionsabruf](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/function_fetching.md)
- **Plural-Inhalt**: Siehe Plural-Inhalt [Siehe Plural-Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)
- **Verschachtelte Inhalte**: Verweise auf andere Wörterbücher

#### Inhaltstypen

Intlayer unterstützt verschiedene Inhaltstypen durch typisierte Knoten:

- **Übersetzungsinhalt**: Mehrsprachiger Text mit lokalisierungsspezifischen Werten [siehe Übersetzungsinhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md)
- **Bedingungsinhalt**: Bedingter Inhalt basierend auf booleschen Ausdrücken [siehe Bedingungsinhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/condition.md)
- **Enumerationsinhalt**: Inhalt, der sich basierend auf aufzählbaren Werten ändert [siehe Enumerationsinhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md)
- **Einfügeinhalt**: Inhalt, der in anderen Inhalt eingefügt werden kann [siehe Einfügeinhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- **Markdown-Inhalt**: Rich-Text-Inhalt im Markdown-Format [siehe Markdown-Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- **HTML-Inhalt**: Rich-HTML-Inhalt mit optionalen benutzerdefinierten Komponenten [siehe HTML-Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md)
- **Verschachtelter Inhalt**: Verweise auf andere Wörterbücher [siehe Verschachtelter Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/nesting.md)
- **Geschlechtsabhängiger Inhalt**: Inhalt, der sich je nach Geschlecht unterscheidet [siehe Geschlechtsabhängiger Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)
- **Auswahlbasierter Inhalt**: Inhalt, der basierend auf einem beliebigen Zeichenfolgenwert variiert [siehe Auswahlbasierter Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md)
- **Dateiinhalt**: Verweise auf externe Dateien [siehe Dateiinhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md)

## Wörterbuchstruktur

Ein Wörterbuch in Intlayer wird durch den Typ `Dictionary` definiert und enthält mehrere Eigenschaften, die sein Verhalten steuern:

### Erforderliche Eigenschaften

#### `key` (string)

Der Bezeichner für das Wörterbuch. Wenn mehrere Wörterbücher denselben Schlüssel haben, werden diese von Intlayer automatisch zusammengeführt.

> Verwenden Sie die kebab-case-Namenskonvention (z. B. `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

Die Eigenschaft `content` enthält die eigentlichen Wörterbuchdaten und unterstützt:

- **Primitive Werte**: Zeichenketten, Zahlen, Booleans, null, undefined
- **Typed nodes**: Spezielle Inhaltstypen unter Verwendung der Hilfsfunktionen von Intlayer
- **Verschachtelte Objekte**: Komplexe Datenstrukturen
- **Arrays**: Sammlungen von Inhalten
- **Funktionen**: Dynamische Inhaltsevaluierung

### Optionale Eigenschaften

#### `title` (string)

Menschlich lesbarer Titel für das Wörterbuch, der dabei hilft, es in Editoren und CMS-Systemen zu identifizieren. Dies ist besonders nützlich beim Verwalten großer Mengen von Wörterbüchern oder bei der Arbeit mit Inhaltsverwaltungsschnittstellen.

**Beispiel:**

```typescript
{
  key: "about-page-meta",
  title: "Metadaten der Über-Seite",
  content: { /* ... */ }
}
```

#### `description` (string)

Detaillierte Beschreibung, die den Zweck des Wörterbuchs, Nutzungshinweise und besondere Überlegungen erklärt. Diese Beschreibung wird auch als Kontext für KI-gestützte Übersetzungserstellung verwendet, was sie wertvoll für die Aufrechterhaltung der Übersetzungsqualität und Konsistenz macht.

**Beispiel:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Dieses Wörterbuch verwaltet die Metadaten der Über-Seite",
    "Berücksichtigen Sie bewährte Methoden für SEO:",
    "- Der Titel sollte zwischen 50 und 60 Zeichen lang sein",
    "- Die Beschreibung sollte zwischen 150 und 160 Zeichen lang sein",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Array von Zeichenketten zur Kategorisierung und Organisation von Wörterbüchern. Tags bieten zusätzlichen Kontext und können zum Filtern, Suchen oder Organisieren von Wörterbüchern in Editoren und CMS-Systemen verwendet werden.

**Beispiel:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Gibt den Formatierer an, der für den Wörterbuchinhalt verwendet werden soll. Dies ermöglicht die Verwendung verschiedener Nachrichtenformatierungssyntaxen.

- `'intlayer'`: Der Standard-Intlayer-Formatierer.
- `'icu'`: Verwendet ICU-Nachrichtenformatierung.
- `'i18next'`: Verwendet i18next-Nachrichtenformatierung.

**Beispiel:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Wandelt das Wörterbuch in ein pro-Locale-Wörterbuch um, bei dem jedes im Inhalt deklarierte Feld automatisch in einen Übersetzungsknoten umgewandelt wird. Wenn diese Eigenschaft gesetzt ist:

- Das Wörterbuch wird als einsprachiges Wörterbuch behandelt
- Jedes Feld wird zu einem Übersetzungsknoten für diese spezifische Sprache
- Sie sollten KEINE Übersetzungsknoten (`t()`) im Inhalt verwenden, wenn Sie diese Eigenschaft nutzen
- Wenn diese Eigenschaft fehlt, wird das Wörterbuch als mehrsprachiges Wörterbuch behandelt

> Siehe [Per-Locale Content Declaration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) für weitere Informationen.

- [Per-Locale Content Declaration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

**Beispiel:**

```jsonc
// Einsprachiges Wörterbuch
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Dies wird zu einem Übersetzungsknoten für 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Der Name eines Schemas, das im Feld `schemas` deiner Intlayer-Konfiguration deklariert ist. Wenn gesetzt, wird der Inhalt beim Build für jede Locale gegen dieses Schema validiert und in deinem Editor danach typisiert. Siehe [Wörterbücher mit Schemas validieren](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/schema.md).

**Beispiel:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

Gibt den Speicherort des Wörterbuchs an und steuert, wie es mit dem CMS synchronisiert wird:

- `'local'`: Das Wörterbuch wird nur lokal verwaltet. Es wird nicht zum entfernten CMS gepusht. Verwenden Sie dies für Inhalte, die in Ihrer Codebasis bleiben sollen.
- `'remote'`: Das Wörterbuch wird nur remote verwaltet. Nach dem Push zum CMS wird es von der lokalen Datei getrennt. Zum Zeitpunkt des Ladens des Inhalts wird das Remote-Wörterbuch vom CMS abgerufen. Eine `.content`-Datei mit `remote`-Speicherort wird nach dem initialen Push ignoriert.
- `'hybrid'`: Das Wörterbuch wird sowohl lokal als auch remote verwaltet. Nach dem Push zum CMS bleibt es synchronisiert, Änderungen von der lokalen Datei werden zum CMS gepusht, und Remote-Änderungen können in die lokale Datei zurückgeholt werden.
- `string` (z. B. `'plugin'`): Das Wörterbuch wird von einem Plugin oder einer benutzerdefinierten Quelle verwaltet. Wenn Sie versuchen, es zu pushen, fragt Sie das System, was zu tun ist.

**Beispiel:**

```typescript
{
  key: "about-page",
  location: "local", // Inhalt bleibt nur in Ihrer Codebasis
  content: {
    title: "About Us"
  }
}
```

#### `autoFill` (AutoFill)

Anweisungen zum automatischen Ausfüllen von Wörterbuchinhalten aus externen Quellen. Dies kann global in `intlayer.config.ts` oder pro Wörterbuch konfiguriert werden. Unterstützt mehrere Formate:

- **`true`**: Automatisches Ausfüllen für alle Sprachen aktivieren
- **`string`**: Pfad zu einer einzelnen Datei oder Vorlage mit Variablen
- **`object`**: Pfade zu Dateien pro Sprache

**Beispiele:**

```jsonc
// Für alle Sprachen aktivieren
{
  "autoFill": true
}
// Einzelne Datei
{
  "autoFill": "./translations/aboutPage.content.json"
}
// Vorlage mit Variablen
{
  "autoFill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Feine Konfiguration pro Sprache
{
  "autoFill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Verfügbare Variablen:**

- `{{locale}}` – Sprachcode (z.B. `fr`, `es`)
- `{{fileName}}` – Dateiname (z.B. `example`)
- `{{key}}` – Wörterbuchschlüssel (z.B. `example`)

> Siehe [Auto-Fill-Konfiguration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md) für weitere Informationen.

- [Auto-Fill-Konfiguration in Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md)

##### `priority` (Zahl)

Gibt die Priorität des Wörterbuchs zur Konfliktlösung an. Wenn mehrere Wörterbücher denselben Schlüssel haben, überschreibt das Wörterbuch mit der höchsten Prioritätszahl die anderen. Dies ist nützlich zur Verwaltung von Inhalts-Hierarchien und Überschreibungen.

**Beispiel:**

```typescript
// Basis-Wörterbuch
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Willkommen!" }
}

// Überschreibendes Wörterbuch
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Willkommen bei unserem Premium-Service!" }
}
// Dies überschreibt das Basis-Wörterbuch
```

#### `item` (Zahl)

Dieses Feld wird in Verbindung mit Collections verwendet und definiert die Position des Elements in einer Collection. Es ermöglicht Ihnen, geordnete Sammlungen lokalisierter Elemente zu erstellen, die zur Laufzeit per Index ausgewählt werden können.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md)

**Beispiel:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> Siehe [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md) für weitere Informationen.

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/collections.md)

#### `variant` (String)

Dieses Feld wird in Verbindung mit Varianten verwendet und definiert benannte Inhaltsalternativen. Es ermöglicht Ihnen, zur Laufzeit ohne Codeänderungen zwischen verschiedenen Variationen desselben Wörterbuchschlüssels zu wechseln (z. B. für A/B-Tests, saisonale Banner). Wenn es nicht angegeben wird, wird es als Standardvariante betrachtet.

- [Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)

**Beispiel:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> Siehe [Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md) für weitere Informationen.

- [Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)

### CMS-Eigenschaften

#### `version` (string)

Versionskennung für Remote-Wörterbücher. Hilft dabei nachzuverfolgen, welche Version des Wörterbuchs aktuell verwendet wird, besonders nützlich bei der Arbeit mit Remote-Content-Management-Systemen.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Der Importmodus bestimmt, wie Ihr Wörterbuch in Ihrer Anwendung importiert wird.

- `'static'`: Das Wörterbuch wird statisch zur Build-Zeit importiert. Dies ist der Standardmodus.
- `'dynamic'`: Das Wörterbuch wird dynamisch zur Laufzeit mit der Suspense-API importiert.
- `'fetch'`: Das Wörterbuch wird dynamisch mit der Live-Content-API importiert.

Wenn gesetzt, überschreibt diese Eigenschaft den globalen `importMode`, der in `intlayer.config.ts` definiert ist.

### Systemeigenschaften (Automatisch generiert)

Diese Eigenschaften werden automatisch von Intlayer generiert und sollten nicht manuell verändert werden:

#### `$schema` (string)

JSON-Schema zur Validierung der Wörterbuchstruktur. Wird automatisch von Intlayer hinzugefügt, um die Integrität des Wörterbuchs sicherzustellen.

#### `id` (string)

Für entfernte Wörterbücher ist dies die eindeutige Kennung des Wörterbuchs auf dem entfernten Server. Wird zum Abrufen und Verwalten von entfernten Inhalten verwendet.

#### `projectIds` (string[])

For remote dictionaries, this array contains the IDs of the projects that can use this dictionary. A remote dictionary can be shared between multiple projects.

#### `localId` (LocalDictionaryId)

Eindeutige Kennung für lokale Wörterbücher. Wird automatisch von Intlayer generiert, um das Wörterbuch zu identifizieren und festzustellen, ob es lokal oder entfernt ist, sowie dessen Standort.

#### `localIds` (LocalDictionaryId[])

Für zusammengeführte Wörterbücher enthält dieses Array die IDs aller Wörterbücher, die zusammengeführt wurden. Nützlich zur Nachverfolgung der Quelle des zusammengeführten Inhalts.

#### `filePath` (string)

Der Dateipfad des lokalen Wörterbuchs, der angibt, aus welcher `.content`-Datei das Wörterbuch generiert wurde. Hilft bei der Fehlerbehebung und Quellenverfolgung.

#### `versions` (string[])

Für entfernte Wörterbücher enthält dieses Array alle verfügbaren Versionen des Wörterbuchs. Hilft dabei, nachzuvollziehen, welche Versionen verwendet werden können.

#### `autoFilled` (true)

Gibt an, ob das Wörterbuch automatisch aus externen Quellen ausgefüllt wurde. Im Falle von Konflikten überschreiben Basis-Wörterbücher automatisch ausgefüllte Wörterbücher.

## Inhaltstypen von Knoten

Intlayer bietet mehrere spezialisierte Inhaltstypen von Knoten, die grundlegende primitive Werte erweitern:

### Übersetzungsinhalt (`t`)

Mehrsprachiger Inhalt, der je nach Gebietsschema variiert:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> Siehe [Übersetzungsinhalt (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md) für weitere Informationen.

- [Übersetzungsinhalt (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md)

### Bedingter Inhalt (`cond`)

Inhalt, der sich basierend auf booleschen Bedingungen ändert:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

> Siehe [Bedingter Inhalt (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/condition.md) für weitere Informationen.

- [Bedingter Inhalt (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/condition.md)

### Aufzählungsinhalt (`enu`)

Inhalt, der auf aufgezählten Werten basiert und variiert:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "Ihre Anfrage ist ausstehend",
  approved: "Ihre Anfrage wurde genehmigt",
  rejected: "Ihre Anfrage wurde abgelehnt",
});
```

> Siehe [Aufzählungsinhalt (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md) für weitere Informationen.

- [Aufzählungsinhalt (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md)

### Plural-Inhalt (`plural`)

Inhalt, der je nach Pluralregeln variiert:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> Siehe [Plural-Inhalt Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md) für weitere Informationen.

- [Plural-Inhalt Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md)

### Einfügeinhalt (`insert`)

Inhalt, der in anderen Inhalt eingefügt werden kann:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Dieser Text kann überall eingefügt werden");
```

> Siehe [Einfügeinhalt (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md) für weitere Informationen.

- [Einfügeinhalt (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)

### Verschachtelter Inhalt (`nest`)

Verweise auf andere Wörterbücher:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> Siehe [Verschachtelter Inhalt (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/nesting.md) für weitere Informationen.

- [Verschachtelter Inhalt (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/nesting.md)

### Markdown-Inhalt (`md`)

Rich-Text-Inhalt im Markdown-Format:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# Willkommen\n\nDies ist **fetter** Text mit [Links](https://example.com)"
);
```

> Siehe [Markdown-Inhalt (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md) für weitere Informationen.

- [Markdown-Inhalt (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)

### HTML-Inhalt (`html`)

Rich-HTML-Inhalt, der Standard-Tags oder benutzerdefinierte Komponenten verwenden kann:

```typescript
import { html, file, t } from "intlayer";

// Inline-HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// Pro-Locale-HTML aus externen Dateien
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  de: html(file("./content.de.html")),
});
```

> Siehe [HTML-Inhalt (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md) für weitere Informationen.

- [HTML-Inhalt (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md)

### Geschlechtsabhängiger Inhalt (`gender`)

Inhalt, der sich je nach Geschlecht unterscheidet:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Er ist Entwickler",
  female: "Sie ist Entwicklerin",
  fallback: "Sie sind Entwickler",
});
```

> Siehe [Geschlechtsabhängiger Inhalt (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md) für weitere Informationen.

- [Geschlechtsabhängiger Inhalt (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/gender.md)

### Auswahlbasierter Inhalt (`select`)

Inhalt, der basierend auf einem beliebigen Zeichenfolgenwert variiert, das Äquivalent zum ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Verwenden Sie `select`, wenn der Diskriminant weder eine Menge (`enu`), noch ein Boolean (`cond`) oder ein Geschlecht (`gender`) ist. Bevorzugen Sie es gegenüber der Indizierung eines einfachen Objekts mit einem Laufzeitwert: Ein dynamisch berechneter Zugriff kann vom Intlayer-Compiler nicht statisch aufgelöst werden.

> Siehe [Auswahlbasierter Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md) für weitere Informationen.

- [Auswahlbasierter Inhalt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md)

### Dateiinhalt (`file`)

Verweise auf externe Dateien:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> Siehe [Dateiinhalt (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md) für weitere Informationen.

- [Dateiinhalt (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/file.md)

## Erstellen von Inhaltsdateien

### Grundstruktur einer Inhaltsdatei

Eine Inhaltsdatei exportiert ein Standardobjekt, das dem Typ `Dictionary` entspricht:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Inhalt der Willkommensseite",
  description:
    "Inhalte für die Haupt-Willkommensseite einschließlich Hero-Bereich und Funktionen",
  tags: ["Seite", "Willkommen", "Startseite"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          de: "Einfach zu bedienen",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          de: "Intuitive Benutzeroberfläche für alle Erfahrungsstufen",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### JSON-Inhaltsdatei

Sie können Inhaltsdateien auch im JSON-Format erstellen:

```json
{
  "key": "welcome-page",
  "title": "Inhalt der Willkommensseite",
  "description": "Inhalt für die Haupt-Willkommensseite",
  "tags": ["Seite", "Willkommen"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Willkommen auf unserer Plattform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Erstellen Sie mühelos erstaunliche Anwendungen",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Inhaltsknoten in JSON und YAML

In `.content.json`- und `.content.yaml`-Dateien ist ein Inhaltsknoten ein Objekt mit einem einzigen `$`-Schlüssel, benannt nach der Funktion, die Sie in TypeScript aufrufen:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Ein Knoten-Schlüssel pro Objekt.** Die Optionen eines Knotens sind `$`-Attribute daneben: `$variable` bei `$plural` und `$select`, `$path` bei `$nest`.
- **Knoten lassen sich verschachteln.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` ist eine übersetzte Insertion.
- **Jeder `$`-Schlüssel innerhalb von `content` ist Syntax.** Ein unbekannter `$`-Schlüssel, ein Knoten-Schlüssel neben einem normalen Feld, zwei Knoten-Schlüssel in einem Objekt oder ein Attribut am falschen Knoten ist ein Fehler, der die Datei und den Inhaltspfad nennt (`content.title.$t.en`).
- **Felder, die mit `$` beginnen, escapen.** Schreiben Sie `"$$price"`, um das Feld `$price` zu deklarieren. `$schema` auf der Wurzelebene der Datei ist nicht betroffen.
- **Insertion bleibt explizit.** Ein String mit `{{name}}` bleibt ein String, außer Sie umschließen ihn mit `$insert` oder aktivieren `contentAutoTransformation`.

> Dateien in der v9-Form, `{ "nodeType": "translation", "translation": { … } }`, werden von `npx intlayer upgrade` umgewandelt. Siehe die [Migrationshinweise zu v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v10.md#inhaltsknoten-verwenden-die-dollar-syntax).

### Markdown-Inhaltsdatei

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### YAML-Inhaltsdatei

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Inhalt pro Locale-Dateien

Für Wörterbücher pro Locale geben Sie die Eigenschaft `locale` an:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Willkommen auf unserer Plattform",
      subtitle: "Erstellen Sie mühelos erstaunliche Anwendungen",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Dateierweiterungen für Inhalte

Intlayer ermöglicht es Ihnen, die Erweiterungen für Ihre Inhaltsdeklarationsdateien anzupassen. Diese Anpassung bietet Flexibilität bei der Verwaltung von Großprojekten und hilft, Konflikte mit anderen Modulen zu vermeiden.

### Standarderweiterungen

Standardmäßig überwacht Intlayer alle Dateien mit den folgenden Erweiterungen für Inhaltsdeklarationen:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Diese Standarderweiterungen sind für die meisten Anwendungen geeignet. Wenn Sie jedoch spezielle Anforderungen haben, können Sie benutzerdefinierte Erweiterungen definieren, um den Build-Prozess zu optimieren und das Risiko von Konflikten mit anderen Komponenten zu verringern.

> Um die Dateierweiterungen anzupassen, die Intlayer zur Identifizierung von Inhaltsdeklarationsdateien verwendet, können Sie diese in der Intlayer-Konfigurationsdatei angeben. Dieser Ansatz ist besonders vorteilhaft für groß angelegte Projekte, bei denen die Begrenzung des Überwachungsbereichs die Build-Leistung verbessert.

## Erweiterte Konzepte

### Wörterbuchzusammenführung

Wenn mehrere Wörterbücher denselben Schlüssel haben, führt Intlayer diese automatisch zusammen. Das Zusammenführungsverhalten hängt von mehreren Faktoren ab:

- **Priorität**: Wörterbücher mit höheren `priority`-Werten überschreiben diejenigen mit niedrigeren Werten
- **Automatisch ausfüllen vs. Basis**: Basis-Wörterbücher überschreiben automatisch ausgefüllte Wörterbücher
- **Ort**: Lokale Wörterbücher überschreiben entfernte Wörterbücher (wenn die Prioritäten gleich sind)

### Typensicherheit

Intlayer bietet vollständige TypeScript-Unterstützung für Inhaltsdateien:

```typescript
// Definieren Sie Ihren Inhaltstyp
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Verwenden Sie es in Ihrem Wörterbuch
export default {
  key: "welcome-page",
  content: {
    // TypeScript bietet Autovervollständigung und Typprüfung
    hero: {
      title: "Willkommen",
      subtitle: "Erstellen Sie erstaunliche Apps",
      cta: "Loslegen",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Verschachtelung von Knoten

Sie können ohne Probleme Funktionen in andere Funktionen verschachteln.

Beispiel:

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` gibt `['Hi', ' ', 'John Doe']` zurück
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Zusammengesetzter Inhalt, der Bedingung, Enumeration und mehrsprachigen Inhalt verschachtelt
    // `getIntlayer('page','en').advancedContent(true)(10)` gibt 'Multiple items found' zurück
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Kein Artikel gefunden",
          es: "Keine Artikel gefunden",
        }),
        "1": t({
          en: "Ein Artikel gefunden",
          fr: "Ein Artikel gefunden",
          es: "Ein Artikel gefunden",
        }),
        ">1": t({
          en: "Mehrere Artikel gefunden",
          fr: "Mehrere Artikel gefunden",
          es: "Mehrere Artikel gefunden",
        }),
      }),
      false: t({
        en: "Keine gültigen Daten verfügbar",
        fr: "Keine gültigen Daten verfügbar",
        es: "Keine gültigen Daten verfügbar",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Hi", // Begrüßung auf Englisch
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        true: {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "de": "Keine Elemente gefunden",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "de": "Ein Element gefunden",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
                "de": "Mehrere Elemente gefunden",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Beste Praktiken

1. **Benennungskonventionen**:
   - Verwenden Sie kebab-case für Wörterbuchschlüssel (`"about-page-meta"`)
   - Gruppieren Sie verwandte Inhalte unter demselben Schlüsselpräfix

2. **Inhaltsorganisation**:
   - Halten Sie verwandte Inhalte im selben Wörterbuch zusammen
   - Verwenden Sie verschachtelte Objekte, um komplexe Inhaltsstrukturen zu organisieren
   - Nutzen Sie Tags zur Kategorisierung
   - Verwenden Sie `autoFill`, um fehlende Übersetzungen automatisch zu ergänzen

3. **Leistung**:
   - Passen Sie die Inhaltskonfiguration an, um den Umfang der überwachten Dateien zu begrenzen
   - Verwenden Sie Live-Wörterbücher nur, wenn Echtzeit-Updates erforderlich sind (z. B. A/B-Tests usw.)
   - Stellen Sie sicher, dass das Build-Transformations-Plugin (`@intlayer/swc` oder `@intlayer/babel`) aktiviert ist, um das Wörterbuch zur Build-Zeit zu optimieren
