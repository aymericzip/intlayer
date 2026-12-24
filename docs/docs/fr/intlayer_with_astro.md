---
createdAt: 2024-03-07
updatedAt: 2026-12-23
priority: 10
title: "Astro i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans Astro : routes localisées, pages .astro et îlots traduits, balises hreflang et sitemap multilingue."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Vite
  - React
  - i18n
  - JavaScript
slugs:
  - doc
  - environment
  - astro
applicationTemplate: https://github.com/aymericzip/intlayer-astro-template
applicationShowcase: https://astro.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Utiliser les règles de contenu à la place de `contentDir` et `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Ajouter les liens localisés : `localizeHref`, `localize` et l'option `navigation`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Ajout des hooks useIntlayer / useLocale et du middleware Astro.locals à astro-intlayer"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajout de la commande init"
  - version: 6.2.0
    date: 2025-10-03
    changes: "Mise à jour de l'intégration Astro, de la configuration et de l'utilisation"
author: aymericzip
---

# Traduire votre site Astro avec Intlayer

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-astro-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Démo" value="demo">

<iframe
  src="https://astro.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo - intlayer-astro-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Table des matières

<TOC/>

## Pourquoi Intlayer plutôt que des alternatives ?

Par rapport aux solutions principales telles que `astro-i18n` ou `i18next`, Intlayer est une solution dotée d'optimisations intégrées telles que :

<AccordionGroup>
<Accordion header="Support complet d'Astro">

Intlayer est optimisé pour s'intégrer parfaitement avec Astro en proposant le **routage multilingue**, la génération de **sitemap** et toutes les fonctionnalités nécessaires pour mettre à l'échelle votre internationalisation (i18n).

</Accordion>
<Accordion header="Taille du bundle">

Les pages ne chargent que le contenu qu'elles utilisent, pas des fichiers JSON entiers. Intlayer vous aide à **réduire la taille de votre bundle et de vos pages jusqu'à 50 %**.

</Accordion>
<Accordion header="Maintenabilité">

Un contenu rattaché à son composant est **plus facile à maintenir** : dupliquez ou supprimez le dossier d'une fonctionnalité sans passer en revue toute la codebase de contenu. Il est aussi **entièrement typé**. C'est surtout important dans les grandes applications.

</Accordion>
<Accordion header="Prêt pour les agents IA">

La colocalisation du contenu **réduit le contexte nécessaire** aux grands modèles de langage (LLM). Intlayer est également livré avec une suite d'outils, tels qu'une **CLI** pour vérifier les traductions manquantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**, afin de rendre l'expérience développeur (DX) encore plus fluide pour les agents IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

Automatisez les traductions dans votre pipeline CI/CD en utilisant le LLM de votre choix au coût de votre propre fournisseur d'IA. Intlayer propose également un **compilateur** pour automatiser l'extraction de contenu, ainsi que [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) pour vous aider à **traduire en arrière-plan**.

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performances">

Associer de gros fichiers JSON à vos composants peut ralentir les performances et impacter la réactivité. Intlayer optimise le chargement du contenu directement au moment du **build**.

</Accordion>
<Accordion header="Collaboration avec les non-développeurs">

Bien plus qu'une simple solution i18n, Intlayer propose un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** pour gérer votre contenu multilingue en **temps réel**. Cela rend la collaboration avec les traducteurs, concepteurs-rédacteurs et autres membres de l'équipe extrêmement simple. Le contenu peut être stocké localement et/ou à distance.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guide étape par étape pour configurer Intlayer dans Astro

