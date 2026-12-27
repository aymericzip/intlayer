---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: configurare Intlayer nel progetto"
description: "Esegui intlayer init per aggiungere Intlayer a un progetto esistente: rileva il tuo framework o la tua libreria i18n attuale, installa i pacchetti, scrive la configurazione e collega il tuo bundler."
keywords:
  - Inizializza
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci genera le pipeline di GitLab CI, Bitbucket Pipelines e Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Scrivere regole di contenuto al posto di `compiler.output` e dei plugin sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Aggiunto init editor. Aggiunto init database. Aggiunto init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Documentati la configurazione dei framework, il rilevamento delle librerie i18n, le domande interattive e init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init registra anche i plugin di lint / Prettier; aggiunto init ai; i file .content vengono ignorati nelle route TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init installa solo i pacchetti e configura il framework; aggiunto un sottocomando per ogni passaggio; --interactive fallisce senza terminale"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Aggiunta del sottocomando init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Aggiunta opzione --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Aggiunto comando init"
author: aymericzip
---

# Inizializza Intlayer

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

`intlayer init` aggiunge Intlayer a un progetto esistente. Rileva il tuo framework, il tuo package manager e la libreria i18n che usi già, poi installa i pacchetti e scrive la configurazione per te. Al termine, segui la guida del tuo framework per dichiarare i tuoi contenuti.

