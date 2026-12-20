---
createdAt: 2025-12-30
updatedAt: 2026-12-20
priority: 5
title: "intlayer init: Intlayer instellen in uw project"
description: "Voer intlayer init uit om Intlayer aan een bestaand project toe te voegen: het detecteert uw framework of huidige i18n-library, installeert de pakketten, schrijft de configuratie en koppelt uw bundler."
keywords:
  - Initialiseren
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor toegevoegd"
  - version: 9.12.1
    date: 2026-12-14
    changes: "init database toegevoegd"
  - version: 9.12.1
    date: 2026-12-13
    changes: "init analytics toegevoegd"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Configuratie van frameworks, detectie van i18n-libraries, interactieve vragen en init repository gedocumenteerd"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init registreert ook de lint- / Prettier-plugins; init ai toegevoegd; .content-bestanden in TanStack-routes worden genegeerd"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init installeert alleen de pakketten en richt het framework in; één subcommando per stap; --interactive faalt zonder terminal"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Optie --no-gitignore toegevoegd"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Commando init toegevoegd"
author: aymericzip
---

# Intlayer initialiseren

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

`intlayer init` voegt Intlayer toe aan een bestaand project. Het detecteert uw framework, uw package manager en de i18n-library die u al gebruikt, installeert daarna de pakketten en schrijft de setup voor u. Volg daarna de gids van uw framework om uw content te declareren.

