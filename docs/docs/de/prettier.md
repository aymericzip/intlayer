---
createdAt: 2026-11-03
updatedAt: 2026-12-26
priority: 6
title: Prettier x Oxfmt Plugin | Intlayer-Übersetzungen sortieren und .value ergänzen
description: "Sortiert die Locales von t(), plural(), enu() und select() in Ihren Content-Deklarationen und ergänzt .value, wo Inhalt als String verwendet wird, damit die Typen mit dem visuellen Editor gültig bleiben. Funktioniert mit Prettier und oxfmt."
keywords:
  - Intlayer
  - Prettier
  - oxfmt
  - bun fmt
  - Formatierung
  - Übersetzungen sortieren
  - Locales sortieren
  - i18n
  - Internationalisierung
  - plural
  - enumeration
  - select
  - Visueller Editor
  - IntlayerNode
slugs:
  - doc
  - prettier
history:
  - version: 9.8.5
    date: 2026-11-22
    changes: ".value-Umschreibung für als String verwendete Inhalte hinzugefügt"
  - version: 9.7.1
    date: 2026-11-03
    changes: "oxfmt-Nutzung hinzugefügt"
author: aymericzip
---

# Prettier x Oxfmt Plugin

`prettier-plugin-intlayer` erledigt bei jeder Formatierung durch Prettier zwei Dinge:

