---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Übersetzungsinhalte: die t()-Funktion"
description: "Deklarieren Sie Übersetzungen pro Locale mit der t()-Funktion von Intlayer, mit Typprüfung, die fehlende Locales beim Build meldet."
keywords:
  - Übersetzung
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$t`, der `nodeType` ersetzt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialer Verlauf"
author: aymericzip
---

# Übersetzung

## Übersetzungen definieren

`t` deklariert Inhalte in mehreren Sprachen. TypeScript meldet einen Fehler, wenn eine Übersetzung fehlt.

Beispiel:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> In `.content.json`- und `.content.yaml`-Dateien deklariert der Schlüssel `$t` eine Übersetzung, so wie `t()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

## Konfiguration der Sprachen

Legen Sie die unterstützten Sprachen in `intlayer.config.ts` fest:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Verwendung von Übersetzungen in React-Komponenten

<Tabs group="framework">
  <Tab label="React" value="react">

In React-Komponenten, mit `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

Die Komponente rendert die Übersetzung der aktuellen Sprache.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Mit `next-intlayer`, in React Server Components oder Client Components. Beispiel für eine Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

In Vue-Komponenten, mit `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Der Hook gibt einen Svelte-Store zurück. In Svelte-Komponenten, mit `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

In Preact-Komponenten, mit `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

In SolidJS-Komponenten, mit `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

In Angular-Komponenten, mit `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Mit `vanilla-intlayer` abonnieren Sie Inhaltsänderungen:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Häufig gestellte Fragen

<FAQ>

<Question title="Was passiert in Intlayer, wenn für eine Locale eine Übersetzung fehlt?">

TypeScript meldet einen Fehler für jede fehlende erforderliche Locale. Standardmäßig ist jede Locale in `locales` erforderlich, und Sie können die Liste mit `requiredLocales` einschränken oder die Prüfung mit `strictMode` lockern. Zur Laufzeit fällt Intlayer auf die Default-Locale zurück, der Nutzer sieht also weiterhin Inhalte. Siehe die [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

</Question>

<Question title="Kann die Funktion `t()` von Intlayer Objekte und Arrays übersetzen, nicht nur Strings?">

Ja. Jede Locale eines `t()`-Nodes kann einen String, ein Objekt, ein Array oder einen anderen Content-Node wie `plural()` oder `gender()` enthalten. Halten Sie in jeder Locale dieselbe Form ein, damit der in Ihrer Komponente gelesene Wert typisiert bleibt. Bei teilweise übersetzten Objekten ergänzt Intlayer die fehlenden Keys aus der Fallback-Locale.

</Question>

<Question title="Wie gehe ich in Intlayer mit regionalen Varianten wie `en-GB` oder `fr-CA` um?">

Deklarieren Sie die regionale Locale in `locales` und fügen Sie dann ihren Key zu `t()` hinzu. Intlayer sucht zuerst die exakte Locale (`en-GB`), dann die Basissprache (`en`), dann die Default-Locale. Bei Objektinhalten kann ein regionaler Eintrag nur die abweichenden Keys aufführen, die übrigen kommen aus `en`. Ist die Variante eine erforderliche Locale, erwartet TypeScript weiterhin ihren Key.

</Question>

</FAQ>
