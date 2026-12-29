---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Signification d'i18n : qu'est-ce que l'internationalisation ? (vs l10n)"
description: "i18n signifie internationalisation : i, 18 lettres, n. Ce qu'elle couvre, en quoi elle diffère de l10n, g11n et t9n, avec des exemples de code et les pièges courants."
keywords:
  - signification i18n
  - que veut dire i18n
  - qu'est-ce que i18n
  - i18n
  - i18n vs l10n
  - l10n
  - Internationalisation
  - Localisation
  - Blog
  - Développement Web
  - multilingue
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Signification d'i18n : ce qu'est l'internationalisation et en quoi elle diffère de la l10n

**i18n** est l'abréviation d'internationalisation (_internationalization_ en anglais) : la première lettre i, la dernière lettre n, et les 18 lettres entre les deux. Il s'agit de concevoir un logiciel pour qu'il puisse être adapté à n'importe quelle langue et région (texte, dates, nombres, devises, sens de lecture) sans modifier son code.

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table des matières

<TOC/>

## Que signifie i18n ?

« i18n » est un numéronyme : un mot raccourci à sa première lettre, au nombre de lettres retirées et à sa dernière lettre. Les développeurs l'utilisent parce que le mot complet est long à taper. Les autres numéronymes courants sont l10n (localisation) et a11y (accessibilité).

En pratique, une application internationalisée garde ses textes et ses formats hors du code. Au lieu d'un libellé codé en dur :

```jsx
<button>Submit</button>
```

le composant lit une clé, et l'application charge le bon dictionnaire selon la langue de l'utilisateur :

```jsx
<button>{t("submit_button")}</button>
```

Pour ajouter le japonais, vous ajoutez un dictionnaire japonais et vous ne touchez pas au composant.

## i18n vs l10n, g11n et t9n

| Terme | Signifie             | Ce que cela couvre                                                                                                | Exemple                                                                             |
| :---- | :------------------- | :---------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| i18n  | internationalisation | Rendre le code prêt pour n'importe quelle locale : strings extraites, formatage selon la locale, mise en page RTL | Remplacer `<button>Submit</button>` par `t("submit_button")`                        |
| l10n  | localisation         | Adapter le produit à une locale : texte traduit, formats locaux, images, contenu juridique                        | Livrer la version française avec « Envoyer » et des dates au format jour/mois/année |
| g11n  | globalisation        | La stratégie globale pour vendre sur plusieurs marchés, qui combine i18n et l10n                                  | Décider de se lancer en Allemagne et au Japon, puis faire le travail pour les deux  |
| t9n   | traduction           | Convertir un texte d'une langue à une autre. C'est une partie de la l10n                                          | Traduire « Submit » par « Envoyer »                                                 |

L'i18n se fait une fois, surtout par les développeurs. La l10n se répète pour chaque nouvelle locale, souvent par des traducteurs. Voyez l'i18n comme la construction d'une voiture dont le volant peut être placé d'un côté ou de l'autre, et la l10n comme le fait de déplacer le volant à droite pour vendre la voiture au Royaume-Uni.

## À quoi ressemble l'i18n dans le code

Une version minimale, sans bibliothèque :

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Une vraie application a besoin de plus : pluriels, chargement à la demande par page et par locale, clés typées, routing par locale. C'est ce que gèrent les bibliothèques i18n. Pour en choisir une selon votre stack :

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
- [Vue et Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_vue_i18n_library.md)
- [Svelte et SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_solid_i18n_library.md)
- [Next.js : next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular : ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Comment traduire votre application en plusieurs langues](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_translate_an_app.md)

## Que faut-il internationaliser ?

1. Le texte : titres, corps de texte, boutons, placeholders.
2. Les messages d'erreur : « Invalid email address » devient « Adresse e-mail non valide » en français.
3. Les e-mails et notifications : réinitialisation de mot de passe, confirmation de commande, notifications push.
4. Les libellés d'accessibilité : les valeurs `alt` et `aria-label`, pour que les lecteurs d'écran parlent la langue de l'utilisateur.
5. Les nombres : « 1,000.50 » aux États-Unis, « 1.000,50 » en Allemagne.
6. Les devises : le symbole, sa position et les séparateurs changent (« $1,000.50 » vs « 1.000,50 € »). Convertir le montant lui-même est une décision tarifaire qui sort du cadre de l'i18n.
7. Les unités : 68 °F pour les utilisateurs américains, 20 °C pour la plupart des autres.
8. Le sens de lecture : l'arabe et l'hébreu se lisent de droite à gauche, la mise en page doit donc être inversée.
9. Les dates et heures : « 12/25/2026, 3:00 PM » aux États-Unis, « 25/12/2026 15:00 » en France.
10. Les fuseaux horaires : un webinaire à 3:00 PM EST a lieu à 8:00 PM GMT pour un spectateur à Londres.

## Pourquoi l'i18n est importante

