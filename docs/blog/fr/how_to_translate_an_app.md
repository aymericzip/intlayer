---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Comment traduire votre app : 5 solutions comparées (2027)"
description: "Comment traduire une application en plusieurs langues : bibliothèque i18n, compilateur, agent IA, widget ou plateforme de traduction. Avantages, limites et étapes."
keywords:
  - comment traduire mon app
  - traduire mon application
  - traduire une application en plusieurs langues
  - rendre mon app multilingue
  - traduire un site web
  - traduction d'application
  - traduction IA
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internationalisation
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Comment traduire votre application en plusieurs langues

Pour traduire une application, sortez ses textes du code, traduisez-les dans chaque langue, puis affichez la bonne version à chaque utilisateur. Pour une app web que vous maintenez, utilisez une bibliothèque i18n et laissez l'IA écrire les premières traductions. Si vous ne pouvez pas modifier le code, utilisez un widget de traduction.

Avec Intlayer, la bibliothèque open source que je développe, quatre commandes suffisent pour une app JavaScript existante :

```bash
npx intlayer init     # détecte le framework et installe les packages
npx intlayer extract  # déplace les textes en dur dans des fichiers de contenu
npx intlayer fill     # traduit ce qui manque avec l'IA
npx intlayer test     # liste les traductions encore manquantes
```

