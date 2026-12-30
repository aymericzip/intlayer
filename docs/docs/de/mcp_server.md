---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Intlayer MCP-Server für KI-Assistenten"
description: "Verbinden Sie den Intlayer MCP-Server mit Cursor, VS Code oder Claude Desktop, damit Ihr KI-Assistent die Doku liest und bei der Einrichtung hilft."
keywords:
  - MCP Server
  - Serververwaltung
  - Optimierung
  - Intlayer
  - Dokumentation
  - Einrichtung
  - Funktionen
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Studio-Tools werden erst nach der Verbindung mit Intlayer Studio aufgelistet. Admin-Tools für die Plattform hinzugefügt"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Tools für Session-Login, Access Keys und Konfigurations-Push hinzugefügt"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Analytics-Tools und Access-Key-Authentifizierung auf dem Remote-Server hinzugefügt"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Einrichtung von ChatGPT hinzugefügt. Einrichtung von Claude Desktop hinzugefügt. SSE-Transport und entfernten Server hinzugefügt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisieren"
author: aymericzip
---

# Intlayer MCP Server

Der **Intlayer MCP (Model Context Protocol) Server** bietet KI-gestützte IDE-Unterstützung, die speziell auf das Intlayer-Ökosystem zugeschnitten ist.

## Einrichtung über die Intlayer CLI (empfohlen)

Intlayer stellt einen CLI-Befehl zur Verfügung, um den MCP-Server automatisch in Ihrem Projekt zu konfigurieren.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

Dieser Befehl wird:

1. Sie fragen, welche Plattform Sie verwenden (Cursor, VS Code, Claude Code usw.).
2. Sie fragen, welche Transportmethode Sie verwenden möchten (lokal (stdio) oder remote (Streamable HTTP)).
3. Automatisch Ihre Konfigurationsdatei aktualisieren (z. B. `.cursor/mcp.json`, `.vscode/mcp.json` oder `.mcp.json` für Claude Code).

## Wo kann ich ihn verwenden?

- In modernen Entwicklerumgebungen wie **Cursor**, **VS Code** und jeder IDE, die das MCP-Protokoll unterstützt.
- Mit Ihrem bevorzugten KI-Assistenten wie **Claude Desktop**, **Gemini**, **ChatGPT** usw.

## Warum den Intlayer MCP Server verwenden?

Durch die Aktivierung des Intlayer MCP Servers in Ihrer IDE erhalten Sie:

- **Kontextbezogene Dokumentation**
  Der MCP-Server lädt und stellt die Dokumentation von Intlayer bereit. Dies beschleunigt Ihre Einrichtung, Ihre Migrationen usw.
  So wird sichergestellt, dass Codevorschläge, Befehlsoptionen und Erklärungen stets aktuell und relevant sind.

- **Intelligente CLI-Integration**
  Greifen Sie direkt über die Benutzeroberfläche Ihrer IDE auf Intlayer CLI-Befehle zu und führen Sie diese aus. Mithilfe des MCP-Servers kann Ihr KI-Assistent Befehle wie `intlayer dictionaries build` ausführen, um Ihre Wörterbücher zu aktualisieren, oder `intlayer dictionaries fill`, um fehlende Übersetzungen zu ergänzen.

  > Die vollständige Liste der Befehle und Optionen finden Sie in der [Intlayer CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md).

- **Zugriff auf Studio und Analytics**
  Nach der Anmeldung kann Ihr Assistent Ihr Intlayer-Studio-Projekt einrichten, dessen Dictionaries verwalten und die Zielgruppe analysieren: Traffic pro Locale und Seite, Content-Ausspielungen, Conversions und A/B-Tests.

## Lokaler Server (stdio) vs. Remote-Server (Streamable HTTP)

Der MCP-Server kann auf zwei Arten verwendet werden:

- Lokaler Server (stdio)
- Remote-Server (Streamable HTTP)

### Lokaler Server (stdio) (empfohlen)

Intlayer stellt ein NPM-Paket bereit, das lokal auf Ihrem Rechner installiert werden kann. Es kann in Ihrer bevorzugten IDE wie VS Code, Cursor sowie in Ihrer lokalen Assistenten-Anwendung wie ChatGPT, Claude Desktop usw. installiert werden.

Dieser Server ist die empfohlene Methode zur Nutzung des MCP-Servers, da er alle Funktionen des MCP-Servers integriert, einschließlich der CLI-Tools.

### Remote-Server (Streamable HTTP)

Intlayer hostet ihn unter https://mcp.intlayer.org mit dem Transport Streamable HTTP. Er ist öffentlich, kostenlos und erfordert keine Authentifizierung.

