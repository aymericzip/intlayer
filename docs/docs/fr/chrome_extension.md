---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Extension Chrome & Firefox, Scanner i18n & SEO
description: Inspectez la configuration i18n de n'importe quel site web avec l'extension Chrome Intlayer. Détectez le framework, la bibliothèque i18n, les locales, les balises hreflang et SEO, et lancez un audit SEO i18n complet.
keywords:
  - Extension Chrome
  - Scanner i18n
  - Vérificateur hreflang
  - SEO multilingue
  - Intlayer
  - Localisation
  - Outils de développement
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Vérification de l'analytique d'un site, connexion à un Studio auto-hébergé, test du serveur live"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Ajout de la prise en charge de WebMCP pour les agents IA du navigateur"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Historique initial"
author: aymericzip
---

# Extension Chrome & Firefox : Scanner i18n & SEO

## Aperçu

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) est l'extension Chrome officielle pour **Intlayer**. Ouvrez-la sur n'importe quel site web pour voir comment le site gère l'internationalisation : quel framework et quelle bibliothèque i18n il utilise, quelles locales il expose et si ses balises SEO multilingues sont correctement configurées.

Elle fonctionne sur tous les sites web, qu'ils utilisent Intlayer ou non.

![Extension Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Lien de l'extension Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Lien du module Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Fonctionnalités

- **Détection des technologies** : identifie le framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) et la bibliothèque i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Chaque détection affiche les indices qui l'ont déclenchée, comme une variable globale, un cookie ou un marqueur DOM.
- **Locales** : liste les locales trouvées dans l'attribut `lang`, les balises hreflang et `og:locale`, le préfixe de locale dans l'URL, ainsi que les cookies ou entrées de stockage de locale.
- **Balises SEO i18n** : vérifie `html lang`, `html dir`, le lien canonique, les balises hreflang, `x-default`, `og:locale` et le ratio de liens internes localisés.
- **Navigation entre les locales** : bascule la page actuelle vers l'une de ses versions localisées en un clic, à partir de ses balises hreflang.
- **Recherche dans le sitemap** : recherche parmi toutes les pages listées dans le sitemap du site et les ouvre dans l'onglet actuel.
- **Audit complet** : exécute le même audit que le [Scanner SEO i18n](https://intlayer.org/i18n-seo-scanner) et affiche un score en direct.
- **Vérification de l'analytique** : sur un site construit avec Intlayer, vérifie que son analytique arrive bien dans votre projet Studio.
- **Test du serveur live** : sur un site construit avec Intlayer, affiche les feature flags envoyés par son serveur live, et chaque changement fait dans Studio dès son arrivée.
- **Outils pour agents IA (WebMCP)** : permet à un agent IA exécuté dans le navigateur d'inspecter, de parcourir et d'auditer le site courant à votre place.

## Installation

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Installez [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) depuis le Chrome Web Store, puis épinglez-la à votre barre d'outils.

L'extension fonctionne dans Chrome et dans tout navigateur basé sur Chromium prenant en charge les extensions du Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Installez [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) depuis les modules complémentaires de Firefox, puis épinglez-la à votre barre d'outils.

  </Tab>
</Tabs>

## Utilisation

### Inspecter une page

1. Ouvrez le site web que vous souhaitez inspecter.
2. Cliquez sur l'icône **Intlayer i18n Scanner** dans la barre d'outils.
3. La popup affiche les sections **Technologies détectées**, **Locales** et **Balises SEO i18n** pour la page actuelle.

La détection s'exécute localement dans votre navigateur, uniquement sur l'onglet actif.

### Naviguer entre les locales

![Navigation de l'extension Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

La section **Naviguer** liste les **Versions localisées** de la page actuelle, lues depuis ses balises hreflang. Cliquez sur une locale pour ouvrir cette version dans l'onglet actuel.

Dans **Pages du sitemap**, saisissez une recherche parmi les URL du sitemap du site, puis cliquez sur un résultat pour l'ouvrir.

### Lancer un audit complet

![Score d'audit de l'extension Chrome Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Faites défiler jusqu'à la section **Audit complet** et cliquez sur **Lancer l'audit i18n complet**. Les résultats s'affichent au fur et à mesure que chaque vérification se termine, regroupés en :

- **Page** : attributs `html lang` et `dir`, locale actuelle, balises hreflang, `x-default`, lien canonique, liens internes localisés, sélecteur de langue, icônes de drapeau et contenu de locale inutilisé inclus dans le bundle JavaScript.
- **Robots.txt** : présence et vérification que les chemins de locale restent explorables.
- **Sitemap** : présence, chaque locale listée, liens alternatifs et `x-default`.
- **Domaine** : nombre de locales découvertes sur l'ensemble du site.

Chaque vérification est marquée comme réussie, avertissement ou échouée, et le score résume la santé SEO i18n globale de la page.

### Vérifier l'analytique de votre site

1. Ouvrez votre site. Quand Intlayer est détecté, une ligne **Analytique** apparaît dans les technologies détectées.
2. Cliquez sur **Se connecter à Studio** si vous n'êtes pas connecté, puis revenez au panneau.
3. Cliquez sur **Vérifier l'analytique**. La vérification peut prendre jusqu'à une minute.

Intlayer cherche parmi vos projets celui dont `auth.applicationURL` couvre le site, puis visite cette URL depuis son serveur pour voir quelle clé d'accès le site utilise. Le panneau affiche quand Studio a reçu la dernière page vue, ou ce qu'il faut corriger. La visite n'est pas comptée dans vos statistiques.

### Tester le serveur live

Cliquez sur **Tester le serveur live** sur la ligne **Contenu live**, affichée quand Intlayer est détecté. Aucune connexion n'est nécessaire. Le panneau liste les feature flags que le site reçoit d'[`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md). Modifiez un flag ou un contenu dans Studio : son nom apparaît dans le panneau quand le changement arrive sur le site. Si le test échoue, le panneau indique si le serveur live est absent ou si son flux d'événements est bloqué, par exemple par un proxy qui met les réponses en mémoire tampon.

### Se connecter à un Studio auto-hébergé

Ouvrez le menu du compte, dépliez **Instance de Studio**, saisissez les valeurs `STUDIO_URL` et `BACKEND_URL` de votre [instance auto-hébergée](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md), puis cliquez sur **Connecter**. Le navigateur demande l'accès à l'hôte de l'API. Le compte et la vérification de l'analytique utilisent ensuite votre instance ; les audits complets restent sur `back.intlayer.org`.

### Utiliser avec un agent IA (WebMCP)

L'extension prend en charge [WebMCP](https://webmachinelearning.github.io/webmcp/), le standard qui permet aux sites et aux extensions d'exposer des outils aux agents IA exécutés dans le navigateur. Tant que la popup est ouverte, un agent peut utiliser l'extension comme vous, par exemple pour :

- Expliquer comment le site courant gère l'internationalisation, et quel guide de migration Intlayer correspond à sa bibliothèque i18n.
- Parcourir le site : passer à une version localisée de la page, ou trouver et ouvrir une page listée dans le sitemap.
- Lancer un audit complet, résumer les vérifications en échec et proposer des corrections.
- Répondre aux questions sur Intlayer à partir de sa documentation.

## Confidentialité et autorisations

L'extension demande des autorisations minimales :

- **activeTab** et **scripting** : le détecteur ne s'exécute que sur l'onglet que vous consultez, et uniquement lorsque vous ouvrez la popup.
- **back.intlayer.org** : reçoit l'URL de la page inspectée avec les technologies détectées, l'URL à analyser lorsque vous lancez un audit complet, et l'origine du site lorsque vous vérifiez son analytique. Il lit aussi votre session Studio. Une instance auto-hébergée le remplace pour la session et la vérification de l'analytique.
- **mcp.intlayer.org** : contacté uniquement lorsqu'un agent de navigateur WebMCP est disponible, pour charger les outils de documentation d'Intlayer.

Aucun historique de navigation n'est collecté et rien ne fonctionne en arrière-plan.

## FAQ

<FAQ>

<Question title="Le site web doit-il utiliser Intlayer ?">

Non. L'extension inspecte n'importe quel site web, quel que soit le framework ou la bibliothèque i18n utilisé.

</Question>
<Question title="Pourquoi une technologie n'est-elle pas détectée ?">

La détection repose sur ce que la page expose dans le navigateur : variables globales, cookies, balises meta et marqueurs DOM. Certaines versions de production suppriment ces marqueurs, une bibliothèque peut donc être utilisée sans laisser de trace visible.

</Question>
<Question title="Comment corriger les problèmes détectés par l'audit ?">

La plupart des vérifications correspondent à un paramètre de routage ou de métadonnées. Avec Intlayer, hreflang, canonique, `x-default`, liens localisés, sitemap et robots.txt sont générés à partir de votre [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md). Consultez le guide d'intégration correspondant à votre framework, par exemple [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md) ou [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md).

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Outils associés

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
