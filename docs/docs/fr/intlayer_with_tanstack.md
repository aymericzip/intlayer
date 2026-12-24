---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans TanStack Start : paramètre de locale dans les routes, contenu traduit compatible SSR, métadonnées head localisées, hreflang et sitemap."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Routage par locale
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Répondre avec un vrai statut 404 aux préfixes et chemins inconnus. Utiliser les règles de contenu à la place de `contentDir` et `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Lire les métadonnées avec `await getIntlayer`, qui remplace `getIntlayerAsync` (déprécié). Utiliser `localize` pour les liens et la navigation localisés"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Conserver les destinations relatives et les reducers de params dans LocalizedLink, ignorer les clics avec modificateur dans le sélecteur de langue"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Comparer les résolutions statique, dynamique et dynamique mise en cache des dictionnaires de métadonnées dans les fonctions head des routes"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Mettre à jour l'utilisation de l'API useIntlayer de Solid pour un accès direct aux propriétés"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajouter la commande init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Introduction de validatePrefix et ajout de l'étape 14 ; Gestion des pages 404 avec des routes localisées."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Ajout de l'étape 13 ; Récupérer la locale dans vos server actions (Optionnel)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Ajout de l'étape 13 ; Adapter Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Correction du préfixe par défaut en ajoutant la fonction getPrefix, useLocalizedNavigate, LocaleSwitcher et LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Mise à jour de la documentation"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Ajouté pour Tanstack Start"
author: aymericzip
---

# Traduisez votre site Tanstack Start avec Intlayer

## Table des matières

<TOC/>

Ajoutez Intlayer à une application TanStack Start : une URL par langue (`/about`, `/fr/about`), des pages et des métadonnées traduites, un sélecteur de langue et un sitemap localisé. Le contenu est typé avec TypeScript.

## Pourquoi Intlayer plutôt que des alternatives ?

Ce qu'Intlayer fait différemment de `react-i18next`, `use-intl` et `paraglide` :

<AccordionGroup>
<Accordion header="Support complet de TanStack Start">

Intlayer est entièrement optimisé pour TanStack Start, offrant un **routage multilingue**, la **gestion des cookies**, la **génération de sitemap**, le **chargement dynamique de contenu** et toutes les fonctionnalités nécessaires pour mettre à l'échelle votre internationalisation (i18n).

</Accordion>
<Accordion header="Taille du bundle">

Une page ne charge que le contenu utilisé par ses composants, pas un fichier JSON entier. La taille de votre bundle et de vos pages diminue d'autant.

</Accordion>
<Accordion header="Maintenabilité">

Déclarer le contenu directement au plus près de vos composants **facilite la maintenance** des applications de grande envergure. Vous pouvez dupliquer ou supprimer le dossier d'une fonctionnalité sans le fardeau mental de devoir passer en revue toute votre base de code de contenu. De plus, Intlayer est **entièrement typé** pour garantir l'exactitude de vos traductions.

</Accordion>
<Accordion header="Prêt pour les agents IA">

La colocalisation du contenu **réduit le contexte nécessaire** aux grands modèles de langage (LLM). Intlayer est également livré avec une suite d'outils, tels qu'une **CLI** pour vérifier les traductions manquantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**, afin de rendre l'expérience développeur (DX) encore plus fluide pour les agents IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

`intlayer fill` traduit le contenu manquant, y compris dans votre CI/CD, avec le LLM de votre choix : vous ne payez que votre fournisseur d'IA. Le compilateur extrait le texte de vos composants, et Intlayer Studio traduit en arrière-plan :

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

![Taille de la bibliothèque sur TanStack Start (React), en gzip : 4,8 Kio pour react-intlayer, 3,7 pour lingui, 13,0 pour use-intl et 20,0 pour react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Mesuré sur TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)). Pour une comparaison fonction par fonction, consultez [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md).

## Guide étape par étape pour configurer Intlayer dans une application Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Vidéo" value="video">

<iframe title="La meilleure solution i18n pour Tanstack Start ? Découvrez Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Démo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Voir le [Modèle d'Application](https://github.com/aymericzip/intlayer-tanstack-start-template) sur GitHub.

Partez d'une application TanStack Start existante, ou créez-en une avec le [guide de démarrage de TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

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
- ajoute le plugin `intlayer()` à `vite.config.ts` et empêche TanStack Router de traiter les fichiers `.content` comme des routes
- enveloppe le document racine avec `IntlayerProvider`, en déplaçant vos routes sous `{-$locale}` lorsque la locale fait partie de l'URL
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

  Le paquet principal qui fournit des outils d'internationalisation pour la gestion de la configuration, la traduction, la [déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), la transpilation et les [commandes CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md).

- **react-intlayer**
  Le paquet qui intègre Intlayer avec l'application React. Il fournit des fournisseurs de contexte et des hooks pour l'internationalisation React.

- **vite-intlayer**
  Comprend le plugin Vite pour intégrer Intlayer avec le [bundler Vite](https://vite.dev/guide/why.html#why-bundle-for-production), ainsi qu'un middleware pour détecter la locale préférée de l'utilisateur, gérer les cookies et gérer la redirection d'URL.

</Step>
<Step number={3} title="Configuration de votre projet">

### Architecture

Dans cette architecture, toutes les routes localisées sont imbriquées sous le segment de route `{-$locale}`. Cette approche garantit que chaque langue dispose d'une URL dédiée tout en permettant le préfixage automatique de la locale, la validation et l'optimisation SEO.

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Déclarez les langues de votre application :

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> Via ce fichier de configuration, vous pouvez configurer les URL localisées, la redirection du middleware, les noms des cookies, l'emplacement et l'extension de vos déclarations de contenu, désactiver les logs Intlayer dans la console, et plus encore. Pour une liste complète des paramètres disponibles, reportez-vous à la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={4} title="Intégrer Intlayer dans votre configuration Vite">

Ajoutez le plugin `intlayer()` :

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> Le plugin Vite `intlayer()` est utilisé pour intégrer Intlayer avec Vite. Il assure la construction des fichiers de déclaration de contenu et les surveille en mode développement. Il définit les variables d'environnement Intlayer au sein de l'application Vite. De plus, il fournit des alias pour optimiser les performances.

</Step>
<Step number={5} title="Créer le Layout Racine">

`useParams` lit la locale de l'URL, qui définit `lang` et `dir` sur `<html>` et alimente `IntlayerProvider` :

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Créer le Layout de Locale">

Créez un layout qui gère le préfixe de locale et effectue la validation.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Pas une locale déclarée (`/xx`, `/concept`) : répondre 404 sur place, sans redirection
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Ici, `{-$locale}` est un paramètre de route dynamique qui est remplacé par la locale actuelle. Cette notation rend le slot optionnel, lui permettant de fonctionner avec des modes de routage tels que `'prefix-no-default'`, etc.

> Soyez conscient que ce slot peut causer des problèmes si vous utilisez plusieurs segments dynamiques dans la même route (ex: `/{-$locale}/other-path/$anotherDynamicPath/...`).
> Pour le mode `'prefix-all'`, vous préférerez peut-être passer le slot en `$locale` à la place.
> Pour les modes `'no-prefix'` ou `'search-params'`, vous pouvez supprimer complètement le slot.

</Step>
<Step number={7} title="Déclarer votre contenu">

Créez et gérez vos déclarations de contenu pour stocker les traductions :

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Vos déclarations de contenu peuvent être définies n'importe où dans votre application : tous les fichiers `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` du projet sont lus. Pour restreindre où ils sont cherchés, utilisez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

> Pour plus de détails, reportez-vous à la [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [documentation sur la déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

</Step>
<Step number={8} title="Créer des composants et hooks tenant compte de la locale">

Trois approches au choix : un petit composant (la plus légère), `localize()` (conserve les types du routeur) ou l'option `navigation` du plugin (aucun import à changer, pour les applications existantes).

<Tabs group="localized-link">
  <Tab label="Composant" value="component">

Un composant qui ajoute le segment `{-$locale}` et renseigne le paramètre `locale` :

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Depuis le code, localisez la destination de la même façon. Avec le hook ci-dessous, `navigate({ to: "/about" })` mène à `/fr/about` :

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Enveloppez le `Link` et le `navigate` de TanStack Router avec `localize` pour qu'ils naviguent dans la langue courante :

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` conserve les types de TanStack, et `prefix` permet à `to` d'accepter vos routes avec ou sans leur segment `{-$locale}` : `to="/about"` et `to="/{-$locale}/about"` sont tous deux suggérés, et une route inconnue est une erreur de type. Intlayer ajoute le préfixe et renseigne le paramètre `locale` : `/fr/about` en français, `/about` dans la langue par défaut.