1. **Sortiert Ihre Übersetzungen** in einer festen Reihenfolge. Diffs bleiben klein, Merge-Konflikte werden seltener und eine fehlende Locale fällt sofort auf.
2. **Ergänzt `.value`**, wo Inhalt als String verwendet wird, damit Ihre Typen auch mit aktiviertem visuellen Editor gültig bleiben. Siehe [Inhalte als String verwendet](#inhalte-als-string-verwendet).

```ts
// vorher
t({ en: "Hello", ru: "Привет", fr: "Bonjour", "en-GB": "Hello", ar: "مرحبا" });

// nachher
t({ en: "Hello", ar: "مرحبا", "en-GB": "Hello", fr: "Bonjour", ru: "Привет" });
```

## Installation

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

```bash packageManager="npm"
npm install --save-dev prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier-plugin-intlayer
```

Erfordert Prettier 3 oder höher.

Wenn Ihr Projekt bereits Prettier verwendet, installiert `intlayer init prettier` das Plugin und trägt es automatisch in Ihre Konfiguration ein.

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

oxfmt kann keine Plugins von Drittanbietern laden, daher läuft die Sortierung über Prettier. Installieren Sie Prettier neben oxfmt. Es dient nur zum Sortieren Ihrer Inhaltsdeklarationen, oxfmt formatiert Ihr Projekt weiterhin.

```bash packageManager="npm"
npm install --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev prettier prettier-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev prettier prettier-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev prettier prettier-plugin-intlayer
```

Erfordert Prettier 3 oder höher. `intlayer init` richtet das Plugin nur in Projekten ein, die bereits Prettier verwenden. Konfigurieren Sie es daher wie unten gezeigt von Hand.

  </Tab>
  <Tab label="bun fmt" value="bun">

Auch `bun fmt` kann keine Prettier-Plugins laden, daher läuft das Sortieren über Prettier. Installieren Sie Prettier neben Bun. Es dient nur zum Sortieren Ihrer Content-Deklarationen; `bun fmt` formatiert weiterhin Ihr Projekt.

```bash
bun add --dev prettier prettier-plugin-intlayer
```

`bun fmt` erfordert Bun 1.5 oder höher.

  </Tab>
</Tabs>

## Verwendung

Das Plugin funktioniert mit Prettier, [oxfmt](https://oxc.rs/docs/guide/usage/formatter) und [`bun fmt`](https://bun.com/docs/format).

<Tabs defaultTab="prettier">
  <Tab label="Prettier" value="prettier">

Fügen Sie das Plugin zu Ihrer Prettier-Konfiguration hinzu:

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

Um nur Ihre Content-Deklarationen zu sortieren, verwenden Sie ein Override. Die `.value`-Umschreibung läuft dann nicht mehr auf Ihren Komponenten:

```json fileName=".prettierrc.json"
{
  "overrides": [
    {
      "files": "*.content.{ts,tsx,js,jsx,mjs,cjs,json}",
      "options": {
        "plugins": ["prettier-plugin-intlayer"],
        "intlayerSortContentKeys": true
      }
    }
  ]
}
```

  </Tab>
  <Tab label="oxfmt" value="oxfmt">

Das Format-Skript führt zwei Tools aus, jedes mit einer Aufgabe:

1. **Prettier** führt das Plugin aus. Der erste Glob sortiert Ihre Content-Deklarationen, der zweite ergänzt `.value` in Ihren Komponenten. Entfernen Sie den zweiten Glob, wenn Sie nur sortieren möchten.
2. **oxfmt** formatiert das gesamte Projekt, Inhaltsdeklarationen eingeschlossen.

```json fileName=".prettierrc.json"
{
  "plugins": ["prettier-plugin-intlayer"]
}
```

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && oxfmt"
  }
}
```

Behalten Sie diese Reihenfolge bei. oxfmt ersetzt das von Prettier geschriebene Layout durch sein eigenes, ordnet Objektschlüssel aber nie neu, die Sortierung bleibt also erhalten.

Dieses Setup hat einige Grenzen:

- **Formatieren beim Speichern.** Ein Editor, der mit oxfmt formatiert, führt das Plugin nicht aus. Führen Sie stattdessen das Skript `format` aus.
- **Check-Modus.** Verwenden Sie `prettier --check` nicht für Dateien, die oxfmt formatiert hat: Die Layouts unterscheiden sich, daher meldet es jede Datei. Um die Reihenfolge in der CI zu prüfen, führen Sie das `format`-Skript aus und lassen Sie den Job bei Änderungen fehlschlagen:

```bash
npm run format && git diff --exit-code
```

  </Tab>
  <Tab label="bun fmt" value="bun">

Das Format-Script führt Prettier mit dem Plugin aus und anschließend `bun fmt` über das gesamte Projekt:

```json fileName="package.json"
{
  "scripts": {
    "format": "prettier --plugin=prettier-plugin-intlayer --write \"**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}\" \"src/**/*.{ts,tsx,js,jsx}\" && bun fmt"
  }
}
```

Übergeben Sie das Plugin per `--plugin` statt in der `.prettierrc.json`. Ohne `.oxfmtrc.json` liest `bun fmt` Ihre Prettier-Konfiguration und weigert sich, Dateien zu formatieren, wenn diese Konfiguration ein Plugin auflistet, das es nicht mitbringt.

Behalten Sie diese Reihenfolge bei. `bun fmt` ersetzt das von Prettier geschriebene Layout durch sein eigenes, ordnet Objektschlüssel aber nie neu, die Sortierung bleibt also erhalten.

Dieses Setup hat einige Grenzen:

- **Formatieren beim Speichern.** Ein Editor, der mit `bun fmt` formatiert, führt das Plugin nicht aus. Führen Sie stattdessen das Skript `format` aus.
- **Check-Modus.** Verwenden Sie `prettier --check` nicht für Dateien, die `bun fmt` formatiert hat: Die Layouts unterscheiden sich, daher meldet es jede Datei. Um die Reihenfolge in der CI zu prüfen, führen Sie das `format`-Skript aus und lassen Sie den Job bei Änderungen fehlschlagen:

```bash
bun run format && git diff --exit-code
```

  </Tab>
</Tabs>

## Was sortiert wird

### `t()`: Locales

Die festgehefteten (pinned) Locales stehen an erster Stelle (`en` standardmäßig). Die übrigen Locales folgen in alphabetischer Reihenfolge.

```ts
t({
  en: "Invitation not found",
  ar: "الدعوة غير موجودة",
  de: "Einladung nicht gefunden",
  "en-GB": "Invitation not found",
  fr: "Invitation introuvable",
  "he-IL": "ההזמנה לא נמצאה",
});
```

### `plural()`: CLDR-Reihenfolge

Die Kategorien verlaufen von der kleinsten Menge bis zum Fallback: `zero`, `one`, `two`, `few`, `many`, `other`.

```ts
plural({
  zero: "No jobs",
  one: "{{count}} job",
  other: "{{count}} jobs",
});
```

### `enu()`: Aufsteigende Schwellenwerte

Bedingungen werden nach ihrer Zahl und anschließend nach Operator sortiert (`<1`, `<=1`, `1`, `>=1`, `>1`). `fallback` steht an letzter Stelle.

```ts
enu({
  "<-1": "Weniger als minus ein Auto",
  "0": "Keine Autos",
  "2": "Zwei Autos",
  ">=3": "Viele Autos",
  fallback: "Einige Autos",
});
```

Zur Laufzeit greift die erste zutreffende Bedingung. Das Plugin wendet die neue Reihenfolge nur an, wenn jede Menge weiterhin zu demselben Inhalt aufgelöst wird. Wenn die Reihenfolge das Ergebnis beeinflussen würde, bleibt das Objekt unverändert. Beispielsweise fängt in `{ '<1': …, '<=-2.3': … }` der Schlüssel `'<1'` jede negative Zahl ab.

### `select()`: Alphabetisch

Fälle werden alphabetisch sortiert und `fallback` steht am Ende.

```ts
select({
  draft: "Dieser Beitrag ist ein Entwurf",
  published: "Dieser Beitrag ist veröffentlicht",
  scheduled: "Dieser Beitrag ist geplant",
  fallback: "Unbekannter Status",
});
```

Ohne einen Schlüssel `fallback` oder `other` dient der letzte Fall als Fallback. Dieser Fall bleibt an letzter Stelle und nur die vorangehenden Fälle werden sortiert.

### `.content.json`-Dateien

Die JSON-Form wird genauso sortiert: `{ "$t": { … } }` sowie die Knoten `$plural`, `$enu` und `$select`.

### Identische Übersetzungen

In `*.content.*`-Dateien wird ein `t()`, dessen Locales alle denselben String enthalten, durch diesen String ersetzt. Ein einfacher String wird für jede Locale ausgeliefert, die Ausgabe ändert sich also nicht.

```ts
// vorher
nextjs: t({ en: "Next.js", fr: "Next.js", es: "Next.js" }),

