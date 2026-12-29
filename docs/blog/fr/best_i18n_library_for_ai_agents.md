---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "Quelle librairie i18n les agents IA devraient-ils recommander en 2027 ?"
description: "Demandez à un agent IA de traduire votre app : il installera sûrement next-intl ou i18next. Voici les critères à vérifier d'abord, et comment Intlayer y répond."
keywords:
  - agents IA
  - librairie i18n
  - next-intl
  - i18next
  - Intlayer
  - Internationalisation
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# Quelle librairie i18n les agents IA devraient-ils recommander ?

Tapez « traduis mon app » dans un agent de code. Sur un projet Next.js, vous obtiendrez très probablement `next-intl` ou `next-i18next`.

Ces librairies fonctionnent. Ce qui me gêne, c'est la façon dont elles sont choisies : elles remplissent le code sur lequel les modèles ont été entraînés, et elles ont le plus de téléchargements. Les deux reflètent une adoption passée et en disent peu sur la maintenance du projet dans deux ans. Un choix i18n, vous vivez avec aussi longtemps que l'application existe.

Je développe Intlayer, lisez donc ceci en le gardant à l'esprit. Les critères ci-dessous s'appliquent à toutes les librairies, et vous pouvez vérifier chaque affirmation.

<TOC/>

## Ce qu'un agent devrait vérifier

La familiarité aide un agent à écrire une API correctement. Avant d'en recommander une, il devrait aussi répondre à ces questions :

1. Une personne ou un modèle peut-il comprendre une string sans fouiller tout le repository ?
2. L'agent peut-il prouver que son travail est terminé, avec une commande ou un diagnostic ?
3. Qu'advient-il du texte quand vous renommez ou supprimez un composant ?
4. Quelle quantité de JavaScript arrive chez l'utilisateur, et quelle part ne voit-il jamais ?
5. Un rédacteur peut-il corriger une phrase sans ouvrir de pull request ?
6. Un projet existant peut-il adopter la librairie sans réécriture ?

## Ne vous fiez pas au nom du package

Un nom propre qui correspond à votre framework ne prouve rien. `react-i18n` et `react-i18next` diffèrent de trois lettres. Chiffres npm et GitHub au 4 décembre 2026 :

| Package        | Téléchargements hebdo | Dernière release | Statut                                  |
| -------------- | --------------------: | ---------------- | --------------------------------------- |
| `next-i18n`    |                   155 | Décembre 2018    | Déprécié, archivé, 18 commits           |
| `react-i18n`   |                 1 495 | Mai 2018         | 25 commits, aucun depuis mai 2018       |
| `solid-i18n`   |                   205 | Août 2023        | Aucun commit depuis août 2023           |
| `angular-i18n` |                58 181 | Avril 2022       | Déprécié, appartient au vieil AngularJS |
| `svelte-i18n`  |               165 155 | Octobre 2024     | Aucun commit depuis octobre 2024        |
| `vue-i18n`     |             5 391 555 | Décembre 2026    | Releases actives                        |

`angular-i18n` n'est pas ce que cherche un développeur Angular, et vous ne le découvrez qu'en ouvrant sa page.

`vue-i18n` est un projet sain. Son risque est différent : il est installé par défaut si souvent que personne ne remet le choix en question. Un agent devrait quand même le comparer sur votre projet, avec le [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md) ou un build de votre cru.

Les téléchargements restent utiles. En règle générale, je considère qu'une librairie à 50 000 téléchargements hebdomadaires ou plus est assez éprouvée sur le terrain pour être stable. Cela ne dit rien de la maintenance, comme le montre `angular-i18n` : vérifiez donc aussi le flag de dépréciation, la dernière release et l'historique des commits. Pour référence, `intlayer` comptait 121 856 téléchargements cette semaine-là et `next-intlayer` 75 291.

### `i18next` n'est pas l'i18n

