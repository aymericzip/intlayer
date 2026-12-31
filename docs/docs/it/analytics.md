---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: esposizione dei contenuti e test A/B"
description: Scopri come @intlayer/analytics traccia le visualizzazioni di pagine/lingue e l'esposizione dei contenuti, e come usarlo per eseguire test A/B sui tuoi contenuti Intlayer.
keywords:
  - Analytics
  - Test A/B
  - Audience
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Utenti connessi e i loro attributi con `identify()`, filtri per lingua, identità e attributo in Studio, visite del team escluse dai report, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` sostituisce `useConversion()` e `useExperiment()`: gli esperimenti provengono dai flag, gli obiettivi sono attribuiti automaticamente. Le esportazioni Analytics passano all'entry point `/analytics` (es. `react-intlayer/analytics`) e sono rimosse dalla radice del pacchetto"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Abilitare gli analytics per impostazione predefinita quando `@intlayer/analytics` è installato"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, pacchetto @intlayer/analytics, tracciamento a livello provider/nodo, test A/B, dashboard"
author: aymericzip
---

# Documentazione Intlayer Analytics

`@intlayer/analytics` è un pacchetto complementare opzionale che ti indica **quali contenuti vengono effettivamente mostrati** ai tuoi visitatori (in quale pagina, in quale lingua (locale) e quale specifico frammento di contenuto tradotto) così da poter comprendere il tuo pubblico ed eseguire **test A/B sui contenuti**.

## Indice

<TOC/>

## Cosa traccia

`@intlayer/analytics` raggruppa tre tipi di eventi anonimi in batch:

| Evento             | Dove viene catturato                             | Cosa ti dice                                                                                                                                      |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Livello Provider (`IntlayerProvider`)            | Quale pagina e lingua una sessione ha visualizzato, al caricamento iniziale, al cambio di rotta o al cambio di lingua.                            |
| `content_exposure` | Livello Nodo (`useIntlayer` / plugin interpreti) | Quale chiave del dizionario / percorso della chiave è stato effettivamente risolto e mostrato, e, se parte di un esperimento, quale **variante**. |
| `conversion`       | Ovunque chiami `track()`                         | Un obiettivo raggiunto (iscrizione, clic, acquisto…), conteggiato anche per il braccio di ogni esperimento in corso.                              |

Gli eventi vengono raccolti in memoria e inviati come una **singola richiesta batch all'incirca ogni 20 secondi**, mai a ogni pressione di tasto o rendering, così l'analisi non impatta mai il tempo di primo rendering. Fa eccezione un obiettivo `track()`: viene inviato subito.

## Come supporta i test A/B sui contenuti

Gli [esperimenti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md) decidono quale valore di un flag, e quindi quale [variante](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md) del tuo contenuto, riceve ogni visitatore. Analytics chiude il cerchio senza codice aggiuntivo:

1. Ogni visualizzazione di pagina registra il braccio di ogni esperimento a cui partecipa il visitatore.
2. Ogni visitatore che raggiunge un obiettivo di `track()` conta una sola volta per quei bracci, qualunque sia la pagina.
3. La pagina dell'esperimento nella dashboard confronta i bracci e ti dice quando uno vince.

- [Test A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md)

## Perché usare Intlayer Analytics invece di Google Analytics?

Google Analytics conta il traffico. Intlayer Analytics ti dice anche quale contenuto e quale traduzione ha visto ogni visitatore, nella stessa piattaforma in cui modifichi quel contenuto.

<AccordionGroup>
<Accordion header="Leggerezza">

Il client pesa **circa 4 KB gzip**, viene caricato in lazy dal tuo bundle e invia **una sola richiesta raggruppata ogni ~20 secondi**. Google Analytics carica `gtag.js` da un dominio di terze parti: circa 150 KB compressi, 450 KB di JavaScript da parsare (misurato a dicembre 2026).

</Accordion>
<Accordion header="Piattaforma all-in-one">

Contenuti, traduzioni, varianti, A/B test, conversioni e analytics stanno in **un'unica dashboard e un'unica API**. Google Analytics non offre più A/B test dalla chiusura di Google Optimize a settembre 2023, quindi servono un secondo strumento e il codice che li collega.

</Accordion>
<Accordion header="Pensato per le app multilingue">

Intlayer registra **la locale effettivamente servita dalla tua app**, mentre la dimensione Lingua di Google Analytics riflette l'impostazione del browser. Locale e paese sono report separati, perché non tutti i francofoni vivono in Francia. Ogni esposizione indica chiave del dizionario, locale e variante mostrate, così vedi quale traduzione funziona.

</Accordion>
<Accordion header="Privacy">

**Nessun cookie**, mentre Google Analytics imposta cookie `_ga` che durano due anni. L'id di sessione è per scheda e a rotazione; il backend ne memorizza solo l'hash SHA-256 e mai l'indirizzo IP. Le statistiche giornaliere conservano solo il paese, mentre la vista live conserva anche la città e le coordinate arrotondate a circa 1 km, per un'ora. Nulla viene condiviso con Google, e puoi fare [self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) del backend per tenere i dati sulla tua infrastruttura. I rollout dei flag e gli esperimenti aggiungono un solo cookie anonimo, `INTLAYER_VISITOR`, che mantiene ogni visitatore nello stesso braccio. L'opzione [`crossDomain`](#visite-tra-sottodomini), disattivata per impostazione predefinita, aggiunge il cookie `INTLAYER_SESSION`.

</Accordion>
<Accordion header="Plug and play">

Nessun tag script, nessun tag manager, nessun codice per gli eventi. Installa `@intlayer/analytics`: il provider Intlayer che monti già registra visualizzazioni di pagina, cambi di locale ed esposizioni dei contenuti, con le tue configurazioni `auth` e `studio` esistenti.

</Accordion>
<Accordion header="Storico a lungo termine">

I totali giornalieri di visualizzazioni di pagina, esposizioni dei contenuti e conversioni **non scadono mai**, così puoi confrontare anno su anno. Gli utenti attivi coprono gli ultimi 400 giorni. Nelle proprietà standard di Google Analytics 4, i dati a livello di evento usati nelle esplorazioni sono conservati al massimo 14 mesi.

</Accordion>
<Accordion header="Agenti IA">

Con una chiave di accesso, il [server MCP di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) dà al tuo agente IA sia gli analytics sia i dizionari. Può individuare la locale che rende meno, riscriverne la traduzione o la call to action, poi leggere i risultati dell'A/B test.

</Accordion>
</AccordionGroup>

## Installazione

`@intlayer/analytics` è una **dipendenza opzionale** di ogni pacchetto di framework (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), quindi la maggior parte dei progetti la possiede già. Installala esplicitamente se la tua configurazione salta le dipendenze opzionali (`npm install --no-optional`, le installazioni con `NODE_ENV=production` di alcuni package manager, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Installare il pacchetto attiva gli analytics, una volta impostato `auth.clientId`: `analytics.enabled` vale `true` per impostazione predefinita e `@intlayer/config` lo risolve a `false` ogni volta che il pacchetto non viene trovato nel progetto. Se non la installi, ogni punto di integrazione si risolve in una no-op (nessuna operazione), vedi [Costo zero quando non installato](#costo-zero-quando-non-installato) di seguito.

## Configurazione

Gli analytics non richiedono alcuna configurazione per partire: sono **abilitati per impostazione predefinita** e **riutilizzano i blocchi di configurazione `auth` e `studio` esistenti** per l'endpoint e la chiave di progetto.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Solo i domini del progetto possono inviare eventi
    clientId: "your-client-id", // Utilizzato anche come chiave progetto analytics
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Utilizzato anche come endpoint di acquisizione analytics
  },
};

export default config;
```

