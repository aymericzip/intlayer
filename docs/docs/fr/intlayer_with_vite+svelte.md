---
createdAt: 2025-04-18
updatedAt: 2026-12-30
priority: 9
title: "Vite + Svelte i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans une app Vite et Svelte : contenu traduit via des stores, sélecteur de langue, routes localisées et dictionnaires typés."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Vite
  - Svelte
  - JavaScript
slugs:
  - doc
  - environment
  - vite-and-svelte
applicationTemplate: https://github.com/aymericzip/intlayer-vite-svelte-template
applicationShowcase: https://vite-svelte.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Utiliser les règles de contenu à la place de `contentDir` et `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Utiliser `localize` pour les liens et la navigation localisés"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Mise à jour des exemples vers la syntaxe Svelte 5 et correction des snippets cassés"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajouter la commande init"
  - version: 5.5.11
    date: 2025-11-19
    changes: "Mise à jour de la doc"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Traduisez votre site Vite et Svelte avec Intlayer

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-svelte-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Démo" value="demo">

<iframe
  src="https://vite-svelte.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo - intlayer-vite-svelte-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Table des matières

<TOC/>

## Pourquoi Intlayer plutôt que des alternatives ?

Par rapport aux solutions principales telles que `svelte-i18n` ou `i18next`, Intlayer est une solution dotée d'optimisations intégrées telles que :

<AccordionGroup>
<Accordion header="Couverture complète Svelte">

**Contenu déclaré par composant**, **traductions réactives** et tout ce qu'il faut pour faire grandir l'internationalisation (i18n) d'une application Svelte.

</Accordion>
<Accordion header="Taille du bundle">

Une page ne charge que le contenu utilisé par ses composants, pas un fichier JSON entier. Taille de la bibliothèque mesurée sur Svelte, en gzip ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)) : 3,8 Kio pour `svelte-intlayer`, 16,6 Kio pour `svelte-i18n`, 1,8 Kio pour `paraglide-js`.

