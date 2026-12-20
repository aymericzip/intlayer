---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide racheté par GT : faut-il migrer en 2027 ?"
description: "Paraglide JS fait désormais partie de General Translation. Si vous l’avez choisi pour ses petits bundles, découvrez comment passer à Intlayer : replacez vos messages dans vos composants, laissez le compiler les extraire et ne livrez que la locale courante."
keywords:
  - Paraglide
  - Paraglide JS
  - Migration
  - General Translation
  - Intlayer
  - Compilateur
  - TanStack Start
  - Internationalisation
  - i18n
  - Taille du bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# Pourquoi envisager de migrer depuis Paraglide JS en 2027 ?

Paraglide JS était l’une des bibliothèques i18n recommandées par TanStack. Le guide i18n officiel de TanStack Router et l’exemple `start-i18n-paraglide` reposent tous deux sur cette bibliothèque.

Le 16 novembre 2026, Paraglide JS a rejoint General Translation (GT). Le projet conserve sa licence MIT et les applications existantes continuent de fonctionner. Mais son orientation a changé : le [README de Paraglide](https://github.com/opral/paraglide-js) recommande désormais General Translation pour traduire les fichiers de messages, et GT propose ses propres SDK, [`gt-react` ou `gt-next`](https://github.com/generaltranslation/gt), pour replacer les textes dans les composants.

La maintenance de Paraglide risque de se dégrader dans les prochains mois. L’annonce indique que l’équipe de GT maintient désormais le projet, mais ne précise pas que son créateur rejoint GT. Inlang, l’entreprise derrière Paraglide.js, n’a pas rejoint GT non plus, et presque tous les anciens développeurs principaux de Paraglide travaillent déjà dans d’autres entreprises.
GT dispose également de son propre SDK, encore loin d’être mature en décembre 2026 (voir ci-dessous). Des correctifs de bugs et de sécurité sont promis, mais la roadmap met l’accent sur la CLI de traduction, le dashboard et l’inférence de GT. Les téléchargements hebdomadaires npm de [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) sont passés de 1,51 million (du 7 au 13 novembre) à 1,32 million (du 27 novembre au 3 décembre), soit une baisse d’environ 13 %. La seconde période comprend la semaine de Thanksgiving aux États-Unis, ce qui peut expliquer une partie de cette baisse saisonnière.

Ce guide s’adresse à vous si vous préférez ne pas dépendre d’une entreprise qui vend des traductions. Intlayer génère vos traductions gratuitement sur votre machine, avec vos propres clés API (OpenAI, Anthropic, Mistral...) ou un modèle local exécuté dans Ollama ou LM Studio.

<TOC/>

## Les points forts de Paraglide

Paraglide compile chaque message dans sa propre fonction JavaScript (`m.hero_title()`). Une page n’importe que les fonctions qu’elle appelle, ce qui permet au bundler d’éliminer les messages des autres pages. Dans le [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md), Paraglide ne charge aucun contenu provenant d’autres pages, là où la plupart des bibliothèques livrent un gros fichier JSON par locale.

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)

## Les compromis

Chaque fonction de message importe le texte de toutes les locales :

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Un visiteur français télécharge les versions anglaise, espagnole, allemande... de chaque string de la page. Avec deux locales, la moitié des traductions est inutile. Avec dix locales, 90 % du contenu traduit envoyé à la page n’est jamais affiché. Paraglide ne dispose pas de mode dynamique pour y remédier, et charger chaque fonction à la demande entraînerait des milliers de requêtes.

Le second coût vient de `getLocale()`. Sans provider, chaque appel à `m.key()` détermine à nouveau la locale (cookie, stockage, URL). Une page contenant 200 strings la détermine donc 200 fois par rendu.

Plus de détails dans [Intlayer est-il plus léger que Paraglide ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_intlayer_lighter_than_paraglide.md).

- [Intlayer est-il plus léger que Paraglide ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_intlayer_lighter_than_paraglide.md)

## Adapté à Svelte, moins à React

Paraglide est un outil simple : il génère du JavaScript dans votre codebase, utilisable avec Svelte, Vue, JavaScript natif ou React. Dans un template Svelte, `{m.hero_title()}` est idiomatique, et c’est dans le benchmark Svelte + Vite que son tree shaking fonctionne le mieux.