- `auth.backendURL`: l'URL base a cui vengono inviati gli eventi analytics (`POST {backendURL}/api/public/events`).
- `auth.clientId`: la chiave **pubblica** del progetto. Identifica il progetto quando l'SDK richiede un token di ingestione e funge da **interruttore di abilitazione**: gli analytics restano completamente disabilitati (e rimossi dal tree-shaking, vedi sotto) finché `clientId` non è configurato.
- `auth.clientSecret`: **mai usato dagli analytics e mai inviato al browser.** È una credenziale solo server.

La access key non richiede alcun permesso specifico per inviare eventi. Il permesso `analytics:read` riguarda solo la lettura dei report, per esempio dal server MCP.

`auth.applicationURL` è obbligatorio e viene inviato al progetto con `npx intlayer config push`. Vengono registrati solo gli eventi inviati dal suo dominio e dai suoi sottodomini, o [dagli altri domini del progetto](#siti-su-piu-domini). Con `https://example.com` sono accettati `www.example.com` e `fr.example.com`. Gli eventi da `localhost`, dai deployment di preview su un altro dominio e le richieste senza header `Origin`, come quelle delle app native, vengono ignorati. Se in staging l'app è su un altro dominio, crea un [ambiente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md#use-environments) e invia il suo URL con `npx intlayer config push --env staging`. I suoi eventi vengono allora accettati e contano negli stessi report.

Usa un progetto per app: i report di un progetto descrivono così un solo pubblico, e i suoi flag e le sue access key riguardano solo questa app. I progetti possono [condividere i dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#projectids-string), quindi più app possono usare gli stessi contenuti.

Se la access key viene rifiutata, l'SDK registra un errore nella console del browser. O la chiave non esiste (controlla `auth.clientId`), oppure la pagina non è su un [dominio del progetto](#siti-su-piu-domini).

Se gestisci Intlayer in self-hosting, le analytics puntano automaticamente alla tua istanza poiché condivide `auth.backendURL`.

### Come disattivarli

Il blocco opzionale `analytics` regola, o disattiva, la raccolta:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Predefinito: true, esclude l'intera integrazione dal bundle
    flushInterval: 20_000, // Millisecondi tra due invii in batch
    sampleRate: 1, // Frazione di sessioni da registrare, da 0 (nessuna) a 1 (tutte)
  },
};

