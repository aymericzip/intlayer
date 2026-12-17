---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "Intlayer Agent Skills voor AI-programmeerassistenten"
description: "Geef je AI-programmeerassistent de skills van Intlayer. Daarmee kan de agent in je project instructies volgen voor het instellen van content, metadata, sitemaps en serveracties."
keywords:
  - Intlayer
  - Agent Skills
  - AI-agent
  - Internationalisering
  - Documentatie
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Eerste versie"
author: aymericzip
---

# Skills voor AI-agents

## Configuratie

### Via de CLI

Met het commando `intlayer init skills` stel je het eenvoudigst de skills voor je agent in. Het herkent je ontwikkelomgeving en installeert de benodigde configuratiebestanden voor de platforms van je keuze.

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

### Via de Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### Via de Intlayer-extensie voor VS Code

1. Open het opdrachtenpalet (Ctrl+Shift+P of Cmd+Shift+P).
2. Typ `Intlayer: Setup AI Agent Skills`.
3. Kies het platform dat je gebruikt, bijvoorbeeld `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code` of `GitHub Copilot Workspace`.
4. Kies de skills die je wilt installeren, bijvoorbeeld `Next.js`, `React`, `Vite`, `Compiler` of `Configuration`.
5. Druk op Enter.

## Overzicht van de skills

**intlayer-config**

- Helpt de agent de i18n-instellingen van je project te begrijpen en de locales, routeringspatronen en terugvalopties voor ontbrekende vertalingen correct in te stellen.

**intlayer-cli**

- Laat de agent het hele vertaalproces zelfstandig via de opdrachtregel beheren. De agent kan ontbrekende vertalingen opsporen, woordenboeken bouwen en content synchroniseren.

**intlayer-angular**

- Leert de agent reactieve i18n-patronen en signals te gebruiken volgens de aanbevelingen van Angular.

**intlayer-astro**

- Laat de agent zien hoe je in Astro content op de server vertaalt en routes per taal instelt.

**intlayer-content**

- Leert de agent dynamische, gelokaliseerde woordenboeken samen te stellen met geavanceerde contentnodes voor onder meer meervoudsvormen, voorwaarden en Markdown.

**intlayer-next-js**

- Leert de agent i18n toe te passen in zowel server- als clientcomponenten van Next.js, met aandacht voor SEO en correcte routering per taal.

**intlayer-react**

- Leert de agent in elke React-omgeving efficiënt declaratieve i18n-componenten en hooks te implementeren.

**intlayer-preact**

- Helpt de agent i18n toe te passen in Preact en met signals en efficiënte reactieve patronen lichte, gelokaliseerde componenten te schrijven.

**intlayer-solid**

- Laat de agent de fijnmazige reactiviteit van SolidJS gebruiken om gelokaliseerde content efficiënt te beheren.

**intlayer-svelte**

- Leert de agent Svelte-stores en de gebruikelijke Svelte-syntaxis te gebruiken om in Svelte en SvelteKit reactief en typeveilig met gelokaliseerde content te werken.

**intlayer-remote-content**

- Laat de agent externe content integreren en beheren, wijzigingen live synchroniseren en vertalingen op afstand beheren via het Intlayer CMS.

**intlayer-usage**

- Geeft de agent een vaste aanpak voor de projectstructuur en het declareren van content, zodat de agent efficiënt aan je i18n-project werkt.

**intlayer-vue**

- Leert de agent moderne, gelokaliseerde webapps te bouwen met patronen voor Vue, waaronder composables en ondersteuning voor Nuxt.

**intlayer-compiler**

- Dankzij automatische contentextractie kan de agent vertaalbare strings rechtstreeks in de code schrijven zonder handmatig woordenboekbestanden aan te maken.

**intlayer-bundle-optimization**

- Leert de agent de bundle te verkleinen door ongebruikte woordenboekvelden te verwijderen met `build.purge`, sleutels in te korten met `build.minify` en met `importMode` te bepalen hoe woordenboeken worden geladen.

**intlayer-dynamic-dictionaries**

- Leert de agent meerdere contentbestanden onder één woordenboeksleutel te groeperen en in `useIntlayer` met `item` een element uit een collectie of met `variant` een contentvariant te kiezen.

**intlayer-lit**

- Leert de agent webcomponenten in Lit te vertalen met de reactieve controllers `useIntlayer` en `useLocale`.

**intlayer-vanilla**

- Laat de agent pagina's in gewoon JavaScript of TypeScript lokaliseren met `vanilla-intlayer`, met of zonder bundler.

**intlayer-remix**

- Laat de agent zien hoe de middleware van de Remix 3-router en de hooks `useIntlayer` en `useLocale` werken binnen de context van elk afzonderlijk verzoek.

**intlayer-backend**

- Leert de agent serverantwoorden te vertalen in Express, Fastify, Hono, NestJS, AdonisJS en Elysia. In elk framework combineert de agent middleware met `t` en `getIntlayer`.

**intlayer-dev-tools**

- Helpt de agent de ontwikkeltools van Intlayer in te stellen. Daaronder vallen ESLint-regels voor hardgecodeerde strings, de taalserver, de extensies voor VS Code en Chrome, de MCP-server en vertaalcontroles in CI/CD.

**intlayer-markdown**

- Leert de agent Markdown-content te declareren met `md()`, `.content.md`-bestanden of externe bestanden en die weer te geven met MDX-componenten, een globale `MarkdownProvider`, Suspense en parsing op de server.

**intlayer-compat**

- Begeleidt de agent bij de migratie van i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n of Lingui. De compatibiliteitsadapters behouden de oorspronkelijke API, zodat de agent aanroepen van vertaalfuncties niet hoeft te herschrijven.

**intlayer-database**

- Leert de agent meertalige tabellen te definiëren met Zod, gegevens te lezen en te schrijven met `@intlayer/db`, velden te laten vertalen door Auto Fill en gebruikers hun eigen records te laten bewerken in de browser.

**intlayer-analytics**

- Leert de agent paginaweergaven en getoonde content te meten met `@intlayer/analytics`, A/B-tests op contentvarianten uit te voeren met `useExperiment` en `useConversion` en de resultaten per variant te lezen.

**intlayer-feature-flags**

- Leert de agent getypeerde feature flags te declareren in `intlayer.config.ts`, hun waarden in elk framework uit te lezen met `useFlag` of `getFlag` en ze via Live Sync vanuit het CMS te wijzigen zonder nieuwe build.
