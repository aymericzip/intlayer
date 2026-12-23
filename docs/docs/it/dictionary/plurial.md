---
createdAt: 2026-05-04
updatedAt: 2026-12-22
priority: 8
title: "Contenuti plurali: regole di plurale CLDR"
description: "Dichiara plurali adatti a ogni locale in Intlayer con le categorie CLDR (zero, one, two, few, many, other), risolte a partire da un numero."
keywords:
  - Plurale
  - Pluralizzazione
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Gli esempi JSON usano la chiave `$plural`, che sostituisce `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Contenuto Plurale / Il plurale in Intlayer

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Come funziona il plurale

In Intlayer, il contenuto plurale si ottiene tramite la funzione `plural`, che associa le categorie di plurale CLDR, `zero`, `one`, `two`, `few`, `many`, `other`, al contenuto corrispondente. La categoria corretta viene selezionata automaticamente in base alla locale attiva e a un valore di conteggio, utilizzando l'API [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) integrata nella piattaforma.

A differenza di [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md), che seleziona il contenuto in base a intervalli numerici definiti da te, `plural` delega la selezione alle regole CLDR. È questo che lo rende scalabile per lingue con regole di pluralizzazione complesse, come il russo, il polacco, l'arabo o il gallese, senza dover scrivere a mano logica basata sul modulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)

## Quando usare `plural` vs `enu`

| Caso d'uso                                                               | Helper   |
| ------------------------------------------------------------------------ | -------- |
| Forme plurali grammaticali dipendenti dalla lingua (una mela / due mele) | `plural` |
| Intervalli numerici personalizzati (`<5`, `>=10`) o categorie non-CLDR   | `enu`    |

Se il tuo target è solo l'inglese (che ha solo `one` / `other`), entrambi funzionano. Per qualsiasi lingua con distinzioni `few` / `many` / `two`, preferisci `plural`.

## Configurazione del contenuto plurale

Per configurare il contenuto plurale nel tuo progetto Intlayer, crea un modulo di contenuto che utilizzi l'helper `plural`. La categoria `other` è obbligatoria e viene utilizzata come fallback quando una locale non definisce una categoria più specifica.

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
      it: plural({
        one: "{{count}} posizione aperta",
        other: "{{count}} posizioni aperte",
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
        "it": {
          "$plural": {
            "one": "{{count}} posizione aperta",
            "other": "{{count}} posizioni aperte"
          }
        }
      }
    }
  }
}
```

> Nei file `.content.json` e `.content.yaml`, la chiave `$plural` dichiara un nodo plurale, come fa `plural()` in TypeScript. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

> Le categorie supportate sono `zero`, `one`, `two`, `few`, `many`, `other`. Devi solo dichiarare le categorie utilizzate dalla tua lingua di destinazione, Intlayer torna a `other` quando nessuna categoria specifica corrisponde.
>
> Il segnaposto `{{count}}` viene sostituito automaticamente con il conteggio passato in fase di esecuzione. Puoi includere anche altri segnaposto (vedi [Segnaposto personalizzati](#custom-placeholders) sotto).

## Utilizzo del contenuto plurale con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Per utilizzare il contenuto plurale all'interno di un componente React, recuperalo tramite l'hook `useIntlayer` e chiamalo con un conteggio. La locale attiva e il conteggio vengono combinati per scegliere la categoria CLDR corrispondente.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* In inglese:                                   */}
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
  <Tab label="Next.js" value="nextjs">

Per utilizzare contenuto plurale nei Next.js Client Components, recuperalo tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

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

Per utilizzare contenuti plurali nei componenti Vue, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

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

Per utilizzare contenuti plurali nei componenti Svelte, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Lo store è accessibile con `$`. Ecco un esempio:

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

Per utilizzare contenuti plurali nei componenti Preact, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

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
  <Tab label="Solid" value="solid">

Per utilizzare contenuti plurali nei componenti SolidJS, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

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

Per utilizzare contenuti plurali nei componenti Angular, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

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

Puoi chiamare la funzione restituita in due modi equivalenti:

Per utilizzare contenuti plurali con `vanilla-intlayer`, recuperali tramite l'hook `useIntlayer` e chiamalo con un conteggio. Ecco un esempio:

```tsx
totalOpenings(21); // abbreviato: solo conteggio
totalOpenings({ count: 21 }); // forma esplicita
```

  </Tab>
</Tabs>

## Segnaposto personalizzati

Le stringhe plurali possono includere segnaposto diversi da `{{count}}`. Passali sotto forma di oggetto insieme a `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, hai {{count}} nuovo messaggio",
      other: "{{name}}, hai {{count}} nuovi messaggi",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, hai 1 nuovo messaggio"

summary({ count: 7, name: "Alice" });
// → "Alice, hai 7 nuovi messaggi"
```

## Categorie CLDR a colpo d'occhio

Lingue diverse utilizzano diversi sottoinsiemi delle categorie CLDR. Alcuni casi comuni:

| Lingua              | Categorie utilizzate                         |
| ------------------- | -------------------------------------------- |
| Inglese (`en`)      | `one`, `other`                               |
| Francese (`fr`)     | `one`, `many`, `other`                       |
| Russo (`ru`)        | `one`, `few`, `many`, `other`                |
| Polacco (`pl`)      | `one`, `few`, `many`, `other`                |
| Arabo (`ar`)        | `zero`, `one`, `two`, `few`, `many`, `other` |
| Giapponese / Cinese | solo `other`                                 |

Non è necessario memorizzarlo, dichiara le categorie per le quali hai traduzioni e Intlayer tornerà a `other` quando necessario.

## Limitazione

A differenza di altri nodi, il nodo `plural` non può ancora essere nidificato con nodi figli.

Esempio:

Valido:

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

Non valido:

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

## Risorse aggiuntive

Per informazioni più dettagliate sulla configurazione e l'utilizzo, fare riferimento alle seguenti risorse:

- [Documentazione sull'enumerazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)
- [Documentazione sull'inserimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [Documentazione della CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)

Queste risorse offrono ulteriori approfondimenti sulla configurazione e l'utilizzo di Intlayer in vari ambienti e framework.