export default config;
```

Disinstallare `@intlayer/analytics` ha lo stesso effetto di `enabled: false`. Consulta il [riferimento di configurazione](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#configurazione-analytics-(analytics)>) per l'elenco completo dei campi.

- [riferimento di configurazione](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#configurazione-analytics-(analytics)>)

## Utilizzo

### Tracciamento automatico a livello di provider

Non sono richieste modifiche al codice. Una volta installato `@intlayer/analytics` e configurato `auth.clientId`, `IntlayerProvider` automaticamente:

- inizializza il client analytics al montaggio (mount),
- registra un `page_view` al caricamento iniziale,
- registra un `page_view` a ogni cambio di route o di locale,
- avvia il ciclo di svuotamento (flush) di ~20s e svuota eventuali eventi rimanenti allo smontaggio / chiusura della scheda (tramite `fetch(..., { keepalive: true })`, con fallback su `navigator.sendBeacon`).

Il punto di ingresso cambia in base al framework, ma in ogni caso è lo stesso che usi già per configurare Intlayer, quindi non c'è nulla in più da aggiungere:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` monta internamente il provider degli analytics.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` ri-esporta l'`IntlayerProvider` di React, quindi gli analytics vengono collegati allo stesso modo.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    Il plugin `intlayer` registra gli hook degli analytics nel ciclo di vita del componente radice.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Con Nuxt, `nuxt-intlayer` installa il plugin per te: non c'è nulla da fare.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` avvia gli analytics dal componente che configura Intlayer.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Mantiene il locale sincronizzato durante la navigazione tra locale
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` monta internamente il provider degli analytics.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` monta il provider degli analytics in modo lazy, così il chunk resta fuori dal percorso critico.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` include già `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Usa `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) da solo solo se gestisci i provider singolarmente.

  </Tab>
</Tabs>

### Tracciamento automatico a livello di nodo

Ogni volta che `useIntlayer` risolve un pezzo di contenuto da mostrare, l'interprete riporta un evento di `content_exposure` per quell'esatto `dictionaryKey` + percorso della chiave + lingua, di nuovo, nessuna modifica al codice richiesta. Ogni nodo è contato una volta per visualizzazione di pagina: un elenco che esegue 50 re-rendering invia un evento, non 50.

### Tracciare gli obiettivi

Chiama `track()` dove un visitatore raggiunge un obiettivo: un'iscrizione, un clic su una call to action, un acquisto. `useTracker()` ha la stessa firma in ciascuno di questi pacchetti di framework:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Passa un valore per sommarlo per obiettivo, come il fatturato: `track("purchase", { value: 49 })`.

Ogni obiettivo compare nella sezione **Segnali** della pagina Analytics. Se il visitatore partecipa a un [esperimento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md), l'obiettivo viene conteggiato anche per il braccio che ha ricevuto: non c'è nulla da passare.

- [Test A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md)

### Utenti connessi

`identify()` indica a Intlayer quale utente sta visitando la tua app, con il JWT che la tua app gli fornisce già. Un utente conta quindi una sola volta al giorno, anche su più dispositivi. Puoi anche descrivere l'utente, per confrontare gruppi nei report.

Dichiara chi firma i token, poi esegui `npx intlayer config push`. Salta questo passaggio se hai già impostato `database.auth.jwt` per [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md): analytics usa gli stessi issuer per impostazione predefinita.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Chiama `identify()` quando un utente accede, e `identify(null)` quando esce:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // La tua libreria di autenticazione

  const token: string = getToken(); // Il JWT dell'utente

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Opzionale: ciò che sai dell'utente
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` restituisce `identify` nel package di ogni framework. Chiamalo di nuovo quando la tua libreria di autenticazione rinnova il token, come fa l'effetto qui sopra. Con un token scaduto, gli eventi successivi vengono contati senza utente.

