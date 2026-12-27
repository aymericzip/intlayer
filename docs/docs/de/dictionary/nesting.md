---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Nesting: Inhalte zwischen Wörterbüchern teilen"
description: "Verweisen Sie mit dem nest()-Knoten von Intlayer von einem Wörterbuch auf ein anderes, um gemeinsame Inhalte ohne doppelte Übersetzungen zu nutzen."
keywords:
  - Nesting
  - Inhaltswiederverwendung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$nest`, der `nodeType` ersetzt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
---

# Verschachtelung / Sub-Content-Referenzierung

## Wie Verschachtelung funktioniert

Die Funktion `nest()` referenziert den Inhalt eines anderen Wörterbuchs über dessen Schlüssel, ohne ihn zu duplizieren.

## Nesting einrichten

Definieren Sie den wiederzuverwendenden Inhalt und importieren Sie ihn mit `nest()` in eine andere Inhaltsdatei.

### Basis-Dictionary

Das wiederzuverwendende Wörterbuch:

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Referencing mit Nest

Referenzieren Sie es aus einer anderen Inhaltsdatei, ganz oder nur einen Wert:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Referenziert das gesamte Dictionary:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Referenziert einen bestimmten verschachtelten Wert:
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> In `.content.json`- und `.content.yaml`-Dateien enthält `$nest` den Key des referenzierten Dictionaries und das optionale Attribut `$path` den Pfad des Werts. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

Das zweite Argument ist ein optionaler Pfad zu einem Wert im referenzierten Inhalt. Ohne ihn erhalten Sie den gesamten Inhalt des Wörterbuchs.

## Einrichtung der Verschachtelung

<Tabs group="framework">
  <Tab label="React" value="react">

Lesen Sie ihn mit `useIntlayer` aus `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Lesen Sie ihn in einer Client Component mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lesen Sie ihn mit `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lesen Sie ihn mit `useIntlayer` und greifen Sie mit `$` auf den Store zu:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lesen Sie ihn mit `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Mit `vanilla-intlayer` lesen Sie ihn mit `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie verwende ich dieselbe Übersetzung in mehreren Dictionaries wieder?">

Deklarieren Sie sie einmal in einem gemeinsamen Dictionary, etwa `common`, und referenzieren Sie sie dann überall, wo Sie sie brauchen, mit `nest("common", "buttons.save")`. Sie bearbeiten einen String, und jedes Dictionary, das ihn einbettet, folgt. Die Referenz funktioniert über `$nest` auch in JSON- und YAML-Dateien, hängt also nicht von einem TypeScript-Import ab.

</Question>

<Question title="Folgt eine verschachtelte Übersetzung der aktuellen Locale?">

Ja. Eine `nest()`-Referenz wird beim Lesen des übergeordneten Dictionarys mit derselben Locale aufgelöst. Ist `common.buttons.save` mit `t()` deklariert, liefert das Lesen des Parents auf Französisch den französischen String, Sie umschließen den `nest()`-Aufruf also nicht mit einem weiteren `t()`.

</Question>

<Question title="Was passiert, wenn der an `nest()` übergebene Pfad nicht existiert?">

Intlayer gibt anstelle des fehlenden Werts den gesamten Inhalt des referenzierten Dictionarys zurück, ein veralteter Pfad wirft also keinen Fehler. Sehen Sie ein Objekt oder `[object Object]`, wo Sie einen String erwartet haben, prüfen Sie das zweite Argument gegen die Keys des Ziel-Dictionarys, mit Punkten zwischen den Ebenen, etwa `subContent.contentNumber`.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
