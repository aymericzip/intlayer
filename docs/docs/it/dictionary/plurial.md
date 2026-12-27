---
createdAt: 2026-05-04
updatedAt: 2026-12-26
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

La funzione `plural` associa contenuti alle categorie CLDR (`zero`, `one`, `two`, `few`, `many`, `other`). Intlayer sceglie la categoria in base alla locale attiva e a un conteggio, tramite [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

A differenza di [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md), che seleziona il contenuto in base a intervalli numerici definiti da te, `plural` delega la selezione alle regole CLDR. È questo che lo rende scalabile per lingue con regole di pluralizzazione complesse, come il russo, il polacco, l'arabo o il gallese, senza dover scrivere a mano logica basata sul modulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)

## Quando usare `plural` vs `enu`

| Caso d'uso                                                               | Helper   |
| ------------------------------------------------------------------------ | -------- |
| Forme plurali grammaticali dipendenti dalla lingua (una mela / due mele) | `plural` |
| Intervalli numerici personalizzati (`<5`, `>=10`) o categorie non-CLDR   | `enu`    |

Se il tuo target è solo l'inglese (che ha solo `one` / `other`), entrambi funzionano. Per qualsiasi lingua con distinzioni `few` / `many` / `two`, preferisci `plural`.

## Configurazione del contenuto plurale

Dichiara le categorie con `plural`. `other` è obbligatoria: è il fallback per ogni categoria omessa.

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Allo store si accede con `$`. Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

Chiama il nodo restituito da `useIntlayer` con un conteggio:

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

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Chiama il nodo restituito da `useIntlayer` con un conteggio:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Puoi chiamare la funzione restituita in due modi equivalenti:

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

`plural` non può ancora racchiudere altri nodi: metti `t()` attorno a `plural()`, non al suo interno.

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

## Domande frequenti

<FAQ>

<Question title="Come mostro un messaggio 'No items' quando il conteggio è zero con `plural()`?">

Aggiungi una chiave di conteggio esatto, `'=0'`. Intlayer controlla i conteggi esatti prima della categoria CLDR, quindi funziona in ogni lingua:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

La categoria `zero` è diversa: si applica solo nelle lingue le cui regole CLDR la definiscono, come l'arabo. In inglese, 0 ricade in `other`.

</Question>

<Question title="Il `plural()` di Intlayer gestisce gli ordinali come 1st, 2nd e 3rd?">

No. `plural()` usa le regole cardinali, che rispondono a "quanti". Per gli ordinali, ottieni la categoria con `new Intl.PluralRules(locale, { type: "ordinal" })` di JavaScript e passala a un [nodo `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/select.md) con i casi `one`, `two`, `few` e `other`. In inglese, questo gestisce correttamente anche 11th, 12th e 13th.

</Question>

<Question title="Devo dichiarare tutte le categorie plurali CLDR per ogni lingua?">

No. Il tipo di `plural()` richiede solo `other`. Aggiungi le categorie usate dalla grammatica di ogni locale, per esempio `one` e `other` in inglese, oppure `one`, `few`, `many` e `other` in polacco. Una categoria mancante ripiega su `other`, quindi controlla le lingue con più forme: lì il testo di fallback potrebbe essere grammaticalmente sbagliato.

</Question>

</FAQ>

## Risorse aggiuntive

- [Documentazione sull'enumerazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/enumeration.md)
- [Documentazione sull'inserimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/insertion.md)
- [Documentazione della CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