- Passez `locale` pour pointer vers une autre langue : `<LocalizedLink to="/about" locale="es" />` pointe vers `/es/about`, et `navigate({ to: "/about", locale: "es" })` y mène.
- Un chemin calculé à l'exécution, comme le `to={pathWithoutLocale}` du sélecteur de langue, est accepté et localisé.
- `prefix` est le segment qui porte la langue dans vos routes : `"$locale"` sous un segment obligatoire (mode `prefix-all`). Dans les modes `no-prefix` et `search-params`, il est ignoré : les chemins restent inchangés, et `search-params` ajoute `?locale=`.
- Avec `prefix`, `params` et `search` ne sont pas vérifiés par rapport à la destination. Pour garder les vérifications de TanStack, utilisez `localize(Link)` sans `prefix` et écrivez le motif de route : `to="/{-$locale}/about"`.
- Les destinations relatives (`.`, `..`), les autres sites et les fichiers restent inchangés.

> `localize` fonctionne avec n'importe quel composant ou hook de routeur (`Link` et `NavLink` de React Router, `Link` et `useRouter` de Next.js...) et existe dans chaque package framework d'Intlayer. Pour localiser autrement, passez un mapper : `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

L'option `navigation` localise `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) au build, dans votre code uniquement : les imports restent inchangés et `<Link to="/{-$locale}/about">` mène à `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` est le segment qui porte la langue dans vos routes : `{-$locale}` dans ce guide, `$locale` sous un segment obligatoire (mode `prefix-all`). Au démarrage, Intlayer vous avertit si vos routes ne correspondent pas à ce segment ou à votre `routing.mode`.