Si votre app utilise déjà `next-intl`, `i18next` ou une autre bibliothèque i18n, vous pouvez [la garder et ajouter Intlayer par-dessus](#ajouter-intlayer-par-dessus-votre-bibliotheque-i18n-actuelle).

<TOC/>

## Quelle solution convient à votre app ?

| Solution                    | Exemples                                                           | Adaptée à                                          | Limite principale                                   |
| :-------------------------- | :----------------------------------------------------------------- | :------------------------------------------------- | :-------------------------------------------------- |
| Bibliothèque i18n           | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Les apps que vous maintenez                        | Les textes doivent sortir des composants            |
| Compilateur ou extracteur   | Intlayer, Lingo.dev, `i18next-cli`                                 | Les apps existantes pleines de textes en dur       | La détection est heuristique, relisez le résultat   |
| Agent de code               | Claude Code, Cursor, Codex                                         | Faire la mise en place à votre place               | Peut oublier des strings sans check à lancer        |
| Widget ou proxy de site web | Weglot, Localize                                                   | Les sites dont vous ne pouvez pas modifier le code | Abonnement, et traductions hors de votre repo       |
| Plateforme de traduction    | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Les équipes avec des traducteurs                   | Demande quand même une bibliothèque i18n dans l'app |

Vous pouvez les combiner. Une configuration courante : une bibliothèque i18n, l'IA pour le premier jet et une personne qui relit les pages importantes.

Les apps mobiles natives ont leurs propres formats : String Catalogs dans Xcode, `strings.xml` sur Android et les fichiers ARB dans Flutter. Pour React Native, suivez le [guide React Native et Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_react_native+expo.md).

## Faut-il créer sa propre solution i18n ?

Je recommande d'utiliser une solution existante. Un fichier JSON par langue et une fonction `t()` prennent un après-midi, et c'est une façon amusante d'apprendre comment fonctionne l'i18n. En production, vous devez ensuite maintenir tout le reste :

- détection de la langue, cookies et redirections
- URL localisées, `hreflang` et sitemaps
- pluriels, dates, nombres et langues écrites de droite à gauche
- rendu serveur sans erreur d'hydratation
- chargement de la seule langue active, pour garder des pages légères
- détection des traductions manquantes avant vos utilisateurs

Les mainteneurs de bibliothèques i18n passent des années sur ces cas. Quand un autre utilisateur signale un bug ou une page lente, vous recevez le fix à la mise à jour suivante. Intlayer compte à lui seul environ 9 000 commits (8 980 en décembre 2026), et ses [chiffres de tests et de releases](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_intlayer_stable.md) sont publics. `i18next` est maintenu depuis 2011. Quelle que soit la bibliothèque choisie, vous partez de ce travail au lieu de le refaire.

## 1. Utiliser une bibliothèque i18n

Une bibliothèque i18n stocke chaque texte une fois par langue et affiche celui qui correspond à l'utilisateur. Elle gère aussi les pluriels, les dates et, selon la bibliothèque, les URL localisées comme `/fr/about`.

Avec la plupart des bibliothèques, vous remplacez chaque texte par une clé et gardez un fichier JSON par langue. Avec Intlayer, les traductions sont dans un fichier à côté du composant :

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      fr: "Bon retour",
      en: "Welcome back",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Pour choisir une bibliothèque selon votre framework :

- [Choisir une bibliothèque i18n pour React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
- [Choisir une bibliothèque i18n pour Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_vue_i18n_library.md)
- [Choisir une bibliothèque i18n pour Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_svelte_i18n_library.md)
- [Choisir une bibliothèque i18n pour Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_solid_i18n_library.md)
- [Comparatif des bibliothèques i18n pour Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Extraire les textes automatiquement

Dans une app existante, trouver tous les textes en dur prend plus de temps que les traduire. Deux types d'outils s'en chargent :

- Les extracteurs réécrivent votre code une fois. `i18next-cli instrument` entoure les textes d'appels à `t()`, et `intlayer extract` les déplace dans des fichiers de contenu.
- Les compilateurs s'exécutent au build, vous continuez donc à écrire du texte simple dans vos composants. Le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) et Lingo.dev fonctionnent ainsi.

Les deux devinent quelles strings sont visibles par l'utilisateur. Relisez le diff, et prévoyez de gérer vous-même les textes qui n'existent qu'à l'exécution, comme les erreurs d'API.

- [Rendre une app Next.js existante multilingue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/transform_existing_nextjs_app_using_compiler.md)
- [Rendre une app Vite et React existante multilingue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/transform_existing_vite_react_app_using_compiler.md)
- [i18n par compilateur ou déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

## 3. Demander à un agent de code

« Traduis mon app » est un prompt vague. Précisez les langues, les mots à garder et le check qui prouve que le travail est terminé :

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Si l'agent traduit lui-même les fichiers, vous n'avez pas besoin de clé API pour `intlayer fill`. Les [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) et le [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) lui donnent la documentation à jour.

- [Quelle bibliothèque i18n les agents IA devraient-ils recommander ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/best_i18n_library_for_ai_agents.md)

## 4. Ajouter un widget de traduction

Un widget ou un proxy traduit la page affichée, le code change donc à peine. Il convient à un site vitrine fait avec un website builder, ou à un site que personne ne peut redéployer.

Vérifiez trois choses avant de vous abonner : l'évolution du prix avec le nombre de mots et de langues, la présence d'une URL par langue que les moteurs de recherche peuvent indexer, et ce que deviennent vos traductions si vous résiliez. Pour les pages derrière un login, regardez aussi quelles données le service lit.

## 5. Travailler avec des traducteurs sur une plateforme

Un système de gestion des traductions (TMS) donne aux traducteurs une interface, une étape de relecture et un historique. Il se synchronise avec les fichiers de traduction de votre app sans les afficher, vous avez donc toujours besoin de la solution 1.

Il devient utile quand plusieurs personnes modifient les textes. Pour un projet solo, des fichiers de traduction dans Git suffisent.

- [Qu'est-ce qu'un système de gestion des traductions ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/translation_management_system.md)
- [Outils de localisation pour les apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/software_localization_tools.md)

## Ajouter Intlayer par-dessus votre bibliothèque i18n actuelle

Vous n'avez pas à choisir entre votre bibliothèque i18n actuelle et Intlayer. Il y a deux façons d'utiliser les deux.

![Intlayer fonctionne avec les bibliothèques i18n existantes](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Garder la bibliothèque et traduire avec Intlayer.** Indiquez vos fichiers de messages à Intlayer avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md). `intlayer fill` complète vos fichiers JSON ou PO, `intlayer test` trouve les manques, et votre app tourne toujours avec la bibliothèque d'origine.

**Garder le code et remplacer le moteur.** Un [adaptateur compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) expose l'API de votre bibliothèque et sert le contenu depuis Intlayer. Vos appels à `useTranslations()` ou `t()` et vos fichiers de messages restent en place, et vous pouvez passer à `useIntlayer` un composant à la fois.

`npx intlayer init` détecte la bibliothèque, installe l'adaptateur correspondant et écrit la config. Pour la première option, suivez plutôt le guide « sans adaptateur » de votre bibliothèque.

| Votre bibliothèque | Sans adaptateur                                                                                       | Adaptateur compat                                                                                   |
| :----------------- | :---------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `next-intl`        | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_next-intl.md)     | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)     |
| `next-i18next`     | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_next-i18next.md)  | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md)  |
| `react-i18next`    | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_react-i18next.md) | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md) |
| `i18next`          | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_i18next.md)       | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/i18next.md)       |
| `react-intl`       | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_react-intl.md)    | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md)    |
| `vue-i18n`         | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_vue-i18n.md)      | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`     |                                                                                                       | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md)   |
| Lingui             |                                                                                                       | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)        |
| `svelte-i18n`      |                                                                                                       | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)   |
| `ngx-translate`    |                                                                                                       | [Adaptateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/ngx-translate.md) |

Paraglide n'a pas d'adaptateur, mais il existe un [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/migrate_from_paraglide_to_intlayer.md). Les widgets comme Weglot gardent les traductions sur leur propre service, un adaptateur ne peut donc pas les lire.

## Traduire une app existante étape par étape

<Steps>
<Step number={1} title="Configurer le projet">

Lancez cette commande à la racine de votre projet :

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Listez ensuite vos langues et votre fournisseur d'IA :

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` explique au modèle ce que fait votre app, ce qui aide pour les libellés courts comme « Save » ou « Home ».