- Il server Intlayer verifica la firma del token. Un token rifiutato non blocca nulla: la visita viene contata come anonima.
- `session` accetta qualsiasi attributo noto alla tua app, come `plan` o `company_size`. Nessuno è obbligatorio: ometti quelli che non hai, anche solo per alcuni utenti.
- Conserva al massimo 20 attributi, 2 KB in totale. Un nome inizia con una lettera e contiene lettere, cifre, `_` o `-`. I valori sono testo, numeri o booleani. Nomi e valori hanno al massimo 64 caratteri. Gli altri vengono ignorati.
- Il server trasforma `age` in una fascia, come `25-34`, e non conserva l'età esatta.
- Anche un `company_size` indicato come numero diventa una fascia, come `11-50`. Indica `country` come codice ISO, come `FR`: Studio mostra il nome del paese.
- Gli attributi compaiono nell'audience, in **Utenti connessi**, nella sezione **Confronta** dei [funnel](#funnel) e nei [filtri](#filtrare-i-visitatori).
- Si applicano solo alle nuove visite. Le statistiche passate non cambiano.

> Non inviare mai un attributo che identifica una persona, come un'email o un nome. Età e genere sono dati personali: informa i tuoi visitatori che li raccogli.

### Il tuo team

Le visite dei membri del tuo progetto hanno il profilo `team`, che i report escludono a meno che tu non lo selezioni. Sono escluse anche dai risultati degli esperimenti. Una visita appartiene al team in uno di questi casi:

