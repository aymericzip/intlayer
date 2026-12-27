---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Nesting: riutilizzare contenuti tra dizionari"
description: "Fai riferimento a un dizionario da un altro con il nodo nest() di Intlayer per riutilizzare contenuti condivisi senza duplicare le traduzioni."
keywords:
  - Nesting
  - Riutilizzo del contenuto
  - Documentazione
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
    changes: "Gli esempi JSON usano la chiave `$nest`, che sostituisce `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Cronologia iniziale"
author: aymericzip
---

# Annidamento / Riferimento a Contenuti Annidati

## Come Funziona l'Annidamento

La funzione `nest()` fa riferimento al contenuto di un altro dizionario tramite la sua chiave, senza duplicarlo.

## Configurazione del Nesting

Definisci il contenuto da riutilizzare, poi importalo in un altro file di contenuto con `nest()`.

### Dizionario di base

Il dizionario da riutilizzare:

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

### Riferimento con Nest

Referenzialo da un altro file di contenuto, per intero o per un singolo valore:

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Fa riferimento all'intero dizionario:
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Fa riferimento a un valore annidato specifico:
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

> Nei file `.content.json` e `.content.yaml`, `$nest` contiene la chiave del dizionario referenziato e l'attributo opzionale `$path` il percorso del valore. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

Il secondo argomento è un percorso opzionale verso un valore del contenuto referenziato. Senza, ottieni l'intero contenuto del dizionario.

## Configurazione dell'Annidamento

<Tabs group="framework">
  <Tab label="React" value="react">

Leggilo con `useIntlayer` di `react-intlayer`:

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

In un Client Component, leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer` e accedi allo store con `$`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Con `vanilla-intlayer`, leggilo con `useIntlayer`:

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

## Domande frequenti

<FAQ>

<Question title="Come riutilizzo la stessa traduzione in più dizionari?">

Dichiarala una volta in un dizionario condiviso, come `common`, poi richiamala con `nest("common", "buttons.save")` dove ti serve. Modifichi una sola stringa e tutti i dizionari che la annidano si aggiornano. Il riferimento funziona anche nei file JSON e YAML tramite `$nest`, quindi non dipende da un import TypeScript.

</Question>

<Question title="Una traduzione annidata segue la locale corrente?">

Sì. Un riferimento `nest()` viene risolto quando si legge il dizionario padre, con la stessa locale. Se `common.buttons.save` è dichiarato con `t()`, leggere il padre in francese restituisce la stringa francese, quindi non serve racchiudere la chiamata `nest()` in un altro `t()`.

</Question>

<Question title="Cosa succede se il path passato a `nest()` non esiste?">

Intlayer restituisce l'intero contenuto del dizionario referenziato al posto del valore mancante, quindi un path obsoleto non lancia errori. Se vedi un oggetto, o `[object Object]`, dove ti aspettavi una stringa, confronta il secondo argomento con le chiavi del dizionario di destinazione, usando i punti tra i livelli, come `subContent.contentNumber`.

</Question>

</FAQ>

## Risorse Aggiuntive

- [Documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
