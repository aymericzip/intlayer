---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Integrazione CI/CD di Intlayer per le traduzioni"
description: Scopri come integrare Intlayer nella tua pipeline CI/CD per la gestione e il deployment automatizzato dei contenuti.
keywords:
  - CI/CD
  - Integrazione Continua
  - Deployment Continuo
  - Automazione
  - Internazionalizzazione
  - Documentazione
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizializza la cronologia"
author: aymericzip
---

# Generazione Automatica delle Traduzioni in una Pipeline CI/CD

Intlayer consente la generazione automatica delle traduzioni per i tuoi file di dichiarazione dei contenuti. Ci sono diversi modi per raggiungere questo obiettivo a seconda del tuo flusso di lavoro.

## Indice dei contenuti

<TOC/>

## Nella tua pipeline CI

`intlayer init ci` scrive due job, eseguiti a ogni pull request o merge request:

- **fill** traduce con l'IA il contenuto mancante della pull request, poi lo committa sul branch.
- **test** fallisce quando mancano traduzioni nelle locale obbligatorie.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

Su GitHub, anche la [GitHub App di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/github_app.md) può proporre questi file in una pull request.

Il provider viene dedotto dal remote `origin`. Impostalo con `--provider <github|gitlab|bitbucket|codeberg>`.

| Provider                     | File                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions               | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, anche self-hosted | `.gitlab/intlayer.gitlab-ci.yml`, incluso da `.gitlab-ci.yml`                  |
| Bitbucket Pipelines          | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)   | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Un `.gitlab-ci.yml` o `bitbucket-pipelines.yml` esistente non viene mai modificato: il comando stampa le righe da aggiungere.

### Dare alla pipeline l'accesso all'IA

Aggiungi una di queste opzioni ai secret o alle variabili del repository:

- `AI_API_KEY`: la tua chiave di un provider IA. `AI_PROVIDER` e `AI_MODEL` selezionano il modello.
- `INTLAYER_CLIENT_ID` e `INTLAYER_CLIENT_SECRET`: la tua [chiave di accesso Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md). Su GitHub e Codeberg, decommenta anche queste righe nel workflow.

Dove aggiungerle:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Lascia "Protect variable" deselezionato.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Permettere a GitLab di fare push delle traduzioni

Il job GitLab ha bisogno del permesso di push. Consenti le richieste Git push in Settings → CI/CD → Job token permissions, oppure aggiungi una variabile `INTLAYER_GIT_TOKEN` con un project access token con lo scope `write_repository`.

### Il codice dei componenti come contesto

Il job gira in un checkout del tuo codice, quindi `intlayer fill` invia all'IA, come in locale, il sorgente dei componenti estratti dal [compilatore](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/compiler.md). Modificare un componente basta a selezionare il suo dizionario. Aggiungi `--no-component-context` al comando per disattivarlo.

> In un monorepo, `--ci` esegue ogni comando in tutti i progetti Intlayer del repository.

> `--git-diff` seleziona solo il contenuto modificato rispetto al branch di destinazione, impostato con `--git-diff-base` (predefinito `origin/main`).

- [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

## Utilizzo di Studio

Con Intlayer, puoi adottare un flusso di lavoro in cui viene dichiarata localmente una sola lingua, mentre tutte le traduzioni sono gestite da remoto tramite Studio. Questo permette che contenuti e traduzioni siano completamente separati dal codice, offrendo maggiore flessibilità agli editor di contenuti e abilitando il caricamento dinamico dei contenuti (senza bisogno di ricostruire l'applicazione per applicare le modifiche).

<StudioView page="translate" />

### Configurazione di Esempio

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Le locale opzionali saranno gestite in remoto
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Credenziali Studio, se usi Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Aiuta a generare traduzioni coerenti
  },
};

export default config;
```

Per saperne di più sul Studio, consulta l[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md)

## Uso di Husky

Puoi integrare la generazione delle traduzioni nel tuo flusso di lavoro Git locale usando [Husky](https://typicode.github.io/husky/).

### Configurazione di Esempio

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Le locale opzionali saranno gestite in remoto
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Aiuta a generare traduzioni coerenti
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Per assicurare che i dizionari siano aggiornati
npx intlayer fill --unpushed --mode complete    # Compila solo il contenuto mancante, non aggiorna quello esistente
```

> Per maggiori informazioni sui comandi CLI di Intlayer e sul loro utilizzo, consulta la [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md).

- [documentazione CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)

> Se hai più app nel tuo repository che utilizzano istanze separate di Intlayer, puoi usare l'argomento `--base-dir` in questo modo:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## Domande frequenti

<FAQ>

<Question title="Perché il check dei test di Intlayer è ancora rosso dopo che il job fill ha fatto il commit delle traduzioni?">

Su GitHub Actions, i workflow fill e test partono insieme sulla pull request, quindi il job di test controlla il commit precedente alle traduzioni. Il messaggio di commit del bot contiene `[skip ci]`, il che significa che non parte nessuna nuova run. Rilancia il job di test una volta che fill ha fatto il push, oppure fai il push di un altro commit sul branch.

</Question>

<Question title="Perché il workflow fill di Intlayer non viene eseguito sulle pull request dai fork?">

Il workflow GitHub generato salta i fork di proposito: una pull request da un fork non ha accesso ai secret del tuo repository e non può ricevere un push dal job. Il workflow di test non richiede nessuna chiave AI. Per tradurre il contenuto del contributor, esegui tu `intlayer fill` su un branch del repository principale.

</Question>

<Question title="Il job CI traduce l'intero progetto a ogni pull request?">

No. Il comando generato è `intlayer fill --git-diff --mode complete`, confrontato con il branch di destinazione. Seleziona il contenuto modificato dalla pull request e compila le traduzioni mancanti senza riscrivere quelle esistenti. Vedi il [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md) per gli altri filtri.

</Question>

</FAQ>