![Taille de la bibliothèque mesurée sur Svelte, en gzip : 3,8 Kio pour svelte-intlayer, 16,6 Kio pour svelte-i18n, 1,8 Kio pour paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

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

`intlayer fill` traduit le contenu manquant, y compris dans votre CI/CD, avec le LLM de votre choix : vous ne payez que votre fournisseur d'IA. Le compilateur extrait le texte de vos composants, et Intlayer Studio traduit en arrière-plan :

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performances">

De gros fichiers JSON reliés aux composants peuvent ralentir le chargement et les re-renders. Intlayer prépare le contenu au moment du build.

</Accordion>
<Accordion header="Collaboration avec les non-développeurs">

Les traducteurs et les rédacteurs modifient le texte dans l'éditeur visuel, que vous pouvez héberger vous-même, ou dans Intlayer Studio. Le contenu peut être stocké dans votre dépôt, à distance, ou les deux.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guide étape par étape pour configurer Intlayer dans une application Vite et Svelte

Voir le [Modèle d'application](https://github.com/aymericzip/intlayer-vite-svelte-template) sur GitHub.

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

- installe les packages Intlayer adaptés à votre stack
- crée le fichier de configuration `intlayer.config.ts`
- ajoute les types Intlayer à `tsconfig.json` et `.intlayer` au `.gitignore`
- ajoute le plugin `intlayer()` à `vite.config.ts`
- enregistre les plugins Intlayer pour le lint et Prettier si votre projet utilise ESLint, oxlint ou Prettier

Avec `--interactive`, elle demande aussi comment la locale apparaît dans vos URL et comment vous déclarez votre contenu, puis vous propose des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés et ajoutez vos locales dans `intlayer.config.ts`, puis passez à l'étape 5.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages avec votre gestionnaire de paquets :

```bash packageManager="npm"
npm install intlayer svelte-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer svelte-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer svelte-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer svelte-intlayer
bun add vite-intlayer --save-dev
```

- **intlayer**

  Le package principal qui fournit des outils d'internationalisation pour la gestion de la configuration, la traduction, la [déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), la transpilation, et les [commandes CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- **svelte-intlayer**
  Le package qui intègre Intlayer avec une application Svelte. Il fournit des context providers et des hooks pour l'internationalisation dans Svelte.

- **vite-intlayer**
  Inclut le plugin Vite pour intégrer Intlayer avec le [bundler Vite](https://vite.dev/guide/why.html#why-bundle-for-production), ainsi qu'un middleware pour détecter la locale préférée de l'utilisateur, gérer les cookies, et gérer la redirection des URL.

</Step>
<Step number={3} title="Configuration de votre projet">

### Architecture

Dans cette architecture, `svelte-intlayer` fournit des stores réactifs et des utilitaires pour gérer les traductions au sein des composants Svelte. Les déclarations de contenu résident dans `src/` aux côtés des composants.

```bash
.
├── src
│   ├── app.content.ts
│   ├── app.css
│   ├── App.svelte                    # Root component
│   ├── lib
│   │   ├── Counter.svelte
│   │   └── LocaleSwitcher.svelte
│   ├── main.ts                       # Entry point
│   └── vite-env.d.ts
├── index.html
├── intlayer.config.ts
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Créez un fichier de configuration pour configurer les langues de votre application :

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Vos autres locales
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Grâce à ce fichier de configuration, vous pouvez configurer les URL localisées, la redirection via middleware, les noms des cookies, l'emplacement et l'extension de vos déclarations de contenu, désactiver les logs Intlayer dans la console, et plus encore. Pour une liste complète des paramètres disponibles, consultez la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={4} title="Intégrer Intlayer dans votre configuration Vite">

Ajoutez le plugin intlayer dans votre configuration.

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [svelte(), intlayer()],
});
```

> Le plugin Vite `intlayer()` est utilisé pour intégrer Intlayer avec Vite. Il assure la génération des fichiers de déclaration de contenu et les surveille en mode développement. Il définit les variables d'environnement Intlayer au sein de l'application Vite. De plus, il fournit des alias pour optimiser les performances.

</Step>
<Step number={5} title="Déclarez votre contenu">

Créez et gérez vos déclarations de contenu pour stocker les traductions :

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello World",
      fr: "Bonjour le monde",
      es: "Hola mundo",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola mundo"
      }
    }
  }
}
```

> Vos déclarations de contenu peuvent être définies n'importe où dans votre application : tous les fichiers `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` du projet sont lus. Pour restreindre où ils sont cherchés, utilisez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

> Pour plus de détails, consultez la [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

</Step>
<Step number={6} title="Utiliser Intlayer dans votre code">

```svelte fileName="src/App.svelte"
<script>
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");

  const Title = $derived($content.title);
</script>

<!-- Afficher le contenu comme contenu simple -->
<h1>{$content.title}</h1>
<!-- Pour afficher le contenu éditable via l'éditeur -->
<h1><Title /></h1>
<!-- Pour afficher le contenu en tant que chaîne de caractères -->
<div aria-label={$content.title.value}></div>
<div aria-label={$content.title.toString()}></div>
<div aria-label={String($content.title)}></div>
```

> Si votre application existe déjà, vous pouvez utiliser le [Compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md), ainsi que la [commande d'extraction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md), pour transformer des milliers de composants en une seconde.

- [Compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [commande d'extraction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

</Step>
<Step number={7} title="Changer la langue de votre contenu" isOptional={true}>

```svelte fileName="src/App.svelte"
<script lang="ts">
import  { getLocaleName } from 'intlayer';
import { useLocale } from "svelte-intlayer";

// Obtenir les informations de locale et la fonction setLocale
const { locale, availableLocales, setLocale } = useLocale();

// Gérer le changement de locale
const changeLocale = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const newLocale = target.value;
  setLocale(newLocale);
};
</script>

