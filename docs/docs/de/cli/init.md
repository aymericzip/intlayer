---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: Intlayer im Projekt einrichten"
description: "Führen Sie intlayer init aus, um Intlayer zu einem bestehenden Projekt hinzuzufügen: Der Befehl erkennt Ihr Framework oder Ihre aktuelle i18n-Bibliothek, installiert die Pakete, schreibt die Konfiguration und bindet Ihren Bundler an."
keywords:
  - Initialisieren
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
    changes: "init ci erstellt Pipelines für GitLab CI, Bitbucket Pipelines und Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Inhaltsregeln statt `compiler.output` und der Sync-Plugins schreiben"
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor hinzugefügt. init database hinzugefügt. init analytics hinzugefügt"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Framework-Einrichtung, Erkennung von i18n-Bibliotheken, interaktive Fragen und init repository dokumentiert"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init registriert auch die Lint- / Prettier-Plugins; init ai hinzugefügt; .content-Dateien in TanStack-Routen werden ignoriert"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init installiert nur die Pakete und richtet das Framework ein; ein Unterbefehl pro Einrichtungsschritt; --interactive schlägt ohne Terminal fehl"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Unterbefehl init infra hinzufügen"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Option --no-gitignore hinzugefügt"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Init-Befehl hinzugefügt"
author: aymericzip
---

# Intlayer initialisieren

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

`intlayer init` fügt Intlayer zu einem bestehenden Projekt hinzu. Der Befehl erkennt Ihr Framework, Ihren Paketmanager und die i18n-Bibliothek, die Sie bereits verwenden, installiert dann die Pakete und schreibt die Einrichtung für Sie. Folgen Sie danach dem Leitfaden Ihres Frameworks, um Ihre Inhalte zu deklarieren.