Voir le [Modèle d'application](https://github.com/aymericzip/intlayer-astro-template) sur GitHub.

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
- ajoute l'intégration `intlayer()` à `astro.config.mjs`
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
npm install intlayer astro-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer astro-intlayer
```

```bash packageManager="yarn"
yarn add intlayer astro-intlayer
```

```bash packageManager="bun"
bun add intlayer astro-intlayer
```

- **intlayer**
  Le package de base qui fournit des outils d’internationalisation pour la gestion de la configuration, les traductions, la [déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), la transpilation et les [commandes CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- **astro-intlayer**
  Inclut le plugin d'intégration pour Astro pour intégrer Intlayer avec le [bundler Vite](https://vite.dev/guide/why.html#why-bundle-for-production), un middleware qui résout la locale de chaque requête dans `Astro.locals.intlayer`, ainsi que les hooks `useIntlayer` / `useDictionary` / `useLocale`. Le même chemin d'importation résout vers l'implémentation serveur dans votre frontmatter `.astro` et vers l'implémentation client (basée sur `vanilla-intlayer`) dans les blocs `<script>`.

</Step>
<Step number={3} title="Configurer votre projet">

### Architecture

L'intégration `intlayer()`, enregistrée dans `astro.config.ts`, compile vos dictionnaires et ajoute un middleware qui place la locale de chaque requête sur `Astro.locals.intlayer`. Les pages vivent sous un segment rest `src/pages/[...locale]/` : la locale par défaut n'a pas de préfixe, chaque autre locale a sa propre URL. Les fichiers `.astro` lisent le contenu avec `useIntlayer` / `useLocale`, et les déclarations de contenu sont placées à côté de vos composants dans `src/`.

```bash
.
├── src
│   ├── app.content.tsx               # App content declaration
│   ├── components
│   │   └── LocaleSwitcher.astro      # Locale switcher component
│   └── pages
│       ├── [...locale]
│       │   └── index.astro           # Localized page (rest param also serves the default locale)
│       ├── robots.txt.ts             # robots.txt endpoint
│       └── sitemap.xml.ts            # Localized sitemap endpoint
├── astro.config.ts                   # Astro config with the intlayer() integration
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configuration

Créez un fichier de configuration pour définir les langues de votre application :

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

> Via ce fichier de configuration, vous pouvez configurer les URL localisées, les redirections du middleware, les noms des cookies, l'emplacement et l'extension de vos déclarations de contenu, désactiver les logs Intlayer dans la console, et plus encore. Pour une liste complète des paramètres disponibles, consultez la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={4} title="Intégrer Intlayer dans votre configuration Astro">

Ajoutez le plugin intlayer à votre configuration Astro.

```typescript fileName="astro.config.ts"
// @ts-check

import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer()],
});
```

> Le plugin d'intégration `intlayer()` est utilisé pour intégrer Intlayer avec Astro. Il assure la construction des fichiers de déclaration de contenu et les surveille en mode développement. Il définit les variables d'environnement Intlayer au sein de l'application Astro. De plus, il fournit des alias pour optimiser les performances. `site` définit `Astro.site`, nécessaire aux liens canonical et hreflang ci-dessous.

</Step>
<Step number={5} title="Déclarer votre contenu">

Créez et gérez vos déclarations de contenu pour stocker vos traductions :

```tsx fileName="src/app.content.tsx"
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

> Vos déclarations de contenu peuvent être définies n'importe où dans votre application : tous les fichiers `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` du projet sont lus. Pour restreindre où ils sont cherchés, utilisez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

> Pour plus d'informations, consultez la [documentation de déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [documentation de déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

</Step>
<Step number={6} title="Utiliser le contenu dans Astro">

Consommez vos dictionnaires dans les fichiers `.astro` avec les hooks exportés par `astro-intlayer`. Ils partagent les signatures de `react-intlayer` : `useIntlayer("key")` renvoie le contenu d'un dictionnaire et `useLocale()` la locale actuelle, sans aucun argument à transmettre.

L'intégration enregistre le middleware `astro-intlayer` avant votre `src/middleware.ts`. Pour chaque requête, il résout la locale à partir du préfixe d'URL, puis de la locale persistée par le client (cookie ou en-tête), puis de `Accept-Language`, et la stocke dans `Astro.locals.intlayer`. Les pages pré-rendues n'utilisent que l'URL, car elles sont générées une seule fois pour tous les visiteurs.

Vous devez également ajouter des métadonnées SEO telles que les liens hreflang et canoniques à chaque page et inclure un sélecteur de langue pour permettre aux utilisateurs de changer de langue.

```astro fileName="src/pages/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  defaultLocale,
  localeMap,
  getHTMLTextDir,
} from "intlayer";
import LocaleSwitcher from "../components/LocaleSwitcher.astro";

