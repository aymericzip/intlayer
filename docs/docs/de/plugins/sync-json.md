---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Sync-JSON-Plugin: Ihre i18n-JSON-Dateien behalten"
description: "Synchronisieren Sie Intlayer-Wörterbücher mit JSON-Dateien von i18next, next-intl, react-intl oder vue-i18n und verwalten, übersetzen und testen Sie sie mit Intlayer."
keywords:
  - Intlayer
  - Sync JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - Übersetzungen
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Das Plugin zugunsten von Inhaltsregeln als veraltet markieren"
  - version: 9.0.0
    date: 2026-06-21
    changes: "Option `splitKeys` hinzugefügt (ein Wörterbuch pro Top-Level-Namespace-Schlüssel) für next-intl / react-intl Single-File-Layouts"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Unterstützung für ICU- und i18next-Formate hinzugefügt"
  - version: 6.1.6
    date: 2025-10-05
    changes: "Erste Dokumentation des Sync JSON Plugins"
author: aymericzip
---

# Sync JSON (i18n-Brücken) - Sync JSON mit ICU / i18next-Unterstützung

> **Veraltet in v10, entfernt in einer späteren Version.** Plugins bleiben der Weg, Intlayer mit einem externen System zu verbinden, aber Nachrichtendateien brauchen dafür keines mehr. Deklarieren Sie Ihre JSON-Dateien stattdessen mit einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md): kein zusätzliches Paket, dieselben Dateien. `npx intlayer config migrate` wandelt Ihre Plugins um.
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` wird zu einer Regel mit `readOnly: true`, und die Option `location` wird zu `name`.
>
> Das Plugin funktioniert in v10 weiterhin wie unten beschrieben, mit einer Warnung. Behalten Sie es vorerst, wenn Ihre App die JSON-Dateien selbst liest und Schlüssel braucht, die nur in `.content`-Dateien deklariert sind: Eine Inhaltsregel kopiert sie nicht. Dasselbe gilt für JS- oder TS-Nachrichtendateien, die eine Regel nicht lesen kann.

<iframe title="Wie Sie Ihre JSON-Übersetzungen mit Intlayer synchronisiert halten" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Verwenden Sie Intlayer als Ergänzung zu Ihrem bestehenden i18n-Stack. Dieses Plugin hält Ihre JSON-Nachrichten mit den Intlayer-Wörterbüchern synchron, sodass Sie:

- i18next, next-intl, react-intl, vue-i18n, next-translate, nuxt-i18n, Solid-i18next, svelte-i18n usw. beibehalten können.
- Ihre Nachrichten mit Intlayer (CLI, CI, KI-Anbieter, Intlayer Studio) verwalten und übersetzen, ohne Ihre App umzustrukturieren.

## Wann Sie dieses Plugin verwenden sollten

Nur wenn Ihre App die JSON-Dateien selbst liest und die in `.content`-Dateien deklarierten Schlüssel dort hinein kopiert werden müssen. Andernfalls liest und schreibt eine [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) dieselben Dateien ohne Plugin. Dasselbe gilt für JS- oder TS-Nachrichtendateien, die eine Regel nicht lesen kann.

## Installation

```bash
pnpm add -D @intlayer/sync-json-plugin
# oder
npm i -D @intlayer/sync-json-plugin
```

## Plugins

Dieses Paket bietet zwei Plugins:

- `loadJSON`: Lädt JSON-Dateien in Intlayer-Wörterbücher.
  - Dieses Plugin wird verwendet, um JSON-Dateien aus einer Quelle zu laden, und diese werden in Intlayer-Wörterbücher geladen. Es kann die gesamte Codebasis durchsuchen und nach bestimmten JSON-Dateien suchen.
    Dieses Plugin kann verwendet werden
    - wenn Sie eine i18n-Bibliothek verwenden, die einen bestimmten Speicherort für Ihre zu ladenden JSON-Dateien vorschreibt (z.B. `next-intl`, `i18next`, `react-intl`, `vue-i18n` usw.), Sie aber Ihre Inhaltsdeklaration an einer beliebigen Stelle in Ihrer Codebasis platzieren möchten.
    - Es kann auch verwendet werden, wenn Sie Ihre Nachrichten von einer Remote-Quelle (z.B. Intlayer Studio, einer API usw.) abrufen und Ihre Nachrichten in JSON-Dateien speichern möchten.

  > Im Hintergrund scannt dieses Plugin die gesamte Codebasis, sucht nach bestimmten JSON-Dateien und lädt sie in Intlayer-Wörterbücher.
  > Beachten Sie, dass dieses Plugin die Ausgabe und Übersetzungen nicht zurück in die JSON-Dateien schreibt.

- `syncJSON`: Synchronisiert JSON-Dateien mit Intlayer-Wörterbüchern.
  - Dieses Plugin wird verwendet, um JSON-Dateien mit Intlayer-Wörterbüchern zu synchronisieren. Es kann den angegebenen Speicherort scannen und die JSON-Dateien laden, die dem Muster für bestimmte JSON-Dateien entsprechen. Dieses Plugin ist nützlich, wenn Sie die Vorteile von Intlayer nutzen möchten, während Sie eine andere i18n-Bibliothek verwenden.

## Beide Plugins verwenden

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Halten Sie Ihre aktuellen JSON-Dateien mit den Intlayer-Wörterbüchern synchron
  plugins: [
    /**
     * Lädt alle JSON-Dateien im src-Verzeichnis, die dem Muster {key}.i18n.json entsprechen
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Stellt sicher, dass diese JSON-Dateien Vorrang vor Dateien unter `./locales/en/${key}.json` haben
      format: "intlayer", // Format des JSON-Inhalts
    }),
    /**
     * Lädt die Ausgabe und Übersetzungen und schreibt sie zurück in die JSON-Dateien im locales-Verzeichnis
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## `syncJSON` Plugin

### Schnellstart

Fügen Sie das Plugin zu Ihrer `intlayer.config.ts` hinzu und verweisen Sie auf Ihre bestehende JSON-Struktur.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Halten Sie Ihre aktuellen JSON-Dateien mit den Intlayer-Wörterbüchern synchron
  plugins: [
    syncJSON({
      // Pro-Locale, pro-Namespace Layout (z.B. next-intl, i18next mit Namespaces)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

Alternative: Einzelne Datei pro Locale (häufig bei i18next/react-intl Setups):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### Funktionsweise

- Lesen: Das Plugin entdeckt JSON-Dateien über Ihren `source`-Builder und lädt sie als Intlayer-Wörterbücher.
- Schreiben: Nach dem Build und Ausfüllen schreibt es die lokalisierten JSON-Dateien zurück an dieselben Pfade (mit einer abschließenden neuen Zeile, um Formatierungsprobleme zu vermeiden).
- Auto-Fill: Das Ausführen von `intlayer fill` aktualisiert standardmäßig nur fehlende Übersetzungen in Ihren JSON-Dateien.

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // erforderlich
  location?: string, // 'local' | 'hybrid' | 'remote' (Standard: `dictionary.location` der Konfiguration) oder ein freier Name für die Quelle
  priority?: number, // optionale Priorität zur Konfliktlösung, Standard: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // optionaler Formatierer, verwendet für Intlayer-Runtime-Kompatibilität
  splitKeys?: boolean | 'key-prefix', // optional, teilt eine einzelne Datei in ein Wörterbuch pro Top-Level-Schlüssel (automatisch erkannt)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Gibt den Formatierer an, der für den Wörterbuchinhalt bei der Synchronisierung von JSON-Dateien verwendet werden soll. Dies ermöglicht die Verwendung verschiedener Nachrichtenformatierungssyntaxen, die mit der Intlayer-Runtime kompatibel sind.

- `undefined`: Es wird kein Formatierer verwendet, der JSON-Inhalt wird unverändert verwendet.
- `'intlayer'`: Der Standard-Intlayer-Formatierer (Standard).
- `'icu'`: Verwendet ICU-Nachrichtenformatierung (kompatibel mit Bibliotheken wie react-intl, next-intl).
- `'i18next'`: Verwendet i18next-Nachrichtenformatierung (kompatibel mit i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Nachrichtensyntax von vue-i18n.

> Beachten Sie, dass die Verwendung eines Formatierers Ihren JSON-Inhalt bei Ein- und Ausgabe transformiert. Bei komplexen JSON-Regeln wie ICU-Pluralen kann das Parsing keine 1-zu-1-Zuordnung zwischen Ein- und Ausgabe garantieren.
> Wenn Sie die Intlayer-Runtime nicht verwenden, sollten Sie möglicherweise keinen Formatierer festlegen.

**Beispiel:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // i18next-Formatierung für Kompatibilität verwenden
}),
```