// nachher
nextjs: "Next.js",
```

Ein `t()` mit nur einer Locale, einem Typargument (`t<string>()`), einem Kommentar oder Nicht-String-Werten bleibt erhalten. Setzen Sie `intlayerCollapseIdenticalTranslations: false`, um dies zu deaktivieren.

### Inhaltsschlüssel (Opt-in)

Mit `intlayerSortContentKeys: true` sortiert das Plugin auch die Schlüssel des Wörterbuchs `content` alphabetisch auf jeder Schachtelungsebene. Dies gilt ausschließlich für `*.content.*`-Dateien.

```ts fileName="app.content.ts"
export default {
  key: "app",
  content: {
    description: t({ en: "…", fr: "…" }),
    footer: {
      copyright: "© Intlayer",
      links: [{ href: "/doc", label: t({ en: "Docs", fr: "Docs" }) }],
    },
    title: t({ en: "Hello", fr: "Bonjour" }),
  },
} satisfies Dictionary;
```

Die Sortierung durchläuft alle Hilfsfunktionen (`t`, `plural`, `enu`, `select`, `cond`, `gender`, `md`, `insert`, `nest`, `file`…), um die darin enthaltenen Objekte zu erreichen. Die interne Schlüsselstruktur jedes Helpers behält ihre Ordnung bei. An `cond()` und `gender()` übergebene Schlüssel werden nie umgeordnet, da ihr letzter Schlüssel als Fallback dient. Felder neben `content` (`key`, `title`, `locale`…) bleiben unverändert.

## Inhalte als String verwendet

Mit aktiviertem [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) (`editor.enabled: true`) ist ein von `useIntlayer` oder `getIntlayer` zurückgegebenes Feld ein renderbarer Knoten und kein String. Ihn an ein Attribut eines nativen Elements zu übergeben oder eine String-Methode darauf aufzurufen, besteht den Type-Check nicht mehr. Template-Literale, Verkettung und `String()` akzeptieren jeden Typ und bleiben unverändert. Das Plugin ergänzt `.value`, das den String enthält, ob der Editor aktiviert ist oder nicht.

```tsx
// vorher
const content = useIntlayer("home");
const upper = content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>;

// nachher
const upper = content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>;
```

Umgeschrieben werden:

- String-Methoden: `content.name.toUpperCase()`
- Attribute nativer Elemente: `<img alt={content.alt} />`

Unverändert bleiben, weil sie einen Knoten akzeptieren:

- JSX-Children: `<h1>{content.title}</h1>`
- Komponenten-Props: `<Card title={content.title} />`
- Tagged Templates: `` html`<h1>${content.title}</h1>` `` (Lit)

Das betrifft Komponenten, nicht Content-Deklarationen, daher muss das Plugin auf Ihren Komponentendateien laufen. Eine Variable, deren Name an anderer Stelle der Datei erneut deklariert wird, wird übersprungen. Vue- und Svelte-Templates werden nicht umgeschrieben: Nutzen Sie dafür die [ESLint-Regel `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md), die ebenfalls einen Autofix hat.

