---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n e Nuxt i18n: la migliore libreria nel 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide e Intlayer a confronto per Vue 3 e Nuxt: dimensione del bundle, types delle chiavi e SSR, con i dati del benchmark."
keywords:
  - migliore libreria i18n per vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internazionalizzazione vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - confronto librerie i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Vue i18n e Nuxt i18n: come scegliere la migliore libreria nel 2027

"Vue i18n" è sia un termine generico sia il nome della libreria che quasi tutti installano. `vue-i18n` è un'ottima scelta di default, ma non è l'unica opzione, e le domande che dovrebbero guidare la scelta (SSR o no, quante pagine, chi scrive le traduzioni) vengono poste raramente prima di `npm install`.

Questa guida copre Vite + Vue 3 e Nuxt. I numeri provengono dal [benchmark per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md) eseguito il 5 dicembre 2026: la stessa app Vite + Vue con 10 pagine, costruita con ciascuna libreria.

- [Benchmark per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md)

## Risposta breve

Queste scelte di default coprono la maggior parte dei progetti Vue e Nuxt.

- **App Vite + Vue 3 con poche lingue**: `vue-i18n` in modalità Composition API, con `@intlify/unplugin-vue-i18n` per la build runtime-only. Ha l'ecosistema più ampio, e a questa scala basta il lazy loading di ogni lingua con `import()`.
- **App Nuxt che richiede route localizzate, `hreflang` e tag SEO**: `@nuxtjs/i18n`. Avvolge `vue-i18n` e gestisce routing, rilevamento della lingua e tag head senza scrivere codice.
- **Le vostre traduzioni arrivano in formato ICU da un TMS o da un'agenzia**: Tolgee legge ICU nativamente. `vue-i18n` usa una propria sintassi per i plurali e richiede un message compiler personalizzato per ICU.
- **Volete chiavi tipizzate senza mantenere uno schema**: Paraglide o Intlayer. Entrambi generano i types a partire dai contenuti.
- **I vostri contenuti vanno oltre le etichette della UI (markdown, link dentro le frasi) o vengono tradotti dall'AI**: Intlayer. I suoi nodi di contenuto accettano markdown e HTML, e `intlayer fill` traduce le lingue mancanti con la vostra API key.

## Indice

<TOC/>

## Sei domande a cui rispondere prima di confrontare le librerie

1. **SPA Vite + Vue 3 o Nuxt?** In una SPA il costo del catalogo è un problema di bundle JS. In Nuxt è anche un problema di payload HTML, perché i messaggi vengono serializzati nello stato SSR e idratati. Per questo motivo la maggior parte delle segnalazioni del tipo "vue-i18n è lento" proviene da app Nuxt.
2. **Chi scrive le traduzioni?** Sviluppatori, un TMS, un'agenzia che consegna strings ICU o una pipeline AI. `vue-i18n` usa una propria sintassi per i plurali separata da pipe, non ICU. Conta se le strings arrivano dall'esterno.
3. **Quante lingue e quante pagine?** Due lingue e cinque pagine possono inviare tutto. Dieci lingue e quaranta route no, e la strategia di caricamento diventa il costo principale.
4. **Avete bisogno di types sulle chiavi?** `t("cart.totl")` compila in `vue-i18n` a meno che non passiate un generic per lo schema dei messaggi, e quello schema entra in conflitto con i cataloghi caricati in modo lazy.
5. **Cosa contengono i contenuti?** Solo etichette della UI, oppure markdown, link dentro le frasi e blocchi per lingua. Con i contenuti ricchi un `t()` che restituisce una string diventa scomodo.
6. **La CSP è un vincolo?** La build di default di `vue-i18n` compila i messaggi nel browser con `new Function`. Le build runtime-only richiedono `@intlify/unplugin-vue-i18n` per precompilarli in fase di build.

Scrivete le risposte. Tutto ciò che segue fa riferimento a esse.

