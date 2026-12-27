---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Traduzioni, database e analisi"
description: "Gestisci traduzioni e database e consulta le statistiche dei tuoi progetti in Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Editor Visivo
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Spostata la sezione «Sincronizzazione live» nella propria pagina (live-sync.md), lasciando qui una breve introduzione con link. Aggiunta sezione Self-Hosting: bootstrap Docker Compose, inventario dei servizi, configurazione SDK, funzionalità opzionali e note di aggiornamento"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Aggiunta documentazione sulla sincronizzazione live"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Sostituito il campo `hotReload` con `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializzazione della cronologia"
author: aymericzip
---

# Intlayer Studio

<iframe title="Editor Visivo + Studio per la tua Web App: Intlayer Spiegato" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Modifica le traduzioni nel CMS multilingue di [Intlayer Studio](https://studio.intlayer.org), gestisci i record del database e analizza le visite al tuo sito.

![Interfaccia CMS di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Indice dei contenuti

<TOC/>

## Orientarsi in Studio

| Guida                                                                                                    | Contenuto                                                               |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [Navigazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/navigation.md)        | Quale URL aprire per ogni attività                                      |
| [Chiavi di accesso](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md) | Creare, rigenerare ed eliminare un client ID e un client secret         |
| [Membri e ruoli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/members.md)        | Invitare il team, scegliere i ruoli, limitare l’accesso                 |
| [Progetti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md)             | Configurazione, ambienti, repository Git, impostazioni IA, eliminazione |
| [Contenuti](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/content.md)             | Dizionari, traduzioni, editor visivo, tag, immagini                     |
| [Organizzazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/organization.md)   | Piano, fatture, crediti IA, SSO, eliminazione                           |
| [Account](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/account.md)               | Password, 2FA, passkey, eliminazione dell’account                       |

<StudioView page="overview" />

## Controllare Studio con un agente IA

Puoi affidare il lavoro in Studio a un agente IA invece di passare da una pagina all'altra. Dizionari, tag, feature flag, A/B test e record del database si gestiscono in due modi:

- **Da Studio**: apri l'assistente IA nella barra in alto. Mostra prima ogni modifica e la applica dopo la tua approvazione.
- **Dal tuo editor di codice**: collega il [server MCP di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md) a Claude Code, Cursor, VS Code o un altro client MCP. Il tuo agente di coding può anche creare progetti, ambienti e chiavi di accesso, e leggere i tuoi analytics.

Entrambi sono limitati ai tuoi permessi. La gestione dei membri, il cambio di piano e l'eliminazione di un progetto o di un'organizzazione restano nella dashboard. Il server MCP prepara gli A/B test come bozze: avviali da Studio. L'assistente IA può aggiungere record al database, ma non modificarli né eliminarli.

<StudioView page="assistant" />

## Comprendere i dizionari remoti

Intlayer distingue tra dizionari 'locali' e 'remoti'.

- Un dizionario 'locale' è un dizionario dichiarato nel tuo progetto Intlayer. Come ad esempio il file di dichiarazione di un pulsante o la tua barra di navigazione. Esternalizzare i contenuti in questo caso non ha senso perché questi contenuti non dovrebbero cambiare spesso.

- Un dizionario 'remoto' è un dizionario gestito tramite Intlayer Studio. Potrebbe essere utile per permettere al tuo team di gestire direttamente i contenuti sul tuo sito web, e mira anche a utilizzare funzionalità di A/B testing e ottimizzazione SEO automatica.

## Editor visivo vs Studio

L'editor [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) è uno strumento che ti permette di gestire i tuoi contenuti in un editor visuale per dizionari locali. Una volta effettuata una modifica, il contenuto verrà sostituito nel codice sorgente. Ciò significa che l'applicazione verrà ricostruita e la pagina ricaricata per mostrare il nuovo contenuto.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

Al contrario, Intlayer Studio gestisce i dizionari remoti in un editor visuale. Le modifiche **non** toccano il tuo codice e, con [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md) attivo, il sito web le mostra automaticamente.

## Integrazione

Per maggiori dettagli su come installare il pacchetto, consulta la sezione pertinente qui sotto:

### Integrazione con Next.js

Per l'integrazione con Next.js, consulta la [guida all'installazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Guida completa per tradurre la tua applicazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)

### Integrazione con Create React App

Per l'integrazione con Create React App, consulta la [guida all'installazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md).

- [i18n in Create React App: guida completa alla traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)

### Integrazione con Vite + React

Per l'integrazione con Vite + React, consulta la [guida all'installazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md).

- [Vite + React i18n - Guida completa per tradurre la tua applicazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_vite+react.md)

## Installare i pacchetti dell'editor e di analytics

Per funzionare appieno, Studio ha bisogno di due pacchetti nella tua applicazione:

- **`@intlayer/editor`** permette a Studio di aprire la tua applicazione nel suo editor visivo, così modifichi i contenuti direttamente sulle tue pagine.
- **`@intlayer/analytics`** registra quali contenuti e quali varianti vedono i tuoi visitatori. Alimenta i report sul pubblico e l'A/B testing di Studio.

Entrambi sono dipendenze opzionali dei pacchetti dei framework (`react-intlayer`, `vue-intlayer`…), quindi spesso sono già installati. Installali esplicitamente se il tuo package manager salta le dipendenze opzionali (ad esempio `npm install --omit=optional`):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Poi imposta `editor.enabled` su `true` nella tua configurazione, come mostrato sotto. Analytics si attiva da solo una volta installato il pacchetto e impostato `auth.clientId`.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)
- [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/ab_testing.md)

## Configurazione

Esegui il seguente comando per accedere all'Intlayer Studio:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Questo aprirà il tuo browser predefinito per completare il processo di autenticazione e ricevere le credenziali necessarie (Client ID e Client Secret) per utilizzare i servizi Intlayer.

Nel file di configurazione di Intlayer, puoi personalizzare le impostazioni di Studio:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... altre impostazioni di configurazione
  auth: {
    /**
     * Obbligatorio
     *
     * L'URL dell'applicazione.
     * Questo è l'URL a cui punta l'editor visuale.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Obbligatorio
     *
     * Client ID e client secret sono necessari per abilitare l'editor.
     * Permettono di identificare l'utente che sta modificando il contenuto.
     * Possono essere ottenuti creando un nuovo client in Intlayer Studio - Progetti (https://studio.intlayer.org/projects).
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Obbligatorio per modificare la tua applicazione dal Studio
     *
     * Permette all'editor visivo di Studio di interagire con la tua applicazione.
     * Predefinito: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Facoltativo
     *
     * Nel caso in cui stiate ospitando autonomamente l'Intlayer Studio, potete impostare l'URL di Studio.
     *
     * L'URL dell'Intlayer Studio.
     * Di default, è impostato su https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Opzionale
     *
     * Nel caso in cui stiate ospitando autonomamente l'Intlayer Studio, potete impostare l'URL del backend.
     *
     * L'URL del backend.
     * Di default, è impostato su https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Se non hai un client ID e un client secret, puoi ottenerli creando un nuovo client in [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

<StudioView page="projects#access-keys" highlight="create" />

> Per vedere tutti i parametri disponibili, fai riferimento alla [documentazione di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md).

- [documentazione di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)

## Utilizzo di Studio

### Invia la tua configurazione

Per configurare l'Intlayer Studio, puoi utilizzare i comandi della [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md).

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Se utilizzi variabili d'ambiente nel file di configurazione `intlayer.config.ts`, puoi specificare l'ambiente desiderato usando l'argomento `--env`:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Questo comando carica la tua configurazione sull'Intlayer Studio.

### Caricare un dizionario

Per trasformare i tuoi dizionari di localizzazione in un dizionario remoto, puoi utilizzare i comandi della [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md).

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Se utilizzi variabili d'ambiente nel file di configurazione `intlayer.config.ts`, puoi specificare l'ambiente desiderato usando l'argomento `--env`:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Questo comando carica i tuoi dizionari di contenuti iniziali, rendendoli disponibili per il recupero asincrono e la modifica tramite la piattaforma Intlayer.

### Modifica il dizionario

Successivamente potrai visualizzare e gestire il tuo dizionario in [Intlayer Studio](https://studio.intlayer.org/dictionary).

<StudioView page="dictionary" />

## Accesso programmatico con l'SDK `@intlayer/api`

Oltre alla CLI e all'editor visivo, Intlayer fornisce un SDK tipizzato nel pacchetto [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Ti permette di usare Studio come un **database di contenuti headless**: puoi recuperare progetti, recuperare dizionari e fare push o aggiornarli direttamente dalla tua applicazione, dai tuoi script o dalla tua pipeline CI.

L'SDK gestisce l'autenticazione per te. Finché il tuo `clientId` e il tuo `clientSecret` sono disponibili (nella configurazione di Intlayer o nell'ambiente), ottiene e aggiorna automaticamente un token di accesso OAuth2 e firma ogni richiesta.

### Installazione

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Come funziona: authenticator + endpoints

L'SDK è suddiviso in **due import separati** di proposito, per mantenere il bundle piccolo:

1. `createIntlayerCMS`: crea un leggero **authenticator**. Contiene solo le credenziali e il token di accesso gestito; non conosce nulla di alcun dominio specifico.
2. `dictionaryEndpoint`, `projectEndpoint`, …, **endpoint binder** per dominio, ognuno importato dal suo sottopercorso (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Passi l'authenticator all'endpoint di cui hai bisogno.

Poiché ogni endpoint è importato separatamente, il tuo bundle include solo i domini che effettivamente utilizzi, importare `dictionaryEndpoint` non porta mai con sé il client del progetto, dell'AI o di alcun altro dominio.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// La configurazione è opzionale: quando omessa, le credenziali vengono lette da
// `@intlayer/config/built`, che risolve le variabili di ambiente
// INTLAYER_CLIENT_ID e INTLAYER_CLIENT_SECRET.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Le credenziali Studio (`clientId` / `clientSecret`) concedono **accesso in scrittura** ai tuoi contenuti. Crea sempre l'authenticator sul **lato server** (server actions, route handlers, script, CI). Non importarlo mai nel codice lato client o esporre le tue credenziali al browser.

Se preferisci non fare affidamento sulla configurazione al momento della build, passa le credenziali esplicitamente:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Opzionale, per backend self-hosted:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Ottieni le tue credenziali creando una nuova chiave di accesso in [Intlayer Studio - Projects](https://studio.intlayer.org/projects).

### Recuperare i progetti

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Elenca i progetti accessibili con le tue credenziali
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Leggi gli insight di localizzazione aggregati del progetto selezionato
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Recuperare i dizionari

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Elenca tutti i dizionari remoti del progetto
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Oppure ottieni un singolo dizionario tramite la sua chiave
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Push e aggiornamento dei dizionari

Usa Studio come database per riscrivere i contenuti:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Crea un nuovo dizionario
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Upsert di un gruppo di dizionari (crearli o aggiornarli in una sola chiamata)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Aggiorna un dizionario esistente
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Suggerimento: riutilizza l'endpoint associato per evitare ripetizioni:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Estrarre un singolo metodo

Ogni metodo dell'endpoint è già autenticato e autonomo (gestisce il proprio token), quindi puoi estrarne uno e passarlo altrove, ad esempio per iniettarlo come dipendenza:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Già autenticato, aggiorna automaticamente il token a ogni chiamata
export const pushDictionaries = dictionary.pushDictionaries;

// Utilizzo
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Live Content consente all'app di riflettere i cambiamenti del contenuto Studio in fase di runtime, nessuna ricostruzione o ridistribuzione richiesta. Quando abilitato, gli aggiornamenti vengono trasmessi a un server Live Content che aggiorna i dizionari letti dall'applicazione.

Per la guida di configurazione completa (configurazione, avvio del server Live Content, workflow di sviluppo locale e vincoli), consulta la [documentazione Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md).

- [documentazione Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/live-sync.md)

## Self-Hosting

Intlayer può funzionare interamente sulla tua infrastruttura. Questo comando prepara lo stack Docker Compose (dashboard, API, database e object storage), con le email inviate tramite la tua chiave Resend o un relay SMTP:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Per la guida di configurazione completa, il riferimento delle variabili di ambiente, le istruzioni di aggiornamento e le procedure di backup/restore, consulta la [Guida Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [Guida Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

## Debug

Se riscontri problemi con Studio, verifica quanto segue:

- L'applicazione è in esecuzione.

- La configurazione [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md#auth-configuration) è impostata correttamente nel file di configurazione di Intlayer.
  - Campi obbligatori:
    - `auth.applicationURL` corrisponde all'URL della tua applicazione.
    - L'URL di Studio (`studio.url`), se ospiti Studio autonomamente.

- Assicurati che la configurazione del progetto sia stata inviata a Intlayer Studio.

- Il pacchetto `@intlayer/editor` è installato nella tua applicazione e `editor.enabled` è `true`.

- L'editor visivo utilizza un iframe per visualizzare il tuo sito web. Assicurati che la Content Security Policy (CSP) del tuo sito consenta l'URL di Studio come `frame-ancestors` ('https://studio.intlayer.org' per impostazione predefinita). Controlla la console dell'editor per eventuali errori.

## Domande frequenti

<FAQ>

<Question title="Qual è la differenza tra Intlayer Studio e l'editor visivo?">

L'[editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md) modifica i dizionari locali e scrive le modifiche nel tuo codice: l'app viene ricostruita e la modifica passa per la consueta revisione e il consueto deployment. Studio modifica i dizionari remoti: il tuo codice resta intatto e, con Live Content attivo, il sito in esecuzione recepisce la modifica senza deployment. I team spesso usano entrambi: l'editor per i contenuti degli sviluppatori, Studio per i contenuti che il marketing cambia ogni settimana.

- [editor visivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

</Question>
<Question title="Quanto aggiunge l'i18n alla dimensione del mio bundle?">

Molto meno di una configurazione basata su namespace, perché una pagina non scarica mai un catalogo che non renderizza. Il markup renderizzato lato server risolve i suoi contenuti sul server, e il compilatore in fase di build sostituisce le chiamate `useIntlayer` con le esatte voci del dizionario che un componente utilizza, quindi le chiavi e le lingue non utilizzate vengono eliminate. I [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md) suddividono il resto per locale. Misurato rispetto alle alternative abituali, Intlayer riduce la dimensione del bundle e delle pagine fino al 50%. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md) e il [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md).

- [dizionari dinamici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/index.md)
- [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/benchmark/index.md)

</Question>
<Question title="Posso migrare da `i18next`, `next-intl` o `react-i18next` senza riscrivere i miei componenti?">

Sì, e ci sono due percorsi. Puoi migrare il contenuto progressivamente con la [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md) o la [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md). Oppure puoi mantenere interamente la tua API attuale: gli [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md) espongono esattamente la stessa API di `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` e `Lingui`, ma servita dai dizionari Intlayer, quindi cambiano gli import e il codice dei componenti no.

- [guida alla migrazione da i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_i18next_to_intlayer.md)
- [guida alla migrazione da next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration_from_next-intl_to_intlayer.md)
- [adattatori di compatibilità](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compat/index.md)

</Question>
<Question title="Posso mantenere i miei file di traduzione JSON esistenti?">

Sì. Il [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md) mantiene i tuoi file `/messages/{locale}/{namespace}.json` come fonte di verità e genera dizionari Intlayer da essi, in entrambe le direzioni. Un [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md) fa lo stesso per i cataloghi gettext, e i [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md) ti permettono di dividere il contenuto per lingua invece di raggruppare i locale in un unico file.

- [plugin di sincronizzazione JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-json.md)
- [plugin di sincronizzazione PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/plugins/sync-po.md)
- [file per locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/per_locale_file.md)

</Question>
<Question title="Devo spostare il mio contenuto chiave per chiave?">

No. Esegui `npx intlayer extract` e Intlayer legge i tuoi file sorgente, estrae le stringhe visibili all'utente e scrive un file `.content` accanto a ciascuno, così puoi rivedere un diff invece di copiare le stringhe in un catalogo una alla volta. Vedi il [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/extract.md)

Per una pipeline completamente automatizzata, il [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md) fa lo stesso in fase di build sul codice sorgente JSX, TSX, Vue e Svelte, generando i dizionari ad ogni modifica così non ci sono chiavi da mantenere a mano. Funziona per analisi statica, quindi le stringhe che esistono solo a runtime restano fuori portata, e ha bisogno di alcune annotazioni per distinguere il testo visibile all'utente dalla logica applicativa.

- [Compilatore Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md)

</Question>
<Question title="Quali strumenti di editor e agenti AI sono disponibili?">

Cinque componenti, tutti opzionali:

- **[Estensione VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/vs_code_extension.md)**: salta da una chiave `useIntlayer` al file di contenuto che la dichiara, estrai il contenuto da un componente ed esegui build, fill, test, push e pull dalla palette dei comandi o da una scheda Intlayer dedicata.
- **[Server LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/lsp.md)**: la stessa consapevolezza in qualsiasi editor che parla LSP, con vai alla definizione, trova tutti i riferimenti, anteprime al passaggio del mouse di un valore tradotto, autocompletamento di chiavi e campi, e un avviso quando una chiave non è dichiarata da nessuna parte. Risolve anche le chiamate `i18next`, `react-i18next`, `next-intl` e `use-intl`, il che aiuta durante la migrazione.
- **[Server MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/mcp_server.md)**: espone la documentazione di Intlayer e la CLI a Cursor, VS Code, Claude Desktop, Claude Code e ChatGPT, così un assistente risponde in base alla documentazione aggiornata invece di tirare a indovinare, e può eseguire da solo comandi come `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/agent_skills.md)**: competenze mirate come `intlayer-config`, `intlayer-cli` e `intlayer-content`, più una per framework, che insegnano a un agente la tua configurazione di routing e i tipi di nodo dei contenuti.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/eslint.md)**: `no-raw-text` segnala le stringhe hardcoded, con ulteriori regole per le chiavi statiche dei dizionari e i contenuti non utilizzati.

