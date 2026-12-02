---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "L'i18n de T3 Code : 370 Ko avant le premier pixel"
description: "T3 Code affirme que la performance est la seule chose sur laquelle il ne transige jamais. Puis il a livré les traductions. J'ai démonté les bundles de production : 370 Ko d'i18n avant le premier pixel pour un utilisateur français, 63 % du catalogue pour des écrans qu'il n'a pas ouverts, chaque string livrée deux fois, 18 000 appels à la bibliothèque, et un lien avec un investisseur dont personne n'a parlé."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internationalisation
  - i18n
  - Taille du bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Nous avons rétro-ingénieré l'i18n de T3 Code : la qualité n'est plus une promesse

Il y a moins d'une semaine, tout le monde se penchait sur la télémétrie de T3 Code ([bon résumé ici](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code est l'application open source de Theo Browne pour les agents de code. Le sujet de la télémétrie, c'était les données qui quittent votre machine. Alors j'ai fouillé le code moi aussi. Cet article parle des données qui arrivent.

Le 12 novembre, T3 Code a mergé [#31313](https://github.com/pingdotgg/t3code/pull/31313) et [#33169](https://github.com/pingdotgg/t3code/pull/33169) et est devenu multilingue : web, desktop et mobile. Deux semaines plus tard : 10 langues et 10 298 strings. J'ai construit les bundles de production et je les ai démontés.

<iframe title="Nous avons rétro-ingénieré l'i18n de T3 Code : la qualité n'est plus une promesse" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Ce que reçoit un utilisateur français :

- **370 Ko** d'i18n compressés en gzip avant l'affichage du premier pixel : un runtime de 39 Ko plus un catalogue de 331 Ko.
- **Plus de la moitié** pour des écrans qu'il n'a pas ouverts.
- **Chaque string deux fois** : une fois en anglais, une fois en français.
- Un runtime i18n de **38 Ko**, deux fois react-i18next, y compris pour les utilisateurs anglophones.
- Un composant `<T>` qui parcourt, sérialise, hashe et reconstruit son JSX au rendu : **environ 29 fois** le coût d'un JSX simple. Plus **trois patchs écrits à la main** sur le code compilé de la bibliothèque, en deux semaines, pour empêcher d'autres appels de re-hasher et re-parser des strings à chaque rendu.
- **18 000 appels** à la bibliothèque dans toute la codebase, indexés par un hash qui casse dès que quelqu'un corrige une faute de frappe.
- Sur mobile, **les neuf langues** dans chaque installation (3,6 Mo de bytecode). Moins dramatique, mais c'est quand même du poids mort.

Theo fait aussi partie des investisseurs de l'entreprise derrière cette bibliothèque. J'y reviendrai.

> « Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code. »
>
> `AGENTS.md` de T3 Code, sous « Performance without compromise »

[![AGENTS.md de T3 Code, surligné : « the things we can never compromise on », « 2. Performance without compromise », « We have not, and we're proud of the performance of T3 Code », « Make sure all changes are considerate of performance impact »](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

C'est une affirmation audacieuse à écrire dans son repo. La performance figure sur la liste de ce sur quoi T3 Code « ne peut jamais transiger ». Alors je l'ai pris au mot.

Theo a aussi laissé une règle dans ce même fichier :

[![Une note de Theo dans l'AGENTS.md de T3 Code, surlignée : Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Mesurer deux fois, couper une fois. Alors mesurons.

> **Disclaimer :** j'ai créé [Intlayer](https://intlayer.org), une bibliothèque i18n concurrente. Lisez cet article comme une note concurrentielle, PAS comme une revue neutre.

<TOC/>

## La bibliothèque choisie par T3 Code : GT

T3 Code a choisi [General Translation](https://github.com/generaltranslation/gt) (GT) : `gt-react` sur web et desktop, `gt-react-native` sur mobile.

GT est plus une entreprise qu'une bibliothèque. Les SDK sont sous licence MIT et gratuits. L'argent se fait sur la traduction par IA : `gt translate` envoie vos strings aux serveurs de GT et les sert ensuite depuis le CDN de GT. Le SDK est la porte d'entrée.

L'argument de vente, c'est « pas de clés » : le texte anglais _est_ la clé. Vous wrappez le JSX dans `<T>`, les strings dans `gt()`, les constantes dans `msg()` :

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Ensuite, `gt generate` hashe chaque string anglaise et écrit un gros catalogue par langue, indexé par ce hash :

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code n'utilise pas du tout le service de traduction de GT. _« There is no GT cloud »_, dit son propre guide i18n. L'équipe écrit les traductions directement dans le JSON. Gardez ça en tête pour la partie sur l'enfermement.

## #1 Le runtime : 38 Ko, tout le monde paie

Le runtime est livré à chaque utilisateur, à chaque chargement de page. Une bibliothèque i18n détecte la langue, charge les bonnes traductions, se rabat sur une langue de secours quand il en manque une, et formate les pluriels, les dates et les nombres. Les bibliothèques courantes le font en **5 à 20 Ko gzippés**.

GT place sept paquets sur le chemin de démarrage de T3 Code : **117 Ko minifiés, environ 39 Ko gzippés**. Utilisateurs anglophones compris.

| Paquet                           | Minifié |
| -------------------------------- | ------: |
| `@generaltranslation/react-core` | 23,4 Ko |
| `gt-i18n`                        | 23,4 Ko |
| `@generaltranslation/icu`        | 20,1 Ko |
| `generaltranslation`             | 16,2 Ko |
| `@generaltranslation/format`     | 15,9 Ko |
| `@generaltranslation/api`        | 12,4 Ko |
| `gt-react`                       |  5,7 Ko |

`@generaltranslation/api` est le client du cloud de GT, endpoints compris. T3 Code n'utilise pas ce cloud, et le client est quand même livré au démarrage.

C'est le runtime le plus lourd du benchmark : deux fois react-i18next, plus de dix fois Lingui.

[![Coût runtime de la seule bibliothèque i18n (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Le texte pèse plus que la bibliothèque

Une bibliothèque plus grosse n'est pas forcément plus complète. Et de toute façon, la bibliothèque est rarement la partie lourde.

Prenez n'importe quelle application. Une bibliothèque i18n typique pèse environ 20 Ko. Le texte affiché sur une page, environ 30 Ko. Maintenant, empilez ce même texte pour chaque langue : 30 en anglais, 30 en français, 30 en espagnol, et ainsi de suite. C'est cet empilement qui pèse.

Dans T3 Code, l'écart est encore plus grand : 39 Ko de bibliothèque contre 331 Ko de texte français. Gardez cela en tête pour la section suivante.

### L'équipe le savait

L'équipe le savait. La PR d'origine donne le chiffre :

[![PR #31313 de T3 Code : « gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure »](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Ils l'ont mesuré et accepté. Très bien. Les catalogues, c'est une autre histoire.

## #2 Le catalogue : 331 Ko avant le premier pixel

Cette même PR a aussi mesuré les catalogues : _« loaded with a lazy `import()` per locale (3.6 kB each) »_. C'était vrai à l'époque, quand seule la page des paramètres était traduite.

Deux semaines et 10 000 strings plus tard, chaque locale est un chunk de **705 Ko à 1,16 Mo**. Le français pèse **842 Ko bruts, 331 Ko gzippés**. Impossible de les rater dans l'analyseur de bundle : les dix blocs géants (entourés en rouge) ne sont pas des fonctionnalités, ce sont des langues.

![Treemap du build web de T3 Code, avec les dix catalogues de langues entourés](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Et l'application n'affiche rien tant que le catalogue n'est pas là :

```ts
// apps/web/src/main.tsx
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

L'intention est bonne : personne ne veut d'un flash d'anglais. Mais avant le premier rendu, un utilisateur anglophone télécharge 39 Ko d'i18n. Un utilisateur français : **370 Ko**.

![JavaScript i18n téléchargé avant le premier affichage, application web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Cela représente **+18 % de JavaScript gzippé avant le premier rendu** pour un utilisateur français.

Sur desktop, Electron le lit depuis le disque, donc personne ne le remarque. Sur le web, tout le monde le remarque : app.t3.codes, plus chaque navigateur qui se connecte à un serveur T3 via Tailscale ou un tunnel T3 Connect, ce que le projet qualifie de « core to the product ». Souvent depuis un téléphone, via le réseau.

### 63 % sont destinés à d'autres écrans

Alors, que contiennent ces 331 Ko ? J'ai fait correspondre chacune des 10 298 entrées françaises aux chunks JavaScript qui contiennent leur source anglaise :

![Qui a besoin des 10 298 strings du catalogue français de T3 Code ?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Seulement 35 % sont utilisées au démarrage. 63 % sont destinées à des écrans que vous n'avez pas encore ouverts** : la vue des threads (1 014 strings), les contrôles de disposition des panneaux (630), les paramètres de connexion (510), la boîte de dialogue « add provider » (392)… Et 177 strings ne sont pas du tout utilisées par le client.

Pour être juste, beaucoup de frameworks d'application préchargent une page dès que vous survolez son lien. Le routeur de T3 Code (TanStack Router, avec `defaultPreload: "intent"`) le fait pour les chunks de routes, et la barre latérale des paramètres précharge ses sections de la même façon. Donc même avec un texte par page, vous en téléchargeriez une partie de toute façon, mais en arrière-plan, après le premier rendu, et seulement pour les pages que vous pointez. Ici, tout bloque le premier affichage.

C'est le piège d'un catalogue par langue. C'est un gigantesque magasin global, branché sur chaque composant. Chaque `<T>` et chaque `gt()` lit le même objet, donc aucune page ne peut charger seulement son propre texte. Pour afficher une page, on les charge toutes.

### Ils avaient été prévenus en janvier

En janvier, Theo a tweeté que General Translation faisait passer l'internationalisation de « f\*\*\* this » à « trivial ». Nous avons répondu que la magie a un coût : un énorme fichier JSON, chargé sur chaque page.

[![Le thread de Theo de janvier 2026 faisant l'éloge de General Translation, notre réponse sur le JSON chargé sur chaque page, et la réponse de GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

La réponse de GT : _« Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too! »_

Zéro chargement de JSON sur les pages anglaises. Vrai. Beaucoup de travail pour optimiser les pages traduites ? Dix mois plus tard, un utilisateur français télécharge encore 331 Ko avant le premier pixel.

### Chaque string, deux fois

GT retrouve les traductions en hashant l'anglais, à l'exécution. Il faut donc livrer l'anglais aussi :

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Un utilisateur français télécharge chaque string deux fois : en anglais dans les composants, en français dans le catalogue.

![Contenu vs bibliothèque vs parseur ICU, démarrage web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 Ko d'anglais** pour tout le monde au démarrage (162 Ko bruts). **331 Ko de français** en plus. À côté, tout le reste de la bibliothèque fait 32 Ko. Le poids est dans le contenu.

## #3 Corrigé à chaque rendu

La taille n'est pas le seul coût. Douze jours après l'adoption de GT, une PR de performance ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), « thread switches paint the timeline in their first frame ») a dû patcher les fichiers `dist/` compilés de GT. Les commentaires des patchs expliquent pourquoi.

Dans `patches/gt-i18n@1.0.40.patch` :

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

Dans `patches/@generaltranslation__format@0.1.9.patch` :

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Jusqu'à ces patchs, GT hashait, parsait et validait à chaque rendu. (Un quatrième patch, issu de [#38982](https://github.com/pingdotgg/t3code/pull/38982), corrige le setter de locale de `gt-react-native` sur Android.)

Les patchs sont épinglés à des versions exactes, et GT publie vite : **694 versions de `gt-react` depuis juillet 2024**, 20 le mois dernier, la v12 déjà en pré-version. À chaque mise à jour, quelqu'un doit les refaire à la main.

### Ce que fait `<T>` quand il s'affiche

Quand `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` s'affiche, le composant doit :

<Steps spacing="xs">
<Step number={1} title="Parcourir">

Parcourir l'arbre JSX que vous lui avez donné.

</Step>
<Step number={2} title="Sérialiser">

Le sérialiser en JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hacher">

Hacher ce JSON (sauf si un `$_hash` précalculé est fourni).

</Step>
<Step number={4} title="Chercher">

Chercher le hash dans le catalogue.

</Step>
<Step number={5} title="Reconstruire">

Reconstruire une copie traduite de vos éléments avec `cloneElement`.

</Step>
</Steps>

À chaque fois que ses enfants changent.

Je l'ai benchmarké : 2 000 paragraphes rendus avec `react-dom/server`, même sortie française dans les deux cas.

![Rendu de 2 000 paragraphes traduits : JSX simple 1,1 ms vs le composant T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Environ **16 µs par `<T>`, près de 30 fois le JSX simple.** Ce n'est pas catastrophique : `<T>` mémoïse sur la locale, les paramètres et les enfants, T3 Code se compile avec le React Compiler qui en saute une partie, et l'application reste utilisable. C'est une borne supérieure : un premier rendu, ou un re-rendu où les enfants ont changé.

Intlayer, Paraglide et i18next sautent ce travail. Vous déclarez le contenu à l'avance, et le composant le lit sans parcourir ni hasher quoi que ce soit.

### ICU : un standard, mais lourd

Pourquoi un parseur ? Le catalogue n'est que du JSON : du texte, pas de logique. Il faut bien transformer un pluriel écrit `{count, plural, one {# file} other {# files}}` en quelque chose que le SDK peut exécuter, pour que `t.myKey({ count: 2 })` renvoie « 2 files ». C'est le rôle du parseur : faire le lien entre le format des messages et la logique du SDK.

Le parseur derrière ces messages est ICU MessageFormat. Oui, ICU est devenu un standard. Mais il est lourd : `@generaltranslation/icu` pèse environ **7 Ko gzippés** (20 Ko minifiés) dans le build de T3 Code. Et il a été conçu pour Java et C (ICU4J, ICU4C), pas pour des applications JavaScript qui livrent leur code à travers les réseaux du monde entier. Lourd, et pas forcément efficace : c'est pour cette raison que plusieurs autres solutions (i18next, vue-i18n, Paraglide, Intlayer) ont fait le choix de leur propre format de messages. J'ai écrit plus en détail à ce sujet :

- [ICU est un mauvais choix pour le JavaScript côté client](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Quand une équipe a besoin de trois patchs en deux semaines pour empêcher sa bibliothèque i18n de brûler du CPU, le problème vient de la conception de la bibliothèque.

## Mobile : neuf langues dans votre poche (et c'est plutôt acceptable)

Sur mobile, les catalogues sont « requis à la demande » :

```ts
// apps/mobile/src/i18n/I18nProvider.tsx
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

Le `require()` paresseux retarde le moment où ils _s'exécutent_, mais ils sont quand même _livrés_ : Metro ne découpe pas le code, donc les neuf catalogues sont dans l'application.

![Catalogues de traduction dans le bundle iOS de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **21,7 % du bundle JavaScript** (4,86 Mo sur 22,4 Mo) sont des traductions.
- En bytecode Hermes, **+3,61 Mo** (28,53 → 32,14 Mo). Je l'ai construit avec et sans pour vérifier.
- Un utilisateur anglophone n'en lit aucune. Tous les autres en lisent un neuvième.

Sur mobile, c'est un problème mineur. L'application est installée une fois et tout est déjà sur l'appareil, donc rien ne bloque le premier rendu, et le changement de langue est instantané. Faire du lazy loading par page n'y changerait pas grand-chose non plus : Metro livre de toute façon un seul bundle.

Le seul vrai coût est la taille : 3,6 Mo de plus dans chaque installation, et dans chaque mise à jour à distance (`expo-updates`, `frequentUpdates: true`). Agaçant, pas un scandale. Beaucoup d'applications mobiles multilingues ont le même problème.

Une solution : **laisser l'utilisateur télécharger sa langue depuis l'application, puis la stocker en local**.

Il y a ensuite Hermes, qui n'a pas `Intl.Locale`, `Intl.DisplayNames` ni `Intl.PluralRules`. GT en a besoin, alors arrivent les polyfills FormatJS. Runtime plus polyfills : **609 Ko minifiés, 178 Ko gzippés**. `@formatjs/intl-getcanonicallocales` pèse à lui seul 162 Ko.

## #4 Enfermés : 18 000 appels

### « Pas de clés » ne veut pas dire pas de travail

`<T>` ne traduit que [le texte écrit directement entre ses balises](https://github.com/generaltranslation/gt). Chaque placeholder, libellé, toast et message d'erreur nécessite son propre appel de fonction :

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Je les ai comptés : **18 087 appels à GT dans 1 279 fichiers**, répartis entre le web (11 576), le mobile (4 934) et les paquets partagés plus le desktop (1 577). Cela fait **8 954 `gt()`, 6 888 `msg()` et 2 245 `<T>`**, plus une règle de lint personnalisée pour attraper ceux que les gens oublient.

### Corrigez une faute de frappe, perdez neuf traductions

Ensuite, la maintenance. Le guide i18n de T3 Code contient lui-même les avertissements :

> « The English text in the source must not change by one character: the hash is the key, and tests assert on it. »

> « A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys. »

L'anglais est la clé. Corrigez « recieve », et le hash change. La traduction française disparaît, et les huit autres avec elle. Ni erreur ni avertissement : l'application se rabat sur l'anglais.

### Clés mortes

Les clés mortes s'accumulent aussi. La CLI analyse des dossiers entiers au lieu de suivre ce que l'application importe. Au bout de deux semaines, **177 entrées (1,7 %)** appartiennent à du code que l'application web ne livre jamais, comme « Enter a project path. » Tout le monde les télécharge, dans toutes les langues. Je vérifierai à nouveau dans six mois. Je mets ma main à couper qu'entre 5 et 10 % du contenu chargé sera orphelin.

### Difficile d'en sortir

Rappelez-vous : T3 Code n'utilise pas le cloud de GT. Il a laissé de côté la seule chose que GT vend. Ce qui reste, c'est la pièce dont il a le moins besoin : le runtime le plus lourd de la comparaison, enroulé autour de **18 000 points d'appel**.

Et en sortir ne sera pas bon marché. Les catalogues sont indexés par la propre fonction de hash de GT, et le code est plein de `<T>`, `gt()` et `msg()`.

## Suivez l'argent

Alors pourquoi GT ?

En février, General Translation a [sponsorisé une vidéo](https://www.youtube.com/watch?v=RYWrK2hsIB8) sur la chaîne de Theo (« Never mind (OpenAI won again) », 6 février 2026 : _« Thank you General Translation for sponsoring! »_).

[![Le site de General Translation dans le segment sponsorisé de la vidéo de Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

Le 10 novembre, GT [a annoncé une levée de 27 M$](https://slator.com/general-translation-raises-27-million/) (Seed et Series A, la A menée par a16z). Six jours plus tard, il a annoncé sur son blog que Paraglide JS « is now part of General Translation ». Les utilisateurs de Paraglide sont orientés dans la même direction : GT promet des « new, optional paths to GT inference », et paraglidejs.com recommande désormais GT pour traduire les messages.

`gt-react` est passé de 3 300 téléchargements hebdomadaires il y a un an à **443 000** la semaine dernière :

[![Téléchargements npm hebdomadaires de gt-react](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

Le modèle économique ? Vendre de la traduction par IA. Et leur CLI n'accepte qu'une clé GT (`GT_API_KEY`). Pas de clé OpenAI ou Anthropic à apporter soi-même.

Mais prenons du recul. Au cours des douze derniers mois, react-i18next a été téléchargé presque **700 millions** de fois. `gt-react` : **3,4 millions**. Deux cents fois moins.

![Téléchargements npm sur les 12 derniers mois](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Le financement est un pari sur le service de traduction. Savoir si le SDK tient la route est une autre question. T3 Code est la plus grosse réponse publique à ce jour.

Maintenant, la partie que j'ai laissée en suspens. Cette même annonce de financement remercie les business angels de GT, et **Theo Browne** figure sur la liste. Theo n'a pas écrit les PRs qui ont fait entrer GT dans T3 Code, un membre de l'équipe l'a fait, et l'article ne dit pas quand il a investi. Mais c'est son application, sa règle (« measure twice »), et son argent dans GT.

Alors, quelqu'un l'a-t-il mesuré à pleine échelle avant de le livrer ?

## Faut-il éviter General Translation ?

Probablement. Se passer de noms de clés est tentant, mais dans T3 Code, l'addition comprend :

<AccordionGroup>
<Accordion header="Runtime le plus lourd">

Le runtime le plus lourd que j'aie mesuré : 38 Ko gzippés, avec un client cloud que l'application n'utilise pas.

</Accordion>
<Accordion header="Travail à chaque rendu">

Hachage et parsing à chaque rendu, corrigés à la main en deux semaines.

</Accordion>
<Accordion header="Catalogue qui bloque le premier affichage">

Un catalogue de 331 Ko qui bloque le premier affichage, surtout pour des écrans que vous n'avez pas ouverts.

</Accordion>
<Accordion header="Textes envoyés deux fois">

Chaque string livrée deux fois pour les utilisateurs non anglophones.

</Accordion>
<Accordion header="18 000 appels manuels">

18 000 appels manuels.

</Accordion>
<Accordion header="Traductions perdues sur une faute de frappe">

Des traductions qui disparaissent à cause d'une faute de frappe.

</Accordion>
<Accordion header="Difficile d'en sortir">

Une codebase difficile à quitter, soudée au hash de GT.

</Accordion>
<Accordion header="Coût sur mobile">

Sur mobile, un coût moindre : +3,6 Mo de bytecode pour des langues que vous ne lisez pas, plus les polyfills Intl.

</Accordion>
</AccordionGroup>

GT n'est pas inutile. Se passer de noms de clés fait gagner du temps, ICU est un vrai standard, et la traduction hébergée est pratique si vous l'achetez. Mais GT supprime les clés et garde le travail manuel. Un compilateur peut extraire ce texte au moment du build, et livrer à chaque page uniquement son propre contenu, dans sa propre langue. Cela coûte du temps de build, certes. Je préfère payer sur la machine de build que dans le navigateur de chaque utilisateur.

Utiliser le texte source comme clé n'est pas nouveau, d'ailleurs. Lingui le fait aussi, mais hashe et compile au moment du build, pour un runtime de 3,4 Ko. GT fait ce travail dans le navigateur, au rendu.

Les trois approches côte à côte :

|                           | i18next (+ react-i18next)                              | GT (gt-react)                                    | Intlayer (react-intlayer)                                                                                                   |
| ------------------------- | ------------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Marquage des strings      | Remplacer chacune par `t("key")`, écrire le JSON       | Envelopper chacune dans `<T>`, `gt()` ou `msg()` | Rien avec le compilateur, qui extrait le texte JSX brut au build. Ou `useIntlayer("key")`                                   |
| Clé                       | Un nom que vous choisissez : `t("thread.scrollHint")`  | Un hash du texte anglais                         | Le compilateur en construit une à partir des premiers mots, modifiable une fois que le compilateur l'écrit dans la source   |
| Organisation du catalogue | Des namespaces, que vous pouvez charger par route      | Un fichier par locale, généré par la CLI         | Un dictionnaire par composant et par locale ; les dictionnaires partagés sont fusionnés en un seul chunk (voir la Partie 2) |
| Format des messages       | Syntaxe `{{var}}` propre, ICU via un plugin            | ICU MessageFormat, parsé à l'exécution           | Fonctions de contenu typées (`insert`, `enu`, `cond`…), ICU optionnel                                                       |
| Coût runtime (gzip)       | 18,3 Ko                                                | 38,0 Ko                                          | 4,8 Ko                                                                                                                      |
| Travail au rendu          | Lit une clé                                            | Parcourt, sérialise et hashe le JSX              | Lit une clé                                                                                                                 |
| Traduction automatique    | Aucune en natif : utilisez n'importe quel outil ou TMS | Le service de GT                                 | CLI utilisant votre propre clé de provider d'IA. À lancer en local ou en CI                                                 |
| Maturité                  | Depuis 2012                                            | Jeune, soutenu par un éditeur de traduction      | Depuis 2024                                                                                                                 |
| Commits (30 nov. 2026)    | 2 804 + 2 085 (deux dépôts)                            | 4 053 (monorepo `generaltranslation/gt`)         | 8 040 (monorepo `aymericzip/intlayer`)                                                                                      |

T3 Code a bien mesuré GT. Une fois, sur une page de paramètres, avec un catalogue de 3,6 Ko. Personne n'a mesuré à nouveau une fois toute l'application traduite. Cette seconde mesure, c'est le « measure twice ».

## Qui écrit le code aujourd'hui ?

Le guide de T3 Code dit que la plupart des contributions viennent désormais de T3 Code lui-même :

> « Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely. »
>
> `AGENTS.md` de T3 Code, « A note from Theo »

Autrement dit, des agents de code. L'équipe est-elle toujours aussi soigneuse avec son code qu'avant, ou le code généré par IA et l'argent du capital-risque dégradent-ils le logiciel ?

En 2026, voulez-vous qu'une entreprise soutenue par du capital-risque soit aux commandes de vos traductions ?

## Partie 2 : la même application, sur Intlayer (premiers résultats)

Instant promo : j'ai migré l'application web de T3 Code vers Intlayer, sur le même commit : [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Mesuré avec Intlayer 9.9.4, en anglais (les autres langues ne sont pas encore remplies). En bref :

<AccordionGroup>
<Accordion header="Taille du runtime">

Le runtime est 6 fois plus léger avec Intlayer.

</Accordion>
<Accordion header="i18n avant la première image">

Avant le premier rendu, un utilisateur anglophone télécharge 44 Ko d'i18n avec Intlayer, contre 78 Ko avec GT. Un utilisateur francophone : toujours 44 Ko, contre 409 Ko.

</Accordion>
<Accordion header="Poids des pages et temps de rendu">

Chaque page télécharge moins de JavaScript (2,0 à 2,1 Mo, contre 2,2 Mo). Mais en anglais, GT affiche toujours en premier : l'écran d'accueil est prêt en 578 ms contre 948 ms, les pages de paramètres 4 à 17 % plus tôt. Mon hypothèse : les dictionnaires chargés au démarrage par Intlayer sont 19 fichiers séparés, alors que l'anglais de GT est directement dans les composants.

</Accordion>
<Accordion header="Temps de build">

Le build prend 33 secondes avec le compilateur d'Intlayer, contre 19 secondes avec GT. C'est l'étape supplémentaire : à chaque build, le compilateur parse chaque composant, extrait son texte et injecte les appels `useIntlayer()`, en mémoire. (L'option `compiler.saveComponents` réécrit cette transformation dans les fichiers source à la place. Lancez-la une fois, ou de temps en temps quand du nouveau texte arrive : les composants sont transformés définitivement, et l'étape supplémentaire disparaît.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Octets i18n avant le premier affichage, application web (gzip) : General Translation vs Intlayer, utilisateur anglophone et francophone](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Octets i18n avant le premier affichage, application web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap du build web de T3 Code sur Intlayer, avec les chunks de dictionnaires chargés au démarrage entourés](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer : les chunks de dictionnaires chargés au démarrage_

  </Column>
</Columns>

> **Note :** les chiffres français d'Intlayer réutilisent la mesure anglaise. Dans Intlayer, l'anglais est un dictionnaire parmi d'autres, sans couche de traduction posée par-dessus, donc un utilisateur français charge les dictionnaires français de la même façon qu'un utilisateur anglais charge les anglais.

## Conclusion

Intlayer n'est pas parfait non plus. Après des années à bosser sur ce problème, je suis convaincu qu'il n'existe pas de façon parfaite de faire de l'i18n sur le web en déc. 2026. On paie toujours quelque part : en requêtes et en travail supplémentaires au runtime, ou en temps de build supplémentaire pour tout post-traiter. Intlayer paie surtout sur la machine de build.

Mais GT est l'une des pires implémentations que j'ai vues. Ça me rappelle [Lingo.dev](https://github.com/lingodotdev/lingo.dev), un autre vendor de traduction avec un SDK généré par IA comme porte d'entrée. Lingo.dev publie encore des fixes, mais semble s'essouffler : son package `lingo.dev` annonce désormais à chaque exécution qu'il est remplacé, et que son support s'arrête fin 2026.

Pour être juste, GT est jeune. Avec ce nouvel argent, et avec ce que l'IA est en train de changer, le SDK pourrait s'améliorer. Côté business, 27 M$, c'est impressionnant, l'une des plus grosses levées dans le tooling de localisation :

![Levées de fonds dans le tooling de localisation : Smartling 160 M$, Lokalise 50 M$, Weglot 45 M€, Smartcat 43 M$, General Translation 27 M$, Lingo.dev 4,2 M$](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Je pense que GT a mis l'argent avant le SDK. Et vendre de la traduction est un drôle de business model aujourd'hui, quand n'importe quel modèle d'IA peut traduire vos strings (encore une fois, la CLI d'Intlayer tourne avec votre propre clé de provider d'IA).

Oui, une partie de cet article, c'est un concurrent frustré qui s'en prend à une bibliothèque qui a mal compris le problème.

L'autre partie vise Theo, et celle-là est plus difficile à écrire. Il a été une référence pour moi pendant des années. Aujourd'hui, nous ne tenons plus aux mêmes choses : il publie toujours plus de vidéos, cherche toujours plus de vues et de revenus, et prête moins attention à la qualité de ce qu'il livre. L'i18n de T3 Code est le cas le plus clair que j'ai trouvé.

**Disclaimer :** je n'ai jamais utilisé la web app de GT pour gérer les traductions. Vue de l'extérieur, elle a l'air bien faite.

## Sources

- PRs de T3 Code : [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n mobile), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patchs GT)
- Docs de T3 Code : [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Télémétrie : [résumé de Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Code source du SDK General Translation](https://github.com/generaltranslation/gt)
- Thread de Theo sur GT et les réponses, 5-7 janvier 2026 (X)
- Vidéo sponsorisée : ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Financement de GT : blog de GT, « Raising $27m to localize the world's best companies » (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Téléchargements npm : [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react sur npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev : avis de remplacement dans [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark des bibliothèques i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Mesure d'Intlayer sur T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