// Locale résolue par le middleware (ex. /es/about -> 'es')
const { locale } = useLocale();

// Contenu du dictionnaire 'app' pour cette locale
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <!-- Canonical link: Tells search engines which is the primary version of this page -->
    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    <!-- Hreflang: Tell Google about all localized versions -->
    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <!-- x-default: Fallback for users in unmatched languages -->
    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <h1>{title}</h1>
    </main>
  </body>
</html>
```

> `Astro.locals.intlayer` expose également `locale`, `defaultLocale` et `availableLocales` à vos propres middlewares et points de terminaison. Passez une locale ou un sélecteur en second argument (`useIntlayer("app", "fr")`, `useIntlayer("faq", { item: 2 })`) pour surcharger la locale de la requête pour un appel.
>
> Les nœuds de contenu s'affichent comme du texte dans les templates `.astro`, y compris avec l'éditeur visuel activé : `{title}` fonctionne donc dans `<title>` et dans la page. Lisez `.value` là où une prop est typée `string`, par exemple `<Layout title={title.value} />`.

</Step>
<Step number={7} title="Routage localisé">

Pour servir les pages localisées, y compris la locale par défaut sans préfixe, utilisez un paramètre rest `[...locale]`, par exemple `src/pages/[...locale]/index.astro` :

```astro fileName="src/pages/[...locale]/index.astro"
---
import { useIntlayer, useLocale } from "astro-intlayer";
import {
  getLocalizedUrl,
  getPrefix,
  localeMap,
  defaultLocale,
  getHTMLTextDir,
} from "intlayer";
import LocaleSwitcher from "../../components/LocaleSwitcher.astro";

export const getStaticPaths = () => {
  return localeMap(({ locale }) => ({
    params: { locale: getPrefix(locale).localePrefix },
  }));
};

const { locale } = useLocale();
const { title } = useIntlayer("app");
---

<!doctype html>
<html lang={locale} dir={getHTMLTextDir(locale)}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>

    <link
      rel="canonical"
      href={new URL(getLocalizedUrl(Astro.url.pathname, locale), Astro.site)}
    />

    {
      localeMap(({ locale: mapLocale }) => (
        <link
          rel="alternate"
          hreflang={mapLocale}
          href={new URL(
            getLocalizedUrl(Astro.url.pathname, mapLocale),
            Astro.site
          )}
        />
      ))
    }

    <link
      rel="alternate"
      hreflang="x-default"
      href={new URL(
        getLocalizedUrl(Astro.url.pathname, defaultLocale),
        Astro.site
      )}
    />
  </head>
  <body>
    <LocaleSwitcher />
    <h1>{title}</h1>
  </body>
</html>
```

> **Note sur la configuration du routage :**
> La structure des dossiers dépend du réglage `routing.mode` de votre `intlayer.config.ts` :
>
> - **`prefix-no-default` (par défaut) :** la locale par défaut n'a pas de préfixe, les autres en ont un. Utilisez `[...locale]`.
> - **`prefix-all` :** chaque URL a un préfixe de locale. Un dossier `[locale]` standard suffit si vous ne gérez pas la racine séparément.
> - **`search-params` ou `no-prefix` :** pas de dossier de locale. La locale vient des paramètres de recherche ou des cookies.

### Liens internationalisés

`<a href="/about">` mène les lecteurs français vers la page anglaise. Localisez vos liens pour la locale courante avec `localizeHref` :

```astro fileName="src/components/LocalizedLink.astro"
---
import { localizeHref } from "intlayer";
import { useLocale } from "astro-intlayer";
import type { HTMLAttributes } from "astro/types";

