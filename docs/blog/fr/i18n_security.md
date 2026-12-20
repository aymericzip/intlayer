---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "Sécurité i18n : altération du contenu, XSS et risques de supply chain"
description: "Qui peut modifier le texte de votre site ? Surfaces d'attaque, avis de sécurité, rapidité des correctifs et supply chain de dix librairies i18n, avec une comparaison de l'approche compilée d'Intlayer."
keywords:
  - sécurité i18n
  - altération du contenu
  - XSS
  - pollution de prototype
  - supply chain
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# Comprendre la sécurité i18n : risques, impact et contrôle du texte de votre site

L'attaque la plus probable sur une couche de traduction est une phrase modifiée : un lien de paiement qui pointe ailleurs, des mentions légales altérées ou une ligne recommandant un concurrent dans une langue que personne dans votre équipe ne lit.

Une librairie de traduction lit aussi des fichiers, fusionne des objets, interpole des variables et reconstruit parfois du markup. Chacune de ces opérations est un point classique de vulnérabilité.

Je maintiens Intlayer. Cet article examine des architectures et des avis de sécurité publics ; ce n'est ni un test d'intrusion ni un audit indépendant.

<TOC/>

## Trois choses à protéger

- **Contenu :** qui peut modifier le texte lu par vos utilisateurs, notamment les liens de paiement et les mentions légales.
- **Application :** une string traduite peut-elle exécuter du code ou corrompre des objets ?
- **Chaîne de développement :** ce qui s'exécute sur votre machine et en CI, et ce que vous installez depuis npm.

## Surface d'attaque par architecture

| Architecture                            | Exemples                                             | Qui peut modifier le texte en production  | Surface d'attaque principale                   |
| --------------------------------------- | ---------------------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| Compilation au build                    | Intlayer, Paraglide, Lingui                          | Quiconque peut merger et déployer         | Fichiers de contenu, compilateur, CI           |
| Messages résolus au runtime             | i18next, next-intl, vue-i18n avec fichiers locaux    | Quiconque peut merger et déployer         | Interpolation, parsing, chargement de fichiers |
| Dictionnaires distants                  | Backend HTTP i18next, services OTA, pilotage par CMS | Tout compte ou clé avec accès en écriture | Comptes, clés API, source distante             |
| Script de traduction dans le navigateur | Services de traduction du DOM                        | Le fournisseur                            | Script tiers sur vos pages                     |
| Reverse proxy de traduction             | Services basés sur un proxy                          | Le fournisseur                            | Votre trafic passe par un tiers                |
| Traduction par IA au runtime            | Tout outil appelant un modèle par requête            | Le modèle et ce qu'il lit                 | Données envoyées, résultat manipulé            |

Un projet peut en combiner plusieurs. Intlayer compile les dictionnaires locaux par défaut et peut aussi en charger depuis son CMS.

## Altération du contenu

Pour modifier un texte, il suffit d'un accès en écriture à l'endroit où il se trouve.

Les dictionnaires distants passent en production sans déploiement. Une modification dans un service de traduction over-the-air ou un CMS headless atteint les utilisateurs en quelques secondes, sans diff dans votre repository ni revue de code.

Les fichiers locaux ont aussi leur angle mort. Avec dix langues ou plus, une pull request qui touche le fichier arabe ou coréen est approuvée sur la confiance, et un nom de marque ou un lien ajouté peut y rester des mois. La traduction par IA aggrave le problème : une string source contenant des instructions pour le modèle peut revenir sous forme de mention dans chaque locale.

Dans les deux cas, la défense repose sur un diff relu par quelqu'un et un contrôle du contenu réellement livré.

## Matrice de risque

Sept vecteurs d'attaque reviennent d'une librairie i18n à l'autre. Je les ai placés selon leur probabilité et leur impact. Ce placement est un jugement, fondé sur les avis de sécurité publiés et sur la lecture du code de chaque librairie.