Er hat keine CLI-Tools, keine KI-Autovervollständigung usw. Ohne Zugangsdaten funktionieren nur die Dokumentations-Tools. Senden Sie einen Access Key, um auch die Studio- und Analytics-Tools zu nutzen, siehe [Analytics-Tools](#analytics-tools).

> Aufgrund der Hosting-Kosten für den Server kann die Verfügbarkeit des Remote-Servers nicht garantiert werden. Wir begrenzen die Anzahl gleichzeitiger Verbindungen. Für die zuverlässigste Erfahrung empfehlen wir die Verwendung der lokalen Server-Transportmethode (stdio).

## Setup via Intlayer VS Code extension

1. Öffnen Sie die Befehlspalette (Strg+Umschalt+P oder Cmd+Umschalt+P).
2. Geben Sie `Intlayer: Setup MCP` ein.
3. Wählen Sie die von Ihnen verwendete Plattform aus (z. B. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` usw.).
4. Wählen Sie den zu installierenden MCP aus (stdio, Streamable HTTP).
5. Drücken Sie die Eingabetaste.

## Manuelle Einrichtung

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Einrichtung in Cursor

Folgen Sie der [offiziellen Dokumentation](https://docs.cursor.com/context/mcp), um den MCP-Server in Cursor zu konfigurieren.

Fügen Sie im Stammverzeichnis Ihres Projekts die folgende Konfigurationsdatei `.cursor/mcp.json` hinzu:

#### Lokaler Server (stdio) (empfohlen)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Remote-Server (Streamable HTTP)

Richten Sie Ihren MCP-Client auf den gehosteten Dienst:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

Mit `@latest` lädt `npx` bei jedem Start die neueste veröffentlichte Version, statt die Kopie aus dem Cache zu verwenden.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Einrichtung in VS Code

Folgen Sie der [offiziellen Dokumentation](https://code.visualstudio.com/docs/copilot/chat/mcp-servers), um den MCP-Server in VS Code zu konfigurieren.

Um den Intlayer MCP-Server mit VS Code zu verwenden, müssen Sie ihn in Ihren Arbeitsbereichs- oder Benutzereinstellungen konfigurieren.

#### Lokaler Server (stdio) (empfohlen)

Erstellen Sie eine Datei `.vscode/mcp.json` im Stammverzeichnis Ihres Projekts:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Remote-Server (Streamable HTTP)

Richten Sie Ihren MCP-Client auf den gehosteten Dienst:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Einrichtung in ChatGPT

#### Remote-Server (Streamable HTTP)

Folgen Sie der [offiziellen Dokumentation](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server), um den MCP-Server in ChatGPT zu konfigurieren.

1. Gehen Sie zum [Prompt-Dashboard](https://platform.openai.com/prompts)
2. Klicken Sie auf `+ Erstellen`
3. Klicken Sie auf `Tools (Erstellen oder +)`
4. Wählen Sie `MCP-Server`
5. Klicken Sie auf `Neu hinzufügen`
6. Füllen Sie die folgenden Felder aus:
   - URL: `https://mcp.intlayer.org`
   - Bezeichnung: `Intlayer MCP-Server`
   - Name: `intlayer-mcp-server`
   - Authentifizierung: `Keine`

7. Klicken Sie auf "Speichern"

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Einrichtung in Claude Desktop

Folgen Sie der [offiziellen Dokumentation](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server), um den MCP-Server in Claude Desktop zu konfigurieren.

Pfad der Konfigurationsdatei:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Lokaler Server (stdio) (empfohlen)

```json fileName="claude_desktop_config.json"
{
"mcpServers": {
  "intlayer": {
    "command": "npx",
    "args": ["-y", "@intlayer/mcp@latest"]
  }
}
```

#### Remote-Server (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Set Up in Claude Code (CLI)

Folgen Sie der [offiziellen Dokumentation](https://modelcontextprotocol.io/quickstart/user), um den MCP-Server in Claude Code zu konfigurieren.

#### Lokaler Server (stdio) (empfohlen)

Um den Intlayer MCP Server mit Claude Code über stdio zu verbinden:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Remote server (Streamable HTTP)

Um den Intlayer MCP Server mit Claude Code über Streamable HTTP zu verbinden:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Verwendung des MCP-Servers über die CLI

Sie können den Intlayer MCP-Server auch direkt über die Kommandozeile ausführen, um Tests, Debugging oder die Integration mit anderen Tools durchzuführen.

```bash
# Global installieren
npm install -g @intlayer/mcp

# Oder direkt mit npx verwenden (empfohlen)
npx @intlayer/mcp
```

## Intlayer Studio über Ihren Assistenten einrichten

Auf dem lokalen Server kann sich Ihr Assistent in Ihrem Namen anmelden und Ihre Anwendung mit Intlayer Studio verbinden. Fragen Sie zum Beispiel:

> Melde mich bei Intlayer Studio an, erstelle ein Projekt für diese Anwendung, verbinde sie und veröffentliche dann ihre Konfiguration und Inhalte.

| Tool                                             | Verwendung                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Anmeldung über den Browser. Die Sitzung dauert 2 Stunden und wird mit der CLI geteilt |
| `intlayer-session-get`                           | Angemeldeten Benutzer sowie ausgewählte Organisation, Projekt und Umgebung anzeigen   |
| `intlayer-organization-select`                   | In einer anderen Organisation arbeiten                                                |
| `intlayer-cms-project-create`, `-select`         | Projekt erstellen oder auswählen                                                      |
| `intlayer-cms-environment-create`, `-select`     | Umgebung erstellen oder auswählen                                                     |
| `intlayer-access-key-create`, `-list`, `-delete` | Access Keys des Projekts verwalten                                                    |
| `intlayer-config-push`                           | Lokale Konfiguration veröffentlichen: Locales, Editor, Feature Flags                  |
| `intlayer-push`                                  | Lokale Inhalte veröffentlichen                                                        |
| `intlayer-logout`                                | Sitzung von Ihrem Rechner entfernen                                                   |

`intlayer-access-key-create` schreibt `INTLAYER_CLIENT_ID` und `INTLAYER_CLIENT_SECRET` in die Environment-Datei Ihrer Anwendung, fügt diese Datei zu `.gitignore` hinzu und aktiviert die Zugangsdaten in `intlayer.config`. Das Secret wird nicht in der Unterhaltung angezeigt. Standardmäßig darf der Key Inhalte, Konfiguration und Feature Flags lesen und schreiben, aber nicht löschen.

Die so ausgewählte Organisation, das Projekt und die Umgebung gelten nur für die Sitzung: Ihr Dashboard ändert sich nicht. Die CLI teilt die Sitzung, daher verwendet `intlayer push` die zuletzt ausgewählte Umgebung. Mit `--env production` kehren Sie zur Produktion zurück.

> Die Sitzung hat dieselben Rechte wie Ihr Konto, außer dem Löschen von Projekten und Organisationen.

### Welche Tools aufgelistet werden

Um den Kontext Ihres Assistenten klein zu halten, listet der Server nur die Tools auf, die er verwenden kann:

- **Nicht mit Studio verbunden**: Dokumentation, lokale CLI-Tools und auf dem lokalen Server `intlayer-login`.
- **Verbunden** über eine Sitzung oder einen Access Key: zusätzlich Inhalte, Projekte, Access Keys, Analytics, Datenbank, Feature Flags, `intlayer-push` und `intlayer-pull`.

Die Liste wird nach dem An- oder Abmelden aktualisiert. Zeigt Ihr Client die neuen Tools nicht an, verbinden Sie den MCP-Server erneut.

Auf dem Remote-Server ist `intlayer-login` nicht verfügbar. Senden Sie das Session-Token als Header `Authorization: Bearer <session-token>` oder verwenden Sie einen Access Key. `intlayer-access-key-create` gibt das Secret dann in der Unterhaltung zurück.

## Admin-Tools für die Plattform

Diese Tools sind für die Admins der Plattform gedacht, zum Beispiel auf einer selbst gehosteten Instanz. Sie werden nur auf dem lokalen Server aufgelistet, sobald sich ein Admin mit `intlayer-login` angemeldet hat. Der Access Key eines Admins funktioniert ebenfalls, wenn er die Berechtigung `user:admin` hat.

| Tool                                  | Verwendung                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Konten auflisten, neueste Registrierungen zuerst                                              |
| `intlayer-admin-user-deletion-impact` | Sitzungen, Workspaces und Projekte anzeigen, die mit einem Konto entfernt werden              |
| `intlayer-admin-user-sessions-revoke` | Ein Konto in allen Browsern und CLIs abmelden                                                 |
| `intlayer-admin-user-delete`          | Ein Konto, seine Sitzungen und die von niemand anderem genutzten Workspaces endgültig löschen |

Zum Beenden von Sitzungen und Löschen eines Kontos sind die E-Mail des Kontos und ein Grund nötig. Der Server protokolliert beides zusammen mit dem Admin, der es angefordert hat. Ihr eigenes Konto, andere Admins und Konten mit aktivem Abonnement können so nicht gelöscht werden.

## Analytics-Tools

Der Server beantwortet Fragen wie „Welche Locales sind diesen Monat gewachsen?“, „Auf welchen Seiten landen französische Besucher?“ oder „Warum sind die Conversions letzte Woche gesunken?“ anhand der Analytics Ihres Intlayer-Studio-Projekts.

| Tool                                     | Verwendung                                                                                                        |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Verfügbare Dimensionen und Metriken, Datenaufbewahrung, Locales und A/B-Experimente auflisten                     |
| `intlayer-analytics-run-report`          | Seitenaufrufe, Besucher, Einstiegsseiten, Content-Ausspielungen und Conversions nach Datum, Locale, Seite…        |
| `intlayer-analytics-run-realtime-report` | Aktivität der letzten 60 Minuten                                                                                  |
| `intlayer-analytics-list-annotations`    | Datierte Ereignisse, die eine Änderung erklären: Inhaltsänderungen, Repository-Commits, neue Locales, Experimente |
| `intlayer-analytics-page-flow`           | Navigationspfade ab einer Seite                                                                                   |

Berichte enthalten nur aggregierte, anonyme Daten. Alle Daten sind in UTC.

### Funnels

Ein Funnel verfolgt die Besuche über geordnete Schritte, die jeweils durch eine Seite oder ein `track()`-Ziel erreicht werden.

| Tool                      | Verwendung                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Gespeicherte Funnels und ihre Schritte auflisten                                    |
| `intlayer-funnel-targets` | Seiten und `track()`-Ziele auflisten, die ein Schritt verwenden kann                |
| `intlayer-funnel-report`  | Conversion, mittlere Dauer (Median) und Ausstiege je Schritt, nach Sprache und Land |
| `intlayer-funnel-create`  | Einen Funnel speichern, sichtbar auf der Seite **Analytics** des Dashboards         |
| `intlayer-funnel-update`  | Einen Funnel umbenennen oder seine Schritte ersetzen                                |
| `intlayer-funnel-delete`  | Einen gespeicherten Funnel löschen                                                  |

Zum Erstellen, Ändern und Löschen eines Funnels ist das Recht **ANALYTICS : WRITE** nötig.

### Authentifizierung

Melden Sie sich auf dem lokalen Server mit `intlayer-login` an. Für dauerhaften Zugriff erstellen Sie einen Access Key im Dashboard Ihres Projekts (**Project settings > Access keys**) und aktivieren das Recht **ANALYTICS : READ**. Behalten Sie nur die Rechte, die Ihr Assistent braucht.

<Tabs>
  <Tab label="Lokaler Server (stdio)" value="local-server">

Setzen Sie die Zugangsdaten als Umgebungsvariablen des Servers:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Remote-Server (Streamable HTTP)" value="remote-server">

Senden Sie die Zugangsdaten als Header:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Fügen Sie Ihr Client Secret nicht in den Chat ein: Es würde im Unterhaltungsverlauf gespeichert.

## Häufig gestellte Fragen

<FAQ>

<Question title="Brauche ich einen Intlayer-Account, um den MCP-Server zu nutzen?">

Für die Grundfunktionen nicht. Ohne Anmeldung können Sie die Dokumentation durchsuchen, und der lokale Server führt auch CLI-Tools wie build und content test aus. Studio- und Analytics-Tools benötigen `intlayer-login` oder einen Access Key. Das Übersetzen mit `intlayer-fill` braucht AI-Zugriff, entweder Ihren eigenen Provider-API-Key oder einen Intlayer-Account.

</Question>

<Question title="Kann mein AI-Assistent meine App über den Intlayer-MCP-Server übersetzen?">

Ja, auf dem lokalen Server. Das Tool `intlayer-fill` übersetzt fehlende Inhalte, und Sie können es nach Dictionary-Key, Datei, Ausgabe-Locale oder Git-Änderungen einschränken. Es schreibt in Ihre Content-Dateien, reviewen Sie also danach den Diff. Bitten Sie den Assistenten, `intlayer-content-test` auszuführen, um zu sehen, was noch fehlt. Siehe den [fill-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md).

</Question>

<Question title="Was ist der Unterschied zwischen dem Intlayer-MCP-Server und den Agent Skills?">

Der MCP-Server ist ein laufender Prozess, der Tools bereitstellt, die Ihr Assistent aufrufen kann: Dokumentationssuche, CLI-Befehle und Studio-Aktionen. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md) sind in Ihr Projekt kopierte Anweisungsdateien, die erklären, wie man Intlayer-Code für Ihr Framework schreibt. Beides ergänzt sich gut.

</Question>

</FAQ>
