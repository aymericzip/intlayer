---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans React Router v7 : segments de route localisés, loaders et composants traduits, hreflang et sitemap multilingue."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Routage par locale
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Utiliser les règles de contenu à la place de `contentDir` et `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Utiliser `localize` pour les liens et la navigation localisés"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajouter la commande init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Mise à jour du Layout et gestion des 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Documentation mise à jour"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Ajout pour React Router v7"
author: aymericzip
---

# Traduire votre React Router v7 avec Intlayer

Ajoutez Intlayer à une application React Router v7 : une URL par langue (`/about`, `/fr/about`), des pages et des métadonnées traduites, et un sélecteur de langue.

Chaque étape couvre le routage par configuration (`routes.ts`) et le routage par système de fichiers (`@react-router/fs-routes`).

## Table des matières

<TOC/>

## Pourquoi Intlayer plutôt que des alternatives ?

Ce qu'Intlayer fait différemment de `react-i18next` et `i18next` :

<AccordionGroup>
<Accordion header="Couverture complète du routeur React">

React Router gère les URL, pas le texte : pour cela, vous ajoutez une bibliothèque i18n. Avec Intlayer, la locale est un simple segment `/:locale?`, et les mêmes fonctions localisent vos liens, vos `meta` et votre sitemap. Le texte d'une route se trouve dans un fichier à côté d'elle : vous déplacez ou supprimez les deux ensemble.

</Accordion>
<Accordion header="Taille du bundle">

Une page ne charge que le contenu utilisé par ses composants, pas un fichier JSON entier.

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

![Taille de la bibliothèque sur TanStack Start (React), en gzip : 4,8 Kio pour react-intlayer, 3,7 pour lingui, 13,0 pour use-intl et 20,0 pour react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Mesuré sur TanStack Start, avec le même package `react-intlayer` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)). Pour une comparaison fonctionnalité par fonctionnalité, voir [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md).

## Guide étape par étape pour configurer Intlayer dans une application React Router v7

<Tabs defaultTab="video">
  <Tab label="Vidéo" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code (basé sur la configuration)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer (basé sur la configuration)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Code (routes basées sur le système de fichiers)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer (routes basées sur le système de fichiers)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Démo (basée sur la configuration)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Voir le [template de routage par configuration](https://github.com/aymericzip/intlayer-react-router-v7-template) ou le [template de routage par système de fichiers](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) sur GitHub.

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
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Configuration, [fichiers de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), traduction et [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- **react-intlayer**
  Le provider et les hooks pour React.

- **vite-intlayer**
  Le plugin Vite, qui détecte aussi la langue du visiteur et le redirige.

</Step>
<Step number={3} title="Configuration de votre projet">

<Tabs group="routing-type">
<Tab label="Routage basé sur la configuration" value="config-based">

### Architecture

Les routes sont déclarées dans `app/routes.ts`, avec un segment optionnel `/:locale?` :

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Déclarez les langues de votre application :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="Routes basées sur le système de fichiers" value="fs-routes">

### Architecture

`flatRoutes` lit les routes dans les noms de fichiers : un point sépare deux segments d'URL, et `($locale)` est la locale optionnelle :

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Déclarez les langues de votre application :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> Le même fichier définit le mode de routage, les URL traduites, le nom du cookie et les autres options :

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={4} title="Intégrer Intlayer dans votre configuration Vite">

Ajoutez le plugin `intlayer()` :

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Il compile vos fichiers de contenu, et les surveille pendant le développement.

</Step>
<Step number={5} title="Configurer les routes de React Router v7">

<Tabs group="routing-type">
<Tab label="Routage basé sur la configuration" value="config-based">

Commencez chaque route par le segment optionnel `/:locale?` :

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Page d'accueil localisée
  route("/:locale?/about", "routes/about/page.tsx"), // Page À propos localisée
] satisfies RouteConfig;
```

</Tab>
<Tab label="Routes basées sur le système de fichiers" value="fs-routes">

Laissez `flatRoutes` lire les noms de fichiers :

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignorer les fichiers de déclaration de contenu d'être traités comme des routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` évite que les fichiers de contenu deviennent des routes.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Créer les composants de mise en page">

Le loader racine lit la locale dans l'URL, et `Layout` la passe à `IntlayerProvider`.