Alles andere (KI-Übersetzung, CI-Workflows, Agent-Skills, MCP-Server, Editor-Tools, Studio, visueller Editor, Analytics, Datenbank, Infrastruktur) ist optional: Wählen Sie es in der [Checkliste von `--interactive`](#interaktiver-modus) aus oder führen Sie den [passenden Unterbefehl](#einen-schritt-nach-dem-anderen-einrichten) aus.

## Inhaltsverzeichnis

<TOC/>

## Was der Befehl macht

Im Stammverzeichnis des Projekts ausgeführt, erledigt `intlayer init` Folgendes:

1. **Installiert die Pakete** für Ihren Stack (z. B. `intlayer`, `react-intlayer`, `vite-intlayer`) und aktualisiert veraltete Intlayer-Pakete.
2. **Erstellt die Konfigurationsdatei**: `intlayer.config.ts`, oder `intlayer.config.mjs` in einem JavaScript-Projekt. Eine vorhandene Konfigurationsdatei wird nie überschrieben.
3. **Konfiguriert TypeScript**: fügt die Intlayer-Typen (`.intlayer/**/*.ts`) zu jeder `tsconfig.json` hinzu.
4. **Aktualisiert `.gitignore`**: fügt den generierten Ordner `.intlayer` zu einer vorhandenen Datei hinzu (überspringen mit `--no-gitignore`).
5. **Bindet Ihr Framework an**, siehe die [Tabelle unten](#framework-einrichtung).
6. **Registriert die Lint- und Format-Plugins**: Lintet das Projekt mit ESLint (9+) oder oxlint oder formatiert es mit Prettier, installiert der Befehl `eslint-plugin-intlayer` / `prettier-plugin-intlayer` und fügt sie Ihrer Konfiguration hinzu. Kann er eine Konfiguration nicht sicher bearbeiten, gibt er stattdessen das einzufügende Snippet aus.

Die generierte Konfiguration deklariert nur Englisch oder die Locales der gefundenen JSON-Message-Dateien. Tragen Sie Ihre in `internationalization.locales` ein ([Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)).

### Framework-Einrichtung

| Framework                                                                      | Was `init` ändert                                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                             | Umschließt `next.config.ts` mit `withIntlayer()`, erstellt `proxy.ts` (`middleware.ts` vor Next.js 16), verschiebt Ihre Seiten nach `app/[locale]` und umschließt das Root-Layout mit `IntlayerProvider` |
| Next.js Pages Router                                                           | Umschließt `next.config.ts` mit `withIntlayer()`                                                                                                                                                         |
| TanStack Start (React)                                                         | Fügt `intlayer()` zu `vite.config.ts` hinzu, ignoriert `.content`-Dateien in `routes/`, verschiebt Ihre Routen nach `{-$locale}` und umschließt das Root-Dokument mit `IntlayerProvider`                 |
| Vite-Apps (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Fügt das Plugin `intlayer()` zu `vite.config.ts` hinzu und ignoriert mit TanStack Router `.content`-Dateien in `routes/`                                                                                 |
| Nuxt                                                                           | Fügt das Modul `nuxt-intlayer` zu `nuxt.config.ts` hinzu                                                                                                                                                 |
| Astro                                                                          | Fügt die Integration `intlayer()` zu `astro.config.mjs` hinzu                                                                                                                                            |
| React Native / Expo                                                            | Fügt das Intlayer-Metro-Plugin zu `metro.config.js` hinzu oder legt die Datei an                                                                                                                         |
| Express, Fastify, Hono, Elysia, NestJS (auf Express)                           | Registriert die Intlayer-Middleware in der Einstiegsdatei Ihres Servers                                                                                                                                  |

- Seiten und Routen werden nur dann unter ein Locale-Segment verschoben, wenn die Locale Teil der URL ist ([Routing](#optionen) `prefix-no-default` oder `prefix-all`).
- Code, den der Befehl nicht sicher umwandeln kann, bleibt unverändert: Er gibt stattdessen aus, was Sie von Hand ergänzen müssen.
- `--no-framework-setup` überspringt die Projekteinrichtung: Konfigurationsdatei, `tsconfig.json`, `.gitignore` und Framework-Dateien.

### Migration von einer anderen i18n-Bibliothek

Verwendet das Projekt bereits eine i18n-Bibliothek (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), schaltet `init` Intlayer stattdessen dahinter:

- installiert den passenden `@intlayer/*`-Kompatibilitätsadapter
- verschiebt die ursprüngliche Bibliothek in die `devDependencies`, da der Adapter ihren Platz im Bundle einnimmt
- erstellt `intlayer.config.ts` mit den gefundenen Locales und einer [Inhaltsregel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/content_rules.md), die auf Ihre Nachrichtendateien zeigt, zum Beispiel `{ format: 'next-intl' }`
- fügt das Adapter-Plugin zu `vite.config.ts`, `astro.config.mjs`, `next.config.ts` oder `nuxt.config.ts` hinzu
- lässt Ihre Routen, Provider und Layouts unverändert

Ihre Übersetzungsaufrufe funktionieren unverändert weiter. Siehe den [Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration.md) der jeweiligen Bibliothek.

## Interaktiver Modus

```bash
npx intlayer init --interactive
```

Mit `--interactive` (`-i`) wählen Sie aus, was eingerichtet wird:

1. **Eine Checkliste der Einrichtungsschritte**, vorausgewählt außer der GitHub App, der Chrome-Erweiterung, dem visuellen Editor, Analytics, der Datenbank und der Infrastruktur (Lint und Prettier nur, wenn das Projekt sie bereits verwendet):
   - **Codebase**: Pakete, Projekteinrichtung, KI-Übersetzung, CI-Pipelines, GitHub App
   - **DevTools**: VS-Code-Erweiterung, Lint-Regeln, Prettier-Plugin, Chrome-Erweiterung
   - **Coding-Assistent**: KI-Skills, MCP-Server, Editor-LSP
   - **Studio**: Studio-Anmeldung, lokaler visueller Editor, Analytics, Datenbank, Git-Repository, Infrastruktur (Desktop-App oder Self-Hosting)
2. **Das Locale-Routing** von Web-Apps, wie mit `--routing`.
3. **Wie Sie Ihre Inhalte deklarieren**, wie mit `--content`: die Struktur, ihr Format und bei JSON-Katalogen die Nachrichtensyntax.

Die Fragen zu Routing und Inhalten entfallen, wenn eine vorhandene i18n-Bibliothek erkannt wird, da sie ihr eigenes Routing und ihre eigenen Kataloge behält.

`--interactive` benötigt ein Terminal. Ohne Terminal (KI-Agent, CI-Job) schlägt der Befehl fehl und listet die [Unterbefehle](#einen-schritt-nach-dem-anderen-einrichten) auf, die Sie stattdessen ausführen.

## Optionen

- `--project-root [projectRoot]`: das Stammverzeichnis des Projekts. Standardmäßig der nächstgelegene Ordner mit einer `package.json`, ausgehend vom Arbeitsverzeichnis.
- `-i, --interactive`: die Einrichtungsschritte in einer Checkliste auswählen, siehe [Interaktiver Modus](#interaktiver-modus).
- `--routing <routing>`: wie die Locale in Ihren URLs erscheint:
  - `prefix-no-default` (Standard): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, die Locale stammt aus einem Cookie oder einem Header
  - `search-params`: `/about?locale=fr`
  - `none`: kein Proxy und kein Locale-Segment, Sie verwalten die Locale selbst
- `--content <layout>`: wie Sie Ihre Inhalte deklarieren:
  - `multilingual`: `{fileName}.content.{ts,json}` neben der Komponente, alle Locales in einer Datei (Standard für `ts`, eine Inhaltsregel für `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` neben der Komponente (fügt eine Inhaltsregel hinzu)
  - `centralized`: eine Datei `/locales/{locale}.{json,po}` pro Locale (fügt eine Inhaltsregel hinzu)
  - `namespaces`: Dateien `/locales/{locale}/{namespace}.{json,po}` (fügt eine Inhaltsregel hinzu)
- `--content-format <format>`: mit `--content`. `ts` oder `json` für `multilingual` / `per-locale`, `json` oder `po` für `centralized` / `namespaces`. Standard ist jeweils der erste Wert.
- `--message-format <format>`: mit `--content centralized` oder `namespaces` in JSON. Die Nachrichtensyntax der Dateien, geschrieben in das `format` der Regel: `icu` (Standard), `i18next`, `vue-i18n` oder `intlayer`.
- `--no-gitignore`: `.intlayer` nicht zu `.gitignore` hinzufügen.
- `--no-framework-setup`: die Projekteinrichtung überspringen.
- `--no-eslint`: die Intlayer-Lint-Regeln nicht aktivieren.
- `--no-prettier`: das Intlayer-Prettier-Plugin nicht hinzufügen.
- `--no-github-actions`: mit `--interactive` die CI-Pipelines nie anlegen, auch wenn sie ausgewählt sind.

## Einen Schritt nach dem anderen einrichten

Jeder Schritt der Checkliste von `--interactive` hat einen eigenen Unterbefehl. Werden ihre Werte als Flags übergeben, stellen sie keine Fragen und lassen sich daher gefahrlos aus einem KI-Agenten oder einem CI-Job ausführen (`studio` und `repository` warten dennoch auf Ihren Browser).

| Befehl                                                                         | Was er einrichtet                                                                                                                                                                                                |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Installiert fehlende Intlayer-Pakete und aktualisiert veraltete                                                                                                                                                  |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Konfigurationsdatei, TypeScript, `.gitignore` und die [Framework-Einrichtung](#framework-einrichtung)                                                                                                            |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Installiert das SDK des KI-Anbieters, listet seine Modelle auf und speichert den API-Schlüssel in `.env`                                                                                                         |
| `intlayer init ci [--provider <provider>]`                                     | Die Pipelines `fill` und `test` für `github`, `gitlab`, `bitbucket` oder `codeberg`. Standard ist der Host Ihres Remotes `origin`                                                                                |
| `intlayer init github-app`                                                     | Öffnet die Installationsseite der [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/github_app.md), die dieselben Pipelines in einem Pull Request hinzufügt. Nur für GitHub-Repositorys |
| `intlayer init vscode-extension`                                               | Empfiehlt die Intlayer-Erweiterung in `.vscode/extensions.json`                                                                                                                                                  |
| `intlayer init lsp`                                                            | Den Intlayer-Language-Server in `.vscode/settings.json`                                                                                                                                                          |
| `intlayer init eslint`                                                         | Die Intlayer-Lint-Regeln (ESLint / oxlint), wenn das Projekt bereits lintet                                                                                                                                      |
| `intlayer init prettier`                                                       | Das Intlayer-Prettier-Plugin, wenn das Projekt bereits mit Prettier formatiert                                                                                                                                   |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Die Intlayer-Dokumentation als Skills für KI-Agenten                                                                                                                                                             |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Den Intlayer-MCP-Server                                                                                                                                                                                          |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Öffnet die Store-Seite der Intlayer-Browsererweiterung                                                                                                                                                           |
| `intlayer init studio`                                                         | Meldet Sie über Ihren Browser beim Intlayer Studio an und speichert die Zugangsdaten in `.env`                                                                                                                   |
| `intlayer init editor`                                                         | Installiert `intlayer-editor` als Entwicklungsabhängigkeit und aktiviert den Editor in Ihrer Konfiguration                                                                                                       |
| `intlayer init analytics`                                                      | Installiert `@intlayer/analytics`, um zu messen, welche Inhalte angezeigt werden, und A/B-Tests damit durchzuführen                                                                                              |
| `intlayer init database`                                                       | Installiert `@intlayer/db` und `zod`, um App-Daten in mehrsprachigen Tabellen zu speichern                                                                                                                       |
| `intlayer init repository`                                                     | Verbindet Ihr Git-Repository über Ihren Browser mit seinem Studio-Projekt und legt dessen Build-Einstellungen fest                                                                                               |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Die Desktop-App oder einen selbst gehosteten Stack                                                                                                                                                               |

### Aus einem KI-Agenten oder einem CI-Job

Die Shell eines KI-Agenten hat kein Terminal, daher kann sie keine Prompts beantworten. Verwenden Sie den Standardbefehl und danach die Unterbefehle, die Sie benötigen:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Ohne Terminal:

- `init skills` installiert die zu Ihrem Stack passenden Skills, sofern `--skills` nicht gesetzt ist (z. B. `--skills Usage Content React`).
- `init skills` und `init mcp` verwenden die erkannte KI-Plattform (Claude Code, Cursor, VS Code, Windsurf, …), sofern `--platform` nicht gesetzt ist, und schlagen mit der Liste der Plattformen fehl, wenn keine erkannt wird.
- `init mcp` verwendet den Transport `stdio`, sofern `--transport` nicht gesetzt ist.
- `init infra` erfordert `--mode`, und `init extension` gibt nur die Store-Links aus, sofern `--browser` nicht gesetzt ist.

Der MCP-Server wird immer im Projekt konfiguriert (für Claude Code in `.mcp.json`).

## Beispiele

```bash
# Jeder URL die Locale voranstellen
npx intlayer init --routing prefix-all

# Eine .content.ts-Datei pro Komponente, mit allen Locales
npx intlayer init --content multilingual --content-format ts

# Zentrale JSON-Kataloge in i18next-Syntax
npx intlayer init --content centralized --message-format i18next

# Ein Paket eines Monorepos
npx intlayer init --project-root ./apps/web

# .gitignore unverändert lassen
npx intlayer init --no-gitignore
```

### Infrastruktur einrichten (Desktop-App oder Self-Hosting)

```bash
npx intlayer init infra
```

Fragt, wie Sie Intlayer betreiben möchten, lädt dann den gehosteten Installer herunter und führt ihn aus (`https://intlayer.org/install.sh`, oder `install.ps1` unter Windows):

- **Desktop-App**: installiert das native Dashboard auf Ihrem Rechner, verbunden mit der Intlayer Cloud.
- **All-in-one Docker**: Dashboard + API + MongoDB + Redis + MinIO in einem einzigen Container.
- **Docker Compose**: ein Container pro Dienst, für skalierbares Self-Hosting.

Überspringen Sie das Menü mit `--mode`:

```bash
npx intlayer init infra --mode compose
```

Siehe die [Referenz von `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/infra.md) für die Installer-Einstellungen und den [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) dafür, was jeder Modus einrichtet.

## Beispielausgabe

In einem Vite + React-Projekt:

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

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie füge ich i18n zu einem bestehenden Next.js-, Vite- oder Nuxt-Projekt hinzu?">

Führen Sie `npx intlayer init` im Projekt-Root aus. Der Befehl erkennt Framework und Package Manager, installiert die Packages, erstellt `intlayer.config.ts`, aktualisiert `tsconfig.json` und `.gitignore` und bindet den Bundler oder das Modul ein. Fügen Sie dann Ihre Sprachen zu `internationalization.locales` hinzu und deklarieren Sie Ihre Inhalte. Code, den er nicht sicher ändern kann, bleibt unangetastet, mit ausgegebenen Anweisungen für Sie.

</Question>

<Question title="Ist es sicher, intlayer init zweimal auszuführen?">

Ja. Der Befehl ist idempotent: Ein zweiter Lauf überspringt, was bereits eingerichtet ist, und überschreibt nie eine vorhandene Konfigurationsdatei. Veraltete Intlayer-Packages werden allerdings aktualisiert. Wenn Sie die Package-Installation ohne Änderungen an Ihren Konfigurationsdateien, `tsconfig.json`, `.gitignore` oder Framework-Dateien wollen, übergeben Sie `--no-framework-setup`.

</Question>

<Question title="Warum schlägt intlayer init --interactive in der CI oder in einem AI-Agenten fehl?">

Die Checkliste von `--interactive` braucht ein Terminal, um Ihre Antworten zu lesen, und CI-Jobs und Agent-Shells haben keines. Führen Sie `npx intlayer init` ohne das Flag aus und ergänzen Sie dann die gewünschten Schritte mit deren Unterbefehlen, etwa `intlayer init ci` oder `intlayer init mcp --platform Claude`. Als Flags übergebene Werte werden nie abgefragt.

</Question>

</FAQ>

## Hinweise

- Der Befehl ist idempotent: Sie können ihn gefahrlos erneut ausführen, er überspringt, was bereits eingerichtet ist.
- Eine vorhandene Konfigurationsdatei wird nie überschrieben.
- `tsconfig.json`-Dateien ohne `include`-Array (Solution-Konfigurationen mit References) werden übersprungen.
- Der Befehl bricht mit einem Fehler ab, wenn im Stammverzeichnis des Projekts keine `package.json` gefunden wird.
