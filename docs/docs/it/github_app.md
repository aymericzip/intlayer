---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "GitHub App di Intlayer: automatizza le traduzioni nelle pull request"
description: "Installa la GitHub App di Intlayer per tradurre i contenuti mancanti nelle tue pull request, verificare i locale obbligatori e fare il commit delle modifiche di Intlayer Studio nel tuo repository."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Traduzione automatica
  - CI/CD
  - Intlayer
  - Localizzazione
  - Strumenti di sviluppo
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Cronologia iniziale"
author: aymericzip
---

# GitHub App: automatizza le traduzioni nelle tue pull request

La [GitHub App di Intlayer](https://github.com/apps/intlayer-i18n) collega il tuo repository a Intlayer. Una volta installata:

- apre una pull request con i workflow che traducono e verificano i tuoi contenuti,
- permette a [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md) di fare commit nei repository che hai scelto, senza dipendere dall'account GitHub di un membro del team.

La build del tuo codice viene eseguita nelle tue GitHub Actions, non sui server di Intlayer.

## Configurare l'app

<Steps>

<Step number={1} title="Prepara il tuo repository">

Il tuo branch predefinito deve contenere un file `intlayer.config`. Se non lo hai ancora, esegui:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Puoi anche installare prima l'app: apre la sua pull request quando il file arriva sul branch predefinito.

</Step>

<Step number={2} title="Installa l'app">

L'app si installa dalla sua pagina su GitHub. Questa pagina non è il repository del codice sorgente di Intlayer, e non viene aggiunto nulla al tuo computer o alle tue dipendenze.

1. Apri la [pagina dell'app Intlayer](https://github.com/apps/intlayer-i18n) e fai clic su **Install**.
2. Scegli il tuo account o la tua organizzazione.
3. Seleziona **Only select repositories**, poi i repository che usano Intlayer.
4. Fai clic su **Install**.

GitHub dà all'app l'accesso solo a questi repository. L'app apre poi una pull request in ognuno di quelli che hanno un file `intlayer.config`.

In un'organizzazione, un owner potrebbe dover approvare l'installazione.

</Step>

<Step number={3} title="Aggiungi una chiave IA">

Il workflow di traduzione ha bisogno di accedere a un'IA. Nel tuo repository, apri **Settings → Secrets and variables → Actions** e aggiungi una di queste opzioni:

- `AI_API_KEY`: la chiave del tuo provider IA. Il predefinito è OpenAI. Per usarne un altro, modifica `AI_PROVIDER` e `AI_MODEL` in `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: la tua [chiave di accesso Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/access_keys.md). Decommenta anche le righe corrispondenti in `intlayer-fill.yml`.

Senza chiave, il passaggio di traduzione viene saltato e il workflow resta verde.

</Step>

<Step number={4} title="Fai il merge della pull request">

L'app apre una pull request chiamata **ci: add Intlayer workflows**. Controllala, poi fai il merge. Aggiunge:

| File                                  | A ogni pull request                                                                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Traduce i contenuti mancanti e ne fa il commit sul branch                                                                                      |
| `.github/workflows/intlayer-test.yml` | Fallisce quando mancano traduzioni in un [locale obbligatorio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md) |

I comandi corrispondono al tuo package manager e al tuo monorepo, se ne hai uno. I file già esistenti non vengono modificati.

</Step>

<Step number={5} title="Collega il repository a Studio" isOptional={true}>

Segui questo passaggio per permettere a Studio di fare il commit delle sue modifiche nel tuo repository, o di avviare la tua pipeline quando i contenuti cambiano.

1. Apri [/projects#repository](https://studio.intlayer.org/projects#repository) e fai clic su **GitHub**.
2. Seleziona il repository. Il tuo account GitHub deve avere accesso in scrittura.
3. Attiva le opzioni che ti servono, ad esempio **Esegui il commit delle modifiche di Studio nel repository**.

<StudioView page="projects#repository" highlight="provider" />

Se il repository era già collegato prima di installare l'app, scollegalo e ricollegalo. Studio userà allora l'app al posto del tuo account GitHub.

</Step>

</Steps>

## Verificare che funzioni

Apri una pull request che aggiunge un testo solo nella tua lingua predefinita. **Intlayer Fill** fa il commit delle traduzioni mancanti sul branch.

## Permessi

| Permesso          | Accesso             | A cosa serve                                                                                           |
| ----------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| **Contents**      | Lettura e scrittura | Trovare la tua configurazione e fare il commit dei contenuti                                           |
| **Pull requests** | Lettura e scrittura | Aprire la pull request di configurazione e proporre le modifiche di Studio quando un branch è protetto |
| **Workflows**     | Lettura e scrittura | Aggiungere i file dei workflow                                                                         |
| **Metadata**      | Sola lettura        | Richiesto da GitHub per ogni app                                                                       |

Per cambiare i repository selezionati o disinstallare l'app, apri **Settings → Applications → Installed GitHub Apps** su GitHub. Per un'organizzazione, apri **Settings → GitHub Apps** nell'organizzazione.

## Domande frequenti

<FAQ>

<Question title="Perché l'app non ha aperto una pull request?">

L'app non fa nulla quando:

- il branch predefinito non ha un file `intlayer.config`,
- i due file dei workflow esistono già,
- ha già aperto questa pull request in passato, anche se l'hai chiusa.

Nell'ultimo caso, aggiungi tu i workflow con `npx intlayer init ci`.

</Question>

<Question title="Mi serve l'app per usare Intlayer in GitHub Actions?">

No. `npx intlayer init ci` scrive gli stessi workflow. Vedi [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md).

</Question>

<Question title="Funziona con GitLab, Bitbucket o Codeberg?">

L'app è solo per GitHub. Per gli altri provider, usa `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Perché la mia pull request attende i check dopo le traduzioni?">

Il commit di **Intlayer Fill** non riavvia i tuoi workflow. Se il tuo branch richiede dei check, fai il push di un altro commit sulla pull request per eseguirli.

</Question>

</FAQ>

## Documentazione correlata

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/CI_CD.md)
- [Progetti Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/studio/projects.md)
- [Completare le traduzioni con la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/fill.md)
