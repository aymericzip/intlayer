---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl avec Next.js 16 : guide de configuration App Router"
description: "Configurez next-intl dans Next.js 16 avec next/root-params et proxy.ts, voyez ce qui change avec Next.js 14 et 15, puis automatisez les traductions avec Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - Internationalisation
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Comment configurer next-intl dans Next.js 16 (App Router)

Depuis Next.js 16.3, next-intl lit la locale avec `next/root-params`. Vos pages restent statiques sans `setRequestLocale`. La première partie met cela en place, la seconde laisse Intlayer extraire et traduire le contenu de la même app.

## Table des matières

<TOC/>

## Ce qui change selon votre version de Next.js

| Next.js      | Fichier de routing | Comment next-intl lit la locale           | Pour garder des pages statiques                                                 |
| :----------- | :----------------- | :---------------------------------------- | :------------------------------------------------------------------------------ |
| 16.3+        | `proxy.ts`         | `next/root-params`                        | `generateStaticParams` dans le layout racine                                    |
| 16.0 à 16.2  | `proxy.ts`         | `next/root-params`, derrière un flag      | `generateStaticParams` dans le layout racine                                    |
| 15.5         | `middleware.ts`    | `next/root-params`, derrière un flag      | `generateStaticParams` dans le layout racine                                    |
| Jusqu'à 15.4 | `middleware.ts`    | `requestLocale`, envoyé par le middleware | `generateStaticParams`, et `setRequestLocale` dans chaque layout et chaque page |

Le flag est `experimental: { rootParams: true }` dans `next.config.ts`. `requestLocale` et `setRequestLocale` fonctionnent encore sur les versions récentes, mais next-intl les considère désormais comme legacy.

## Partie 1 : configurer next-intl

Si un agent de code écrit la configuration, donnez-lui ce prompt et servez-vous des étapes ci-dessous pour relire le résultat :

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Installer next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Déclarez ensuite son plugin. Il trouve `src/i18n/request.ts` tout seul.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Déclarer les locales et proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

Le proxy prend la locale dans l'URL, puis dans le cookie `NEXT_LOCALE`, puis dans la langue du navigateur.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Charger les messages avec getRequestConfig">

Créez un fichier JSON par locale. Le premier niveau de clés est le namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

La request config les charge. C'est le fichier qui dépend de votre version de Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 et plus'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` tire son nom du dossier `[locale]`. Avant la 16.3, activez le flag `rootParams`, sinon le build échoue sur cet import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 et moins'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Appelez `setRequestLocale(locale)` dans chaque layout et chaque page, avant toute autre fonction de next-intl. Une page qui l'oublie est rendue à chaque requête.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Déplacer vos routes dans app/[locale]">

`[locale]/layout.tsx` doit être le layout racine, celui qui rend `<html>`. Sinon, `locale` n'est pas un root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` envoie tous les messages au navigateur, y compris ceux des autres pages. Sur une grosse app, donnez-lui une prop `messages` avec les seuls namespaces utiles à la page.

</Step>
<Step number={5} title="Lire vos messages : useTranslations vs getTranslations">

| Où                                             | API                                                     |
| :--------------------------------------------- | :------------------------------------------------------ |
| Server Components async, `generateMetadata`    | `await getTranslations("about")`                        |
| Client Components, Server Components non async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                 | `await getTranslations({ locale, namespace: "about" })` |

Les root params n'existent pas dans les Server Actions et les Route Handlers : passez-y la locale vous-même.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Lancez `next build` pour vérifier le résultat. Chaque page doit apparaître une fois par locale avec un `●`. Un `ƒ` signifie qu'elle est rendue à chaque requête.

Pour `hreflang`, le sitemap et `robots.txt`, voir [Internationalisation et SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md).

- [Internationalisation et SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md)

## Partie 2 : automatiser le contenu avec Intlayer

next-intl affiche vos messages. Il vous reste à écrire les clés, déplacer les strings dans le JSON et traduire chaque fichier. Intlayer peut s'en charger sans remplacer vos appels à `useTranslations`.

<Steps>
<Step number={1} title="Lancer intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

La commande détecte next-intl et change quatre choses :

| Quoi                 | Changement                                                                                                 |
| :------------------- | :--------------------------------------------------------------------------------------------------------- |
| Packages             | Ajoute `intlayer`, `next-intlayer` et `@intlayer/next-intl`, et déplace `next-intl` dans `devDependencies` |
| `next.config.ts`     | Importe le plugin depuis `@intlayer/next-intl/plugin`                                                      |
| `intlayer.config.ts` | Nouveau fichier, avec vos locales et le chemin de vos messages JSON                                        |
| Types, `.gitignore`  | Ajoute le dossier généré `.intlayer`                                                                       |

Vos composants, vos routes et vos fichiers JSON ne bougent pas.

</Step>
<Step number={2} title="Vérifier le routing">

L'[adaptateur `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md) répond aux imports `next-intl` de votre code. Deux points à vérifier après `init` :