## Il panorama in un'immagine

L'ecosistema Vue conta meno librerie i18n di React, e provengono da ondate architetturali diverse.

![Storia delle librerie i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dizionari a runtime (dal 2015 al 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` è apparso nel 2015 ed è da allora la scelta di default. `@nuxt/i18n` lo avvolge con routing per lingua, tag SEO e lazy loading per lingua. I messaggi vengono compilati in funzioni di rendering, in fase di build se aggiungete l'unplugin, altrimenti nel browser.

</Accordion>
<Accordion header="Formati alternativi (2020): fluent-vue">

I file `.ftl` di Mozilla Fluent hanno portato una sintassi dei messaggi più leggibile, con varianti che tengono conto della grammatica. Nessun type sulle chiavi, e il plugin Vite carica tutte le lingue in ogni pagina.

</Accordion>
<Accordion header="Compilatore e contenuti co-locati (dal 2024 al 2026): Paraglide, Intlayer">

Paraglide genera una funzione per messaggio e lascia al bundler il tree-shaking del resto. Intlayer dichiara i contenuti per componente in file `.content.ts` e ne genera i types.

</Accordion>
</AccordionGroup>

La [storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md) approfondisce ogni ondata nel dettaglio.

- [Storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)

## La decisione che conta di più: dove vivono i contenuti e quando vengono caricati

Due scelte strutturali spiegano la maggior parte delle differenze di bundle tra le configurazioni:

- **Contenuti centralizzati o per componente.** Un unico `locales/en.json` per l'app, oppure una dichiarazione per componente.
- **Import statico o dinamico.** Tutto all'avvio, oppure la lingua attiva (e idealmente la route attiva) recuperata on demand.

Il grafico stima il payload per un'app teorica da 1 a 10 pagine, tradotta in 1-10 lingue, con circa 30 KB di testo per pagina.

![Leak teorico di contenuti per architettura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` supporta l'asse dinamico: `setLocaleMessage` dopo un `import()` significa smettere di inviare nove lingue che nessuno legge. Quello che non vi dà è l'asse delle pagine. Il catalogo di una lingua è un unico oggetto, e caricarlo significa caricare il testo di tutte le pagine. In una SPA nessuno se ne accorge. In Nuxt, con `@nuxtjs/i18n` e più di dieci pagine, ogni route si porta dietro le strings di tutte le altre route, due volte: nel chunk JS e nel payload SSR.

Il [benchmark per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md) lo misura come "leak da altre route" e "leak da altre lingue". Se la vostra risposta alla domanda 3 è stata "molte pagine", questa sezione pesa più di qualsiasi preferenza di API. L'articolo su [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md) analizza il lato manutenzione dello stesso compromesso.

- [Benchmark per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md)
- [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)

## I candidati

![Ecosistema delle librerie i18n per Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Libreria       | Modello dei contenuti                                              | Types delle chiavi               | Formato dei messaggi                        | Dimensione libreria (gzip) |
| :------------- | :----------------------------------------------------------------- | :------------------------------- | :------------------------------------------ | :------------------------- |
| Paraglide      | Funzioni di messaggio generate                                     | Generati                         | Proprietario                                | 59.2 KB                    |
| `fluent-vue`   | File `.ftl` (Mozilla Fluent)                                       | No                               | Fluent                                      | 29.5 KB                    |
| `vue-i18n`     | Cataloghi centralizzati per lingua, blocchi SFC `<i18n>` opzionali | Opzionali (generic dello schema) | Proprietario (plurali con pipe)             | 27.3 KB                    |
| `@nuxtjs/i18n` | Come `vue-i18n`, più routing e tag SEO                             | Come `vue-i18n`                  | Come `vue-i18n`                             | `vue-i18n` più il modulo   |
| `@tolgee/vue`  | Centralizzato, editing in contesto                                 | No                               | ICU                                         | 13.7 KB                    |
| `vue-intlayer` | `.content.ts` per componente                                       | Generati, attivi di default      | Intlayer (+ ICU, vue-i18n tramite `format`) | 5.3 KB                     |

La dimensione della libreria è il plugin più il composable in un componente vuoto, dopo bundling e minificazione. Leggete con cautela il dato di Paraglide: il suo codice viene generato nel vostro repository, quindi il confine tra libreria e contenuti non è lo stesso delle altre.

Versioni: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` non è incluso nel benchmark.

### Cosa scarica davvero una pagina

Da sola, la dimensione della libreria dice poco. Quello che gli utenti scaricano è la libreria più i contenuti della pagina. Nella stessa esecuzione, l'app senza i18n carica 43.4 KB di JavaScript per pagina (gzip).

- **`vue-i18n`**: 65.3 KB per pagina con namespace per route e caricamento dinamico, e 0% di contenuti di altre pagine o di altre lingue. Senza namespace, il 90% dei contenuti tradotti nel bundle di una pagina appartiene ad altre pagine.
- **`@tolgee/vue`**: 60.8 KB con caricamento dinamico. Le altre lingue scendono allo 0%, le altre pagine restano al 90%.
- **`fluent-vue`**: 174.0 KB con il setup di default, tutte le lingue e tutte le pagine in ogni bundle, la pagina più pesante dell'esecuzione.
- **Intlayer**: la sua build dinamica ha dato gli stessi valori di quella statica, 141.4 KB con tutte le pagine e le lingue nel bundle, in tutte e quattro le release testate da settembre. Il benchmark non ha ancora confermato la suddivisione per route su Vue, quindi misuratela sulla vostra app.
- **Paraglide**: esecuzione incompleta, nessun dato a livello di pagina.

Diverse app Vue sono state eseguite solo in parte, cosa che i [risultati grezzi](https://github.com/intlayer-org/benchmark-i18n/tree/main) segnalano per ogni metrica.

- [Risultati grezzi](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Attività dei commit

I commit mostrano quanto lavoro riceve ogni progetto. I monorepo contano ogni package che pubblicano, quindi leggete il numero come un segnale di attività, non di qualità.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Download npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

I download premiano le soluzioni più vecchie, non le migliori. Una libreria pubblicata anni fa viene ancora installata da ogni progetto che l'ha scelta allora, da ogni esecuzione della CI e da ogni package che ne dipende. Il numero misura l'inerzia più che una scelta attuale. Gli assistenti AI ci aggiungono del loro: suggeriscono `vue-i18n` di default perché riempie il codice su cui sono stati addestrati.

## Abbinate le vostre risposte a una libreria

<AccordionGroup>
<Accordion header="SPA Vite, team piccolo, poche lingue">

`vue-i18n` in modalità Composition (`legacy: false`), con `@intlify/unplugin-vue-i18n` per la build runtime-only e le lingue caricate in modo lazy con `import()`. I blocchi SFC `<i18n>` co-locano i messaggi con il componente, ma il tooling di estrazione e di integrazione con i TMS è meno maturo rispetto a quello dei cataloghi JSON, quindi decidete presto quale dei due userà il team.

</Accordion>
<Accordion header="Le traduzioni arrivano da un TMS o da un'agenzia che consegna ICU">

La sintassi dei plurali di `vue-i18n` (`"no item | one item | {count} items"`) non è ICU e non è portabile. Un export da TMS non la produce, e i traduttori vanno avvisati. `vue-i18n` può leggere ICU tramite un message compiler personalizzato, Tolgee lo legge nativamente, e Intlayer legge strings ICU o `vue-i18n` tramite la sua opzione `format`. Concordate il formato prima che esista il primo catalogo.

</Accordion>
<Accordion header="App grande, molte route, budget di bundle o di payload SSR">

Pianificate contenuti per componente e caricamento dinamico fin dal primo giorno. `vue-i18n` ha raggiunto lo 0% di leak nel benchmark, ma solo con namespace per route configurati a mano, e niente li impone: un componente condiviso che importa un namespace globale annulla silenziosamente la suddivisione. Intlayer dichiara i contenuti per componente in modo che una route importi solo i dizionari che usa, anche se il benchmark per Vue non lo ha ancora confermato. Paraglide si affida al tree-shaking delle funzioni generate e non ha caricamento per lingua.

</Accordion>
<Accordion header="La type safety non è negoziabile">

`vue-i18n` si può tipizzare passando un generic dello schema a `createI18n`. Funziona, e si rompe nel momento in cui i cataloghi vengono caricati in modo lazy, perché lo schema descrive messaggi che potrebbero non esserci ancora. Se non volete mantenerlo, scegliete una libreria i cui types sono generati dai contenuti: Paraglide o Intlayer. L'articolo sul [rilevamento delle traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md) confronta cosa rileva ciascuna in fase di build.

- [Rilevamento delle traduzioni mancanti](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/detecting_missing_translations.md)

</Accordion>
<Accordion header="I contenuti vanno oltre le etichette della UI">

Pagine markdown, frasi con un `<RouterLink>` nel mezzo, componenti per lingua. `vue-i18n` ha `<i18n-t>` per l'interpolazione di componenti, che funziona ma è verboso. I nodi di contenuto di Intlayer accettano direttamente markdown, HTML e oggetti annidati, il che si adatta meglio quando l'app è ricca di contenuti.

</Accordion>
<Accordion header="Le traduzioni saranno prodotte dall'AI">

In questo caso il JSON centralizzato non ha più un consumatore che lo giustifichi. Contenuti co-locati più una CLI che completa le lingue mancanti sono la strada più breve. Il comando `fill` di Intlayer funziona con la vostra API key (OpenAI, Anthropic, Mistral, Gemini) e ritraduce solo ciò che è cambiato.

</Accordion>
</AccordionGroup>

## Nuxt i18n: cosa aggiunge @nuxtjs/i18n

`@nuxtjs/i18n` è `vue-i18n` più ciò che serve attorno a un sito Nuxt:

- Route localizzate: una strategia di routing (`prefix`, `prefix_except_default`, `prefix_and_default` o `no_prefix`) e helper come `useLocalePath`, `useSwitchLocalePath` e `<NuxtLinkLocale>`.
- Rilevamento della lingua dal browser, salvata in un cookie.
- Tag SEO: `useLocaleHead` genera i link `hreflang`, `og:locale` e `<html lang>`.
- File di lingua caricati per lingua invece che tutti all'avvio.

Questo da solo giustifica il modulo per un sito di contenuti con una manciata di pagine. Condivide il limite di `vue-i18n`: un catalogo copre un'intera lingua, quindi oltre una decina di pagine il payload SSR contiene il testo di tutte le route. Suddividerlo significa collegare a mano i messaggi per route, oppure passare a contenuti per componente.

Per mantenere l'API di `@nuxtjs/i18n` mentre Intlayer serve i contenuti, l'[adapter di compatibilità `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/nuxtjs-i18n.md) replica i suoi composable di routing. La [guida Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md) copre una configurazione da zero.

- [Adapter di compatibilità `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/nuxtjs-i18n.md)
- [Guida Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)

## Dove ogni libreria mostra i suoi limiti

- **`vue-i18n`**: runtime pesante, formato dei plurali proprietario, types opzionali e fragili con il lazy loading, nessuna suddivisione per route di default, chiavi inutilizzate che si accumulano in silenzio. Lasciare `legacy: true` in un'app Vue 3 mantiene il layer di compatibilità con Vue 2 e fa perdere la tipizzazione di `useI18n()`.
- **`fluent-vue`**: sintassi dei messaggi gradevole, nessun type sulle chiavi, e il setup Vite di default mette tutte le lingue nel bundle di ogni pagina.
- **`@tolgee/vue`**: nessun type sulle chiavi, e l'editing in contesto è il motivo principale per sceglierlo.
- **Paraglide**: file generati committati nel repository, rigenerazione prima di ogni push, e la lingua viene risolta a ogni chiamata di messaggio invece di essere letta da uno store reattivo. Il progetto è entrato in General Translation a novembre 2026.
- **Intlayer**: plugin di build obbligatorio, ecosistema più piccolo, la sintassi nativa non è ICU (ICU passa dall'opzione `format` o dagli adapter di compatibilità), suddivisione per route non ancora confermata dal benchmark per Vue, e contenuti distribuiti nella codebase per progettazione, quindi esportare un unico JSON per un traduttore richiede del tooling.

## Come si presenta ogni opzione nel codice

Lo stesso componente, un riepilogo del carrello con un titolo e un plurale, scritto con ciascun candidato. La parte interessante non è il template, ma dove vivono i contenuti e cosa ne sa `vue-tsc`.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francese">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Spagnolo">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

I plurali separati da pipe sono il formato proprietario di vue-i18n, non ICU, e `{count}` è un'interpolazione con nome. I template possono anche chiamare il `$t` globale. `t` accetta qualsiasi string a meno che non passiate un generic per lo schema dei messaggi a `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Francese">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Spagnolo">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

La sintassi di Fluent gestisce bene plurali e varianti grammaticali. Gli id dei messaggi sono strings non tipizzate, e il plugin Vite mette tutte le lingue nel bundle di ogni pagina.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inglese">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Francese">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Spagnolo">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Ogni messaggio è una funzione generata e tipizzata, quindi una chiave mancante è un errore di import. La cartella `paraglide/` viene generata nel vostro repository e rigenerata a ogni modifica.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      it: "Il tuo carrello",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      it: plural({ one: "{{count}} articolo", other: "{{count}} articoli" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Tutte le lingue in un unico file accanto al componente. I types vengono generati in fase di build, quindi `title` ha l'autocompletamento e un errore di battitura fa fallire `vue-tsc`. `<title />` renderizza un nodo che l'editor visuale può selezionare; `{{ items(props.count) }}` restituisce la string semplice.

  </Tab>
</Tabs>

Usate già `vue-i18n`? L'[adapter di compatibilità `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/vue-i18n.md) crea un alias del package a livello di bundler, così `useI18n()`, `$t`, i plurali con pipe e `v-t` continuano a funzionare mentre Intlayer serve i contenuti. La [guida alla migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_vue-i18n_to_intlayer.md) spiega come abbandonare l'adapter in un secondo momento, e ne esiste una [specifica per Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adapter di compatibilità `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/vue-i18n.md)
- [Guida alla migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_vue-i18n_to_intlayer.md)
- [Guida specifica per Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_nuxtjs_i18n_to_intlayer.md)

## Prima di scegliere definitivamente

Una tabella delle funzionalità vi dice cosa fa una libreria oggi. Questi punti vi dicono come sarà conviverci.

**Verificate l'attività del repository.**

Commit, tempi di risposta alle issue, e se l'ultima release minor è di quest'anno. Un buon design senza manutentore è una migrazione in attesa.

![Classifica delle librerie i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Chiedetevi chi paga il manutentore, e cosa vende.**

Diverse librerie i18n per Vue sono legate a un'azienda che vende gestione delle traduzioni:

- `vue-i18n`: Crowdin è sponsor su GitHub del suo manutentore.
- `@tolgee/vue`: la libreria è il punto d'ingresso alla piattaforma di Tolgee.
- Paraglide: è entrato in General Translation il 16 novembre 2026, e il suo README ora raccomanda GT per tradurre i file di messaggi.

I manutentori hanno bisogno di finanziamenti, e le sponsorizzazioni sono il modo in cui sopravvive gran parte dell'open source. Però influenzano la roadmap: un'azienda che fattura per parola ospitata o elaborata ha pochi motivi per rendere gratuita la traduzione all'interno della vostra toolchain. Intlayer non fa pagare per parola. `intlayer fill` chiama il modello con la vostra chiave, e il [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) non ha limiti di postazioni, parole o progetti.

- [CMS self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

**È pronta per gli agenti AI?**

Gli agenti fanno ancora fatica con l'i18n: dimenticano lingue, inventano chiavi e mescolano sintassi di messaggi. La libreria include [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md) o un [server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) perché l'agente possa elencare, completare e testare i contenuti? E il caricamento dei contenuti è ottimizzato di default, o qualcuno deve rivedere namespace e lazy import ogni trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)
- [Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)

**Rilevamento dei contenuti inutilizzati.**

I cataloghi crescono e basta. La build di Intlayer elimina i campi inutilizzati e li registra nei log (`build.purge`). Paraglide ci arriva per architettura, dato che una funzione di messaggio mai chiamata viene eliminata dal tree-shaking. Tutte le altre lasciano a voi la pulizia.

**Developer experience.**

Cercate un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md) o un'[estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md) che mostri le traduzioni all'hover, una [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md) per completare e testare i contenuti, un [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) che estragga le strings hardcoded, e un modo per permettere a chi non sviluppa di modificare i contenuti ([editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) o [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)) senza una pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)
- [Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)
- [Editor visuale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

## Domande frequenti

<FAQ>

<Question title="vue-i18n è ancora la scelta di default giusta nel 2027?">

Per la maggior parte delle app Vue, sì. L'ecosistema è il più ampio, la documentazione è completa e i costi sono prevedibili: un runtime pesante, un formato dei plurali proprietario e una suddivisione per route che dovete costruire e difendere da soli.

</Question>

<Question title="Quale versione di vue-i18n funziona con Vue 3?">

Le versioni 9 e successive sono pensate per Vue 3, la versione 8 per Vue 2. Su Vue 3, usate la Composition API (`legacy: false`) e `useI18n()` in `<script setup>`.

</Question>

<Question title="In Nuxt meglio @nuxtjs/i18n o collegare vue-i18n a mano?">

Usate il modulo, a meno che il vostro routing non sia insolito o la vostra app abbia poche pagine. Collegare tutto a mano significa ricostruire da soli route per lingua, middleware, `hreflang` e sitemap, e sono cose più delicate di quanto sembrino.

</Question>

<Question title="Mi serve una libreria basata su compilatore?">

Solo se dimensione del bundle, payload SSR, types generati o controlli delle chiavi mancanti in fase di build sono requisiti reali. L'articolo su [i18n a compilatore vs dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md) spiega cosa vi danno i compilatori e dove possono sbagliare.

- [i18n a compilatore vs dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)

</Question>

<Question title="La scelta della libreria influisce sulla SEO?">

Indirettamente. Ai crawler interessano il routing, `hreflang`, `<html lang>` e la presenza del testo nell'HTML renderizzato lato server. Consultate la [guida hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md).

- [Guida hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Per approfondire

- [Benchmark i18n per Vue: dimensione del bundle, leak e tempi di cambio lingua](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/vue.md)
- [vue-i18n vs Intlayer, funzionalità per funzionalità](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/vue-i18n_vs_intlayer.md)
- [vue-i18n è obsoleto?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/is_vue-i18n_outdated.md)
- [La storia dell'i18n in JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/history_of_i18n.md)
- [i18n a compilatore vs dichiarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/compiler_vs_declarative_i18n.md)
- [i18n per componente vs centralizzata](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/per-component_vs_centralized_i18n.md)
- [Configurare l'i18n in un'app Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+vue.md)
- [App Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nuxt.md)

La stessa guida per

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/it/how_to_pick_solid_i18n_library.md)