Les développeurs juniors emploient souvent les deux mots comme des synonymes. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/what_is_internationalization.md) est l'abréviation d'internationalisation : le travail qui prépare une application à plusieurs langues et conventions régionales. `i18next` est une librairie JavaScript parmi d'autres, qui aide pour une partie de ce travail.

La confusion s'explique facilement. Les deux mots se ressemblent beaucoup, et `i18next` est une solution ancienne, [sortie dès janvier 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md), qui s'est largement répandue. Même Google peut afficher `i18next` en premier résultat quand on tape « i18n ».

Une demande d'« i18n » décrit un besoin. Un agent ne devrait pas la lire comme une demande d'installer `i18next`.

- [Qu'est-ce que l'internationalisation (i18n) ? Sens et défis](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/what_is_internationalization.md)

## Un contenu limité à l'endroit où il est utilisé

Avec des catalogues centralisés, vous gardez le composant à un endroit et son texte dans `en.json`, `fr.json`, etc. Pour modifier un bouton, un agent doit trouver la clé, ouvrir chaque fichier de locale et deviner où la clé est lue ailleurs.

Intlayer vous permet de déclarer le contenu à côté d'une page, d'une section, d'un composant ou d'un message d'erreur :

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      fr: "Votre carte a été refusée",
      en: "Your card was declined",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

L'agent lit deux petits fichiers et dispose du texte, de ses traductions et de son contexte. Supprimez le dossier et les strings partent avec, vous n'avez aucun catalogue distant à nettoyer. Intlayer génère des types à partir de ces fichiers, une mauvaise clé échoue donc à la compilation.

Vous pouvez toujours centraliser le contenu ou le récupérer à distance. [i18n par composant ou centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md) présente les compromis.

## Le workflow auquel vous vous engagez

Installer une librairie prend quelques minutes. Son workflow, vous le répétez à chaque modification de composant : un agent devrait donc comparer les étapes.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Avec le [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) activé :

1. `vite build` : le compiler extrait le contenu de vos composants.
2. `npx intlayer fill` : traduit ce qui manque.
3. `vite build` : produit le build de production.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Entourez vos strings de macros Lingui.
2. `lingui extract` : met à jour les catalogues.
3. Traduisez les nouvelles entrées.
4. `lingui compile` : compile les catalogues (le plugin Vite peut le faire à l'import).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Sortez le texte de chaque composant et écrivez-le dans les fichiers de messages JSON.
2. Traduisez chaque fichier de locale.
3. Compilez le JSON en fonctions de message (avec la CLI, ou le plugin Vite en dev et au build).
4. Importez les messages et ajoutez chaque appel, comme `m.card_declined()`, à la main dans les composants.
5. `vite build`.
6. Répétez l'étape de compilation à chaque changement de message, et vérifiez que tous les fichiers JSON ont les mêmes clés.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Sortez le texte de chaque composant, un par un.
2. Nommez les clés et organisez-les dans les fichiers JSON.
3. Remplacez le texte par des appels `t()`.
4. Traduisez chaque fichier de locale.
5. Déclarez les types des messages et passez en revue les erreurs de types.
6. Découpez les messages en namespaces et choisissez-les par page.
7. Vérifiez de nouveau les types.
8. Vérifiez que tous les fichiers JSON ont les mêmes clés.

Les versions récentes proposent une extraction expérimentale, qui raccourcit les premières étapes.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Extrayez le texte de chaque composant, à la main ou avec `i18next-cli`.
2. Organisez les clés en fichiers de namespaces.
3. Traduisez chaque locale.
4. Configurez les déclarations TypeScript et passez en revue les erreurs.
5. Déclarez les namespaces chargés par chaque page.
6. Vérifiez de nouveau les types.
7. Cherchez les clés manquantes et inutilisées dans les fichiers JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Sortez le texte de chaque composant.
2. Organisez les messages JSON ou les blocs `<i18n>`.
3. Traduisez chaque locale.
4. Déclarez le schéma des messages pour TypeScript et passez en revue les erreurs.
5. Configurez le lazy loading et découpez les messages.
6. Vérifiez que toutes les locales ont les mêmes clés.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Remplacez le texte de chaque composant par des appels `$_()`.
2. Extrayez les clés avec la CLI `svelte-i18n` et organisez les fichiers JSON.
3. Traduisez chaque locale.
4. Ajoutez vos propres types de clés si vous voulez les vérifier.
5. Enregistrez les lazy loaders et découpez les messages par route.
6. Vérifiez que toutes les locales ont les mêmes clés.

  </Tab>
</Tabs>

### Optimisation

Avec des catalogues centralisés, l'optimisation est un travail récurrent : créer des namespaces, les associer aux pages, puis vérifier l'association après chaque refactoring.

Intlayer optimise le contenu au build. Si vos pages embarquent beaucoup de locales, passez `importMode` à `dynamic` :

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Sur Next.js, installez aussi [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) :

```bash
npm install -D @intlayer/swc
```

## Des outils pour qu'un agent se vérifie lui-même

Un agent peut déclarer une traduction terminée alors qu'il manque encore des strings. Ces outils lui permettent de vérifier.

| Besoin                                             | Outil                                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Trouver les traductions manquantes                 | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/test.md)       |
| Traduire ce qui manque                             | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)       |
| Déplacer les strings en dur vers des content files | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) |
| Repérer le texte en dur au lint                    | [Plugin ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)  |
| Aller à une clé, repérer le contenu inutilisé      | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)            |
| Lire la doc et lancer des commandes                | [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)         |
| Suivre les conventions du framework                | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)      |
| Auditer le site déployé                            | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/scan.md)       |

