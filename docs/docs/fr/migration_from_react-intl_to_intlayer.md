---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrer de react-intl (FormatJS) vers Intlayer"
description: "Migrez une application React de react-intl vers Intlayer étape par étape. Gardez useIntl, FormattedMessage et tous les composants Formatted* fonctionnels grâce au compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrer de react-intl (FormatJS) vers Intlayer

## Pourquoi migrer de react-intl vers Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Avec react-intl, tous les messages de la locale sont passés à `IntlProvider`, donc chaque page embarque le catalogue entier. Intlayer ne charge que le contenu utile à chaque page. Sur une application TanStack Start (React) de 10 pages et 10 langues, en mode statique, une page télécharge **135,0 Ko** de JavaScript (gzip) avec `react-intlayer`, contre 196,7 Ko avec `react-intl` et 117,3 Ko sans librairie i18n. Avec un contenu découpé par page et par langue, l'écart se réduit à 127,8 contre 132,9 Ko ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)). Ces chiffres concernent l'API native `react-intlayer` (étape 7). L'adaptateur `@intlayer/react-intl` n'est pas mesuré, et les adaptateurs mesurés pour d'autres librairies (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) ne les atteignent pas.

![JavaScript téléchargé par page avec 13 setups i18n pour TanStack Start, en static et en scoped dynamic : de 120,8 Ko avec lingo.dev à 199,3 Ko avec @intlayer/use-intl, contre 117,3 Ko sans i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Maintenabilité">

Les ids de message sont **typés** selon vos dictionnaires dès que vous importez depuis `@intlayer/react-intl` (étape 6) : un id invalide échoue à la vérification des types. Le contenu peut être co-localisé avec les composants qui l'utilisent.

</Accordion>
<Accordion header="Agent IA">

Le contenu co-localisé **réduit le contexte nécessaire** aux LLM. Intlayer fournit une **CLI** pour tester les traductions manquantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, un **[serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**.

</Accordion>
<Accordion header="Automatisation">

Traduisez les messages manquants dans votre pipeline CI/CD avec le LLM de votre choix, ou en arrière-plan avec [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

</Accordion>
<Accordion header="Passage à l'échelle avec les non-développeurs">

Intlayer fournit un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** pour que traducteurs et rédacteurs modifient le contenu en temps réel.

</Accordion>
</AccordionGroup>

> Pour comprendre d'où viennent ces bibliothèques, lisez [l'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md).

## Stratégies de migration

1. **Compat adapter (recommandé pour les applications existantes)** : installez `@intlayer/react-intl`. Il expose la même API que `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) et sert les messages depuis les dictionnaires Intlayer. ICU MessageFormat, pluriels, selects et balises rich text fonctionnent comme avant.
2. **Migration complète** : remplacez progressivement les appels react-intl par `useIntlayer` et des fichiers `.content.ts` co-localisés avec vos composants.

## Table des matières

<TOC/>

## Migration rapide

<Steps>
<Step number={1} title="Installation rapide avec `intlayer init`">

Lancez la commande `init` à la racine de votre projet :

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

Elle détecte `react-intl` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/react-intl`
- déplace `react-intl` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute `reactIntl()` à `vite.config.ts`
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés, puis passez à l'étape 5.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages Intlayer et l'adaptateur de compatibilité :

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Gardez `react-intl` installé : l'adaptateur le déclare en peer dependency et utilise ses types (`devDependencies` suffit).

</Step>
<Step number={3} title="Configurer Intlayer">

Pointez une règle de contenu vers vos fichiers de messages existants. Les catalogues react-intl sont des maps plates d'ids à points :

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → dictionnaire `home`, clé `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Le premier segment de chaque id (`home`) devient un dictionnaire Intlayer, donc chaque page ne charge que les dictionnaires qu'elle utilise. Quand Intlayer réécrit les traductions, le fichier garde sa forme plate.

</Step>
<Step number={4} title="Ajouter le plugin Vite">

`reactIntl()` lance le build Intlayer et crée un alias de `react-intl` vers `@intlayer/react-intl`, sans aucune modification de vos fichiers source.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Vous utilisez un autre bundler ? Renommez les imports en `@intlayer/react-intl` (voir l'étape 6) et utilisez le plugin Intlayer de votre bundler, par exemple `withIntlayer` de `next-intlayer/server` pour Next.js.

</Step>
<Step number={5} title="Ne plus passer les messages à IntlProvider">

`IntlProvider` continue de fonctionner, mais les messages sont désormais chargés par Intlayer. Supprimez la prop `messages` et l'import du catalogue :

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Si `messages` est encore passé, il est ignoré et un avertissement s'affiche en développement.

</Step>
</Steps>

Vos composants continuent de fonctionner sans changement (pour les ids typés, voir l'étape 6) :

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Migration complète

<Steps>
<Step number={6} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Le plugin Vite gère déjà les alias. Renommez les imports pour rendre la dépendance explicite et typer les ids de message selon vos dictionnaires :

| Avant                                           | Après                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Déplacer le contenu dans des fichiers .content.ts" isOptional={true}>

Les nouveaux composants peuvent utiliser le contenu Intlayer natif, à côté des appels react-intl existants :

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="Activer la traduction par IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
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

Les traductions complétées sont réécrites dans vos fichiers JSON. Consultez la [documentation de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour la configuration de l'IA.

</Step>
</Steps>

## Ce que vous pouvez supprimer après la migration

| Fichier / pattern                            | Pourquoi ce n'est plus nécessaire                                                      |
| -------------------------------------------- | -------------------------------------------------------------------------------------- |
| Prop `messages` et chargement du catalogue   | Les dictionnaires sont compilés et chargés par Intlayer.                               |
| Étape `formatjs compile`                     | Intlayer parse les messages ICU directement depuis les fichiers JSON.                  |
| Génération d'ids par `babel-plugin-formatjs` | Utilisez des ids explicites à points pour que chaque id corresponde à un dictionnaire. |

## Configurer TypeScript

Incluez les types générés dans votre `tsconfig.json` :

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuration Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Pourquoi mes messages react-intl sont-ils absents après la migration vers Intlayer ?">

Vérifiez les ids des messages. Le premier segment à point d'un id nomme le dictionnaire, `home.title` lit donc `title` dans `home`. Les ids générés par `babel-plugin-formatjs` sont des hashes qui ne correspondent à aucune entrée de vos catalogues. Donnez à chaque message un id explicite à points. Un message manquant se rabat sur `defaultMessage`, puis sur l'id.

</Question>

<Question title="Puis-je migrer depuis react-intl dans un projet Next.js ou Webpack ?">

Oui, avec une étape de plus. `reactIntl()` ne couvre que Vite, ailleurs renommez donc les imports `react-intl` en `@intlayer/react-intl` et ajoutez le plugin Intlayer de votre bundler pour construire les dictionnaires, comme `withIntlayer` de `next-intlayer/server` pour Next.js.

</Question>

<Question title="Faut-il garder IntlProvider après la migration depuis react-intl ?">

Oui. `IntlProvider` fournit toujours aux composants leur locale et leurs réglages de formatage, continuez donc à passer `locale` et `defaultLocale`. Seule la prop `messages` disparaît : Intlayer charge les messages depuis ses dictionnaires, ignore la prop et affiche un warning en développement. Vous pouvez ensuite supprimer le code qui importait un catalogue par locale.

</Question>

</FAQ>

## Go Further

- [Compat adapter react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md)
- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [Intlayer avec Vite et React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [Migrer depuis react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md)
- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