type Props = HTMLAttributes<"a"> & { href: string };

const { href, ...attributes } = Astro.props;
const { locale } = useLocale();
---

<a href={localizeHref(href, locale)} {...attributes}><slot /></a>
```

Les liens externes, les chemins relatifs (`#faq`, `../`) et les fichiers (`/logo.png`) restent inchangés.

<Tabs group="localized-link">
  <Tab label="Composant" value="component">

Dans un `<script>`, localisez la destination de la même façon. Avec la fonction ci-dessous, `localizedNavigate("/about")` mène à `/fr/about` :

```ts fileName="src/scripts/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { getLocaleFromPath, localizeHref } from "intlayer";

export const localizedNavigate = (
  href: string,
  options?: Parameters<typeof navigate>[1]
) =>
  navigate(
    localizeHref(href, getLocaleFromPath(window.location.href)),
    options
  );
```

  </Tab>
  <Tab label="localize()" value="localize">

Dans un `<script>`, enveloppez `navigate` (`astro:transitions/client`) avec `localize` : `localizedNavigate("/about")` mène à `/fr/about`.

```ts fileName="src/scripts/localizedNavigate.ts"
import { navigate } from "astro:transitions/client";
import { localize } from "astro-intlayer/navigation";

export const localizedNavigate = localize(navigate);
```

- Passez `locale` pour naviguer vers une autre langue : `localize(navigate, { locale: "es" })("/about")` mène à `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

L'option `navigation` localise les éléments `<a>` de vos fichiers `.astro` et `navigate` (`astro:transitions/client`) au build, dans votre code uniquement : `<a href="/about">` mène à `/fr/about`, sans `LocalizedLink`.

```ts fileName="astro.config.ts"
import { intlayer } from "astro-intlayer";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.com",
  integrations: [intlayer({ navigation: true })],
});
```

Avec le plugin, les liens suivent la langue courante. Un lien vers une autre langue, comme dans un sélecteur de langue, la nomme avec `hreflang` : `<a href="/about" hreflang="es">` mène à `/es/about`.

  </Tab>
</Tabs>

</Step>
<Step number={8} title="Ajouter un sélecteur de langue">

Pour permettre aux utilisateurs de basculer entre les langues, vous pouvez créer un composant `LocaleSwitcher`. Ce composant doit afficher une liste de toutes les locales prises en charge et lier vers la même page dans chaque langue.

```astro fileName="src/components/LocaleSwitcher.astro"
---
import { useLocale } from "astro-intlayer";
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";

const { locale, availableLocales } = useLocale();
const pathWithoutLocale = getPathWithoutLocale(Astro.url.pathname);
---

<nav aria-label="Languages">
  <ul>
    {
      availableLocales.map((localeItem) => (
        <li key={localeItem} class="p-1">
          <a
            href={getLocalizedUrl(pathWithoutLocale, localeItem)}
            hreflang={localeItem}
            data-locale={localeItem}
            aria-current={localeItem === locale ? "page" : undefined}
          >
            {getLocaleName(localeItem)}
          </a>
        </li>
      ))
    }
  </ul>
</nav>

<script>
  // Dans le navigateur, le même import résout vers l'implémentation client
  import { useLocale } from "astro-intlayer";
  import { getLocalizedUrl, type LocalesValues } from "intlayer";

  // Persiste le choix dans le cookie de locale, puis navigue vers l'URL localisée
  const { setLocale } = useLocale({
    onLocaleChange: (newLocale) => {
      window.location.href = getLocalizedUrl(window.location.pathname, newLocale);
    },
  });

  const localeLinks = document.querySelectorAll("[data-locale]");

  localeLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const locale = link.getAttribute("data-locale") as LocalesValues;

      event.preventDefault();
      setLocale(locale);
    });
  });
</script>

