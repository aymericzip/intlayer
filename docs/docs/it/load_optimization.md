---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "Ottimizzazione del caricamento - Traduzioni dinamiche senza attese"
description: "Scopri come Intlayer carica in anticipo i dizionari dinamici per mostrare il testo al primo caricamento, durante la navigazione e al cambio di locale, senza fallback."
keywords:
  - Ottimizzazione del caricamento
  - Dizionari dinamici
  - Suspense
  - Idratazione
  - Precaricamento
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Le pagine Svelte, Lit, vanilla e Solid attendono i loro dizionari prima dell'idratazione; collezioni e varianti vengono precaricate"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Aggiunto il precaricamento dei chunk annunciato dal server per TanStack Start, React Router, Nuxt e SolidStart. Documento iniziale: raggruppamento dei chunk, precaricamento, attesa nella navigazione e trasferimento server-client in Next.js"
author: aymericzip
---

# Ottimizzazione del caricamento: traduzioni dinamiche senza attese

L'[ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) decide **cosa** scaricano gli utenti: solo il contenuto della pagina corrente, nella locale corrente. L'ottimizzazione del caricamento decide **quando** arriva, così la pagina non deve mai aspettarlo.

- [Ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)

**Non devi configurare nulla.** Tutto quanto descritto viene applicato automaticamente nei build di produzione. Mantieni la stessa chiamata a `useIntlayer`, dallo stesso import, senza elencare i dizionari necessari a ogni pagina.

## Indice

<TOC />

## Perché il caricamento conta in modalità dinamica

Con `importMode: 'static'` (predefinito), il contenuto del componente è incluso nel suo chunk JavaScript. Il testo è già disponibile al rendering.

Con `importMode: 'dynamic'`, ogni dizionario viene suddiviso in un piccolo chunk JSON per locale. Chi legge il sito in inglese non scarica il contenuto francese. Il compromesso è dover scaricare il chunk prima di mostrare il testo.

Senza ottimizzazione, il download parte solo al rendering del componente. La pagina attraversa questi passaggi:

<Steps spacing="sm">
<Step number={1}>

Il JavaScript della route viene scaricato ed eseguito.

</Step>
<Step number={2}>

Il componente viene renderizzato e richiede il proprio dizionario.

</Step>
<Step number={3}>

Il dizionario non è ancora disponibile: il componente si sospende e appare un fallback di caricamento (o nulla).

</Step>
<Step number={4}>

Il dizionario arriva e il componente viene renderizzato di nuovo, questa volta con il testo.

</Step>
</Steps>

Il passaggio 3 è visibile agli utenti. Con React 19 costa almeno **300 ms**: dopo aver mostrato un fallback Suspense, React ritarda di 300 ms la comparsa del contenuto per evitare sfarfallii, anche se il dizionario arriva dopo 10 ms.

L'attesa può presentarsi in tre momenti:

| Momento                                   | Senza ottimizzazione del caricamento                                                                                                                       |
| :---------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primo caricamento (SSR + idratazione)** | Il testo è già nell'HTML del server, ma il browser scopre i dizionari solo quando il suo JavaScript viene eseguito, poi li attende prima dell'idratazione. |
| **Navigazione client**                    | Un clic rende la nuova pagina prima dell'arrivo dei dizionari e mostra un fallback.                                                                        |
| **Cambio di locale**                      | I dizionari della nuova locale devono essere scaricati prima di aggiornare il testo.                                                                       |

L'ottimizzazione elimina le prime due attese e riduce al minimo la terza.

