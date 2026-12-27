---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Language Server (LSP) für Ihre IDE"
description: Erfahren Sie, wie der Intlayer Language Server Go-to-Definition, Referenzsuche, Hover-Vorschauen, Schlüssel-Autovervollständigung und Diagnosen in Ihre IDE und Ihren KI-Agenten bringt.
keywords:
  - LSP
  - Language Server
  - Go to Definition
  - Autovervollständigung
  - Diagnosen
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Zed-Einrichtung korrigiert, Wertvorschau und Unterstützung für Vue, Svelte und Astro hinzugefügt"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Referenzsuche, Hover, Autovervollständigung und Diagnosen hinzugefügt"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP-Server

Der **Intlayer Language Server** verbindet einen Aufruf wie `useIntlayer("home")` mit der `.content.ts`-Datei, die ihn deklariert, und zwar in beide Richtungen. Er implementiert das [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), sodass Ihre IDE und Ihr KI-Agent ihn nutzen können.

## Funktionen

| Funktion                   | Tastenkürzel           | Beschreibung                                                                                                               |
| -------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Gehe zu Definition**     | `F12` / `Cmd+Klick`    | Von einem Wörterbuchschlüssel oder einer Feldverwendung zu dessen Deklaration in der Inhaltsdatei springen                 |
| **Alle Referenzen suchen** | `Umschalt+F12`         | Von einer Inhaltsdatei aus jede Aufrufstelle auflisten, die diesen Schlüssel oder dieses Feld verwendet                    |
| **Hover**                  | Cursor darüber bewegen | Die Felder eines Wörterbuchs oder den übersetzten Wert eines Feldes ansehen, ohne die Datei zu verlassen                   |
| **Autovervollständigung**  | `"` `'` `` ` `` `.`    | Deklarierte Wörterbuchschlüssel innerhalb eines Getters vorschlagen sowie Inhaltsfelder nach `.` oder beim Destrukturieren |
| **Diagnosen**              | automatisch            | Warnen, wenn ein Schlüssel in keiner Inhaltsdatei deklariert ist                                                           |
| **Wertvorschau**           | automatisch            | Den Wert jedes Felds in der Standard-Locale am Zeilenende anzeigen                                                         |
| **Ungenutzter Inhalt**     | automatisch            | Wörterbücher und Felder ausgrauen, die keine Komponente liest                                                              |

- **Zusammengeführte Wörterbücher**: ein über mehrere Inhaltsdateien verteilter Schlüssel liefert ein Ergebnis pro Datei.
- **Monorepo-fähig**: der Server ermittelt die zu jeder Datei _nächstgelegene_ `intlayer.config.*`, sodass mehrere Projekte in einem Arbeitsbereich jeweils eigene Wörterbücher erhalten.
- **In beide Richtungen**: in einer Inhaltsdatei listet Go-to-Definition die Komponenten auf, die den Schlüssel oder das Feld verwenden.
- **Vue, Svelte und Astro**: Single-File-Components werden über ihre Script-Blöcke analysiert.

### Unterstützte Aufrufe

Der Schlüssel wird entweder aus einem positionellen String-Argument oder aus einem Optionsobjekt (`{ namespace }`, `{ id }`) gelesen.

| Bibliothek                  | Aufrufe                                                  |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Unterstützte Pakete: jedes `*-intlayer`-Paket (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) und die Compat-Adapter-Pakete, die Ihre bestehende i18n-Syntax beibehalten.

> Der Server liest die Wörterbücher aus der Build-Ausgabe: Führen Sie `npx intlayer build` aus oder lassen Sie Ihren Dev-Server laufen.

## Installation

Der Server wird als `intlayer-lsp`-Binary in `@intlayer/lsp` ausgeliefert:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Installieren Sie ihn global (`npm install -g @intlayer/lsp`), wenn Ihr Editor `intlayer-lsp` im `PATH` benötigt, wie das Claude-Code-Plugin und die folgenden Konfigurationen, die das Binary direkt aufrufen.

## Einrichtung

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Installieren Sie die [Intlayer-VS-Code-Erweiterung](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). Der Language Server ist seit v8.12.0 enthalten und startet automatisch, **keine Konfiguration erforderlich**.

Weitere Funktionen der Erweiterung:

- [Dokumentation der VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) und [Windsurf](https://windsurf.com/) sind VS-Code-Forks: Installieren Sie die [Intlayer-VS-Code-Erweiterung](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) einmal, und der Server aktiviert sich automatisch, **keine Konfiguration erforderlich**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Das **Claude-Code-Plugin**, gehostet im Intlayer-Repository, löst Ihre Wörterbuchschlüssel als Symbole auf, statt auf `grep` zurückzufallen.

Legen Sie das Binary in Ihren `PATH`, registrieren Sie dann den Marketplace und installieren Sie das Plugin:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` aktiviert das Plugin ebenfalls. **Starten Sie Claude Code neu**: Language Server werden beim Start geladen, das Plugin wirkt also erst danach.

