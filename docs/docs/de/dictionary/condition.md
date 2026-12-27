---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Bedingte Inhalte in Intlayer"
description: "Zeigen Sie mit dem cond()-Knoten von Intlayer je nach boolescher Bedingung unterschiedliche Inhalte, einmal deklariert und beim Rendern aufgelöst."
keywords:
  - Bedingte Inhalte
  - Dynamische Darstellung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$cond`, der `nodeType` ersetzt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
---

# Bedingter Inhalt / Bedingung in Intlayer

## Wie Bedingung funktioniert

Die Funktion `cond()` ordnet eine Bedingung (meist ein Boolean) Inhalten zu. Mit React Intlayer oder Next Intlayer wählt der zur Laufzeit übergebene Wert den passenden Inhalt.

## Einrichten von bedingtem Inhalt

Deklarieren Sie die Bedingungen in einer Inhaltsdatei:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "mein Inhalt, wenn es wahr ist",
      false: "mein Inhalt, wenn es falsch ist",
      fallback: "mein Inhalt, wenn die Bedingung fehlschlägt", // Optional
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "mein Inhalt, wenn es wahr ist",
        "false": "mein Inhalt, wenn es falsch ist",
        "fallback": "mein Inhalt, wenn die Bedingung fehlschlägt", // Optional
      },
    },
  },
}
```

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$cond` eine Bedingung, so wie `cond()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

> Ohne `fallback` wird der zuletzt deklarierte Schlüssel verwendet, wenn die Bedingung nicht zutrifft.

## Verwendung von bedingtem Inhalt mit React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Rufen Sie den von `useIntlayer` (aus `react-intlayer`) zurückgegebenen Knoten mit einer Bedingung auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Lesen Sie ihn in einer Client Component mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lesen Sie ihn mit `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lesen Sie ihn mit `useIntlayer` und greifen Sie mit `$` auf den Store zu:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lesen Sie ihn mit `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Mit `vanilla-intlayer` lesen Sie ihn mit `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie übersetze ich in React eine bedingte Nachricht, etwa angemeldet oder abgemeldet?">

Verwenden Sie `t()` in jedem Zweig von `cond()` und übergeben Sie dann den Boolean aus Ihrer Komponente:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` gibt den passenden Text in der aktuellen Locale zurück.

</Question>

<Question title="Was ist der Unterschied zwischen `cond()`, `enu()` und `select()` in Intlayer?">

Der Unterschied liegt im übergebenen Wert. `cond()` nimmt einen Boolean, `enu()` eine Zahl und matcht exakte Werte oder Bereiche, und `select()` nimmt einen String wie einen Status oder eine Rolle. Für männliche und weibliche Varianten gibt es außerdem `gender()`. Siehe [Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/enumeration.md) und [Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md).

</Question>

<Question title="Kann ich ein Objekt oder eine User-Variable an `cond()` übergeben?">

`cond()` erwartet einen Boolean, konvertieren Sie den Wert also zuerst: `myCondition(Boolean(user))` oder `myCondition(items.length > 0)`. So bleibt die Prüfung in Ihrem Anwendungscode und die beiden Texte bleiben in der Content-Datei. Gibt es mehr als zwei Zustände, etwa Laden, leer und bereit, passt `select()` besser als verschachtelte Bedingungen.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