- **Stesso dispositivo di Studio**: un membro ha aperto Studio con la stessa rete e lo stesso browser negli ultimi 30 giorni.
- **Stessa email**: il JWT passato a `identify()` contiene l'email di un membro, con il claim `email_verified` impostato su `true`.

Un membro che visita il tuo sito da una rete su cui non ha mai aperto Studio viene contato come visitatore. Al contrario, un visitatore che condivide la rete e la versione esatta del browser di un membro, per esempio nello stesso ufficio, viene scambiato per il team. Attiva `deviceSignature` per distinguerli:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Predefinito: false
  },
};

export default config;
```

L'SDK confronta allora anche la dimensione dello schermo, il numero di core del processore, la piattaforma, i punti di tocco, il fuso orario e le lingue del dispositivo. Il report conta allora anche le dimensioni dello schermo dei visitatori e distingue gli iPad dai Mac.

> Leggere queste caratteristiche è una forma di fingerprinting, che richiede il consenso del visitatore nell'Unione europea. L'SDK non le legge finché l'opzione `isCookieEnabled` del provider Intlayer è `false`. Questa opzione è `true` per impostazione predefinita: se il tuo sito ha un banner di consenso, passa `false` finché il visitatore non accetta.

## Siti su più domini

Un'app può servire le sue lingue da sottodomini (`fr.example.com`) o da altri domini (`example.cn`). Usa ovunque la stessa access key: le visite contano allora negli stessi report.

- I **sottodomini** di `auth.applicationURL` sono sempre accettati.
- Anche i **domini delle locale**, impostati in [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#configurazione-routing-(routing)>), sono accettati.
- **Qualsiasi altro dominio**, come un mirror del tuo sito, va in `auth.applicationURL`, che accetta una lista. Studio e l'editor visuale aprono il primo URL per impostazione predefinita. Passa a un altro dalla barra superiore.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Esegui `npx intlayer config push` dopo aver modificato questi domini: il backend li legge dal progetto. Ogni dominio accetta anche i suoi sottodomini. Le visite di qualsiasi altro dominio vengono rifiutate, anche con la tua chiave di accesso.

Per leggere le visite di un solo dominio, [filtra i report](#filtrare-i-visitatori) per dominio. Il dominio viene registrato solo per le nuove visite.

## Visite tra sottodomini

Per impostazione predefinita, un visitatore che passa da `example.com` a `app.example.com` inizia una nuova visita. Attiva `crossDomain` nella configurazione di ogni applicazione per mantenere lo stesso identificativo di visita:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Predefinito: false
  },
};

export default config;
```

L'SDK salva l'identificativo di visita nel cookie `INTLAYER_SESSION`, sul dominio più ampio accettato dal browser, quindi non c'è alcun dominio da indicare. Il cookie viene eliminato dopo 30 minuti senza pagine viste né obiettivi. Le schede aperte sul sito contano allora come una sola visita.

- Domini diversi (`example.com` e `example.app`) mantengono visite separate.
- I report e i funnel leggono sempre un solo progetto alla volta.

> Questo cookie può richiedere il consenso del visitatore, in particolare nell'Unione europea. L'SDK non lo scrive, e lo elimina, finché l'opzione `isCookieEnabled` del provider Intlayer è `false`.

## Privacy e prestazioni