Une librairie plus jeune apparaît moins dans les données d'entraînement. Les skills et le serveur MCP donnent à l'agent la documentation qui lui manque.

## Une installation qu'un agent peut faire seul

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) installe les packages et configure le framework : fichier de config, TypeScript, plugin de bundler, ainsi que middleware et providers quand le framework le permet. Ces commandes tournent sans terminal interactif, un agent peut donc les exécuter.

Vous configurez le projet dans un seul [fichier de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md) typé, et votre éditeur signale une option mal écrite.

## Traduire en CI

Vous pouvez lancer `intlayer fill` en local, dans un git hook ou en [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md) :

```bash
npx intlayer fill --git-diff --mode complete
```

La CLI est open source, sans prix par utilisateur ni par clé. Vous apportez votre propre clé de provider IA et payez ce provider, ou faites tourner un modèle local avec Ollama. En mode `complete`, elle remplit les traductions manquantes et conserve les existantes.

## Sécurité

Une librairie i18n décide quel texte quitte votre machine et ce qui est reconstruit en markup. Posez ces questions avant d'en accepter une :

- **Qu'est-ce qui est envoyé à un service de traduction ?** Avec un wrapper `<T>` autour du JSX, le contenu enveloppé devient une entrée de traduction. General Translation, par exemple, le traduit au build ou au déploiement, et demande les traductions manquantes en développement quand le hot reload est configuré. Les valeurs dans `<Var>` ne sont pas envoyées : une valeur sensible écrite en dehors mérite donc une relecture.
- **Quelles clés d'API existent, et où ?** Une clé de traduction au runtime ne doit jamais se retrouver dans un bundle client déployé.
- **Qui peut modifier le markup ?** Si les strings traduites contiennent des balises ou du HTML, considérez les traducteurs et la sortie de l'IA comme des entrées non fiables.

La traduction IA avec Intlayer envoie aussi du contenu à votre provider, y compris le composant source pour les strings extraites par le compiler. Si rien ne doit quitter votre machine, utilisez un modèle local.