Al het andere (AI-vertaling, CI-workflows, agent skills, MCP-server, editor-tooling, Studio, visuele editor, analytics, database, infrastructuur) is optioneel: kies het in de [checklist van `--interactive`](#interactieve-modus), of voer het [bijbehorende subcommando](#stap-voor-stap-instellen) uit.

## Inhoudsopgave

<TOC/>

## Wat het doet

Uitgevoerd in de root van het project doet `intlayer init` het volgende:

1. **Installeert de pakketten** voor uw stack (bijv. `intlayer`, `react-intlayer`, `vite-intlayer`) en werkt verouderde Intlayer-pakketten bij.
2. **Maakt het configuratiebestand aan**: `intlayer.config.ts`, of `intlayer.config.mjs` in een JavaScript-project. Een bestaand configuratiebestand wordt nooit overschreven.
3. **Configureert TypeScript**: voegt de Intlayer-types (`.intlayer/**/*.ts`) toe aan elke `tsconfig.json`.
4. **Werkt `.gitignore` bij**: voegt de gegenereerde map `.intlayer` toe (sla dit over met `--no-gitignore`).
5. **Koppelt uw framework**, zie de [tabel hieronder](#framework-setup).
6. **Registreert de lint- en format-plugins**: als het project lint met ESLint of oxlint, of formatteert met Prettier, installeert het `eslint-plugin-intlayer` / `prettier-plugin-intlayer` en voegt ze toe aan uw configuratie. Een configuratie die het niet veilig kan aanpassen, krijgt in plaats daarvan een snippet om te plakken.

De gegenereerde configuratie declareert alleen Engels. Voeg uw locales toe aan `internationalization.locales`, zie de [configuratiereferentie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/configuration.md).

### Framework-setup

| Framework                                                                      | Wat `init` wijzigt                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js App Router                                                             | Wikkelt `next.config.ts` in `withIntlayer()`, maakt `proxy.ts` aan (`middleware.ts` vóór Next.js 16), verplaatst uw pagina's naar `app/[locale]` en wikkelt de root-layout in `IntlayerProvider` |
| Next.js Pages Router                                                           | Wikkelt `next.config.ts` in `withIntlayer()`                                                                                                                                                     |
| TanStack Start (React)                                                         | Voegt `intlayer()` toe aan `vite.config.ts`, negeert `.content`-bestanden in `routes/`, verplaatst uw routes naar `{-$locale}` en wikkelt het root-document in `IntlayerProvider`                |
| Vite-apps (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Voegt de plugin `intlayer()` toe aan `vite.config.ts` en negeert met TanStack Router `.content`-bestanden in `routes/`                                                                           |
| Nuxt                                                                           | Voegt de module `nuxt-intlayer` toe aan `nuxt.config.ts`                                                                                                                                         |
| Astro                                                                          | Voegt de integratie `intlayer()` toe aan `astro.config.mjs`                                                                                                                                      |
| React Native / Expo                                                            | Voegt de Intlayer Metro-plugin toe aan `metro.config.js`, of maakt het bestand aan                                                                                                               |
| Express, Fastify, Hono, Elysia, NestJS                                         | Registreert de Intlayer-middleware in het entry-bestand van uw server                                                                                                                            |

- Pagina's en routes verhuizen alleen naar een locale-segment als de locale deel uitmaakt van de URL ([routing](#opties) `prefix-no-default` of `prefix-all`).
- Code die het niet veilig kan omzetten, blijft ongewijzigd: het commando toont wat u met de hand moet toevoegen.
- `--no-framework-setup` installeert alleen de pakketten, zonder de projectbestanden aan te raken.

### Migreren vanaf een andere i18n-library

Als het project al een i18n-library gebruikt (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), koppelt `init` Intlayer er in plaats daarvan achter:

- installeert de bijbehorende `@intlayer/*` compat-adapter en de plugin `syncJSON` (of `syncPO`)
- verplaatst de oorspronkelijke library naar `devDependencies`, omdat de adapter de plaats ervan in de bundle inneemt
- maakt `intlayer.config.ts` aan met de gevonden locales en de sync-plugin die naar uw berichtbestanden verwijst
- voegt de adapter-plugin toe aan `vite.config.ts`, `next.config.ts` of `nuxt.config.ts`
- laat uw routes, providers en layouts ongemoeid

Uw vertaalaanroepen blijven werken zoals ze zijn. Zie de [migratiegids](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/migration.md) per library.

## Interactieve modus

```bash
npx intlayer init --interactive
```

Met `--interactive` (`-i`) kiest u wat er wordt ingesteld:

1. **Een checklist met setup-stappen**, vooraf geselecteerd behalve de Chrome-extensie, de visuele editor, analytics, de database en de infrastructuur (lint en Prettier alleen als het project ze al gebruikt):
   - **Codebase**: pakketten, projectsetup, AI-vertaling, GitHub Actions-workflows
   - **DevTools**: VS Code-extensie, lint-regels, Prettier-plugin, Chrome-extensie
   - **Coding-assistent**: AI-skills, MCP-server, editor-LSP
   - **Studio**: inloggen bij het Studio, lokale visuele editor, analytics, database, git-repository, infrastructuur (desktop-app of self-hosting)
2. **De locale-routing** van webapps, zoals met `--routing`.
3. **Hoe u uw content declareert**, zoals met `--content`: de indeling, het formaat en, voor JSON-catalogi, de syntaxis van de berichten.

De vragen over routing en content worden overgeslagen als een bestaande i18n-library wordt gedetecteerd, omdat die zijn eigen routing en catalogi houdt.

`--interactive` heeft een terminal nodig. Zonder terminal (AI-agent, CI-job) faalt het commando en toont het de [subcommando's](#stap-voor-stap-instellen) die u in plaats daarvan uitvoert.

## Opties

- `--project-root [projectRoot]`: de root van het project. Standaard de dichtstbijzijnde map met een `package.json`, vanaf de werkmap.
- `-i, --interactive`: kies de setup-stappen uit een checklist, zie [Interactieve modus](#interactieve-modus).
- `--routing <routing>`: hoe de locale in uw URL's verschijnt:
  - `prefix-no-default` (standaard): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, de locale komt uit een cookie of een header
  - `search-params`: `/about?locale=fr`
  - `none`: geen proxy en geen locale-segment, u beheert de locale zelf
- `--content <layout>`: hoe u uw content declareert:
  - `multilingual`: `{fileName}.content.{ts,json}` naast de component, alle locales in één bestand (stelt `compiler.output` in)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` naast de component (stelt `compiler.output` en `dictionary.locale` in)
  - `centralized`: één catalogus `/locales/{locale}.{json,po}` per locale (voegt de plugin `syncJSON` / `syncPO` toe)
  - `namespaces`: catalogi `/locales/{locale}/{namespace}.{json,po}` (voegt de plugin `syncJSON` / `syncPO` toe)
- `--content-format <format>`: met `--content`. `ts` of `json` voor `multilingual` / `per-locale`, `json` of `po` voor `centralized` / `namespaces`. Standaard de eerste.
- `--message-format <format>`: met `--content centralized` of `namespaces` in JSON. De syntaxis van de berichten in de catalogi: `icu` (standaard), `i18next`, `vue-i18n` of `intlayer`.
- `--no-gitignore`: voeg `.intlayer` niet toe aan `.gitignore`.
- `--no-framework-setup`: installeer alleen de pakketten.
- `--no-eslint`: schakel de Intlayer-lintregels niet in.
- `--no-prettier`: voeg de Intlayer Prettier-plugin niet toe.
- `--no-github-actions`: genereer met `--interactive` nooit de GitHub Actions-workflows, ook niet als ze geselecteerd zijn.

## Stap voor stap instellen

Elke stap van de checklist van `--interactive` heeft een eigen subcommando. Ze stellen geen vragen als hun waarden als flags worden meegegeven, dus u kunt ze veilig vanuit een AI-agent of een CI-job uitvoeren.

| Commando                                                                       | Wat het instelt                                                                                              |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `intlayer init packages`                                                       | Installeert ontbrekende Intlayer-pakketten en werkt verouderde bij                                           |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Configuratiebestand, TypeScript, `.gitignore` en de [framework-setup](#framework-setup)                      |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Installeert de SDK van de AI-provider, toont de modellen en slaat de API-sleutel op in `.env`                |
| `intlayer init github-actions`                                                 | De GitHub Actions-workflows `fill` en `test`                                                                 |
| `intlayer init vscode-extension`                                               | Beveelt de Intlayer-extensie aan in `.vscode/extensions.json`                                                |
| `intlayer init lsp`                                                            | De Intlayer-languageserver in `.vscode/settings.json`                                                        |
| `intlayer init eslint`                                                         | De Intlayer-lintregels (ESLint / oxlint), als het project al lint                                            |
| `intlayer init prettier`                                                       | De Intlayer Prettier-plugin, als het project al met Prettier formatteert                                     |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | De Intlayer-documentatie als skills voor AI-agents                                                           |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | De Intlayer MCP-server                                                                                       |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Opent de store-pagina van de Intlayer-browserextensie                                                        |
| `intlayer init cms`                                                            | Logt via uw browser in bij het Intlayer Studio en slaat de inloggegevens op in `.env`                        |
| `intlayer init editor`                                                         | Installeert `intlayer-editor` als dev dependency en schakelt de editor in uw configuratie in                 |
| `intlayer init analytics`                                                      | Installeert `@intlayer/analytics` om bij te houden welke content wordt getoond en er A/B-tests op te draaien |
| `intlayer init database`                                                       | Installeert `@intlayer/db` en `zod` om appgegevens in meertalige tabellen op te slaan                        |
| `intlayer init repository`                                                     | Koppelt via uw browser uw git-repository aan het Studio-project en stelt de build-instellingen in            |
| `intlayer init infra --mode <desktop/docker/compose>`                          | De desktop-app of een self-hosted stack                                                                      |

### Vanuit een AI-agent of een CI-job

De shell van een AI-agent heeft geen terminal, dus prompts kunnen niet worden beantwoord. Gebruik het standaardcommando en daarna de subcommando's die u nodig hebt:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Zonder terminal:

- `init skills` installeert de skills die bij uw stack passen, tenzij `--skills` is ingesteld (bijv. `--skills Usage Content React`).
- `init skills` en `init mcp` gebruiken het gedetecteerde AI-platform (Claude Code, Cursor, VS Code, Windsurf, …), tenzij `--platform` is ingesteld, en falen met de lijst van platforms als er geen wordt gedetecteerd.
- `init mcp` gebruikt het transport `stdio`, tenzij `--transport` is ingesteld.
- `init infra` vereist `--mode`, en `init extension` toont alleen de store-links, tenzij `--browser` is ingesteld.

De MCP-server wordt altijd binnen het project geconfigureerd (voor Claude Code in `.mcp.json`).

## Voorbeelden

```bash
# Elke URL voorzien van de locale als prefix
npx intlayer init --routing prefix-all

# Eén .content.ts-bestand per component, met alle locales
npx intlayer init --content multilingual --content-format ts

# Centrale JSON-catalogi in i18next-syntaxis
npx intlayer init --content centralized --message-format i18next

# Een pakket in een monorepo
npx intlayer init --project-root ./apps/web

# .gitignore ongewijzigd laten
npx intlayer init --no-gitignore
```

### De infrastructuur instellen (desktop-app of self-hosting)

```bash
npx intlayer init infra
```

Downloadt en start de gehoste installer (`https://intlayer.org/install.sh`, of `install.ps1` op Windows), die vraagt hoe u Intlayer wilt draaien:

- **Desktop-app**: installeert het native dashboard op uw machine, verbonden met Intlayer Cloud.
- **All-in-one Docker**: dashboard + API + MongoDB + Redis + MinIO in één container.
- **Docker Compose**: één container per service, voor schaalbare self-hosting.

Sla het menu over met `--mode`:

```bash
npx intlayer init infra --mode compose
```

Zie de [referentie van `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/cli/infra.md) voor de instellingen van de installer, en de [self-hosting-gids](https://github.com/aymericzip/intlayer/blob/main/docs/docs/nl/self_hosting.md) voor wat elke modus instelt.

## Voorbeelduitvoer

In een Vite + React-project:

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

## Opmerkingen

- Het commando is idempotent: u kunt het veilig opnieuw uitvoeren, het slaat over wat al is ingesteld.
- Een bestaand configuratiebestand wordt nooit overschreven.
- `tsconfig.json`-bestanden zonder `include`-array (solution-configuraties met references) worden overgeslagen.
- Het commando stopt met een fout als er geen `package.json` in de root van het project staat.
