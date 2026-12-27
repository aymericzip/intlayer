---
createdAt: 2025-03-09
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans une app mobile Lynx et React : contenu typé par composant, détection de la locale de l'appareil et sélecteur de langue."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajouter la commande init"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Traduire votre Lynx and React mobile app avec Intlayer

Voir [Application Template](https://github.com/aymericzip/intlayer-lynx-template) sur GitHub.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Comment internationaliser votre application en utilisant Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Pourquoi Intlayer plutôt que des alternatives ?

Ce qu'Intlayer fait différemment de `react-native-localize` et `i18next` :

<AccordionGroup>
<Accordion header="Support complet de Lynx">

**Contenu déclaré par composant**, **prise en charge de TypeScript** et tout ce qu'il faut pour faire grandir l'internationalisation (i18n) d'une application Lynx et React.

</Accordion>
<Accordion header="Taille du bundle">

Au moment du build, le plugin Lynx retire de votre bundle le code Intlayer que votre contenu et votre configuration n'utilisent pas.

</Accordion>
<Accordion header="Maintenabilité">

Chaque fonctionnalité garde son contenu dans son propre dossier. Dupliquez ou supprimez le dossier, et les traductions suivent. Le contenu est typé : une mauvaise clé apparaît comme une erreur de type.

</Accordion>
<Accordion header="Prêt pour les agents IA">

Votre agent trouve un composant et son texte côte à côte, et a donc besoin de moins de contexte. La CLI repère les traductions manquantes, et ces outils donnent à l'agent la doc et les commandes :

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

`intlayer fill` traduit le contenu manquant, y compris dans votre CI/CD, avec le LLM de votre choix : vous ne payez que votre fournisseur d'IA. Intlayer propose aussi un **compilateur** pour automatiser l'extraction de contenu, et Intlayer Studio traduit en arrière-plan :

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performances">

De gros fichiers JSON reliés aux composants peuvent ralentir le chargement et les re-renders. Intlayer prépare le contenu au moment du build.

</Accordion>
<Accordion header="Collaboration avec les non-développeurs">

Les traducteurs et les rédacteurs modifient le texte dans l'éditeur visuel, que vous pouvez héberger vous-même, ou dans Intlayer Studio. Le contenu peut être stocké dans votre dépôt, à distance, ou les deux. Ils peuvent collaborer en temps réel avec les autres membres de l'équipe.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

Elle détecte votre framework et votre gestionnaire de paquets, puis :

- installe le package principal `intlayer`
- crée le fichier de configuration `intlayer.config.ts`
- ajoute les types Intlayer à `tsconfig.json` et `.intlayer` au `.gitignore`
- enregistre les plugins Intlayer pour le lint et Prettier si votre projet utilise ESLint, oxlint ou Prettier

Avec `--interactive`, elle demande aussi comment la locale apparaît dans vos URL et comment vous déclarez votre contenu, puis vous propose des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, l'étape 3 est faite : vérifiez les fichiers générés et ajoutez vos locales dans `intlayer.config.ts`. `init` n'installe ni `react-intlayer` ni `lynx-intlayer`, continuez donc avec l'étape 2.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages avec votre gestionnaire de paquets :

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Packages

- **intlayer**  
  L'outil i18n principal pour la configuration, le contenu des dictionnaires, la génération de types et les commandes CLI.

- **react-intlayer**  
  Intégration React qui fournit les fournisseurs de contexte et les hooks React que vous utiliserez dans Lynx pour obtenir et changer les langues.

- **lynx-intlayer**  
  Intégration Lynx qui fournit le plugin pour intégrer Intlayer avec le bundler Lynx.

</Step>
<Step number={3} title="Créer une configuration Intlayer">

Créez un fichier de **configuration Intlayer** à la racine de votre projet (ou à tout autre endroit pratique) :

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Ajoutez toutes les autres langues dont vous avez besoin
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Dans cette configuration, vous pouvez :

- Configurer votre **liste de langues prises en charge**.
- Définir une langue **par défaut**.
- Plus tard, vous pourrez ajouter des options plus avancées (par exemple, journaux, répertoires de contenu personnalisés, etc.).
- Consultez la [documentation de configuration Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md) pour plus d'informations.

</Step>
<Step number={4} title="Ajouter le plugin Intlayer au bundler Lynx">

Pour utiliser Intlayer avec Lynx, vous devez ajouter le plugin à votre fichier `lynx.config.ts` :

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... autres plugins
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Ajouter le fournisseur Intlayer">

Enveloppez votre composant racine avec le `IntlayerProvider` de `react-intlayer` pour synchroniser la locale dans toute l'application, et appelez `intlayerPolyfill()` pour qu'Intlayer fonctionne dans Lynx :

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="Déclarez votre contenu">

Créez des fichiers de **déclaration de contenu** n'importe où dans votre projet (généralement dans `src/`), en utilisant l'un des formats d'extension pris en charge par Intlayer :

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- etc.

Exemple :

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      fr: "sur Lynx",
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous !",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour !",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "fr": "Appuyez sur le logo et amusez-vous!",
        "en": "Tap the logo and have fun!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "fr": "Modifier",
          "en": "Edit",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "fr": "pour voir les mises à jour!",
          "en": "to see updates!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> Pour plus de détails sur les déclarations de contenu, consultez [la documentation sur le contenu d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [la documentation sur le contenu d'Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

</Step>
<Step number={7} title="Utiliser Intlayer dans vos composants">

Utilisez le hook `useIntlayer` dans les composants enfants pour obtenir du contenu localisé.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");
  const onTap = useCallback(() => {
    "background only";
    // arrière-plan uniquement
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` affiche le contenu tel quel. Les props qui n'acceptent qu'une string, comme `accessibility-label`, ont besoin de `.value`, par exemple `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Changer la langue de l'application" isOptional={true}>

Pour changer la langue directement depuis vos composants, vous pouvez utiliser la méthode `setLocale` du hook `useLocale` :

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Cela déclenche un nouveau rendu de tous les composants utilisant le contenu d'Intlayer, affichant désormais les traductions pour la nouvelle langue.

> Consultez la [documentation de `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md) pour plus de détails.

- [documentation de `useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## Configurer TypeScript (si vous utilisez TypeScript)

Intlayer génère des définitions de types dans un dossier caché (par défaut `.intlayer`) pour améliorer l'autocomplétion et détecter les erreurs de traduction :

```json5 fileName="tsconfig.json"
{
  // ... votre configuration TS existante
  "include": [
    "src", // votre code source
    ".intlayer/types/**/*.ts", // <-- assurez-vous que les types générés automatiquement sont inclus
    // ... tout autre élément que vous incluez déjà
  ],
}
```

Cela permet des fonctionnalités comme :

- **Autocomplétion** pour les clés de votre dictionnaire.
- **Vérification des types** qui avertit si vous accédez à une clé inexistante ou si le type ne correspond pas.

![Erreur TypeScript dans home.content.ts : la traduction en est manquante](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Configuration Git

Le dossier `.intlayer` est généré par Intlayer : gardez-le hors de Git. Ajoutez-le à votre `.gitignore` :

```bash
#  Ignorer les fichiers générés par Intlayer
.intlayer
```

### Extension VS Code

Installez l'extension Intlayer pour VS Code :

- [Installer depuis le Marketplace VS Code](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Cette extension offre :

- **Autocomplétion** pour les clés de traduction.
- **Détection d'erreurs en temps réel** pour les traductions manquantes.
- **Aperçus en ligne** du contenu traduit.
- **Actions rapides** pour créer et mettre à jour facilement les traductions.

![F12 sur useIntlayer dans Home.tsx ouvre le fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Pour plus de détails sur l'utilisation de l'extension, consultez la [documentation de l'extension Intlayer pour VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md).

- [documentation de l'extension Intlayer pour VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

## Questions fréquentes

<FAQ>

<Question title="Puis-je utiliser les hooks react-intlayer dans une application ReactLynx ?">

Oui. Installez `intlayer`, `react-intlayer` et `lynx-intlayer`, ajoutez `pluginIntlayerLynx()` à `lynx.config.ts`, et enveloppez le composant racine dans `IntlayerProvider`. Les composants appellent ensuite `useIntlayer` et `useLocale` comme dans une application web React. Affichez les valeurs dans des éléments `<text>`, et utilisez `.value` pour les props qui n'acceptent qu'une string, comme `accessibility-label`.

</Question>

<Question title="Pourquoi ai-je besoin d'intlayerPolyfill() dans une application Lynx ?">

Le runtime Lynx peut ne pas fournir des API qu'Intlayer et ses dépendances attendent d'un navigateur. `intlayerPolyfill()` de `lynx-intlayer` ajoute `structuredClone` quand il est absent, ainsi que des versions no-op de `window.addEventListener`, `removeEventListener` et `postMessage` quand `window` existe sans elles. Appelez-le une fois dans votre fichier d'entrée, avant `root.render()`.

</Question>

<Question title="Comment définir la langue par défaut d'une application Lynx ?">

Définissez `internationalization.defaultLocale` dans `intlayer.config.ts`. Pour la choisir au démarrage, par exemple à partir d'une valeur que votre hôte natif transmet à l'application, passez-la au provider :

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Les utilisateurs peuvent ensuite changer de langue avec `setLocale` de `useLocale`.

</Question>

</FAQ>

## Aller plus loin

- [éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
