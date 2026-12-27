---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Domaines personnalisés : un domaine par locale"
description: Apprenez à configurer le routage par domaine dans Intlayer pour servir différentes locales à partir de noms d'hôte dédiés.
keywords:
  - Domaines personnalisés
  - Routage par domaine
  - Routage
  - Internationalisation
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Le type de retour de getLocalizedUrl et getLocalizedPath est restreint d'après routing.domains, et le sitemap émet des alternates tenant compte des domaines."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Ajout du routage par domaine via la configuration routing.domains."
author: aymericzip
---

# Domaines personnalisés

Intlayer prend en charge le routage par domaine, vous permettant de servir des locales spécifiques à partir de noms d'hôte dédiés. Par exemple, les visiteurs chinois peuvent être dirigés vers `intlayer.zh` au lieu de `intlayer.org/zh`.

## Fonctionnement

La carte `domains` dans `routing` associe chaque locale à un nom d'hôte. Intlayer utilise cette carte à deux endroits :

1. **Génération d'URL** (`getLocalizedUrl`) : lorsque la locale cible se trouve sur un domaine _différent_ de la page actuelle, une URL absolue est retournée (ex: `https://intlayer.zh/about`). Lorsque les deux domaines correspondent, une URL relative est retournée (ex: `/fr/about`).
2. **Proxy serveur** (Next.js & Vite) : les requêtes entrantes sont redirigées ou réécrites en fonction du domaine sur lequel elles arrivent.

### Domaines exclusifs vs partagés

- **Domaine exclusif** - une seule locale correspond à ce nom d'hôte (ex: `zh → intlayer.zh`). Le domaine lui-même identifie la locale, donc aucun préfixe de locale n'est ajouté au chemin. `https://intlayer.zh/about` sert le contenu chinois.
- **Domaine partagé** - plusieurs locales correspondent au même nom d'hôte (ex: `en` et `fr` correspondent tous deux à `intlayer.org`). Le routage standard basé sur les préfixes s'applique. `intlayer.org/fr/about` sert le contenu français.

## Configuration

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Domaine partagé - en et fr utilisent le routage par préfixe sur intlayer.org
      en: "intlayer.org",
      // Domaine exclusif - zh a son propre nom d'hôte, aucun préfixe /zh/ n'est nécessaire
      zh: "intlayer.zh",
    },
  },
};

export default config;
```

Les locales qui ne sont pas listées dans `domains` continuent d'utiliser le routage par préfixe standard sans aucune substitution de domaine.

## Génération d'URL

### Locale sur le même domaine (URL relative)

```ts
// Page actuelle : intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (locale par défaut, pas de préfixe)
```

### Locale sur un domaine différent (URL absolue)

```ts
// Page actuelle : intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.zh/about"  (domaine exclusif, pas de préfixe /zh/)
```

### Service depuis le propre domaine de la locale

```ts
// Page actuelle : intlayer.zh/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.zh" });
// → "/about"  (déjà sur le bon domaine - URL relative)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.zh" });
// → "https://intlayer.org/fr/about"  (lien inter-domaines vers intlayer.org)
```

### Auto-détection du domaine actuel

`currentDomain` est facultatif. S'il est omis, `getLocalizedUrl` le résout dans cet ordre :

1. Le nom d'hôte d'une URL d'entrée absolue (ex: `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` dans les environnements de navigation.
3. Si aucun n'est disponible (SSR, génération statique), l'URL absolue sur le domaine de la locale est retournée : c'est le repli sûr. Une URL relative ne serait pas fiable : le préfixe d'une locale à domaine exclusif est déjà retiré, elle désignerait donc la mauvaise locale sur le domaine qui sert la page.

```ts
// Navigateur - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.zh/about"  (détecté automatiquement à partir de window)

// À partir d'une URL absolue - domaine détecté automatiquement
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.zh/about"
```

### `getMultilingualUrls` avec domaines

`getMultilingualUrls` appelle `getLocalizedUrl` pour chaque locale, il produit donc un mélange d'URLs relatives et absolues selon le domaine de l'appelant :

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.zh/about",
// }
```

Ces URLs absolues sont prêtes à être utilisées dans les balises `<link rel="alternate" hreflang="...">` pour le SEO.

## Inférence de type