Avec le plugin, les liens suivent la langue courante. Pour un lien vers une autre langue, comme dans un sélecteur de langue, utilisez `localize()` et sa prop `locale` (onglet précédent).

  </Tab>
</Tabs>

#### Quelle approche choisir ?

|                    | Composant                         | `localize()`                                                      | Plugin                                    |
| ------------------ | --------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| Poids              | le plus léger                     | léger surcoût au runtime, bundle un peu plus gros                 | runtime léger, branché au build           |
| Typage             | aussi strict que les types écrits | routes vérifiées, `params` et `search` non vérifiés avec `prefix` | `{-$locale}` obligatoire dans chaque `to` |
| Personnalisation   | totale, le code est le vôtre      | via un mapper                                                     | options du preset uniquement              |
| Imports à modifier | chaque `Link` et `useNavigate`    | chaque `Link` et `useNavigate`                                    | aucun                                     |
| Idéal pour         | un contrôle total                 | un code propre avec les types de TanStack                         | migrer une codebase existante             |

</Step>
<Step number={9} title="Utiliser Intlayer dans vos pages">

> Utilisez **`useIntlayer`** par défaut : c'est la manière recommandée de lire du contenu dans vos composants, et le compilateur le résout vers la locale rendue. Ne recourez à `getIntlayer` qu'en dehors de l'arbre React : le `head` des routes, les loaders et les server functions.

Accédez à vos dictionnaires de contenu dans toute votre application :

#### Page d'accueil localisée

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Si vous souhaitez utiliser votre contenu dans un attribut `string`, tel que `alt`, `title`, `href`, `aria-label`, etc., vous pouvez utiliser la valeur de la fonction, comme :
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Pour en savoir plus sur le hook `useIntlayer`, consultez la [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md).

