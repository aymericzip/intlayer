---
createdAt: 2025-06-07
updatedAt: 2026-12-29
priority: 6
title: "Serveur MCP Intlayer pour assistants IA"
description: "Connectez le serveur MCP Intlayer à Cursor, VS Code ou Claude Desktop pour que votre assistant IA lise la documentation et aide à configurer Intlayer."
keywords:
  - Serveur MCP
  - Gestion de serveur
  - Optimisation
  - Intlayer
  - Documentation
  - Configuration
  - Fonctionnalités
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-29
    changes: "Les outils Studio ne sont listés qu'une fois connecté à Intlayer Studio. Ajout des outils d'administration de la plateforme"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Ajout des outils de connexion par session, de clés d'accès et de publication de la configuration"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Ajout des outils d'analytics et de l'authentification par clé d'accès sur le serveur distant"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Ajout de la configuration de ChatGPT. Ajout de la configuration de Claude Desktop. Ajout du transport Streamable HTTP et du serveur distant"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Serveur MCP Intlayer

Le **serveur MCP (Model Context Protocol) Intlayer** fournit une assistance IDE alimentée par l'IA, spécialement conçue pour l'écosystème Intlayer.

## Configuration via la CLI Intlayer (recommandé)

Intlayer fournit une commande CLI pour configurer automatiquement le serveur MCP dans votre projet.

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

Cette commande va :

1. Vous demander quelle plateforme vous utilisez (Cursor, VS Code, Claude Code, etc.).
2. Vous demander quelle méthode de transport vous souhaitez utiliser (Serveur local (stdio) ou Serveur distant (Streamable HTTP)).
3. Mettre à jour votre fichier de configuration (ex : `.cursor/mcp.json`, `.vscode/mcp.json`, ou `.mcp.json` pour Claude Code).

## Où puis-je l'utiliser ?

- Sur des environnements de développement modernes comme **Cursor**, **VS Code**, et tout IDE supportant le protocole MCP.
- Sur votre assistant IA préféré comme **Claude Desktop**, **Gemini**, **ChatGPT**, etc.

## Pourquoi utiliser le serveur MCP Intlayer ?

En activant le serveur MCP Intlayer dans votre IDE, vous débloquez :

- **Documentation contextuelle**
  Le serveur MCP charge et expose la documentation d'Intlayer. Pour accélérer votre configuration, vos migrations, etc.
  Cela garantit que les suggestions de code, les options de commande et les explications sont toujours à jour et pertinentes.