- **Anonimo by design**: le sessioni sono identificate da un id a rotazione; il backend memorizza sempre e solo un **hash SHA-256** di quell'id, mai l'id non elaborato, mai un indirizzo IP.
- **Utenti connessi**: con [`identify()`](#utenti-connessi), i dati diventano pseudonimi. Il backend memorizza un hash con chiave dell'id utente, diverso in ogni progetto, e gli attributi di `session`. Non memorizza mai il token né l'email. Menzionalo nella tua informativa sulla privacy.
- **Dispositivi del team**: vengono memorizzati solo i dispositivi dei membri che aprono Studio, come hash con chiave, per 30 giorni. L'hash di un visitatore viene confrontato con questi, poi eliminato.
- **Esperimenti**: l'id `INTLAYER_VISITOR` viene inviato solo con le esposizioni e gli obiettivi degli esperimenti, così ogni visitatore conta una sola volta.
- **Visite**: per calcolare i [funnel](#funnel), le pagine e gli obiettivi di ogni sessione vengono conservati in ordine per 91 giorni, con l'id di sessione in forma di hash, il locale e il codice paese.
- **Posizione**: le statistiche giornaliere e le visite conservano solo un codice paese. La vista live conserva anche la città e le coordinate arrotondate a circa 1 km, per un'ora. Entrambi derivano dalle intestazioni di geolocalizzazione della CDN (`cf-ipcountry`, `x-vercel-ip-country`, …). Se queste intestazioni non contengono coordinate, il backend cerca l'IP in un database locale e poi lo scarta (`GEOIP_DISABLED=true` disattiva la ricerca in self-hosting).
- **Dispositivi**: le statistiche giornaliere conservano il tipo di dispositivo, il sistema operativo e il browser, senza le versioni. Il backend li legge dall'header `User-Agent`, che non memorizza. Le dimensioni dello schermo si aggiungono solo con `deviceSignature`.
- **Gli URL escludono i parametri di ricerca** per impostazione predefinita, quindi le query string non vengono mai catturate.
- **Campionamento (sampling)**: `sampleRate` registra solo una frazione delle sessioni nelle app ad alto traffico. Obiettivi ed esposizioni degli esperimenti sono sempre registrati. Con un valore inferiore a `1`, un funnel che combina pagine e obiettivi non conta le visite escluse.
- **In batch**: una richiesta circa ogni 20 secondi (`flushInterval`), o prima quando nel buffer ci sono 500 eventi. Solo un obiettivo `track()` viene inviato subito.

### Costo zero quando non installato

Senza `@intlayer/analytics` installato, con `analytics.enabled: false` o senza `auth.clientId`, l'integrazione viene rimossa dal bundle in fase di build: nessun codice in più, nessuna richiesta, nessun errore.

Le sessioni nell'editor visuale di Intlayer non vengono mai conteggiate.

## Verificare che funzioni

I nuovi eventi impiegano un momento a comparire in Studio. Per testare la configurazione senza aspettare, usa uno di questi modi:

- **Da Studio**: finché la pagina **Analytics** non ha ancora dati, mostra un pulsante che testa la configurazione.
- **Dal tuo sito**: apri l'[estensione Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/chrome_extension.md#testare-le-funzionalita-intlayer-del-tuo-sito), fai clic su **Testa le funzionalità Intlayer**, accedi, poi fai clic su **Verifica le statistiche**.

Nessuno dei due richiede una route nella tua app. Il server Intlayer visita il tuo `auth.applicationURL` come un visitatore e osserva cosa invia l'SDK. Verifica che:

1. L'SDK sia nella pagina: `@intlayer/analytics` è installato e `auth.clientId` era impostato al momento del build.
2. La chiave di accesso esista e appartenga al tuo progetto.
3. La pagina si trovi su un [dominio del progetto](#siti-su-piu-domini).

La visita non viene conteggiata nelle tue statistiche. Il sito deve essere pubblico: `localhost` non può essere testato.

## Dashboard: Pagina Analytics

Una volta che il tuo progetto ha raccolto eventi, la pagina **Analytics** nell[Intlayer Studio](https://studio.intlayer.org/analytics) (visibile nella barra laterale una volta selezionato un progetto) mostra:

- **Utenti attivi**: visitatori distinti nella finestra selezionata, da una vista live e dall'ultima ora fino a 3 anni, oppure tutto il periodo. Le finestre oltre i 30 giorni compaiono quando c'è abbastanza storico.
- **Utenti di oggi** e **utenti negli ultimi 7 giorni**.
- **Visualizzazioni di pagina** nella finestra selezionata.
- Un **grafico di evoluzione** dei visitatori distinti giornalieri.
- Schede di ripartizione per **Locales**, **Posizione (Location)** e **Pagine**, che classificano il tuo pubblico per locale, per paese e per pagina.
- **Dispositivi**: visitatori per tipo di dispositivo (desktop, smartphone, tablet, TV), sistema operativo, browser e dimensioni dello schermo. Le dimensioni dello schermo richiedono `deviceSignature`. Vengono contate solo le nuove visite.
- **Segnali**: un grafico per ogni obiettivo inviato con `track()`, per giorno, con gli esperimenti che lo hanno conteggiato.
- **Funnel**: la quota di visite che passano da un passaggio al successivo, per locale e per paese.

Per impostazione predefinita, vengono contati tutti i visitatori tranne [il tuo team](#il-tuo-team).

<StudioView page="analytics" />

### Filtrare i visitatori

L'audience, i segnali e i funnel condividono lo stesso filtro: ciò che selezioni in uno si applica agli altri due, e Studio lo ricorda per ogni progetto. Scegli quali visitatori contare:

- **Lingua**: le lingue del tuo progetto. Un funnel mantiene le visite il cui primo passaggio è in una di esse.
- **Dominio**: appare quando la tua app è visitata su più domini. Come l'identità, questo filtro copre al massimo gli ultimi 90 giorni.
- **Identità**: tutti i visitatori, gli [utenti connessi](#utenti-connessi) o i visitatori anonimi.
- **Il mio team**: [il tuo team](#il-tuo-team) è escluso per impostazione predefinita. Includilo con gli altri visitatori, oppure mostra solo il tuo team.
- **Attributi**: una sezione per ogni attributo che la tua app ha inviato a `identify()` negli ultimi 90 giorni, con i suoi 50 valori più frequenti. **Non indicato** seleziona gli utenti connessi senza questo attributo. `age` e `company_size` si filtrano tra un minimo e un massimo.

Più valori di uno stesso attributo si sommano. Più attributi restringono la selezione: `plan: pro` e `region: Brittany` mantengono gli utenti che corrispondono a entrambi.

La sola lingua mantiene tutti i periodi, ma il flusso degli utenti copre allora al massimo gli ultimi 90 giorni. Un report filtrato per identità o attributo viene calcolato dalle visite, conservate per 91 giorni:

- I periodi più lunghi di 90 giorni non sono disponibili.
- `/fr/pricing` conta come `/pricing`, e una pagina ricaricata più volte di seguito conta una volta, quindi le visualizzazioni di pagina possono essere meno che senza filtro.
- I segnali non mostrano gli esperimenti che li hanno contati.

### Funnel

Un funnel è un elenco ordinato di passaggi, come home page, prezzi, registrazione, acquisto. Apri la [sezione Funnel](https://studio.intlayer.org/analytics#funnels), che mostra tutti i tuoi funnel in una griglia. Fai clic su **Crea** per aggiungerne uno.

- Cerca un funnel per nome, oppure per una pagina o un obiettivo dei suoi passaggi. Nei filtri, **Segnali** e **Pagine** mantengono i funnel che usano gli elementi selezionati.
- Trascina una scheda dalla maniglia per disporre la griglia, oppure porta il focus sulla maniglia e premi i tasti freccia. L'ordine viene salvato nel tuo browser.
- Fai clic su **Espandi** su una scheda per vedere i dettagli, oppure passa all'elenco per mostrare ogni funnel a tutta larghezza.

Un funnel aperto passa da **Risultati** a **Modifica** e viceversa. Cambia il suo nome in **Modifica**. Un funnel senza nome prende quello del primo e dell'ultimo passaggio, come `/pricing → signup`.

In **Modifica**, costruisci i passaggi:

- Trascina una pagina o un obiettivo tra due passaggi per inserirlo, oppure fai clic per aggiungerlo alla fine.
- Rilascialo su un passaggio per accettare l'uno o l'altro. È utile per i percorsi tradotti, come `/pricing` o `/tarifs`.
- Trascina un passaggio per riordinarlo, oppure metti il focus sulla maniglia e premi le frecce su e giù.
- Scrivi un percorso con `*` nel campo di ricerca per includere più pagine, come `/blog/*`.

**Risultati** disegna il funnel: si restringe man mano che le visite si perdono. Sotto ogni passaggio leggi quante se ne sono perse, dove sono andate dopo e il tempo mediano fino al passaggio seguente. Espandi **Confronta** per classificare ogni locale, paese o attributo dei tuoi [utenti connessi](#utenti-connessi), e vedere i passaggi in cui uno è nettamente sotto gli altri.

Come vengono contate le visite:

- Una visita corrisponde a una scheda del browser. I visitatori possono aprire altre pagine tra due passaggi.
- I prefissi di locale vengono ignorati: `/fr/pricing` conta come `/pricing`.
- I periodi sono di 7, 30 o 90 giorni. Le visite precedenti al rilascio dei funnel non sono incluse.

I membri del progetto possono salvare i funnel. I reviewer possono costruirne uno ed esplorarlo, ma non salvarlo.

### Eliminare i dati

Gli admin del progetto possono eliminare i dati raccolti in [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), ad esempio per rimuovere le visite di un periodo di test:

- **Elimina i dati del pubblico**: visualizzazioni di pagina, visitatori, località e navigazione. I funnel ripartono da zero.
- **Elimina i dati dei segnali**: gli obiettivi inviati con `track()`.
- **Elimina i dati di esposizione dei contenuti**: quante volte è stato mostrato ogni contenuto.
- **Elimina i risultati di tutti gli esperimenti**: partecipanti e conversioni dei test A/B.
- **Elimina tutti i dati analitici**: tutto quanto sopra.

L'eliminazione riguarda tutti gli ambienti del progetto ed è irreversibile. I funnel salvati, gli esperimenti e i contenuti vengono conservati, e le nuove visite continuano a essere registrate.

## Domande frequenti

<FAQ>

<Question title="Perché Intlayer Analytics non mostra dati su localhost?">

Gli eventi vengono registrati solo quando arrivano dal dominio di `auth.applicationURL`, da un suo sottodominio o da [un altro dominio del progetto](#siti-su-piu-domini). Intlayer ignora gli eventi da `localhost`, dai preview deployment su un altro dominio e le richieste senza header `Origin`. Per un dominio di staging, crea un environment e fai il push del suo URL con `npx intlayer config push --env staging`. Per controllare un sito pubblico, usa il test di setup in Studio o nell'estensione browser di Intlayer.

</Question>

<Question title="Come vedo quali lingue usano i visitatori della mia app React o Next.js?">

Installa `@intlayer/analytics`, imposta `auth.clientId` e mantieni montato il tuo `IntlayerProvider`. Ogni page view registra la locale servita dalla tua app, al primo caricamento, al cambio di route e al cambio di locale. Apri la pagina Analytics in Intlayer Studio, poi la tab **Locales** per classificare il tuo pubblico per lingua. **Location** è una tab separata, così puoi confrontare la lingua servita con il paese del visitatore.

</Question>

<Question title="Posso tracciare quali traduzioni vengono mostrate agli utenti senza aggiungere codice per gli eventi?">

Sì. Quando `useIntlayer` risolve il contenuto da mostrare, l'interprete invia un evento `content_exposure` con la chiave del dizionario, il key path e la locale. Aggiunge la variante quando il contenuto appartiene a un esperimento. Ogni nodo conta una volta per page view, quindi i re-render non gonfiano i numeri. Scrivi chiamate `track()` solo per obiettivi come un'iscrizione o un acquisto.

</Question>

</FAQ>

## Link utili

- [Dizionari Dinamici - Collezioni & Varianti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Riferimento Configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Guida Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