![Senza ottimizzazione del caricamento, il dizionario si scarica dopo il render del componente, dietro un fallback. Con l'ottimizzazione si scarica insieme al JavaScript della route, senza fallback](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Cosa fa Intlayer

In qualsiasi framework, Intlayer applica tre principi:

1. **Avviare presto il download**, appena si carica il codice che usa un dizionario, senza attendere il rendering.
2. **Attendere il contenuto prima di mostrare la pagina**, perché abbia sempre il suo testo.
3. **Usare ciò che il server sa**: ha renderizzato la pagina, quindi può inviare i dizionari letti (Next.js) o indicare al browser quali scaricare subito (framework server Vite).

Tutto parte dai file generati per ogni dizionario dinamico: un JSON per locale e un file di ingresso che associa ogni locale al suo loader.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Durante il build, la chiamata a `useIntlayer` viene riscritta per leggere questo ingresso:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Il framework decide poi quando chiamare i loader e renderizzare la pagina. Qui gli approcci differiscono.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (applicazioni a pagina singola)

Si applica alle app React, Vue, Svelte, Solid, Preact, Lit e vanilla basate su Vite.

**1. Una richiesta per sezione di pagina.** Nel build, Intlayer raggruppa i dizionari di ogni pagina caricata in lazy loading in un solo chunk per locale. I dizionari condivisi vanno nel chunk principale o in uno condiviso solo tra le pagine interessate. Nessuna pagina scarica contenuti di altre pagine.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Il download parte con il codice della pagina.** Ogni ingresso di dizionario carica la locale del visitatore appena viene valutato:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Il router attende il contenuto.** Intlayer avvolge le chiamate `import()` dell'app: caricare una pagina carica anche i dizionari e la Promise si risolve solo quando sono in memoria:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

I chunk dei dizionari vengono richiesti insieme al codice della pagina. La pagina viene mostrata quando entrambi sono pronti, senza fallback. Se il router precarica al passaggio del mouse, precarica anche i dizionari.

**4. La prima pagina si precarica dall'HTML.** Intlayer aggiunge a `index.html` un piccolo script che rileva la locale e precarica i dizionari iniziali in parallelo al JavaScript principale:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla e Solid attendono prima del primo render.** React, Preact e Vue mantengono a schermo il testo del server mentre un dizionario si carica. Gli altri framework lo cancellerebbero, quindi il file principale attende i dizionari della prima pagina, che l'HTML ha già richiesto:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Questa attesa usa un `await` di primo livello, supportato dal `build.target` predefinito di Vite. Con un target più vecchio (`es2020`, ad esempio), la pagina viene renderizzata subito e il testo compare all'arrivo dei dizionari.

**6. Anche collezioni e varianti vengono precaricate.** Ogni voce ha il proprio chunk. Nelle app Svelte, Lit, vanilla e Solid, Intlayer precarica le voci indicate nel codice, come `useIntlayer("hero", { variant: "promo" })`. Quando il selettore è noto solo a runtime, come `() => ({ variant })`, precarica:

- la variante `default`, se esiste;
- altrimenti tutte le varianti, fino a cinque;
- nulla per un elemento di una collezione, così un solo elemento non scarica mai l'intera collezione.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start si basa su Vite e riceve le stesse ottimizzazioni della scheda **Vite**: raggruppamento, download insieme al codice e chiamate `import()` che attendono i dizionari.

TanStack Router divide ogni route nel proprio chunk e lo carica con `import()`. Intlayer avvolge questa chiamata: la route si risolve solo quando i dizionari sono caricati:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Navigazione client.** Con `defaultPreload: "intent"`, passare il mouse su un link precarica codice e dizionari della route. Al clic, la pagina appare subito.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Primo caricamento.** Il server rende la pagina con il testo e annuncia nel `<head>` i chunk dei dizionari letti dalla pagina, nella locale del visitatore:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Il browser li scarica in parallelo al codice della route, così l'idratazione li trova già pronti: nessun round trip in più, nessun fallback. Il costo è un tag HTML per chunk, senza JavaScript nel browser.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Questi framework si basano su Vite e ricevono quindi le stesse ottimizzazioni di build della scheda **Vite**: raggruppamento e download avviato appena si carica il codice della pagina.

**Primo caricamento.** Come in TanStack Start, il server annuncia i chunk dei dizionari letti dalla pagina, nella locale del visitatore, tramite la gestione dell'head del framework:

| Framework        | Canale                                                            |
| :--------------- | :---------------------------------------------------------------- |
| **React Router** | `preloadModule` di React 19, spostato nel `<head>`                |
| **Nuxt**         | Il gestore dell'head di Nuxt, con il tuo `cdnURL` o `app.baseURL` |
| **SolidStart**   | Gli asset server di Solid, iniettati nel `<head>`                 |

Il browser scarica i chunk insieme al JavaScript della pagina, quindi l'idratazione non li attende.

**Navigazione lato client.** Nuxt e SolidStart caricano ogni pagina con un `import()` che Intlayer incapsula, quindi la pagina viene renderizzata con i suoi dizionari. React Router carica i moduli di route dal proprio runtime, quindi i dizionari vengono richiesti quando il modulo di route viene eseguito. Questo aggiunge un round trip, durante il quale la pagina precedente resta a schermo: nessun fallback.

> Astro compila il server prima del client, quindi il server non può conoscere i nomi dei chunk client: le sue pagine si idratano come prima, scaricando i dizionari quando viene eseguito il codice dell'isola. SvelteKit non ha ancora un annuncio lato server, ma le sue pagine attendono i dizionari prima di idratarsi: costa un round trip in più, e il testo resta a schermo.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` configura tutto. Non occorre aggiungere nulla a componenti o layout.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Navigazione client.** Solo nel bundle del browser, Intlayer fa attendere a ogni ingresso di dizionario la locale corrente prima di completare il caricamento:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js attende i moduli della pagina successiva prima di mostrarla, anche nel prefetching. La pagina appare con il testo, senza fallback. Con il prefetching di `<Link>`, i dizionari vengono scaricati prima del clic.

**2. Primo caricamento (trasferimento server-client).** Il server legge i dizionari dei componenti client per produrre l'HTML. Intlayer li invia nel flusso HTML per evitare un secondo download nel browser:

1. Durante il rendering server, Intlayer registra ogni dizionario dinamico letto da un componente client nella locale corrente.
2. Li scrive in un piccolo script inline, prima del markup che li usa.
3. Nel browser, i componenti leggono il contenuto da questo script. L'idratazione inizia senza richieste di dizionari.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Lo script contiene solo ciò che la pagina ha effettivamente letto, nella locale corrente. I dizionari dei componenti server sono esclusi: il testo è già nell'HTML. Risparmi richieste, non byte.

> Queste ottimizzazioni richiedono Next.js 15 con webpack, oppure Next.js 16 con webpack o Turbopack. Next.js 14, e Next.js 15 con Turbopack, non ne ricevono nessuna.

 </Tab>
</Tabs>

## Supporto per framework

| Framework                                                  | Raggruppamento | Download anticipato | Navigazione senza fallback | Primo caricamento senza attese |
| :--------------------------------------------------------- | :------------: | :-----------------: | :------------------------: | :----------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |       ✅       |         ✅          |             ✅             |               ➖               |
| **TanStack Start**                                         |       ✅       |         ✅          |             ✅             | ✅ (precaricamento dei chunk)  |
| **React Router**                                           |       ✅       |         ✅          |     ✅ (+1 round trip)     | ✅ (precaricamento dei chunk)  |
| **Nuxt**                                                   |       ✅       |         ✅          |             ✅             | ✅ (precaricamento dei chunk)  |
| **SolidStart**                                             |       ✅       |         ✅          |             ✅             | ✅ (precaricamento dei chunk)  |
| **Astro**                                                  |       ✅       |         ✅          |             ➖             |               ❌               |
| **Next.js 16** (Turbopack e webpack)                       |       ➖       |         ✅          |             ✅             |    ✅ (contenuto nell'HTML)    |
| **Next.js 15** (webpack)                                   |       ➖       |         ✅          |             ✅             |    ✅ (contenuto nell'HTML)    |
| **Next.js 14**, e **15** con Turbopack                     |       ➖       |         ❌          |             ❌             |               ❌               |

- ➖: non applicabile. Le SPA Vite non hanno rendering server, i siti Astro navigano tra pagine complete e Next.js raggruppa i chunk autonomamente.
- SvelteKit riceve le ottimizzazioni di build della scheda **Vite**, e le sue pagine si idratano quando i dizionari sono in memoria. Il tempo richiesto non è ancora stato misurato.
- **Precaricamento dei chunk**: il server annuncia i chunk dei dizionari della pagina, che il browser scarica insieme al JavaScript della pagina. **Contenuto nell'HTML**: il server invia il contenuto stesso, quindi il browser non effettua alcuna richiesta.

## Risultati misurati

Misurazioni su build di produzione con latenza di rete di 50 ms:

| Scenario                              | Prima                               | Dopo                         |
| :------------------------------------ | :---------------------------------- | :--------------------------- |
| Next.js 16, navigazione client        | 307 ms, con fallback                | Da 4 a 10 ms, senza fallback |
| Next.js 16, idratazione di pagina SSR | ~345 ms, con richieste di dizionari | ~262 ms, senza richieste     |
| SPA Vite, navigazione client          | 361 ms, con fallback                | 58 ms, senza fallback        |
| TanStack Start, idratazione           | 210 ms                              | 168 ms (statico: 170 ms)     |
| React Router, idratazione             | 181 ms                              | 137 ms (statico: 135 ms)     |
| Nuxt, idratazione                     | 241 ms                              | 185 ms (statico: 184 ms)     |
| SolidStart, idratazione               | 192 ms                              | 133 ms (statico: 128 ms)     |

L'idratazione dei framework server Vite è stata misurata su HTTP/2. Il costo a runtime è circa **100-170 byte** di JavaScript per pagina in modalità dinamica e **nullo** in modalità statica. I precaricamenti dei chunk dei framework server Vite non aggiungono alcun JavaScript, solo un tag `<link>` per chunk nell'HTML.

## Cambio di locale

Al cambio di locale, Intlayer scarica i dizionari della nuova locale per la pagina corrente, con una richiesta per sezione, poi aggiorna il testo.

Intlayer non precarica le altre locale. La maggioranza dei visitatori non cambia lingua: precaricarle tutte annullerebbe il vantaggio principale della modalità dinamica, cioè scaricare solo la locale del visitatore.

Su Next.js, il contenuto trasferito per la locale precedente resta nell'HTML ma non viene mai mostrato: ogni dizionario è salvato sotto la sua chiave **e** la locale (`about-page.fr`, `about-page.es`), quindi un componente in spagnolo legge solo contenuto spagnolo.

## Buone pratiche

- **Raggruppa per sezione, non per piccolo componente.** Un dizionario per sezione (header, prezzi, FAQ) limita le richieste e mantiene chunk utili. Più file `.content` possono condividere la chiave: Intlayer li unisce.
- **Mantieni statici i piccoli contenuti onnipresenti.** Navigazione e footer comuni guadagnano poco dalla modalità dinamica. Usa `importMode: 'static'` per questi dizionari e `'dynamic'` per contenuti lunghi e app con molte locale.
- **Lascia che il router precarichi.** Il prefetching al passaggio del mouse o alla visibilità carica anche i dizionari per una visualizzazione immediata al clic.
- **Controlla la scheda di rete.** In produzione, i chunk dei dizionari devono scaricarsi insieme al JavaScript durante la navigazione. Una pagina Next.js renderizzata sul server deve idratarsi senza richieste di dizionari, e una pagina TanStack Start, React Router, Nuxt o SolidStart deve elencare i chunk dei dizionari come `<link rel="modulepreload">` nel suo HTML.
- **Servi su HTTP/2.** Su HTTP/1.1 i browser aprono sei connessioni per host. Una pagina che precarica già sei script (come fa spesso Nuxt) ritarda di un round trip la settima richiesta, qualunque essa sia.

## FAQ

<FAQ>

<Question title="Devo modificare il codice o la configurazione?">

No. Continua a chiamare `useIntlayer` dallo stesso package. In Next.js basta avvolgere la configurazione con `withIntlayer`: installa tutto quanto descritto qui.

</Question>
<Question title="Si applica in sviluppo?">

No. Le ottimizzazioni si applicano ai build di produzione. In sviluppo i dizionari si caricano su richiesta, mantenendo rapidi i rebuild.

</Question>
<Question title="Il trasferimento server-client appesantisce il mio HTML?">

Leggermente, ma equivale al contenuto che il browser avrebbe comunque scaricato. Sono inclusi solo i dizionari dinamici letti dai componenti client durante il rendering server, nella locale corrente. Quelli dei componenti server Next.js sono esclusi: il testo è già nell'HTML.

</Question>
<Question title="Perché la mia pagina Nuxt o TanStack Start richiede ancora i dizionari al primo caricamento?">

Il server li annuncia ma non ne invia il contenuto. Si scaricano insieme al JavaScript della pagina, quindi l'idratazione non li aspetta. Inviare il contenuto nell'HTML, come fa Next.js, richiederebbe che il server avesse esattamente il chunk letto dal browser, mentre le build server di Vite leggono il dizionario completo.

</Question>
<Question title="È come `getStaticProps`?">

Il principio è lo stesso: il server passa al browser i dati usati per evitare un nuovo download. Qui non devi scrivere nulla. Intlayer rileva i dizionari letti durante il rendering e invia esattamente quelli.

</Question>
<Question title="È utile in modalità statica?">

La modalità statica non ne ha bisogno: il contenuto è già nel JavaScript di ciascun componente, senza attese. L'ottimizzazione dà alla modalità dinamica lo stesso comportamento visivo, mantenendo download più piccoli.

</Question>

</FAQ>
