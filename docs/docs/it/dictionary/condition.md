---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Contenuti condizionali in Intlayer"
description: "Mostra contenuti diversi in base a una condizione booleana con il nodo cond() di Intlayer, dichiarato una volta e risolto al rendering."
keywords:
  - Contenuto Condizionale
  - Rendering dinamico
  - Documentazione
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
    changes: "Gli esempi JSON usano la chiave `$cond`, che sostituisce `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Cronologia iniziale"
author: aymericzip
---

# Contenuto Condizionale / Condizione in Intlayer

## Come Funziona la Condizione

La funzione `cond()` associa una condizione (di solito un booleano) a contenuti. Con React Intlayer o Next Intlayer, il valore passato a runtime seleziona il contenuto corrispondente.

## Configurazione del Contenuto Condizionale

Dichiara le condizioni in un file di contenuto:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "il mio contenuto quando è vero",
      false: "il mio contenuto quando è falso",
      fallback: "il mio contenuto quando la condizione fallisce", // Opzionale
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
        "true": "il mio contenuto quando è vero",
        "false": "il mio contenuto quando è falso",
        "fallback": "il mio contenuto quando la condizione fallisce", // Opzionale
      },
    },
  },
}
```

> Nei file `.content.json` e `.content.yaml`, la chiave `$cond` dichiara una condizione, come fa `cond()` in TypeScript. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

> Senza `fallback`, viene usata l'ultima chiave dichiarata quando la condizione non corrisponde.

## Utilizzo del Contenuto Condizionale con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Chiama il nodo restituito da `useIntlayer` (da `react-intlayer`) con una condizione:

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

In un Client Component, leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer` e accedi allo store con `$`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Con `vanilla-intlayer`, leggilo con `useIntlayer`:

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

## Domande frequenti

<FAQ>

<Question title="Come traduco un messaggio condizionale, come connesso o disconnesso, in React?">

Usa `t()` dentro ogni ramo di `cond()`, poi passa il booleano dal tuo componente:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` restituisce il testo corrispondente nella locale corrente.

</Question>

<Question title="Qual è la differenza tra `cond()`, `enu()` e `select()` in Intlayer?">

La differenza è il valore che passi. `cond()` accetta un booleano, `enu()` accetta un numero e confronta valori esatti o intervalli, e `select()` accetta una stringa, come uno stato o un ruolo. Per le varianti maschile e femminile esiste anche `gender()`. Vedi [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md) e [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md).

</Question>

<Question title="Posso passare un oggetto o una variabile utente a `cond()`?">

`cond()` si aspetta un booleano, quindi converti prima il valore: `myCondition(Boolean(user))` oppure `myCondition(items.length > 0)`. Così il test resta nel codice dell'applicazione e i due testi nel file di contenuto. Quando gli stati sono più di due, come caricamento, vuoto e pronto, `select()` è più adatto di condizioni nidificate.

</Question>

</FAQ>

## Risorse Aggiuntive

- [Documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
