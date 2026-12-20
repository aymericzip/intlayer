---
createdAt: 2025-12-30
updatedAt: 2026-12-20
priority: 5
title: "intlayer init: nastavení Intlayeru v projektu"
description: "Spusťte intlayer init a přidejte Intlayer do existujícího projektu: příkaz rozpozná váš framework nebo současnou i18n knihovnu, nainstaluje balíčky, zapíše konfiguraci a zapojí bundler."
keywords:
  - Inicializace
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
    changes: "Přidán init editor"
  - version: 9.12.1
    date: 2026-12-14
    changes: "Přidán init database"
  - version: 9.12.1
    date: 2026-12-13
    changes: "Přidán init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Zdokumentováno nastavení frameworků, rozpoznání i18n knihoven, interaktivní dotazy a init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init také registruje pluginy lint / Prettier; přidán init ai; soubory .content jsou v routách TanStack ignorovány"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init pouze instaluje balíčky a nastavuje framework; samostatný podpříkaz pro každý krok; --interactive bez terminálu selže"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Přidána volba --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Přidán obsah příkazu init"
author: aymericzip
---

# Inicializace Intlayeru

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

`intlayer init` přidá Intlayer do existujícího projektu. Rozpozná váš framework, správce balíčků a i18n knihovnu, kterou už používáte, poté nainstaluje balíčky a vše za vás nastaví. Potom pokračujte podle průvodce pro váš framework a deklarujte obsah.

