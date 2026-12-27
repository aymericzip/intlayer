---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Guide complet pour traduire votre application"
description: "Configurez Intlayer dans Remix 3 : détection de la locale dans le middleware du routeur, handlers et vues traduits, et URL localisées."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Standards Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Ajouter les liens localisés : `localizeHref`, `localize(redirect)` et le runtime JSX de `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Utilisation du middleware et des hooks de remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Documentation initiale pour Remix 3"
author: aymericzip
---

# Traduisez votre site web Remix 3 avec Intlayer

Mettez en place l'i18n d'une application **Remix 3** avec **Intlayer** : routage par locale, déclarations de contenu typées et composants JSX rendus côté serveur, sur Node.js, Bun, Deno et Cloudflare Workers.

## Qu'est-ce que Remix 3 ?

**Remix 3** est un **framework web composable, indépendant du runtime et entièrement bâti sur les standards du web**. Il n'est lié ni à un bundler ni à une API serveur propriétaire, et se distribue en packages à usage unique :

- **`remix/fetch-router`** (ou `remix/router`) : Routage léger et conforme aux standards basé sur l'API Fetch (`Request` et `Response`).
- **`remix/component`** : Un modèle de composant JSX (`jsxImportSource: "remix/component"`). Un composant est une fonction de setup qui renvoie une fonction de rendu, ce qui ressemble à React mais conserve l'état dans des fermetures JavaScript simples.
- **`remix/middleware/render`** : Installe `context.render(<Page />)` sur chaque requête, diffusant l'arbre JSX sous forme de `Response` HTML.
- **`remix/node-fetch-server`** : Adaptateurs de serveur pour Node.js, avec support natif pour Bun, Deno et les runtimes edge.
- **`remix/cookie`** : Analyse et sérialisation de cookies sécurisées par chiffrement.

**`remix-intlayer`** ajoute un middleware de locale et les hooks `useIntlayer` / `useDictionary` / `useLocale` de `react-intlayer`, liés au contexte de requête de Remix. Avec **Intlayer**, vous bénéficiez d'une sécurité à la compilation, de traductions automatisées par IA, d'un rendu serveur sans surcharge et d'un routage par locale.

## Table des matières

<TOC/>

## Pourquoi choisir Intlayer plutôt que les alternatives ?

Par rapport à `i18next` ou à des loaders de traduction maison, Intlayer offre :

<AccordionGroup>
<Accordion header="Couverture complète de Remix 3 et des standards web">

`remix-intlayer` se branche sur le routeur Fetch de Remix 3 comme un middleware bâti sur les standards web (`Request`, `Response`, `Headers`, `URL`). Il lit la locale depuis le chemin de l'URL, les cookies ou l'en-tête `Accept-Language` et l'expose aux handlers, aux vues et aux composants `remix/component`, sans avoir à la transmettre ni vous enfermer dans un runtime.

</Accordion>
<Accordion header="Déclarations de contenu sécurisées par le typage">

Pas de clés JSON approximatives ni de plantage pour clé manquante à l'exécution. TypeScript vérifie toutes les locales déclarées et vous avertit à la compilation si une traduction est manquante ou invalide.

![Erreur TypeScript dans home.content.ts : la traduction en est manquante](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Zéro surcharge de bundle côté serveur">

Remix 3 rend le JSX côté serveur et envoie le HTML en streaming : seul le texte de la locale demandée arrive dans la sortie. Aucun bundle d'hydratation ni catalogue de traductions n'est nécessaire, sauf si un composant est marqué comme `clientEntry`.

</Accordion>
<Accordion header="Prêt pour les agents IA et l'automatisation">

Les déclarations de contenu (`.content.ts`) sont placées près de la logique de vos routes, ce qui réduit le contexte nécessaire à un grand modèle de langage (LLM). `intlayer fill` et `intlayer test` automatisent les traductions en CI/CD, au coût de votre propre fournisseur d'IA.

</Accordion>
<Accordion header="Éditeur visuel et Intlayer Studio">

L'[Éditeur Visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) auto-hébergé et [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) permettent aux éditeurs non techniques, traducteurs et rédacteurs de modifier le contenu sans redéployer le code.

![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Éditeur Visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guide étape par étape

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Démo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo Template Remix 3 Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Consultez le [Modèle d'Application](https://github.com/aymericzip/intlayer-remix-3-template) sur GitHub.

<Steps>
<Step number={1} title="Installer les dépendances">

Installez `intlayer`, `remix-intlayer` et `remix` (version 3) à l'aide de votre gestionnaire de paquets préféré :

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`** : Moteur d'internationalisation de base gérant la configuration, la déclaration des dictionnaires (`t()`, `Dictionary`), les outils CLI et l'interpréteur de runtime.
- **`remix-intlayer`** : L'intégration Remix 3 : le middleware de routeur `intlayer()` qui résout la locale de chaque requête, et les hooks `useIntlayer`, `useDictionary` et `useLocale` qui la lisent n'importe où en aval.
- **`remix`** : Package unifié du framework Remix 3 exportant `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` et `remix/node-fetch-server`.

