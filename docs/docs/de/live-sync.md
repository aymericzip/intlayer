---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Inhalte Ihrer App in Produktion ohne Rebuild aktualisieren
description: Aktualisieren Sie die Inhalte einer laufenden Anwendung, auch in Produktion, über Intlayer Studio oder den visuellen Editor, ohne sie neu zu bauen oder neu zu deployen.
keywords:
  - Live-Synchronisation
  - Live Content
  - Studio
  - Visueller Editor
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit und SolidStart rendern den neuen Inhalt auf dem Server, Route `/_intlayer/health`, Option `--snapshot`, `intlayer live` stoppt mit deiner App. Konfiguration `liveSync` in `liveContent` umbenannt. Proxy-Modus (`intlayer live 3000:4143`), Live-Routen unter `/_intlayer`, `liveSyncURL` optional (nur Origin), Seiten aktualisieren sich in jedem Importmodus ohne Neuladen, nichts wird nach `.intlayer` geschrieben"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Aus der Intlayer-CMS-Dokumentation in eine eigene Seite verschoben"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Live-Sync-Dokumentation hinzugefügt"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Ersetzte das Feld `hotReload` durch `liveSync`"
author: aymericzip
---

# Intlayer Live Content

Live Content aktualisiert die Inhalte einer laufenden App, auch in Produktion, ohne Rebuild oder erneutes Deployment: Änderungen in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md) oder im visuellen Editor erreichen sie. Geöffnete Seiten aktualisieren sich ohne Neuladen, und Ihr Server rendert den neuen Inhalt.

Ihre App behält den Inhalt ihres Builds. `intlayer live` läuft daneben, hält die Studio-Änderungen im Speicher und liefert nur die Dictionaries aus, die sich seit dem Build geändert haben. Es schreibt nie nach `.intlayer` und läuft daher in Read-only-Containern.

## Inhaltsverzeichnis

<TOC/>

## Live Content aktivieren

<Steps>
<Step number={1} title="In der Konfiguration aktivieren">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Zugriffsschlüssel Ihres Projekts, um die Studio-Änderungen zu empfangen
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Bauen Sie Ihre App nach dieser Änderung neu: Jedes Dictionary trägt eine Revision, mit der Live Content vergleicht. Live Content funktioniert mit jedem `importMode`.

Die Live-Routen liegen immer unter `/_intlayer`. Ohne `liveContent.url` suchen Seiten sie auf dem Origin Ihrer App: Der Proxy-Modus unten liefert sie dort aus, daher funktioniert es auf jeder Domain ohne CORS- oder CSP-Änderung.

</Step>
<Step number={2} title="App hinter intlayer live starten">

`intlayer live 3000:4143` lauscht auf Port `3000`, startet Ihre App auf Port `4143`, leitet jede Anfrage an sie weiter und liefert die Live-Routen unter `/_intlayer` aus. Ihre App erhält ihren Port in der Umgebungsvariable `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite liest `PORT` nicht: Geben Sie ihm den zweiten Port mit `--port`. Mit `--strictPort` bricht Vite ab, statt auf einen anderen Port auszuweichen, wenn dieser belegt ist.

  </Tab>
  <Tab label="Node-Server" value="node">

Für einen Server, der von TanStack Start, React Router, Nuxt, SvelteKit, SolidStart oder Astro gebaut wurde und `PORT` liest:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Die App läuft auf einem Gerät, nicht hinter einem Proxy: Starten Sie `intlayer live` allein und richten Sie `liveContent.url` auf die IP Ihres Computers.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 im Android-Emulator
},
```

  </Tab>
</Tabs>

Ohne Ports läuft `intlayer live` allein und liefert Ihre App nicht aus. Setzen Sie `liveContent.url` auf seinen Origin, ohne Pfad: `intlayer live` lauscht auf dem Port dieser URL (`4000`, wenn sie keinen hat).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

`intlayer live` bricht beim Start ab, wenn eine lokale `liveContent.url` nicht auf den Port zeigt, auf dem es lauscht, etwa `http://localhost:4000` mit `intlayer live 3000:4143`. Hinter einem Reverse Proxy, bei dem die öffentliche URL einen anderen Port hat, setzen Sie `liveContent.port` auf den Port, auf dem `intlayer live` lauscht.

