---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flag: flag tipizzati che attivi dal CMS, senza rebuild"
description: "Dichiara feature flag booleani e string tipizzati in intlayer.config.ts, leggili con useFlag in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit o vanilla JS e modificali dal CMS di Intlayer senza rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-17
    changes: "Aggiunto useFlag per Next.js, Vue, Svelte, Solid, Preact, Angular, Lit e vanilla JS; valori scritti in un modulo JS; flags.json contiene solo i valori che imposti"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Cronologia iniziale"
author: aymericzip
---

# Feature flag di Intlayer

I feature flag ti permettono di attivare o disattivare una funzionalità, o di scegliere una variante, senza modificare il codice. Dichiari ogni flag in `intlayer.config.ts`, lo leggi con `useFlag` e lo modifichi dal [CMS di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_CMS.md). Le app in esecuzione ricevono il nuovo valore in pochi secondi tramite [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

> I feature flag sono in anteprima: la loro API può ancora cambiare.

## Indice

<TOC />

## Perché usare i feature flag di Intlayer?

<AccordionGroup>
<Accordion header="Tipizzati dalla tua configurazione">

Un flag booleano restituisce un `boolean`. Un flag string restituisce l'unione dei suoi valori dichiarati, quindi `useFlag("pricing-layout")` ha il tipo `"grid" | "list"`. Una chiave o un valore scritti male falliscono in fase di compilazione.

</Accordion>
<Accordion header="Modificati senza rebuild">

Cambia un valore nel CMS e ogni app avviata con `intlayer live` lo applica in pochi secondi. Usalo per rilasciare una funzionalità o per disattivarne una difettosa in produzione.

</Accordion>
<Accordion header="Funzionano senza il CMS">

I valori vivono in un file JSON del tuo progetto. Senza chiave di accesso, modifica quel file e la tua app lo legge. Il CMS aggiunge solo la modifica da remoto e gli aggiornamenti live.

</Accordion>
</AccordionGroup>

## Configurazione

<Steps>
<Step number={1} title="Dichiara i tuoi flag">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Riavvia il tuo server di sviluppo, oppure esegui `npx intlayer build`. Intlayer genera i tipi dei flag e crea un `.intlayer/flag/flags.json` vuoto, dove puoi sovrascrivere un valore in locale.

</Step>
<Step number={2} title="Leggi un flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Chiama `useFlag` in un contesto di injection: un inizializzatore di campo o il costruttore.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

In una island, usa il `useFlag` del suo framework.

  </Tab>
</Tabs>

I componenti che usano `useFlag` vengono renderizzati di nuovo quando il valore cambia.

</Step>
<Step number={3} title="Invia i flag al CMS">

Crea una chiave di accesso nel [CMS di Intlayer](https://app.intlayer.org/projects#access-keys) (le nuove chiavi possono leggere e scrivere i flag per impostazione predefinita), aggiungila al tuo `.env`, poi invia la configurazione:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

I flag compaiono nella pagina **Feature flags** del CMS, con il loro valore predefinito. Ogni ambiente del CMS ha i propri valori.

</Step>
<Step number={4} title="Applica le modifiche in tempo reale">

Attiva Live Sync, poi avvia la tua app accanto a `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Cambia un flag nel CMS: la pagina si aggiorna senza ricaricare.

`intlayer live 3000:4143` serve la tua app sulla porta `3000` e le route live sotto `/_intlayer`. Vedi [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) per Next.js e altri server.

</Step>
</Steps>

## Dichiarare i flag

Ogni chiave di `flags` è un flag. Le chiavi usano lettere, cifre, `.`, `_` e `-`, fino a 100 caratteri.

| Campo         | Tipo                    | Descrizione                                                                                               |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obbligatorio.                                                                                             |
| `values`      | `string[]`              | Obbligatorio per un flag `string`: i valori che può assumere, almeno uno, senza duplicati.                |
| `default`     | `boolean \| string`     | Valore usato finché qualcuno non lo cambia. Per impostazione predefinita `false`, o il primo di `values`. |
| `description` | `string`                | Mostrata nel CMS.                                                                                         |

Un flag string accetta solo i suoi valori dichiarati: il testo libero non è supportato, quindi ogni valore gestito dal tuo codice è noto in anticipo.

## Leggere i flag

Fuori da un componente (server components, loader, middleware, route API, pagine Astro, script Node), leggi il valore corrente con `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Ogni pacchetto di framework riesporta `getFlag`, `getFlags` e `subscribeFlags`. `subscribeFlags` ti richiama a ogni modifica.

## Da dove arrivano i valori

Intlayer sceglie il primo valore valido, in questo ordine:

1. Il valore del CMS per l'ambiente, mentre `intlayer live` è in esecuzione con una chiave di accesso. Resta in memoria.
2. `.intlayer/flag/flags.json`, che puoi modificare a mano.
3. Il `default` della dichiarazione.

`flags.json` contiene solo i valori che imposti. Intlayer non vi scrive mai un valore, quindi un `default` modificato in `intlayer.config.ts` si applica a ogni flag che il file non imposta. Rimuovi una chiave dal file per tornare al valore predefinito:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build` legge solo il file e i valori predefiniti. Un valore che non corrisponde alla sua dichiarazione (un errore di battitura nel JSON, un valore string rimosso) viene ignorato con un avviso nel terminale, e si applica il valore predefinito. Il file stesso resta come lo hai scritto.

Fai il commit di `flags.json` se il tuo team deve condividere gli stessi valori locali, oppure ignoralo perché ogni sviluppatore tenga i propri. `npx intlayer build --clean` lo mantiene.

## In produzione

Al momento del build, Intlayer scrive i valori in `.intlayer/main/flags.mjs`, un semplice modulo JavaScript incluso nella tua app. `flags.json` non viene mai importato, e l'app distribuita non ha bisogno della cartella `.intlayer`.

> Mantieni `.intlayer` intatta finché la tua app non è stata costruita: il bundler risolve i flag attraverso di essa. Non eliminarla e non escluderla dal contesto di build (`.dockerignore`, cache della CI) tra `intlayer build` e il build della tua app.

Un'app impacchettata mantiene i valori del suo build. Per cambiare i flag senza rebuild, eseguila con `intlayer live` e Live Sync attivo ([passo 4](#configurazione)):

- **I browser** ascoltano `intlayer live` e aggiornano le pagine aperte.
- **Il tuo server** (rendering sul server, route API) aggiorna i valori in background, al massimo una volta al secondo.
- **Un semplice server Node** (senza bundler) legge i valori generati in `.intlayer/main`: distribuisci quella cartella insieme ad esso.

In modalità proxy (`intlayer live 3000:4143`), la tua app e Live Sync condividono una sola porta: non servono sottodomini né route aggiuntive. Vedi [Distribuire Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md#distribuire-live-sync).

## Modificare i flag dal CMS

La pagina **Feature flags** del CMS elenca i flag dell'ambiente selezionato. Cambia ambiente dalla barra in alto.

- Un interruttore cambia un flag booleano, un elenco cambia un flag string.
- Una modifica in produzione chiede prima una conferma.
- **Ripristina il valore predefinito** compare quando un valore differisce dal suo valore predefinito.
- Un flag rimosso da `intlayer.config.ts` passa in **Non più dichiarati**. La tua app lo ignora. Eliminalo quando nessun branch lo usa più.

Gli admin e i membri del progetto possono modificare i flag. I reviewer possono solo vederli.

## FAQ

<FAQ>

<Question title="Ho bisogno del CMS di Intlayer?">

No. Senza chiave di accesso, modifica `.intlayer/flag/flags.json` e la tua app lo legge. Con Live Sync attivo e `npx intlayer live` in esecuzione, modificare il file aggiorna anche le pagine aperte.

</Question>
<Question title="Posso mirare a un utente, a un locale o a una percentuale di visitatori?">

Non ancora. Un flag ha un solo valore per ambiente. Regole di targeting e rilasci progressivi sono previsti.

</Question>
<Question title="Una modifica a un flag si applica a un'app già distribuita?">

Sì, se l'app è in esecuzione con `intlayer live` e Live Sync è attivo: sia le pagine aperte sia il rendering sul server seguono la modifica. Un'app avviata senza di esso mantiene i valori del suo build fino al build successivo. Vedi [In produzione](#in-produzione).

</Question>
<Question title="I flag appesantiscono il mio bundle?">

Appena. I valori sono un piccolo oggetto scritto in un modulo generato. La connessione live si apre solo quando un componente legge un flag e Live Sync è attivo.

</Question>
<Question title="Cosa succede con il rendering sul server?">

I componenti vengono renderizzati senza mismatch di hydration. Con Next.js, il server renderizza i valori live e li invia con l'HTML. Con gli altri framework, i componenti renderizzano i valori del build sul server e durante l'hydration, poi mostrano i valori live. `getFlag` fuori dai componenti restituisce sempre il valore live.

</Question>

</FAQ>