</Step>
<Step number={2} title="Configurer Intlayer">

### Architecture

`intlayer()` est enregistré dans `createRouter()` avant `render()`. Il retire le préfixe de locale avant la résolution par le routeur : `src/routes.ts` déclare donc chaque route une seule fois, sans segment `:locale`. Le reste de la requête s'exécute dans un scope `AsyncLocalStorage`, ce qui permet à `useIntlayer` / `useLocale` de lire la locale sans argument. Les déclarations de contenu sont placées à côté de vos vues dans `src/` :

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configuration

Créez un fichier `intlayer.config.ts` à la racine de votre projet pour déclarer les langues prises en charge et les paramètres d'internationalisation :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Pour d'autres paramètres de configuration (comme le mode strict ou les préférences de stockage de routage), consultez la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={3} title="Déclarer votre contenu multilingue">

Déclarez votre contenu localisé dans un fichier `.content.ts` :

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      fr: "Bienvenue sur Remix 3",
      en: "Welcome to Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      fr: "Une application composable basée sur les standards web avec i18n native.",
      en: "A composable, web-standard application with native i18n.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      fr: "Changer de langue :",
      en: "Switch language:",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer prend également en charge les formats JSON, YAML et CommonJS. Voir la [Documentation sur la Déclaration de Contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [Documentation sur la Déclaration de Contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

![F12 sur useIntlayer dans Home.tsx ouvre le fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Générer les dictionnaires Intlayer">

Compilez les définitions de dictionnaires pour générer les types TypeScript et les registres de runtime :

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Cette commande compile votre contenu dans le répertoire `.intlayer`, offrant une auto-complétion TypeScript complète et un accès rapide aux dictionnaires.

</Step>
<Step number={5} title="Ajouter le middleware Intlayer">

Remix 3 propose un pipeline de middlewares composable via `createRouter({ middleware: [...] })`.

`remix-intlayer` fournit le middleware `intlayer()`, le pendant Remix des proxies de `next-intlayer` et `vite-intlayer`. Pour chaque requête entrante, il :

1. **Route la locale**, selon `routing.mode` (`prefix-no-default` par défaut). Une URL sans préfixe de locale est redirigée vers l'URL localisée de la locale détectée (le cookie de stockage (`INTLAYER_LOCALE`) ou l'en-tête personnalisé (`x-intlayer-locale`), puis la négociation standard `Accept-Language`, puis votre `defaultLocale`) à moins que cette locale ne nécessite pas de préfixe. Une URL préfixée telle que `/fr/about` est servie **depuis la route `/about`** en français, `/en/about` est redirigée vers `/about`, et les règles de réécriture `routing.rewrite` sont appliquées dans les deux sens (`/fr/about` → `/fr/a-propos`). Les ressources statiques et, dans les configurations avec `routing.domains`, les domaines de locale sont gérés de la même manière que dans les autres intégrations. En mode `search-params`, l'URL porte la locale sous la forme `?locale=`.
2. **Résout la locale** dans le contexte de requête Remix sous `context.intlayer` (ou `context.get(Intlayer)`), avec `locale`, `defaultLocale` et `availableLocales`.
3. **Persiste la locale** via le cookie / en-tête configuré, de sorte que les requêtes suivantes résolvent la même locale.

Les routes sont donc déclarées une seule fois, sans segment `:locale`, quel que soit le mode de routage. Le reste de la requête s'exécute dans une portée `AsyncLocalStorage` liée au contexte de requête, si bien que les hooks lisent la locale sans argument dans les gestionnaires de routes, les vues et les composants `remix/component` :

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// N'importe où en aval du middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` ou `useIntlayer("faq", { item: 2 })` surchargent la locale de la requête pour un appel, et `useDictionary(homeContent)` lit un dictionnaire importé au lieu d'une clé. En dehors d'une requête, les hooks se replient sur la locale par défaut.

> Le middleware prépare également les dictionnaires Intlayer au démarrage du serveur, évitant ainsi qu'un `intlayer build` manquant ne laisse le registre vide.

> Définissez `routing.enableProxy: false` dans `intlayer.config.ts` pour conserver uniquement la résolution de locale et gérer le routage vous-même. `intlayer({ ignore })` laisse intactes les requêtes correspondantes (un préfixe d'API, par exemple), et `intlayer({ isDevServer })` contrôle si la locale stockée pilote les redirections dans le mode automatique `enableProxy` par défaut.

</Step>
<Step number={6} title="Définir des routes typées">

Définissez vos routes d'application à l'aide de `route()` issu de `remix/routes`. Déclarez-les une seule fois, sans segment de locale, le middleware sert chaque locale à partir de ces routes :

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

L'utilisation de `route()` garantit la génération d'URL typées dans toute votre application, et `getLocalizedPath` applique le mode de routage correspondant :

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (locale par défaut)
```

</Step>
<Step number={7} title="Afficher des pages localisées avec JSX">

Remix 3 effectue le rendu de l'interface utilisateur avec des composants JSX issus de `remix/component`. Un composant est une **fonction de setup** qui reçoit un `Handle` et renvoie une **fonction de rendu**. Le setup s'exécute une seule fois par instance, le rendu s'exécute à chaque mise à jour, et les props sont lues via `handle.props`.

Commencez par un shell partagé `Document` qui applique les attributs `<html lang="..." dir="...">` à partir de la locale résolue par le middleware :

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Créez ensuite la page d'accueil. Elle lit le dictionnaire localisé avec `useIntlayer` et affiche un sélecteur de langue à partir de la prop `pathname`, transmise par le routeur à l'étape 8 :

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Le JSX de Remix n'est pas React : `class` s'écrit tel quel (`className` est également accepté) et les nouveaux rendus sont déclenchés explicitement avec `handle.update()`. Les valeurs interpolées sont automatiquement échappées. Les hooks Intlayer sont de simples fonctions lisant la portée de la requête, ils peuvent donc être appelés aussi bien depuis la fonction de setup que depuis la fonction de rendu.

</Step>
<Step number={8} title="Connecter le routeur et le serveur">

Ajoutez le middleware `render()` de `remix/middleware/render` aux côtés du middleware Intlayer. Il installe `context.render(node, init)` sur chaque requête, ce qui diffuse l'arbre JSX dans une `Response` HTML (en ajoutant `<!DOCTYPE html>` au début et en définissant l'en-tête `Content-Type`) :

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialiser le routeur avec les middlewares Intlayer + render
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Associer les gestionnaires de route, `/`, `/fr`, `/es`… atteignent tous `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` accepte un `ResponseInit` optionnel comme second argument, par ex. `context.render(<NotFoundPage />, { status: 404 })`. La locale résolue reste accessible depuis le gestionnaire via `context.intlayer.locale`, par exemple pour construire une réponse `Response.json`.

Enfin, exposez le routeur via un gestionnaire `fetch` standard. Le même routeur fonctionne sur Node.js, Bun, Deno et Cloudflare Workers :

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Liens internationalisés" isOptional={true}>

Le middleware redirige `/about` vers `/fr/about` pour les visiteurs français. Pointez directement vers l'URL localisée : vous évitez la redirection et les moteurs de recherche voient la bonne URL. Ce composant localise son `href` pour la locale de la requête :

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Les liens externes, les chemins relatifs (`#faq`, `../`) et les fichiers (`/logo.png`) restent inchangés.

<Tabs group="localized-link">
  <Tab label="Composant" value="component">

Dans un handler de route, localisez la redirection de la même façon. Avec la fonction ci-dessous, `localizedRedirect("/about")` redirige vers `/fr/about` :

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Dans un handler de route, enveloppez `redirect` (`remix/response/redirect`) avec `localize` : `localizedRedirect("/about")` redirige vers `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Passez `locale` pour rediriger vers une autre langue : `localize(redirect, { locale: "es" })("/about")` redirige vers `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Utilisez `remix-intlayer` comme source d'import JSX à la place de `remix/component` : les éléments `<a>` de vos vues sont localisés au rendu, sans `LocalizedLink`, et `<a href="/about">` mène à `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Avec le plugin, les liens suivent la langue de la requête. Un lien vers une autre langue, comme dans un sélecteur de langue, la nomme avec `hreflang` : `<a href="/about" hreflang="es">` mène à `/es/about`. Pour les redirections, utilisez `localize(redirect)` (onglet précédent).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Auditer et auto-compléter les traductions">

Intlayer fournit un CLI pour auditer les traductions manquantes et les compléter automatiquement grâce à l'IA :

```bash packageManager="npm"
# Auditer les traductions manquantes
npx intlayer test

# Compléter les traductions manquantes via l'IA
npx intlayer fill
```

```bash packageManager="pnpm"
# Auditer les traductions manquantes
pnpm dlx intlayer test

# Compléter les traductions manquantes via l'IA
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Auditer les traductions manquantes
yarn dlx intlayer test

# Compléter les traductions manquantes via l'IA
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Auditer les traductions manquantes
bun x intlayer test

# Compléter les traductions manquantes via l'IA
bun x intlayer fill
```

</Step>
</Steps>

## Configuration TypeScript

Pointez JSX vers le runtime `remix/component` et assurez-vous que votre `tsconfig.json` inclut les types générés par `.intlayer` :

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` est ce qui permet à `<HomePage />` d'être résolu avec le `createElement` de Remix plutôt qu'avec celui de React.

## Conclusion

Remix 3 et Intlayer vous donnent une stack légère, entièrement typée, portable entre runtimes et bâtie sur les standards ouverts du web, des pages marketing localisées aux services distribués mondialement et rendus en edge.

## Questions fréquentes

<FAQ>

<Question title="Comment détecter la langue de l'utilisateur dans Remix 3 ?">

Enregistrez `intlayer()` dans `createRouter()`, avant `render()`. Dans le mode de routage par défaut, il utilise d'abord le préfixe d'URL. Sans préfixe, il lit la locale enregistrée (le cookie `INTLAYER_LOCALE` ou l'en-tête `x-intlayer-locale`), puis `Accept-Language`, puis votre `defaultLocale`. Lisez le résultat avec `useLocale()` n'importe où dans la requête, ou via `context.intlayer.locale` dans un handler.

</Question>

<Question title="Comment ajouter des balises hreflang à une application Remix 3 ?">

Rendez un `<link rel="alternate">` par locale dans le `<head>` de votre composant de document. `getMultilingualUrls` de `intlayer` renvoie l'URL localisée d'un chemin pour chaque locale déclarée :

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Préfixez chaque URL avec l'origine de votre site, car les moteurs de recherche attendent des liens `hreflang` absolus.

</Question>

<Question title="Intlayer fonctionne-t-il avec Remix 3 sur Cloudflare Workers ou Bun ?">

Oui. `remix-intlayer` est un middleware de routeur Fetch, le même routeur tourne donc sur Node.js, Bun, Deno et Cloudflare Workers. Il conserve la locale de la requête dans `AsyncLocalStorage` de `node:async_hooks`. Sur Cloudflare Workers, activez le flag de compatibilité `nodejs_compat` dans votre configuration Wrangler pour que ce module soit disponible.

</Question>

</FAQ>