Claude Code startet den Server anschließend für `.ts`-, `.tsx`-, `.js`-, `.jsx`-, `.vue`-, `.astro`- und `.svelte`-Dateien und nutzt `goToDefinition`, `findReferences` und `hover` beim Navigieren durch Ihren Code.

Falls Go-to-Definition weiterhin nichts tut, schaltet Ihre Claude-Code-Version das LSP-Tool möglicherweise hinter einem Flag frei:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed startet nur Language Server, die Zed selbst oder eine Extension registriert. Daher benötigt `@intlayer/lsp` die **Intlayer**-Extension. Ein reiner `lsp.intlayer-lsp.binary`-Eintrag in den Einstellungen (etwa `npx --yes @intlayer/lsp`) startet für sich allein nichts.

Installieren Sie **Intlayer** über die Extensions-Seite von Zed. Bis die Extension dort veröffentlicht ist, installieren Sie [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) mit `zed: install dev extension`. Eine Dev-Installation kompiliert die Extension und benötigt daher Rust, installiert über [rustup](https://rustup.rs), mit dem Target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

Die Extension installiert `@intlayer/lsp` aus npm, hält es aktuell und startet es mit Zeds eigener Node.js-Binary neben den anderen Language Servern von Zed: keine Einstellung nötig. Um die Feldwerte im Code zu sehen, aktivieren Sie die Inlay Hints:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` und `show_parameter_hints` gelten für alle Language Server. Wenn Sie sie auf `false` setzen, werden die Typ- und Parameter-Hints von TypeScript ausgeblendet und die Intlayer-Werte bleiben sichtbar.

Die Extension registriert außerdem den Intlayer-[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md), damit der Agent von Zed die Intlayer-Dokumentation lesen und die CLI ausführen kann. Aktivieren Sie ihn in den Einstellungen des Agent Panels.

Um einen anderen Build des Servers auszuführen, etwa einen lokalen Checkout, setzen Sie `lsp.intlayer-lsp.binary`. Die Extension startet dann diesen Befehl statt des npm-Pakets; `arguments` ist standardmäßig `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

Registrieren Sie mit [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) eine benutzerdefinierte Serverkonfiguration:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Server mit npx starten, damit keine globale Installation nötig ist
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Nach einem Neustart von Neovim führt `gd` auf einem Wörterbuchschlüssel „Gehe zu Definition“ aus und `gr` die Referenzsuche.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Andere Editoren" value="other">

Jeder LSP-fähige Editor kann `@intlayer/lsp` ausführen. Richten Sie ihn ein auf:

- **Ausführbare Datei**: `npx @intlayer/lsp` oder das `intlayer-lsp`-Binary
- **Transport**: stdio (Standard)
- **Fähigkeiten**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (Auslösezeichen `"` `'` `` ` `` `.`), Push-Diagnosen, `textDocumentSync: Incremental`
- **Root-Muster**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Das genaue Konfigurationsformat entnehmen Sie der LSP-Dokumentation Ihres Editors.

  </Tab>
</Tabs>

## Hinweis zu KI-Agenten im Terminal

**Claude Code** agiert als echter LSP-Client, siehe den Tab oben.

**OpenAI Codex** und die meisten anderen Terminal-Tools sind keine LSP-Clients: Sie lesen und schreiben Dateien direkt. Den Server allein laufen zu lassen hilft ihnen nicht; der Nutzen entsteht, wenn er in einem begleitenden Editor aktiv ist, dessen Index der Agent abfragen kann (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Funktionsweise

Der Server lädt die jeder Datei nächstgelegene `intlayer.config.*`, um die kompilierten Wörterbücher zu finden. Konfiguration, Wörterbücher und die Liste der Quelldateien werden mit kurzen TTLs zwischengespeichert und invalidiert, sobald sich eine überwachte Datei ändert (Inhalt, Konfiguration oder gebautes Wörterbuch).

Bei einer Anfrage parst der Server das Dokument (via [oxc](https://oxc.rs/)) und untersucht die Cursorposition:

1. **Auf einem Schlüssel-String** (`useIntlayer("home")`) → liefert jede Inhaltsdatei, die diesen Schlüssel deklariert, positioniert auf deren `key:`-Zeile.
2. **Auf einer Feldverwendung** (`content.title`, eine destrukturierte Eigenschaft, `t('path.to.field')`, `<Trans>`, …) → löst die Variable zurück zu ihrem Wörterbuch auf und liefert das passende Feld innerhalb der Inhaltsdateien.
3. **Aus einer Inhaltsdatei heraus** → führt die umgekehrte Suche aus und durchsucht die Projektquellen nach Aufrufstellen dieses Schlüssels oder Feldes.

## Fehlerbehebung

| Symptom                                         | Wahrscheinliche Ursache                    | Lösung                                                                               |
| ----------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------ |
| Es passiert überhaupt nichts                    | Server läuft nicht                         | Prüfen Sie, ob `@intlayer/lsp` installiert ist und Ihr Editor ihn startet            |
| Funktioniert im Editor, nicht in Claude Code    | Plugin mitten in der Sitzung installiert   | Claude Code neu starten, Language Server werden beim Start geladen                   |
| Keine Definitionen für einen Schlüssel gefunden | Wörterbücher nicht gebaut                  | Führen Sie `npx intlayer build` aus oder starten Sie Ihren Dev-Server                |
| Jeder Schlüssel als nicht deklariert gemeldet   | Konfiguration nicht aufgelöst              | Prüfen Sie, ob eine `intlayer.config.ts` (oder `.js`) im Projektstamm vorhanden ist  |
| Falsches Projekt in einem Monorepo verwendet    | Fehlende Konfiguration pro Paket           | Fügen Sie jedem Paket, das eigenen Inhalt deklariert, eine `intlayer.config.*` hinzu |
| Server stürzt beim Start ab                     | Node.js-Version zu alt                     | Erfordert Node.js ^20.19 oder ≥ 22.12                                                |
| Keine Wertvorschau in Zed                       | Inlay Hints sind standardmäßig deaktiviert | Setzen Sie `inlay_hints.enabled` auf `true`                                          |

In VS Code protokolliert der Server unter **Ansicht → Ausgabe → „Intlayer LSP“**, nützlich, um zu prüfen, welche Konfiguration aufgelöst und wie viele Wörterbücher gefunden wurden.

## Häufig gestellte Fragen

<FAQ>

<Question title="Ersetzt der Intlayer Language Server den TypeScript Language Server?">

Nein. Beide laufen nebeneinander auf denselben Dateien. TypeScript kümmert sich weiterhin um Typen, Fehler und Imports, während `intlayer-lsp` ergänzt, was von Ihren Dictionaries abhängt: Sprung von einem Key zu seiner `.content`-Datei, Finden der Komponenten, die ein Feld lesen, Vorschau von Übersetzungen und Markieren nicht deklarierter Keys.

</Question>

<Question title="Kann ich den Intlayer LSP mit Aufrufen von `react-i18next` oder `next-intl` verwenden?">

Ja, er erkennt Aufrufe wie `useTranslation`, `useTranslations` und `getTranslations`. Er löst sie gegen Intlayer-Dictionaries auf, Ihr Projekt braucht also eine Intlayer-Konfiguration und gebaute Inhalte, typischerweise über einen [Compat-Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md). Ein eigenständiges i18next- oder next-intl-Setup indexiert er nicht.

</Question>

<Question title="Was ist der Unterschied zwischen dem Intlayer LSP und dem MCP-Server?">

Der LSP dient der Code-Navigation: Definitionen, Referenzen, Hover, Completion und Diagnosen am Cursor. Der [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) gibt einem AI-Assistenten Tools zum Aufrufen, etwa zum Lesen der Intlayer-Docs oder zum Ausführen von build und fill. Sie können beide installieren, da sie unterschiedliche Bedürfnisse abdecken.

</Question>

</FAQ>