<div>
  <select value={$locale} onchange={changeLocale}>
    {#each availableLocales ?? [] as loc}
      <option value={loc}>
        {getLocaleName(loc)}
      </option>
    {/each}
  </select>
</div>
```

</Step>
<Step number={8} title="Rendre du Markdown et du HTML" isOptional={true}>

Intlayer prend en charge le rendu de contenu Markdown et HTML dans Svelte.

Par défaut, Intlayer traite le Markdown et le HTML comme des composants interactifs ou des strings. Dans Svelte, assignez le nœud à une variable `$derived` et rendez-le avec `<Component />`, ou utilisez `{@html ...}` pour des strings simples.

```svelte fileName="src/App.svelte"
<script>
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");
  // app.content.ts: myMarkdownContent: md("..."), myHtmlContent: html("...")

  const MyMarkdownContent = $derived($content.myMarkdownContent);
  const MyStyledMarkdownContent = $derived(
    $content.myMarkdownContent.use({
      h1: (props) => {
        const h1 = document.createElement("h1");
        h1.style.color = "red";
        h1.textContent = props.children;
        return h1;
      },
      MyCustomComponent: () => {
        const div = document.createElement("div");
        div.textContent = "Custom Logic";
        return div;
      },
    })
  );
</script>

<!-- Rendre le Markdown comme un composant -->
<MyMarkdownContent />

<!-- Rendre le contenu HTML -->
{@html $content.myHtmlContent.toString()}

<!-- Rendre avec des composants personnalisés -->
<MyStyledMarkdownContent />
```

> [!TIP]
> Vous pouvez également accéder aux données front-matter de votre markdown en utilisant la propriété `$content.myMarkdownContent.metadata.xxx`.

</Step>
<Step number={9} title="Configurer l'éditeur visuel et Intlayer Studio" isOptional={true}>

Pour configurer l’éditeur intlayer, vous devez suivre la [documentation de l’éditeur intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md).

- [documentation de l’éditeur intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

Pour configurer Studio intlayer, vous devez suivre la [documentation de Studio intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

- [documentation du CMS intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Step>
<Step number={10} title="Ajouter le routage localisé à votre application" isOptional={true}>

Pour gérer le routage localisé dans votre application Svelte, vous pouvez utiliser `svelte-spa-router` avec `localeFlatMap` d'Intlayer pour générer les routes pour chaque locale.

Tout d'abord, installez `svelte-spa-router` :

```bash packageManager="npm"
npm install svelte-spa-router
npx intlayer init
```

```bash packageManager="pnpm"
pnpm add svelte-spa-router
pnpm intlayer init
```

```bash packageManager="yarn"
yarn add svelte-spa-router
yarn intlayer init
```

```bash packageManager="bun"
bun add svelte-spa-router
bun x intlayer init
```

Ensuite, créez un fichier `Router.svelte` pour définir vos routes :

```svelte fileName="src/Router.svelte"
<script lang="ts">
import { localeFlatMap } from "intlayer";
import Router from "svelte-spa-router";
import { wrap } from "svelte-spa-router/wrap";
import App from "./App.svelte";

const routes = Object.fromEntries(
    localeFlatMap(({locale, urlPrefix}) => [
    [
        urlPrefix || '/',
        wrap({
            component: App,
            props: {
                locale,
            },
        }),
    ],
    ])
);
</script>

<Router {routes} />
```

Mettez à jour votre `main.ts` pour monter le composant `Router` au lieu de `App` :

```typescript fileName="src/main.ts"
import { mount } from "svelte";
import Router from "./Router.svelte";

const app = mount(Router, {
  target: document.getElementById("app")!,
});

export default app;
```

Enfin, mettez à jour votre `App.svelte` pour recevoir la propriété `locale` et l'utiliser avec `useIntlayer` :

```svelte fileName="src/App.svelte"
<script lang="ts">
import type { Locale } from 'intlayer';
import { useIntlayer } from "svelte-intlayer";
import Counter from './lib/Counter.svelte';
import LocaleSwitcher from './lib/LocaleSwitcher.svelte';

let { locale }: { locale: Locale } = $props();

const content = $derived(useIntlayer('app', locale));
</script>

<main>
  <div class="locale-switcher-container">
    <LocaleSwitcher currentLocale={locale} />
  </div>

  <!-- ... reste de votre application ... -->
</main>
```

#### Configurer le routage côté serveur (optionnel)

Vous pouvez aussi utiliser `intlayerProxy` pour ajouter un routage côté serveur. Il détecte la locale dans l'URL et définit le cookie de locale. Sans locale dans l'URL, il en choisit une d'après les préférences de langue du navigateur ; si aucune n'est détectée, il redirige vers la locale par défaut.

> Notez que pour utiliser le `intlayerProxy` en production, vous devez déplacer le paquet `vite-intlayer` de `devDependencies` vers `dependencies`.

> Depuis Intlayer v9, `intlayerProxy()` est intégré au plugin `intlayer()` et activé par défaut (`routing.enableProxy: true`). L'enregistrer séparément, comme ci-dessous, est désormais facultatif : cela reste possible pour la rétrocompatibilité et pour contrôler l'ordre des plugins. Définissez `routing.enableProxy: false` pour le désactiver. Voir les [notes de version v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v9.md).

- [notes de version v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v9.md)

```typescript {3,7} fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    svelte(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={11} title="Modifier l’URL lors du changement de langue" isOptional={true}>

Pour permettre aux utilisateurs de changer de langue et de mettre à jour l’URL en conséquence, vous pouvez créer un composant `LocaleSwitcher`. Ce composant utilisera `getLocalizedUrl` de `intlayer` et `push` de `svelte-spa-router`.

```svelte fileName="src/lib/LocaleSwitcher.svelte"
<script lang="ts">
import { getLocaleName, getLocalizedUrl } from "intlayer";
import { useLocale } from "svelte-intlayer";
import { push } from "svelte-spa-router";

let { currentLocale }: { currentLocale?: string } = $props();

// Récupérer les informations de la locale
const { locale, availableLocales, setLocale } = useLocale();

// Gérer le changement de langue
const changeLocale = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const newLocale = target.value;
  // svelte-spa-router keeps the route in the URL hash
  const currentUrl = window.location.hash.slice(1) || "/";
  const url = getLocalizedUrl(currentUrl, newLocale);
  setLocale(newLocale);
  push(url);
};
</script>

<div class="locale-switcher">
  <select value={currentLocale ?? $locale} onchange={changeLocale}>
    {#each availableLocales ?? [] as loc}
      <option value={loc}>
        {getLocaleName(loc)}
      </option>
    {/each}
  </select>
</div>
```

</Step>
<Step number={12} title="Liens internationalisés" isOptional={true}>

Pour le SEO, il est recommandé de préfixer vos routes avec la locale (par exemple, `/about`, `/fr/about`).

```svelte fileName="src/lib/components/Link.svelte"
<script lang="ts">
  import type { Snippet } from "svelte";
  import { localizeHref } from "intlayer";
  import { useLocale } from "svelte-intlayer";

  let { href = "", children }: { href?: string; children?: Snippet } = $props();
  const { locale } = useLocale();

  // Helper pour préfixer l'URL
  const localizedHref = $derived(localizeHref(href, $locale));
</script>

<a href={localizedHref}>
  {@render children?.()}
</a>
```

Les liens externes, les chemins relatifs (`#faq`, `../`) et les fichiers (`/logo.png`) restent inchangés.

<Tabs group="localized-link">
  <Tab label="Composant" value="component">

Depuis le code, localisez la destination de la même façon. Avec le hook ci-dessous, `localizedPush("/about")` mène à `/fr/about` :

```typescript fileName="src/lib/useLocalizedPush.ts"
import { localizeHref } from "intlayer";
import { push } from "svelte-spa-router";
import { get } from "svelte/store";
import { useLocale } from "svelte-intlayer";

export const useLocalizedPush = () => {
  const { locale } = useLocale();

  return (location: string) => push(localizeHref(location, get(locale)));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Pour naviguer depuis le code, enveloppez le `push` de `svelte-spa-router` avec `localize` : `localizedPush("/about")` mène à `/fr/about`.

```typescript fileName="src/lib/navigation.ts"
import { push } from "svelte-spa-router";
import { localize } from "svelte-intlayer/navigation";

export const localizedPush = localize(push);
```

  </Tab>
</Tabs>

</Step>
<Step number={13} title="Extraire le contenu de vos composants" isOptional={true}>

Transformer à la main des milliers de fichiers existants prend du temps.

Le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) / [extracteur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) d'Intlayer transforme vos composants et en extrait le contenu.

- [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [extracteur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Pour le configurer, vous pouvez ajouter une section `compiler` dans votre fichier `intlayer.config.ts` :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Reste de votre configuration
  compiler: {
    /**
     * Indique si le compilateur doit être activé.
     */
    enabled: true,

    /**
     * Indique si les composants doivent être sauvegardés après avoir été transformés. De cette façon, le compilateur peut être exécuté une seule fois pour transformer l'application, puis il peut être supprimé.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Commande d'extraction">

Exécutez l'extracteur pour transformer vos composants et extraire le contenu

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Compilateur Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Depuis la v9, `intlayerCompiler` est inclus dans le plugin `intlayer`. Vous n'avez donc pas besoin de l'ajouter manuellement.

 </Tab>
 <Tab value='intlayer < 9'>

Mettez à jour votre fichier `vite.config.ts` pour inclure le plugin `intlayerCompiler` :

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Ajoute le plugin du compilateur
  ],
});
```

 </Tab>
 </Tabs>

Buildez votre application pour transformer vos composants et extraire le contenu

```bash packageManager="npm"
npm run build # Ou npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Ou pnpm run dev
```

```bash packageManager="yarn"
yarn build # Ou yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>
</Step>

</Steps>

### (Facultatif) Sitemap et robots.txt (génération au build)

Les utilitaires `generateSitemap` et `getMultilingualUrls` d'Intlayer produisent un `sitemap.xml` et un `robots.txt` multilingues, prêts pour les crawlers, à écrire dans votre dossier `public/`. Lancez un petit script Node **avant** Vite (par exemple avec les hooks npm `predev` / `prebuild`) pour que les fichiers existent au build ou quand l'application est servie.

#### Sitemap

Le générateur de sitemap Intlayer tient compte de vos locales et ajoute les métadonnées attendues par les moteurs.

> Le sitemap généré prend en charge l’espace de noms `xhtml:link` (extensions hreflang). Contrairement aux générateurs qui ne listent que des URL brutes, Intlayer relie de façon bidirectionnelle toutes les versions linguistiques d’une même page (par ex. `/about`, `/fr/about` ou `/about?locale=fr` selon votre mode de routage), ce qui aide les crawlers.

#### Robots.txt

Utilisez `getMultilingualUrls` pour que les règles `Disallow` couvrent toutes les variantes localisées des chemins sensibles.

#### 1. Créer `generate-seo.mjs` à la racine du projet

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

Le paquet `intlayer` doit être installé pour que le script puisse l’importer. Définissez `SITE_URL` dans l’environnement pour la production (par ex. en CI).

> Préférez `generate-seo.mjs` pour l’ESM Node. Avec `generate-seo.js`, assurez-vous que `"type": "module"` est présent dans `package.json`, ou activez l’ESM côté Node.

#### 2. Lancer le script avant Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Adaptez les commandes si vous utilisez pnpm ou yarn. Vous pouvez aussi appeler ce script depuis la CI ou une autre étape de votre pipeline.

### Configuration Git

Il est recommandé d’ignorer les fichiers générés par Intlayer. Cela vous permet d’éviter de les commettre dans votre dépôt Git.

Pour ce faire, vous pouvez ajouter les instructions suivantes dans votre fichier `.gitignore` :

```bash
#  Ignorer les fichiers générés par Intlayer
.intlayer
```

### Extension VS Code

Pour améliorer votre expérience de développement avec Intlayer, vous pouvez installer l’extension officielle **Intlayer VS Code Extension**.

- [Installer depuis le VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Cette extension offre :

- **Autocomplétion** pour les clés de traduction.
- **Détection d’erreurs en temps réel** pour les traductions manquantes.
- **Aperçus en ligne** du contenu traduit.
- **Actions rapides** pour créer et mettre à jour facilement les traductions.

Pour plus de détails sur l’utilisation de l’extension, consultez la [documentation de l’extension Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md).

![F12 sur useIntlayer dans Home.tsx ouvre le fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

- [documentation de l’extension Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

### Aller plus loin

Pour aller plus loin, vous pouvez implémenter l’[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) ou externaliser votre contenu en utilisant [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Questions fréquentes

<FAQ>

<Question title="Quelles sont les différentes solutions pour internationaliser une application Vite et Svelte ?">

Vite n'a pas d'avis sur l'i18n, le choix vient donc de l'écosystème Svelte :

- **`svelte-i18n`** et **`typesafe-i18n`** : des catalogues de messages basés sur des stores enregistrés globalement.
- **`Paraglide`** : des messages compilés, centrés uniquement sur la couche de messages.
- **`Intlayer`** : contenu déclaré [à côté de chaque composant](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md) et compilé par le plugin Vite au moment du build, entièrement typé, avec traduction par IA, un éditeur visuel et Intlayer Studio.

Le gain propre à Vite est que les traductions sont résolues et tree-shakées au moment de la compilation au lieu d'être récupérées en JSON à l'exécution, si bien qu'une page ne livre que les entrées qu'elle affiche. Voir [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle Svelte ?">

Bien moins qu'une configuration basée sur des espaces de noms, car une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Le compilateur au moment du build remplace les appels `useIntlayer` par les entrées de dictionnaire exactes qu'un composant utilise, si bien que les clés inutilisées et les langues inutilisées sont éliminées, et les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) répartissent le reste par locale. Taille de la bibliothèque mesurée sur Svelte, en gzip : 3,8 Kio pour `svelte-intlayer`, 16,6 Kio pour `svelte-i18n`, 1,8 Kio pour `paraglide-js`. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)

</Question>
<Question title="Puis-je migrer depuis `svelte-i18n` ou `typesafe-i18n` sans réécrire mes composants ?">

En grande partie. Suivez le [guide de migration Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md) pour transférer le contenu. Vous pouvez aussi migrer progressivement : le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) conserve vos catalogues JSON existants comme source de vérité et génère les dictionnaires Intlayer à partir d'eux, si bien que les deux couches restent synchronisées pendant que vous déplacez les composants un par un.

- [guide de migration Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)
- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) conserve vos fichiers `/messages/{locale}/{namespace}.json` comme source de vérité et génère les dictionnaires Intlayer à partir d'eux, dans les deux sens. Un [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fait de même pour les catalogues gettext, et les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent de séparer le contenu par langue au lieu de regrouper les locales dans un seul fichier.

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. Lancez `npx intlayer extract` et Intlayer lit vos composants, en extrait les chaînes destinées aux utilisateurs et écrit un fichier `.content` à côté de chacun, de sorte que vous relisez un diff plutôt que de copier des chaînes dans un catalogue une par une. L'étape 13 de ce guide le détaille.

Pour un pipeline entièrement automatisé, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose au moment du build : il analyse votre code source JSX, TSX, Vue et Svelte à chaque changement, génère les dictionnaires et les garde synchronisés via le remplacement de module à chaud, de sorte qu'il n'y a plus aucune clé à maintenir à la main.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

Deux limites méritent d'être connues avant d'activer le compilateur. Il fonctionne par analyse statique : les chaînes qui n'existent qu'à l'exécution, comme les codes d'erreur d'API ou les champs de CMS, restent hors de portée. Et il doit distinguer le texte destiné aux utilisateurs de la logique applicative comme `className="active"` ou un code de statut, ce qui nécessite quelques annotations dans une grande base de code. La [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) évite les deux en vous gardant dans la boucle.

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : passez d'une clé `useIntlayer` au fichier de contenu qui la déclare, extrayez du contenu depuis un composant, et lancez build, fill, test, push et pull depuis la palette de commandes ou un onglet Intlayer dédié.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même connaissance dans tout éditeur qui parle LSP, avec aller à la définition, rechercher toutes les références, aperçus au survol d'une valeur traduite, autocomplétion des clés et des champs, et un avertissement lorsqu'une clé n'est déclarée nulle part. Il résout aussi les appels `i18next`, `react-i18next`, `next-intl` et `use-intl`, ce qui aide pendant la migration.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : expose la documentation et la CLI d'Intlayer à Cursor, VS Code, Claude Desktop, Claude Code et ChatGPT, afin qu'un assistant réponde à partir de la documentation actuelle au lieu de deviner, et puisse exécuter lui-même des commandes telles que `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : des compétences ciblées telles que `intlayer-config`, `intlayer-cli` et `intlayer-content`, plus une par framework, qui apprennent à un agent votre configuration de routage et les types de nœuds de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : `no-raw-text` signale les chaînes codées en dur, avec d'autres règles pour les clés de dictionnaire statiques et le contenu inutilisé.

</Question>
<Question title="Comment utiliser du contenu traduit dans un composant Svelte ?">

Appelez `useIntlayer` dans votre composant et lisez le contenu renvoyé. La valeur est réactive, si bien que changer la locale réaffiche les composants qui l'utilisent sans rechargement de page. L'étape 6 montre le composant, et l'étape 8 couvre l'affichage du contenu Markdown et HTML.

</Question>
<Question title="Puis-je destructurer le contenu renvoyé par `useIntlayer` ?">

Oui, avec `$derived`. `useIntlayer` renvoie un store Svelte, donc `const { title } = useIntlayer("app")` donne `undefined`. Lisez d'abord le store avec `$`, puis destructurez-le :

```svelte
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("app");
  const { title } = $derived($content);
</script>

<h1>{title}</h1>
```

`$derived` garde chaque champ synchronisé avec la locale. Sans lui, `const { title } = $content` lit le contenu une seule fois et ne se met pas à jour quand la locale change.

</Question>
<Question title="Intlayer fonctionne-t-il avec le serveur de développement Vite et le rechargement à chaud ?">

Oui. Le plugin Vite `intlayer()` surveille vos fichiers `.content.ts` et reconstruit les dictionnaires affectés à l'enregistrement, si bien que les modifications apparaissent sans redémarrer le serveur de développement, et les types générés sont régénérés en même temps afin que l'autocomplétion reste synchronisée.

</Question>
<Question title="Comment mettre en place un routage localisé ?">

Les étapes 10 et 11 couvrent les routes localisées et la réécriture de l'URL lorsque la locale change, et l'étape 12 couvre les liens internationalisés. `routing.mode` décide du schéma d'URL : `"prefix-no-default"` (la valeur par défaut, `/about` et `/fr/about`), `"prefix-all"`, `"no-prefix"` (résolue à partir d'un cookie, d'un en-tête ou d'un domaine) ou `"search-params"` (`/about?locale=fr`). Voir la [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Question>
<Question title="Comment prendre en charge les langues de droite à gauche telles que l'arabe ou l'hébreu ?">

Utilisez `getHTMLTextDir` : il renvoie `ltr`, `rtl` ou `auto` pour une locale, vous liez donc `lang` et `dir` sur l'élément racine à partir de la locale active et laissez vos propriétés logiques CSS gérer le reste.

</Question>
<Question title="Comment gérer les métadonnées SEO dans une application Vite rendue côté client ?">

Réglez `lang` et `dir` sur l'élément `html` à partir de la locale active, et émettez des alternates `hreflang` pour chaque locale déclarée avec `getMultilingualUrls`, y compris `x-default`. Pour les pages qui doivent être explorées de manière fiable, préférez une configuration prérendue ou rendue côté serveur.

</Question>
<Question title="Comment traduire l'application automatiquement avec l'IA ?">

Lancez `npx intlayer fill`. Il remplit les traductions manquantes avec le LLM de votre choix, en utilisant votre propre fournisseur et votre clé d'API, et `--git-diff` limite l'exécution au contenu modifié sur la branche. Voir la [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md) et l'[intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md).

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)

</Question>
<Question title="Intlayer prend-il en charge les pluriels, le genre et le texte enrichi ?">

Oui : les [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md), le [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md), les conditions, les [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md), le [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md) et les [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md) pour les nombres, les dates et les devises.

- [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)
- [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)
- [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md)

</Question>
<Question title="Comment les traducteurs peuvent-ils modifier le contenu sans toucher au code ?">

Via l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md), qui tourne sur votre propre infrastructure et permet à quiconque de modifier le texte sur place sur l'application en cours d'exécution, ou [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md), qui externalise le contenu afin qu'il puisse changer sans déploiement.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Question>
<Question title="Intlayer est-il gratuit et open source ?">

Oui, sous licence MIT, usage commercial inclus. Studio hébergé est un service payant optionnel qui peut aussi être [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
