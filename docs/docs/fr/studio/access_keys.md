---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Clés d'accès : créer et gérer les identifiants Intlayer Studio"
description: "Créez une clé d'accès Intlayer Studio, récupérez votre client ID et votre client secret, choisissez ses droits, puis actualisez-la ou supprimez-la."
keywords:
  - Clé d'accès
  - Client ID
  - Client secret
  - API key
  - Permissions
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Clés d'accès Intlayer Studio

Une clé d'accès est composée d'un **client ID** et d'un **client secret** qui connectent votre application, la CLI ou votre CI à un projet Studio.

**Où :** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), avec le projet sélectionné.

## Table des matières

<TOC/>

## Créer une clé d'accès

> Le plus rapide : [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/login.md) ouvre Studio et vous donne les identifiants.

À la main :

<Steps>
<Step number={1} title="Ouvrez les clés d'accès">

Sélectionnez votre projet, ouvrez [Projet > Clés d'accès](https://studio.intlayer.org/projects#access-keys), puis cliquez sur **Créer une clé d'accès**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Nommez-la et fixez ses limites">

- **Nom** : une clé par usage (`local`, `ci`, `production`) facilite la gestion d'une fuite.
- **Expire à** : de 1 jour à 3 ans, une date personnalisée, ou aucune expiration.
- **Droits** : voir [Choisir les droits](#choisir-les-droits).
- **Portée des environnements** et **Portée des langues** : limitent la clé à certains environnements ou à certaines langues. Chaque option n'apparaît que si le projet en a plusieurs. Une clé limitée à certaines langues [ne peut pas écrire de dictionnaires](#choisir-les-droits).
- **Adresses IP autorisées** (facultatif) : voir [Restreindre les adresses IP](#restreindre-les-adresses-ip).

</Step>
<Step number={3} title="Copiez les identifiants">

Copiez le client ID et le client secret dans votre fichier `.env` :

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Référencez-les dans votre configuration">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Le client secret peut donner un accès en écriture à votre contenu. Gardez-le côté serveur, ne le commitez jamais et ne l'exposez jamais au navigateur.

## Choisir les droits

Vous ne pouvez donner à une clé que les droits que vous avez vous-même.

Une clé limitée à certaines langues peut lire les dictionnaires mais pas les écrire, car `intlayer push` envoie toutes les langues à la fois. Cela vaut aussi pour les clés d'un membre limité à certaines langues.

| Catégorie       | Droit               | Coché par défaut            | Nécessaire pour                                                                                                                       |
| --------------- | ------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Contenu         | **Dictionnaires**   | Oui                         | Push et pull des dictionnaires                                                                                                        |
| Base de données | **Tables**          | Non                         | Lire ou push les tables d'[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md)     |
| Base de données | **Enregistrements** | Non                         | Lire ou écrire des enregistrements                                                                                                    |
| Développement   | **Feature flags**   | **Lecture** et **Écriture** | Lire et push les [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md)                      |
| Analyses        | **Analytique**      | Non                         | Lire les statistiques, avec le [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) par exemple |
| Paramètres      | **Projet**          | Oui                         | Push votre configuration                                                                                                              |

Les catégories **Base de données**, **Développement** et **Analyses** suivent la barre latérale : si la section y est masquée, cliquez sur **Voir plus d'options** pour afficher ses droits. Les droits déjà cochés dans une catégorie masquée sont listés sous le bouton.

## Restreindre les adresses IP

Cette limite est facultative : par défaut, une clé fonctionne depuis toutes les adresses. Pour la définir, saisissez dans **Adresses IP autorisées** une adresse IPv4 ou IPv6, ou une plage CIDR, par ligne :

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Les requêtes venant d'une autre adresse sont refusées avec l'erreur `ACCESS_KEY_IP_NOT_ALLOWED`, même avec un secret valide.

- Utilisez-la pour les clients dont l'adresse sortante est fixe, comme un serveur de production. La plupart des runners de CI et des connexions domestiques changent d'adresse.
- Si votre serveur a aussi une adresse IPv6, ajoutez-la.
- Les adresses sont définies à la création de la clé. Pour les changer, créez une nouvelle clé.
- Le serveur MCP hébergé appelle Studio depuis sa propre adresse : une clé restreinte ne fonctionne donc pas avec lui.

## Qui peut utiliser une clé

Une clé agit au nom du membre qui l'a créée. Seul ce membre peut voir son client secret, l'actualiser ou la supprimer. Les autres membres du projet, admins compris, voient son nom, ses droits et un secret masqué.

## Actualiser une clé

Cliquez sur **Actualiser** sur la clé pour générer un nouveau client secret. L'ancien secret et les sessions ouvertes avec lui cessent aussitôt de fonctionner : mettez à jour tous les endroits qui l'utilisent. Le client ID ne change pas.

<StudioView page="projects#access-keys" highlight="refresh" />

## Supprimer une clé

Cliquez sur **Supprimer** sur la clé, puis maintenez le bouton pour confirmer. Cette action est irréversible : les applications qui utilisent la clé perdent l'accès à Studio.

## Questions fréquentes

<FAQ>

<Question title="Pourquoi le client secret est-il masqué par des astérisques ?">

Un autre membre a créé la clé, ou vous n'avez pas l'accès en écriture au projet. Seul le créateur d'une clé voit son secret complet. Créez plutôt votre propre clé.

</Question>
<Question title="Pourquoi le bouton de création est-il désactivé ?">

Il vous faut l'accès en écriture au projet. Demandez à un admin du projet de changer votre rôle dans [Projet > Membres](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Pourquoi intlayer push échoue-t-il avec une erreur de permission ?">

La clé est peut-être limitée à certaines langues, ou appartient à un membre qui l'est. Créez une clé sans limite de langue, depuis un compte qui a accès à toutes les langues.

</Question>
<Question title="Pourquoi ai-je l'erreur ACCESS_KEY_IP_NOT_ALLOWED ?">

La clé est limitée à certaines adresses IP et votre requête vient d'une autre. Vérifiez l'adresse sortante de votre serveur, puis créez une clé qui l'autorise.

</Question>
<Question title="Mon secret a fuité. Que faire ?">

Actualisez la clé, ou supprimez-la si plus rien ne l'utilise, puis mettez à jour vos variables d'environnement.

</Question>

</FAQ>

## Liens utiles

- [Où tout trouver dans Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/navigation.md)
- [Membres et rôles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/login.md)
- [Configuration de l'authentification](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#configuration-de-l'authentification-(auth-configuration)>)
