---
createdAt: 2026-09-21
updatedAt: 2026-12-25
priority: 5
title: "intlayer init infra : auto-héberger Intlayer Studio"
description: "Installez l'application desktop Intlayer ou auto-hébergez Intlayer Studio avec Docker, en conteneur tout-en-un ou en stack Docker Compose."
keywords:
  - CLI
  - Infrastructure
  - Auto-hébergement
  - Application de bureau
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
    changes: "Ajouter la commande init infra"
author: aymericzip
---

# Commande Intlayer CLI Init Infra

## Description

`init infra` installe Intlayer sur votre machine : l'application de bureau ou un Studio auto-hébergé. La commande télécharge l'installateur hébergé (`https://intlayer.org/install.sh` sur macOS / Linux, `https://intlayer.org/install.ps1` sur Windows) et l'exécute dans votre terminal : ses questions et sa progression vous parviennent telles quelles.

La commande vous demande comment exécuter Intlayer, ou vous laisse passer l'étape :

- **Application de bureau** : télécharge le tableau de bord natif pour votre système d'exploitation et processeur, puis l'ouvre ou l'installe. Il communique avec le backend Intlayer Cloud.
- **Docker tout-en-un** : tableau de bord + API + MongoDB + Redis + MinIO dans un seul conteneur avec un seul volume. Écrit les secrets générés dans `./intlayer.env` et télécharge `intlayer/cms-all`.
- **Docker Compose** : un conteneur par service, pour un auto-hébergement évolutif. Écrit `docker-compose.yml` et `.env` dans `./intlayer/` et télécharge les images.

Le CLI exécute l'installateur hébergé au lieu de réimplémenter ses étapes : `npx intlayer init infra` et `curl -fsSL https://intlayer.org/install.sh | sh` lancent la même installation.

## Utilisation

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

La même étape est proposée dans la liste de contrôle de `npx intlayer init --interactive`, sous **Infrastructure (application de bureau / auto-hébergement)**.

## Options

- `-m, --mode <mode>` - Optionnel, mais requis sans terminal. Passe le menu : `desktop`, `docker` (tout-en-un) ou `compose`. Toute autre valeur quitte avec une erreur listant ces modes.

## Exemples

### Choisir le mode de manière interactive

```bash
npx intlayer init infra
```

### Installer l'application de bureau

```bash
npx intlayer init infra --mode desktop
```

### Auto-héberger avec le conteneur tout-en-un

```bash
npx intlayer init infra --mode docker
```

### Auto-héberger avec Docker Compose

```bash
npx intlayer init infra --mode compose
```

## Exemple de sortie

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

Avec un domaine (par exemple `example.org`), l'installateur propose `https://studio.example.org` pour le tableau de bord et `https://back.example.org` pour l'API, et les écrit dans le fichier d'environnement. L'image publiée du tableau de bord ne fonctionnant que sur `localhost`, il vous fait alors builder depuis le dépôt.

- [Domaine personnalisé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md#custom-domain)

## Paramètres de l'installateur

Le CLI transmet ces variables d'environnement à l'installateur. Définissez-les avant d'exécuter la commande :

```bash
INTLAYER_COMPOSE_DIR=./cms npx intlayer init infra --mode compose
```

| Variable                  | Défaut                    | S'applique à | Description                                                                       |
| ------------------------- | ------------------------- | ------------ | --------------------------------------------------------------------------------- |
| `INTLAYER_MODE`           | _(demandé)_               | tous         | `desktop`, `docker` ou `compose`, installateur lancé directement (CLI : `--mode`) |
| `INTLAYER_DOWNLOAD_DIR`   | `~/Downloads`             | desktop      | Où l'installateur de l'application est enregistré                                 |
| `INTLAYER_IMAGE`          | `intlayer/cms-all:latest` | docker       | Image tout-en-un à télécharger                                                    |
| `INTLAYER_ENV_FILE`       | `./intlayer.env`          | docker       | Où écrire le fichier d'environnement                                              |
| `INTLAYER_CONTAINER_NAME` | `intlayer`                | docker       | Nom du conteneur                                                                  |
| `INTLAYER_DATA_VOLUME`    | `intlayer-data`           | docker       | Volume nommé monté sur `/data`                                                    |
| `INTLAYER_APP_PORT`       | `3000`                    | docker       | Port hôte pour le tableau de bord                                                 |
| `INTLAYER_API_PORT`       | `3100`                    | docker       | Port hôte pour l'API                                                              |
| `INTLAYER_CONSOLE_PORT`   | `9001`                    | docker       | Port hôte pour la console MinIO                                                   |
| `INTLAYER_COMPOSE_DIR`    | `./intlayer`              | compose      | Où `docker-compose.yml` et `.env` sont écrits                                     |
| `INTLAYER_SELFHOST_REF`   | `main`                    | les deux     | Référence Git d'où sont récupérés le fichier compose et le modèle env             |

> Les variables de port ne modifient que le côté **hôte** du mappage. Les images publiées ont `http://localhost:3000` et `http://localhost:3100` compilés dans le bundle du tableau de bord : gardez les valeurs par défaut, sauf si vous buildez vos propres images.

- [guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md#limitations)

## Prérequis

- **L'application de bureau** nécessite [Node.js](https://nodejs.org) : l'application intègre le serveur du tableau de bord et le démarre avec le binaire `node` de la machine.
- **Les modes Docker** nécessitent [Docker](https://docs.docker.com/get-docker/) (Docker Desktop avec le backend WSL 2 sur Windows). Le mode Compose nécessite également le plugin `docker compose`.

## Remarques

- Relancer la commande est sans risque et sert aussi à la mise à niveau : l'installateur n'écrase jamais un fichier d'environnement existant, télécharge les dernières images et conserve vos secrets.
- L'installateur est téléchargé dans un répertoire temporaire et supprimé dès qu'il se termine, quel que soit le résultat.
- La commande renvoie le code de sortie de l'installateur. Si le téléchargement échoue, le CLI affiche la commande `curl … | sh` (ou `irm … | iex`) pour lancer directement l'installateur.
- Les modes Docker nécessitent un service d'e-mail pour envoyer les e-mails de connexion. L'installateur vous en demande un. Si vous passez la question, ou lancez l'installation sans terminal (toutes les questions sont alors sautées), configurez Resend ou SMTP dans le fichier d'environnement généré : voir [Service d'e-mail global](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md#global-mailer).

## Connexe

- [Guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)
- [Initialiser Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