<style>
  nav {
    display: flex;
    gap: 1rem;
  }
  ul {
    display: flex;
    list-style: none;
    padding: 0;
    margin: 0;
    gap: 0.5rem;
  }
  a[aria-current="page"] {
    font-weight: bold;
    text-decoration: underline;
  }
</style>
```

> **Note sur la persistance :**
> `setLocale` issu de `useLocale` côté client enregistre la préférence de langue de l'utilisateur dans un cookie. Cela permet à Intlayer de mémoriser le choix et de rediriger automatiquement l'utilisateur vers sa langue préférée lors de ses visites ultérieures : les pages rendues à la demande (un adaptateur avec `output: 'server'` ou `prerender = false`) sont redirigées par le middleware Intlayer avant l'envoi du moindre HTML, tandis que les pages pré-rendues, servies sous forme de fichiers statiques, sont redirigées par un petit script injecté par l'intégration dans chaque page. Définissez `routing.enableProxy` sur `false` pour désactiver les deux. Dans `astro dev`, le cookie est ignoré comme source de redirection à moins que `routing.enableProxy` ne soit défini sur `true`, évitant ainsi qu'un cookie obsolète ne détourne les pages sur lesquelles vous travaillez.
>
> **Interopérabilité serveur / client :**
> `astro-intlayer` résout vers ses hooks serveur dans le frontmatter (en lisant `Astro.locals`) et vers les hooks client de `vanilla-intlayer` dans les blocs `<script>` et les îles (islands), avec les mêmes noms et structures de contenu. `setLocale` et `onChange` n'agissent que sur le client, appelez `installIntlayer()` une fois pour initialiser le store client. `astro-intlayer/client` expose l'entrée client explicitement.

</Step>
<Step number={9} title="Sitemap et Robots.txt">

Intlayer fournit des utilitaires pour créer dynamiquement vos sitemaps localisés et fichiers robots.txt.

#### Sitemap

Intlayer est livré avec un générateur de sitemap intégré pour vous aider à créer facilement un sitemap pour votre application. Il gère les routes localisées et ajoute les métadonnées nécessaires pour les moteurs de recherche.

> Le sitemap généré par Intlayer prend en charge l'espace de noms `xhtml:link` (Hreflang XML Extensions). Contrairement aux générateurs de sitemap par défaut qui ne répertorient que les URL brutes, Intlayer crée automatiquement les liens bidirectionnels requis entre toutes les versions linguistiques d'une page (par exemple, `/about`, `/fr/about` et `/es/about`). Cela garantit que les moteurs de recherche indexent et servent correctement la bonne version linguistique au bon public.

Créez `src/pages/sitemap.xml.ts` pour générer un sitemap incluant toutes vos routes localisées.

```typescript fileName="src/pages/sitemap.xml.ts"
import type { APIRoute } from "astro";
import { generateSitemap, type SitemapUrlEntry } from "intlayer";

const pathList: SitemapUrlEntry[] = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

export const GET: APIRoute = () => {
  const xmlOutput = generateSitemap(pathList, {
    siteUrl: "https://example.com",
  });

  return new Response(xmlOutput, {
    headers: { "Content-Type": "application/xml" },
  });
};
```

#### Robots.txt

Créez `src/pages/robots.txt.ts` pour gérer le crawl des moteurs de recherche.

```typescript fileName="src/pages/robots.txt.ts"
import type { APIRoute } from "astro";
import { getMultilingualUrls } from "intlayer";

const getAllMultilingualUrls = (urls: string[]) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)) as string[]);

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

export const GET: APIRoute = ({ site }) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    ...disallowedPaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${new URL("/sitemap.xml", site).href}`,
  ].join("\n");

  return new Response(robotsTxt, {
    headers: { "Content-Type": "text/plain" },
  });
};
```

</Step>
<Step number={10} title="Continuer l'utilisation de vos frameworks préférés">

Continuez à construire votre application en utilisant vos frameworks préférés.

