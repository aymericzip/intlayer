---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Contenuti in base al genere in Intlayer"
description: "Adatta i messaggi al genere del lettore con il nodo gender() di Intlayer: varianti maschile, femminile e predefinita in un unico punto."
keywords:
  - Contenuto Basato sul Genere
  - Rendering Dinamico
  - Documentazione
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
    changes: "Gli esempi JSON usano la chiave `$gender`, che sostituisce `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Introduzione del contenuto basato sul genere"
author: aymericzip
---

# Contenuto Basato sul Genere / Genere in Intlayer

## Come Funziona il Genere

La funzione `gender()` associa valori di genere (`male`, `female`) a contenuti. Con React Intlayer o Next Intlayer, il genere passato a runtime seleziona il contenuto corrispondente.

## Configurare il Contenuto Basato sul Genere

Dichiara le varianti di genere in un file di contenuto:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "il mio contenuto per utenti maschi",
      female: "il mio contenuto per utenti femmine",
      fallback: "il mio contenuto quando il genere non è specificato", // Opzionale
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
        "male": "il mio contenuto per utenti maschi",
        "female": "il mio contenuto per utenti femmine",
        "fallback": "il mio contenuto quando il genere non è specificato", // Opzionale
      },
    },
  },
}
```

> Nei file `.content.json` e `.content.yaml`, la chiave `$gender` dichiara un nodo di genere, come fa `gender()` in TypeScript. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

> Senza `fallback`, viene usata l'ultima chiave dichiarata quando il genere manca o è sconosciuto.

## Utilizzo del Contenuto Basato sul Genere con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Chiama il nodo restituito da `useIntlayer` (da `react-intlayer`) con un genere:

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

In un Client Component, leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer` e accedi allo store con `$`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Con `vanilla-intlayer`, leggilo con `useIntlayer`:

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

## Domande frequenti

<FAQ>

<Question title="Come gestisco un genere non binario o sconosciuto in Intlayer?">

Il nodo `gender()` conosce `male`, `female` e `fallback`. Scrivi in `fallback` una frase neutra rispetto al genere, che viene usata quando il genere manca o è sconosciuto. Se il tuo prodotto memorizza più valori e ognuno richiede il proprio testo, usa un [nodo `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md), che accetta qualsiasi caso stringa.

</Question>

<Question title="Come traduco messaggi con il genere in francese, spagnolo e altre lingue?">

Metti `t()` dentro ogni caso di genere. Le lingue che non flettono la frase ripetono lo stesso testo:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Posso combinare il genere e una variabile come il nome dell'utente?">

Sì. Dichiara ogni caso con [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md), per esempio `female: insert("{{name}} updated her profile")`. Nel componente, seleziona prima il genere, poi passa i valori: `profileUpdate("female")({ name: "Alice" })`. Puoi anche racchiudere `t()` dentro `insert()` per tradurre ogni caso.

</Question>

</FAQ>

## Risorse Aggiuntive

- [Documentazione Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