</Question>
<Question title="Quale contenuto dovrebbe essere spostato in Studio?">

Contenuto che cambia spesso e non appartiene a una release: testi della landing page, formulazione dei prezzi, annunci, tutto ciò che un team di marketing possiede. Il contenuto che fa parte dell'interfaccia, come le etichette dei pulsanti e gli errori dei form, è meglio lasciarlo come dizionari locali, dove viene rivisto insieme al codice che lo usa.

</Question>
<Question title="Cosa succede se Studio non è raggiungibile?">

L'applicazione ricade sulla dichiarazione locale del dizionario, quindi un guasto di rete o un'interruzione degrada al contenuto spedito con la tua build invece che a una pagina vuota. Ecco perché è importante mantenere una dichiarazione locale per ogni dizionario remoto.

</Question>
<Question title="Posso auto-ospitare Studio?">

Sì. Studio può girare sulla tua infrastruttura, che è la risposta abituale quando il contenuto non deve lasciare la tua rete. Vedi [auto-ospitare Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md).

- [auto-ospitare Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>
<Question title="Gli editor di contenuti hanno bisogno di uno sviluppatore per pubblicare una modifica?">

No, è questo il punto dei dizionari remoti: un editor cambia il testo in Studio e, con [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md) attivo, il sito in esecuzione lo riflette senza aspettare una build.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/live.md)

</Question>
<Question title="Posso automatizzare Studio invece di usare l'interfaccia?">

Sì. L'SDK `@intlayer/api` espone gli stessi endpoint dell'interfaccia, così puoi recuperare progetti, leggere dizionari e inviare aggiornamenti da uno script o una pipeline. La sezione qui sopra mostra l'autenticatore e gli endpoint.

</Question>
<Question title="Studio supporta l'A/B testing delle traduzioni?">

Sì. I dizionari remoti supportano le [varianti di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md), e gli [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md) riportano come ogni variante viene esposta, così una modifica di formulazione può essere misurata invece che discussa.

- [varianti di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md)
- [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/analytics.md)

</Question>
<Question title="Studio è gratuito?">

La libreria Intlayer, la CLI, il compilatore e l'editor visivo sono gratuiti e open source sotto licenza Apache 2.0. Studio ospitato è un servizio a pagamento opzionale, e può essere [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) invece.

- [auto-ospitato](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)

</Question>

</FAQ>