#### Mise en page racine

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Déclarez votre contenu">

Déclarez le texte de la page dans un fichier placé à côté, dans chaque langue :

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Les fichiers de contenu peuvent se trouver n'importe où dans le projet : les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) définissent où Intlayer les cherche.

> Avec le routage par système de fichiers, nommez ce fichier `app/routes/($locale)._index.content.ts`.

> Pour plus de détails, référez-vous à la [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

</Step>
<Step number={8} title="Créez des composants sensibles à la locale">

Trois approches au choix : un petit composant (la plus légère), `localize()` (conserve les types du routeur) ou l'option `navigation` du plugin (aucun import à changer, pour les applications existantes).

<Tabs group="localized-link">
  <Tab label="Composant" value="component">

Un composant qui localise sa destination avec `localizeHref` :

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Les liens externes, les chemins relatifs (`#faq`, `../`) et les fichiers (`/logo.png`) restent inchangés.

Depuis le code, localisez la destination de la même façon. Avec le hook ci-dessous, `navigate("/about")` mène à `/fr/about` :

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Enveloppez `Link` (`react-router`) avec `localize` : ses props et ses types sont conservés, et les URL internes sont localisées dans la langue courante. Un utilisateur francophone qui clique sur `/about` arrive sur `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Les liens externes, les chemins relatifs (`#faq`, `../`) et les fichiers (`/logo.png`) restent inchangés.
- Passez `locale` pour pointer vers une autre langue : `<LocalizedLink to="/about" locale="es">` pointe vers `/es/about`.

`localize` enveloppe aussi les hooks de navigation. Avec le hook ci-dessous, `navigate("/about")` mène à `/fr/about` :

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

L'option `navigation` localise `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) au build, dans votre code uniquement : les imports restent inchangés et `<Link to="/about">` mène à `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

Avec le plugin, les liens suivent la langue courante. Pour un lien vers une autre langue, comme dans un sélecteur de langue, utilisez `localize()` et sa prop `locale` (onglet précédent).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Utilisez Intlayer dans vos pages">

Lisez le contenu avec `useIntlayer` dans le composant, et avec `getIntlayer` dans `meta`. Grâce à `validatePrefix`, le loader renvoie une 404 pour une langue que vous ne prenez pas en charge, comme `/xx`.

#### Page d'accueil localisée

<Tabs group="routing-type">
<Tab label="Routage basé sur la configuration" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="Routes basées sur le système de fichiers" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> Pour en savoir plus sur le hook `useIntlayer`, consultez la [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md).

- [Documentation du Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md)

> Si votre application existe déjà, le compilateur et la commande `extract` extraient le texte de vos composants (étape 13) :

- [Compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [commande d'extraction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

</Step>
<Step number={10} title="Créer un composant de changement de langue">

Chaque lien ouvre la page courante dans une autre langue, et `setLocale` enregistre le choix pour la prochaine visite. Le composant lit un fichier de contenu `locale-switcher` avec un seul champ, `localeSwitcherLabel` :

<Tabs group="routing-type">
<Tab label="Routage basé sur la configuration" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - par exemple FR */}
              {localeItem}
            </span>
            <span>
              {/* Langue dans la locale actuelle - par exemple Francés avec la locale actuelle définie sur Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Langue dans sa propre locale - par exemple Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Langue en anglais - par exemple French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="Routes basées sur le système de fichiers" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Recharger la page pour appliquer la nouvelle locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - par exemple FR */}
              {localeItem}
            </span>
            <span>
              {/* Langue dans la locale actuelle - par exemple Francés avec la locale actuelle définie sur Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Langue dans sa propre locale - par exemple Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Langue en anglais - par exemple French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> Pour en savoir plus sur le hook `useLocale`, consultez la [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md).

- [Documentation du Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Ajouter la gestion des attributs HTML">

Ce hook met à jour `lang` et `dir` sur la balise `<html>` quand la langue change. `dir` compte pour les langues qui s'écrivent de droite à gauche, comme l'arabe :

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

Appelez-le dans le composant `App` de `app/root.tsx` :

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Ajouter un middleware">

Depuis la v9, le plugin `intlayer()` inclut un proxy. Sur une URL sans locale, il lit le cookie de locale, puis les langues du navigateur, et redirige vers la bonne langue. Utilisez `ignore` pour ne pas toucher à vos routes d'API.

> `react-router-serve` n'exécute pas le proxy : les URL localisées fonctionnent toujours, mais les visiteurs ne sont pas redirigés. Pour rediriger aussi les visiteurs en production, utilisez un build Nitro, qui inclut le proxy. Sur votre propre serveur Node.js, montez [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/vite-intlayer/intlayerProxy.md) de `vite-intlayer` comme middleware, et déplacez le package dans `dependencies`.

> Pour le désactiver, mettez `routing.enableProxy` à `false` dans `intlayer.config.ts`.

- [notes de version v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Extraire le contenu de vos composants" isOptional={true}>

Dans une application existante, vous n'avez pas à déplacer le texte à la main.

`intlayer extract` l'extrait de vos composants et écrit un fichier `.content` à côté de chacun. Le compilateur fait la même chose à chaque build.

- [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [extracteur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Les options se trouvent dans la section `compiler` de `intlayer.config.ts` :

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
     * Indique si les composants doivent être sauvegardés après avoir été transformés.
     * De cette façon, le compilateur peut être exécuté une seule fois pour transformer l'application, puis il peut être supprimé.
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

> Le compilateur fait partie du plugin `intlayer()` : il n'y a rien à ajouter.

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

Buildez ensuite l'application, ou lancez-la en développement :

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

## Configurer TypeScript

Incluez les types générés pour avoir l'autocomplétion et les erreurs de type sur votre contenu.

`intlayer init` le fait pour vous :

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Configuration de Git

Le dossier `.intlayer` est généré à partir de vos fichiers de contenu : gardez-le hors de Git.

`intlayer init` le fait pour vous :

```plaintext fileName=".gitignore"
# Ignorer les fichiers générés par Intlayer
.intlayer
```

## Extension VS Code

Installez l'extension Intlayer pour VS Code :

- [Installer depuis le VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 sur useIntlayer dans Home.tsx ouvre le fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Cette extension apporte :

- **Autocomplétion** des clés de traduction.
- **Détection d'erreurs en temps réel** pour les traductions manquantes.
- **Aperçus** du contenu traduit dans l'éditeur.
- **Actions rapides** pour créer et mettre à jour les traductions.

L'extension extrait aussi le texte d'un composant, et lance `build`, `fill` et `test` depuis son propre onglet. Dans les autres éditeurs, le [serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) apporte la navigation et l'autocomplétion.

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

## Aller plus loin

Les traducteurs peuvent modifier le texte directement dans l'application, ou en dehors du code dans Intlayer Studio :

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Références de la documentation

- [Documentation Intlayer](https://intlayer.org)
- [Documentation React Router v7](https://reactrouter.com/)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md)
- [Déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

Votre application React Router v7 a maintenant une URL par langue, un contenu typé et un sélecteur de langue.

## Questions fréquentes

<FAQ>

<Question title="Quelles sont les différentes solutions pour internationaliser une application React Router v7 ?">

React Router v7 ne fournit aucune couche de messages, vous l'associez donc à une bibliothèque d'i18n :

- **`react-i18next` / `i18next`** : Matures, mais non typées par défaut et chargées par namespace entier.
- **`react-intl`** et **`Lingui`** : Bundles plus légers et un peu de typage, mais les catalogues restent centralisés.
- **`Intlayer`** : Le typage, le tree shaking et les outils d'édition reposent sur les mêmes fichiers de contenu.

Voir [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle React Router ?">

Sur TanStack Start, la bibliothèque pèse 4,8 Ko en gzip, contre 13,0 Ko pour `use-intl` et 20,0 Ko pour `react-i18next` ([benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)). Le reste, c'est votre texte : chargez une langue à la fois avec les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md), et retirez les champs inutilisés avec l'option `purge` ([optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `react-i18next` ou `react-intl` sans réécrire mes composants ?">

Oui. Les [adaptateurs compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent la même API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` et `Lingui`, mais lisent les dictionnaires Intlayer. Vos composants restent tels quels. Pour passer progressivement à `useIntlayer`, suivez les [guides de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md).

- [guide de migration react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md)
- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Pointez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) vers vos fichiers JSON ou gettext PO, et Intlayer les lit et les écrit sur place. En v9, utilisez les plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) et [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md). Les fichiers `.content` peuvent aussi être séparés [par langue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md).

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) extrait le texte de vos composants et écrit un fichier `.content` à côté de chacun.

Le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose à chaque build.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

Le texte qui n'existe qu'au runtime, comme les messages d'une API, doit toujours être déclaré.

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : ouvre le fichier de contenu d'une clé `useIntlayer`, extrait le texte d'un composant, et lance `build`, `fill` et `test`.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même navigation dans les autres éditeurs, avec l'aperçu et l'autocomplétion des clés.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : permet à votre assistant IA de lire la doc à jour et de lancer des commandes comme `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : apprennent à votre agent IA votre configuration de routage et les types de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : la règle `no-raw-text` signale le texte en dur.

</Question>
<Question title="Comment ajouter un segment de locale à mes routes ?">

Commencez la route par `/:locale?`, ou nommez le fichier `($locale).about.tsx` avec le routage par système de fichiers (étape 5). Dans le loader, `validatePrefix` permet de renvoyer une 404 pour une langue que vous ne prenez pas en charge (étape 9).

</Question>
<Question title="Dois-je mettre la locale dans l'URL ?">

Non. `routing.mode` accepte `"prefix-no-default"` (par défaut : `/about` et `/fr/about`), `"prefix-all"`, `"no-prefix"` et `"search-params"`. Chaque langue peut aussi avoir [son propre domaine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_domains.md). Dans tous les cas, `getMultilingualUrls` construit les liens `hreflang`. Voir la [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Question>
<Question title="Cela fonctionne-t-il avec React Router en mode framework, avec le SSR et les loaders ?">

Oui. Le contenu est dans le HTML envoyé par le serveur. Dans un loader ou une action, passez `params.locale` à `getIntlayer`, comme le fait `meta` à l'étape 9. Lors de la navigation côté client, `LocalizedLink` conserve la langue.

</Question>
<Question title="Comment ajouter des balises hreflang pour le SEO ?">

Construisez les URL avec `getMultilingualUrls`, et renvoyez-les depuis la fonction `meta` de la route avec une entrée `x-default`. Pour le sitemap, `generateSitemap` écrit les mêmes liens. Déclarez sa route avec `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="Comment construire un sélecteur de langue qui reste sur la page courante ?">

Retirez la locale du chemin courant avec `getPathWithoutLocale`, puis passez le chemin à `getLocalizedUrl` (étape 10). Pour garder les paramètres de requête, ajoutez au chemin le `search` de `useLocation`. Pour garder la position de défilement, ajoutez `preventScrollReset` au `Link`.

</Question>
<Question title="Comment traduire l'application automatiquement avec l'IA ?">

Lancez [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md). La commande traduit le contenu manquant avec votre propre fournisseur d'IA et votre clé API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md), ajoutez `--git-diff` pour ne traduire que ce qui a changé sur la branche.

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)

</Question>
<Question title="Intlayer prend-il en charge les pluriels, le genre et le texte enrichi ?">

Oui : les [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md), le [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md), les conditions, les [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md), le [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md), et les [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md) pour les nombres, les dates et les devises.

- [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)
- [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)
- [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md)

</Question>
<Question title="Comment les traducteurs peuvent-ils modifier le contenu sans toucher au code ?">

Dans l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md), ils cliquent sur un texte de l'application en cours d'exécution, et la modification est écrite dans vos fichiers de contenu. Dans [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md), le contenu est géré hors du code, et [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) met à jour l'application sans déploiement.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Question>
<Question title="Quel est le coût de l'éditeur visuel ? Est-il superflu si je n'en ai pas besoin ?">

Rien si vous n'activez pas l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md).

- [éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

Une fois activé, il ajoute environ 5 Ko, chargés seulement quand l'éditeur est actif. L'interface elle-même tourne dans une application séparée.

</Question>
<Question title="Intlayer est-il gratuit et open source ?">

Oui, sous licence Apache 2.0, projets commerciaux inclus. Cela couvre la bibliothèque, la CLI, le compilateur et l'éditeur visuel. La version hébergée d'Intlayer Studio est un service payant optionnel, et vous pouvez [l'héberger vous-même](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
