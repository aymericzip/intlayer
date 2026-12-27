---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Übersetzungen, Datenbanken und Analysen"
description: "Verwalten Sie Übersetzungen und Datenbanken und verfolgen Sie Ihre Projektstatistiken in Intlayer Studio."
keywords:
  - Intlayer Studio
  - CMS
  - Visueller Editor
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "Abschnitt „Live-Synchronisation“ auf eine eigene Seite (live-sync.md) verschoben; hier nur eine kurze Einführung mit Link belassen. Self-Hosting-Abschnitt hinzugefügt: Docker Compose Bootstrap, Service-Inventar, SDK-Konfiguration, optionale Funktionen und Upgrade-Hinweise"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Live-Sync-Dokumentation hinzugefügt"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Ersetzte das Feld `hotReload` durch `liveSync`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historie initialisiert"
author: aymericzip
---

# Intlayer Studio

<iframe title="Visueller Editor + Studio für Ihre Webanwendung: Intlayer erklärt" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Bearbeiten Sie Übersetzungen im mehrsprachigen CMS von [Intlayer Studio](https://studio.intlayer.org), verwalten Sie Datenbankeinträge und analysieren Sie die Nutzung Ihrer Website.

![Intlayer Studio Oberfläche](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## Inhaltsverzeichnis

<TOC/>

## Orientierung in Studio

| Anleitung                                                                                                | Inhalt                                                               |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [Navigation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)         | Welche URL Sie für welche Aufgabe öffnen                             |
| [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md) | Client-ID und Client-Secret erstellen, erneuern und löschen          |
| [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md) | Team einladen, Rollen wählen, Zugriff einschränken                   |
| [Projekte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md)             | Konfiguration, Umgebungen, Git-Repository, KI-Einstellungen, Löschen |
| [Inhalte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/content.md)               | Wörterbücher, Übersetzungen, visueller Editor, Tags, Bilder          |
| [Organisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/organization.md)     | Tarif, Rechnungen, KI-Guthaben, SSO, Löschen                         |
| [Konto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/account.md)                 | Passwort, 2FA, Passkeys, Kontolöschung                               |

<StudioView page="overview" />

## Studio mit einem KI-Agenten steuern

Sie können Ihre Arbeit in Studio einem KI-Agenten überlassen, statt sich durch die Seiten zu klicken. Wörterbücher, Tags, Feature Flags, A/B-Tests und Datenbankeinträge lassen sich auf zwei Wegen verwalten:

- **In Studio**: Öffnen Sie den KI-Assistenten in der oberen Leiste. Er zeigt jede Änderung zuerst an und übernimmt sie, sobald Sie zustimmen.
- **In Ihrem Code-Editor**: Verbinden Sie den [Intlayer MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md) mit Claude Code, Cursor, VS Code oder einem anderen MCP-Client. Ihr Coding-Agent kann außerdem Projekte, Umgebungen und Zugriffsschlüssel erstellen und Ihre Analytics lesen.

Beide sind auf Ihre eigenen Berechtigungen beschränkt. Mitglieder verwalten, den Tarif wechseln und ein Projekt oder eine Organisation löschen bleibt dem Dashboard vorbehalten. Der MCP-Server bereitet A/B-Tests als Entwurf vor: Starten Sie sie in Studio. Der KI-Assistent kann Datenbankeinträge hinzufügen, aber nicht bearbeiten oder löschen.

<StudioView page="assistant" />

## Verständnis von fernen Wörterbüchern

Intlayer unterscheidet zwischen „lokalen“ und „fernen“ Wörterbüchern.

- Ein „lokales“ Wörterbuch ist ein Wörterbuch, das in Ihrem Intlayer-Projekt deklariert ist. Zum Beispiel die Deklarationsdatei eines Buttons oder Ihrer Navigationsleiste. In diesem Fall macht es keinen Sinn, Ihre Inhalte auszulagern, da sich diese Inhalte nicht häufig ändern sollen.

- Ein „fernes“ Wörterbuch ist ein Wörterbuch, das über Intlayer Studio verwaltet wird. Dies kann nützlich sein, um Ihrem Team zu ermöglichen, Ihre Inhalte direkt auf Ihrer Website zu verwalten, und zielt außerdem darauf ab, A/B-Testfunktionen und automatische SEO-Optimierung zu nutzen.

## Visueller Editor vs. Studio

Der [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) Editor ist ein Werkzeug, das es Ihnen ermöglicht, Ihre Inhalte in einem visuellen Editor für lokale Wörterbücher zu verwalten. Sobald eine Änderung vorgenommen wird, wird der Inhalt im Code-Basis ersetzt. Das bedeutet, dass die Anwendung neu gebaut wird und die Seite neu geladen wird, um den neuen Inhalt anzuzeigen.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

Intlayer Studio dagegen verwaltet ferne Wörterbücher in einem visuellen Editor. Änderungen berühren Ihre Code-Basis **nicht**, und mit aktiviertem [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) zeigt die Website sie automatisch an.

## Integration

Für weitere Details zur Installation des Pakets siehe den entsprechenden Abschnitt unten:

### Integration mit Next.js

Für die Integration mit Next.js siehe die [Installationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md).

- [Next.js 15 i18n - Vollständiger Leitfaden zur Übersetzung Ihrer App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)

### Integration mit Create React App

Für die Integration mit Create React App siehe die [Installationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md).

- [Create React App i18n: vollständiger Übersetzungsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)

### Integration mit Vite + React

Für die Integration mit Vite + React siehe die [Installationsanleitung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md).

- [Vite + React i18n - Vollständiger Leitfaden zur Übersetzung Ihrer App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_vite+react.md)

## Editor- und Analytics-Pakete installieren

Damit Studio vollständig funktioniert, braucht Ihre Anwendung zwei Pakete:

- **`@intlayer/editor`** ermöglicht es Studio, Ihre Anwendung in seinem visuellen Editor zu öffnen, damit Sie die Inhalte direkt auf Ihren Seiten bearbeiten.
- **`@intlayer/analytics`** erfasst, welche Inhalte und welche Varianten Ihre Besucher sehen. Es speist die Zielgruppenberichte und die A/B-Tests von Studio.

Beide sind optionale Abhängigkeiten der Framework-Pakete (`react-intlayer`, `vue-intlayer`…) und daher oft bereits installiert. Installieren Sie sie explizit, wenn Ihr Paketmanager optionale Abhängigkeiten überspringt (zum Beispiel `npm install --omit=optional`):

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Setzen Sie anschließend `editor.enabled` in Ihrer Konfiguration auf `true`, wie unten gezeigt. Analytics startet von selbst, sobald das Paket installiert und `auth.clientId` gesetzt ist.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)
- [A/B-Tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/ab_testing.md)

## Konfiguration

Führen Sie den folgenden Befehl aus, um sich beim Intlayer Studio anzumelden:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Dies öffnet Ihren Standardbrowser, um den Authentifizierungsprozess abzuschließen und die erforderlichen Anmeldedaten (Client ID und Client Secret) zu erhalten, um Intlayer-Dienste zu verwenden.

In Ihrer Intlayer-Konfigurationsdatei können Sie die Studio-Einstellungen anpassen:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... andere Konfigurationseinstellungen
  auth: {
    /**
     * Erforderlich
     *
     * Die URL der Anwendung.
     * Dies ist die URL, auf die der visuelle Editor abzielt.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Erforderlich
     *
     * Client-ID und Client-Secret sind erforderlich, um den Editor zu aktivieren.
     * Sie ermöglichen die Identifizierung des Benutzers, der den Inhalt bearbeitet.
     * Sie können durch das Erstellen eines neuen Clients in Intlayer Studio - Projekte (https://studio.intlayer.org/projects) erhalten werden.
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Erforderlich, um Ihre Anwendung über Studio zu bearbeiten
     *
     * Ermöglicht dem visuellen Editor von Studio, mit Ihrer Anwendung zu interagieren.
     * Standard: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Optional
     *
     * Falls Sie Intlayer Studio selbst hosten, können Sie die URL von Studio festlegen.
     *
     * Die URL von Intlayer Studio.
     * Standardmäßig ist sie auf https://studio.intlayer.org gesetzt.
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Optional
     *
     * Falls Sie Intlayer Studio selbst hosten, können Sie die URL des Backends festlegen.
     *
     * Die URL des Backends.
     * Standardmäßig ist sie auf https://back.intlayer.org gesetzt.
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Wenn Sie keine Client-ID und kein Client-Secret haben, können Sie diese durch das Erstellen eines neuen Clients in [Intlayer Studio - Projekte](https://studio.intlayer.org/projects) erhalten.

<StudioView page="projects#access-keys" highlight="create" />

> Um alle verfügbaren Parameter zu sehen, konsultieren Sie die [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md).

- [Konfigurationsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)

## Verwendung von Studio

### Konfiguraton hochladen

Um Intlayer Studio zu konfigurieren, können Sie die [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) Befehle verwenden.

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> Wenn Sie Umgebungsvariablen in Ihrer `intlayer.config.ts` Konfigurationsdatei verwenden, können Sie die gewünschte Umgebung mit dem Argument `--env` angeben:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Dieser Befehl lädt Ihre Konfiguration in Intlayer Studio hoch.

### Ein Wörterbuch hochladen

Um Ihre Lokalisierungswörterbücher in ein entferntes Wörterbuch zu transformieren, können Sie die [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md) Befehle verwenden.

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> Wenn Sie Umgebungsvariablen in Ihrer `intlayer.config.ts` Konfigurationsdatei verwenden, können Sie die gewünschte Umgebung mit dem Argument `--env` angeben:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Dieser Befehl lädt Ihre anfänglichen Inhaltswörterbücher hoch und macht sie für asynchrones Abrufen und Bearbeiten über die Intlayer-Plattform verfügbar.

### Wörterbuch bearbeiten

Anschließend können Sie Ihr Wörterbuch in [Intlayer Studio](https://studio.intlayer.org/dictionary) anzeigen und verwalten.

<StudioView page="dictionary" />

## Programmatischer Zugriff mit dem `@intlayer/api` SDK

Über die CLI und den visuellen Editor hinaus liefert Intlayer ein typisiertes SDK im Paket [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api). Damit können Sie Studio als **headless Content-Datenbank** nutzen: Sie können Projekte abrufen, Wörterbücher abrufen und sie direkt aus Ihrer eigenen Anwendung, Ihren Skripten oder Ihrer CI-Pipeline pushen oder aktualisieren.

Das SDK übernimmt die Authentifizierung für Sie. Solange Ihre `clientId` und Ihr `clientSecret` verfügbar sind (in Ihrer Intlayer-Konfiguration oder Umgebung), bezieht und erneuert es automatisch ein OAuth2-Zugriffs-Token und signiert jede Anfrage.

### Installation

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### So funktioniert es: Authenticator + Endpoints

Das SDK ist absichtlich in **zwei separate Imports** aufgeteilt, um Ihr Bundle klein zu halten:

1. `createIntlayerCMS`: erstellt einen leichten **Authenticator**. Er trägt nur die Anmeldedaten und das verwaltete Zugriffs-Token; er kennt keine spezifische Domain.
2. `dictionaryEndpoint`, `projectEndpoint`, …, pro-Domain **Endpoint-Binder**, jeder aus seinem eigenen Subpath importiert (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Sie übergeben den Authenticator an den Endpoint, den Sie benötigen.

Da jeder Endpoint separat importiert wird, enthält Ihr Bundle nur die Domains, die Sie tatsächlich verwenden, das Importieren von `dictionaryEndpoint` zieht niemals den Project-, AI- oder einen anderen Domain-Client mit sich.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// Die Konfiguration ist optional: Wenn sie weggelassen wird, werden die Anmeldedaten aus
// `@intlayer/config/built` gelesen, das die Umgebungsvariablen INTLAYER_CLIENT_ID und
// INTLAYER_CLIENT_SECRET auflöst.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Die Studio-Anmeldedaten (`clientId` / `clientSecret`) gewähren **Schreibzugriff** auf Ihren Inhalt. Erstellen Sie den Authenticator nur auf der **Serverseite** (Server Actions, Route Handler, Scripts, CI). Importieren Sie ihn niemals in Client-seitige Code oder stellen Sie Ihre Anmeldedaten dem Browser zur Verfügung.

Wenn Sie sich nicht auf die Build-Zeit-Konfiguration verlassen möchten, übergeben Sie die Anmeldedaten explizit:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // Optional, für selbst gehostete Backends:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> Erhalten Sie Ihre Anmeldedaten, indem Sie einen neuen Zugriffsschlüssel in [Intlayer Studio - Projekte](https://studio.intlayer.org/projects) erstellen.

### Projekte abrufen

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Die mit Ihren Anmeldedaten zugänglichen Projekte auflisten
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Aggregierte Lokalisierungs-Insights des ausgewählten Projekts lesen
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Wörterbücher abrufen

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Alle Remote-Wörterbücher des Projekts auflisten
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Oder ein einzelnes Wörterbuch anhand seines Schlüssels abrufen
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Wörterbücher pushen und aktualisieren

Nutzen Sie Studio als Datenbank, um Inhalte zurückzuschreiben:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Ein neues Wörterbuch erstellen
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Einen Stapel von Wörterbüchern upserten (in einem Aufruf erstellen oder aktualisieren)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Ein bestehendes Wörterbuch aktualisieren
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> Tipp: Verwenden Sie den gebundenen Endpoint wieder, um Wiederholungen zu vermeiden:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Eine einzelne Methode extrahieren

Jede Endpoint-Methode ist bereits authentifiziert und eigenständig (sie verwaltet ihr eigenes Token), sodass Sie eine davon extrahieren und weitergeben können, zum Beispiel um sie als Abhängigkeit zu injizieren:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Bereits authentifiziert, erneuert das Token bei jedem Aufruf automatisch
export const pushDictionaries = dictionary.pushDictionaries;

// Verwendung
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Live Content ermöglicht es deiner App, Studio-Inhaltsänderungen zur Laufzeit zu reflektieren, kein Rebuild oder Redeploy erforderlich. Wenn aktiviert, werden Updates zu einem Live-Content-Server gestreamt, der die Wörterbücher aktualisiert, die deine Anwendung liest.

Für die vollständige Setupanleitung (Konfiguration, Starten des Live-Content-Servers, der lokalen Entwicklungs-Workflow und Einschränkungen) siehe die [Live-Content-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

- [Live-Content-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md)

## Self-Hosting

Intlayer kann vollständig auf Ihrer eigenen Infrastruktur ausgeführt werden. Dieser Befehl bereitet den Docker-Compose-Stack vor (Dashboard, API, Datenbank und Objektspeicher); E-Mails laufen über Ihren Resend-Key oder ein SMTP-Relay:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Eine umfassende Installationsanleitung, Umgebungsvariablenreferenz, Upgrade-Anweisungen und Sicherungs-/Wiederherstellungsverfahren finden Sie im [Self-Hosting-Handbuch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).

- [Self-Hosting-Handbuch](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

## Debug

Wenn Sie Probleme mit Studio haben, überprüfen Sie Folgendes:

- Die Anwendung läuft.

- Die [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md#auth-configuration)-Konfiguration ist in Ihrer Intlayer-Konfigurationsdatei korrekt gesetzt.
  - Erforderliche Felder:
    - `auth.applicationURL` entspricht der URL Ihrer Anwendung.
    - Die Studio-URL (`studio.url`), wenn Sie Studio selbst hosten.

- Stellen Sie sicher, dass die Projektkonfiguration in Intlayer Studio übertragen wurde.

- Das Paket `@intlayer/editor` ist in Ihrer Anwendung installiert und `editor.enabled` ist `true`.

- Der visuelle Editor verwendet ein iframe, um Ihre Website anzuzeigen. Stellen Sie sicher, dass die Content Security Policy (CSP) Ihrer Website die Studio-URL als `frame-ancestors` erlaubt (standardmäßig 'https://studio.intlayer.org'). Überprüfen Sie die Editor-Konsole auf Fehler.

## Häufig gestellte Fragen

<FAQ>

<Question title="Was ist der Unterschied zwischen Intlayer Studio und dem visuellen Editor?">

Der [visuelle Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md) bearbeitet lokale Wörterbücher und schreibt Änderungen in Ihre Codebasis: Die App wird neu gebaut und die Änderung durchläuft Ihren üblichen Review- und Deployment-Prozess. Studio bearbeitet entfernte Wörterbücher: Ihre Codebasis bleibt unberührt, und mit aktiviertem Live Content übernimmt die laufende Website die Änderung ohne Deployment. Teams nutzen oft beides: den Editor für Inhalte, die Entwicklern gehören, und Studio für Inhalte, die das Marketing wöchentlich ändert.

- [visuellen Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)

</Question>
<Question title="Wie viel trägt i18n zu meiner Bundle-Größe bei?">

Viel weniger als bei einem Namespace-basierten Setup, denn eine Seite lädt niemals einen Katalog herunter, den sie nicht rendert. Serverseitig gerendertes Markup löst seinen Inhalt auf dem Server auf, und der Build-Zeit-Compiler ersetzt `useIntlayer`-Aufrufe durch genau die Wörterbucheinträge, die eine Komponente verwendet, sodass ungenutzte Schlüssel und ungenutzte Sprachen entfernt werden. [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md) teilen den Rest pro Locale auf. Gemessen an den üblichen Alternativen reduziert Intlayer die Bundle- und Seitengröße um bis zu 50 %. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md) und den [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md).

- [Dynamische Wörterbücher](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/index.md)
- [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md)
- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/benchmark/index.md)

</Question>
<Question title="Kann ich von `i18next`, `next-intl` oder `react-i18next` migrieren, ohne meine Komponenten neu zu schreiben?">

Ja, und es gibt zwei Wege. Sie können die Inhalte schrittweise migrieren mit dem [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md) oder dem [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md). Oder Sie behalten Ihre aktuelle API vollständig bei: Die [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md) stellen genau dieselbe API wie `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` und `Lingui` bereit, aber aus Intlayer-Wörterbüchern bedient, sodass sich Importe ändern und der Komponentencode nicht.

- [i18next-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_i18next_to_intlayer.md)
- [next-intl-Migrationsleitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/migration_from_next-intl_to_intlayer.md)
- [Kompatibilitätsadapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compat/index.md)

</Question>
<Question title="Kann ich meine vorhandenen JSON-Übersetzungsdateien behalten?">

Ja. Das [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md) behält Ihre `/messages/{locale}/{namespace}.json`-Dateien als Single Source of Truth und generiert daraus Intlayer-Wörterbücher, in beide Richtungen. Ein [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md) macht dasselbe für gettext-Kataloge, und [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md) lassen Sie Inhalte nach Sprache aufteilen, statt Locales in einer Datei zu gruppieren.

- [sync-JSON-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-json.md)
- [sync-PO-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/plugins/sync-po.md)
- [Dateien pro Locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/per_locale_file.md)

</Question>
<Question title="Muss ich meine Inhalte Schlüssel für Schlüssel umziehen?">

Nein. Führen Sie `npx intlayer extract` aus; Intlayer liest Ihre Quelldateien, zieht die für den Nutzer sichtbaren Strings heraus und schreibt neben jede eine `.content`-Datei, sodass Sie ein Diff prüfen, statt Strings einzeln in einen Katalog zu kopieren. Siehe den [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md).

- [extract-Befehl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/extract.md)

Für eine vollständig automatisierte Pipeline macht der [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md) dasselbe zur Build-Zeit auf JSX-, TSX-, Vue- und Svelte-Quellcode und generiert die Wörterbücher bei jeder Änderung, sodass es keine von Hand zu pflegenden Schlüssel gibt. Er arbeitet mit statischer Analyse, sodass Strings, die nur zur Laufzeit existieren, unerreichbar bleiben, und er braucht einige Annotationen, um für den Nutzer sichtbaren Text von Anwendungslogik zu unterscheiden.

- [Intlayer-Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/compiler.md)

</Question>
<Question title="Welches Editor- und KI-Agenten-Tooling ist verfügbar?">

Fünf Bausteine, alle optional:

- **[VS-Code-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/vs_code_extension.md)**: von einem `useIntlayer`-Schlüssel zur Inhaltsdatei springen, die ihn deklariert, Inhalte aus einer Komponente extrahieren und build, fill, test, push und pull über die Befehlspalette oder einen eigenen Intlayer-Tab ausführen.
- **[LSP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/lsp.md)**: dieselbe Wahrnehmung in jedem Editor, der LSP spricht, mit „Gehe zu Definition“, „Alle Referenzen suchen“, Hover-Vorschauen eines übersetzten Werts, Autovervollständigung von Schlüsseln und Feldern sowie einer Warnung, wenn ein Schlüssel nirgends deklariert ist. Es löst außerdem `i18next`-, `react-i18next`-, `next-intl`- und `use-intl`-Aufrufe auf, was bei der Migration hilft.
- **[MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)**: stellt die Intlayer-Dokumentation und -CLI für Cursor, VS Code, Claude Desktop, Claude Code und ChatGPT bereit, sodass ein Assistent aus der aktuellen Doku antwortet statt zu raten und Befehle wie `intlayer fill` selbst ausführen kann.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/agent_skills.md)**: fokussierte Skills wie `intlayer-config`, `intlayer-cli` und `intlayer-content` sowie eines pro Framework, die einem Agenten Ihr Routing-Setup und die Inhaltsknoten-Typen beibringen.
- **[ESLint-Plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/eslint.md)**: `no-raw-text` markiert fest kodierte Strings, mit weiteren Regeln für statische Wörterbuchschlüssel und ungenutzte Inhalte.

</Question>
<Question title="Welche Inhalte sollten in Studio verschoben werden?">

Inhalte, die sich oft ändern und nicht zu einem Release gehören: Landingpage-Texte, Preisformulierungen, Ankündigungen, alles, was einem Marketing-Team gehört. Inhalte, die Teil der Oberfläche sind, etwa Button-Beschriftungen und Formularfehler, bleiben besser lokale Wörterbücher, wo sie mit dem Code geprüft werden, der sie verwendet.

</Question>
<Question title="Was passiert, wenn Studio nicht erreichbar ist?">

Die Anwendung fällt auf die lokale Deklaration des Wörterbuchs zurück, sodass ein Netzwerkfehler oder ein Ausfall auf den mit Ihrem Build ausgelieferten Inhalt herabstuft statt auf eine leere Seite. Deshalb ist es wichtig, für jedes entfernte Wörterbuch eine lokale Deklaration zu behalten.

</Question>
<Question title="Kann ich Studio selbst hosten?">

Ja. Studio kann auf Ihrer eigenen Infrastruktur laufen, was die übliche Antwort ist, wenn Inhalte Ihr Netzwerk nicht verlassen dürfen. Siehe [Intlayer selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md).

- [Intlayer selbst hosten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>
<Question title="Brauchen Inhaltsredakteure einen Entwickler, um eine Änderung zu veröffentlichen?">

Nein, genau das ist der Sinn entfernter Wörterbücher: Ein Redakteur ändert den Text in Studio, und mit aktiviertem [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md) zeigt die laufende Website ihn, ohne auf einen Build zu warten.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/live.md)

</Question>
<Question title="Kann ich Studio automatisieren, statt die Oberfläche zu verwenden?">

Ja. Das `@intlayer/api`-SDK stellt dieselben Endpunkte wie die Oberfläche bereit, sodass Sie Projekte abrufen, Wörterbücher lesen und Aktualisierungen aus einem Skript oder einer Pipeline pushen können. Der Abschnitt oben zeigt den Authenticator und die Endpunkte.

</Question>
<Question title="Unterstützt Studio A/B-Tests von Übersetzungen?">

Ja. Entfernte Wörterbücher unterstützen [Inhaltsvarianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md), und die [Analytik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md) berichtet, wie jede Variante ausgespielt wird, sodass eine Formulierungsänderung gemessen statt diskutiert werden kann.

- [Inhaltsvarianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md)
- [Analytik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md)

</Question>
<Question title="Ist Studio kostenlos?">

Die Intlayer-Bibliothek, die CLI, der Compiler und der visuelle Editor sind kostenlos und Open Source unter der Apache-2.0-Lizenz. Das gehostete Studio ist ein optionaler kostenpflichtiger Dienst und kann stattdessen [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) werden.

- [selbst gehostet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)

</Question>

</FAQ>