- [Intlayer avec React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_react.md)
- [Intlayer avec Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_vue.md)
- [Intlayer avec Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_svelte.md)
- [Intlayer avec Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_solid.md)
- [Intlayer avec Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_preact.md)
- [Intlayer avec Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_lit.md)
</Step>

<Step number={11} title="Extracter le contenu de vos composants" isOptional={true}>

Si vous avez une base de code existante, transformer des milliers de fichiers peut prendre beaucoup de temps.

Pour faciliter ce processus, Intlayer propose un [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) / [extracteur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) pour transformer vos composants et extraire le contenu.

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

### Configuration TypeScript

Intlayer utilise l'augmentation de module pour tirer parti de TypeScript et rendre votre codebase plus robuste.

<Columns>
  <Column>

![Autocomplétion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Erreur de traduction](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

Assurez-vous que votre configuration TypeScript inclut les types autogénérés.

```json5 fileName="tsconfig.json"
{
  // ... Vos configurations TypeScript existantes
  "include": [
    // ... Vos configurations TypeScript existantes
    ".intlayer/**/*.ts", // Inclure les types autogénérés
  ],
}
```

### Configuration Git

Il est recommandé d'ignorer les fichiers générés par Intlayer. Cela vous permet d'éviter de les committer dans votre dépôt Git.

Pour ce faire, vous pouvez ajouter les instructions suivantes à votre fichier `.gitignore` :

```bash
# Ignorer les fichiers générés par Intlayer
.intlayer
```

### Extension VS Code

Pour améliorer l'expérience de développement avec Intlayer, vous pouvez installer l'**extension VS Code Intlayer officielle**.

- [Installer depuis le VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Cette extension fournit :

- **L'autocomplétion** pour vos clés de traduction.
- **La détection d'erreurs en temps réel** pour les traductions manquantes.
- **Un aperçu en ligne** du contenu traduit.
- **Des actions rapides** pour créer et mettre à jour vos traductions facilement.

Pour plus d'informations sur l'utilisation de l'extension, consultez la [documentation de l'extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md).

- [documentation de l'extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

### Aller plus loin

Vous pouvez également implémenter l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) ou externaliser votre contenu en utilisant un [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Questions fréquentes

<FAQ>

<Question title="Quelles sont les différentes solutions pour internationaliser un site Astro ?">

Astro fournit une option `i18n` au niveau du routage qui gère les préfixes de locale et les redirections, mais elle ne gère pas le contenu lui-même : vous avez donc toujours besoin d'une couche de messages :

- **L'`i18n` intégrée d'Astro** plus des dictionnaires JSON ou TypeScript écrits à la main : aucune dépendance, mais aucun typage, aucune règle de pluriel et aucun outil.
- **`i18next`** ou **`vue-i18n` / `svelte-i18n`** à l'intérieur des îlots : une bibliothèque complète par framework d'îlot, chacune avec son propre catalogue.
- **`Intlayer`** : une seule couche de contenu partagée par les pages Astro et tous les frameworks d'îlot, compilée au moment du build, entièrement typée, avec traduction par IA, un éditeur visuel et Intlayer Studio.

Le gain propre à Astro est que le même dictionnaire sert une page `.astro` et un îlot React, Vue, Svelte, Solid, Preact ou Lit, au lieu d'une bibliothèque d'i18n par runtime d'îlot. Voir [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md).

- [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md)

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle Astro ?">

Bien moins qu'une configuration à base de namespaces, car une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Les pages Astro rendues au build livrent du HTML traduit et aucun dictionnaire, seuls les îlots en reçoivent un. Le compilateur résout chaque appel de contenu vers les entrées que le composant utilise, et les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) répartissent le reste par locale. Face aux alternatives habituelles, Intlayer réduit la taille du bundle et des pages jusqu'à 50 %. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `i18next` ou un dictionnaire écrit à la main sans réécrire mes composants ?">

En grande partie. Transférez le contenu avec le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md). Pour procéder progressivement, le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) garde vos catalogues JSON comme source de vérité et génère les dictionnaires à partir d'eux pendant que vous migrez les composants un par un. Les deux couches restent synchronisées pendant la migration.

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) conserve vos fichiers `/messages/{locale}/{namespace}.json` comme source de vérité et génère les dictionnaires Intlayer à partir d'eux, dans les deux sens. Un [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fait de même pour les catalogues gettext, et les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent de séparer le contenu par langue au lieu de regrouper les locales dans un seul fichier.

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. `npx intlayer extract` extrait les strings destinées aux utilisateurs de vos composants vers un fichier `.content` à côté de chacun, et vous relisez un diff. Voir l'étape 11 de ce guide. Vous ne copiez pas les chaînes une par une dans un catalogue.

