---
createdAt: 2026-06-30
updatedAt: 2026-12-27
priority: 8
title: "Auto-héberger Intlayer avec Docker"
description: "Exécutez Intlayer sur votre propre infrastructure : application desktop, conteneur Docker tout-en-un ou stack Docker Compose, sans compte cloud."
keywords:
  - Auto-hébergement
  - Docker
  - Docker Compose
  - Application de bureau
  - Intlayer
  - Studio
  - Installation
  - Infrastructure
slugs:
  - doc
  - self-hosting
author: aymericzip
---

# Auto-hébergement d'Intlayer

Intlayer peut fonctionner sur votre propre infrastructure, aucun compte Intlayer Cloud requis. Trois configurations sont disponibles, toutes gérées par le même installateur (`install.sh`, `install.ps1` sur Windows ou `npx intlayer init infra`) :

| Configuration             | Ce que c'est                                                                            | Quand la choisir                             |
| ------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Application de bureau** | Tableau de bord natif pour macOS, Linux et Windows                                      | Un client local, rien à héberger             |
| **Docker tout-en-un**     | Tableau de bord, API, MongoDB, Redis et MinIO dans un **seul conteneur**                | Essais et petites installations uniques      |
| **Docker Compose**        | **Un conteneur par service**, chaque magasin de données remplaçable par une offre gérée | Production, montée en charge, bases managées |

## Table des matières

<TOC/>

## Images et paquets publiés

| Artefact                   | Docker Hub                                                                | Miroir GHCR                                | Contenu                                                                          |
| -------------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| Conteneur tout-en-un       | [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all)           | `ghcr.io/aymericzip/intlayer/cms-all`      | app + backend + MongoDB 8 + Redis + MinIO + Chromium                             |
| Tableau de bord (frontend) | [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend) | `ghcr.io/aymericzip/intlayer/cms-frontend` | Tableau de bord TanStack Start sur Bun                                           |
| API (backend)              | [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend)   | `ghcr.io/aymericzip/intlayer/cms-backend`  | API REST Fastify sur Bun + Chromium                                              |
| Application de bureau      | [Releases GitHub](https://github.com/aymericzip/intlayer/releases/latest) | n/a                                        | `.dmg` (macOS), `.deb` / `.rpm` / `.AppImage` (Linux), `.exe` / `.msi` (Windows) |

Les trois images sont construites à partir du même [`docker/selfhost/Dockerfile`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) et publiées à chaque version. La stack Compose télécharge également les images officielles `mongo:8`, `redis:8-alpine` et `quay.io/minio/minio`.

## Configuration

L'installateur vous demande quelle configuration vous souhaitez, vérifie les prérequis (en proposant d'installer Docker), écrit le fichier d'environnement avec les secrets déjà générés et télécharge les images.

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

Il ne démarre rien de lui-même : les modes Docker nécessitent d'abord un service d'e-mail, il termine donc en affichant la commande à exécuter. Le réexécuter est sans danger : un fichier d'environnement existant n'est jamais écrasé, ce qui en fait également le moyen de mise à niveau.

<Tabs group="mode">
<Tab label="Application de bureau" value="desktop">

Intlayer Studio sous forme d'application native, conçu avec Tauri. Il se connecte à Intlayer Cloud (`https://studio.intlayer.org`), il n'y a donc rien à héberger. C'est le bon choix lorsque vous préférez un client local plutôt qu'un onglet de navigateur.

### Installation

