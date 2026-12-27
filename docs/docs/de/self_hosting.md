---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Intlayer mit Docker selbst hosten"
description: "Betreiben Sie Intlayer auf eigener Infrastruktur: als Desktop-App, All-in-one-Docker-Container oder Docker-Compose-Stack, ohne Cloud-Konto."
keywords:
  - Self-Hosting
  - Docker
  - Docker Compose
  - Desktop-App
  - Intlayer
  - Studio
  - Installation
  - Infrastruktur
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Intlayer selbst hosten

Intlayer kann auf Ihrer eigenen Infrastruktur ausgeführt werden, kein Intlayer Cloud-Konto erforderlich. Drei Setups stehen zur Verfügung, die alle über dasselbe Installationsprogramm verwaltet werden (`install.sh`, `install.ps1` unter Windows oder `npx intlayer init infra`):

| Setup                 | What it is                                                                            | Pick it for                                    |
| --------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Desktop-App**       | Natives Dashboard für macOS, Linux und Windows                                        | Ein lokaler Client, nichts zu hosten           |
| **All-in-One Docker** | Dashboard, API, MongoDB, Redis und MinIO in einem **einzigen Container**              | Tests und kleine Single-Box-Installationen     |
| **Docker Compose**    | **Ein Container pro Dienst**, jeder Datenspeicher durch ein Managed-Angebot ersetzbar | Produktion, Skalierung, verwaltete Datenbanken |

## Table of Contents

<TOC/>

## Veröffentlichte Images und Pakete

