---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Agent Skills di Intlayer per agenti di coding IA"
description: "Dai al tuo agente di coding IA le skill di Intlayer: guide di configurazione per contenuti, metadati, sitemap e server action."
keywords:
  - Intlayer
  - Agent Skills
  - Agente AI
  - Internazionalizzazione
  - Documentazione
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## Configurazione

### Utilizzo della CLI

`intlayer init skills` è il modo più semplice per configurare le Agent Skills. Rileva il tuo ambiente e installa i file di configurazione necessari alle tue piattaforme.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Utilizzo dell'SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Utilizzo dell'estensione VS Code

1. Apri la Tavolozza dei Comandi (Ctrl+Shift+P o Cmd+Shift+P).
2. Digita `Intlayer: Setup AI Agent Skills`.
3. Scegli la piattaforma che utilizzi (es. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, ecc.).
4. Scegli le Agent Skills che desideri installare (es. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Premi Invio.

## Elenco delle Agent Skills

**intlayer-config**

- Insegna all'agente le impostazioni i18n del tuo progetto, per configurare con precisione locale, pattern di routing e strategie di fallback.

**intlayer-cli**

- Permette all'agente di gestire da solo le traduzioni da riga di comando: audit delle traduzioni mancanti, build dei dizionari e sincronizzazione dei contenuti.

**intlayer-angular**

- Insegna all'agente a implementare pattern i18n reattivi e segnali secondo le best practice di Angular.

**intlayer-astro**

- Copre le traduzioni lato server e i pattern di routing localizzato specifici di Astro.

**intlayer-content**

- Insegna all'agente a creare dizionari ricchi, dinamici e localizzati con nodi di contenuto come pluralizzazione, condizioni e markdown.

**intlayer-next-js**

- Copre l'i18n nei componenti Server e Client di Next.js, con ottimizzazione SEO e routing localizzato.

**intlayer-react**

- Copre componenti e hook i18n dichiarativi in qualsiasi ambiente basato su React.

**intlayer-preact**

- Insegna all'agente a scrivere componenti Preact leggeri e localizzati con l'hook `useIntlayer`.

**intlayer-solid**

- Sfrutta la reattività a grana fine di SolidJS per contenuti localizzati ad alte prestazioni.

**intlayer-svelte**

- Insegna all'agente a usare gli store di Svelte e una sintassi idiomatica per contenuti localizzati reattivi e type-safe nelle app Svelte e SvelteKit.

**intlayer-remote-content**

- Permette all'agente di integrare e gestire contenuti remoti, inclusi live sync e traduzione remota tramite Intlayer Studio.

**intlayer-usage**

- Insegna all'agente la struttura di progetto e i workflow di dichiarazione dei contenuti più efficienti per l'i18n.

**intlayer-vue**

- Copre i pattern di Vue, inclusi i Composables e il supporto Nuxt, per applicazioni web localizzate.

**intlayer-compiler**

- L'agente scrive le stringhe traducibili direttamente nel tuo codice: i contenuti vengono estratti automaticamente, senza file di dizionario manuali.

**intlayer-bundle-optimization**

- Insegna all'agente a ridurre le dimensioni del bundle eliminando i campi inutilizzati dei dizionari con `build.purge`, abbreviando le chiavi con `build.minify` e scegliendo come caricare i dizionari con `importMode`.

**intlayer-dynamic-dictionaries**

- Insegna all'agente a raggruppare più file di contenuto sotto la stessa chiave di dizionario e a usare `useIntlayer` per selezionare un elemento di una raccolta con `item` o una variante del contenuto con `variant`.

**intlayer-lit**

- Insegna all'agente a tradurre i web component Lit con i ReactiveController `useIntlayer` e `useLocale`.

**intlayer-vanilla**

- Consente all'agente di localizzare pagine in JavaScript / TypeScript puro con `vanilla-intlayer`, con o senza bundler.

**intlayer-remix**

- Fornisce all'agente il middleware del router di Remix 3 e gli hook `useIntlayer` / `useLocale` con ambito di richiesta.

**intlayer-backend**

- Prepara l'agente a tradurre le risposte del server in Express, Fastify, Hono, NestJS, AdonisJS ed Elysia attraverso un unico pattern condiviso middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Permette all'agente di configurare gli strumenti Intlayer attorno al codice: regole ESLint per le stringhe hardcoded, il Language Server, le estensioni VS Code e Chrome, il server MCP e i controlli di traduzione in CI/CD.

**intlayer-markdown**

- Insegna all'agente a dichiarare contenuti Markdown (`md()`, file `.content.md`, file esterni) e a renderizzarli con componenti MDX, un `MarkdownProvider` globale, Suspense e il parsing lato server.

**intlayer-compat**

- Guida l'agente nella migrazione da i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n o Lingui con adattatori di compatibilità che mantengono l'API originale, così le chiamate di traduzione non devono essere riscritte.

**intlayer-database**

- Insegna all'agente a dichiarare tabelle multilingue con Zod, leggere e scrivere dati con `@intlayer/db`, tradurre i campi con Auto Fill e consentire agli utenti di modificare i propri record dal browser.

**intlayer-analytics**

- Insegna all'agente a misurare le visualizzazioni di pagina e i contenuti mostrati con `@intlayer/analytics`, tracciare gli obiettivi con `useTracker` e leggere i risultati dei test A/B per variante.

**intlayer-feature-flags**

- Insegna all'agente a dichiarare feature flag tipizzati in `intlayer.config.ts`, a leggerne i valori con `useFlag` o `getFlag` in qualsiasi framework e a modificarli dal Studio tramite Live Content senza ripetere la build.

**intlayer-ab-testing**

- Insegna all'agente a eseguire un test A/B su contenuti o codice: dichiarare l'esperimento, scrivere una variante per gruppo, selezionare i visitatori, misurare gli obiettivi e terminare il test.

**intlayer-live-content**

- Insegna all'agente a configurare, distribuire ed eseguire il debug di `intlayer live`, così le modifiche fatte in Studio raggiungono un'app in esecuzione senza ripetere la build.

## Domande frequenti

<FAQ>

<Question title="Quali AI coding agent possono usare le Intlayer Agent Skills?">

`intlayer init skills` supporta Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro e altri. Quando può, rileva la tua piattaforma. Altrimenti, indicala tu:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Dove vengono installate le skill di Intlayer nel mio progetto?">

Ogni skill è una cartella con un file `SKILL.md`, collocata nella directory delle skill del tuo agent: `.claude/skills` per Claude Code, `.cursor/skills` per Cursor, `.windsurf/skills` per Windsurf, `.github/skills` per GitHub Copilot. Fai il commit se vuoi che gli agent del tuo team seguano le stesse istruzioni.

</Question>

<Question title="Come aggiorno le Intlayer Agent Skills dopo l'upgrade di Intlayer?">

Esegui `npx intlayer upgrade`. Oltre alla migrazione dei package e della configurazione, aggiorna le skill di Intlayer già installate nel progetto e nei suoi workspace. Puoi anche rieseguire `npx intlayer init skills` per aggiungere skill che non avevi scelto la prima volta. Vedi il [comando upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/upgrade.md).

</Question>

</FAQ>