- [Documentation du Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Créer un composant Locale Switcher">

Créez un composant pour permettre aux utilisateurs de changer de langue :

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Locale - par ex. FR */}
              {localeEl}
            </span>
            <span>
              {/* Langue dans la locale actuelle - par ex. Francés avec la locale actuelle définie sur Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Langue dans sa propre locale - par ex. Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Langue en anglais - par ex. French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Pour en savoir plus sur le hook `useLocale`, consultez la [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md).

- [Documentation du Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Gestion des attributs HTML">

Comme à l'étape 5, le composant racine lit la locale dans l'URL et définit `lang` et `dir` sur `<html>`, côté serveur comme côté client :

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Ajouter un middleware">

Depuis la v9, le plugin `intlayer()` inclut un proxy. Sur une URL sans locale, il lit le cookie de locale, puis les langues du navigateur, et redirige vers la bonne langue. Utilisez `ignore` pour ne pas toucher à vos routes d'API. Le proxy lit la locale dans l'URL et définit le cookie de locale. Si aucune locale n'est détectée, il redirige vers la locale par défaut.

> Notez que pour utiliser `intlayerProxy` en production, vous devez passer le package `vite-intlayer` de `devDependencies` à `dependencies`.

> Pour le désactiver, mettez `routing.enableProxy` à `false` dans `intlayer.config.ts`. Enregistrer `intlayerProxy()` séparément est facultatif : cela reste possible pour la rétrocompatibilité et pour les configurations qui doivent contrôler l'ordre des plugins.

- [notes de version v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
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

</Step>
<Step number={13} title="Internationaliser vos métadonnées">

<Tabs>

<Tab label="Résolution statique" value="static">

`getIntlayer` se résout de façon synchrone par rapport au dictionnaire **fusionné**, celui qui contient chaque locale déclarée. `head` reste synchrone et rien n'est attendu, mais tout le dictionnaire multilingue est inclus dans le chunk de route envoyé au navigateur.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // Le chemin pour cette route

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Lien canonique : Points vers la page localisée actuelle
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang : Indiquer à Google toutes les versions localisées
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default : Pour les utilisateurs dans les langues non correspondantes
        // Définir la locale de secours par défaut (généralement votre langue principale)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Meilleur pour les petits dictionnaires de métadonnées, une poignée de locales, ou lors du prototypage.

</Tab>

<Tab label="Résolution dynamique" value="dynamic">

Avec `await`, `getIntlayer` (disponible à partir de la **v9.11**) charge le chunk par locale du dictionnaire au lieu du dictionnaire fusionné, lorsque son `importMode` vaut `dynamic` ou `fetch`. Une page n'envoie donc que la locale qu'elle affiche.

Résolvez le dictionnaire dans le `loader` de la route et relisez-le depuis `loaderData` dans `head`. Les loaders des routes correspondantes s'exécutent en parallèle, et `staleTime: Infinity` indique à TanStack Router que le résultat ne devient jamais obsolète, donc le chunk par locale est résolu une fois et servi à partir du cache du routeur après, laissant `head` synchrone.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Résolu en parallèle avec les autres routes correspondantes, hors du chemin critique du head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // Le dictionnaire ne change jamais pour une locale donnée : résoudre le chunk une fois
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // Le chemin pour cette route

    return {
      links: [
        // Lien canonique : Points vers la page localisée actuelle
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang : Indiquer à Google toutes les versions localisées
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default : Pour les utilisateurs dans les langues non correspondantes
        // Définir la locale de secours par défaut (généralement votre langue principale)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` peut être appelé avant que le loader ne se termine, donc `loaderData` est typé comme possiblement `undefined`. Conservez le chaînage optionnel, ou retournez un titre de secours.

Vous conservez le chunk par locale sans payer son coût sur le chemin critique du head. Le prix est l'expérience développeur : le contenu doit être transmis explicitement du loader au `head` via `loaderData`.

> Pourquoi ne pas faire `await getIntlayer` directement dans `head` ? `head` est relancé à chaque match de route, ce qui déclenche des requêtes supplémentaires, et charge le chunk sur le chemin critique du rendu du document, ce qui dégrade le **LCP**.

</Tab>

</Tabs>

#### Quelle résolution choisir ?

|                        | Résolution statique   | Résolution dynamique                     |
| ---------------------- | --------------------- | ---------------------------------------- |
| API                    | `getIntlayer`         | `await getIntlayer` in `loader` (v9.11+) |
| Signature `head`       | synchrone             | synchrone, lit `loaderData`              |
| Locales livrées        | toute locale déclarée | locale demandée uniquement               |
| Navigations client     | rien à résoudre       | servi depuis le cache du routeur         |
| Expérience développeur | la plus simple        | contenu transmis via `loaderData`        |

</Step>
<Step number={14} title="Récupérer la locale dans vos server actions">

Dans les server functions et les endpoints d'API, `getLocale` d'`intlayer` lit la locale de la requête.

Voici un exemple utilisant les server functions de TanStack Start :

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Obtenez le cookie de la requête (par défaut : 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Obtenez l'en-tête de la requête (par défaut : 'x-intlayer-locale')
    // Secours utilisant la négociation Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Récupérez du contenu en utilisant getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Gérer les pages non trouvées">

Lorsqu'un utilisateur visite une page inexistante, vous pouvez afficher une page 404 personnalisée, et le préfixe de locale peut influencer la manière dont la page non trouvée est déclenchée.

#### Comprendre la gestion des 404 de TanStack Router avec les préfixes de locale

Les routes localisées demandent trois éléments :

1. **Route 404 dédiée** : Une route spécifique pour afficher l'interface utilisateur 404
2. **Validation au niveau de la route** : Valide les préfixes de locale et répond 404 pour ceux qui sont inconnus
3. **Route catch-all** : Capture tous les chemins non correspondants dans le segment de la locale

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Ceci crée une route dédiée /[locale]/404
// Elle est utilisée à la fois comme route directe et importée comme composant dans d'autres fichiers
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Exporté séparément pour que `route.tsx` puisse l'utiliser comme `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad s'exécute avant que la route ne soit rendue (sur le serveur et le client)
  // C'est l'endroit idéal pour valider le préfixe de locale
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // Pas une locale déclarée (`/xx`, `/concept`) : répondre 404 sur place, sans redirection
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent est appelé lorsqu'une route enfant n'existe pas
  // ex: /fr/page-inexistante déclenche cela au sein du layout /fr
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// La route $ (splat/catch-all) correspond à tout chemin qui ne correspond pas aux autres routes
// ex: /fr/certains/chemins/tres/profonds/invalides
// Cela garantit que TOUS les chemins non correspondants au sein d'une locale affichent la page 404
// Sans cela, les chemins profonds non correspondants pourraient afficher une page vide ou une erreur
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` affiche le `notFoundComponent` du layout et envoie un statut 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Extraire le contenu de vos composants" isOptional={true}>

Si vous avez une base de code existante, transformer des milliers de fichiers peut prendre beaucoup de temps.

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
     *
     * - Si `true`, le compilateur réécrira le fichier du composant sur le disque. La transformation sera donc permanente, et le compilateur sautera la transformation pour le prochain processus. De cette façon, le compilateur peut transformer l'application, puis il peut être supprimé.
     *
     * - Si `false`, le compilateur injectera l'appel de fonction `useIntlayer()` dans le code dans la sortie de build uniquement, et gardera la base de code intacte. La transformation sera effectuée uniquement en mémoire.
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
 <Tab value="Compilateur Babel">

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
bun run build # Ou bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Pré-rendre & Générer le Sitemap">

Intlayer est livré avec un générateur de sitemap intégré pour vous aider à créer facilement un sitemap pour votre application. Il gère les routes localisées et ajoute les métadonnées nécessaires pour les moteurs de recherche.

> Le sitemap généré par Intlayer prend en charge l'espace de noms `xhtml:link` (Hreflang XML Extensions). Contrairement aux générateurs de sitemap par défaut qui ne répertorient que les URL brutes, Intlayer crée automatiquement les liens bidirectionnels requis entre toutes les versions linguistiques d'une page (par exemple, `/about`, `/fr/about` et `/es/about`). Cela garantit que les moteurs de recherche indexent et servent correctement la bonne version linguistique au bon public.

Pour l'utiliser, vous devez d'abord configurer votre fichier `vite.config.ts` pour activer le pré-rendu de vos routes localisées et désactiver la génération de sitemap par défaut de TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... autres imports

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... autres plugins
    tanstackStart({
      // ... autres configurations
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Ensuite, créez une route `src/routes/sitemap[.]xml.ts` qui utilise la fonction `generateSitemap` :

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Configurer TypeScript">

Intlayer utilise l'augmentation de module pour bénéficier des avantages de TypeScript et rendre votre codebase plus robuste. Incluez les types générés pour avoir l'autocomplétion et les erreurs de type sur votre contenu.

`intlayer init` le fait pour vous :

```json5 fileName="tsconfig.json"
{
  // ... vos configurations existantes
  include: [
    // ... vos includes existants
    ".intlayer/**/*.ts", // Inclure les types auto-générés
  ],
}
```

</Step>

</Steps>

### Configuration Git

Le dossier `.intlayer` est généré à partir de vos fichiers de contenu : gardez-le hors de Git.

`intlayer init` le fait pour vous :

```plaintext fileName=".gitignore"
# Ignorer les fichiers générés par Intlayer
.intlayer
```

## Extension VS Code

Pour améliorer votre expérience de développement avec Intlayer, vous pouvez installer l'extension officielle **Intlayer VS Code Extension**.

- [Installer depuis la VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 sur useIntlayer dans Home.tsx ouvre le fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Cette extension fournit :

- **Autocomplétion** pour les clés de traduction.
- **Détection d'erreurs en temps réel** pour les traductions manquantes.
- **Aperçus intégrés** du contenu traduit.
- **Actions rapides** pour créer et mettre à jour facilement les traductions.

Pour plus de détails sur l'utilisation de l'extension, consultez la [documentation de l'extension Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md).

- [documentation de l'extension Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

## Aller plus loin

Les traducteurs peuvent modifier le texte directement dans l'application, ou en dehors du code dans Intlayer Studio :

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Références de Documentation

- [Documentation Intlayer](https://intlayer.org)
- [Documentation Tanstack Start](https://tanstack.com/start/latest)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

## Questions fréquentes

<FAQ>

<Question title="Quelles sont les différentes solutions pour internationaliser une application TanStack Start ?">

TanStack Start ne fournit aucune couche d'i18n propre, le choix est donc une bibliothèque :

- **`i18next` / `react-i18next`** et **`react-intl`** : des catalogues de messages indépendants du framework, câblés manuellement dans le routeur.
- **`Lingui`** : des messages ICU avec une étape de compilation.
- **`Intlayer`** : du contenu à côté de chaque composant ou [centralisé](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md), compilé au build, avec des clés typées, un routing localisé, un sitemap, la traduction par IA, un éditeur visuel et Intlayer Studio.

Sur TanStack Start, la différence se joue sur le routing et le rendu serveur : Intlayer se branche sur le router basé sur les fichiers, sur `head` et sur le pré-rendu. Consultez [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) et le [benchmark i18n TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md). Vous n'avez pas à assembler à la main un provider, un détecteur de locale et un sitemap.

- [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md)
- [benchmark i18n TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle TanStack Start ?">

Une page ne télécharge pas le texte qu'elle n'affiche pas : le compilateur remplace les appels à `useIntlayer` par les entrées utilisées par le composant, et les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) les découpent par langue. Sur TanStack Start, la bibliothèque pèse 4,8 Ko en gzip, contre 13,0 Ko pour `use-intl` et 20,0 Ko pour `react-i18next` ([benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)). C'est bien moins qu'une configuration à base de namespaces : le markup rendu côté serveur résout son contenu sur le serveur, et les clés et langues inutilisées sont écartées. Consultez l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)

</Question>
<Question title="Puis-je migrer depuis `react-i18next` ou `react-intl` sans réécrire mes composants ?">

Oui. Les [adaptateurs compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent la même API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` et `Lingui`, mais lisent les dictionnaires Intlayer. Vos composants restent tels quels. Pour passer progressivement à `useIntlayer`, suivez les [guides de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md). Seuls les imports changent.