L'installateur télécharge le paquet pour votre système d'exploitation et votre processeur, puis l'ouvre (macOS), l'installe (`dpkg` / `rpm` sous Linux) ou lance l'assistant d'installation (Windows). Vous pouvez également le télécharger manuellement depuis la [page des releases](https://github.com/aymericzip/intlayer/releases/latest).

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode desktop
```

</Tab>
<Tab label="Windows" value="windows">

Dans PowerShell :

```powershell
$env:INTLAYER_MODE = "desktop"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="CLI Intlayer" value="cli">

```bash
npx intlayer init infra --mode desktop
```

</Tab>
</Tabs>

### Prérequis

- **Node.js** : l'application intègre le serveur du tableau de bord et le démarre avec le binaire `node` de la machine. Installez-le depuis [nodejs.org](https://nodejs.org) si l'application ne démarre pas.

> La version publiée pour ordinateur communique avec le backend Intlayer Cloud. La pointer vers un backend auto-hébergé nécessite de reconstruire l'application avec `VITE_BACKEND_URL` configuré sur votre API, voir [Limitations](#limitations).

</Tab>
<Tab label="Docker tout-en-un" value="docker">

Tout s'exécute à l'intérieur du conteneur unique `intlayer/cms-all`, supervisé par [s6-overlay](https://github.com/just-containers/s6-overlay), avec chaque magasin de données persisté sous un seul volume.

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

| Service     | Port(s) hôte     | Rôle                                                                                      |
| ----------- | ---------------- | ----------------------------------------------------------------------------------------- |
| **app**     | `3000`           | Tableau de bord (interface utilisateur Studio)                                            |
| **backend** | `3100`           | API REST (point de terminaison `/health`), sert aussi les fichiers téléversés sur `/s3/…` |
| **mongo**   | interne          | MongoDB 8, ensemble de réplicas à nœud unique `rs0`                                       |
| **redis**   | interne          | Files d'attente de tâches (BullMQ) et mise en cache                                       |
| **minio**   | `9001` (console) | Stockage d'objets compatible S3 pour avatars, captures et assets                          |
| **mailpit** | `8025`           | Mail catcher pour les essais, désactivé sauf avec `MAIL_CATCHER=true`                     |

L'ordre de démarrage est géré par les dépendances s6 (`mongod` → init replica-set, `minio` → création du bucket, puis `backend`, puis `app`), et les services redémarrent en cas d'arrêt, de sorte que le premier démarrage récupère tout seul.

Le navigateur n'accède jamais à MinIO : avatars, captures d'écran et assets sont chargés depuis l'API (`BACKEND_URL/s3/…`).

### Prérequis

- **Docker** ≥ 24 : l'installateur propose de l'installer (via [get.docker.com](https://get.docker.com) sous Linux, Homebrew sur macOS). Sous Windows, installez d'abord [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2).
- Ports `3000`, `3100` et `9001` libres sur l'hôte.
- Un service d'envoi d'e-mails : une clé API [Resend](https://resend.com) ou un relais SMTP. Pour un essai, le [mail catcher intégré](#service-d'e-mail-global) peut le remplacer.

### 1. Installation

Écrit `./intlayer.env` avec `BETTER_AUTH_SECRET` et `S3_SECRET_ACCESS_KEY` générés, pose quelques questions pour renseigner le reste, et télécharge `intlayer/cms-all:latest`.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode docker
```

</Tab>
<Tab label="Windows" value="windows">

Dans PowerShell :

```powershell
$env:INTLAYER_MODE = "docker"; irm https://intlayer.org/install.ps1 | iex
```

</Tab>
<Tab label="CLI Intlayer" value="cli">

```bash
npx intlayer init infra --mode docker
```

</Tab>
</Tabs>

### 2. Répondre aux questions de configuration

L'installateur demande (appuyez sur Entrée pour accepter une suggestion, chaque réponse peut être modifiée dans le fichier par la suite) :

- **Le domaine** sur lequel Intlayer est servi. Laissez-le vide pour rester sur `localhost`. Avec un domaine tel que `example.org`, il suggère `https://studio.example.org` pour le tableau de bord et `https://back.example.org` pour l'API, et écrit `DOMAIN`, `STUDIO_URL` et `BACKEND_URL`. Voir [Domaine personnalisé](#domaine-personnalise) pour la suite.
- **Le service d'e-mail** : Resend (clé API) ou un relais SMTP (hôte, port, identifiants), ainsi que l'adresse d'expédition. Cette étape peut être ignorée et faite à la main plus tard.
- Une **clé API OpenAI** optionnelle pour les fonctionnalités d'IA.

Sans terminal (par exemple lorsque le script est exécuté depuis la CI), les questions sont ignorées et seuls les secrets sont générés. Ouvrez `intlayer.env` et renseignez Resend **ou** SMTP à la main (détails dans [Service d'e-mail global](#service-d'e-mail-global)).

### 3. Démarrer

Voici la commande affichée par l'installateur (avec un domaine personnalisé, elle est précédée du `docker build` qui produit `intlayer/cms-all:custom`, voir [Domaine personnalisé](#domaine-personnalise)) :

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
<Tab label="CLI Intlayer" value="cli">

Le CLI exécute l'installateur, qui affiche la commande `docker run …` montrée dans les autres onglets. Copiez-la dans votre terminal une fois le service de messagerie configuré.

</Tab>
</Tabs>

Ouvrez **http://localhost:3000** (ou l'URL de votre tableau de bord) et suivez la [Configuration initiale](#configuration-initiale). Le premier démarrage initialise l'ensemble de réplicas et le bucket, laissez-lui une minute.

Avec `MAIL_CATCHER=true`, ajoutez aussi `-p 8025:8025` pour accéder au [mail catcher](#service-d'e-mail-global).

### Sauvegarde et mise à niveau

Tout l'état réside dans le volume `intlayer-data` (`/data/mongo`, `/data/redis`, `/data/minio`, `/data/mailpit`).

```sh
# Sauvegarde (arrêtez d'abord le conteneur pour que les fichiers de MongoDB soient cohérents)
docker stop intlayer
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar czf /backup/intlayer-data.tar.gz /data
docker start intlayer

# Restauration
docker run --rm -v intlayer-data:/data -v "$(pwd)":/backup busybox tar xzf /backup/intlayer-data.tar.gz -C /
```

Pour mettre à niveau, réexécutez l'installateur (il télécharge la dernière image et conserve `intlayer.env`), puis faites `docker rm -f intlayer` et relancez la commande de démarrage.

Pour utiliser une base MongoDB gérée à la place de celle intégrée, définissez `MONGODB_URI` dans `intlayer.env`.

</Tab>
<Tab label="Docker Compose" value="compose">

Un conteneur par service sur un réseau privé Compose. Le tableau de bord et l'API utilisent les images publiées `intlayer/cms-frontend` et `intlayer/cms-backend` ; les magasins de données utilisent les images officielles `mongo`, `redis` et `minio`.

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

| Service      | Image                   | Rôle                                                                            |
| ------------ | ----------------------- | ------------------------------------------------------------------------------- |
| `app`        | `intlayer/cms-frontend` | Tableau de bord sur `:3000` ; attend que le backend soit sain                   |
| `backend`    | `intlayer/cms-backend`  | API sur `:3100` avec Chromium ; attend Mongo, Redis et le bucket MinIO          |
| `mongo`      | `mongo:8`               | Ensemble de réplicas à nœud unique `rs0`, initialisé par son propre healthcheck |
| `redis`      | `redis:8-alpine`        | Files d'attente et cache, persistance append-only                               |
| `minio`      | `quay.io/minio/minio`   | Stockage S3 interne (le backend sert les fichiers) ; console sur `:9001`        |
| `minio-init` | `quay.io/minio/mc`      | Tâche ponctuelle : crée le bucket privé                                         |

Les données sont conservées dans les volumes `intlayer_mongo-data`, `intlayer_redis-data` et `intlayer_minio-data`.

Le fichier compose fixe le câblage des services (`MONGODB_URI`, `REDIS_URL`, `S3_ENDPOINT`), qui prévaut sur `.env`. `.env` contient les secrets, les URL publiques et les intégrations optionnelles.

### Prérequis

- **Docker** ≥ 24 avec le plugin Compose : l'installateur propose de l'installer sous Linux et macOS. Sous Windows, installez d'abord [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) (backend WSL 2).
- Ports `3000`, `3100` et `9001` libres sur l'hôte.
- Un service d'envoi d'e-mails : une clé API [Resend](https://resend.com) ou un relais SMTP.

### 1. Installation

Écrit `docker-compose.yml` et un `.env` avec les secrets générés dans `./intlayer/`, pose les mêmes questions de configuration que le mode tout-en-un (domaine, service d'e-mail, clé OpenAI), et télécharge les images.

<Tabs group="os">
<Tab label="macOS / Linux" value="unix">

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Ou manuellement :

```sh
mkdir intlayer && cd intlayer
curl -fsSLO https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml
curl -fsSL  https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -o .env
# renseignez BETTER_AUTH_SECRET et S3_SECRET_ACCESS_KEY (openssl rand -hex 32)
```

</Tab>
<Tab label="Windows" value="windows">

Dans PowerShell :

```powershell
$env:INTLAYER_MODE = "compose"; irm https://intlayer.org/install.ps1 | iex
```

Ou manuellement :

```powershell
mkdir intlayer; cd intlayer
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/docker-compose.yml -OutFile docker-compose.yml
irm https://raw.githubusercontent.com/aymericzip/intlayer/main/docker/selfhost/.env.template -OutFile .env
# renseignez BETTER_AUTH_SECRET et S3_SECRET_ACCESS_KEY
```

</Tab>
<Tab label="CLI Intlayer" value="cli">

```bash
npx intlayer init infra --mode compose
```

</Tab>
</Tabs>

### 2. Configurer un service d'e-mail

Si vous avez ignoré la question sur le service d'e-mail, renseignez Resend **ou** SMTP dans `intlayer/.env`, exactement comme pour le conteneur tout-en-un (voir [Service d'e-mail global](#service-d'e-mail-global)). Le mail catcher intégré n'est disponible que dans l'image tout-en-un.

### 3. Démarrer

```sh
cd intlayer && docker compose up -d
```

Avec un domaine personnalisé, l'installateur télécharge également `docker-compose.build.yml` et la commande de démarrage devient `docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build` (voir [Domaine personnalisé](#domaine-personnalise)).

Ouvrez **http://localhost:3000** (ou l'URL de votre tableau de bord) et suivez la [Configuration initiale](#configuration-initiale).

### Magasins de données managés

Supprimez le service que vous remplacez du fichier compose (ainsi que son entrée dans `depends_on` pour `backend`), puis surchargez la variable correspondante. Pour remplacer MinIO, supprimez aussi `minio-init`, qui est l'entrée dont dépend `backend`:

```yaml fileName="docker-compose.yml"
services:
  backend:
    environment:
      MONGODB_URI: mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/intlayer
      REDIS_URL: rediss://default:password@redis.example.com:6380
      S3_ENDPOINT: https://s3.eu-west-1.amazonaws.com
```

`S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_BUCKET_NAME` conservent leur signification avec n'importe quel fournisseur compatible S3.

### Montée en charge

`app` et `backend` sont sans état (stateless).

Derrière un équilibreur de charge, `docker compose up -d --scale backend=3` fonctionne une fois que les mappages de ports fixes de l'hôte sont supprimés et que le proxy s'adresse aux services par leur nom. Les tâches en arrière-plan sont coordonnées via Redis (BullMQ), de sorte que plusieurs répliques de backend partagent la file d'attente en toute sécurité.

### Compilation depuis les sources

Une surcharge remplace `image:` par `build:` pour les deux services Intlayer. Depuis un clone du dépôt :

```sh
cd docker/selfhost
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Sans clone, faites pointer le contexte de build directement sur le dépôt en définissant `INTLAYER_BUILD_CONTEXT=https://github.com/aymericzip/intlayer.git#main` dans `.env`.

Les arguments de build `VITE_*` du tableau de bord suivent `DOMAIN`, `STUDIO_URL` et `BACKEND_URL` du même fichier, et c'est ainsi qu'un [domaine personnalisé](#domaine-personnalise) est appliqué.

### Sauvegarde et mise à niveau

```sh
# Sauvegarder un volume (répéter pour intlayer_redis-data et intlayer_minio-data)
docker compose stop
docker run --rm -v intlayer_mongo-data:/data -v "$(pwd)":/backup busybox tar czf /backup/mongo-data.tar.gz /data
docker compose start

# Mise à niveau, les volumes sont conservés
docker compose pull && docker compose up -d
```

</Tab>
</Tabs>

### Paramètres de l'installateur

Sans `--mode` (ou `INTLAYER_MODE`), l'installateur affiche un menu : `desktop`, `docker` (tout-en-un) ou `compose`.

Il lit également quelques variables d'environnement. Comme il est transmis dans le shell via un pipe, passez-les au shell plutôt qu'à `curl` :

```sh
curl -fsSL https://intlayer.org/install.sh | INTLAYER_COMPOSE_DIR=./cms sh -s -- --mode compose
```

```powershell
$env:INTLAYER_MODE = "compose"; $env:INTLAYER_COMPOSE_DIR = ".\cms"; irm https://intlayer.org/install.ps1 | iex
```

| Variable                  | Défaut                    | S'applique à | Description                                                                        |
| ------------------------- | ------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(demandé)_               | tous         | `desktop`, `docker` ou `compose`, identique à `--mode`                             |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop      | Où l'installateur de l'application est enregistré                                  |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker       | Image tout-en-un à télécharger                                                     |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker       | Où écrire le fichier d'environnement                                               |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker       | Nom du conteneur                                                                   |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker       | Volume nommé monté sur `/data`                                                     |
| `INTLAYER_APP_PORT`       | `3000`                    | docker       | Port hôte pour le tableau de bord                                                  |
| `INTLAYER_API_PORT`       | `3100`                    | docker       | Port hôte pour l'API                                                               |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker       | Port hôte pour la console MinIO                                                    |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose      | Où `docker-compose.yml` et `.env` sont écrits                                      |
| `INTLAYER_SELFHOST_REF`   | `main`                    | les deux     | Référence Git d'où sont récupérés le fichier compose et le modèle env              |
| `INTLAYER_BUILD_CONTEXT`  | `…/intlayer.git#main`     | les deux     | Contexte de build utilisé lorsqu'un domaine personnalisé impose une reconstruction |
| `INTLAYER_CUSTOM_IMAGE`   | `intlayer/cms-all:custom` | docker       | Tag de l'image tout-en-un construite pour un domaine personnalisé                  |

> Les variables de port ne modifient que le côté **hôte** du mappage. Les images publiées intègrent `http://localhost:3000` et `http://localhost:3100` compilés dans le bundle du tableau de bord, conservez donc les valeurs par défaut à moins de construire vos propres images, voir [Limitations](#limitations).

## Configuration initiale

Sur une nouvelle instance (base de données vide), l'ouverture du tableau de bord vous redirige vers la page **`/init`** :

1. Créez le premier compte. La collection des utilisateurs étant vide, ce compte est automatiquement promu **super administrateur**.
2. Un e-mail de vérification est envoyé via Resend ou votre relais SMTP. La vérification de l'e-mail est **obligatoire**, c'est pourquoi un service de messagerie doit être configuré avant de démarrer. L'écran de vérification affiche l'adresse à laquelle l'e-mail a été envoyé. Sans service d'e-mail, l'inscription s'arrête sur l'erreur « Email delivery not configured ».
3. Cliquez sur le lien dans l'e-mail, puis connectez-vous.

Une fois qu'un administrateur existe, `/init` redirige vers la page de connexion standard.

## Variables d'environnement

Les deux modes Docker lisent le même fichier (`intlayer.env` pour le conteneur, `.env` pour Compose), généré à partir de [`docker/selfhost/.env.template`](https://github.com/aymericzip/intlayer/blob/main/docker/selfhost/.env.template).

### Obligatoires

| Variable               | Exemple       | Description                                                                                                                                                                      |
| ---------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | _(généré)_    | Secret de 32 octets pour la signature des sessions                                                                                                                               |
| `S3_SECRET_ACCESS_KEY` | _(généré)_    | Secret pour l'instance MinIO intégrée                                                                                                                                            |
| `RESEND_API_KEY`       | _(votre clé)_ | E-mails transactionnels via Resend. Requis pour la configuration initiale à moins qu'un relais SMTP ne soit configuré (voir [Service d'e-mail global](#service-d'e-mail-global)) |

> L'image all-in-one accepte aussi un `S3_SECRET_ACCESS_KEY` vide : elle en génère un au premier démarrage et le conserve dans `/data/.s3-secret-access-key`. Docker Compose l'exige toujours.

### Fixées par le déploiement

Celles-ci sont définies par l'image (tout-en-un) ou par le fichier compose, et ne nécessitent d'être surchargées que pour une topologie personnalisée.

`DOMAIN`, `STUDIO_URL` et `BACKEND_URL` font exception : définies dans le fichier env, elles prévalent dans les deux modes (voir [Domaine personnalisé](#domaine-personnalise)).

| Variable           | Tout-en-un                                          | Docker Compose            | Description                                                                                      |
| ------------------ | --------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ |
| `PORT`             | `3100`                                              | `3100`                    | Port d'écoute du backend                                                                         |
| `STUDIO_URL`       | `http://localhost:3000`                             | `http://localhost:3000`   | URL publique du tableau de bord                                                                  |
| `BACKEND_URL`      | `http://localhost:3100`                             | `http://localhost:3100`   | URL publique de l'API backend                                                                    |
| `DOMAIN`           | `localhost`                                         | `localhost`               | Domaine du cookie                                                                                |
| `SELF_HOSTED`      | `true`                                              | `true`                    | Désactive les points de terminaison API cloud uniquement (facturation, abonnements, marketplace) |
| `MONGODB_URI`      | `mongodb://127.0.0.1:27017/intlayer?replicaSet=rs0` | `mongodb://mongo:27017/…` | Chaîne de connexion MongoDB, tout cluster `mongodb://` ou `mongodb+srv://` fonctionne            |
| `REDIS_URL`        | `redis://127.0.0.1:6379`                            | `redis://redis:6379`      | Redis                                                                                            |
| `S3_ENDPOINT`      | `http://127.0.0.1:9000`                             | `http://minio:9000`       | MinIO (serveur à serveur)                                                                        |
| `S3_BUCKET_NAME`   | `intlayer`                                          | `intlayer`                | Nom du bucket                                                                                    |
| `S3_ACCESS_KEY_ID` | `intlayer`                                          | `intlayer`                | Clé d'accès MinIO                                                                                |

Le service `app` de Compose partage le réseau du service `backend` (`network_mode: service:backend`) : le rendu côté serveur accède à l'API sur `localhost:3100`, comme le navigateur.

Le port du dashboard est donc publié par `backend`, et `app` doit être recréé chaque fois que `backend` l'est (`docker compose up -d --force-recreate app`).

### Domaine personnalisé

Le backend lit ses URL publiques à l'exécution, mais le tableau de bord les a **compilées en dur** : les images publiées `intlayer/cms-frontend` et `intlayer/cms-all` ne fonctionnent que sur `http://localhost:3000`.

Servir Intlayer sur votre propre domaine demande donc deux choses, toutes deux préparées par l'installateur lorsque vous répondez à la question du domaine :

1. **Trois variables dans le fichier env**, lues par le backend (cookies, liens des e-mails, callbacks OAuth, URL des ressources) et utilisées comme arguments de build par `docker-compose.build.yml` :

   ```sh fileName="intlayer.env"
   DOMAIN=example.org                          # domaine du cookie, parent des hôtes ci-dessous
   STUDIO_URL=https://studio.example.org
   BACKEND_URL=https://back.example.org
   ```

2. **Une image du tableau de bord construite avec ces URL.** Docker la construit directement depuis le dépôt, sans clone nécessaire :

   ```sh
   # Docker Compose : la surcharge lit les arguments de build depuis .env
   docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build

   # Tout-en-un
   docker build -f docker/selfhost/Dockerfile \
     --build-arg VITE_DOMAIN=example.org \
     --build-arg VITE_STUDIO_URL=https://studio.example.org \
     --build-arg VITE_IDE_URL=https://studio.example.org \
     --build-arg VITE_BACKEND_URL=https://back.example.org \
     -t intlayer/cms-all:custom \
     https://github.com/aymericzip/intlayer.git#main
   ```

Placez ensuite un reverse proxy avec TLS devant le conteneur : `studio.example.org` → port `3000`, `back.example.org` → `3100`. Les deux hôtes doivent partager le suffixe `DOMAIN`, puisque le cookie de session y est limité.

[Les clés d'accès limitées à certaines adresses IP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/access_keys.md#restreindre-les-adresses-ip) lisent l'adresse du client dans l'en-tête `X-Forwarded-For` défini par ce proxy. Si un autre proxy public ou load balancer que Cloudflare se trouve devant lui, c'est l'adresse de ce dernier qui est vérifiée.

### Optionnelles (les fonctionnalités se dégradent en douceur en leur absence)

| Variable                                         | Fonctionnalité                                 |
| ------------------------------------------------ | ---------------------------------------------- |
| `OPENAI_API_KEY`                                 | Traduction assistée par IA et audit de contenu |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`       | Connexion OAuth GitHub                         |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`       | Connexion OAuth Google                         |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET`       | Connexion OAuth GitLab                         |
| `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET` | Connexion OAuth Microsoft                      |

### Service d'e-mail global

Chaque e-mail transactionnel, réinitialisations de mot de passe et magic links compris, passe par une configuration globale :

<Tabs group="mailer">
<Tab label="Resend" value="resend">

```sh fileName="intlayer.env"
RESEND_API_KEY=<votre-clé-resend>
MAIL_FROM=Intlayer <no-reply@example.com>
```

`MAIL_FROM` doit utiliser un domaine vérifié dans votre compte Resend, sinon Resend refuse l'e-mail.

</Tab>
<Tab label="SMTP" value="smtp">

```sh fileName="intlayer.env"
MAIL_SMTP_HOST=smtp.example.com
MAIL_SMTP_PORT=587
MAIL_SMTP_USER=<utilisateur>
MAIL_SMTP_PASSWORD=<mot-de-passe>
MAIL_FROM=Intlayer <no-reply@example.com>
```

Dès que `MAIL_SMTP_HOST` est défini, SMTP est utilisé et `RESEND_API_KEY` est ignoré. Définissez `MAIL_SMTP_SECURE=true` pour le port `465`.

</Tab>
<Tab label="Mail catcher (tout-en-un)" value="mail-catcher">

L'image tout-en-un embarque [Mailpit](https://github.com/axllent/mailpit), désactivé par défaut. Il sert à essayer Intlayer ou à terminer la configuration initiale sans fournisseur d'e-mail : les e-mails sont capturés, jamais distribués.

```sh fileName="intlayer.env"
MAIL_CATCHER=true
# Optionnel : protéger l'interface web par une authentification basique
MP_UI_AUTH=admin:change-me
```

Ajoutez `-p 8025:8025` à la commande `docker run`, puis ouvrez **http://localhost:8025** pour lire chaque e-mail (vérification, magic links, réinitialisations de mot de passe, invitations) et cliquer sur ses liens.

- Tant qu'il est actif, il remplace `RESEND_API_KEY` et `MAIL_SMTP_*`. Les messages sont conservés dans `/data/mailpit`.
- Toute personne qui atteint le port `8025` peut lire les liens de réinitialisation de mot de passe : ne l'exposez pas sur un hôte public, ou définissez `MP_UI_AUTH`.
- Les autres [options de Mailpit](https://mailpit.axllent.org/docs/configuration/runtime-options/) (`MP_*`) sont lues dans le même fichier d'environnement.

</Tab>
</Tabs>

`MAIL_PROVIDER` n'est nécessaire que pour forcer un transport lorsque les deux sont configurés (par exemple `MAIL_PROVIDER=resend` pour conserver Resend alors qu'un hôte SMTP est présent).

| Variable             | Exemple                        | Description                                                                                |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ |
| `MAIL_FROM`          | `Intlayer <no-reply@acme.com>` | En-tête d'expéditeur pour les deux transports. Accepte une adresse simple ou `Nom <email>` |
| `MAIL_SMTP_HOST`     | `smtp.acme.com`                | Hôte SMTP. Le définir sélectionne le transport SMTP                                        |
| `MAIL_SMTP_PORT`     | `587`                          | Port SMTP (par défaut `587`)                                                               |
| `MAIL_SMTP_SECURE`   | `false`                        | TLS implicite. Définir sur `true` pour le port `465`                                       |
| `MAIL_SMTP_USER`     | _(votre utilisateur)_          | Nom d'utilisateur SMTP (optionnel ; omettre pour les relais non authentifiés)              |
| `MAIL_SMTP_PASSWORD` | _(votre mot de passe)_         | Mot de passe SMTP                                                                          |
| `MAIL_PROVIDER`      | `resend`                       | Remplacement optionnel : `smtp` ou `resend`. Laisser vide pour la sélection automatique    |

> Priorité : le service d'e-mail propre à une organisation (configuré depuis le tableau de bord de l'**Organisation**) a la priorité sur le service global, qui lui-même a la priorité sur la clé Resend par défaut.

## Connecter votre projet Intlayer

Une fois la stack lancée, faites pointer votre projet vers le backend et le tableau de bord auto-hébergés plutôt que `intlayer.org`.

<StudioView page="projects#access-keys" highlight="create" />

### Configuration du projet

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    /**
     * URL du tableau de bord Studio auto-hébergé.
     * Par défaut : https://studio.intlayer.org
     */
    url: process.env.INTLAYER_CMS_URL, // ex. http://localhost:3000

    /**
     * URL de l'API backend auto-hébergée.
     * Par défaut : https://back.intlayer.org
     */
    backendURL: process.env.INTLAYER_BACKEND_URL, // ex. http://localhost:3100
  },
};

export default config;
```

Définissez les variables d'environnement dans le fichier `.env` de votre projet :

```sh
INTLAYER_CMS_URL=http://localhost:3000
INTLAYER_BACKEND_URL=http://localhost:3100
INTLAYER_CLIENT_ID=<votre-client-id>
INTLAYER_CLIENT_SECRET=<votre-client-secret>
```

Créez des identifiants d'accès dans votre tableau de bord auto-hébergé sous **Projets → Clés d'accès** à l'adresse `http://localhost:3000/projects`.

### SDK `@intlayer/api`

Lorsque vous utilisez le SDK `@intlayer/api` par programmation, passez `backendURL` explicitement :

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

## Limitations

- **Un domaine personnalisé implique une reconstruction.** Toutes les URL `VITE_*` destinées au navigateur sont intégrées au tableau de bord lors de la construction, et les images publiées (ainsi que l'application de bureau) sont fournies avec les valeurs `localhost` / Intlayer Cloud. Par défaut, le tableau de bord doit être accessible sur `http://localhost:3000` et l'API sur `:3100` ; remapper les ports de l'hôte a le même effet. L'installateur prépare tout pour une reconstruction depuis le dépôt lorsque vous lui indiquez un domaine (voir [Domaine personnalisé](#domaine-personnalise)), mais la construction elle-même prend plusieurs minutes. Faire pointer l'application de bureau vers un backend auto-hébergé n'est pas pris en charge.
- **Les e-mails nécessitent un service de messagerie fonctionnel.** La configuration initiale impose la vérification par e-mail, de sorte que soit `RESEND_API_KEY`, soit un [relais SMTP](#service-d'e-mail-global) (`MAIL_SMTP_*`) doit être configuré. Une fois le premier administrateur connecté, chaque organisation peut également configurer son propre service SMTP ou Resend depuis le tableau de bord. Pour un essai, l'image tout-en-un peut plutôt capturer les e-mails avec son [mail catcher intégré](#service-d'e-mail-global).
- **L'application de bureau nécessite Node.js** sur la machine pour démarrer son serveur intégré.
- **Pas d'assistant de documentation.** L'assistant IA de documentation d'intlayer.org (`/api/ai/ask`, `/api/search/doc`) repose sur environ 130 Mo d'embeddings de documentation pré-calculés que les images auto-hébergées n'embarquent pas ; ces deux routes ne sont pas enregistrées en mode auto-hébergé. Les fonctionnalités d'IA propres au tableau de bord (traduction, audit, autocomplétion, chat) ne sont pas affectées et nécessitent uniquement `OPENAI_API_KEY`.

## Questions fréquentes

<FAQ>

<Question title="Faut-il utiliser l'image Docker all-in-one ou Docker Compose pour l'auto-hébergement d'Intlayer ?">

Utilisez l'image all-in-one `intlayer/cms-all` pour un essai ou une petite installation sur un seul serveur : le dashboard, l'API, MongoDB, Redis et MinIO tournent dans un seul conteneur avec un seul volume. Utilisez Docker Compose pour la production. Il exécute un conteneur par service, permet de scaler le backend et de remplacer n'importe quel datastore par une offre managée.

</Question>

<Question title="Puis-je utiliser MongoDB Atlas et AWS S3 avec une instance Intlayer auto-hébergée ?">

Oui. N'importe quel cluster `mongodb://` ou `mongodb+srv://` fonctionne via `MONGODB_URI`, et n'importe quel stockage compatible S3 via `S3_ENDPOINT` et les identifiants `S3_*`. Avec Docker Compose, supprimez le service que vous remplacez et son entrée `depends_on`, puis surchargez la variable sur `backend`. Redis peut aussi être externe, via `REDIS_URL`.

</Question>

<Question title="Pourquoi mon dashboard Intlayer auto-hébergé échoue-t-il sur un domaine personnalisé ?">

Les images publiées du dashboard ont `http://localhost:3000` et `http://localhost:3100` compilés en dur. Un domaine personnalisé demande deux changements : définir `DOMAIN`, `STUDIO_URL` et `BACKEND_URL` dans le fichier env, et reconstruire l'image du dashboard avec les arguments de build `VITE_*` correspondants. L'installeur prépare les deux quand vous répondez à sa question sur le domaine. Ajoutez ensuite un reverse proxy avec TLS.

</Question>

<Question title="Pourquoi ai-je une erreur Email delivery not configured à l'inscription ?">

La vérification de l'email est obligatoire, et votre instance n'a pas de service d'envoi fonctionnel. Définissez `RESEND_API_KEY`, ou `MAIL_SMTP_HOST` avec son port et ses identifiants, dans le fichier env, ainsi qu'une adresse `MAIL_FROM`. Pour un essai de l'image all-in-one, définissez `MAIL_CATCHER=true`, publiez le port `8025`, et ouvrez le lien de vérification depuis la boîte Mailpit intégrée.

</Question>

</FAQ>

## Liens utiles

- [Documentation Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [SDK Studio : `@intlayer/api`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md#programmatic-access-with-the-intlayerapi-sdk)
- [Releases de l'application de bureau](https://github.com/aymericzip/intlayer/releases/latest)
- Docker Hub : [`intlayer/cms-all`](https://hub.docker.com/r/intlayer/cms-all), [`intlayer/cms-frontend`](https://hub.docker.com/r/intlayer/cms-frontend), [`intlayer/cms-backend`](https://hub.docker.com/r/intlayer/cms-backend), miroir sur GHCR sous `ghcr.io/aymericzip/intlayer/`
- [`docker/selfhost/`](https://github.com/aymericzip/intlayer/tree/main/docker/selfhost) : Dockerfile, `docker-compose.yml` et `.env.template`