Pour un pipeline entièrement automatisé, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose au moment du build : il analyse votre code source JSX, TSX, Vue et Svelte à chaque changement, génère les dictionnaires et les garde synchronisés via le remplacement de module à chaud, de sorte qu'il n'y a plus aucune clé à maintenir à la main.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

Le compilateur a deux limites. Il repose sur l'analyse statique : les strings qui n'existent qu'à l'exécution (codes d'erreur d'API, champs de CMS) restent hors de portée. Et il doit distinguer le texte destiné aux utilisateurs de la logique comme `className="active"` ou un code de statut, ce qui demande quelques annotations dans une grande codebase. La [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) évite les deux en vous gardant dans la boucle.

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
<Question title="Intlayer fonctionne-t-il à l'intérieur des îlots Astro ?">

Oui. `astro-intlayer` couvre le côté `.astro` et chaque framework d'îlot a son propre binding : un îlot reçoit la locale de la page au lieu de la résoudre à nouveau. Voir les guides [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_react.md), [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_vue.md) et [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_svelte.md), entre autres.

- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_svelte.md)

</Question>
<Question title="Le contenu traduit est-il livré en HTML statique ?">

Oui. Astro rend les pages au moment du build par défaut, et Intlayer résout le contenu pendant ce rendu, si bien que les pages localisées sont du HTML statique simple. Seuls les îlots qui doivent changer de locale à l'exécution reçoivent un dictionnaire, et uniquement pour la locale qu'ils affichent.

</Question>
<Question title="Comment mettre en place un routage localisé et un sélecteur de langue ?">

Les étapes 7 et 8 de ce guide le couvrent. `routing.mode` contrôle si la locale par défaut est préfixée (`"prefix-no-default"`), si toutes les locales le sont (`"prefix-all"`), ou si la locale vit en dehors du chemin (`"no-prefix"` ou `"search-params"`). `getLocalizedUrl` réécrit le chemin actuel dans la langue cible afin qu'un sélecteur garde le lecteur sur la même page.

</Question>
<Question title="Comment générer un sitemap localisé et des balises hreflang ?">

L'étape 9 couvre `sitemap.xml` et `robots.txt`. `getMultilingualUrls` construit l'URL alternative de chaque locale déclarée. Ajoutez `x-default` avec `getLocalizedUrl` et `defaultLocale`, comme à l'étape 6. Les moteurs de recherche utilisent ces liens, `x-default` compris, pour servir la bonne version linguistique d'une page.

</Question>
<Question title="Comment traduire un site Astro automatiquement avec l'IA ?">

Lancez `npx intlayer fill`. Il remplit les traductions manquantes avec le LLM de votre choix, en utilisant votre propre fournisseur et votre clé d'API, et `--git-diff` limite l'exécution au contenu modifié sur la branche. Voir la [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md) et l'[intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md).

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)

</Question>
<Question title="Intlayer prend-il en charge les pluriels, le genre et le contenu Markdown ?">

Oui : les [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md), le [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md), les conditions, les [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md) et le [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md), pratique dans Astro pour les pages de texte long. Les [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md) gèrent les nombres, les dates et les devises.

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

Oui, sous licence Apache 2.0, usage commercial inclus. Studio hébergé est un service payant optionnel qui peut aussi être [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
