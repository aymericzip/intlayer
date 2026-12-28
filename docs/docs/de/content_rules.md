---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Inhaltsregeln: wo Intlayer Ihre Übersetzungen liest und schreibt"
description: "Legen Sie mit Inhaltsregeln fest, wo Ihre Inhalte liegen: .content-Dateien, Nachrichtendateien von next-intl, i18next, vue-i18n, react-intl oder Lingui, Extraktionsziele und Ziele des KI-Fill."
keywords:
  - Inhaltsregeln
  - Konfiguration
  - Nachrichtendateien
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Das `content` einer Regel kann die Endung `.content` ändern, etwa in `.i18n.ts`. `exclude` zu den Regeln hinzufügen, das `system.excludedPath` ersetzt; die genaueste Regel entscheidet, was ausgeschlossen wird. `code` nennt Code außerhalb des Projekts oder in einem Paket und ersetzt `system.codeDir`. Inhaltsregeln hinzugefügt, die `content.contentDir`, `compiler.output`, `dictionary.fill` und die Sync-Plugins ersetzen"
author: aymericzip
---

# Inhaltsregeln

Das Feld `content` in `intlayer.config.ts` sagt Intlayer, wo Ihre Inhalte liegen. Es ersetzt `content.contentDir`, `compiler.output`, `dictionary.fill` und die Plugins `syncJSON` / `syncPO` aus v9.

Jede Regel beantwortet bis zu drei Fragen:

- **`code`**: Für welche Komponenten gilt sie, wenn der [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) oder `intlayer extract` deren Strings extrahiert?
- **`content`**: Wo liegt der Inhalt dieser Komponenten, oder welche Dateien sollen gelesen werden?
- **`fill`**: Wohin gehen die KI-Übersetzungen?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Deine i18n-JSON-Dateien, von KI geprüft und ergänzt" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Inhaltsverzeichnis

<TOC/>

## Vielleicht brauchen Sie gar keine Regel

Ohne `content` liest Intlayer jede `.content.*`-Datei des Projekts (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…), und der Compiler schreibt `./{{fileName}}.content.ts` neben jede Komponente (`.content.js` in einem Projekt ohne TypeScript).

