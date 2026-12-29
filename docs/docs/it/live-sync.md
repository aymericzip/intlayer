---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Aggiorna i contenuti della tua app in produzione senza rebuild
description: Aggiorna i contenuti di un'applicazione in esecuzione, anche in produzione, da Intlayer Studio o dall'editor visuale, senza ricompilarla né ridistribuirla.
keywords:
  - Sincronizzazione live
  - Live Content
  - Studio
  - Editor Visivo
  - Internazionalizzazione
  - Documentazione
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit e SolidStart renderizzano il nuovo contenuto sul server, route `/_intlayer/health`, opzione `--snapshot`, `intlayer live` si ferma con la tua app. Rinominata la configurazione `liveSync` in `liveContent`. Modalità proxy (`intlayer live 3000:4143`), route live sotto `/_intlayer`, `liveSyncURL` facoltativo (solo origin), le pagine si aggiornano senza ricaricare in ogni modalità di importazione, nulla viene scritto in `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Spostato dalla documentazione del CMS Intlayer in una pagina dedicata"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Aggiunta documentazione sulla sincronizzazione live"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Sostituito il campo `hotReload` con `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content aggiorna i contenuti di un'app in esecuzione, anche in produzione, senza rebuild né nuovo deploy: le modifiche fatte in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) o nell'editor visuale la raggiungono. Le pagine aperte si aggiornano senza ricaricare, e il tuo server renderizza il nuovo contenuto.

La tua app mantiene il contenuto del suo build. `intlayer live` gira accanto ad essa, tiene in memoria le modifiche di Studio e serve solo i dizionari cambiati dal build. Non scrive mai in `.intlayer`, quindi funziona in container in sola lettura.

## Indice

<TOC/>

## Attivare Live Content

<Steps>
<Step number={1} title="Attivalo nella configurazione">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Chiave di accesso del tuo progetto, per ricevere le modifiche di Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Rifai il build della tua app dopo questa modifica: ogni dizionario porta con sé una revisione con cui Live Content fa il confronto. Live Content funziona con ogni `importMode`.

Le route live sono sempre sotto `/_intlayer`. Senza `liveContent.url`, le pagine le cercano sull'origin della tua app: la modalità proxy qui sotto le serve lì, quindi funziona su qualsiasi dominio senza modifiche a CORS o CSP.

</Step>
<Step number={2} title="Avvia la tua app dietro intlayer live">

`intlayer live 3000:4143` ascolta sulla porta `3000`, avvia la tua app sulla porta `4143`, le inoltra ogni richiesta e serve le route live sotto `/_intlayer`. La tua app riceve la sua porta nella variabile d'ambiente `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite non legge `PORT`: assegnagli la seconda porta con `--port`. Con `--strictPort`, Vite si ferma invece di passare a un'altra porta quando questa è occupata.

  </Tab>
  <Tab label="Server Node" value="node">

Per un server generato da TanStack Start, React Router, Nuxt, SvelteKit, SolidStart o Astro che legge `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

L'app gira su un dispositivo, non dietro un proxy: avvia `intlayer live` da solo e punta `liveContent.url` all'IP del tuo computer.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 sull'emulatore Android
},
```

  </Tab>
</Tabs>

Senza porte, `intlayer live` gira da solo e non serve la tua app. Imposta `liveContent.url` sul suo origin, senza percorso: `intlayer live` ascolta sulla porta di questo URL (`4000` se non ne ha una).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` si ferma all'avvio quando una `liveContent.url` locale non punta alla porta su cui ascolta, come `http://localhost:4000` con `intlayer live 3000:4143`. Dietro un reverse proxy, dove l'URL pubblico ha un'altra porta, imposta `liveContent.port` sulla porta su cui ascolta `intlayer live`.

</Step>
<Step number={3} title="Modifica un dizionario in Studio">

Apri la tua app e salva una modifica in Studio: i componenti che mostrano questo dizionario si aggiornano entro pochi secondi.

</Step>
</Steps>

## Due modi di eseguire intlayer live

|                             | Dietro `intlayer live` (proxy)                | Sulla propria porta                                                         |
| --------------------------- | --------------------------------------------- | --------------------------------------------------------------------------- |
| Comando                     | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                         |
| `liveContent.url`           | Non impostato                                 | Origin pubblico di `intlayer live`                                          |
| Porte pubbliche             | Una                                           | Due: la tua app e `intlayer live`                                           |
| `connect-src` della tua CSP | Nessuna modifica                              | Deve consentire `liveContent.url`                                           |
| Se `intlayer live` è fermo  | Lo è anche il tuo sito                        | Il tuo sito mantiene l'ultimo contenuto ricevuto                            |
| Sceglilo quando             | Avvii tu il server della tua app              | La tua app è statica su un CDN, su un dispositivo o già dietro il tuo proxy |