- [guide de migration react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md)
- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Pointez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) vers vos fichiers JSON ou gettext PO, et Intlayer les lit et les écrit sur place. En v9, utilisez les plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) et [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md). Les fichiers `.content` peuvent aussi être séparés [par langue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md). Avec le plugin sync JSON, vos fichiers `/messages/{locale}/{namespace}.json` restent la source de vérité, dans les deux sens.

- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) extrait le texte de vos composants et écrit un fichier `.content` à côté de chacun. Vous relisez un diff au lieu de copier les chaînes une par une dans un catalogue. L'étape 16 de ce guide le détaille.

Le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose à chaque build. Il analyse vos sources JSX, TSX, Vue et Svelte à chaque modification, génère les dictionnaires et les synchronise par hot module replacement : aucune clé à maintenir à la main.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

Les deux reposent sur l'analyse statique : le texte qui n'existe qu'à l'exécution, comme les codes d'erreur d'API ou les champs d'un CMS, reste à déclarer. Dans une grande codebase, le compilateur a aussi besoin de quelques annotations pour distinguer le texte visible d'une logique comme `className="active"`. Avec la [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md), vous relisez le résultat.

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
<Question title="Intlayer prend-il en charge le rendu côté serveur et le prérendu dans TanStack Start ?">

