---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Offizielle VS Code Erweiterung
description: Erfahren Sie, wie Sie die Intlayer-Erweiterung in VS Code verwenden, um Ihren Entwicklungsworkflow zu verbessern. Navigieren Sie schnell zwischen lokalisierten Inhalten und verwalten Sie Ihre Wörterbücher effizient.
keywords:
  - VS Code Erweiterung
  - Intlayer
  - Lokalisierung
  - Entwicklungstools
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Kompatible i18n-Bibliotheken und Befehl zum Umbenennen hinzugefügt"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Fehlende Übersetzungen im Intlayer-Tab und Suche nach Text"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Warnung, wenn die installierte Intlayer-Version nicht mit der Erweiterung kompatibel ist"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Befehl zum Extrahieren von Inhalten hinzugefügt"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Demo-GIF hinzugefügt"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Abschnitt zur Umgebungs-Auswahl hinzugefügt"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer-Tab / Befehle zum Ausfüllen & Testen"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Offizielle VS Code Erweiterung

## Übersicht

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) ist die offizielle Visual Studio Code Erweiterung für **Intlayer**, die entwickelt wurde, um die Entwicklererfahrung beim Arbeiten mit lokalisierten Inhalten in Ihren Projekten zu verbessern.

- [Erweiterungslink](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS Code Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Funktionen

### Inhalt extrahieren

Extrahieren Sie Inhalte aus Ihren React / Vue / Svelte / Angular Komponenten, alle auf einmal oder Text für Text über die Hinweise `Extract · Ignore` am Zeilenende.

![Inhalt extrahieren](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Wörterbücher füllen

Übersetzen Sie die fehlenden Sprachen einer Inhaltsdatei mit KI.

![Wörterbücher füllen](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Sofortige Navigation

Fahren Sie mit der Maus über einen Schlüssel, um seine Übersetzungen zu lesen, und klicken Sie darauf, um seine Inhaltsdatei zu öffnen.

![Zwischen einer Komponente und ihrer Inhaltsdatei navigieren](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Schlüssel umbenennen

Drücken Sie `F2` auf einem Wörterbuchschlüssel, um ihn in seinen Inhaltsdateien und in allen Komponenten, die ihn verwenden, umzubenennen.

![Einen Wörterbuchschlüssel umbenennen](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Generator für Inhaltsdeklarationen

Erstellen Sie Wörterbuch-Inhaltsdateien in verschiedenen Formaten (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Inhaltsdatei erstellen](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Wörterbücher testen

Testen Sie Wörterbücher auf fehlende Übersetzungen.

![Wörterbücher testen](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Halten Sie Ihre Wörterbücher aktuell

Halten Sie Ihre Wörterbücher mit den neuesten Inhalten aus Ihrem Projekt auf dem neuesten Stand.

![Wörterbuch neu aufbauen](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Projektanalyse

Listen Sie die Komponenten mit noch hartcodierten Texten und die Wörterbücher auf, die Ihr Code nie verwendet.

![Nicht extrahierte Komponenten und ungenutzte Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Kompatible i18n-Bibliotheken

Sie müssen Ihren Code nicht umschreiben, um die Erweiterung zu nutzen. Intlayer bietet für jede der folgenden Bibliotheken einen Adapter: Ihre Imports und Übersetzungsaufrufe bleiben gleich, und Intlayer liefert die Inhalte.

![Hover und Sprung zur Definition eines react-i18next-Schlüssels](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Für diese Aufrufe erhalten Sie die Texte am Zeilenende, Hover-Vorschauen, den Sprung zur Definition, die Liste **Active File** und die Erkennung ungenutzter Inhalte.

| Bibliothek                                                                                                  | Adapter                   | Von der Erweiterung erkannte Aufrufe                                                                  |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, auch in Templates                                               |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Wenn Sie ein Projekt öffnen, das eine dieser Bibliotheken ohne Intlayer verwendet, bietet die Erweiterung an, den Adapter einzurichten. Wählen Sie **Set up Intlayer**, um `intlayer init` auszuführen.

## Verwendung

### Schnelle Navigation

1. Öffnen Sie ein Projekt, das Intlayer oder eine [kompatible i18n-Bibliothek](#kompatible-i18n-bibliotheken) verwendet.
2. Suchen Sie einen Aufruf von `useIntlayer()`, zum Beispiel:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Befehl-Klick** (`⌘+Klick` auf macOS) oder **Strg-Klick** (auf Windows/Linux) auf den Schlüssel (z. B. `"app"`).
4. VS Code öffnet automatisch die entsprechende Wörterbuchdatei, z. B. `src/app.content.ts`.

### Intlayer-Tab (Aktivitätsleiste)

Sehen Sie, in welchen Wörterbüchern Übersetzungen fehlen, füllen Sie diese und durchsuchen Sie Ihre Inhalte nach Schlüssel oder Text in einem eigenen Seiten-Tab.

![Intlayer-Tab (Aktivitätsleiste)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Verwenden Sie den Seiten-Tab, um Wörterbücher zu durchsuchen und zu verwalten:

- Öffnen Sie das Intlayer-Symbol in der Aktivitätsleiste. Sein Badge zählt die Wörterbücher mit fehlenden Übersetzungen.
- **Actions** beginnt mit Ihrem Studio-Konto: Klicken Sie darauf, um sich anzumelden, Studio zu öffnen oder sich abzumelden. Darunter stehen alle Intlayer-Befehle: Inhalte (Fill, Review, Test, Build, Extract), Studio (Pull, Push), Tools und Einrichtung (KI-Anbieter, MCP-Server, Agent Skills, Language Server, Lint-Regeln, CI…).
- **Active File** listet die Wörterbücher auf, die die geöffnete Datei verwendet oder deklariert, mit dem Text jedes Feldes. Klicken Sie auf ein Feld, um seine Deklaration zu öffnen. Enthält die Datei hartcodierte Texte, können Sie diese dort extrahieren.
- **Missing Translations** listet die unvollständigen Wörterbücher und die fehlenden Sprachen auf. Eine fehlende Sprache ist eine Warnung, oder ein Fehler, wenn sie zu Ihren `requiredLocales` gehört.
- **All Dictionaries** listet alle Wörterbücher mit ihrem Status auf. Fahren Sie über eine Zeile, um ihre Übersetzungen in der Vorschau zu sehen, und klicken Sie darauf, um die Inhaltsdatei zu öffnen. Die im Editor geöffnete Inhaltsdatei ist ausgewählt.
- **Not Extracted** listet die Komponenten auf, deren Texte noch hartcodiert sind. Klappen Sie den Abschnitt auf, um das Projekt zu scannen, und extrahieren Sie eine Komponente direkt aus ihrer Zeile.
- **Unused Content** listet die Wörterbücher auf, die Ihr Code nie verwendet. Klappen Sie den Abschnitt auf, um das Projekt zu scannen.
- Mit der Lupe von **All Dictionaries** (**Intlayer: Search Dictionaries**) finden Sie ein Wörterbuch über seinen Schlüssel oder ein Feld über den Text, den Ihre App anzeigt.
- Mit dem Zauberstab einer Zeile füllen Sie ihre fehlenden Übersetzungen. Per Rechtsklick auf eine Zeile können Sie sie pullen oder pushen.

### Zugriff auf die Befehle

Erstellen, pushen, pullen, füllen und testen Sie Inhaltswörterbücher mühelos.

![Befehle auflisten](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Sie können auf die Befehle über die **Befehlspalette** zugreifen.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Wörterbücher erstellen**
- **Wörterbücher hochladen**
- **Wörterbücher herunterladen**
- **Wörterbücher füllen**
- **Wörterbücher testen**
- **Wörterbuchdatei erstellen**

### Versionskompatibilität

Die Erweiterung folgt der Hauptversion von Intlayer. Verwendet Ihr Projekt eine ältere Hauptversion (zum Beispiel Intlayer v9 mit der v10-Erweiterung), unterscheiden sich das Format der Inhaltsdateien, die Konfiguration und der Language Server. Die Erweiterung zeigt dann eine Warnung mit zwei Aktionen:

- **Run intlayer upgrade**: Führt den [Befehl `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/upgrade.md) der neuen Version in einem Terminal aus. Er aktualisiert die Pakete und migriert dann die Konfiguration und die Inhaltsdateien.
- **Migration guide**: Öffnet die Release Notes jeder Hauptversion, die durchlaufen werden muss.

Der Befehl migriert nur Dateien der vorherigen Hauptversion. Folgen Sie bei einer älteren Version wie v6 den Migrationsanleitungen der Reihe nach. Die Erweiterung verweist auch darauf, wenn das Upgrade nicht abgeschlossen wird.

### Laden von Umgebungsvariablen

Speichern Sie Ihre KI-API-Schlüssel sowie die Intlayer-Client-ID und das Secret in Umgebungsvariablen.

Wenn `intlayer.config` `process.env` liest, lädt die Erweiterung die erste in Ihrem Projekt gefundene Env-Datei, um die Intlayer-Befehle auszuführen.

- **Ladereihenfolge (nach Priorität)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Nicht destruktiv**: vorhandene `process.env`-Werte werden nicht überschrieben.
- **Geltungsbereich**: Dateien werden aus dem Verzeichnis des Intlayer-Projekts gelesen. In einem Monorepo verwendet jedes Projekt seine eigenen Dateien.

#### Auswahl der aktiven Umgebung

Öffnen Sie die Befehlspalette, führen Sie `Intlayer: Select Environment` aus und wählen Sie die Umgebung (z. B. `development`, `staging`, `production`). Der Standardwert ist `development`.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie finde ich fehlende Übersetzungen in VS Code?">

Öffnen Sie das Intlayer-Icon in der Activity Bar. Das Badge zählt die unvollständigen Dictionaries, und **Missing Translations** listet jedes mit den fehlenden Locales auf. In `requiredLocales` aufgeführte Locales erscheinen als Fehler, die anderen als Warnungen. Der Zauberstab in einer Zeile füllt die Lücken mit AI.

</Question>

<Question title="Wie extrahiere ich in VS Code hartcodierte Strings in Übersetzungsdateien?">

Öffnen Sie eine React-, Vue-, Svelte- oder Angular-Komponente und nutzen Sie den Hinweis `Extract · Ignore` am Zeilenende, um einen Text zu behandeln, oder führen Sie die Extract-Aktion aus, um alle auf einmal in eine Content-Datei zu verschieben. Um die noch offenen Komponenten zu finden, klappen Sie **Not Extracted** im Intlayer-Tab auf.

</Question>

<Question title="Muss ich den Intlayer LSP separat von der VS-Code-Erweiterung installieren?">

Nein. Der [Language Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md) ist in der Erweiterung enthalten und startet selbstständig, Go to Definition, Hover-Vorschauen und Key-Completion funktionieren also ohne zusätzliche Konfiguration. Installieren Sie `@intlayer/lsp` nur für andere Editoren oder Agenten selbst, etwa Neovim, Helix oder Claude Code.

</Question>

</FAQ>
