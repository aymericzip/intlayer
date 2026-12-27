---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Geschlechtsabhängige Inhalte in Intlayer"
description: "Passen Sie Nachrichten mit dem gender()-Knoten von Intlayer an das Geschlecht der Leser an: männliche, weibliche und Standardvariante an einem Ort."
keywords:
  - Geschlechtsspezifische Inhalte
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$gender`, der `nodeType` ersetzt"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Einführung geschlechtsspezifischer Inhalte"
author: aymericzip
---

# Geschlechtsspezifische Inhalte / Geschlecht in Intlayer

## Wie Geschlecht funktioniert

Die Funktion `gender()` ordnet Geschlechtswerte (`male`, `female`) Inhalten zu. Mit React Intlayer oder Next Intlayer wählt das zur Laufzeit übergebene Geschlecht den passenden Inhalt.

## Einrichtung geschlechtsspezifischer Inhalte

Deklarieren Sie die Geschlechtsvarianten in einer Inhaltsdatei:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "mein Inhalt für männliche Nutzer",
      female: "mein Inhalt für weibliche Nutzer",
      fallback: "mein Inhalt, wenn das Geschlecht nicht angegeben ist", // Optional
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "mein Inhalt für männliche Nutzer",
        "female": "mein Inhalt für weibliche Nutzer",
        "fallback": "mein Inhalt, wenn das Geschlecht nicht angegeben ist", // Optional
      },
    },
  },
}
```

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$gender` einen Gender-Knoten, so wie `gender()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

> Ohne `fallback` wird der zuletzt deklarierte Schlüssel verwendet, wenn das Geschlecht fehlt oder unbekannt ist.

## Verwendung von geschlechtsspezifischen Inhalten mit React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Rufen Sie den von `useIntlayer` (aus `react-intlayer`) zurückgegebenen Knoten mit einem Geschlecht auf:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Lesen Sie ihn in einer Client Component mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lesen Sie ihn mit `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lesen Sie ihn mit `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie behandle ich in Intlayer ein nicht-binäres oder unbekanntes Geschlecht?">

Der `gender()`-Node kennt `male`, `female` und `fallback`. Schreiben Sie in `fallback` einen geschlechtsneutralen Satz, er wird verwendet, wenn das Geschlecht fehlt oder unbekannt ist. Speichert Ihr Produkt mehr Werte, die jeweils eigenen Text brauchen, verwenden Sie einen [`select()`-Node](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/select.md), der beliebige String-Cases akzeptiert.

</Question>

<Question title="Wie übersetze ich geschlechtsabhängige Nachrichten ins Französische, Spanische und andere Sprachen?">

Setzen Sie `t()` in jeden Gender-Case. Sprachen, die den Satz nicht flektieren, wiederholen denselben Text:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Kann ich Geschlecht und eine Variable wie den Namen des Nutzers kombinieren?">

Ja. Deklarieren Sie jeden Case mit [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/insertion.md), zum Beispiel `female: insert("{{name}} updated her profile")`. Wählen Sie in Ihrer Komponente zuerst das Geschlecht und übergeben Sie dann die Werte: `profileUpdate("female")({ name: "Alice" })`. Sie können auch `t()` innerhalb von `insert()` verwenden, um jeden Case zu übersetzen.

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