- En React, appeler une fonction par string (`<>{m.hero_title()}</>`) peut être considéré comme un anti-pattern.
- React ne sait pas que le résultat dépend de la locale, donc rien ne se met à jour lorsqu’elle change. La fonction `setLocale()` de Paraglide recharge toute la page par défaut.
- L’appel est exécuté à chaque rendu de chaque composant, y compris la détermination de la locale.
- Le contenu riche (un lien ou un élément `<strong>` dans une phrase) ne tient pas dans une fonction qui renvoie une string.

Intlayer fonctionne aussi avec plusieurs frameworks, mais propose une intégration dédiée à chaque framework et méta-framework, adaptée à son mode de rendu : contexte et Server Components React, refs Vue, stores Svelte, signals Solid et Angular, ainsi que Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro et des frameworks serveur comme Express ou Hono.

## Et General Translation ?

GT est un framework récent dont l’activité repose sur la traduction par IA servie depuis son CDN. Nous avons analysé une application de production utilisant `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/t3code_i18n_reverse_engineered.md)) et constaté :

- un runtime de **38 Ko** après compression gzip, soit environ deux fois celui de `react-i18next` ;
- un catalogue par locale pour toute l’application : **63 %** de ce que charge un utilisateur français correspond à des écrans qu’il n’a pas ouverts ;
- chaque string livrée **deux fois** : la source anglaise dans le code et la traduction dans le catalogue ;
- des strings indexées par un hash du texte anglais, si bien que la correction d’une faute casse la clé.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/t3code_i18n_reverse_engineered.md)

Si vous avez choisi Paraglide pour la taille de son bundle, GT prend la direction inverse.

## Pourquoi Intlayer

Intlayer importe également les dictionnaires là où ils sont utilisés, sans charger le contenu des autres pages. Avec `importMode: "dynamic"`, il ne charge que la locale courante, ce que Paraglide ne permet pas. Un provider lit la locale une fois par rendu plutôt qu’une fois par string, et le compiler extrait au build le texte écrit directement dans votre JSX.

TanStack Start, 10 pages, après compression gzip :

| Configuration                      | JS moyen par page | Surcoût     | Autres locales | Autres pages |
| ---------------------------------- | ----------------- | ----------- | -------------- | ------------ |
| Base (sans i18n)                   | 111.0 KB          | -           | 0.0%           | 0.0%         |
| `paraglide` (toute stratégie)      | 125.1 KB          | +14.1 KB    | 49.7%          | 0.0%         |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**      | **+7.6 KB** | **0.0%**       | **0.0%**     |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Données complètes : [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md), [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)

## Comparaison des fonctionnalités

| Fonctionnalité                             | Intlayer                                                                     | Paraglide JS                                               | General Translation (`gt-react`, `gt-next`)                   |
| ------------------------------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| **Maintenu par**                           | Équipe Intlayer (Apache-2.0)                                                 | Équipe GT depuis novembre 2026 (MIT)                       | GT, entreprise vendant des traductions par IA (SDK sous MIT)  |
| **Traductions près des composants**        | ✅ Fichiers de contenu colocalisés ou texte brut avec le compiler            | ❌ Un fichier JSON par locale                              | ⚠️ Texte source inline, traductions dans un catalogue central |
| **Intégration TypeScript**                 | ✅ Types générés automatiquement                                             | ✅ Fonctions de message typées                             | ⚠️ Pas de clés à typer (hash du texte source)                 |
| **Détection des traductions manquantes**   | ✅ Erreurs de type, avertissements au build, `npx intlayer test` en CI       | ⚠️ Repli sur la locale de base                             | ⚠️ Repli sur le texte source                                  |
| **Contenu riche (JSX, Markdown)**          | ✅ Prise en charge directe                                                   | ⚠️ Strings uniquement                                      | ✅ JSX dans `<T>`                                             |
| **Pluralisation**                          | ✅ `plural()`, `enu()`                                                       | ✅ Variantes                                               | ✅ `<Plural>`, `<Branch>`                                     |
| **Routage localisé**                       | ✅ Intégré, chemins localisés (Next.js, Vite)                                | ✅ `urlPatterns` et réécriture du routeur                  | ✅ Via le middleware `gt-next`                                |
| **Découpage du contenu par page**          | ✅ Par dictionnaire                                                          | ✅ Par message (selon le bundler)                          | ❌ Un catalogue par locale pour toute l’application           |
| **Chargement de la seule locale courante** | ✅ `importMode: "dynamic"` ou `"fetch"`                                      | ❌ Toutes les locales dans chaque message                  | ⚠️ Un catalogue, plus la source anglaise dans le code         |
| **Détermination de la locale**             | ✅ Une fois, par un provider                                                 | ⚠️ À chaque appel de message                               | ✅ Une fois, par un provider                                  |
| **Taille du runtime (gzip)**               | ~5 Ko                                                                        | 1,8 Ko, plus le runtime généré dans l’application          | ~38 Ko                                                        |
| **Traduction par IA**                      | ✅ Gratuite, avec votre clé API ou un modèle local (Ollama, LM Studio)       | ⚠️ Non intégrée, la documentation renvoie au service de GT | ⚠️ Service hébergé et payant de GT                            |
| **Éditeur visuel / CMS**                   | ✅ Éditeur local et CMS facultatif                                           | ⚠️ Applications inlang                                     | ✅ Dashboard GT hébergé                                       |
| **Extension VS Code**                      | ✅ Accès à la définition, extraction, indications inline, renommage des clés | ⚠️ Sherlock (inlang), via un plugin                        | ❌ Aucune trouvée                                             |
| **LSP (Zed, Neovim, autres éditeurs)**     | ✅ `@intlayer/lsp`                                                           | ❌ Non                                                     | ❌ Non                                                        |
| **Frameworks**                             | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backends et autres  | Tout framework JS                                          | React, Next.js, React Native, TanStack Start, Vue             |

> Les tailles des runtimes proviennent du [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md) et de [l’analyse de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/t3code_i18n_reverse_engineered.md). Voir aussi [l’extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md), le [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) et la [configuration des fournisseurs d’IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [Benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [Analyse de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/t3code_i18n_reverse_engineered.md)
- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [Configuration des fournisseurs d’IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

## Correspondance des API

| Paraglide JS                           | Intlayer                                                   |
| -------------------------------------- | ---------------------------------------------------------- |
| `project.inlang/settings.json`         | `intlayer.config.ts`                                       |
| `messages/{locale}.json`               | Texte brut dans vos composants (compiler) ou `.content.ts` |
| `m.hero_title()`                       | `Ship faster` en JSX, ou `content.title`                   |
| `m.greeting({ name })`                 | `Hello {name}` en JSX, ou `content.greeting({ name })`     |
| `getLocale()` / `setLocale()`          | `useLocale()` de `react-intlayer`                          |
| `localizeHref()`                       | `getLocalizedUrl()` de `intlayer`                          |
| `paraglideMiddleware` dans `server.ts` | Intégré au plugin Vite `intlayer()`                        |
| `rewrite` du routeur (`deLocalizeUrl`) | Segment de route `{-$locale}`                              |
| `urlPatterns` (chemins localisés)      | `routing.rewrite` dans `intlayer.config.ts`                |
| `paraglideVitePlugin`                  | `intlayer()` de `vite-intlayer`                            |

## Migrer étape par étape

Les exemples ci-dessous utilisent TanStack Start avec React. Les mêmes étapes s’appliquent à Next.js, Svelte, Vue ou Astro avec le package Intlayer correspondant.

<Steps>
<Step number={1} title="Installer Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

La commande détecte votre framework, installe `intlayer`, `react-intlayer` et `vite-intlayer`, puis crée `intlayer.config.ts`. Sélectionnez **Compiler** lorsque la question vous est posée.

</Step>
<Step number={2} title="Transférer vos locales et activer le compiler">

Copiez les locales depuis `project.inlang/settings.json` :

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Remplacer le plugin Vite et supprimer le middleware Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

Le plugin `intlayer()` assure la détection de la locale et la redirection auparavant effectuées par `paraglideMiddleware`. Vous pouvez donc supprimer `src/server.ts` (ou l’appel au middleware dans ce fichier) et le bloc `rewrite` dans `src/router.tsx`.

</Step>
<Step number={4} title="Déplacer vos routes sous {-$locale}">

Paraglide retire le préfixe de locale au moyen d’une réécriture du routeur. Intlayer utilise un segment de route facultatif : TanStack Router connaît ainsi la locale et les liens typés continuent de fonctionner :

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

Le [guide TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md) présente le fichier `route.tsx` complet, le layout racine, le lien localisé et le sélecteur de locale.

- [Guide TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Replacer vos strings dans vos composants">

Remplacez chaque appel à `m.key()` par le texte anglais qu’il renvoie :

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

Le composant n’importe plus de messages et ne référence plus de clés. Pour une grande codebase, donnez ce prompt à votre agent de code :

```text
Supprime Paraglide JS de ce projet. Pour chaque appel à une fonction de message
de "paraglide/messages" (m.key() ou m.key({ ... })), remplace-le par le texte
anglais de messages/en.json. Écris-le directement dans le JSX ou sous forme de
string littérale dans les attributs. Convertis les placeholders {param} en
expressions JSX ({param}) ou en template literals. Supprime les imports inutilisés.
Ne modifie pas encore messages/*.json.
```

</Step>
<Step number={6} title="Laisser le compiler extraire le contenu">

Lancez le serveur de développement ou un build. Le compiler détecte le texte visible par l’utilisateur dans vos composants (texte JSX, `title`, `placeholder`, `alt`, `aria-label`...), écrit un fichier de contenu à côté de chaque composant et remplace le texte par un appel à `useIntlayer()` dans le résultat du build. Vos fichiers source restent inchangés.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Excluez une string de l’extraction (nom de marque, identifiant) avec un commentaire `intlayer-ignore-next-line`. Consultez la [documentation du compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md).

- [Documentation du compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Step>
<Step number={7} title="Récupérer vos traductions existantes">

Les fichiers extraits ne contiennent pour l’instant que l’anglais. Vos traductions françaises, espagnoles... se trouvent encore dans `messages/*.json`. Copiez-les avant toute suppression :

```text
Pour chaque fichier *.content.json généré par le compiler Intlayer, trouve
la valeur anglaise dans messages/en.json, récupère la clé correspondante dans
messages/{locale}.json et ajoute-la sous "translation" pour chaque locale.
Convertis les placeholders {param} en {{param}}.
```

Vérifiez ensuite qu’il ne manque rien et traduisez le reste avec votre propre clé API ou un modèle local :

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Supprimer Paraglide">

Supprimez `project.inlang/`, `messages/`, `src/paraglide/` et la dépendance `@inlang/paraglide-js`. Ouvrez ensuite votre visualiseur de bundle : chaque page ne devrait contenir que son propre contenu, dans une seule locale.

</Step>
</Steps>

## Vous préférez des fichiers de contenu explicites ?

Le compiler est facultatif. Si vous préférez conserver le contenu dans des fichiers que vous écrivez vous-même, déclarez-le à côté du composant :

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      fr: "Publiez votre app dans toutes les langues",
      en: "Ship your app in every language",
    }),
    greeting: insert(
      t({
        fr: "Bonjour {{name}}, bon retour",
        en: "Hello {{name}}, welcome back",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Pour convertir vos composants existants en fichiers de contenu en une seule fois, exécutez `npx intlayer extract`. Consultez [Compiler ou i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md) pour choisir entre les deux.

- [Compiler ou i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="Paraglide JS est-il toujours maintenu ?">

Oui. General Translation indique que Paraglide reste gratuit sous licence MIT et que les bugs et problèmes de sécurité continueront d’être corrigés. Les nouveaux travaux portent sur la CLI de traduction, le dashboard et l’inférence de GT.

</Question>

<Question title="Puis-je conserver mes fichiers messages/*.json sans les migrer ?">

En partie. Les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "icu"` lisent `messages/{locale}.json` comme des dictionnaires Intlayer, et les messages `{param}` simples fonctionnent tels quels. Les variantes de pluriel de Paraglide ont une forme différente et doivent être réécrites avec [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md). Vous garderiez aussi un seul gros dictionnaire, ce qui fait perdre le découpage par page.

- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)

</Question>

<Question title="Mes URL localisées vont-elles changer ?">

Non, si vous conservez le même mode de routage. `prefix-no-default` donne `/about` et `/fr/about`, comme les patterns de la stratégie `url` par défaut de Paraglide. Les chemins localisés (`/fr/a-propos`) se configurent dans `routing.rewrite`, voir [Réécritures d’URL personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md).

- [Réécritures d’URL personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md)

</Question>

<Question title="Puis-je migrer une page à la fois ?">

Oui. Paraglide et Intlayer ne partagent rien au runtime et peuvent fonctionner côte à côte pendant la migration des composants. Supprimez Paraglide lorsque le dernier import de `m.` a disparu.

</Question>

</FAQ>

## Pour aller plus loin

- [Intlayer est-il plus léger que Paraglide ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_intlayer_lighter_than_paraglide.md)
- [i18n avec TanStack Start et Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_tanstack-start_paraglide.md)
- [Analyse de l’i18n de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/t3code_i18n_reverse_engineered.md)
- [Compiler Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [Optimisation du bundle et `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
