---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Pluralinhalte: CLDR-Pluralregeln"
description: "Deklarieren Sie localeabhängige Pluralformen in Intlayer mit den CLDR-Kategorien (zero, one, two, few, many, other), aufgelöst aus einer Zahl."
keywords:
  - Plural
  - Pluralisierung
  - CLDR
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$plural`, der `nodeType` ersetzt"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Pluralinhalt / Plural in Intlayer

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Wie Plural funktioniert

Die Funktion `plural` ordnet den CLDR-Kategorien (`zero`, `one`, `two`, `few`, `many`, `other`) Inhalte zu. Intlayer wählt die Kategorie anhand der aktiven Locale und einer Anzahl mit [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

Im Gegensatz zu [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md), das Inhalte anhand selbst definierter Zahlenbereiche auswählt, überlässt `plural` die Auswahl den CLDR-Regeln. Dadurch skaliert es auch für Sprachen mit komplexen Pluralregeln wie Russisch, Polnisch, Arabisch oder Walisisch, ohne dass Sie Modulo-Logik von Hand schreiben müssen.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md)

## Wann man `plural` vs `enu` verwenden sollte

| Anwendungsfall                                                           | Helper   |
| ------------------------------------------------------------------------ | -------- |
| Sprachspezifische grammatikalische Pluralformen (ein Apfel / zwei Äpfel) | `plural` |
| Benutzerdefinierte Zahlenbereiche (`<5`, `>=10`) oder Nicht-CLDR-Gruppen | `enu`    |

Wenn Sie nur Englisch unterstützen (das nur `one` / `other` hat), funktioniert beides. Für jede Sprache mit `few` / `many` / `two` Unterscheidungen ist `plural` vorzuziehen.

## Pluralinhalt einrichten

Deklarieren Sie die Kategorien mit `plural`. `other` ist erforderlich: Es dient als Fallback für jede ausgelassene Kategorie.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      de: plural({
        one: "{{count}} Stelle",
        other: "{{count}} Stellen",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "de": {
          "$plural": {
            "one": "{{count}} Stelle",
            "other": "{{count}} Stellen"
          }
        }
      }
    }
  }
}
```

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$plural` einen Plural-Knoten, so wie `plural()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

> Die unterstützten Kategorien sind `zero`, `one`, `two`, `few`, `many`, `other`. Sie müssen nur die Kategorien deklarieren, die Ihre Zielsprache verwendet – Intlayer fällt auf `other` zurück, wenn keine spezifische Kategorie passt.
>
> Der Platzhalter `{{count}}` wird automatisch durch die Anzahl ersetzt, die Sie zur Laufzeit übergeben. Sie können auch andere Platzhalter einschließen (siehe [Benutzerdefinierte Platzhalter](#custom-placeholders) unten).

## Pluralinhalt mit React Intlayer verwenden

<Tabs group="framework">
  <Tab label="React" value="react">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Auf den Store wird mit `$` zugegriffen. Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* Auf Englisch:                                  */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Anzahl auf:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Sie können die zurückgegebene Funktion auf zwei äquivalente Arten aufrufen:

```tsx
totalOpenings(21); // Kurzform: nur Anzahl
totalOpenings({ count: 21 }); // explizite Form
```

  </Tab>
</Tabs>

## Benutzerdefinierte Platzhalter

Plural-Zeichenfolgen können andere Platzhalter als `{{count}}` enthalten. Übergeben Sie diese in der Objektform zusammen mit `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, du hast {{count}} neue Nachricht",
      other: "{{name}}, du hast {{count}} neue Nachrichten",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, du hast 1 neue Nachricht"

summary({ count: 7, name: "Alice" });
// → "Alice, du hast 7 neue Nachrichten"
```

## CLDR-Kategorien auf einen Blick

Verschiedene Sprachen verwenden unterschiedliche Teilmengen der CLDR-Kategorien. Einige häufige Fälle:

| Sprache                | Verwendete Kategorien                        |
| ---------------------- | -------------------------------------------- |
| Englisch (`en`)        | `one`, `other`                               |
| Französisch (`fr`)     | `one`, `many`, `other`                       |
| Russisch (`ru`)        | `one`, `few`, `many`, `other`                |
| Polnisch (`pl`)        | `one`, `few`, `many`, `other`                |
| Arabisch (`ar`)        | `zero`, `one`, `two`, `few`, `many`, `other` |
| Japanisch / Chinesisch | nur `other`                                  |

Sie müssen sich das nicht merken – deklarieren Sie die Kategorien, für die Sie Übersetzungen haben, und Intlayer wird bei Bedarf auf `other` zurückgreifen.

## Einschränkung

`plural` kann noch keine anderen Knoten umschließen: Setzen Sie `t()` um `plural()`, nicht hinein.

Gültig:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Ungültig:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie zeige ich mit `plural()` eine Meldung 'No items' an, wenn die Anzahl null ist?">

Fügen Sie einen Key für die exakte Anzahl hinzu, `'=0'`. Intlayer prüft exakte Anzahlen vor der CLDR-Kategorie, das funktioniert also in jeder Sprache:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

Die Kategorie `zero` ist etwas anderes: Sie greift nur in Sprachen, deren CLDR-Regeln sie definieren, etwa Arabisch. Im Englischen fällt 0 in `other`.

</Question>

<Question title="Verarbeitet `plural()` von Intlayer Ordinalzahlen wie 1st, 2nd und 3rd?">

Nein. `plural()` verwendet Kardinalregeln, die die Frage "wie viele" beantworten. Für Ordinalzahlen holen Sie die Kategorie aus JavaScripts `new Intl.PluralRules(locale, { type: "ordinal" })` und übergeben sie an einen [`select()`-Node](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md) mit den Cases `one`, `two`, `few` und `other`. Im Englischen werden damit auch 11th, 12th und 13th korrekt.

</Question>

<Question title="Muss ich für jede Sprache jede CLDR-Pluralkategorie deklarieren?">

Nein. Nur `other` ist beim Typ `plural()` erforderlich. Ergänzen Sie die Kategorien, die die Grammatik jeder Locale verwendet, zum Beispiel `one` und `other` im Englischen oder `one`, `few`, `many` und `other` im Polnischen. Eine fehlende Kategorie fällt auf `other` zurück, prüfen Sie also Sprachen mit mehreren Formen: Der Fallback-Text kann dort grammatisch falsch sein.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Dokumentation zur Aufzählung (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md)
- [Dokumentation zur Einfügung (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md)
- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
