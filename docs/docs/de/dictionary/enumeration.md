---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Enumeration: Nachrichten nach Anzahl"
description: "Zeigen Sie mit Intlayer-Enumerationen je nach Zahl oder Bereich andere Inhalte, mit dem enu()-Knoten und Bedingungen wie '<-1' oder '>5'."
keywords:
  - Enumeration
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$enu`, der `nodeType` ersetzt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Enumeration / Pluralisierung

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Wie Enumeration funktioniert

Die Funktion `enu` ordnet Schlüsseln (Zahlen, Bereichen oder eigenen Bezeichnern) Inhalte zu. Intlayer wählt den Eintrag anhand des übergebenen Werts.

## Einrichtung der Enumeration

Deklarieren Sie die Fälle in einer Content-Datei, hier für eine Anzahl von Autos:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Weniger als minus ein Auto",
      "-1": "Minus ein Auto",
      "0": "Keine Autos",
      "1": "Ein Auto",
      ">19": "Viele Autos",
      ">5": "Einige Autos",
      "fallback": "Fallback-Wert", // Optional
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Weniger als minus ein Auto",
        "-1": "Minus ein Auto",
        "0": "Keine Autos",
        "1": "Ein Auto",
        ">19": "Viele Autos",
        ">5": "Einige Autos",
        "fallback": "Fallback-Wert" // Optional
      }
    }
  }
}
```

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$enu` eine Enumeration, so wie `enu()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

> Die Reihenfolge der Deklaration ist in Intlayer-Enumerationen wichtig. Die erste gültige Deklaration wird verwendet. Wenn mehrere Bedingungen zutreffen, stellen Sie sicher, dass sie korrekt sortiert sind, um unerwartetes Verhalten zu vermeiden.

> Wenn kein Fallback deklariert ist, gibt die Funktion `undefined` zurück, falls keine Schlüssel übereinstimmen.

## Verwendung von Enumeration mit React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Auf den Store wird mit `$` zugegriffen. Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Rufen Sie den von `useIntlayer` zurückgegebenen Knoten mit einer Zahl auf:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Enumeration und Insert für Ordnungszahlen kombinieren

Ein häufiger Anwendungsfall ist die Anzeige von Ordnungszahlen (1st, 2nd, 3rd usw.). Sie können `enu` mit `insert` kombinieren, um dynamische Ordnungsinhalte zu erstellen:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": {
          "$insert": "{{count}}st place"
        },
        "2": {
          "$insert": "{{count}}nd place"
        },
        "3": {
          "$insert": "{{count}}rd place"
        },
        "fallback": {
          "$insert": "{{count}}th place"
        }
      }
    }
  }
}
```

### Ordinale Enumeration verwenden

<Tabs group="framework">
  <Tab label="React" value="react">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Rufen Sie die Enumeration mit der letzten Ziffer auf, um das Suffix zu erhalten, und übergeben Sie dann die vollständige Zahl als Einfügewert:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist der Unterschied zwischen `enu()` und `plural()` in Intlayer?">

`enu()` wählt Inhalte anhand von Zahlen und Bereichen, die Sie selbst schreiben, etwa `0` oder `>5`, und wendet in jeder Locale dieselben Regeln an. `plural()` wählt eine CLDR-Kategorie (`one`, `few`, `many`, ...) anhand der aktiven Locale. Verwenden Sie `plural()` für grammatische Formen und `enu()` für fachliche Schwellenwerte. Siehe [Plural-Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/plurial.md).

</Question>

<Question title="Warum gibt meine Intlayer-Enumeration den falschen Eintrag zurück?">

Die Einträge werden in der Reihenfolge der Objekt-Keys geprüft, und der erste Treffer gewinnt. Setzen Sie enge Bereiche vor weite, etwa `>19` vor `>5`. JavaScript zieht außerdem nicht-negative Integer-Keys wie `"0"` oder `"2"` vor alle anderen Keys, egal in welcher Reihenfolge Sie sie geschrieben haben. In `{ "<4": ..., "2": ... }` matcht der Wert 2 also `"2"`.

</Question>

<Question title="Wie zeige ich die Zahl innerhalb einer Enumeration-Nachricht an?">

Schreiben Sie in die Cases einen Platzhalter `{{count}}`, umschlossen mit `insert()`, und rufen Sie den Node mit einem Objekt auf:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Der Wert `count` wählt den Case aus und füllt zugleich den Platzhalter.

</Question>

<Question title="Wie übersetze ich eine Enumeration in mehrere Sprachen?">

Umschließen Sie ein `enu()` pro Sprache mit `t()`, damit jede Locale eigene Bereiche und Formulierungen definieren kann:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Ihre Komponente ruft weiterhin `numberOfCar(count)` auf, und Intlayer gibt den Text für die aktuelle Locale zurück.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