`routing.domains` est sérialisé dans l'augmentation de module générée, donc
`getLocalizedUrl` et `getLocalizedPath` affinent leur type de retour à l'URL exacte
qu'une locale routée par domaine résout, la suppression du préfixe incluse.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.zh' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.zh/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (jamais une origine, et pas de préfixe /zh/)
```

Le type URL est l'**union** des deux valeurs que la fonction peut retourner : l'URL
absolue sur le domaine de la locale, et celle relative qu'elle retourne quand la
page en cours de rendu vit déjà sur ce domaine. `getLocalizedPath` n'a pas cette
ambiguïté, elle n'émet jamais une origine, donc elle reste un littéral unique.

Les locales qui partagent un domaine conservent également leur préfixe normal dans le type :

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Régénérez les types (`npx intlayer build`, ou n'importe quelle exécution de dev server) après
> avoir modifié `routing.domains`, l'affinement provient du
> `__RoutingRegistry` généré, pas du fichier de configuration lui-même.

## Comportement du Proxy

### Next.js

Le middleware `intlayerProxy` gère automatiquement le routage par domaine. Ajoutez-le à votre `middleware.ts` :

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Redirection** - la requête arrive sur le mauvais domaine pour un préfixe de locale donné :

```
GET intlayer.org/zh/about
→ 307 https://intlayer.zh/about
```

**Réécriture** - la requête arrive sur le domaine exclusif de la locale sans préfixe :

```
GET intlayer.zh/about
→ réécriture vers /zh/about  (routage interne Next.js uniquement, l'URL reste propre)
```

### Vite

Le plugin Vite `intlayerProxy` applique la même logique pendant le développement :

> Depuis Intlayer v9, `intlayerProxy()` est intégré directement dans le plugin `intlayer()` et activé par défaut via l'option `routing.enableProxy` (`true` par défaut). L'enregistrer séparément comme indiqué ci-dessous est maintenant optionnel, il est conservé pour la compatibilité rétroactive et pour les configurations qui ont besoin de contrôler l'ordre des plugins. Définissez `routing.enableProxy: false` pour refuser.

- [notes de version v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Note** : en développement local, vous êtes généralement sur `localhost`, donc les redirections inter-domaines pointeront vers les domaines en direct plutôt que vers un autre port local. Utilisez une substitution dans le fichier hosts (ex: `127.0.0.1 intlayer.zh`) ou un proxy inverse si vous avez besoin de tester le routage multi-domaines localement.

## Sélecteur de locale

Le hook `useLocale` de `next-intlayer` gère automatiquement la navigation tenant compte du domaine. Lorsqu'un utilisateur passe à une locale sur un domaine différent, le hook effectue une navigation de page complète (`window.location.href`) au lieu d'un push du routeur côté client, car le routeur Next.js ne peut pas traverser les origines.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Aucune configuration supplémentaire n'est requise - `useLocale` détecte `window.location.hostname` en interne et décide entre `router.replace` (même domaine) et `window.location.href` (domaine différent).

## SEO : Liens alternatifs `hreflang`

Le routage par domaine est couramment utilisé avec `hreflang` pour indiquer aux moteurs de recherche quelle URL indexer pour chaque langue. Utilisez `getMultilingualUrls` pour générer l'ensemble complet des URLs alternatives :

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // ex: "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Cela produit :

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.zh/" />
```

## Utilitaires de base

| Utilitaire                                        | Description                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `getLocalizedUrl(url, locale, { currentDomain })` | Retourne une URL relative ou absolue selon que la locale cible est sur le domaine actuel ou non.       |
| `getMultilingualUrls(url, { currentDomain })`     | Retourne une carte des URLs localisées par locale, mélangeant relatives et absolues selon les besoins. |
| `getPrefix(locale, { domains })`                  | Retourne un préfixe vide pour les locales à domaine exclusif, sinon le préfixe normal.                 |
| `getLocalizedPath(path, locale, { domains })`     | Retourne le chemin servi sur le domaine de la locale, sans son préfixe, jamais une origine.            |
| `generateSitemap(entries, { domains })`           | Émet des alternates `hreflang` pointant vers le domaine propre de chaque locale.                       |

## Questions fréquentes

<FAQ>

<Question title="Puis-je utiliser des sous-domaines comme fr.example.com pour chaque langue dans Intlayer ?">

Oui. Chaque valeur de `routing.domains` est un nom d'hôte, un sous-domaine fonctionne donc comme un domaine distinct. Avec `{ en: "example.com", fr: "fr.example.com" }`, les pages françaises sont servies depuis `fr.example.com` sans préfixe `/fr`, car ce nom d'hôte appartient à une seule locale. Faites pointer chaque sous-domaine vers la même application, et le proxy Intlayer lit la locale à partir du nom d'hôte de la requête.

</Question>

<Question title="Faut-il des domaines séparés, des sous-domaines ou des sous-dossiers pour un site multilingue ?">

Intlayer prend en charge les trois. Les sous-dossiers (`/fr/about`) sont le choix par défaut et ne demandent qu'un nom d'hôte. Les sous-domaines (`fr.example.com`) et les domaines nationaux (`example.fr`) passent par `routing.domains`, et nécessitent une configuration DNS et d'hébergement pour chaque nom d'hôte. Les moteurs de recherche acceptent chaque organisation dès lors que les pages déclarent leurs alternates `hreflang`. Vous pouvez aussi les mélanger : donnez à une locale son propre domaine et gardez les autres sur des préfixes. Consultez la [configuration du routage](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

</Question>

<Question title="La langue choisie par un utilisateur est-elle conservée d'un domaine de locale à l'autre ?">

Avec le routage par préfixe, un domaine associé à une seule locale décide seul : `intlayer.zh/about` sert le chinois quelle que soit la locale enregistrée auparavant. Les navigateurs limitent aussi les cookies et le `localStorage` à leur hôte, un choix enregistré sur `intlayer.org` n'est donc pas lisible sur `intlayer.zh`. Utilisez un sélecteur de langue qui pointe vers le domaine cible, ce que `useLocale` de `next-intlayer` fait pour vous.

</Question>

</FAQ>