| Artifact             | Docker Hub                                                                | GHCR mirror                                | Contents                                                                         |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| All-in-one container | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Dashboard (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | TanStack Start dashboard on Bun                                                  |
| API (backend)        | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | Fastify REST API on Bun + Chromium                                               |
| Desktop app          | [GitHub releases](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Alle drei Images werden aus derselben Datei [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) erstellt und bei jeder Version veröffentlicht. Der Compose-Stack ruft außerdem die offiziellen Images `mongo:8`, `redis:8-alpine` und `quay.io/minio/minio` ab.

## Einrichtung

Das Installationsprogramm fragt nach dem gewünschten Setup, prüft die Voraussetzungen (bietet die Installation von Docker an), schreibt die Umgebungsdatei mit bereits generierten Secrets und lädt die Images herunter.

```bash packageManager="npm"
npx intlayer init infra
```

```bash packageManager="yarn"
yarn dlx intlayer init infra
```

```bash packageManager="pnpm"
pnpm dlx intlayer init infra
```

```bash packageManager="bun"
bunx intlayer init infra
```

Es startet nichts von selbst: Die Docker-Modi benötigen zuerst einen Mailer, daher endet es mit der Ausgabe des auszuführenden Befehls. Eine erneute Ausführung ist sicher: Eine vorhandene Umgebungsdatei wird nie überschrieben, was es auch zum Upgrade-Pfad macht.

<Tabs group="mode">
<Tab label="Desktop-App" value="desktop">

Intlayer Studio als native Anwendung, erstellt mit Tauri. Es meldet sich bei der Intlayer Cloud (`https://studio.intlayer.org`) an, sodass nichts gehostet werden muss. Es ist die richtige Wahl, wenn Sie einen lokalen Client statt eines Browser-Tabs bevorzugen.

### Installation

Das Installationsprogramm lädt das Paket für Ihr Betriebssystem und Ihre CPU herunter und öffnet es (macOS), installiert es (`dpkg` / `rpm` unter Linux) oder startet den Setup-Assistenten (Windows). Sie können es auch manuell von der [Releases-Seite](https://github.com/aymericzip/intlayer/releases/latest) herunterladen.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Anforderungen

- **Node.js**: Die App bettet den Dashboard-Server ein und startet ihn mit der maschineneigenen `node`-Binärdatei. Installieren Sie es von [nodejs.org](https://nodejs.org), falls die App nicht startet.

> Der veröffentlichte Desktop-Build kommuniziert mit dem Intlayer Cloud-Backend. Das Verweisen auf ein selbst gehostetes Backend erfordert das erneute Erstellen der App mit der auf Ihre API festgelegten `VITE_BACKEND_URL`, siehe [Einschränkungen](#einschrankungen).

</Tab>
<Tab label="All-in-One Docker" value="docker">

Alles läuft im einzelnen `intlayer/cms-all`-Container, überwacht von [s6-overlay](https://github.com/just-containers/s6-overlay), wobei jeder Datenspeicher auf einem einzigen Volume persistiert wird.

```
                ┌─────────────────────────────┐
 browser ──────▶ │  app  (TanStack Start)  :3000│ ──┐
 (localhost)    └─────────────────────────────┘   │ VITE_BACKEND_URL (baked at build)
                ┌─────────────────────────────┐   │
                │  backend (Fastify/Bun)  :3100│ ◀─┘
                └──────────────┬──────────────┘
          ┌──────────┬─────────┼──────────────┐
          ▼          ▼         ▼               ▼
      mongo:27017  redis:6379  minio:9000   Chromium
      /data/mongo  /data/redis /data/minio  (in-image)
      (1-node RS)              minio:9001
```

| Dienst      | Host-Port(s)     | Zweck                                                                                   |
| ----------- | ---------------- | --------------------------------------------------------------------------------------- |
| **app**     | `3000`           | Dashboard (Studio-Benutzeroberfläche)                                                   |
| **backend** | `3100`           | REST-API (`/health`-Endpunkt), liefert auch die hochgeladenen Dateien unter `/s3/…` aus |
| **mongo**   | intern           | MongoDB 8, Single-Node-Replica-Set `rs0`                                                |
| **redis**   | intern           | Job-Warteschlangen (BullMQ) und Caching                                                 |
| **minio**   | `9001` (Konsole) | S3-kompatibler Objektspeicher für Avatare, Screenshots und Assets                       |
| **mailpit** | `8025`           | Mail-Catcher für Tests, nur aktiv mit `MAIL_CATCHER=true`                               |

Die Startreihenfolge wird durch s6-Abhängigkeiten gesteuert (`mongod` → Replica-Set-Init, `minio` → Bucket-Erstellung, dann `backend`, dann `app`), und Dienste starten bei Beendigung neu, sodass der erste Start sich von selbst erholt.

Der Browser greift nie direkt auf MinIO zu: Avatare, Screenshots und Assets werden über die API geladen (`BACKEND_URL/s3/…`).

### Voraussetzungen

- **Docker** ≥ 24: Das Installationsprogramm bietet die Installation an (über [get.docker.com](https://get.docker.com) unter Linux, Homebrew unter macOS). Installieren Sie unter Windows zuerst [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2-Backend).
- Ports `3000`, `3100` und `9001` auf dem Host frei.
- Ein Mailer: Ein [Resend](https://resend.com)-API-Schlüssel oder ein SMTP-Relay. Zum Ausprobieren kann der [integrierte Mail-Catcher](#globaler-mailer) ihn ersetzen.

### 1. Installation

Schreibt `./intlayer.env` mit generiertem `BETTER_AUTH_SECRET` und `S3_SECRET_ACCESS_KEY`, stellt einige Fragen, um den Rest auszufüllen, und ruft `intlayer/cms-all:latest` ab.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Die Einrichtungsfragen beantworten

Das Installationsprogramm fragt nach (drücken Sie Enter, um einen Vorschlag zu übernehmen; jede Antwort kann später in der Datei geändert werden):

- **Der Domain**, unter der Intlayer bereitgestellt wird. Leer lassen, um bei `localhost` zu bleiben. Bei einer Domain wie `example.org` schlägt es `https://studio.example.org` für das Dashboard und `https://back.example.org` für die API vor und schreibt `DOMAIN`, `STUDIO_URL` und `BACKEND_URL`. Siehe [Benutzerdefinierte Domain](#benutzerdefinierte-domain) für die weiteren Schritte.
- **Dem Mailer**: Resend (API-Schlüssel) oder ein SMTP-Relay (Host, Port, Zugangsdaten) sowie die Absenderadresse. Dieser Schritt kann übersprungen und später von Hand erledigt werden.
- Einem optionalen **OpenAI-API-Schlüssel** für die KI-Funktionen.

Ohne Terminal (zum Beispiel wenn das Skript aus der CI ausgeführt wird) werden die Fragen übersprungen und nur die Secrets generiert. Öffnen Sie `intlayer.env` und tragen Sie Resend **oder** SMTP von Hand ein (Details unter [Globaler Mailer](#globaler-mailer)).

### 3. Starten

Dies ist der vom Installationsprogramm ausgegebene Befehl (bei einer benutzerdefinierten Domain geht ihm der `docker build` voraus, der `intlayer/cms-all:custom` erzeugt, siehe [Benutzerdefinierte Domain](#benutzerdefinierte-domain)):

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
docker run -d --name intlayer \
  --restart unless-stopped \
  -p 3000:3000 -p 3100:3100 -p 9001:9001 \
  -v intlayer-data:/data \
  --env-file ./intlayer.env \
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Windows" value="windows">

```powershell
docker run -d --name intlayer `
  --restart unless-stopped `
  -p 3000:3000 -p 3100:3100 -p 9001:9001 `
  -v intlayer-data:/data `
  --env-file ./intlayer.env `
  intlayer/cms-all:latest
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

Die CLI führt das Installationsprogramm aus, das den in den anderen Tabs gezeigten Befehl `docker run …` ausgibt. Kopieren Sie ihn nach der Konfiguration des Mailers in Ihr Terminal.

</Tab>
</Tabs>

Öffnen Sie **http://localhost:3000** (oder Ihre Dashboard-URL) und folgen Sie der [Ersteinrichtung](#ersteinrichtung). Der erste Start initialisiert das Replica-Set und den Bucket, geben Sie ihm eine Minute Zeit.

Mit `MAIL_CATCHER=true` fügen Sie außerdem `-p 8025:8025` hinzu, um den [Mail-Catcher](#globaler-mailer) zu erreichen.

### Backup und Upgrade

Der gesamte Zustand liegt im Volume `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Backup (stop the container first so MongoDB's files are consistent)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restore
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Führen Sie zum Aktualisieren das Installationsprogramm erneut aus (es lädt das neueste Image und behält `intlayer.env`), führen Sie dann `docker rm -f intlayer` aus und starten Sie den Startbefehl erneut.

Um ein verwaltetes MongoDB statt des gebündelten zu verwenden, setzen Sie `MONGODB_URI` in `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Ein Container pro Dienst in einem privaten Compose-Netzwerk. Das Dashboard und die API verwenden die veröffentlichten Images `intlayer/cms-frontend` und `intlayer/cms-backend`; die Datenspeicher verwenden die offiziellen Images `mongo`, `redis` und `minio`.

```
                ┌───────────────────┐
 browser ──────▶ │  app        :3000 │ ── SSR ──▶ http://localhost:3100
 (localhost)    └───────────────────┘
                ┌───────────────────┐
 browser ──────▶ │  backend    :3100 │
 (localhost)    └─────────┬─────────┘
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
     mongo:27017     redis:6379      minio:9000
     (1-node RS)                     minio:9001
```

| Dienst       | Image                   | Rolle                                                                              |
| ------------ | ----------------------- | ---------------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Dashboard auf `:3000`; wartet, bis das Backend gesund ist                          |
| `backend`    | `intlayer/cms-backend`  | API auf `:3100` mit Chromium; wartet auf Mongo, Redis und den MinIO-Bucket         |
| `mongo`      | `mongo:8`               | Single-Node-Replica-Set `rs0`, initialisiert durch eigenen Healthcheck             |
| `redis`      | `redis:8-alpine`        | Warteschlangen und Caching, Append-Only-Persistenz                                 |
| `minio`      | `quay.io/minio/minio`   | S3-Speicher, nur intern (das Backend liefert die Dateien aus); Konsole auf `:9001` |
| `minio-init` | `quay.io/minio/mc`      | Einmalige Ausführung: Erstellt den privaten Bucket                                 |

Die Daten werden in den Volumes `intlayer_mongo-data`, `intlayer_redis-data` und `intlayer_minio-data` gespeichert.

Die Compose-Datei legt die Verdrahtung der Dienste fest (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), die Vorrang vor `.env` hat. `.env` enthält die Secrets, die öffentlichen URLs und die optionalen Integrationen.

### Voraussetzungen

- **Docker** ≥ 24 mit dem Compose-Plugin: Das Installationsprogramm bietet die Installation unter Linux und macOS an. Installieren Sie unter Windows zuerst [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (WSL 2-Backend).
- Ports `3000`, `3100` und `9001` auf dem Host frei.
- Ein Mailer: Ein [Resend](https://resend.com)-API-Schlüssel oder ein SMTP-Relay.

### 1. Installation

Schreibt `docker-compose.yml` und ein `.env` mit den generierten Secrets nach `./intlayer/`, stellt dieselben Einrichtungsfragen wie der All-in-One-Modus (Domain, Mailer, OpenAI-Schlüssel) und lädt die Images herunter.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Or by hand:

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

In PowerShell:

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Or by hand:

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# fill in BETTER_AUTH_SECRET and S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="Intlayer CLI" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Mailer konfigurieren

Falls Sie die Mailer-Frage übersprungen haben, tragen Sie Resend **oder** SMTP in `intlayer/.env` ein, genau wie beim All-in-One-Container (siehe [Globaler Mailer](#globaler-mailer)). Der integrierte Mail-Catcher ist nur im All-in-One-Image verfügbar.

### 3. Starten

```sh
cd intlayer && docker compose up -d
```

Bei einer benutzerdefinierten Domain lädt das Installationsprogramm zusätzlich `docker-compose.build.yml` herunter, und der Startbefehl lautet `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (siehe [Benutzerdefinierte Domain](#benutzerdefinierte-domain)).

Öffnen Sie **http://localhost:3000** (oder Ihre Dashboard-URL) und folgen Sie der [Ersteinrichtung](#ersteinrichtung).

### Verwaltete Datenspeicher

Löschen Sie den Dienst, den Sie ersetzen, aus der Compose-Datei (sowie seinen Eintrag in `depends_on` bei `backend`), und überschreiben Sie die entsprechende Variable. Um MinIO zu ersetzen, löschen Sie auch `minio-init`: Das ist der Eintrag, von dem `backend` abhängt:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` behalten ihre Bedeutung gegenüber jedem S3-kompatiblen Anbieter.

### Skalierung

`app` und `backend` sind zustandslos (stateless).

Hinter einem Load Balancer funktioniert `docker compose up -d --scale backend=3`, sobald die festen Host-Portzuordnungen entfernt wurden und der Proxy die Dienste über den Namen adressiert. Hintergrundaufgaben werden über Redis (BullMQ) koordiniert, sodass mehrere Backend-Replikate die Warteschlange sicher teilen.

### Erstellung aus dem Quellcode

Ein Override schaltet die beiden Intlayer-Dienste von `image:` auf `build:` um. Aus einem Checkout des Repositorys:

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Ohne Checkout richten Sie den Build-Kontext direkt auf das Repository, indem Sie `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` in `.env` setzen.

Die `VITE_*`-Build-Argumente des Dashboards folgen `DOMAIN`, `STUDIO_URL` und `BACKEND_URL` aus derselben Datei; so wird eine [benutzerdefinierte Domain](#benutzerdefinierte-domain) angewendet.

### Backup und Upgrade

```sh
# Backup one volume (repeat for intlayer_redis-data and intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Upgrade, volumes are kept
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Installationsprogramm-Einstellungen

Ohne `--mode` (oder `INTLAYER_MODE`) zeigt das Installationsprogramm ein Menü an: `desktop`, `docker` (All-in-One) oder `compose`.

Es liest auch einige Umgebungsvariablen. Da es in die Shell geleitet wird, übergeben Sie diese an die Shell und nicht an `curl`:

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Default                   | Applies to | Description                                                |
| ------------------------- | ------------------------- | ---------- | ---------------------------------------------------------- |
| `INTLAYER_MODE`           | _(asked)_                 | all        | `desktop`, `docker` or `compose`, same as `--mode`         |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop    | Where the app installer is saved                           |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker     | All-in-one image to pull                                   |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker     | Where to write the environment file                        |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker     | Container name                                             |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker     | Named volume mounted at `/data`                            |
| `INTLAYER_APP_PORT`       | `3000`                    | docker     | Host port for the dashboard                                |
| `INTLAYER_API_PORT`       | `3100`                    | docker     | Host port for the API                                      |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker     | Host port for the MinIO console                            |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose    | Where `docker-compose.yml` and `.env` are written          |
| `INTLAYER_SELFHOST_REF`   | `main`                    | both       | Git ref the compose file and env template are fetched from |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | both       | Build context used when a custom domain requires a rebuild |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker     | Tag of the all-in-one image built for a custom domain      |

> Die Portvariablen ändern nur die **Host**-Seite des Mappings. Die veröffentlichten Images haben `http://localhost:3000` und `http://localhost:3100` im Dashboard-Bundle kompiliert. Behalten Sie die Standardwerte bei, es sei denn, Sie erstellen eigene Images, siehe [Einschränkungen](#einschrankungen).

## Ersteinrichtung

Bei einer neuen Instanz (leere Datenbank) leitet das Öffnen des Dashboards auf die Seite **`/init`** weiter:

1. Erstellen Sie das erste Konto. Da die Benutzersammlung leer ist, wird dieses Konto automatisch zum **Super-Admin** ernannt.
2. Eine Bestätigungs-E-Mail wird über Resend oder Ihr SMTP-Relay gesendet. Die E-Mail-Bestätigung ist **obligatorisch**, weshalb vor dem Start ein Mailer konfiguriert werden muss. Der Bestätigungsbildschirm zeigt die Adresse an, an die die E-Mail gesendet wurde. Ohne Mailer bricht die Registrierung mit dem Fehler „Email delivery not configured“ ab.
3. Klicken Sie auf den Link in der E-Mail und melden Sie sich an.

Sobald ein Admin existiert, leitet `/init` auf die Standard-Anmeldeseite weiter.

## Umgebungsvariablen

Beide Docker-Modi lesen dieselbe Datei (`intlayer.env` für den Container, `.env` für Compose), die aus [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md) generiert wird.

### Erforderlich

| Variable               | Example       | Description                                                                                                                                     |
| ---------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(generated)_ | 32-byte secret for session signing                                                                                                              |
| `S3_SECRET_ACCESS_KEY` | _(generated)_ | Secret for the bundled MinIO                                                                                                                    |
| `RESEND_API_KEY`       | _(your key)_  | Transactional email via Resend. Required for first-run setup unless an SMTP relay is configured instead (see [Global mailer](#globaler-mailer)) |

> Das All-in-one-Image akzeptiert auch ein leeres `S3_SECRET_ACCESS_KEY`: Es erzeugt beim ersten Start eines und speichert es in `/data/.s3-secret-access-key`. Docker Compose setzt es weiterhin voraus.

### Durch das Deployment festgelegt

Diese werden durch das Image (All-in-One) oder die Compose-Datei gesetzt und müssen nur bei einer nicht standardmäßigen Topologie überschrieben werden.

`DOMAIN`, `STUDIO_URL` und `BACKEND_URL` sind die Ausnahme: In der env-Datei gesetzt, haben sie in beiden Modi Vorrang (siehe [Benutzerdefinierte Domain](#benutzerdefinierte-domain)).

| Variable           | All-in-one                                          | Docker Compose            | Description                                                                   |
| ------------------ | --------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------- |
| `PORT`             | `3100`                                              | `3100`                    | Backend listening port                                                        |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | Public URL of the dashboard                                                   |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | Public URL of the backend API                                                 |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Cookie domain                                                                 |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Disables the cloud-only API endpoints (billing, subscriptions, marketplace)   |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | MongoDB connection string, any `mongodb://` or `mongodb+srv://` cluster works |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                         |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (server-to-server)                                                      |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Bucket name                                                                   |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | MinIO access key                                                              |

Der Compose-Dienst `app` teilt das Netzwerk des Dienstes `backend` (`network_mode: service:backend`): Das serverseitige Rendering erreicht die API wie der Browser über `localhost:3100`.

Der Port des Dashboards wird daher von `backend` veröffentlicht, und `app` muss jedes Mal neu erstellt werden, wenn `backend` neu erstellt wird (`docker compose up -d --force-recreate app`).

### Benutzerdefinierte Domain

Das Backend liest seine öffentlichen URLs zur Laufzeit, das Dashboard hat sie jedoch **einkompiliert**: Die veröffentlichten Images `intlayer/cms-frontend` und `intlayer/cms-all` funktionieren nur unter `http://localhost:3000`.

Um Intlayer unter Ihrer eigenen Domain bereitzustellen, braucht es daher zwei Dinge, die beide vom Installationsprogramm vorbereitet werden, wenn Sie die Domain-Frage beantworten:

1. **Drei Variablen in der env-Datei**, die vom Backend gelesen werden (Cookies, E-Mail-Links, OAuth-Callbacks, Asset-URLs) und von `docker-compose.build.yml` als Build-Argumente verwendet werden:

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # cookie domain, parent of the hosts below
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Ein mit diesen URLs gebautes Dashboard-Image.** Docker baut es direkt aus dem Repository, ohne Checkout:

   ```sh
   # Docker Compose: the override reads the build args from .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # All-in-one
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Stellen Sie anschließend einen Reverse Proxy mit TLS vor den Container: `studio.example.org` → Port `3000`, `back.example.org` → `3100`. Beide Hosts müssen das `DOMAIN`-Suffix teilen, da das Session-Cookie darauf beschränkt ist.

[Auf IP-Adressen beschränkte Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md#ip-adressen-einschranken) lesen die Client-Adresse aus dem Header `X-Forwarded-For`, den dieser Proxy setzt. Steht davor ein anderer öffentlicher Proxy oder Load Balancer als Cloudflare, wird dessen Adresse geprüft.

### Optional (Funktionen fallen ohne sie sauber aus)

| Variable                                         | Feature                                   |
| ------------------------------------------------ | ----------------------------------------- |
| `OPENAI_API_KEY`                                 | AI-assisted translation and content audit |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | GitHub OAuth login                        |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Google OAuth login                        |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | GitLab OAuth login                        |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth login                     |

### Globaler Mailer

Jede transaktionale E-Mail, einschließlich Passwort-Resets und Magic Links, läuft über eine globale Konfiguration:

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<your-resend-key>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` muss eine in Ihrem Resend-Konto verifizierte Domain verwenden, sonst lehnt Resend die E-Mail ab.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<user>
MAIL_SMTP_PASSWORD=<password>
MAIL_FROM=Intlayer <no-reply@example.com>
```

Sobald `MAIL_SMTP_HOST` gesetzt ist, wird SMTP verwendet und `RESEND_API_KEY` ignoriert. Setzen Sie `MAIL_SMTP_SECURE=true` für Port `465`.

</Tab>
<Tab label="Mail-Catcher (All-in-One)" value="mail-catcher">

Das All-in-One-Image enthält [Mailpit](https://github.com/axllent/mailpit), standardmäßig deaktiviert. Damit können Sie Intlayer ausprobieren oder die Ersteinrichtung ohne Mail-Anbieter abschließen: E-Mails werden abgefangen, nie zugestellt.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optional: protect the web UI with basic auth
MP_UI_AUTH=admin:change-me
```

Fügen Sie dem Befehl `docker run` `-p 8025:8025` hinzu und öffnen Sie **http://localhost:8025**, um jede E-Mail (Bestätigung, Magic Links, Passwort-Resets, Einladungen) zu lesen und ihre Links anzuklicken.

- Solange er aktiv ist, überschreibt er `RESEND_API_KEY` und `MAIL_SMTP_*`. Nachrichten werden in `/data/mailpit` gespeichert.
- Wer Port `8025` erreicht, kann Links zum Zurücksetzen von Passwörtern lesen: Stellen Sie ihn nicht auf einem öffentlichen Host bereit oder setzen Sie `MP_UI_AUTH`.
- Weitere [Mailpit-Optionen](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) werden aus derselben Env-Datei gelesen.

</Tab>
</Tabs>

`MAIL_PROVIDER` wird nur benötigt, um einen Transport zu erzwingen, wenn beide konfiguriert sind (z. B. `MAIL_PROVIDER=resend`, um Resend beizubehalten, während ein SMTP-Host vorhanden ist).

| Variable             | Example                        | Description                                                                  |
| -------------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | Sender header for either transport. Accepts a bare address or `Name <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | SMTP host. Setting it selects the SMTP transport                             |
| `MAIL_SMTP_PORT`     | `587`                          | SMTP port (defaults to `587`)                                                |
| `MAIL_SMTP_SECURE`   | `false`                        | Implicit TLS. Set `true` for port `465`                                      |
| `MAIL_SMTP_USER`     | _(your user)_                  | SMTP username (optional; omit for unauthenticated relays)                    |
| `MAIL_SMTP_PASSWORD` | _(your password)_              | SMTP password                                                                |
| `MAIL_PROVIDER`      | `resend`                       | Optional override: `smtp` or `resend`. Leave unset to auto-select            |

> Rangfolge: Der eigene Mailer einer Organisation (im Dashboard unter **Organisation** konfiguriert) hat Vorrang vor dem globalen Mailer, der wiederum Vorrang vor dem standardmäßigen Resend-Schlüssel hat.

## Verbinden Ihres Intlayer-Projekts

Sobald der Stack läuft, verweisen Sie mit Ihrem Projekt auf das selbst gehostete Backend und Dashboard anstelle von `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Projektkonfiguration

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL of the self-hosted Studio.
     * Default: https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // e.g. http://localhost:3000

    /**
     * URL of the self-hosted backend API.
     * Default: https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // e.g. http://localhost:3100
  },
};

export default config;
```

Set the environment variables in your project's `.env`:

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<your-client-id>
INTLAYER_CLIENT_SECRET=<your-client-secret>
```

Erstellen Sie Zugangsdaten in Ihrem selbst gehosteten Dashboard unter **Projekte → Zugriffsschlüssel** unter `http://localhost:3000/projects`.

### `@intlayer/api`-SDK

Wenn Sie das `@intlayer/api`-SDK programmatisch verwenden, übergeben Sie `backendURL` explizit:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cms = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    backendURL: process.env.INTLAYER_BACKEND_URL, // http://localhost:3100
  },
});

const { data: dictionaries } = await dictionaryEndpoint(cms).getDictionaries();
```

## Einschränkungen

- **Eine benutzerdefinierte Domain erfordert einen Rebuild.** Alle für den Browser sichtbaren `VITE_*`-URLs sind während des Builds in das Dashboard eingebunden, und die veröffentlichten Images (sowie die Desktop-App) werden mit `localhost` / Intlayer Cloud-Werten ausgeliefert. Standardmäßig muss auf das Dashboard unter `http://localhost:3000` und die API unter `:3100` zugegriffen werden; ein Remapping der Host-Ports hat denselben Effekt. Das Installationsprogramm bereitet alles für einen Rebuild aus dem Repository vor, wenn Sie ihm eine Domain angeben (siehe [Benutzerdefinierte Domain](#benutzerdefinierte-domain)), der Build selbst dauert jedoch mehrere Minuten. Das Ausrichten der Desktop-App auf ein selbst gehostetes Backend wird nicht unterstützt.
- **E-Mail erfordert einen funktionierenden Mailer.** Die Ersteinrichtung erzwingt die E-Mail-Verifizierung, daher muss entweder `RESEND_API_KEY` oder ein [SMTP-Relay](#globaler-mailer) (`MAIL_SMTP_*`) konfiguriert werden. Nachdem sich der erste Admin angemeldet hat, kann jede Organisation auch ihren eigenen SMTP- oder Resend-Mailer im Dashboard konfigurieren. Zum Ausprobieren kann das All-in-One-Image E-Mails stattdessen mit seinem [integrierten Mail-Catcher](#globaler-mailer) abfangen.
- **Die Desktop-App benötigt Node.js** auf dem Computer, um ihren eingebetteten Server zu starten.
- **Kein Dokumentationsassistent.** Der KI-Dokumentationsassistent von intlayer.org (`/api/ai/ask`, `/api/search/doc`) basiert auf ca. 130 MB vorberechneter Dokumentations-Embeddings, die die Self-Host-Images nicht mitliefern; diese beiden Routen werden im selbst gehosteten Modus nicht registriert. Die eigenen KI-Funktionen des Dashboards (Übersetzung, Audit, Autovervollständigung, Chat) sind nicht betroffen und benötigen nur `OPENAI_API_KEY`.

## Häufig gestellte Fragen

<FAQ>

<Question title="Sollte ich für das Self-Hosting von Intlayer das All-in-one-Docker-Image oder Docker Compose verwenden?">

Verwenden Sie das All-in-one-Image `intlayer/cms-all` zum Testen oder für eine kleine Installation auf einem Server: Dashboard, API, MongoDB, Redis und MinIO laufen in einem Container mit einem Volume. Verwenden Sie für die Produktion Docker Compose. Es führt pro Service einen Container aus, erlaubt das Skalieren des Backends und den Austausch jedes Datastores gegen ein Managed-Angebot.

</Question>

<Question title="Kann ich MongoDB Atlas und AWS S3 mit einer selbst gehosteten Intlayer-Instanz verwenden?">

Ja. Jeder `mongodb://`- oder `mongodb+srv://`-Cluster funktioniert über `MONGODB_URI`, und jeder S3-kompatible Storage über `S3_ENDPOINT` und die `S3_*`-Zugangsdaten. Entfernen Sie bei Docker Compose den ersetzten Service und seinen `depends_on`-Eintrag und überschreiben Sie dann die Variable bei `backend`. Auch Redis kann über `REDIS_URL` extern sein.

</Question>

<Question title="Warum funktioniert mein selbst gehostetes Intlayer-Dashboard auf einer eigenen Domain nicht?">

In die veröffentlichten Dashboard-Images sind `http://localhost:3000` und `http://localhost:3100` einkompiliert. Eine eigene Domain erfordert zwei Änderungen: Setzen Sie `DOMAIN`, `STUDIO_URL` und `BACKEND_URL` in der Env-Datei und bauen Sie das Dashboard-Image mit den passenden `VITE_*`-Build-Argumenten neu. Der Installer bereitet beides vor, wenn Sie seine Domain-Frage beantworten. Fügen Sie dann einen Reverse Proxy mit TLS hinzu.

</Question>

<Question title="Warum erhalte ich bei der Registrierung den Fehler Email delivery not configured?">

Die E-Mail-Verifizierung ist verpflichtend, und Ihre Instanz hat keinen funktionierenden Mailer. Setzen Sie in der Env-Datei `RESEND_API_KEY` oder `MAIL_SMTP_HOST` mit Port und Zugangsdaten sowie eine Adresse `MAIL_FROM`. Zum Testen des All-in-one-Images setzen Sie `MAIL_CATCHER=true`, veröffentlichen Port `8025` und öffnen den Verifizierungslink aus dem eingebauten Mailpit-Postfach.

</Question>

</FAQ>

## Nützliche Links

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
- [Konfigurationsreferenz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Studio SDK: `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Releases der Desktop-App](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub: [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), gespiegelt auf GHCR unter `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost): Dockerfile, `docker-compose.yml` und `.env.template`