- **Intégration intelligente de la CLI**
  Accédez et exécutez les commandes CLI d'Intlayer directement depuis l'interface de votre IDE. Grâce au serveur MCP, vous pouvez laisser votre assistant IA exécuter des commandes comme `intlayer dictionaries build` pour mettre à jour vos dictionnaires, ou `intlayer dictionaries fill` pour compléter vos traductions manquantes.

  > Consultez la liste complète des commandes et options dans la [documentation CLI d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- **Accès à Studio et aux analytics**
  Une fois connecté, votre assistant peut configurer votre projet Intlayer Studio, gérer ses dictionnaires et analyser son audience : trafic par locale et par page, exposition du contenu, conversions et tests A/B.

## Serveur local (stdio) vs Serveur distant (Streamable HTTP)

Le serveur MCP peut être utilisé de deux manières :

- Serveur local (stdio)
- Serveur distant (Streamable HTTP)

### Serveur local (stdio) (recommandé)

Intlayer fournit un package NPM qui peut être installé localement sur votre machine. Il peut être installé dans votre IDE préféré, comme VS Code, Cursor, ainsi que dans votre application d'assistant local, comme ChatGPT, Claude Desktop, etc.

Ce serveur est la méthode recommandée pour utiliser le serveur MCP. Car il intègre toutes les fonctionnalités du serveur MCP, y compris les outils CLI.

### Serveur distant (Streamable HTTP)

Intlayer l'héberge à l'adresse https://mcp.intlayer.org, avec le transport Streamable HTTP. Il est public, gratuit et ne demande aucune authentification.

Il n'a ni les outils CLI, ni l'autocomplétion IA, etc. Sans identifiants, seuls les outils de documentation fonctionnent. Envoyez une clé d'accès pour utiliser aussi les outils Studio et analytics, voir [Outils d'analytics](#outils-danalytics).

> En raison des coûts d'hébergement du serveur, la disponibilité du serveur distant ne peut être garantie. Nous limitons le nombre de connexions simultanées. Nous recommandons d'utiliser la méthode de transport du serveur local (stdio) pour une expérience la plus fiable.

## Installation via l'extension VS Code Intlayer

1. Ouvrez la palette de commandes (Ctrl+Shift+P ou Cmd+Shift+P).
2. Tapez `Intlayer: Setup MCP`
3. Choisissez la plateforme que vous utilisez (ex: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Choisissez le MCP à installer (stdio, Streamable HTTP)
5. Appuyez sur Entrée.

## Configuration manuelle

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Configuration dans Cursor

Suivez la [documentation officielle](https://docs.cursor.com/context/mcp) pour configurer le serveur MCP dans Cursor.

À la racine de votre projet, ajoutez le fichier de configuration `.cursor/mcp.json` suivant :

#### Serveur local (stdio) (recommandé)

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

#### Serveur distant (Streamable HTTP)

Pointez votre client MCP vers le service hébergé :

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

Avec `@latest`, `npx` récupère la dernière version publiée à chaque démarrage au lieu de réutiliser sa copie en cache.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Configuration dans VS Code

Suivez la [documentation officielle](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) pour configurer le serveur MCP dans VS Code.

Pour utiliser le serveur MCP Intlayer avec VS Code, vous devez le configurer dans les paramètres de votre espace de travail ou utilisateur.

#### Serveur local (stdio) (recommandé)

Créez un fichier `.vscode/mcp.json` à la racine de votre projet :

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

#### Serveur distant (Streamable HTTP)

Pointez votre client MCP vers le service hébergé :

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

### Configuration dans ChatGPT

#### Serveur distant (Streamable HTTP)

Suivez la [documentation officielle](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) pour configurer le serveur MCP dans ChatGPT.

1. Allez sur le [tableau de bord des prompts](https://platform.openai.com/prompts)
2. Cliquez sur `+ Create`
3. Cliquez sur `Tools (Create or +)`
4. Sélectionnez `MCP Server`
5. Cliquez sur `Add new`
6. Remplissez les champs suivants :
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Cliquez sur `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Configuration dans Claude Desktop

Suivez la [documentation officielle](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) pour configurer le serveur MCP dans Claude Desktop.

Chemin du fichier de configuration :

- macOS : `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows : `%APPDATA%\Claude\claude_desktop_config.json`

#### Serveur local (stdio) (recommandé)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Serveur distant (Streamable HTTP)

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

### Configuration dans Claude Code (CLI)

Suivez la [documentation officielle](https://modelcontextprotocol.io/quickstart/user) pour configurer le serveur MCP dans Claude Code.

#### Serveur local (stdio) (recommandé)

Pour connecter le serveur MCP Intlayer à Claude Code en utilisant stdio :

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Serveur distant (Streamable HTTP)

Pour connecter le serveur MCP Intlayer à Claude Code en utilisant Streamable HTTP :

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Utilisation du serveur MCP via la CLI

Vous pouvez également exécuter le serveur MCP Intlayer directement depuis la ligne de commande pour des tests, du débogage ou une intégration avec d'autres outils.

```bash
# Installer globalement
npm install -g @intlayer/mcp

# Ou utiliser directement avec npx (recommandé)
npx @intlayer/mcp
```

## Configurer Intlayer Studio depuis votre assistant

Avec le serveur local, votre assistant peut se connecter en votre nom et relier votre application à Intlayer Studio. Demandez par exemple :

> Connecte-moi à Intlayer Studio, crée un projet pour cette application, relie-la, puis publie sa configuration et son contenu.

| Outil                                            | Utilité                                                                                             |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Se connecter via le navigateur. La session dure 2 heures et est partagée avec la CLI                |
| `intlayer-session-get`                           | Afficher l'utilisateur connecté ainsi que l'organisation, le projet et l'environnement sélectionnés |
| `intlayer-organization-select`                   | Travailler dans une autre organisation                                                              |
| `intlayer-cms-project-create`, `-select`         | Créer ou sélectionner le projet                                                                     |
| `intlayer-cms-environment-create`, `-select`     | Créer ou sélectionner un environnement                                                              |
| `intlayer-access-key-create`, `-list`, `-delete` | Gérer les clés d'accès du projet                                                                    |
| `intlayer-config-push`                           | Publier la configuration locale : locales, éditeur, feature flags                                   |
| `intlayer-push`                                  | Publier le contenu local                                                                            |
| `intlayer-logout`                                | Supprimer la session de votre machine                                                               |

`intlayer-access-key-create` écrit `INTLAYER_CLIENT_ID` et `INTLAYER_CLIENT_SECRET` dans le fichier d'environnement de votre application, ajoute ce fichier au `.gitignore` et active les identifiants dans `intlayer.config`. Le secret n'est pas affiché dans la conversation. Par défaut, la clé peut lire et écrire le contenu, la configuration et les feature flags, mais pas les supprimer.

L'organisation, le projet et l'environnement ainsi sélectionnés ne s'appliquent qu'à la session : votre tableau de bord ne change pas. La CLI partage la session, donc `intlayer push` utilise le dernier environnement sélectionné. Passez `--env production` pour revenir en production.

> La session a les mêmes droits que votre compte, sauf la suppression de projets et d'organisations.

### Quels outils sont listés

Pour ne pas encombrer le contexte de votre assistant, le serveur ne liste que les outils qu'il peut utiliser :

- **Non connecté à Studio** : la documentation, les outils CLI locaux, et `intlayer-login` sur le serveur local.
- **Connecté** avec une session ou une clé d'accès : s'ajoutent le contenu, les projets, les clés d'accès, les analytics, la base de données, les feature flags, `intlayer-push` et `intlayer-pull`.

La liste se met à jour après une connexion ou une déconnexion. Si votre client n'affiche pas les nouveaux outils, reconnectez le serveur MCP.

Sur le serveur distant, `intlayer-login` n'est pas disponible. Envoyez le jeton de session dans un en-tête `Authorization: Bearer <session-token>`, ou utilisez une clé d'accès. `intlayer-access-key-create` renvoie alors le secret dans la conversation.

## Outils d'administration de la plateforme

Ces outils sont destinés aux admins de la plateforme, par exemple sur une instance auto-hébergée. Ils ne sont listés que sur le serveur local, une fois qu'un admin s'est connecté avec `intlayer-login`. La clé d'accès d'un admin fonctionne aussi si elle a la permission `user:admin`.

| Outil                                 | Utilité                                                                                                   |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | Lister les comptes, dernières inscriptions en premier                                                     |
| `intlayer-admin-user-deletion-impact` | Voir les sessions, espaces de travail et projets supprimés avec un compte                                 |
| `intlayer-admin-user-sessions-revoke` | Déconnecter un compte de tous les navigateurs et CLI                                                      |
| `intlayer-admin-user-delete`          | Supprimer définitivement un compte, ses sessions et les espaces de travail que personne d'autre n'utilise |

Fermer des sessions et supprimer un compte demandent l'e-mail du compte et une raison. Le serveur les enregistre avec l'admin à l'origine de la demande. Votre propre compte, les autres admins et les comptes avec un abonnement actif ne peuvent pas être supprimés ainsi.

## Outils d'analytics

Le serveur répond à des questions comme « quelles locales ont progressé ce mois-ci ? », « sur quelles pages arrivent les visiteurs français ? » ou « pourquoi les conversions ont-elles chuté la semaine dernière ? » à partir des analytics collectés par votre projet Intlayer Studio.

| Outil                                    | Utilité                                                                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | Lister les dimensions et métriques disponibles, la rétention des données, les locales et les expériences A/B           |
| `intlayer-analytics-run-report`          | Pages vues, visiteurs, pages d'entrée, exposition du contenu et conversions par date, locale, page…                    |
| `intlayer-analytics-run-realtime-report` | Activité des 60 dernières minutes                                                                                      |
| `intlayer-analytics-list-annotations`    | Événements datés expliquant un changement : modifications de contenu, commits du dépôt, nouvelles locales, expériences |
| `intlayer-analytics-page-flow`           | Parcours de navigation depuis une page                                                                                 |

Les rapports ne contiennent que des données agrégées et anonymes. Toutes les dates sont en UTC.

### Funnels

Un funnel suit les visites à travers des étapes ordonnées, chacune atteinte par une page ou un objectif `track()`.

| Outil                     | Utilité                                                                      |
| ------------------------- | ---------------------------------------------------------------------------- |
| `intlayer-funnel-list`    | Lister les funnels enregistrés et leurs étapes                               |
| `intlayer-funnel-targets` | Lister les pages et les objectifs `track()` utilisables dans une étape       |
| `intlayer-funnel-report`  | Conversion, temps médian et sorties de chaque étape, par langue et par pays  |
| `intlayer-funnel-create`  | Enregistrer un funnel, affiché dans la page **Analytics** du tableau de bord |
| `intlayer-funnel-update`  | Renommer un funnel ou remplacer ses étapes                                   |
| `intlayer-funnel-delete`  | Supprimer un funnel enregistré                                               |

Créer, modifier et supprimer un funnel demande le droit **ANALYTICS : WRITE**.

### Authentification

Sur le serveur local, connectez-vous avec `intlayer-login`. Pour un accès durable, créez une clé d'accès dans le tableau de bord de votre projet (**Project settings > Access keys**) et activez le droit **ANALYTICS : READ**. Ne gardez que les droits dont votre assistant a besoin.

<Tabs>
  <Tab label="Serveur local (stdio)" value="local-server">

Définissez les identifiants comme variables d'environnement du serveur :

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
  <Tab label="Serveur distant (Streamable HTTP)" value="remote-server">

Envoyez les identifiants dans les en-têtes :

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

> Évitez de coller votre client secret dans le chat : il serait conservé dans l'historique de la conversation.

## Questions fréquentes

<FAQ>

<Question title="Faut-il un compte Intlayer pour utiliser le serveur MCP ?">

Pas pour les fonctions de base. Sans vous connecter, vous pouvez chercher dans la documentation, et le serveur local exécute aussi des outils CLI comme build et content test. Les outils Studio et analytics nécessitent `intlayer-login` ou une clé d'accès. Traduire avec `intlayer-fill` demande un accès à l'IA, soit la clé API de votre propre fournisseur, soit un compte Intlayer.

</Question>

<Question title="Mon assistant IA peut-il traduire mon application via le serveur MCP Intlayer ?">

Oui, avec le serveur local. L'outil `intlayer-fill` traduit le contenu manquant, et vous pouvez le restreindre par clé de dictionnaire, fichier, locale de sortie ou changements git. Il écrit dans vos fichiers de contenu, relisez donc le diff ensuite. Demandez à l'assistant de lancer `intlayer-content-test` pour voir ce qui manque encore. Consultez la [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md).

</Question>

<Question title="Quelle est la différence entre le serveur MCP Intlayer et les Agent Skills ?">

Le serveur MCP est un processus en cours d'exécution qui expose des outils que votre assistant peut appeler : recherche dans la documentation, commandes CLI et actions Studio. Les [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) sont des fichiers d'instructions copiés dans votre projet qui expliquent comment écrire du code Intlayer pour votre framework. Les deux se complètent bien.

</Question>

</FAQ>