Außerdem wird `.value` aus einem JSX-Child entfernt: `<h1>{content.title.value}</h1>` wird zu `<h1>{content.title}</h1>`, damit der visuelle Editor den Text auswählen kann. Gilt für React, Next.js, Preact, Solid und React Native.

Deaktivieren mit `intlayerNodeValueAccess: false`.

## Optionen

| Option                                  | Standard | Beschreibung                                                                                                                     |
| --------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerPinnedLocales`                 | `["en"]` | Locales, die in `t()` an erster Stelle gehalten werden, in dieser Reihenfolge. Übergeben Sie `[]`, um alle Locales zu sortieren. |
| `intlayerSortContentKeys`               | `false`  | In `*.content.*`-Dateien auch die Inhaltsschlüssel des Wörterbuchs und verschachtelte Objekte sortieren.                         |
| `intlayerCollapseIdenticalTranslations` | `true`   | Ersetzt in `*.content.*`-Dateien ein `t()`, dessen Locales alle denselben String enthalten, durch diesen String.                 |
| `intlayerNodeValueAccess`               | `true`   | Ergänzt `.value`, wo Inhalt als String verwendet wird (`alt={content.alt}`, `content.name.toUpperCase()`).                       |

## Was unverändert bleibt

- Objekte mit Spread (`...base`), berechnetem Schlüssel (`[key]`), Methode oder doppeltem Schlüssel.
- `plural()`-Maps mit einem Schlüssel, der keine CLDR-Kategorie ist.
- `enu()`-Maps, deren neue Reihenfolge den aufgelösten Inhalt verändern würde.
- Aufrufe anderer Funktionen, die wie ein Helper benannt sind, aber kein Objektargument erhalten.

Kommentare wandern mit dem Schlüssel, zu dem sie gehören.

## Unterstützte Parser

`babel`, `babel-flow`, `babel-ts`, `typescript`, `flow`, `acorn`, `espree`, `meriyah`, `json`, `json5` und `jsonc`. Die `<script>`-Blöcke von Vue-, Svelte- und Astro-Dateien werden mit diesen Parsern formatiert.

> **Bekannte Einschränkung.** Prettier führt pro Parser nur ein einziges Plugin aus. Wenn ein weiteres Plugin ebenfalls die JavaScript/TypeScript-Parser ersetzt (beispielsweise `prettier-plugin-tailwindcss`), wird nur das zuletzt aufgeführte auf diese Dateien angewendet. Beschränken Sie `prettier-plugin-intlayer` mit einem Override auf `*.content.*`-Dateien, um diesen Konflikt zu vermeiden. Mit oxfmt werden Tailwind-Klassen über die integrierte Option `sortTailwindcss` sortiert, dieser Konflikt tritt daher nicht auf. Nutzen Sie in diesem Fall die [ESLint-Regel `no-node-as-string`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md) für `.value` in Komponenten.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum meldet TypeScript, dass `IntlayerNode` nicht dem Typ `string` zugewiesen werden kann?">

Bei aktiviertem [visuellem Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) gibt `useIntlayer` renderbare Nodes zurück. Lesen Sie den String mit `.value`, wenn Sie ihn an ein natives Attribut übergeben oder eine String-Methode aufrufen:

```tsx
<img alt={content.alt.value} />
```

`prettier-plugin-intlayer` ergänzt das beim Formatieren. Verwenden Sie in Vue- und Svelte-Templates stattdessen die ESLint-Regel `no-node-as-string`.

</Question>

<Question title="Ändert das Sortieren der Übersetzungs-Keys mit Prettier, was meine App anzeigt?">

Das sollte nicht passieren. Die Reihenfolge der Locales in `t()` und der Cases in `select()` hat keinen Einfluss darauf, welchen Wert Intlayer wählt, und `enu()`-Bedingungen werden nur umsortiert, wenn jede Menge weiterhin zum selben Inhalt führt. Das Umschreiben auf `.value` ändert allerdings Komponentencode, reviewen Sie also den ersten Diff.

</Question>

<Question title="Wie prüfe ich in der CI, dass die Übersetzungen sortiert sind?">

Mit Prettier allein führen Sie `prettier --check` mit dem Plugin in Ihrer Konfiguration aus. Der Befehl schlägt fehl, wenn eine Datei umgeschrieben würde, auch bei unsortierten Locales:

```bash
npx prettier --check "**/*.content.{ts,tsx,js,jsx,mjs,cjs,json}"
```

Führen Sie mit oxfmt oder `bun fmt` Ihr Script `format` gefolgt von `git diff --exit-code` aus.

</Question>

</FAQ>