Vše ostatní (překlad pomocí AI, CI workflowy, skills pro agenty, MCP server, nástroje pro editor, Studio, vizuální editor, analytika, databáze, infrastruktura) je volitelné: vyberte to v [checklistu `--interactive`](#interaktivni-rezim), nebo spusťte [samostatný podpříkaz](#nastaveni-po-jednotlivych-krocich).

## Obsah

<TOC/>

## Co příkaz dělá

Spuštěný v kořeni projektu, `intlayer init`:

1. **Nainstaluje balíčky** pro váš stack (např. `intlayer`, `react-intlayer`, `vite-intlayer`) a aktualizuje zastaralé balíčky Intlayeru.
2. **Vytvoří konfigurační soubor**: `intlayer.config.ts`, nebo `intlayer.config.mjs` v JavaScriptovém projektu. Existující konfigurační soubor se nikdy nepřepíše.
3. **Nastaví TypeScript**: přidá typy Intlayeru (`.intlayer/**/*.ts`) do každého `tsconfig.json`.
4. **Aktualizuje `.gitignore`**: přidá generovanou složku `.intlayer` (vypnete přepínačem `--no-gitignore`).
5. **Zapojí váš framework**, viz [tabulka níže](#nastaveni-frameworku).
6. **Zaregistruje pluginy pro lint a formátování**: pokud projekt používá ESLint nebo oxlint, nebo formátuje Prettierem, nainstaluje `eslint-plugin-intlayer` / `prettier-plugin-intlayer` a přidá je do konfigurace. Konfiguraci, kterou nemůže bezpečně upravit, nechá být a vypíše snippet k vložení.

Vygenerovaná konfigurace deklaruje jen angličtinu. Přidejte svá locale do `internationalization.locales`, viz [reference konfigurace](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/configuration.md).

### Nastavení frameworku

| Framework                                                                             | Co `init` změní                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                    | Obalí `next.config.ts` funkcí `withIntlayer()`, vytvoří `proxy.ts` (`middleware.ts` před Next.js 16), přesune vaše stránky do `app/[locale]` a obalí kořenový layout komponentou `IntlayerProvider` |
| Next.js Pages Router                                                                  | Obalí `next.config.ts` funkcí `withIntlayer()`                                                                                                                                                      |
| TanStack Start (React)                                                                | Přidá `intlayer()` do `vite.config.ts`, ignoruje soubory `.content` v `routes/`, přesune vaše routy do `{-$locale}` a obalí kořenový dokument komponentou `IntlayerProvider`                        |
| Aplikace na Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Přidá plugin `intlayer()` do `vite.config.ts` a s TanStack Routerem ignoruje soubory `.content` v `routes/`                                                                                         |
| Nuxt                                                                                  | Přidá modul `nuxt-intlayer` do `nuxt.config.ts`                                                                                                                                                     |
| Astro                                                                                 | Přidá integraci `intlayer()` do `astro.config.mjs`                                                                                                                                                  |
| React Native / Expo                                                                   | Přidá Metro plugin Intlayeru do `metro.config.js`, nebo soubor vytvoří                                                                                                                              |
| Express, Fastify, Hono, Elysia, NestJS                                                | Zaregistruje middleware Intlayeru ve vstupním souboru serveru                                                                                                                                       |

- Stránky a routy se přesunou pod segment locale jen tehdy, když je locale součástí URL ([routing](#volby) `prefix-no-default` nebo `prefix-all`).
- Kód, který nelze bezpečně transformovat, zůstane beze změny: příkaz vypíše, co je třeba doplnit ručně.
- `--no-framework-setup` jen nainstaluje balíčky a nesáhne na soubory projektu.

### Migrace z jiné i18n knihovny

Pokud projekt už používá i18n knihovnu (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` místo toho zapojí Intlayer za ni:

- nainstaluje odpovídající adaptér kompatibility `@intlayer/*` a plugin `syncJSON` (nebo `syncPO`)
- přesune původní knihovnu do `devDependencies`, protože její místo v bundlu zaujme adaptér
- vytvoří `intlayer.config.ts` s nalezenými locale a synchronizačním pluginem, který ukazuje na vaše soubory se zprávami
- přidá plugin adaptéru do `vite.config.ts`, `next.config.ts` nebo `nuxt.config.ts`
- ponechá vaše routy, providery a layouty beze změny

Vaše volání překladů fungují dál beze změny. Viz [průvodce migrací](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/migration.md) pro jednotlivé knihovny.

## Interaktivní režim

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) vám umožní vybrat, co se má nastavit:

1. **Checklist kroků nastavení**, předvybraných kromě rozšíření pro Chrome, vizuálního editoru, analytiky, databáze a infrastruktury (lint a Prettier jen tehdy, když je projekt už používá):
   - **Codebase**: balíčky, nastavení projektu, překlad pomocí AI, workflowy GitHub Actions
   - **DevTools**: rozšíření VS Code, pravidla lintu, plugin Prettier, rozšíření pro Chrome
   - **Asistent pro kódování**: AI skills, MCP server, LSP pro editor
   - **Studio**: přihlášení do Studio, lokální vizuální editor, analytika, databáze, git repozitář, infrastruktura (desktopová aplikace nebo self-hosting)
2. **Routing podle locale** u webových aplikací, stejně jako s `--routing`.
3. **Způsob deklarace obsahu**, stejně jako s `--content`: rozvržení, jeho formát a u JSON katalogů syntaxe zpráv.

Dotazy na routing a obsah se přeskočí, když je rozpoznána existující i18n knihovna, protože si ponechává vlastní routing a katalogy.

`--interactive` vyžaduje terminál. Bez něj (AI agent, CI job) příkaz selže a vypíše [podpříkazy](#nastaveni-po-jednotlivych-krocich), které spustit místo něj.

## Volby

- `--project-root [projectRoot]`: kořen projektu. Výchozí je nejbližší složka s `package.json`, počínaje pracovním adresářem.
- `-i, --interactive`: výběr kroků nastavení z checklistu, viz [Interaktivní režim](#interaktivni-rezim).
- `--routing <routing>`: jak se locale zobrazuje ve vašich URL:
  - `prefix-no-default` (výchozí): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, locale se bere z cookie nebo z hlavičky
  - `search-params`: `/about?locale=fr`
  - `none`: bez proxy a bez segmentu locale, locale spravujete sami
- `--content <layout>`: jak deklarujete obsah:
  - `multilingual`: `{fileName}.content.{ts,json}` vedle komponenty, všechna locale v jednom souboru (nastaví `compiler.output`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` vedle komponenty (nastaví `compiler.output` a `dictionary.locale`)
  - `centralized`: jeden katalog `/locales/{locale}.{json,po}` pro každé locale (přidá plugin `syncJSON` / `syncPO`)
  - `namespaces`: katalogy `/locales/{locale}/{namespace}.{json,po}` (přidá plugin `syncJSON` / `syncPO`)
- `--content-format <format>`: s `--content`. `ts` nebo `json` pro `multilingual` / `per-locale`, `json` nebo `po` pro `centralized` / `namespaces`. Výchozí je první hodnota.
- `--message-format <format>`: s `--content centralized` nebo `namespaces` v JSON. Syntaxe zpráv v katalozích: `icu` (výchozí), `i18next`, `vue-i18n` nebo `intlayer`.
- `--no-gitignore`: nepřidávat `.intlayer` do `.gitignore`.
- `--no-framework-setup`: jen nainstalovat balíčky.
- `--no-eslint`: nezapínat pravidla lintu Intlayeru.
- `--no-prettier`: nepřidávat plugin Prettier od Intlayeru.
- `--no-github-actions`: s `--interactive` nikdy negenerovat workflowy GitHub Actions, ani když jsou vybrané.

## Nastavení po jednotlivých krocích

Každý krok checklistu `--interactive` má vlastní podpříkaz. Když jim předáte hodnoty jako přepínače, na nic se neptají, takže je lze bezpečně spouštět z AI agenta nebo CI jobu.

| Příkaz                                                                         | Co nastaví                                                                                           |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Nainstaluje chybějící balíčky Intlayeru a aktualizuje zastaralé                                      |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Konfigurační soubor, TypeScript, `.gitignore` a [nastavení frameworku](#nastaveni-frameworku)        |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Nainstaluje SDK poskytovatele AI, vypíše jeho modely a uloží API klíč do `.env`                      |
| `intlayer init github-actions`                                                 | Workflowy GitHub Actions `fill` a `test`                                                             |
| `intlayer init vscode-extension`                                               | Doporučí rozšíření Intlayer v `.vscode/extensions.json`                                              |
| `intlayer init lsp`                                                            | Jazykový server Intlayeru v `.vscode/settings.json`                                                  |
| `intlayer init eslint`                                                         | Pravidla lintu Intlayeru (ESLint / oxlint), pokud projekt už lint používá                            |
| `intlayer init prettier`                                                       | Plugin Prettier od Intlayeru, pokud projekt už formátuje Prettierem                                  |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Dokumentaci Intlayeru jako skills pro AI agenty                                                      |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | MCP server Intlayeru                                                                                 |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Otevře stránku prohlížečového rozšíření Intlayer v obchodě                                           |
| `intlayer init studio`                                                         | Přihlásí vás přes prohlížeč do Studio Intlayeru a uloží přihlašovací údaje do `.env`                 |
| `intlayer init editor`                                                         | Nainstaluje `intlayer-editor` jako vývojovou závislost a zapne editor v konfiguraci                  |
| `intlayer init analytics`                                                      | Nainstaluje `@intlayer/analytics`, který sleduje, jaký obsah se zobrazuje, a umožní na něm A/B testy |
| `intlayer init database`                                                       | Nainstaluje `@intlayer/db` a `zod` pro ukládání dat aplikace do vícejazyčných tabulek                |
| `intlayer init repository`                                                     | Přes prohlížeč propojí váš git repozitář s projektem v Studio a nastaví jeho build                   |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Desktopovou aplikaci nebo self-hosted stack                                                          |

### Z AI agenta nebo CI jobu

Shell AI agenta nemá terminál, takže nemůže odpovídat na dotazy. Použijte výchozí příkaz a pak podpříkazy, které potřebujete:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Bez terminálu:

- `init skills` nainstaluje skills odpovídající vašemu stacku, pokud není nastaveno `--skills` (např. `--skills Usage Content React`).
- `init skills` a `init mcp` použijí rozpoznanou AI platformu (Claude Code, Cursor, VS Code, Windsurf, …), pokud není nastaveno `--platform`, a když žádnou nerozpoznají, selžou se seznamem platforem.
- `init mcp` použije transport `stdio`, pokud není nastaveno `--transport`.
- `init infra` vyžaduje `--mode` a `init extension` jen vypíše odkazy do obchodů, pokud není nastaveno `--browser`.

MCP server se vždy konfiguruje uvnitř projektu (pro Claude Code v `.mcp.json`).

## Příklady

```bash
# Přidat locale jako prefix ke každé URL
npx intlayer init --routing prefix-all

# Jeden soubor .content.ts na komponentu, se všemi locale
npx intlayer init --content multilingual --content-format ts

# Centralizované JSON katalogy se syntaxí i18next
npx intlayer init --content centralized --message-format i18next

# Balíček v monorepu
npx intlayer init --project-root ./apps/web

# Ponechat .gitignore beze změny
npx intlayer init --no-gitignore
```

### Nastavení infrastruktury (desktopová aplikace nebo self-hosting)

```bash
npx intlayer init infra
```

Stáhne a spustí hostovaný instalátor (`https://intlayer.org/install.sh`, nebo `install.ps1` ve Windows), který se zeptá, jak chcete Intlayer provozovat:

- **Desktopová aplikace**: nainstaluje nativní dashboard na váš počítač, připojený k Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO v jediném kontejneru.
- **Docker Compose**: jeden kontejner na službu, pro škálovatelný self-hosting.

Menu přeskočíte pomocí `--mode`:

```bash
npx intlayer init infra --mode compose
```

Nastavení instalátoru popisuje [reference `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/cli/infra.md) a co který režim nastaví, [průvodce self-hostingem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/cs/self_hosting.md).

## Ukázkový výstup

V projektu Vite + React:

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

## Poznámky

- Příkaz je idempotentní: můžete ho bezpečně spustit znovu, přeskočí vše, co už je nastavené.
- Existující konfigurační soubor se nikdy nepřepíše.
- Soubory `tsconfig.json` bez pole `include` (konfigurace typu solution s references) se přeskočí.
- Příkaz skončí chybou, pokud v kořeni projektu nenajde `package.json`.