#### `splitKeys` (boolean)

Steuert, ob eine einzelne JSON-Datei, deren **Top-Level-Schlüssel Namespaces sind**, zu einem Wörterbuch pro Top-Level-Schlüssel werden soll, anstatt eines einzelnen Wörterbuchs, das die gesamte Datei enthält.

Dies entspricht dem Namespace-Modell von Bibliotheken wie `next-intl` und `react-intl`, bei denen eine `messages/{locale}.json`-Datei mehrere Namespaces durch ihre Top-Level-Schlüssel gruppiert, wobei jeder unabhängig angesprochen wird (z.B. `useTranslations('Hero')` löst sich in das `Hero`-Wörterbuch auf).

- `undefined` (Standard): **automatisch erkannt**, die Datei wird aufgeteilt, wenn das `source`-Muster kein `{key}`-Segment enthält (eine Datei enthält jeden Namespace), und andernfalls als einzelnes Wörterbuch beibehalten (eine Datei pro Schlüssel).
- `true`: teilt jeden Top-Level-Schlüssel immer in ein eigenes Wörterbuch auf.
- `false`: niemals aufteilen; die gesamte Datei wird zu einem einzigen Wörterbuch.
- `'key-prefix'`: das erste Punkt-Segment jeder ID benennt das Wörterbuch (`footer.github` ist der Schlüssel `github` von `footer`).

