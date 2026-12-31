---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "Test A/B: sperimenta sui contenuti con i feature flag"
description: "Esegui test A/B sui tuoi contenuti con Intlayer: dichiara un esperimento in intlayer.config.ts e servi una variante di dizionario per braccio in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit o vanilla JS, senza sfarfallio né mismatch di hydration."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` di una regola usa per default la chiave del suo esperimento; i risultati contano ogni visitatore una volta"
author: aymericzip
---

# Test A/B con Intlayer

Con Intlayer, un esperimento è una regola di un [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md): il flag suddivide i visitatori in bracci, e ogni braccio può servire la propria variante di un dizionario. I tuoi componenti continuano a leggere i contenuti come sempre.

> I test A/B sono in preview: la loro API può ancora cambiare.

## Indice

<TOC />

## Come funziona

<AccordionGroup>
<Accordion header="Assegnato nel browser, senza richieste">

Ogni visitatore riceve un id anonimo, salvato nel cookie `INTLAYER_VISITOR`. Il braccio viene calcolato da questo id e dal nome dell'esperimento: nessuna chiamata al server, nessun dato salvato per esperimento e lo stesso braccio a ogni visita. Analytics invia questo id con le esposizioni e gli obiettivi, così ogni visitatore conta una sola volta. Il backend ne memorizza solo l'hash SHA-256.

</Accordion>
<Accordion header="Tipizzato e tradotto">

I bracci sono valori di un flag tipizzato, quindi un braccio scritto male fallisce il type check del codice, e la validazione della configurazione segnala un valore di regola assente da `values`. Ogni braccio può essere una variante di dizionario, tradotta in ogni locale come il resto dei contenuti.

</Accordion>
<Accordion header="A costo zero se non lo usi">

Un progetto senza esperimenti non include nulla di questo codice nel bundle. Un esperimento aggiunge circa 2 KB gzip.

</Accordion>
</AccordionGroup>

## Configurazione

<Steps>
<Step number={1} title="Dichiara l'esperimento">

Dichiara un flag di tipo string i cui valori sono i tuoi bracci, poi un esperimento su di esso. `dictionaries` e `database` elencano i dizionari e le tabelle la cui variante segue il flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... altre impostazioni di configurazione
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // dizionari che seguono il flag
      database: ["blog"], // tabelle del database che seguono il flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Il primo braccio è il controllo. Senza `weight`, i bracci si dividono i visitatori in parti uguali.

I risultati sono riportati con la chiave dell'esperimento (`cta-copy`). Imposta `experiment` sulla regola per usare un altro nome, per esempio per condividere la stessa suddivisione tra più flag.

</Step>
<Step number={2} title="Scrivi una variante per braccio">

La voce predefinita serve il braccio `"default"`. Ogni altro braccio legge la variante che porta il nome del suo valore.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      it: "Inizia la prova gratuita",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      it: "Restano solo 3 posti, inizia ora",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Vedi [Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) per sapere come si dichiarano le varianti.

Le tabelle elencate in `database` funzionano allo stesso modo: `db.<table>.get()` e `list()` restituiscono la variante del record che porta il nome del braccio, oppure il record di base per `"default"`. Una `variant` passata alla chiamata ha sempre la precedenza.

</Step>
<Step number={3} title="Leggi il contenuto">

Nei tuoi componenti non cambia nulla: ogni visitatore riceve la variante del proprio braccio.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Lo stesso vale per tutti i package dei framework, inclusi Next.js, Solid, Preact, Angular, Lit e vanilla JS.

</Step>
</Steps>

## Testare il codice invece dei contenuti

Quando i bracci cambiano un comportamento e non un testo, ometti `dictionaries` e leggi il flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Vedi [Leggere i flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md#leggere-i-flag) per ogni framework.

## Scegliere chi partecipa

| Campo        | Effetto                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Percentuale di visitatori che partecipano (100 per impostazione predefinita). Gli altri ricevono il valore dell'ambiente. |
| `arms`       | I valori da confrontare, ciascuno con un `weight` opzionale. `[{ weight: 1 }, { weight: 3 }]` ripartisce 25 % / 75 %.     |
| `when`       | Limita l'esperimento ad alcuni `locales`, `countries`, `urlPatterns` o `devices`.                                         |

Questi campi appartengono a una regola di tipo `experiment`, nelle `rules` dell'esperimento:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % dei visitatori mobile in Francia
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Le regole si applicano in ordine: una regola `target` o `rollout` posta prima esclude i suoi visitatori dal test. Vedi [Targeting ed esperimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md#targeting-ed-esperimenti) per tutte le regole.

## Verificare ogni braccio

Forza un braccio con l'URL. Resta forzato per il resto della visita:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Separa più flag con una virgola: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

L'[estensione del browser Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/chrome_extension.md#test-a/b) elenca i bracci dei tuoi esperimenti e ne forza uno con un clic.

## Misurare i risultati

Con [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md) ogni visualizzazione di pagina registra il braccio servito al visitatore. Chiama `track()` nel punto in cui il visitatore raggiunge l'obiettivo:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

I risultati contano visitatori, non pagine viste: un visitatore che vede cinque pagine o clicca due volte conta una sola volta. Un obiettivo conta per ogni esperimento in cui il visitatore è entrato prima di raggiungerlo, su qualsiasi pagina. I bracci forzati e i visitatori esterni all'esperimento sono esclusi. I risultati compaiono nella pagina dell'esperimento della dashboard.

<StudioView page="experiments" />

Per usare un altro strumento di analytics, leggi il braccio con `getFlagDecision` e invialo con i tuoi eventi:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Un visitatore esterno all'esperimento non ha il campo `experiment`, un braccio forzato ha `isForced: true`: escludi entrambi dai risultati.

## Modificare un esperimento in corso

Un visitatore mantiene il proprio braccio finché l'esperimento mantiene il nome, i bracci e i relativi pesi.

- **Aumentare `allocation`** mantiene i visitatori già nell'esperimento e ne aggiunge di nuovi.
- **Cambiare i pesi** sposta alcuni visitatori in un altro braccio.
- **Rinominare `experiment`** riassegna tutti i bracci: fallo solo per ripartire da zero.
- **Due flag con lo stesso nome di `experiment`** e gli stessi bracci mettono il visitatore nello stesso braccio per entrambi. Usalo per testare una modifica che coinvolge più flag.

Gli esperimenti dichiarati in `intlayer.config.ts` cambiano con un rebuild. Quelli avviati dalla dashboard arrivano alla tua app tramite [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) senza rebuild, e il prossimo `intlayer build` con una chiave di accesso li include.

Per ripartire da zero, un admin del progetto può fare clic su **Elimina i dati** in fondo alla scheda **Impostazioni**. I partecipanti e le conversioni vengono eliminati in ogni ambiente in cui è usata la chiave dell'esperimento. L'operazione non può essere annullata.

## Concludere un esperimento

1. Imposta il `default` del flag sul valore vincente (un valore impostato in Studio o in `flags.json` lo sovrascrive: aggiornalo anche lì). Tutti i visitatori esterni al test lo ricevono.
2. Rimuovi l'esperimento da `experiments`. Ora tutti i visitatori ricevono il vincitore.
3. Dopo il deploy, sposta il contenuto vincente nella voce predefinita del dizionario, elimina le altre varianti e poi rimuovi il flag.

## Rendering lato server

Il server non conosce ancora il visitatore. Renderizza il valore dell'ambiente, il browser esegue l'hydration con lo stesso output e il braccio del visitatore si applica subito dopo. Una single-page app mostra il braccio giusto fin dal primo render.

Per leggere il braccio del visitatore sul server (`getFlag`, server components), indica a Intlayer chi ha inviato la richiesta. I client components continuano a renderizzare il valore dell'ambiente fino all'hydration. Vedi [Rendering lato server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md#rendering-lato-server).

## FAQ

<FAQ>

<Question title="Un visitatore vede il controllo prima del proprio braccio?">

In una single-page app no: il braccio è noto prima del primo render. Con il rendering lato server, i client components renderizzano il valore dell'ambiente fino all'hydration. Le letture sul server ottengono il braccio del visitatore quando indichi il visitatore con `setFlagContextResolver`.

</Question>
<Question title="Cosa succede quando i cookie vengono cancellati?">

Il visitatore riceve un nuovo id, quindi può finire in un altro braccio. Lo stesso vale tra browser e dispositivi diversi.

</Question>
<Question title="Posso eseguire più esperimenti contemporaneamente?">

Sì. Ogni esperimento suddivide i visitatori per conto proprio, quindi il braccio di un esperimento non dice nulla su quello di un altro.

</Question>
<Question title="Posso avviare o fermare un esperimento dal Studio?">

Sì, dalla pagina **Test A/B** della dashboard. La tua app riceve la modifica tramite [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) (`intlayer live`), senza rebuild. Un esperimento della dashboard si applica prima delle regole di `intlayer.config.ts`. Senza `intlayer live`, il prossimo `intlayer build` con una chiave di accesso lo applica.

</Question>
<Question title="Un obiettivo può essere una pagina invece di un clic?">

Sì. Nella dashboard, scegli un obiettivo di tipo **page** e indicane il percorso, ad esempio `/thank-you` o `/checkout/*`. Ogni visualizzazione di una pagina corrispondente conta per il braccio del visitatore, senza chiamare `track()`.

</Question>
<Question title="Come misuro un obiettivo?">

Chiama `track("goal")` da `useTracker()`. Intlayer lo conteggia per il braccio di ogni esperimento in corso a cui partecipa il visitatore. Vedi [Tracciare gli obiettivi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md#tracciare-gli-obiettivi).

</Question>

</FAQ>