Oui. Le contenu est résolu pendant le SSR, et l'étape 17 pré-rend un document statique par route localisée, avec un sitemap localisé. L'option `prerender` se règle dans `vite.config.ts`, et le sitemap provient de la même table de routes.

</Question>
<Question title="Comment ajouter des balises hreflang et un sitemap localisé ?">

La fonction `generateSitemap`, dans une route `src/routes/sitemap[.]xml.ts`, ajoute des entrées `xhtml:link` qui relient les versions linguistiques de chaque page (étape 17). Pour les métadonnées de `head`, voyez l'étape 13. Une simple liste d'URL ne le fait pas, et ces liens permettent aux moteurs de recherche d'indexer la bonne version pour chaque public.

</Question>
<Question title="Dois-je mettre la locale dans l'URL ?">

Non. `routing.mode` accepte `"prefix-no-default"` (par défaut : `/about` et `/fr/about`), `"prefix-all"`, `"no-prefix"` et `"search-params"`. Chaque langue peut aussi avoir [son propre domaine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_domains.md). Dans tous les cas, `getMultilingualUrls` construit les liens `hreflang`. Voir la [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md). `prefix-all` donne `/en/about`, `search-params` donne `/about?locale=fr`, et `no-prefix` résout la langue à partir du cookie, de l'en-tête ou du domaine. `routing.domains` associe une langue à son domaine. La locale est enregistrée dans un cookie dans tous les modes.