Les personnes qui ne lisent pas l'anglais ne peuvent utiliser votre produit que s'il parle leur langue, et des dates, prix et unités dans leur propre format sont plus faciles à lire correctement. Les moteurs de recherche peuvent aussi classer chaque version linguistique sur son propre marché, à condition que les URL, les balises `hreflang` et `<html lang>` soient correctement définies. Voir [SEO et i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md) et le [guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md).

- [SEO et i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md)
- [Guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

## Les défis courants de l'i18n

![illustration des difficultés de l'i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Maintenance : chaque changement de contenu doit atteindre toutes les langues, sinon les versions divergent.
- Concaténation de strings : `"Hello, " + username + "!"` ne fonctionne pas dans les langues où l'ordre des mots est différent. Utilisez des placeholders comme `Hello, {username}!`.
- Pluriels : l'anglais a deux formes, l'arabe en a six, le japonais une seule. Utilisez ICU MessageFormat ou l'API de pluriel de votre bibliothèque. Voir [le format de message ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/icu_message_format.md).
- Longueur du texte : les strings allemandes sont souvent plus longues que les anglaises, et les boutons à largeur fixe débordent.
- Encodage : utilisez UTF-8 partout, sinon les écritures non latines deviennent illisibles.
- Changement de langue : les utilisateurs s'attendent à changer de langue sans recharger l'application ni se reconnecter.
- Support du RTL : ajouter le support de droite à gauche tardivement oblige à retravailler la mise en page.
- Sens culturel : les icônes, couleurs et gestes n'ont pas la même signification partout.

- [Le format de message ICU](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/icu_message_format.md)

## Bonnes pratiques

- Prévoyez l'i18n dès le premier commit. L'ajouter après coup oblige à traquer les strings codées en dur dans toute la codebase.
- Utilisez une bibliothèque. Pluriels, interpolation et formatage sont des problèmes déjà résolus.
- Ne gardez aucun texte codé en dur dans les composants. Une règle de lint peut l'imposer.
- Utilisez les API `Intl` pour les dates, nombres, devises et listes au lieu de les formater à la main. Voir [le formatage des dates, heures et nombres](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/date_time_number_formatting_locales.md).
- Détectez les traductions manquantes en CI, avant qu'elles n'atteignent les utilisateurs. Voir [détecter les traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md).
- Donnez du contexte aux traducteurs : des captures d'écran, un éditeur visuel ou un environnement de preview évitent les traductions qui ne tiennent pas dans l'UI.

- [Le formatage des dates, heures et nombres](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/date_time_number_formatting_locales.md)
- [Détecter les traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)

## Fichiers de traduction vs CMS

Pour un blog ou un site marketing, un CMS comme WordPress, Wix ou Drupal gère en général plusieurs langues nativement. Pour une application avec de la logique métier, le contenu vit plutôt dans des fichiers de traduction au sein de la codebase, gérés par une bibliothèque i18n.

Les fichiers de traduction ont un inconvénient : un changement de contenu demande une modification du code et un déploiement. Déplacer le contenu dans un CMS headless règle ce problème, mais a ses propres coûts :

- Tous les CMS ne gèrent pas bien le multilingue, et les plugins et contournements s'accumulent.
- Les locales sont configurées deux fois, une fois dans le CMS et une fois dans l'application.
- Un contenu réparti entre le CMS et le code est plus difficile à garder cohérent.
- Les offres CMS premium et les modules i18n sont payants.

Choisissez selon qui modifie le contenu. Si ce sont les développeurs, des fichiers dans le repo suffisent. Si c'est une équipe contenu, prévoyez un CMS ou un éditeur connecté à vos fichiers de traduction.

## Questions fréquentes

<FAQ>

<Question title="Que signifie i18n ?">

Internationalisation. Le « 18 » remplace les 18 lettres entre le premier « i » et le dernier « n » du mot anglais _internationalization_.

</Question>

<Question title="Comment prononce-t-on i18n ?">

On le lit en général « i-dix-huit-n » (ou « i-eighteen-n » en anglais). Certains disent simplement « internationalisation ».

</Question>

<Question title="Quelle est la différence entre i18n et l10n ?">

L'i18n prépare le code à prendre en charge n'importe quelle locale. La l10n (localisation) adapte le produit à une locale précise, en traduisant le texte et en appliquant les formats locaux.

</Question>

<Question title="L'i18n est-elle la même chose que la traduction ?">

Non. La traduction (t9n) ne concerne que le texte. L'i18n couvre aussi les pluriels, les dates, les nombres, les devises, le sens de lecture et la structure du code qui rend tout cela interchangeable.

</Question>

<Question title="Peut-on ajouter l'i18n plus tard à une application existante ?">

Oui, mais cela coûte plus cher que de commencer avec : chaque string codée en dur doit être trouvée et extraite, et les mises en page conçues pour une seule langue doivent souvent être retravaillées pour des textes plus longs ou des écritures de droite à gauche.

</Question>

</FAQ>