</Step>
<Step number={3} title="Dictionary in Studio bearbeiten">

Öffnen Sie Ihre App und speichern Sie eine Änderung in Studio: Die Komponenten, die dieses Dictionary anzeigen, aktualisieren sich innerhalb weniger Sekunden.

</Step>
</Steps>

## Zwei Arten, intlayer live zu betreiben

|                               | Hinter `intlayer live` (Proxy)                | Auf eigenem Port                                                                       |
| ----------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------- |
| Befehl                        | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                                    |
| `liveContent.url`             | Nicht gesetzt                                 | Öffentlicher Origin von `intlayer live`                                                |
| Öffentliche Ports             | Einer                                         | Zwei: Ihre App und `intlayer live`                                                     |
| `connect-src` Ihrer CSP       | Keine Änderung                                | Muss `liveContent.url` erlauben                                                        |
| Wenn `intlayer live` ausfällt | Fällt auch Ihre Website aus                   | Behält Ihre Website den zuletzt erhaltenen Inhalt                                      |
| Wählen, wenn                  | Sie den Server Ihrer App selbst starten       | Ihre App statisch auf einem CDN, auf einem Gerät oder bereits hinter Ihrem Proxy läuft |

### Hinter intlayer live

![Proxy-Modus: Der Browser spricht nur mit intlayer live, das Anfragen an Ihren Webserver weiterleitet und Änderungen von Studio empfängt](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` verbindet sich mit Ihrem Zugriffsschlüssel mit Studio und empfängt jede Änderung.
2. Es leitet jede Anfrage an Ihren Webserver weiter, außer denen unter `/_intlayer`.
3. Der Browser erhält Seiten und Änderungen vom selben Origin.

### Auf eigenem Port

![Eigener Port: Der Browser erhält die Seiten von Ihrem Webserver und die Änderungen von intlayer live, das auf einem anderen Port lauscht](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` verbindet sich mit Ihrem Zugriffsschlüssel mit Studio und empfängt jede Änderung.
2. Ihr Webserver liest den geänderten Inhalt von `intlayer live`, um die Seiten zu rendern.
3. Der Browser erhält die Seiten von Ihrer Website und die Änderungen von `liveContent.url`.

## So aktualisiert sich der Inhalt

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Browser** halten einen Event-Stream offen, solange eine Komponente Inhalt anzeigt. Ändert sich ein angezeigtes Dictionary, laden sie dieses Dictionary nur in der angezeigten Locale und rendern dann die Komponenten neu, die es lesen.
- **Ihr Server** hält die geänderten Wörterbücher im Speicher: Beim Rendern einer Seite wird nie eine Anfrage gesendet. Von `intlayer live` (`--with`) gestartet, beginnt er mit dem aktuellen Inhalt und erhält die Änderungen sofort. Eigenständig gestartet, prüft er den Zustand beim Rendern höchstens einmal pro Sekunde und liefert in der Zwischenzeit den bisherigen Inhalt aus.
- **React Native** prüft den Zustand alle 10 Sekunden, solange die App im Vordergrund ist.

Jedes Framework rendert die Änderung auf folgende Weise:

| Framework                                                 | Server-Rendering                                                                                        | Browser                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Next.js                                                   | Rendert den neuen Inhalt und sendet ihn mit dem HTML. Geöffnete Seiten aktualisieren Server Components. | Hydriert mit dem vom Server gesendeten Inhalt und folgt dann den Änderungen. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Rendert den neuen Inhalt und sendet ihn mit dem HTML.                                                   | Hydriert mit dem vom Server gesendeten Inhalt und folgt dann den Änderungen. |
| Andere Server (Angular, Preact, Lit, Solid 2, Vue SSR)    | Komponenten rendern den Inhalt des Builds.                                                              | Hydrieren mit dem Inhalt des Builds und zeigen dann den neuen Inhalt.        |
| Vite Single-Page-Apps                                     | Keines.                                                                                                 | Zeigt den neuen Inhalt.                                                      |
| Astro-Seiten, Loader, API-Routen (`getIntlayer`)          | Liest den neuen Inhalt.                                                                                 | Islands folgen ihrem Framework oben.                                         |
| React Native                                              | Keines.                                                                                                 | Zeigt den neuen Inhalt.                                                      |

SvelteKit braucht einen Hook, um den Inhalt mit dem HTML zu senden. Ohne ihn rendern Komponenten auf dem Server den Inhalt des Builds:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` ist Ihr vorhandener Hook, falls Sie einen haben
export const handle = sequence(handleLiveContent, handleLocale);
```

Nach einer Änderung aktualisieren offene Next.js-Seiten ihre Server Components zu einem zufälligen Zeitpunkt innerhalb von 3 Sekunden, damit sie nicht alle gleichzeitig Ihren Server erreichen.

[Feature Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md) nutzen dieselbe Verbindung. Ohne Live Content übernimmt `intlayer build` die Flag-Werte und Experimente aus Studio, wenn ein Access Key konfiguriert ist.

## Mit Intlayer Database

`intlayer live` bedient auch [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md):

- Lesezugriffe von Browsern auf `publicRead`-Tabellen bleiben im Speicher, bis sich eine ihrer Tabellen ändert, höchstens 60 Sekunden. Antwortet `intlayer live` nicht, fragt der Browser das Intlayer-Backend.
- Mit `database.exposeFunctions: true` kann der Browser die [`query`- und `mutation`-Funktionen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md#eigenen-code-auf-dem-server-ausfuhren) deiner `.db`-Dateien aufrufen. Sie laufen in `intlayer live`, mit dessen Umgebungsvariablen und deinen `.env`-Dateien.

## Live Content deployen

<Steps>
<Step number={1} title="Einen Port freigeben">

Im Proxy-Modus teilen sich Ihre App und die Live-Routen den öffentlichen Port (oben `3000`). Mit Docker veröffentlichen Sie nur diesen Port. Hinter einer Domain leiten Sie die gesamte Website darauf weiter: Es ist keine Subdomain und keine zusätzliche Route nötig.

</Step>
<Step number={2} title="Event-Stream ungepuffert lassen">

`intlayer live` beantwortet `/_intlayer/events` mit `X-Accel-Buffering: no`, was nginx befolgt. Schalten Sie bei einem anderen Reverse Proxy oder Load Balancer das Response-Buffering für diesen Pfad aus und erlauben Sie Verbindungen, die offen bleiben.

</Step>
<Step number={3} title="Zugriff auf das Intlayer-Backend erlauben">

`intlayer live` hält eine HTTPS-Verbindung zu `studio.backendURL` (standardmäßig `https://back.intlayer.org`) offen, um die Studio-Änderungen zu empfangen. Erlauben Sie diese ausgehende Verbindung.

</Step>
<Step number={4} title="Ohne Studio neu starten" isOptional={true}>

Beim Start lädt `intlayer live` die seit dem Build in Studio vorgenommenen Änderungen und startet dann Ihre App. Es wartet höchstens 3 Sekunden: Antwortet Studio nicht rechtzeitig, startet Ihre App mit dem Inhalt ihres Builds und aktualisiert sich, sobald Studio antwortet.

Um stattdessen mit dem zuletzt erhaltenen Inhalt zu starten, geben Sie ihm eine Datei auf einem Volume, das Neustarts übersteht:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Eine Datei, die älter als der Build ist, wird ignoriert.

</Step>
</Steps>

## Prüfen, ob es funktioniert

### Mit der Browser-Erweiterung

Die [Intlayer-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/chrome_extension.md) testet jede Verbindung der obigen Schemata auf Ihrer bereitgestellten Website. Übertragen Sie zuerst Ihre Konfiguration mit `npx intlayer config push`, damit Studio weiß, dass das Projekt Live Content nutzt.

1. Öffnen Sie Ihre Website, dann die Erweiterung, und klicken Sie auf **Live-Server-Test**.
2. Melden Sie sich bei Studio an und klicken Sie in der Zeile **Live-Inhalte** auf **Live-Server testen**.

Studio sendet einen Test an `intlayer live`, und die Erweiterung prüft, ob Ihre Seite ihn lesen kann:

| Verbindung                        | Wenn sie fehlschlägt                                                                                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio zu `intlayer live`         | Prüfen Sie, ob `intlayer live` läuft, ob sein Zugriffsschlüssel zu diesem Projekt und dieser Umgebung gehört und ob es `studio.backendURL` erreicht.       |
| `intlayer live` und Ihr Webserver | Proxy: Ihre App muss auf dem zweiten Port lauschen. Eigener Port: nur eine Warnung, da eine statische Website keinen Server hat, der die Änderungen liest. |
| `intlayer live` zum Browser       | Prüfen Sie `liveContent.url`, das `connect-src` Ihrer CSP, `auth.applicationURL` und ob kein Reverse Proxy `/_intlayer/events` puffert.                    |

### Mit einer Anfrage

`/_intlayer/health` liefert den Zustand von `intlayer live`. Im Proxy-Modus rufen Sie es auf Ihrer Website auf, auf eigenem Port unter `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`, oder `standalone` auf eigenem Port.
- `isStudioConnected`: ob die Verbindung zu Studio offen ist.
- `lastCheckId`: letzter von Studio gesendeter Test.
- `isApplicationReachable`: ob Ihre App auf ihrem Port antwortet. `null` auf eigenem Port.
- `isReadByServer`: ob ein Server seit dem Start von `intlayer live` die Live-Routen gelesen hat.

## Hinweise und Einschränkungen

- Eine beim Build gerenderte (statische) Seite wird mit dem Inhalt ihres Builds ausgeliefert. Ihre Komponenten zeigen die Änderungen im Browser, außer Next.js Server Components: Machen Sie die Seite dynamisch, um sie zu aktualisieren.
- `intlayer live` stoppt, wenn die mit `--with` gestartete App stoppt, mit demselben Exit-Code: Ihr Container oder Prozessmanager startet beide neu.
- Liegt `liveContent.url` auf einem anderen Origin als Ihre Website, können nur Seiten der Domains von `auth.applicationURL` und lokale Seiten die Live-Routen lesen. Andere Origins erhalten einen `403`.
- Eine `liveContent.url` auf einem anderen Origin als Ihre Website muss im `connect-src` Ihrer Sicherheitsrichtlinie (CSP) erlaubt sein.
- Ist `intlayer live` nicht erreichbar, behalten geöffnete Seiten den zuletzt empfangenen Inhalt und verbinden sich von selbst neu.
- Die `/_intlayer`-Routen sind öffentlich und schreibgeschützt. Ausnahme sind die Funktionen deiner `.db`-Dateien, wenn `database.exposeFunctions` aktiviert ist. Content und Flags ändern sich nur in Studio, mit einem Konto oder Access Key mit Schreibrechten. `clientSecret` gelangt nie in den Browser.
- Besucher können alle ausgelieferten Flags und Dictionarys lesen. Legen Sie dort nie ein Secret ab, und prüfen Sie Berechtigungen auf Ihrem Server, nicht mit einem Flag.

## FAQ

<FAQ>

<Question title="Schreibt intlayer live in den Ordner .intlayer?">

Nein. Es liest `.intlayer` beim Start und hält die Studio-Änderungen im Speicher. Ihr Container kann ihn schreibgeschützt einhängen.

</Question>
<Question title="Macht Live Content meine Seiten langsamer?">

Nein. Komponenten warten nie auf Live Content: Bis ein geändertes Dictionary geladen ist, zeigen sie den bisherigen Inhalt. Es werden nur die Dictionaries geladen, die sich seit dem Build geändert haben. Ein Build ohne `liveContent` entfernt den Live-Sync-Code aus dem Bundle.

</Question>
<Question title="Brauche ich importMode: 'fetch'?">

Nein. Jeder Import-Modus folgt den Studio-Änderungen.

</Question>

</FAQ>

## Nützliche Links

- [Browser-Erweiterung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Intlayer Visueller Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_visual_editor.md)
- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