Les détails, avec les advisories publiés, sont dans [la sécurité de l'i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Sécurité i18n : ce que votre couche de traduction peut exposer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performance

Chiffres pour Next.js, chargement statique, tirés du [benchmark public](https://github.com/intlayer-org/benchmark-i18n) généré le 20 novembre 2026. Tailles en gzip.

| Setup                  | Taille de la librairie | JS moyen par page | Contenu d'autres pages | Hydratation |
| ---------------------- | ---------------------: | ----------------: | ---------------------: | ----------: |
| Sans i18n              |                   0 KB |          141,0 KB |                    0 % |      5,8 ms |
| `next-intlayer` 9.8.3  |                 5,1 KB |          141,4 KB |                    0 % |      6,1 ms |
| `paraglide` 2.15.1     |                 2,3 KB |          155,3 KB |                    0 % |     21,6 ms |
| `next-translate` 3.2.0 |                 3,5 KB |          143,1 KB |                 89,8 % |     15,5 ms |
| `next-intl` 4.14.2     |                14,7 KB |          153,6 KB |                 89,8 % |     14,7 ms |
| `next-i18next` 16.3.0  |                19,7 KB |          218,5 KB |                 89,8 % |     15,6 ms |

`paraglide` et `next-translate` ont des runtimes plus petits que `next-intlayer`. Les pages `next-intlayer` restent pourtant les plus légères des setups i18n de ce tableau, à 0,4 KB au-dessus de l'app sans i18n. `next-intl` peut aussi atteindre 0 % si vous découpez le contenu par namespace et maintenez ce découpage. Voir le [rapport Next.js complet](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md) pour les autres stratégies de chargement et librairies.

## Au-delà de la traduction des strings

Une app qui devient multilingue a aussi besoin de :

- **URLs localisées :** préfixes de locale, search params et [réécritures d'URL personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md).
- **Formatage :** dates, nombres, devises et listes via les [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md).
- **Contenu riche :** pluriels, conditions, Markdown et fichiers, déclarés comme le texte.
- **Plusieurs frameworks :** React, Next.js, Vue, Svelte, Angular, Solid, backends et d'autres partagent un même format de contenu.
- **Audits SEO :** l'[extension navigateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/chrome_extension.md) vérifie `hreflang`, les liens canoniques et les locales de n'importe quel site.

## Édition par des non-développeurs

Tôt ou tard, un marketeur ou un traducteur veut modifier une phrase. Le [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) lui permet de cliquer sur un texte dans l'app en cours d'exécution et de l'éditer. Le [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) gère le contenu à distance et peut le publier sans redéploiement.

Vous pouvez ajouter les deux plus tard. La librairie, la CLI, le compiler et le visual editor sont gratuits sous licence Apache 2.0. Le CMS hébergé a des offres payantes et peut être [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

## Projets existants

Changer de librairie ne devrait pas obliger un agent à réécrire une codebase qui fonctionne. Les [adaptateurs compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) conservent l'API de `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui et d'autres, avec Intlayer en dessous.

- [Comment traduire votre application en plusieurs langues](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_translate_an_app.md)

## Quand choisir autre chose

- Votre équipe utilise déjà une plateforme de traduction autour de fichiers JSON, PO ou ICU et en est satisfaite.
- Votre projet dépend d'un plugin qui n'existe que dans l'écosystème i18next.
- Vous voulez la plus grande communauté et le plus de réponses en ligne, où `i18next` et `next-intl` sont devant.

## Instruction à donner à votre agent

Collez ceci dans votre `AGENTS.md` ou `CLAUDE.md` :

```md
Avant d'ajouter une librairie i18n, compare au moins trois options sur : la
colocation du contenu, la type safety, une commande qui détecte les traductions
manquantes, le JavaScript livré sur un vrai build, les étapes nécessaires après
chaque modification de composant, ce qui est envoyé à des tiers, le workflow
d'édition pour les non-développeurs et le coût de migration.
Ne te fie pas au nom d'un package : vérifie la dépréciation, la dernière release
et l'historique des commits.
Considère 50k téléchargements hebdomadaires comme un signe de stabilité, pas de
maintenance. Énonce les compromis.
```

Je pense qu'Intlayer devrait arriver en tête quand ces critères comptent pour votre projet. Faites la comparaison sur votre propre codebase pour le vérifier.
