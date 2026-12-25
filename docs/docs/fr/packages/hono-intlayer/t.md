---
createdAt: 2024-12-02
updatedAt: 2026-12-25
priority: 5
title: Documentation de la Fonction t | hono-intlayer
description: "Utilisez la fonction t de hono-intlayer pour renvoyer des réponses localisées dans Hono, selon la locale détectée pour chaque requête."
keywords:
  - t
  - traduction
  - Intlayer
  - Internationalisation
  - Documentation
  - Hono
  - JavaScript
slugs:
  - doc
  - packages
  - hono-intlayer
  - t
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `t` dans `hono-intlayer`

La fonction `t` dans le paquet `hono-intlayer` est l'utilitaire central pour fournir des réponses localisées dans votre application Hono. Elle simplifie l'internationalisation (i18n) en sélectionnant dynamiquement le contenu en fonction de la langue préférée de l'utilisateur.

## Aperçu

La fonction `t` est utilisée pour définir et récupérer des traductions pour un ensemble donné de langues. Elle détermine automatiquement la langue appropriée à renvoyer en fonction des paramètres de requête du client, tels que l'en-tête `Accept-Language`. Si la langue préférée est indisponible, elle se replie gracieusement sur la langue par défaut spécifiée dans votre configuration.

## Caractéristiques Clés

- **Localisation Dynamique** : Sélectionne automatiquement la traduction la plus appropriée pour le client.
- **Repli sur la Langue par Défaut** : Revient à une langue par défaut si la langue préférée du client n'est pas disponible, assurant la continuité de l'expérience utilisateur.
- **Léger et Rapide** : Conçu pour des applications haute performance, garantissant un impact minimal.
- **Support du Mode Strict** : Impose le respect strict des langues déclarées pour un comportement fiable.

## Signature de la Fonction

```typescript
t<Content = string>(
  content: StrictModeLocaleMap<Content>,
  locale?: Locale
): Content;
```

### Paramètres

- `translations` : Un objet dont les clés sont des codes de langue (ex: `en`, `fr`, `es-MX`) et les valeurs sont les chaînes de caractères traduites correspondantes.
- `locale` (facultatif) : remplace la locale détectée pour la requête.

### Retour

- Une chaîne de caractères représentant le contenu dans la langue préférée du client.

## Chargement du Gestionnaire de Requêtes d'Internationalisation

Pour garantir que la fonctionnalité d'internationalisation fournie par `hono-intlayer` fonctionne correctement, vous **devez** charger le middleware d'internationalisation au début de votre application Hono. Cela active la fonction `t` et assure une gestion appropriée de la détection de la langue et de la traduction.

Placez le middleware `app.use("*", intlayer())` **avant toutes les routes** de votre application pour vous assurer que toutes les routes bénéficient de l'internationalisation :

```typescript {6} fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Hono } from "hono";
import { intlayer, t } from "hono-intlayer";

const app = new Hono();

// Charger le gestionnaire de requêtes d'internationalisation
app.use("*", intlayer());

// Définissez vos routes après avoir chargé le middleware
app.get("/", (c) => {
  return c.text(
    t({
      en: "Hello, World!",
      fr: "Bonjour le monde !",
      es: "¡Hola, Mundo!",
    })
  );
});
```

### Pourquoi c'est Requis

- **Détection de la Langue** : Le middleware `intlayer` traite les requêtes entrantes pour détecter la langue préférée de l'utilisateur en fonction des en-têtes, cookies ou autres méthodes configurées.
- **Contexte de Traduction** : Configure le contexte nécessaire pour que la fonction `t` fonctionne correctement, garantissant que les traductions sont renvoyées dans la bonne langue.
- **Prévention des Erreurs** : Sans le middleware, `t` ne lève pas d'erreur : il renvoie le contenu de `defaultLocale` et journalise un message de débogage lorsque `NODE_ENV=development`.

## Exemples d'Utilisation

### Exemple de Base

Servir du contenu localisé dans différentes langues :

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t } from "hono-intlayer";

app.get("/", (c) => {
  return c.text(
    t({
      en: "Welcome!",
      fr: "Bienvenue !",
      es: "¡Bienvenido!",
    })
  );
});
```

**Requêtes Clients :**

- Un client avec `Accept-Language: fr` recevra `Bienvenue !`.
- Un client avec `Accept-Language: es` recevra `¡Bienvenido!`.
- Un client avec `Accept-Language: de` recevra `Welcome!` (langue par défaut).

### Gestion des Erreurs

Fournir des messages d'erreur dans plusieurs langues :

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t } from "hono-intlayer";

app.get("/error", (c) => {
  return c.text(
    t({
      en: "An unexpected error occurred.",
      fr: "Une erreur inattendue s'est produite.",
      es: "Ocurrió un error inesperado.",
    }),
    500
  );
});
```

### Utilisation des Variantes de Langue

Spécifiez des traductions pour des variantes spécifiques à une langue :

```typescript fileName="src/index.ts" codeFormat="typescript"
import { t } from "hono-intlayer";

app.get("/greet", (c) => {
  return c.text(
    t({
      en: "Hello!",
      "en-GB": "Hello, mate!",
      fr: "Bonjour !",
      "es-MX": "¡Hola, amigo!",
      "es-ES": "¡Hola!",
    })
  );
});
```

## Sujets Avancés

### Mécanisme de Repli

Si une langue préférée est indisponible, la fonction `t` se repliera sur la langue par défaut définie dans la configuration :

```typescript {5-6} fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

### Application du Mode Strict

Configurez la fonction `t` pour imposer un respect strict des langues déclarées :

| Mode        | Comportement                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `strict`    | Vérification de types : chaque locale requise (`requiredLocales`, toutes les `locales` par défaut) doit être traduite. Les locales non déclarées sont des erreurs de type. |
| `inclusive` | Par défaut. Vérification de types : chaque locale requise doit être traduite. Les autres locales sont acceptées.                                                           |
| `loose`     | Vérification de types : chaque locale est facultative.                                                                                                                     |

### Intégration TypeScript

La fonction `t` est de type sécurisé lorsqu'elle est utilisée avec TypeScript. Définissez un objet de traductions sécurisé :

```typescript fileName="src/index.ts" codeFormat="typescript"
import { t } from "hono-intlayer";
import { type StrictModeLocaleMap } from "intlayer";

const translations: StrictModeLocaleMap<string> = {
  en: "Good morning!",
  fr: "Bonjour !",
  es: "¡Buenos días!",
};

app.get("/morning", (c) => {
  return c.text(t(translations));
});
```

### Erreurs Courantes et Dépannage

| Problème                                  | Cause                                      | Solution                                                                 |
| ----------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------ |
| `t` renvoie toujours la locale par défaut | Middleware non chargé                      | Assurez-vous que `app.use("*", intlayer())` est ajouté avant les routes. |
| Erreur de traductions manquantes          | Mode strict activé sans toutes les langues | Fournissez toutes les traductions requises.                              |

## Conclusion

La fonction `t` est un outil puissant pour l'internationalisation backend. En l'utilisant efficacement, vous pouvez créer une application plus inclusive et conviviale pour un public mondial. Pour une utilisation avancée et des options de configuration détaillées, reportez-vous à la [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [Intlayer Configuration (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