`.content.*`-Dateien werden gelesen, egal welche Regeln Sie hinzufügen, es sei denn, eine davon [ändert ihre Endung](#die-dateiendung-andern) oder [schränkt ein, wo sie gesucht werden](#rezepte). `node_modules`, Build-Ausgaben (`dist`, `build`, `.next`…) und Testdateien werden standardmäßig ausgeschlossen.

## Ein Design-System hinzufügen

Um die Komponenten eines Design-Systems zu verwenden, das außerhalb des Projekts liegt, fügen Sie eine Regel hinzu, die dessen Code nennt. Für den Rest des Projekts bleibt das Standardverhalten bestehen.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Die `.content`-Dateien neben den Komponenten des Design-Systems werden ebenfalls gelesen, und der Compiler extrahiert ihren Inhalt neben sie. Ein installiertes Paket funktioniert genauso: `{ code: "@my-org/design-system/dist/**" }`. Die in `dist` oder `node_modules` kompilierten `.content`-Dateien werden nicht gelesen, sodass kein Wörterbuch doppelt deklariert wird.

## Die Dateiendung ändern

Benennen Sie Ihre Inhaltsdateien `.i18n.ts` statt `.content.ts` mit einer Regel, die das gesamte Projekt abdeckt:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

Die Regel ersetzt das Standardverhalten: Alle `.i18n.*`-Dateien werden gelesen (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), der Compiler schreibt `.i18n.ts`-Dateien, und `.content.*`-Dateien werden nicht mehr gelesen. Benennen Sie die vorhandenen um, wenn Sie die Regel hinzufügen.

Mit einem engeren `code`, etwa `src/shop/**`, werden die `.i18n.*`-Dateien dieses Ordners zusätzlich zu den `.content.*`-Dateien des Projekts gelesen.

Eine Regel, deren Pfad auf `.json` oder `.po` endet, beschreibt Nachrichtendateien, egal was vor der Endung steht, außer `.content.json`, das eine Inhaltsdatei bleibt: `./{{key}}.i18n.json` enthält nur Nachrichten. Schreiben Sie `./{{fileName}}.i18n.{{format}}`, um das Format offenzulassen.

## Dateien ausschließen

`exclude` listet die Pfade auf, die eine Regel ausschließt, für ihren Code und ihren Inhalt. Ohne dieses Feld gilt die Standardliste.

```ts fileName="intlayer.config.ts"
content: [
  // Der Rest des Projekts
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Das Design-System behält die Standardliste
  { code: "../../packages/design-system/src/**" },
],
```

- Das Setzen von `exclude` ersetzt die Standardliste für diese Regel.
- Die Regeln ohne `code` legen fest, was der Rest des Projekts ausschließt.
- Wie in einer `.gitignore` gilt ein Name (`generated`) in jeder Tiefe, ein Pfad (`src/legacy/**`) ab der Projektwurzel.
- Der Ordner, bei dem ein `code`- oder `content`-Glob beginnt, wird auch innerhalb eines ausgeschlossenen Ordners gelesen (`node_modules/@my-org/ui`). Die Ausschlüsse gelten darunter.
- Treffen mehrere Regeln auf eine Datei zu, gilt die genaueste, und ihr `exclude` entscheidet. Eine breitere Regel oder der Rest des Projekts holt nie eine Datei zurück, die sie ausschließt.
- Um einen Ordner getrennt zu behandeln, geben Sie ihm eine eigene Regel: Mit `{ code: "src/**", exclude: ["src/admin"] }` holt das Hinzufügen von `{ code: "src/admin/public/**" }` diesen Ordner zurück.
- `code` akzeptiert keine `!`-Muster: Listen Sie diese Pfade in `exclude` auf.

## Zulässige Formen

| Sie schreiben             | Intlayer liest           |
| ------------------------- | ------------------------ |
| nichts                    | das Standardverhalten    |
| `{ format: 'next-intl' }` | eine Regel               |
| `[{ … }, { … }]`          | mehrere Regeln           |
| `[]`                      | nur `.content.*`-Dateien |

Das `content` eines Projekts ersetzt das seines [Presets](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md). Um es zu erweitern, importieren Sie das Preset und spreaden Sie dessen Array.

## Felder einer Regel

| Feld        | Beschreibung                                                                                                                                          | Standard                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `code`      | Glob (oder Liste von Globs) der Komponenten, deren extrahierter Inhalt dieser Regel folgt. Er kann außerhalb des Projekts oder in einem Paket liegen. | keiner: die Regel wird nur gelesen |
| `content`   | Pfad oder Glob des Inhalts.                                                                                                                           | Konvention von `format`            |
| `fill`      | Wohin KI-Übersetzungen gehen. `false` deaktiviert Fill, für die Regel oder für eine Locale.                                                           | `content` oder dieselbe Datei      |
| `key`       | Wörterbuchschlüssel, zum Beispiel `` ({ key }) => `shop-${key}` `` oder `'common'`.                                                                   | nach der Komponente benannt        |
| `format`    | Bibliothek, für die die Dateien geschrieben werden: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.              | `intlayer`                         |
| `locale`    | Locale einer Datei, deren Pfad kein `{{locale}}` enthält.                                                                                             | `defaultLocale`                    |
| `readOnly`  | Diese Dateien nie überschreiben. Übersetzungen brauchen dann einen `fill`-Pfad.                                                                       | `false`                            |
| `priority`  | Reihenfolge der Zusammenführung, wenn mehrere Quellen denselben Schlüssel deklarieren.                                                                | `0`                                |
| `name`      | Name der Quelle in den Logs und in Studio.                                                                                                            | `content source 1`: ihre Position  |
| `splitKeys` | Ob jeder Schlüssel der obersten Ebene einer Datei ein eigenes Wörterbuch ist. `'key-prefix'` teilt Lingui-Ids nach ihrem ersten Segment auf.          | Konvention von `format`            |
| `exclude`   | Pfade, die vom Code und vom Inhalt der Regel ausgeschlossen werden. Das Setzen ersetzt die Standardliste.                                             | `node_modules`, Builds, Tests      |

## Pfade und Variablen

Ein Pfad ist eine Funktion oder ein `{{variable}}`-Template. Beide sind gleichwertig. Bevorzugen Sie in TypeScript die Funktion: Die Variablen sind typisiert.

<Tabs>
  <Tab label="Funktion (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Werte für `src/pages/home/HeroBanner.tsx`:

| Variable             | Wert             | In `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | ja       |
| `fileName`           | `heroBanner`     | ja       |
| `key`                | `hero-banner`    | ja       |
| `componentDirPath`   | `src/pages/home` | ja       |
| `componentFileName`  | `HeroBanner`     | ja       |
| `componentExtension` | `.tsx`           | ja       |
| `componentFormat`    | `ts`             | ja       |
| `locale`             | `fr`             | nein     |
| `extension`          | `.content.ts`    | nein     |
| `format`             | `ts`             | nein     |

Mit `format: 'i18next'` akzeptieren Templates auch `{{lng}}` und `{{ns}}`.

Wo ein Pfad beginnt:

| Pfad beginnt mit | Regel mit `code`          | Regel ohne `code` |
| ---------------- | ------------------------- | ----------------- |
| `./`, `../`      | der Ordner der Komponente | der Projektstamm  |
| `/` oder nichts  | der Projektstamm          | der Projektstamm  |

Die Pfadfunktion einer Nachrichtendatei darf nur ihre Variablen interpolieren: Intlayer liest den Schlüssel aus dem Dateipfad zurück.

## Wenn sich Regeln überschneiden

Die Reihenfolge der Regeln spielt keine Rolle: Die genaueste gilt. Intlayer vergleicht in dieser Reihenfolge die Anzahl literaler Segmente, die Anzahl literaler Zeichen und dann die geringste Anzahl von `**` und Wildcards.

| Datei                     | Regeln                                                | Angewendet                |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Sind zwei Regeln genau gleich präzise, gilt die letzte, und Intlayer warnt Sie. So sehen Sie, welche Regel für eine Datei gilt und warum:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formate

`format` bestimmt die Nachrichtensyntax, die Aufteilung der Dateien in Wörterbücher und einen Standardpfad:

| `format`                   | Syntax           | Ein Wörterbuch ist                                                                             | Standard für `content`                 |
| -------------------------- | ---------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------- |
| keines, `.content.*`       | intlayer         | eine Datei                                                                                     | `./{{fileName}}.content.ts`            |
| `next-intl` (und use-intl) | ICU              | ein Schlüssel der obersten Ebene                                                               | `/messages/{{locale}}.json`            |
| `react-intl`               | ICU              | das erste Segment der Id                                                                       | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-)  | i18next          | eine Datei (Namespace)                                                                         | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (und Nuxt)      | vue-i18n         | eine Datei mit `{{key}}`, sonst ein Schlüssel der obersten Ebene                               | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                   | ICU oder gettext | der gesamte Katalog                                                                            | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`                | ICU, gettext     | eine Datei mit `{{key}}`, sonst ein Schlüssel der obersten Ebene (`icu`) oder die Datei (`po`) | keiner: `content` setzen               |

Ein nach einer Bibliothek benanntes Format ist ein Vertrag: Die Bibliothek liest die von Intlayer geschriebenen Dateien auch ohne Intlayer, eine fehlende Übersetzung bleibt fehlend, damit der Fallback der Bibliothek greift, und es werden keine Intlayer-Metadaten hinzugefügt.

Nachrichtendateien können auch in TypeScript oder JavaScript geschrieben sein, als Default-Export oder als einziges exportiertes Objekt:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer bearbeitet die in der Datei geschriebenen Nachrichten und behält den übrigen Code: Imports, Typen, `as const`, Kommentare. Der Pfad muss die Locale enthalten, oder die Regel muss `locale` setzen. Nachrichten, die die Datei importiert oder berechnet, werden gelesen, sie zu ändern ist aber ein Fehler: Verweisen Sie die Regel auf die Dateien, die sie enthalten, etwa `/messages/${locale}/${key}.ts`, wobei jede `index.ts` ausgelassen wird.

Inhalte, die die Bibliothek nicht lesen kann, sind ein Fehler, nie eine näherungsweise Ausgabe. Intlayer nennt das Wörterbuch, das Feld und eine Alternative. Mit den Bibliotheken selbst überprüft:

| Inhalt                                  | ICU (next-intl, react-intl) | Lingui                  | vue-i18n | i18next |
| --------------------------------------- | --------------------------- | ----------------------- | -------- | ------- |
| Text, `insert()`, `md()`                | ja                          | ja                      | ja       | ja      |
| `html()` mit Tags                       | ja (Rich Text)              | ja (roh, für `<Trans>`) | ja       | ja      |
| `html()` mit Attributen                 | nein                        | ja                      | ja       | ja      |
| `plural()` auf `count`                  | ja                          | ja                      | ja       | ja      |
| `plural()` mit einem literalen `#`      | ja                          | nein                    | ja       | ja      |
| `plural()` auf einer anderen Variable   | ja                          | ja                      | ja       | nein    |
| `enu()` mit exakten Zahlen              | ja                          | ja                      | ja       | nein    |
| `enu()` mit Bereichen (`<=3`), `cond()` | nein                        | nein                    | nein     | nein    |
| `gender()`, `select()`                  | ja                          | ja                      | nein     | ja      |
| `nest()` eines Feldes                   | nein                        | nein                    | nein     | ja      |
| Text um ein `plural()` herum (Array)    | ja                          | ja                      | nein     | nein    |
| Zahlen, Booleans                        | nein                        | nein                    | nein     | ja      |

Extrahierter Text wird für die Zielsyntax escaped (`{`, `}`, `'`, `<` in ICU, `{`, `}`, `@`, `|` in vue-i18n). i18next hat kein Escaping für `{{` und `$t(`: Die Extraktion stoppt dort und schlägt einen Kommentar `intlayer-ignore-next-line` vor.

## Rezepte

<Tabs>
  <Tab label="Vorhandene Bibliothek">

Lassen Sie die Nachrichtendateien Ihrer Bibliothek unverändert. Es gilt der Standardpfad des Formats:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Eigener Pfad">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

Der `loadPath` von i18next ist eine URL: `/locales/…` entspricht oft der Datei `/public/locales/…`.

  </Tab>
  <Tab label="Schrittweise Migration">

Die vorhandenen Dateien bleiben, neuer Code wandert in `.content`-Dateien:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="In next-intl extrahieren">

Der Compiler schreibt jede Komponente als Schlüssel von `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Weitere Fälle:

```ts
// Ein JSON pro Bereich, trotzdem ein Wörterbuch pro Komponente im Bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui mit Extraktion, aufgeteilt nach dem ersten Segment der Ids
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Ein JSON pro Locale neben jeder Komponente
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Schreibgeschützte Quelle, Übersetzungen an anderer Stelle
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Einschränken, wo .content-Dateien gesucht werden (`contentDir` in v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Wohin Inhalte geschrieben werden

Alles, was schreibt (der Compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, der visuelle Editor und die VS-Code-Erweiterung), folgt denselben Regeln:

- ein vorhandener Schlüssel wird in die Datei zurückgeschrieben, die ihn deklariert;
- ein neuer, aus einer Komponente extrahierter Schlüssel geht an das `content` ihrer genauesten Regel;
- Übersetzungen gehen an das `fill` der `.content`-Datei, dann an das `fill` der Regel, dann an `content`, wenn es von `{{locale}}` abhängt, sonst in dieselbe Datei.

Dateien behalten ihre Schlüsselreihenfolge, flache oder verschachtelte Form, Einrückung, `$schema` und Kommentare. In einer gemeinsam genutzten Datei werden nur die geänderten Schlüssel neu geschrieben.

## Von v9 migrieren

Aktualisieren Sie die Pakete und migrieren Sie die Konfiguration, ob TypeScript, JavaScript oder JSON, mit einem Befehl:

```bash
npx intlayer@latest upgrade
```

Sind Ihre Pakete bereits auf v10, migriert `npx intlayer config migrate` nur die Konfiguration. Eine Konfiguration ohne `content` braucht keine Regel: Jede `.content.*`-Datei wird standardmäßig gelesen.

| v9                               | v10                                                    |
| -------------------------------- | ------------------------------------------------------ |
| `content.contentDir`             | eine Regel ohne `code`, mit einem Glob                 |
| `content.fileExtensions`         | entfernt: jede Endung wird gelesen                     |
| `content.codeDir`                | eine Regel mit `code`, etwa `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` der Regeln                                   |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                   |
| `compiler.output`                | `{ code: '**/*', content }`                            |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                |
| `compiler.noMetadata`            | entfernt: Nachrichtendateien enthalten keine Metadaten |
| `dictionary.fill`                | `fill` einer Regel                                     |
| `syncJSON({ source, format })`   | `{ content, format }`                                  |
| `syncPO({ source })`             | `{ content }` mit einem `.po`-Pfad                     |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                          |
| `location` eines Plugins         | `name`                                                 |

Die Sync-Plugins funktionieren in v10 weiterhin, mit einer Warnung, und werden in einer späteren Version entfernt. Siehe die [Release Notes zu v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/releases/v10.md).

## Häufig gestellte Fragen

<FAQ>

<Question title="Kann der Intlayer Compiler extrahierte Strings in JSON-Dateien von next-intl oder i18next schreiben?">

Ja. Fügen Sie eine Content Rule mit einem `code`-Glob und dem `format` der Bibliothek hinzu, etwa `content: { code: "src/**/*.tsx", format: "next-intl" }`. Der Compiler und `intlayer extract` schreiben die Strings dieser Komponenten dann in die Nachrichtendateien dieser Bibliothek, die sie weiterhin ohne Intlayer lesen kann. Ohne `code`-Glob wird nichts in sie extrahiert.

</Question>

<Question title="Wie verhindere ich, dass Intlayer Stories oder einen Legacy-Ordner scannt?">

Listen Sie sie im Feld `exclude` einer Regel auf. Das Setzen von `exclude` ersetzt die Standardliste, wiederholen Sie also die Standards, die Sie noch brauchen, etwa `node_modules`, Build-Ordner und Testdateien:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Warum werden meine .content.ts-Dateien ignoriert, nachdem ich eine Content Rule hinzugefügt habe?">

Eine Regel, die das gesamte Projekt abdeckt und eine andere Endung nennt, etwa `./${componentName}.i18n.ts` mit `code: "**/*"`, ersetzt das Standardverhalten, sodass `.content.*`-Dateien nicht mehr gelesen werden. Benennen Sie sie um oder beschränken Sie den `code`-Glob auf einen Ordner. Prüfen Sie auch das `exclude` Ihrer Regeln und führen Sie `npx intlayer config explain <file>` aus, um zu sehen, welche Regel greift.

</Question>

</FAQ>

## Siehe auch

- [Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)
- [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat)