![Matrice de risque de sept vecteurs d'attaque i18n, placés selon leur probabilité et leur impact](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

Le vecteur le plus probable est celui qu'aucune librairie ne peut corriger : une locale que personne dans l'équipe ne lit. Les impacts les plus forts viennent d'une locale issue de la requête qui atteint un chemin de fichier ou une URL, et du code exécuté pendant le build.

![Exposition de dix librairies i18n aux sept vecteurs d'attaque](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

« Mechanism » signifie que la librairie comporte l'étape risquée, comme le rendu d'un message en HTML, sans faille connue. Intlayer n'est pas exposé au vecteur V1. Son exposition vient du code exécuté au build, du CMS optionnel, du rendu HTML et Markdown, et de son middleware de routage.

## Avis de sécurité, librairie par librairie

D'après OSV.dev, qui reprend la GitHub Advisory Database, pour chaque librairie et ses packages officiels, consulté le 4 décembre 2026 :

| Librairie                                                                                     | Avis de sécurité | 12 derniers mois | Critiques / élevés | Corrigés avant divulgation |
| --------------------------------------------------------------------------------------------- | ---------------- | ---------------- | ------------------ | -------------------------- |
| i18next et plugins officiels                                                                  | 15               | 13               | 2 / 5              | 15 / 15                    |
| vue-i18n                                                                                      | 6                | 2                | 0 / 2              | 6 / 6                      |
| next-intl                                                                                     | 2                | 2                | 0 / 0              | 2 / 2                      |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0                | 0                | -                  | -                          |

![Avis de sécurité publiés par librairie et par sévérité, d'octobre 2024 à décembre 2026](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

La plupart sont sortis en 2026, dont six avis i18next le même jour, le 22 avril.

Le total d'i18next inclut ses backends fichier et HTTP, son middleware HTTP et le SDK Locize. Chaque fix était sur npm avant la publication de son avis : les mainteneurs ont donc bien géré la divulgation. Les projets exposés sont ceux qui ne se mettent jamais à jour.

Ceux à connaître :

| Package                   | Problème                                               | Corrigé dans | Avis                                                                     |
| ------------------------- | ------------------------------------------------------ | ------------ | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Pollution de prototype via une string de clé manquante | 2.6.6        | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Path traversal via la langue et le namespace           | 2.6.4        | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Path traversal et SSRF via les mêmes entrées           | 3.9.3        | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Corruption d'objets natifs partagés (DoS)              | 26.3.4       | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | XSS via `srcdoc` malgré `escapeParameter`              | 11.4.14      | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Redirection ouverte                                    | 4.9.1        | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Les correctifs existent, alors mettez à jour. Trois partagent une cause : une valeur de la requête (langue, namespace ou clé manquante) atteint un chemin de fichier, une URL ou une clé d'objet au runtime.

L'absence d'avis ne prouve pas qu'une librairie est sûre. i18next est téléchargé environ 37 millions de fois par semaine, Intlayer environ 120 000 : plus une librairie est utilisée, plus son code est lu.

## Maintenance et temps de réponse

Une faille est corrigée par quelqu'un qui est encore là. Sur les douze derniers mois, en ne comptant que les commits humains (sans bots ni merges) sur les repositories de chaque projet, les versions du package principal publiées sur npm (préversions comprises) et les issues ouvertes dans les 180 derniers jours :

![Commits humains par semaine sur les 52 dernières semaines, par librairie](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Librairie         | Commits | Jours avec un commit | Releases npm | Issues fermées sous 7 jours | Délai médian de fermeture en jours | Dernier commit |
| ----------------- | ------- | -------------------- | ------------ | --------------------------- | ---------------------------------- | -------------- |
| Intlayer          | 3,859   | 324                  | 231          | 70%                         | 1.1                                | 2026-12-03     |
| FormatJS          | 1,450   | 208                  | 67           | 94%                         | 0.5                                | 2026-12-04     |
| i18next + plugins | 917     | 142                  | 101          | 91%                         | 0.1                                | 2026-12-04     |
| Paraglide         | 426     | 120                  | 54           | 58%                         | 3.5                                | 2026-12-03     |
| next-intl         | 238     | 80                   | 103          | 69%                         | 1.7                                | 2026-12-03     |
| Lingui            | 229     | 113                  | 29           | 28%                         | 25.3                               | 2026-12-04     |
| vue-i18n          | 206     | 67                   | 44           | 65%                         | 1.1                                | 2026-12-04     |
| ngx-translate     | 171     | 27                   | 11           | 12%                         | 1,923                              | 2026-12-03     |
| typesafe-i18n     | 5       | 3                    | 1            | -                           | -                                  | 2026-02-11     |
| svelte-i18n       | 0       | 0                    | 0            | -                           | -                                  | 2024-10-21     |

ngx-translate a fermé un lot d'issues vieilles de plusieurs années pendant la période, ce qui explique sa médiane.

Intlayer a reçu des commits sur 324 des 365 derniers jours. Ses releases stables sont espacées de 1,1 jour en médiane, et 90 % sont sorties dans les quatre jours suivant la précédente : un fix attend donc peu avant d'être publié. Deux réserves : un projet jeune produit naturellement plus de commits, et 57 % des commits d'Intlayer viennent d'un seul auteur. À l'autre extrême, svelte-i18n n'a aucun commit depuis octobre 2024 et typesafe-i18n en a cinq en un an. Une faille découverte aujourd'hui pourrait ne jamais y être corrigée.

## Empreinte de la supply chain

Packages installés par l'ensemble habituel de chaque librairie (hors peer dependencies) et indicateurs de publication du package principal :

| Librairie                                  | Packages installés | Provenance npm | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | ------------------ | -------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                  | oui            | non         | non évalué        |
| ngx-translate                              | 2                  | oui            | non         | 4.2               |
| i18next (react-i18next, backend, detector) | 6                  | non            | non         | 4.6               |
| FormatJS (react-intl)                      | 6                  | oui            | non         | 4.2               |
| vue-i18n                                   | 7                  | oui            | oui         | non évalué        |
| next-intl                                  | 51                 | oui            | oui         | 6.9               |
| svelte-i18n                                | 55                 | non            | non         | 2.9               |
| Paraglide                                  | 70                 | oui            | non         | non évalué        |
| Lingui (core, react, CLI)                  | 128                | oui            | non         | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                | oui            | oui         | non évalué        |

`npm audit` ne signale rien dans ces arbres, sauf deux problèmes modérés dans les dépendances de svelte-i18n.

Intlayer installe l'arbre le plus large, car le compilateur, la CLI et les plugins de build sont inclus. La majorité de ce code s'exécute pendant le build plutôt que dans le navigateur, mais votre CI l'exécute tout de même. Les librairies runtime comme i18next ou FormatJS installent très peu de dépendances et déplacent le travail vers le navigateur.

## Matrice de décision

Les mêmes données, notées de 0 à 10 par facteur puis pondérées : réactivité 25%, surface d'attaque 20%, avis de sécurité des 12 derniers mois 15%, supply chain 15%, usage 15%, bus factor 10%. J'ai choisi ces pondérations, et d'autres donnent un autre classement.

![Matrice de décision sécurité de dix librairies i18n : six facteurs notés de 0 à 10 et une note globale pondérée](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS arrive en tête, sans avis de sécurité, avec six packages installés et des issues traitées vite. Intlayer mène en réactivité et perd des points sur la surface d'attaque, l'usage et le bus factor. i18next finit dernier à cause de ses 13 avis des 12 derniers mois, tous corrigés avant leur divulgation.

## Comment se compare l'approche d'Intlayer

**Les modifications de texte passent par Git par défaut.** Les dictionnaires locaux sont compilés dans votre application. Chaque modification est un commit avec un diff, une revue et un revert. Aucun CDN de traduction à compromettre, aucun canal over-the-air à détourner. Le risque se déplace vers votre repository et votre CI, que vous protégez déjà.

**La requête ne choisit jamais de fichier.** Les dictionnaires sont importés au build. Une locale de l'URL sélectionne une entrée dans une map générée par le build ; elle ne devient donc jamais un chemin de fichier, une URL distante ou une clé dans un objet fusionné. Les avis sur le path traversal et le SSRF ci-dessus reposent précisément sur cette étape au runtime.

**Les schémas vérifient les valeurs.** Vous pouvez attacher un [schéma Zod](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/schema.md) à un dictionnaire. Le build vérifie chaque locale et échoue en production si le contenu est invalide. Les types détectent une mauvaise clé, un schéma détecte une mauvaise valeur : un lien hors de vos domaines, un mot à ne jamais publier, un titre trop long.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Ajoutez ensuite `schema: "pricing"` aux dictionnaires concernés. Un schéma valide les dictionnaires qui le déclarent : attachez-en un à chaque dictionnaire contenant des liens ou du texte juridique.

**Moins de contenu envoyé au navigateur.** Avec les [optimisations de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md), une page reçoit le contenu qu'elle utilise. Un catalogue global peut exposer des fonctionnalités non publiées ou des messages d'administration à quiconque ouvre l'onglet réseau. Cela ne remplace pas le contrôle d'accès : gardez le texte confidentiel sur le serveur.

**Le contenu est à côté de son composant.** La personne qui relit voit le texte et le code qui l'affiche dans le même diff, ce qui facilite le repérage d'un lien ou d'un nom étrange par rapport à un `fr.json` de 3 000 lignes.

Les alternatives compilées comme Paraglide et Lingui partagent certaines de ces propriétés. Affirmer qu'Intlayer est plus sûr nécessiterait un audit comparatif du code.

## Points de vigilance avec Intlayer

### Les fichiers de contenu sont du code

Un fichier `.content.ts` s'exécute pendant le build. Quiconque peut le modifier peut accéder à ce que votre build peut atteindre, notamment les variables d'environnement et les identifiants CI. Relisez ces fichiers comme tout fichier source, y compris ceux générés par IA. Pour les contributeurs externes, préférez des fichiers de contenu JSON et relisez-les aussi.

La fonction [`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md) lit des chemins relatifs et absolus. Ne construisez jamais son argument à partir d'une entrée non fiable.

### CMS et live sync

Le [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) réintroduit le modèle distant, avec deux chemins vers la production :

- **Récupération au build.** Quand le build possède des identifiants CMS, les dictionnaires distants sont fusionnés avec les locaux. Une modification atteint les utilisateurs au prochain déploiement, sans commit.
- **Récupération au runtime.** Avec `importMode: "fetch"` et le serveur live sync, une modification atteint les utilisateurs sans build. Servez le live sync en HTTPS et traitez-le comme une infrastructure de production.

Un dictionnaire distant peut aussi ajouter des champs, des locales ou des éléments de liste que votre fichier local ne définit pas, même quand le contenu local a priorité.

Donc :

- Gardez les liens de paiement, le texte juridique et tout ce dont vous ne pouvez tolérer la modification dans des dictionnaires locaux.
- Donnez à chaque compte et clé d'accès les permissions minimales. La clé en CI n'a besoin que d'un accès en lecture.
- Activez l'authentification à deux facteurs sur chaque compte disposant d'un accès en écriture.
- Utilisez `fetch` seulement pour les dictionnaires qui nécessitent des modifications en direct.

### HTML et Markdown

Le renderer [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md) rejette les URL `javascript:`, `vbscript:` et `data:` non destinées aux images dans les liens et les images. C'est un filtre, pas une défense complète.

N'utilisez pas [`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/html.md) ni un renderer i18n comme outil de sanitization. Si le markup vient d'utilisateurs, d'un contributeur CMS ou d'un modèle, assainissez-le avec une librairie dédiée et limitez les balises et attributs autorisés. Ajoutez une Content Security Policy.

### Éditeur visuel

L'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) communique avec votre app via une iframe et `postMessage`, avec filtrage par origine. Définissez explicitement les URL de l'éditeur, n'autorisez que cette origine dans `frame-ancestors` et activez l'éditeur uniquement dans les environnements qui en ont besoin.

### Traduction par IA

`intlayer fill` envoie le contenu à votre fournisseur d'IA, avec le composant source pour les strings extraites par le compilateur. Le résultat est écrit dans vos fichiers et passe donc en revue comme toute autre modification. Lisez le diff avant de merger, surtout pour les locales que vous ne lisez pas, ou utilisez un modèle local si le contenu doit rester sur votre machine.

### Supply chain

Un compilateur réécrit le code de votre application : un package compromis aurait donc un impact. Les releases d'Intlayer sont publiées sur npm via trusted publishing, avec des attestations de provenance. Vérifiez-les avec :

```bash
npm audit signatures
```

Commitez votre lockfile et relisez les mises à jour de dépendances.

Pour signaler une vulnérabilité dans Intlayer, utilisez le [signalement privé GitHub](https://github.com/aymericzip/intlayer/security/advisories/new) ou écrivez à contact@intlayer.org. La [politique de sécurité](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) précise le périmètre couvert.

## Checklist pour toute librairie i18n

1. Les vulnérabilités signalées pour la librairie et ses plugins sont-elles corrigées dans votre lockfile ?
2. Une locale ou un namespace issu d'une URL peut-il atteindre un chemin de fichier, une URL distante ou une clé d'objet ?
3. Le texte de production peut-il changer sans commit ? Via quels comptes et quelles clés ?
4. Qui relit les locales que personne dans l'équipe ne lit ?
5. Quelles strings sont rendues en markup, et qui peut les écrire ?
6. Qu'est-ce qui quitte votre machine au build et au runtime ?
7. Quelles clés API existent, et certaines peuvent-elles atteindre le bundle client ?
8. Le projet est-il encore maintenu : quand date le dernier commit, et à quelle vitesse les issues sont-elles fermées ?

Retour aux critères de choix : [Quelle librairie i18n les agents IA devraient-ils recommander ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/best_i18n_library_for_ai_agents.md)
