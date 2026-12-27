---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Contenuti tradotti: la funzione t()"
description: "Dichiara le traduzioni per locale con la funzione t() di Intlayer, con una tipizzazione che segnala le locale mancanti in fase di build."
keywords:
  - Traduzione
  - Internazionalizzazione
  - Documentazione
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
    changes: "Gli esempi JSON usano la chiave `$t`, che sostituisce `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Cronologia iniziale"
author: aymericzip
---

# Traduzione

## Definizione delle Traduzioni

`t` dichiara contenuti in più lingue. TypeScript genera un errore se manca una traduzione.

Esempio:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application", // messaggio di benvenuto in inglese
      fr: "Bienvenue dans notre application", // messaggio di benvenuto in francese
      es: "Bienvenido a nuestra aplicación", // messaggio di benvenuto in spagnolo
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

> Nei file `.content.json` e `.content.yaml`, la chiave `$t` dichiara una traduzione, come fa `t()` in TypeScript. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

## Configurazione delle Locali

Definisci le lingue supportate in `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Utilizzo delle Traduzioni nei Componenti React

<Tabs group="framework">
  <Tab label="React" value="react">

Nei componenti React, con `react-intlayer`:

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

Il componente mostra la traduzione della località corrente.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Con `next-intlayer`, nei React Server Components o nei Client Components. Esempio di Client Component:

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

Nei componenti Vue, con `vue-intlayer`:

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

L'hook restituisce uno store Svelte. Nei componenti Svelte, con `svelte-intlayer`:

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

Nei componenti Preact, con `preact-intlayer`:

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

Nei componenti SolidJS, con `solid-intlayer`:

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

Nei componenti Angular, con `angular-intlayer`:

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

Con `vanilla-intlayer`, iscriviti alle modifiche del contenuto:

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

## Domande frequenti

<FAQ>

<Question title="Cosa succede se in Intlayer manca una traduzione per una locale?">

TypeScript segnala un errore per ogni locale obbligatoria mancante. Di default, tutte le locale in `locales` sono obbligatorie, e puoi restringere la lista con `requiredLocales` o allentare il controllo con `strictMode`. A runtime, Intlayer ripiega sulla locale predefinita, quindi l'utente vede comunque il contenuto. Vedi la [documentazione della configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

</Question>

<Question title="La funzione `t()` di Intlayer può tradurre oggetti e array, non solo stringhe?">

Sì. Ogni locale di un nodo `t()` può contenere una stringa, un oggetto, un array o un altro nodo di contenuto come `plural()` o `gender()`. Mantieni la stessa forma in ogni locale, così il valore letto nel componente resta tipizzato. Per gli oggetti tradotti solo in parte, Intlayer compila le chiavi mancanti dalla locale di fallback.

</Question>

<Question title="Come gestisco varianti regionali come `en-GB` o `fr-CA` in Intlayer?">

Dichiara la locale regionale in `locales`, poi aggiungi la sua chiave a `t()`. Intlayer cerca prima la locale esatta (`en-GB`), poi la lingua base (`en`), poi la locale predefinita. Con un contenuto a oggetto, una voce regionale può elencare solo le chiavi che differiscono, e le altre arrivano da `en`. Se la variante è una locale obbligatoria, TypeScript si aspetta comunque la sua chiave.

</Question>

</FAQ>