Angenommen, eine einzelne `messages/{locale}.json`-Datei:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // impliziert, da das Muster kein `{key}`-Segment enthält
}),
```

Dies erzeugt drei Wörterbücher (`Hero`, `Nav` und `About`) sodass `useTranslations('Hero')` (next-intl) korrekt aufgelöst wird. Beim Zurückschreiben werden alle Namespaces wieder in derselben pro-Locale-Datei zusammengeführt.

> Wenn Sie das explizite `{key}`-Segment in Ihrer `source` beibehalten (z.B. `./locales/${locale}/${key}.json`), ist jede Datei bereits ein Namespace, sodass die Aufteilung standardmäßig deaktiviert ist.

### Mehrere JSON-Quellen und Priorität

Sie können mehrere `syncJSON`-Plugins hinzufügen, um verschiedene JSON-Quellen zu synchronisieren. Dies ist nützlich, wenn Sie mehrere i18n-Bibliotheken oder unterschiedliche JSON-Strukturen in Ihrem Projekt haben.

#### Prioritätssystem

Wenn mehrere Plugins denselben Wörterbuchschlüssel ansprechen, bestimmt der Parameter `priority`, welches Plugin Vorrang hat:

- Höhere Prioritätszahlen haben Vorrang vor niedrigeren
- Die Standardpriorität von `.content`-Dateien ist `0`
- Die Standardpriorität von Plugins ist `0`
- Plugins mit derselben Priorität werden in der Reihenfolge verarbeitet, in der sie in der Konfiguration erscheinen

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Primäre JSON-Quelle (höchste Priorität)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // Fallback-JSON-Quelle (niedrigere Priorität)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Legacy-JSON-Quelle (niedrigste Priorität)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Load JSON Plugin

### Schnellstart

Fügen Sie das Plugin zu Ihrer `intlayer.config.ts` hinzu, um vorhandene JSON-Dateien als Intlayer-Wörterbücher zu importieren. Dieses Plugin ist schreibgeschützt (keine Schreibvorgänge auf die Festplatte):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Importiert JSON-Nachrichten, die sich überall in Ihrem Quellbaum befinden
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Lädt eine einzelne Locale pro Plugin-Instanz (standardmäßig die Standard-Locale der Konfiguration)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternative: Pro-Locale-Layout, weiterhin schreibgeschützt (nur die ausgewählte Locale wird geladen):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Nur Dateien für Locales.FRENCH werden aus diesem Muster geladen
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Funktionsweise

- Entdecken: Erstellt einen Glob aus Ihrem `source`-Builder und sammelt passende JSON-Dateien.
- Importieren: Lädt jede JSON-Datei als Intlayer-Wörterbuch mit der angegebenen `locale`.
- Schreibgeschützt: Schreibt oder formatiert keine Ausgabedateien; verwenden Sie `syncJSON`, wenn Sie eine Roundtrip-Synchronisierung benötigen.
- Auto-Fill: keines. Die Dateien sind schreibgeschützt, daher meldet `intlayer fill` für sie einen Fehler. Verwenden Sie `syncJSON`, um sie zu befüllen.

### API

```ts
loadJSON({
  // Erstellt Pfade zu Ihren JSON-Dateien. `locale` ist optional, wenn Ihre Struktur kein Locale-Segment hat
  source: ({ key, locale }) => string,

  // Ziel-Locale für die von dieser Plugin-Instanz geladenen Wörterbücher
  // Standardmäßig configuration.internationalization.defaultLocale
  locale?: Locale,

  // Optionales Label zur Identifizierung der Quelle
  location?: string, // 'local' | 'hybrid' | 'remote' (Standard: `dictionary.location` der Konfiguration) oder ein freier Name für die Quelle

  // Priorität zur Konfliktlösung gegenüber anderen Quellen
  priority?: number, // Standard: 0

  // Optionaler Formatierer für den JSON-Inhalt
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // Standard: 'intlayer'

  // Teilt eine einzelne Datei in ein Wörterbuch pro Top-Level-Schlüssel (automatisch erkannt)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Gibt den Formatierer an, der für den Wörterbuchinhalt beim Laden von JSON-Dateien verwendet werden soll. Dies ermöglicht die Verwendung verschiedener Nachrichtenformatierungssyntaxen, die mit verschiedenen i18n-Bibliotheken kompatibel sind.

- `'intlayer'`: Der Standard-Intlayer-Formatierer (Standard).
- `'icu'`: Verwendet ICU-Nachrichtenformatierung (kompatibel mit Bibliotheken wie react-intl, next-intl).
- `'i18next'`: Verwendet i18next-Nachrichtenformatierung (kompatibel mit i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Nachrichtensyntax von vue-i18n.

**Beispiel:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // ICU-Formatierung für Kompatibilität verwenden
}),
```

#### `splitKeys` (boolean)

Gleiches Verhalten wie bei [`syncJSON`](#splitkeys-boolean): Wenn eine einzelne JSON-Datei mehrere Namespaces durch ihre Top-Level-Schlüssel gruppiert, wird jeder Top-Level-Schlüssel zu einem eigenen Wörterbuch.

- `undefined` (Standard): **automatisch erkannt**, Aufteilung, wenn das `source`-Muster kein `{key}`-Segment enthält, andernfalls ein einzelnes Wörterbuch.
- `true` / `false`: Aufteilung erzwingen oder deaktivieren.

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys automatisch aktiviert: `Hero`, `Nav`, `About`, … jeder wird zu einem Wörterbuch
}),
```

### Verhalten und Konventionen

- Wenn Ihre `source`-Maske einen Locale-Platzhalter enthält, werden nur Dateien für die ausgewählte `locale` importiert.
- Wenn in Ihrer Maske kein `{key}`-Segment vorhanden ist, wird jeder Top-Level-Schlüssel der Datei standardmäßig zu einem eigenen Wörterbuch (siehe [`splitKeys`](#splitkeys-boolean)). Setzen Sie `splitKeys: false`, um stattdessen die gesamte Datei als ein einziges `index`-Wörterbuch zu laden.
- Schlüssel werden aus Dateipfaden abgeleitet, indem der `{key}`-Platzhalter in Ihrem `source`-Builder ersetzt wird.
- Das Plugin verwendet nur entdeckte Dateien und erstellt keine fehlenden Locales oder Schlüssel.
- Das Plugin setzt keinen `fill`-Pfad: `intlayer fill` schreibt diese Dateien nicht.

## Konfliktlösung

Wenn derselbe Übersetzungsschlüssel in mehreren JSON-Quellen vorhanden ist:

1. Bestimmt das Plugin mit der höchsten Priorität den endgültigen Wert
2. Werden Quellen mit niedrigerer Priorität als Fallbacks für fehlende Schlüssel verwendet
3. Ermöglicht es Ihnen, Legacy-Übersetzungen beizubehalten und gleichzeitig schrittweise auf neue Strukturen umzusteigen

## CLI

Die synchronisierten JSON-Dateien werden wie andere `.content`-Dateien behandelt. Das bedeutet, dass alle intlayer-Befehle für die synchronisierten JSON-Dateien verfügbar sind. Einschließlich:

- `intlayer content test`, um zu testen, ob Übersetzungen fehlen
- `intlayer content list`, um die synchronisierten JSON-Dateien aufzulisten
- `intlayer fill`, um fehlende Übersetzungen zu ergänzen
- `intlayer push`, um die synchronisierten JSON-Dateien zu pushen
- `intlayer pull`, um die synchronisierten JSON-Dateien zu pullen

Siehe [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) für weitere Details.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)

## Einschränkungen (aktuell)

- Einfügungen und Plurale erreichen eine Drittanbieter-Bibliothek nur über `format`. Inhalte, die deren Syntax nicht ausdrücken kann, werden abgelehnt.
- Visueller Editor ist für Nicht-Intlayer-Laufzeiten noch nicht verfügbar.
- Geschrieben wird nur JSON: JS- und TS-Nachrichtendateien werden gelesen, nie geschrieben.

## Warum das wichtig ist

- Ihre App behält ihre aktuelle i18n-Bibliothek: Keine Komponente muss umgeschrieben werden.
- Fehlende Nachrichten in Ihren JSON-Dateien werden mit der Intlayer CLI übersetzt, in der CI oder mit Ihrem eigenen KI-Anbieter.
- Neue Inhalte können Sie in `.content`-Dateien neben Ihren JSON-Dateien deklarieren und Schritt für Schritt zu Intlayer wechseln.

## Häufig gestellte Fragen

<FAQ>

<Question title="Brauche ich in v10 noch das Intlayer-Plugin Sync JSON?">

In den meisten Projekten nicht. Eine [Content Rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md) liest und schreibt dieselben JSON-Dateien ohne zusätzliches Package, und `npx intlayer config migrate` konvertiert Ihre Aufrufe von `syncJSON` und `loadJSON`. Behalten Sie das Plugin, wenn Ihre App die JSON-Dateien selbst liest und die nur in `.content`-Dateien deklarierten Keys hineinkopiert braucht oder wenn Ihre Nachrichten in JS- oder TS-Dateien liegen.

</Question>

<Question title="Warum haben sich meine ICU- oder i18next-Nachrichten nach dem Sync der JSON-Dateien geändert?">

Ist `format` gesetzt, konvertiert das Plugin die Nachrichten beim Einlesen und beim Ausgeben. Bei komplexer Syntax wie ICU-Pluralen liefert dieser Roundtrip eventuell nicht exakt den ursprünglichen String zurück. Nutzt Ihre App die Intlayer-Runtime nicht zum Lesen dieser Nachrichten, lassen Sie `format` in `syncJSON` ungesetzt, damit keine ICU- oder i18next-Konvertierung auf Ihre Strings angewendet wird.

</Question>

</FAQ>
