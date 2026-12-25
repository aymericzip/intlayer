---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra: Intlayer Studio selbst hosten"
description: "Installieren Sie die Intlayer-Desktop-App oder hosten Sie Intlayer Studio selbst mit Docker, als All-in-one-Container oder Docker-Compose-Stack."
keywords:
  - CLI
  - Infrastruktur
  - Self-Hosting
  - Desktop-App
  - Docker
  - Docker Compose
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - infra
history:
  - version: 9.5.6
    date: 2026-09-21
    changes: "Befehl init infra hinzufügen"
author: aymericzip
---

# Intlayer CLI Init Infra Befehl

## Beschreibung

`init infra` richtet Intlayer auf Ihrem Computer ein: die Desktop-App oder ein selbst gehostetes Studio. Der Befehl lädt das gehostete Installationsprogramm herunter (`https://intlayer.org/install.sh` unter macOS / Linux, `https://intlayer.org/install.ps1` unter Windows) und führt es in Ihrem Terminal aus, sodass Sie dessen Fragen und Fortschritt unverändert sehen.

Der Befehl fragt, wie Sie Intlayer ausführen möchten, oder lässt Sie den Schritt überspringen:

- **Desktop-App**: Lädt das native Dashboard für Ihr Betriebssystem und Ihre CPU herunter und öffnet oder installiert es. Es verbindet sich mit dem Intlayer Cloud-Backend.
- **All-in-One Docker**: Dashboard + API + MongoDB + Redis + MinIO in einem Container mit einem Volume. Schreibt die generierten Secrets nach `./intlayer.env` und lädt `intlayer/cms-all` herunter.
- **Docker Compose**: Ein Container pro Dienst für skalierbares Self-Hosting. Schreibt `docker-compose.yml` und `.env` nach `./intlayer/` und lädt die Images herunter.

Die CLI führt das gehostete Installationsprogramm aus, statt dessen Schritte neu zu implementieren: `npx intlayer init infra` und `curl -fsSL https://intlayer.org/install.sh | sh` starten dasselbe Setup.

## Verwendung

```bash packageManager="npm"
npx intlayer init infra [options]
```

```bash packageManager="yarn"
yarn intlayer init infra [options]
```

```bash packageManager="pnpm"
pnpm intlayer init infra [options]
```

```bash packageManager="bun"
bun x intlayer init infra [options]
```

Derselbe Schritt wird auch in der Checkliste von `npx intlayer init --interactive` unter **Infrastruktur (Desktop-App / Self-Hosting)** angeboten.

## Optionen

- `-m, --mode <mode>` - Optional, aber ohne Terminal erforderlich. Überspringt das Menü: `desktop`, `docker` (All-in-One) oder `compose`. Jeder andere Wert bricht mit einer Fehlermeldung ab, die diese Modi auflistet.

## Beispiele

### Modus interaktiv auswählen

```bash
npx intlayer init infra
```

### Desktop-App installieren

```bash
npx intlayer init infra --mode desktop
```

### Self-Hosting mit dem All-in-One-Container

```bash
npx intlayer init infra --mode docker
```

### Self-Hosting mit Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Beispielausgabe

```bash
npx intlayer init infra --mode compose
◇  Installer downloaded
▸ Fetching docker-compose.yml into ./intlayer
▸ Writing ./intlayer/.env

  Let's fill in .env. Press Enter to accept a suggestion;
  every value can be changed later in the file.

? Domain Intlayer will be served on (empty = localhost only):

  How should Intlayer send emails? The first account cannot be verified
  without a working mailer.

    1) Resend            API key from resend.com
    2) SMTP relay        Your own SMTP server
    3) Later             Fill in the file by hand before starting

? Choice [1-3]: 1
? Resend API key:
? Sender address [Intlayer <no-reply@example.com>]:
? OpenAI API key, enables AI translation (empty = skip):
▸ Pulling images

  Everything is installed.

  1. Start the stack:

       cd ./intlayer && docker compose up -d

  Then open http://localhost:3000
  First boot initialises the datastores, so give it a minute. The first
  account you create becomes the super admin.

    Logs      docker compose logs -f
    Stop      docker compose down
    Upgrade   docker compose pull && docker compose up -d
```

Bei Angabe einer Domain (z. B. `example.org`) schlägt das Installationsprogramm `https://studio.example.org` für das Dashboard und `https://back.example.org` für die API vor und schreibt beide in die Umgebungsdatei. Da das veröffentlichte Dashboard-Image nur auf `localhost` funktioniert, lässt es Sie dann aus dem Repository bauen.

- [Benutzerdefinierte Domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md#custom-domain)

## Installationsprogramm-Einstellungen

Die CLI gibt diese Umgebungsvariablen an das Installationsprogramm weiter. Setzen Sie sie vor dem Ausführen des Befehls:

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variable                  | Standard                  | Gilt für | Beschreibung                                                             |
| ------------------------- | ------------------------- | -------- | ------------------------------------------------------------------------ |
| `INTLAYER_MODE`           | _(gefragt)_               | alle     | `desktop`, `docker` oder `compose`, beim direkten Aufruf (CLI: `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop  | Speicherort für das Installationsprogramm der App                        |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker   | All-in-One-Image zum Herunterladen                                       |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker   | Speicherort für die Umgebungsdatei                                       |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker   | Containername                                                            |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker   | Benanntes Volume gemountet unter `/data`                                 |
| `INTLAYER_APP_PORT`       | `3000`                    | docker   | Host-Port für das Dashboard                                              |
| `INTLAYER_API_PORT`       | `3100`                    | docker   | Host-Port für die API                                                    |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker   | Host-Port für die MinIO-Konsole                                          |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose  | Speicherort für `docker-compose.yml` und `.env`                          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | beide    | Git-Ref, von der die Compose-Datei und Vorlage abgerufen werden          |

> Die Portvariablen ändern nur die **Host**-Seite des Mappings. In den veröffentlichten Images sind `http://localhost:3000` und `http://localhost:3100` in das Dashboard-Bundle kompiliert. Behalten Sie die Standardwerte bei, sofern Sie keine eigenen Images bauen.

- [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md#limitations)

## Anforderungen

- **Desktop-App** benötigt [Node.js](https://nodejs.org): Die App bettet den Dashboard-Server ein und startet ihn mit der maschineneigenen `node`-Binärdatei.
- **Docker-Modi** benötigen [Docker](https://docs.docker.com/get-docker/) (Docker Desktop mit WSL 2-Backend unter Windows). Der Compose-Modus benötigt zusätzlich das `docker compose`-Plugin.

## Hinweise

- Erneutes Ausführen ist sicher und dient zugleich als Upgrade: Das Installationsprogramm überschreibt nie eine vorhandene Umgebungsdatei, lädt die neuesten Images und behält Ihre Secrets.
- Das Installationsprogramm wird in ein temporäres Verzeichnis heruntergeladen und nach dem Beenden gelöscht, unabhängig vom Ergebnis.
- Der Befehl endet mit dem Exit-Code des Installationsprogramms. Schlägt der Download fehl, gibt die CLI den Befehl `curl … | sh` (oder `irm … | iex`) aus, mit dem Sie es direkt ausführen.
- Die Docker-Modi benötigen einen Mailer für Anmelde-E-Mails. Das Installationsprogramm fragt danach. Wenn Sie die Frage überspringen oder ohne Terminal ausführen (dann entfallen alle Fragen), konfigurieren Sie Resend oder SMTP in der erstellten Umgebungsdatei: siehe [Globaler Mailer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md#global-mailer).

## Verwandt

- [Self-Hosting-Leitfaden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
- [Intlayer initialisieren](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