Tutto il resto (traduzione con IA, workflow di CI, skill per agenti, server MCP, strumenti per l'editor, Studio, editor visuale, analytics, database, infrastruttura) è opzionale: sceglilo dalla [checklist di `--interactive`](#modalita-interattiva) oppure esegui il suo [sottocomando dedicato](#configurare-un-passo-alla-volta).

## Indice

<TOC/>

## Cosa fa

Eseguito dalla root del progetto, `intlayer init`:

1. **Installa i pacchetti** per il tuo stack (ad es. `intlayer`, `react-intlayer`, `vite-intlayer`) e aggiorna i pacchetti Intlayer obsoleti.
2. **Crea il file di configurazione**: `intlayer.config.ts`, oppure `intlayer.config.mjs` in un progetto JavaScript. Un file di configurazione esistente non viene mai sovrascritto.
3. **Configura TypeScript**: aggiunge i tipi di Intlayer (`.intlayer/**/*.ts`) a ogni `tsconfig.json`.
4. **Aggiorna `.gitignore`**: aggiunge la cartella generata `.intlayer` a un file esistente (saltalo con `--no-gitignore`).
5. **Collega il tuo framework**, vedi la [tabella qui sotto](#configurazione-del-framework).
6. **Registra i plugin di lint e formattazione**: se il progetto usa ESLint (9+) o oxlint, oppure formatta con Prettier, installa `eslint-plugin-intlayer` / `prettier-plugin-intlayer` e li aggiunge alla tua configurazione. Se non può modificare una configurazione in sicurezza, mostra lo snippet da incollare.

La configurazione generata dichiara solo l'inglese, o le locale dei file di messaggi JSON che trova. Aggiungi le tue in `internationalization.locales` ([riferimento della configurazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/configuration.md)).

### Configurazione del framework

| Framework                                                                     | Cosa modifica `init`                                                                                                                                                                         |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                            | Avvolge `next.config.ts` con `withIntlayer()`, crea `proxy.ts` (`middleware.ts` prima di Next.js 16), sposta le tue pagine in `app/[locale]` e avvolge il layout root con `IntlayerProvider` |
| Next.js Pages Router                                                          | Avvolge `next.config.ts` con `withIntlayer()`                                                                                                                                                |
| TanStack Start (React)                                                        | Aggiunge `intlayer()` a `vite.config.ts`, ignora i file `.content` in `routes/`, sposta le tue route in `{-$locale}` e avvolge il documento root con `IntlayerProvider`                      |
| App Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Aggiunge il plugin `intlayer()` a `vite.config.ts` e, con TanStack Router, ignora i file `.content` in `routes/`                                                                             |
| Nuxt                                                                          | Aggiunge il modulo `nuxt-intlayer` a `nuxt.config.ts`                                                                                                                                        |
| Astro                                                                         | Aggiunge l'integrazione `intlayer()` a `astro.config.mjs`                                                                                                                                    |
| React Native / Expo                                                           | Aggiunge il plugin Metro di Intlayer a `metro.config.js`, oppure crea il file                                                                                                                |
| Express, Fastify, Hono, Elysia, NestJS (su Express)                           | Registra il middleware di Intlayer nel file di entry del tuo server                                                                                                                          |

- Pagine e route vengono spostate sotto un segmento di locale solo quando la locale fa parte dell'URL ([routing](#opzioni) `prefix-no-default` o `prefix-all`).
- Il codice che non può essere trasformato in sicurezza resta intatto: il comando mostra cosa aggiungere a mano.
- `--no-framework-setup` salta la configurazione del progetto: file di config, `tsconfig.json`, `.gitignore` e file del framework.

### Migrare da un'altra libreria i18n

Se il progetto usa già una libreria i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` collega invece Intlayer dietro di essa:

- installa l'adapter di compatibilità `@intlayer/*` corrispondente
- sposta la libreria originale nelle `devDependencies`, perché l'adapter ne prende il posto nel bundle
- crea `intlayer.config.ts` con i locale trovati e una [regola di contenuto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/content_rules.md) che punta ai tuoi file di messaggi, come `{ format: 'next-intl' }`
- aggiunge il plugin dell'adapter a `vite.config.ts`, `astro.config.mjs`, `next.config.ts` o `nuxt.config.ts`
- lascia intatti route, provider e layout

Le tue chiamate di traduzione continuano a funzionare così come sono. Consulta la [guida alla migrazione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/migration.md) di ogni libreria.

## Modalità interattiva

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) ti permette di scegliere cosa configurare:

1. **Una checklist dei passi di configurazione**, preselezionati tranne la GitHub App, l'estensione Chrome, l'editor visuale, gli analytics, il database e l'infrastruttura (lint e Prettier solo se il progetto li usa già):
   - **Codebase**: pacchetti, configurazione del progetto, traduzione con IA, pipeline CI, GitHub App
   - **DevTools**: estensione VS Code, regole di lint, plugin Prettier, estensione Chrome
   - **Assistente di codice**: skill IA, server MCP, LSP dell'editor
   - **Studio**: login a Studio, editor visuale locale, analytics, database, repository git, infrastruttura (app desktop o self-hosting)
2. **Il routing per locale** delle app web, come con `--routing`.
3. **Come dichiari i tuoi contenuti**, come con `--content`: l'organizzazione, il suo formato e, per i cataloghi JSON, la sintassi dei messaggi.

Le domande su routing e contenuti vengono saltate quando viene rilevata una libreria i18n esistente, perché mantiene il proprio routing e i propri cataloghi.

`--interactive` richiede un terminale. Senza (agente IA, job di CI), il comando fallisce ed elenca i [sottocomandi](#configurare-un-passo-alla-volta) da eseguire al suo posto.

## Opzioni

- `--project-root [projectRoot]`: la root del progetto. Per impostazione predefinita, la cartella più vicina con un `package.json`, a partire dalla directory di lavoro.
- `-i, --interactive`: scegli i passi di configurazione da una checklist, vedi [Modalità interattiva](#modalita-interattiva).
- `--routing <routing>`: come appare la locale nei tuoi URL:
  - `prefix-no-default` (predefinito): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, la locale arriva da un cookie o da un header
  - `search-params`: `/about?locale=fr`
  - `none`: nessun proxy e nessun segmento di locale, gestisci tu la locale
- `--content <layout>`: come dichiari i tuoi contenuti:
  - `multilingual`: `{fileName}.content.{ts,json}` accanto al componente, tutti i locale in un file (predefinito per `ts`, una regola di contenuto per `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` accanto al componente (aggiunge una regola di contenuto)
  - `centralized`: un file `/locales/{locale}.{json,po}` per locale (aggiunge una regola di contenuto)
  - `namespaces`: file `/locales/{locale}/{namespace}.{json,po}` (aggiunge una regola di contenuto)
- `--content-format <format>`: con `--content`. `ts` o `json` per `multilingual` / `per-locale`, `json` o `po` per `centralized` / `namespaces`. Predefinito: il primo.
- `--message-format <format>`: con `--content centralized` o `namespaces` in JSON. La sintassi dei messaggi dei file, scritta nel `format` della regola: `icu` (predefinito), `i18next`, `vue-i18n` o `intlayer`.
- `--no-gitignore`: non aggiungere `.intlayer` a `.gitignore`.
- `--no-framework-setup`: salta la configurazione del progetto.
- `--no-eslint`: non abilitare le regole di lint di Intlayer.
- `--no-prettier`: non aggiungere il plugin Prettier di Intlayer.
- `--no-github-actions`: con `--interactive`, non generare mai le pipeline CI, anche se selezionate.

## Configurare un passo alla volta

Ogni passo della checklist di `--interactive` ha il proprio sottocomando. Non fanno domande quando i loro valori sono passati come flag, quindi puoi eseguirli da un agente IA o da un job di CI (`studio` e `repository` aspettano comunque il tuo browser).

| Comando                                                                        | Cosa configura                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Installa i pacchetti Intlayer mancanti e aggiorna quelli obsoleti                                                                                                                                                |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | File di configurazione, TypeScript, `.gitignore` e la [configurazione del framework](#configurazione-del-framework)                                                                                              |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Installa l'SDK del provider IA, elenca i suoi modelli e salva la API key in `.env`                                                                                                                               |
| `intlayer init ci [--provider <provider>]`                                     | Le pipeline `fill` e `test`, per `github`, `gitlab`, `bitbucket` o `codeberg`. Di default, l'host del tuo remote `origin`                                                                                        |
| `intlayer init github-app`                                                     | Apre la pagina di installazione della [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/github_app.md), che aggiunge le stesse pipeline in una pull request. Solo per repository GitHub |
| `intlayer init vscode-extension`                                               | Raccomanda l'estensione Intlayer in `.vscode/extensions.json`                                                                                                                                                    |
| `intlayer init lsp`                                                            | Il language server di Intlayer in `.vscode/settings.json`                                                                                                                                                        |
| `intlayer init eslint`                                                         | Le regole di lint di Intlayer (ESLint / oxlint), se il progetto usa già un linter                                                                                                                                |
| `intlayer init prettier`                                                       | Il plugin Prettier di Intlayer, se il progetto formatta già con Prettier                                                                                                                                         |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | La documentazione di Intlayer come skill per agenti IA                                                                                                                                                           |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Il server MCP di Intlayer                                                                                                                                                                                        |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Apre la pagina dello store dell'estensione browser di Intlayer                                                                                                                                                   |
| `intlayer init studio`                                                         | Esegue il login a Intlayer Studio dal tuo browser e salva le credenziali in `.env`                                                                                                                               |
| `intlayer init editor`                                                         | Installa `intlayer-editor` come dipendenza di sviluppo e attiva l'editor nella configurazione                                                                                                                    |
| `intlayer init analytics`                                                      | Installa `@intlayer/analytics` per tracciare quali contenuti vengono mostrati ed eseguire test A/B su di essi                                                                                                    |
| `intlayer init database`                                                       | Installa `@intlayer/db` e `zod` per archiviare i dati dell'app in tabelle multilingue                                                                                                                            |
| `intlayer init repository`                                                     | Collega il tuo repository git al progetto di Studio e imposta le sue impostazioni di build, dal tuo browser                                                                                                      |
| `intlayer init infra --mode <desktop/docker/compose>`                          | L'app desktop o uno stack self-hosted                                                                                                                                                                            |

### Da un agente IA o da un job di CI

La shell di un agente IA non ha un terminale, quindi non può rispondere ai prompt. Usa il comando predefinito, poi i sottocomandi che ti servono:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Senza terminale:

- `init skills` installa le skill adatte al tuo stack, a meno che non sia impostato `--skills` (ad es. `--skills Usage Content React`).
- `init skills` e `init mcp` usano la piattaforma IA rilevata (Claude Code, Cursor, VS Code, Windsurf, …), a meno che non sia impostato `--platform`, e falliscono con l'elenco delle piattaforme se non ne rilevano nessuna.
- `init mcp` usa il trasporto `stdio`, a meno che non sia impostato `--transport`.
- `init infra` richiede `--mode`, e `init extension` mostra solo i link agli store, a meno che non sia impostato `--browser`.

Il server MCP viene sempre configurato all'interno del progetto (per Claude Code, in `.mcp.json`).

## Esempi

```bash
# Aggiungere la locale come prefisso a ogni URL
npx intlayer init --routing prefix-all

# Un file .content.ts per componente, con tutte le locale
npx intlayer init --content multilingual --content-format ts

# Cataloghi JSON centralizzati scritti con la sintassi di i18next
npx intlayer init --content centralized --message-format i18next

# Un pacchetto di un monorepo
npx intlayer init --project-root ./apps/web

# Lasciare .gitignore così com'è
npx intlayer init --no-gitignore
```

### Configurare l'infrastruttura (app desktop o self-hosting)

```bash
npx intlayer init infra
```

Ti chiede come vuoi eseguire Intlayer, poi scarica ed esegue l'installer ospitato (`https://intlayer.org/install.sh`, oppure `install.ps1` su Windows):

- **App desktop**: installa la dashboard nativa sulla tua macchina, collegata a Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO in un solo container.
- **Docker Compose**: un container per servizio, per un self-hosting scalabile.

Salta il menu con `--mode`:

```bash
npx intlayer init infra --mode compose
```

Consulta il [riferimento di `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/infra.md) per le impostazioni dell'installer, e la [guida al self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md) per sapere cosa configura ogni modalità.

## Esempio di output

In un progetto Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Domande frequenti

<FAQ>

<Question title="Come aggiungo l'i18n a un progetto Next.js, Vite o Nuxt esistente?">

Esegui `npx intlayer init` dalla root del progetto. Rileva il framework e il package manager, installa i package, crea `intlayer.config.ts`, aggiorna `tsconfig.json` e `.gitignore` e collega il bundler o il modulo. Poi aggiungi le tue lingue a `internationalization.locales` e dichiara il contenuto. Il codice che non può modificare in sicurezza resta invariato, con le istruzioni stampate per te.

</Question>

<Question title="È sicuro eseguire intlayer init due volte?">

Sì. Il comando è idempotente: una seconda esecuzione salta ciò che è già configurato e non sovrascrive mai un file di configurazione esistente. Aggiorna però i package Intlayer obsoleti. Se vuoi l'installazione dei package senza modifiche ai file di configurazione, a `tsconfig.json`, a `.gitignore` o ai file del framework, passa `--no-framework-setup`.

</Question>

<Question title="Perché intlayer init --interactive fallisce in CI o in un AI agent?">

La checklist di `--interactive` ha bisogno di un terminale per leggere le tue risposte, e i job CI e le shell degli agent non ne hanno. Esegui `npx intlayer init` senza il flag, poi aggiungi i passaggi che vuoi con i relativi sottocomandi, come `intlayer init ci` o `intlayer init mcp --platform Claude`. I valori passati come flag non vengono mai richiesti.

</Question>

</FAQ>

## Note

- Il comando è idempotente: puoi rieseguirlo senza rischi, salta ciò che è già configurato.
- Un file di configurazione esistente non viene mai sovrascritto.
- I file `tsconfig.json` senza array `include` (configurazioni di tipo solution con references) vengono saltati.
- Il comando termina con un errore se nella root del progetto non viene trovato alcun `package.json`.