- Dans `intlayer.config.ts`, passez `routing.enableProxy` à `true`. Votre `proxy.ts` passe maintenant par Intlayer, et ne fait rien tant que la valeur est `false`.
- L'adaptateur ne lit pas encore `next/root-params`. Appelez `setRequestLocale` dans vos layouts et vos pages pour les garder statiques, comme avec Next.js 15.4.

- [Adaptateur `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)

</Step>
<Step number={3} title="Extraire le texte en dur">

Écrivez votre composant avec du texte normal, puis lancez :

```bash
npx intlayer extract -f src/components/Promo.tsx
```

Le texte part dans un fichier de contenu, et le composant le lit depuis ce fichier :

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Par défaut, le texte va dans un fichier `.content.ts` à côté du composant. Pour tout garder dans vos JSON next-intl, ajoutez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) :

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)

</Step>
<Step number={4} title="Ou laisser faire le compilateur">

Le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) extrait le texte pendant le build de Next.js, sans toucher à vos composants. Installez `@intlayer/babel`, puis activez-le :

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Vous voulez                                             | Utilisez           |
| :------------------------------------------------------ | :----------------- |
| Relire chaque changement, ou nettoyer une app existante | `intlayer extract` |
| Écrire du texte normal et ne jamais gérer de clés       | Compilateur        |

- [Compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Step>
<Step number={5} title="Traduire ce qui manque">

```bash
npx intlayer fill
```

`fill` traduit les locales manquantes avec le provider d'IA et la clé définis dans `intlayer.config.ts`, et garde vos traductions existantes. Lancez-le avant un build de production : un nouveau fichier de contenu n'a que votre locale par défaut, et TypeScript le refuse tant que les autres manquent. `npx intlayer test` liste ce qui manque, dans votre CI par exemple.

- [Commande `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)
- [Commande `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/test.md)

</Step>
<Step number={6} title="Configurer votre éditeur et votre agent">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

L'[extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) comprend `useTranslations` et `getTranslations`. Survolez une clé pour lire ses traductions, cliquez dessus pour ouvrir le message, et extrayez un texte depuis l'indication en fin de ligne.

Les [skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) et le [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) donnent à votre agent de code la documentation et les commandes d'Intlayer. Vous pouvez alors lui demander « extrais et traduis la page de tarifs ».

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Skills pour agents](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)
- [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)

</Step>
</Steps>

Le [template next-intl](https://github.com/aymericzip/next-intl-template) est une app complète qui tourne sur l'adaptateur.

## Taille du bundle : next-intl et l'adaptateur

Le [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md) construit la même application de 10 pages et 10 locales avec chaque configuration (`next-intl` 4.14.2) et mesure ce qui est envoyé au navigateur.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Chiffres clés (gzip) :

| Configuration                    | Taille de la bibliothèque | JS moyen par page | Fuite autre locale | Fuite autre page |
| :------------------------------- | ------------------------: | ----------------: | -----------------: | ---------------: |
| Base (sans i18n)                 |                         - |          141.0 Ko |               0.0% |             0.0% |
| `next-intl`                      |                   14.7 Ko |          153.6 Ko |               4.2% |            89.8% |
| `@intlayer/next-intl` (compat)   |                    8.0 Ko |          148.7 Ko |               0.0% |             0.0% |
| `next-intlayer` (Intlayer natif) |                    5.5 Ko |          141.3 Ko |               0.0% |             0.0% |

Dans la configuration `next-intl`, tous les messages se chargent dans un layout partagé. C'est pourquoi 89.8 % du texte envoyé à une page appartient à d'autres pages.

## Questions fréquentes

<FAQ>

<Question title="Ai-je encore besoin de setRequestLocale avec next-intl ?">

Plus depuis Next.js 16.3, si `src/i18n/request.ts` lit la locale avec `next/root-params`. De la 15.5 à la 16.2, activez d'abord `experimental.rootParams`. Sur les versions plus anciennes, appelez-le dans chaque layout et chaque page à garder statique.

</Question>

<Question title="next-intl fonctionne-t-il avec Next.js 16 et proxy.ts ?">

Oui. Next.js 16 renomme `middleware.ts` en `proxy.ts`. Le contenu du fichier ne change pas.

</Question>

<Question title="Ai-je besoin de NextIntlClientProvider ?">

Seulement pour les Client Components qui appellent les hooks de next-intl. Les Server Components lisent directement la request config.

</Question>

<Question title="Dois-je réécrire mon code next-intl pour utiliser Intlayer ?">

Non. `@intlayer/next-intl` a la même API, donc vos appels à `useTranslations` et `getTranslations` restent. Vous pouvez passer à `useIntlayer` composant par composant, ou jamais.

</Question>

<Question title="next-intl ou next-i18next ?">

Les deux fonctionnent avec l'App Router. next-intl utilise des messages ICU, next-i18next le format et les plugins d'i18next. Voir [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Pour aller plus loin

- [Migrer de next-intl vers Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer avec Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [Référence de `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)
- [Suite de benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