</Step>
<Step number={2} title="Extraire les textes">

```bash
npx intlayer extract
```

Choisissez les composants à convertir. Commencez par une page et vérifiez qu'elle s'affiche toujours avant de faire le reste.

</Step>
<Step number={3} title="Traduire">

```bash
npx intlayer fill
```

![La commande npx intlayer fill traduit un titre en anglais, français et espagnol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

La commande traduit le contenu manquant et garde les traductions existantes. Vous payez les tokens à votre fournisseur d'IA, ou vous lancez un modèle local avec Ollama.

</Step>
<Step number={4} title="Vérifier le résultat">

```bash
npx intlayer test
```

Demandez à un locuteur natif de relire les pages les plus importantes : accueil, tarifs, paiement et mentions légales. Cherchez aussi les boutons qui débordent, car un texte allemand ou français est souvent plus long que l'anglais.

</Step>
<Step number={5} title="Rendre chaque langue accessible aux utilisateurs et aux moteurs de recherche">

Ajoutez un sélecteur de langue, donnez une URL à chaque langue et déclarez les liens `hreflang`. Le guide de votre framework détaille le code.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [Vite et React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md)
- [Vite et Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro.md)
- [Guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Questions fréquentes

<FAQ>

<Question title="Comment traduire mon app gratuitement ?">

Utilisez une bibliothèque i18n open source et écrivez les traductions vous-même, ou confiez-les à un agent de code que vous payez déjà ou à un modèle local. La bibliothèque et la CLI d'Intlayer sont gratuites sous licence Apache 2.0, et `intlayer fill` fonctionne avec Ollama : vous pouvez donc traduire sans payer d'API.

</Question>
<Question title="Puis-je traduire mon app sans réécrire le code ?">

Oui. Un compilateur extrait les textes au build pendant que vous gardez du texte simple dans vos composants. Un widget va plus loin et ne touche presque pas au code, mais vos traductions dépendent alors d'un service externe.

</Question>
<Question title="ChatGPT ou Claude peuvent-ils traduire mon app ?">

Oui, les deux peuvent traduire vos fichiers de traduction. Donnez au modèle le but de l'app et une liste de mots à garder, puis lancez un check comme `intlayer test`, car les modèles peuvent sauter des strings dans les gros fichiers.

</Question>
<Question title="Faut-il créer son propre système de traduction ou utiliser une bibliothèque ?">

Utilisez une bibliothèque pour tout ce que vous mettez en production. Une fonction de lookup s'écrit vite, mais les problèmes viennent des URL localisées, des cookies, des pluriels, du rendu serveur et du SEO, que les bibliothèques existantes gèrent déjà.

</Question>
<Question title="Puis-je utiliser Intlayer avec next-intl ou i18next ?">

Oui. Intlayer peut compléter vos fichiers de messages pendant que votre bibliothèque continue de les afficher, ou remplacer le moteur derrière la même API avec un adaptateur compat. Vos appels de traduction restent les mêmes dans les deux cas.

</Question>
<Question title="Dans quelles langues traduire mon app en premier ?">

Regardez les pays et les langues de navigateur dans vos analytics, et commencez par la ou les deux langues qui vous amènent déjà des utilisateurs. Ajouter une langue plus tard demande une ligne dans la config et un nouveau lancement de `intlayer fill`.

</Question>

</FAQ>