- [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Question>
<Question title="Comment construire un sélecteur de langue qui conserve la route courante ?">

`useLocale` fournit la locale courante, les locales disponibles et `setLocale`, qui enregistre le choix. Un `LocalizedLink` avec une prop `locale` pointe vers la page courante dans cette langue (étape 10). L'utilisateur reste sur la même page au lieu d'atterrir sur la page d'accueil.

</Question>
<Question title="Comment gérer les pages 404 sur les routes localisées ?">

L'étape 15 l'explique. `validatePrefix` indique si le segment de locale est une locale déclarée : `/xx/about` renvoie donc une vraie 404. Sans cela, le préfixe inconnu est résolu et les moteurs de recherche indexent une page en double.

</Question>
<Question title="Comment traduire une application TanStack Start automatiquement avec l'IA ?">

Lancez [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md). La commande traduit le contenu manquant avec votre propre fournisseur d'IA et votre clé API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md), ajoutez `--git-diff` pour ne traduire que ce qui a changé sur la branche. Les exécutions en CI restent ainsi peu coûteuses.

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md)

</Question>
<Question title="Intlayer prend-il en charge les pluriels, le genre et le texte enrichi ?">

Oui. Les déclarations de contenu prennent en charge les [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md), le [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md), les conditions, les [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md) et le [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md) pour le texte long, avec des [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md) pour les nombres, les dates et les devises.

- [formes plurielles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)
- [contenu basé sur le genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)
- [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [formateurs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/formatters.md)

</Question>
<Question title="Comment les traducteurs peuvent-ils modifier le contenu sans toucher au code ?">

Dans l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md), ils cliquent sur un texte de l'application en cours d'exécution, et la modification est écrite dans vos fichiers de contenu. Dans [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md), le contenu est géré hors du code, et [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) met à jour l'application sans déploiement. Vous pouvez héberger l'éditeur visuel sur votre propre infrastructure.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Question>
<Question title="Quel est le coût de l'éditeur visuel ? Est-il superflu si je n'en ai pas besoin ?">

L'[éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) a un **coût nul** sur votre application s'il n'est pas configuré. La logique supplémentaire n'est chargée que si elle est explicitement activée et nécessaire.

- [éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

Même s'il est activé, le coût est extrêmement léger (+5 ko, chargé dynamiquement uniquement lorsqu'il est activé), car l'essentiel de la logique est géré par l'éditeur serveur sur [studio.intlayer.org](https://studio.intlayer.org) ou via le package `intlayer-editor`. Si vous avez seulement besoin d'une solution de traduction simple sans édition visuelle, Intlayer n'ajoute aucune surcharge à votre application.

</Question>
<Question title="Intlayer est-il gratuit et open source ?">

Oui, sous licence Apache 2.0, projets commerciaux inclus. Cela couvre la bibliothèque, la CLI, le compilateur et l'éditeur visuel. La version hébergée d'Intlayer Studio est un service payant optionnel, et vous pouvez [l'héberger vous-même](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