### Dietro intlayer live

![Modalità proxy: il browser parla solo con intlayer live, che inoltra le sue richieste al tuo server web e riceve le modifiche da Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` si connette a Studio con la tua chiave di accesso e riceve ogni modifica.
2. Inoltra ogni richiesta al tuo server web, tranne quelle sotto `/_intlayer`.
3. Il browser riceve le pagine e le modifiche dallo stesso origin.

### Sulla propria porta

![Porta separata: il browser riceve le pagine dal tuo server web e le modifiche da intlayer live, che ascolta su un'altra porta](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` si connette a Studio con la tua chiave di accesso e riceve ogni modifica.
2. Il tuo server web legge il contenuto modificato da `intlayer live` per renderizzare le pagine.
3. Il browser riceve le pagine dal tuo sito e le modifiche da `liveContent.url`.

## Come si aggiorna il contenuto

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **I browser** tengono aperto un flusso di eventi mentre un componente mostra contenuto. Quando un dizionario che mostrano cambia, caricano quel dizionario solo nel locale mostrato, poi renderizzano di nuovo i componenti che lo leggono.
- **Il tuo server** tiene in memoria i dizionari modificati: il rendering di una pagina non invia mai una richiesta. Avviato da `intlayer live` (`--with`), parte con il contenuto attuale e riceve le modifiche man mano che avvengono. Avviato da solo, controlla lo stato al massimo una volta al secondo durante il rendering, e nel frattempo serve il contenuto precedente.
- **React Native** controlla lo stato ogni 10 secondi mentre l'app è in primo piano.

Ogni framework renderizza la modifica nel modo seguente:

| Framework                                                 | Rendering sul server                                                                                  | Browser                                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Next.js                                                   | Renderizza il nuovo contenuto e lo invia con l'HTML. Le pagine aperte aggiornano i Server Components. | Fa l'hydration con il contenuto inviato dal server, poi segue le modifiche.    |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Renderizza il nuovo contenuto e lo invia con l'HTML.                                                  | Fa l'hydration con il contenuto inviato dal server, poi segue le modifiche.    |
| Altri server (Angular, Preact, Lit, Solid 2, Vue SSR)     | I componenti renderizzano il contenuto del build.                                                     | Fanno l'hydration con il contenuto del build, poi mostrano il nuovo contenuto. |
| App Vite a pagina singola                                 | Nessuno.                                                                                              | Mostra il nuovo contenuto.                                                     |
| Pagine Astro, loader, route API (`getIntlayer`)           | Legge il nuovo contenuto.                                                                             | Le island seguono il loro framework qui sopra.                                 |
| React Native                                              | Nessuno.                                                                                              | Mostra il nuovo contenuto.                                                     |

SvelteKit ha bisogno di un hook per inviare il contenuto con l'HTML. Senza, i componenti renderizzano sul server il contenuto della build:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` è il tuo hook esistente, se ne hai uno
export const handle = sequence(handleLiveContent, handleLocale);
```

Dopo una modifica, le pagine Next.js aperte aggiornano i Server Components in un momento casuale entro 3 secondi, per non raggiungere tutte insieme il tuo server.

I [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/feature_flags.md) usano la stessa connessione. Senza Live Content, `intlayer build` include i valori dei flag e gli esperimenti di Studio quando è configurata una chiave di accesso.

## Con Intlayer Database

`intlayer live` serve anche [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md):

- Le letture che i browser fanno sulle tabelle `publicRead` restano in memoria finché una delle loro tabelle non cambia, per 60 secondi al massimo. Se `intlayer live` non risponde, il browser interroga il backend di Intlayer.
- Con `database.exposeFunctions: true`, il browser può chiamare le [funzioni `query` e `mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_database.md#eseguire-il-tuo-codice-sul-server) dei tuoi file `.db`. Vengono eseguite in `intlayer live`, con le sue variabili d'ambiente e i tuoi file `.env`.

## Distribuire Live Content

<Steps>
<Step number={1} title="Esponi una sola porta">

In modalità proxy, la tua app e le route live condividono la porta pubblica (`3000` sopra). Con Docker, pubblica solo questa porta. Dietro un dominio, inoltra l'intero sito verso di essa: non servono sottodomini né route aggiuntive.

</Step>
<Step number={2} title="Mantieni il flusso di eventi senza buffer">

`intlayer live` risponde a `/_intlayer/events` con `X-Accel-Buffering: no`, che nginx rispetta. Per un altro reverse proxy o load balancer, disattiva il buffering delle risposte per questo percorso e consenti le connessioni che restano aperte.

</Step>
<Step number={3} title="Fai in modo che raggiunga il backend di Intlayer">

`intlayer live` mantiene aperta una connessione HTTPS verso `studio.backendURL` (`https://back.intlayer.org` per impostazione predefinita) per ricevere le modifiche di Studio. Consenti questa connessione in uscita.

</Step>
<Step number={4} title="Riavviare senza Studio" isOptional={true}>

All'avvio, `intlayer live` carica le modifiche fatte in Studio dopo la build, poi avvia la tua app. Attende al massimo 3 secondi: se Studio non risponde in tempo, l'app parte con il contenuto della sua build e si aggiorna quando Studio risponde.

Per partire invece con l'ultimo contenuto ricevuto, dagli un file su un volume che sopravvive ai riavvii:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Un file più vecchio della build viene ignorato.

</Step>
</Steps>

## Verificare che funzioni

### Con l'estensione del browser

L'[estensione Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/chrome_extension.md) testa sul tuo sito distribuito ogni collegamento degli schemi qui sopra. Invia prima la configurazione con `npx intlayer config push`, così Studio sa che il progetto usa Live Content.

1. Apri il tuo sito, poi l'estensione, e clicca su **Test del server live**.
2. Accedi a Studio e clicca su **Testa il server live** nella riga **Contenuti live**.

Studio invia un test a `intlayer live`, e l'estensione verifica che la tua pagina possa leggerlo:

| Collegamento                        | Quando fallisce                                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Da Studio a `intlayer live`         | Verifica che `intlayer live` sia in esecuzione, che la sua chiave di accesso appartenga a questo progetto e ambiente, e che raggiunga `studio.backendURL`. |
| `intlayer live` e il tuo server web | Proxy: la tua app deve ascoltare sulla seconda porta. Porta separata: solo un avviso, perché un sito statico non ha un server che legga le modifiche.      |
| Da `intlayer live` al browser       | Controlla `liveContent.url`, il `connect-src` della CSP, `auth.applicationURL` e che nessun reverse proxy metta in buffer `/_intlayer/events`.             |

### Con una richiesta

`/_intlayer/health` risponde con lo stato di `intlayer live`. In modalità proxy chiamalo sul tuo sito, sulla propria porta chiamalo su `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, oppure `standalone` sulla propria porta.
- `isStudioConnected`: se la connessione a Studio è aperta.
- `lastCheckId`: ultimo test inviato da Studio.
- `isApplicationReachable`: se la tua app risponde sulla sua porta. `null` sulla propria porta.
- `isReadByServer`: se un server ha letto le route live dall'avvio di `intlayer live`.

## Note e vincoli

- Una pagina renderizzata in build (statica) viene servita con il contenuto della sua build. I suoi componenti mostrano le modifiche nel browser, tranne i Server Components di Next.js: rendi dinamica la pagina per aggiornarli.
- `intlayer live` si ferma quando si ferma l'app avviata da `--with`, con lo stesso exit code: il container o il process manager riavvia entrambi.
- Con un `liveContent.url` su un'origine diversa da quella del sito, solo le pagine dei domini di `auth.applicationURL` e le pagine locali possono leggere le route live. Le altre origini ricevono un `403`.
- Una `liveContent.url` su un origin diverso da quello del tuo sito deve essere consentita nel `connect-src` della tua policy di sicurezza (CSP).
- Se `intlayer live` non è raggiungibile, le pagine aperte mantengono l'ultimo contenuto ricevuto e si riconnettono da sole.
- Le route `/_intlayer` sono pubbliche e in sola lettura. L'unica eccezione sono le funzioni dei tuoi file `.db`, quando `database.exposeFunctions` è attivo. Contenuti e flag cambiano solo in Studio, con un account o una chiave di accesso autorizzati a scrivere. `clientSecret` non raggiunge mai il browser.
- I visitatori possono leggere tutti i flag e i dizionari serviti. Non inserirvi mai un secret e verifica i permessi sul tuo server, non con un flag.

## FAQ

<FAQ>

<Question title="intlayer live scrive nella cartella .intlayer?">

No. Legge `.intlayer` all'avvio e tiene in memoria le modifiche di Studio. Il tuo container può montarla in sola lettura.

</Question>
<Question title="Live Content rallenta le mie pagine?">

No. I componenti non aspettano mai Live Content: finché un dizionario modificato non è caricato, mostrano il contenuto precedente. Vengono caricati solo i dizionari cambiati dal build. Un build senza `liveContent` rimuove il codice di Live Content dal bundle.

</Question>
<Question title="Ho bisogno di importMode: 'fetch'?">

No. Ogni modalità di import segue le modifiche di Studio.

</Question>

</FAQ>

## Link utili

- [Estensione del browser](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)
- [Editor Visivo di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)
- [Riferimento di configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)
- [Guida al Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md)
