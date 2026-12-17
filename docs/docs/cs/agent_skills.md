---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "Intlayer Agent Skills pro programovací agenty s AI"
description: "Přidejte svému programovacímu agentovi dovednosti pro práci s Intlayer. Získá návody, jak v projektu nastavit obsah, metadata, soubory sitemap a serverové akce."
keywords:
  - Intlayer
  - Dovednosti agentů
  - AI agent
  - Internacionalizace
  - Dokumentace
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "První verze"
author: aymericzip
---

# Dovednosti agentů

## Nastavení

### Pomocí CLI

Dovednosti agentů v projektu nejsnáze nastavíte příkazem `intlayer init skills`. Rozpozná vaše prostředí a nainstaluje potřebné konfigurační soubory pro vybrané platformy.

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

### Pomocí Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### Pomocí rozšíření Intlayer pro VS Code

1. Otevřete paletu příkazů (Ctrl+Shift+P nebo Cmd+Shift+P).
2. Zadejte `Intlayer: Setup AI Agent Skills`.
3. Vyberte platformu, kterou používáte (např. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code` nebo `GitHub Copilot Workspace`).
4. Vyberte dovednosti, které chcete nainstalovat (např. `Next.js`, `React`, `Vite`, `Compiler` nebo `Configuration`).
5. Stiskněte Enter.

## Seznam dovedností

**intlayer-config**

- Pomáhá agentovi porozumět nastavení i18n v projektu a správně nakonfigurovat jazykové varianty, pravidla směrování a výběr náhradního jazyka při chybějícím překladu.

**intlayer-cli**

- Umožňuje agentovi samostatně spravovat překlady z příkazového řádku. Agent může hledat chybějící překlady, sestavovat slovníky a synchronizovat obsah.

**intlayer-angular**

- Učí agenta používat reaktivní vzory pro i18n a signály podle doporučených postupů Angularu.

**intlayer-astro**

- Ukazuje agentovi, jak v Astro překládat obsah na serveru a nastavit směrování podle jazyka.

**intlayer-content**

- Učí agenta sestavovat dynamické vícejazyčné slovníky z pokročilých uzlů obsahu pro množná čísla, podmínky a Markdown.

**intlayer-next-js**

- Ukazuje agentovi, jak zavést i18n v serverových i klientských komponentách Next.js, optimalizovat SEO a zajistit správné směrování podle jazyka.

**intlayer-react**

- Učí agenta efektivně používat deklarativní komponenty a hooky pro i18n v libovolném prostředí založeném na Reactu.

**intlayer-preact**

- Pomáhá agentovi zavést i18n v Preactu a vytvářet odlehčené lokalizované komponenty pomocí signálů a účinných reaktivních postupů.

**intlayer-solid**

- Umožňuje agentovi využít reaktivitu SolidJS na úrovni jednotlivých hodnot k efektivní správě lokalizovaného obsahu.

**intlayer-svelte**

- Učí agenta používat úložiště Svelte a obvyklou syntaxi tohoto frameworku pro reaktivní práci s typově bezpečným lokalizovaným obsahem v aplikacích Svelte a SvelteKit.

**intlayer-remote-content**

- Umožňuje agentovi připojit a spravovat vzdálený obsah, synchronizovat ho v reálném čase a řídit překlady na dálku prostřednictvím Intlayer CMS.

**intlayer-usage**

- Sjednocuje způsob, jakým agent strukturuje projekt a deklaruje obsah, aby při práci na i18n používal efektivní postupy.

**intlayer-vue**

- Seznamuje agenta s postupy pro vývoj moderních lokalizovaných webových aplikací ve Vue, včetně funkcí composables a podpory Nuxtu.

**intlayer-compiler**

- Díky automatické extrakci obsahu může agent psát překládané řetězce přímo do kódu, aniž by musel ručně vytvářet soubory slovníků.

**intlayer-bundle-optimization**

- Učí agenta zmenšit výsledný bundle odstraněním nepoužívaných polí slovníků pomocí `build.purge`, zkrácením klíčů pomocí `build.minify` a volbou způsobu načítání slovníků pomocí `importMode`.

**intlayer-dynamic-dictionaries**

- Učí agenta seskupit více souborů s obsahem pod jeden klíč slovníku a v `useIntlayer` vybrat položku kolekce pomocí `item` nebo variantu obsahu pomocí `variant`.

**intlayer-lit**

- Učí agenta překládat webové komponenty Lit pomocí reaktivních kontrolérů `useIntlayer` a `useLocale`.

**intlayer-vanilla**

- Umožňuje agentovi lokalizovat stránky napsané v čistém JavaScriptu nebo TypeScriptu pomocí `vanilla-intlayer`, s bundlerem i bez něj.

**intlayer-remix**

- Ukazuje agentovi, jak používat middleware routeru Remix 3 a hooky `useIntlayer` a `useLocale` s platností pro jednotlivé požadavky.

**intlayer-backend**

- Učí agenta překládat odpovědi serveru v Express, Fastify, Hono, NestJS, AdonisJS a Elysia pomocí společného postupu, který kombinuje middleware s funkcemi `t` a `getIntlayer`.

**intlayer-dev-tools**

- Pomáhá agentovi nastavit nástroje Intlayer pro vývoj. Patří k nim pravidla ESLint pro řetězce zapsané přímo v kódu, jazykový server, rozšíření pro VS Code a Chrome, MCP server a kontroly překladů v CI/CD.

**intlayer-markdown**

- Učí agenta deklarovat obsah v Markdownu pomocí `md()`, souborů `.content.md` nebo externích souborů a vykreslovat ho pomocí komponent MDX, globálního `MarkdownProvider`, Suspense a parsování na serveru.

**intlayer-compat**

- Provádí agenta migrací z i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n nebo Lingui. Adaptéry zachovávají původní API, takže volání překladových funkcí není nutné přepisovat.

**intlayer-database**

- Učí agenta deklarovat vícejazyčné tabulky pomocí Zod, číst a zapisovat data přes `@intlayer/db`, nastavit překlad pomocí Auto Fill a umožnit uživatelům upravovat vlastní záznamy v prohlížeči.

**intlayer-analytics**

- Učí agenta měřit návštěvy stránek a zobrazený obsah pomocí `@intlayer/analytics`, spouštět A/B testy variant obsahu přes `useExperiment` a `useConversion` a číst výsledky pro každou variantu.

**intlayer-feature-flags**

- Učí agenta deklarovat typované přepínače funkcí v `intlayer.config.ts`, číst jejich hodnoty v libovolném frameworku pomocí `useFlag` nebo `getFlag` a měnit je z CMS přes Live Sync bez nového buildu.
