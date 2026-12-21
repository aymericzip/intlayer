---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Configuration d'Intlayer (intlayer.config.ts)"
description: Apprenez à configurer Intlayer pour votre application. Comprenez les différents paramètres et options disponibles pour personnaliser Intlayer selon vos besoins.
keywords:
  - Configuration
  - Paramètres
  - Personnalisation
  - Intlayer
  - Options
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Déplacer `codeDir`, `excludedPath` et `outputFormat` dans `system`, renommer `liveSync` en `liveContent`. `excludedPath` exclut par défaut `out` et les autres sorties de build, lit les noms comme un `.gitignore` et s'applique aussi à l'extraction. Documenter `flags`, `experiments` et `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Remplacer `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` et les plugins sync par les règles de contenu. `codeDir` et `excludedPath` passent dans `system`, `watch` et `formatCommand` dans `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Séparer `editor` en `auth`, `editor`, `studio` et `liveContent` : les identifiants et `applicationURL` passent dans `auth`, `cmsURL` et `backendURL` dans `studio`, les champs `liveSync*` dans `liveContent`, et `editorURL` devient `editor.url`. Lancer `npx intlayer config migrate` pour mettre à jour un fichier de configuration"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` est optionnel et ne prend qu'une origine : les routes live sont sous `/_intlayer`, sur l'origine de la page si elle n'est pas définie. `liveSyncPort` vaut par défaut le port de `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Exclure par défaut les fichiers de test et de spec dans `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Ajouter le champ `preset` pour hériter de fichiers de configuration"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extraire `description` par défaut ; ajouter les options `compiler.extractAttributes`, `compiler.extractComponentProps` et `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Activer les analytics par défaut dès que `@intlayer/analytics` est installé"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Rendre `routing.enableProxy` tri-état : non défini (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Ajout de la configuration `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Ajout de l'option `format` à la configuration du dictionnaire"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Ajout du support pour le fournisseur LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Ajout des options `prune` et `minify` à la configuration de build"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Ajout de l'option `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Ajout de la notation d'objet par locale pour 'compiler.output' et 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Déplacement de 'baseDir' de la configuration 'content' vers la configuration 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Mise à jour des options du compilateur (compiler), ajout du support pour 'output' et 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Mise à jour des options du compilateur"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Ajout de l'option de compilateur 'build-only' et du préfixe de dictionnaire"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Ajout du support pour les fournisseurs Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face et Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Ajout de `dataSerialization` à la configuration AI"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Renommage du mode d'importation `live` en `fetch` pour mieux décrire le mécanisme sous-jacent."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Déplacement de la configuration de build `importMode` vers la configuration `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Ajout de l'option `rewrite` à la configuration de routage"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Séparation de la configuration système de la configuration de contenu. Déplacement des chemins internes vers la propriété `system`. Ajout de `codeDir` pour séparer les fichiers de contenu et la transformation de code."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Ajout des options de dictionnaire `location` et `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Ajout du support pour les formats de fichiers JSON5 et JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Ajout de l'option `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Ajout de la configuration `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Remplacement de `middleware` par la configuration de routage `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Ajout de l'option `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Mise à jour de l'option `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Ajout de l'option `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Suppression du champ `dictionaryOutput` et du champ `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Ajout du mode d'importation `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Remplacement du champ `hotReload` par `liveSync` et ajout des champs `liveSyncPort` et `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Remplacement de `activateDynamicImport` par l'option `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Modification du contentDir par défaut de `['src']` à `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Ajout des commandes `docs`"
author: aymericzip
---

# Configuration

## Aperçu

Les fichiers de configuration Intlayer vous permettent de personnaliser divers aspects du plugin, tels que l'internationalisation (internationalization), le middleware et la gestion du contenu. Cette documentation fournit une description détaillée de chaque propriété de la configuration.

## Table des Matières

<TOC/>

## Formats de fichiers de configuration supportés

Intlayer accepte les formats de fichiers de configuration JSON, JS, MJS et TS :

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Exemple de fichier de configuration

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Exemple de fichier de configuration Intlayer affichant toutes les options disponibles.
 */
const config: IntlayerConfig = {
  /**
   * Prédéfinit la configuration à partir d'un autre fichier de configuration Intlayer.
   * Les chemins sont résolus depuis le fichier qui les déclare
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Configuration pour les paramètres d'internationalisation.
   */
  internationalization: {
    /**
     * Liste des locales supportées dans l'application.
     * Par défaut : [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Liste des locales obligatoires qui doivent être définies dans chaque dictionnaire.
     * Si vide, toutes les locales sont obligatoires en mode `strict`.
     * Par défaut : []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Niveau de stricte conformité pour le contenu internationalisé.
     * - "strict": Erreur si une locale déclarée est manquante ou non déclarée.
     * - "inclusive": Avertissement si une locale déclarée est manquante.
     * - "loose": Accepte n'importe quelle locale existante.
     * Par défaut : "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Locale par défaut utilisée comme solution de secours si la locale demandée n'est pas trouvée.
     * Par défaut : Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Paramètres contrôlant les opérations de dictionnaire et le comportement de repli.
   */
  dictionary: {
    /**
     * Contrôle la manière dont les dictionnaires sont importés.
     * - "static": Importé statiquement au moment du build.
     * - "dynamic": Importé dynamiquement en utilisant Suspense.
     * - "fetch": Récupéré à l'exécution depuis Live Content.
     * Par défaut : "static"
     */
    importMode: "static",

    /**
     * Format de message par défaut des dictionnaires.
     * - "intlayer": format Intlayer natif.
     * - "icu": format de message ICU (next-intl, react-intl…).
     * - "i18next": format d'interpolation i18next.
     * - "vue-i18n": format vue-i18n.
     * - "po": format GNU gettext.
     * Par défaut : "intlayer"
     */
    format: "intlayer",

    /**
     * Emplacement physique des fichiers de dictionnaire.
     * - "local": Stocké dans le système de fichiers local.
     * - "remote": Stocké dans Intlayer Studio.
     * - "hybrid": Stocké à la fois localement et dans Intlayer Studio.
     * - "plugin" (ou toute chaîne personnalisée) : Fourni par un plugin ou une source personnalisée.
     * Par défaut : "hybrid"
     */
    location: "hybrid",

    /**
     * Indique si le contenu doit être automatiquement transformé (ex: Markdown en HTML).
     * Par défaut : false
     */
    contentAutoTransformation: false,
  },

  /**
   * Configuration du routage et du middleware.
   */
  routing: {
    /**
     * Stratégie de routage des locales.
     * - "prefix-no-default": Préfixe tout sauf la locale par défaut (ex: /dashboard, /fr/dashboard).
     * - "prefix-all": Préfixe toutes les locales (ex: /en/dashboard, /fr/dashboard).
     * - "no-prefix": Pas de locale dans l'URL.
     * - "search-params": Utilise ?locale=...
     * Par défaut : "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Active le proxy de routage des locales d'Intlayer (middleware).
     * Gère la détection de la locale, les redirections et les réécritures en dev, preview et SSR.
     * - non défini (auto) : les serveurs de dev et de preview gardent le routage
     *   piloté par l'URL en ignorant la locale stockée dans les cookies et les en-têtes.
     *   Les préfixes sont toujours résolus, la locale est toujours persistée et la
     *   détection Accept-Language s'applique toujours. En production, se comporte comme `true`.
     * - true : comportement complet dans tous les environnements.
     * - false : aucun routage de locale.
     * Par défaut : undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Où stocker la locale sélectionnée par l'utilisateur.
     * Options : 'cookie', 'localStorage', 'sessionStorage', 'header', ou un tableau de ceux-ci.
     * Par défaut : ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Chemin de base pour les URL de l'application.
     * Par défaut : ""
     */
    basePath: "",

    /**
     * Règles de réécriture d'URL personnalisées pour des chemins spécifiques par locale.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mappe les locales aux noms d'hôte de domaine pour le routage basé sur le domaine.
     * Les URL pour ces locales seront absolues (ex: https://intlayer.cn/).
     * Le domaine implique la locale, donc aucun préfixe de locale n'est ajouté au chemin.
     * Par défaut : undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Où se trouve le contenu : fichiers `.content`, fichiers de messages d'une bibliothèque,
   * cibles d'extraction et destinations des traductions IA.
   * Par défaut : tous les fichiers `.content.*` du projet.
   */
  content: [
    {
      // Le contenu extrait des composants va à côté d'eux
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Fichiers de messages d'une bibliothèque existante
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Identifiants qui connectent le projet à la plateforme Intlayer.
   */
  auth: {
    /**
     * Clé d'accès du projet, depuis Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * L'URL de votre application pour la validation de l'origine.
     * Par défaut : ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Configuration de l'Éditeur Visuel (Visual Editor).
   */
  editor: {
    /**
     * Indique si l'éditeur visuel est activé.
     * Par défaut : false
     */
    enabled: true,

    /**
     * Port pour le serveur local de l'éditeur.
     * Par défaut : 8000
     */
    port: 8000,

    /**
     * URL publique de l'éditeur.
     * Par défaut : "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Configuration d’Intlayer Studio.
   */
  studio: {
    /**
     * Charge les dictionnaires d'Intlayer Studio au moment du build.
     * Par défaut : true
     */
    enabled: true,

    /**
     * URL d’Intlayer Studio.
     * Par défaut : "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL de l'API Backend.
     * Par défaut : "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Quel côté l'emporte quand un dictionnaire existe en local et dans Studio.
     * Par défaut : "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Configuration de Live Content.
   *
   * Mettez à jour le contenu de votre application en production
   * sans la reconstruire ni la redéployer.
   */
  liveContent: {
    /**
     * Indique s'il faut activer les mises à jour du contenu à l'exécution.
     * Par défaut : false
     */
    enabled: true,
  },

  /**
   * Configuration des analytics.
   */
  analytics: {
    /**
     * Indique si la collecte des analytics est activée (pages vues, expositions de contenu, événements A/B).
     * Nécessite que `@intlayer/analytics` soit installé et que `auth.clientId` soit défini pour l'attribution.
     * Par défaut : true
     */
    enabled: true,

    /**
     * Millisecondes entre les envois groupés automatiques vers le backend.
     * Par défaut : 20000
     */
    flushInterval: 20000,

    /**
     * Fraction des sessions à enregistrer, de 0 (aucune) à 1 (toutes).
     * Par défaut : 1
     */
    sampleRate: 1,
  },

  /**
   * Paramètres de traduction et de construction basés sur l'IA.
   */
  ai: {
    /**
     * Fournisseur d'IA à utiliser.
     * Options : 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Par défaut : 'openai'
     */
    provider: "openai",

    /**
     * Modèle du fournisseur sélectionné à utiliser.
     */
    model: "gpt-5.6-terra",

    /**
     * Clé API du fournisseur.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Contexte global pour guider l'IA dans la génération des traductions.
     */
    applicationContext: "Ceci est une application de réservation de voyages.",

    /**
     * URL de base pour l'API AI.
     */
    baseURL: "http://localhost:3000",

    /**
     * Sérialisation des données (Data Serialization)
     *
     * Options :
     * - "json" : Par défaut, robuste ; consomme plus de tokens.
     * - "toon" : Consomme moins de tokens, peut ne pas être aussi cohérent que le JSON.
     *
     * Par défaut : "json"
     */
    dataSerialization: "json",
  },

  /**
   * Paramètres de build et d'optimisation.
   */
  build: {
    /**
     * Mode d'exécution du build.
     * - "auto": Construit automatiquement pendant le build de l'application.
     * - "manual": Nécessite une commande de build explicite.
     * Par défaut : "auto"
     */
    mode: "auto",

    /**
     * Indique s'il faut surveiller les modifications et reconstruire les dictionnaires pendant le développement.
     * Par défaut : true en développement
     */
    watch: true,

    /**
     * Commande pour formater les fichiers de contenu qu'Intlayer écrit.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Indique s'il faut optimiser le bundle final en supprimant les dictionnaires inutilisés.
     * Par défaut : true en production
     */
    optimize: true,

    /**
     * Minifier les dictionnaires pour réduire la taille du bundle.
     * Par défaut : true
     *
     * Note :
     * - Cette option sera ignorée si `optimize` est désactivé.
     * - Cette option sera ignorée si `editor.enabled` est vrai.
     */
    minify: true,

    /**
     * Purger les clés inutilisées dans les dictionnaires.
     * Par défaut : true
     *
     * Note :
     * - Cette option sera ignorée si `optimize` est désactivé.
     */
    purge: true,

    /**
     * Regrouper les chunks de dictionnaire par locale selon la frontière de
     * code-splitting qui les utilise, pour qu'une page chargée paresseusement
     * récupère son contenu en une seule requête.
     * Par défaut : true
     *
     * Note :
     * - S'applique uniquement aux dictionnaires utilisant `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Charger un dictionnaire en même temps que le chunk qui l'utilise, au lieu de
     * le récupérer une fois ce chunk rendu. Les lecteurs s'affichent de façon
     * synchrone au lieu de suspendre, donc la navigation ne fait plus clignoter
     * d'état de chargement.
     * Par défaut : true
     *
     * Note :
     * - Seule la locale résolue est attendue, la page ne télécharge donc que la
     *   langue qu'elle affiche.
     */
    dictionariesPreload: true,

    /**
     * Indique si le build doit vérifier les types TypeScript.
     * Par défaut : false
     */
    checkTypes: false,
  },

  /**
   * Configuration du Logger.
   */
  log: {
    /**
     * Niveau de log.
     * - "default": Logging standard.
     * - "verbose": Logging de débogage approfondi.
     * - "disabled": Désactive le logging.
     * Par défaut : "default"
     */
    mode: "default",

    /**
     * Préfixe pour tous les messages de log.
     * Par défaut : "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Configuration Système (Pour usage avancé)
   */
  system: {
    /**
     * Répertoires du code à optimiser et dont extraire le contenu.
     * Ajoutez les dossiers de code hors du projet, comme un design system.
     * Par défaut : ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Motifs exclus de la recherche de contenu et de l'extraction.
     * Le définir remplace la liste par défaut.
     * Par défaut : ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formats des points d'entrée de dictionnaires générés.
     * Par défaut : ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Répertoire pour stocker les dictionnaires localisés.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Répertoire pour l'augmentation de modules TypeScript.
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Répertoire pour stocker les dictionnaires non fusionnés.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Répertoire pour stocker les types de dictionnaires.
     */
    typesDir: ".intlayer/types",

    /**
     * Répertoire où sont stockés les fichiers principaux de l'application.
     */
    mainDir: ".intlayer/main",

    /**
     * Répertoire où sont stockés les fichiers de configuration.
     */
    configDir: ".intlayer/config",

    /**
     * Répertoire où sont stockés les fichiers de cache.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Configuration du Compilateur (Pour usage avancé)
   */
  compiler: {
    /**
     * Indique si le compilateur (compiler) doit être activé.
     *
     * - false: Désactive le compilateur.
     * - true: Active le compilateur.
     * - "build-only": Ignore le compilateur pendant le développement et accélère le temps de démarrage.
     *
     * Par défaut : false
     */
    enabled: true,

    /**
     * Indique si les composants doivent être enregistrés après avoir été transformés.
     *
     * - Si `true`, le compilateur réécrira le fichier du composant sur le disque. Ainsi, la transformation sera permanente et le compilateur sautera la transformation pour le prochain processus. De cette façon, le compilateur peut transformer l'application, puis être supprimé.
     *
     * - Si `false`, le compilateur injectera l'appel de fonction `useIntlayer()` dans le code du build uniquement et gardera la base de code intacte. La transformation sera effectuée uniquement en mémoire.
     */
    saveComponents: false,
  },

  /**
   * Schémas Zod, par nom.
   * - Valident le contenu d'un dictionnaire (son champ `schema`).
   * - Définissent les tables d'Intlayer Database (voir `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database : les schémas qui deviennent des tables, et leurs options.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flags, par clé. Lisez-les avec `useFlag` ou `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Expériences sur les flags : qui reçoit quelle valeur,
   * et les dictionnaires et tables qui suivent le flag.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Référence de Configuration

Les sections suivantes décrivent les différents paramètres de configuration disponibles dans Intlayer.

### Configuration de l'Internationalisation (Internationalization Configuration)

Définit les paramètres liés à l'internationalisation, y compris les locales disponibles et la locale par défaut de l'application.

| Champ             | Description                                                                                      | Type       | Par défaut          | Exemple              | Note                                                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------ | ---------- | ------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | La liste des locales supportées dans l'application.                                              | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                            |
| `requiredLocales` | La liste des locales obligatoires dans l'application.                                            | `string[]` | `[]`                | `[]`                 | • Si vide, toutes les locales sont obligatoires en mode `strict`.<br/>• Assurez-vous que les locales obligatoires sont également définies dans le champ `locales`.                                                                                                                                                         |
| `strictMode`      | Garantit une implémentation robuste du contenu internationalisé en utilisant TypeScript.         | `string`   | `'inclusive'`       |                      | • Si `"strict"`: la fonction `t` nécessite que chaque locale déclarée soit définie - lève une erreur si l'une d'elles est manquante ou non déclarée.<br/>• Si `"inclusive"`: avertit des locales manquantes mais accepte celles non déclarées qui existent.<br/>• Si `"loose"`: accepte n'importe quelle locale existante. |
| `defaultLocale`   | La locale par défaut utilisée comme solution de secours si la locale demandée n'est pas trouvée. | `string`   | `Locales.ENGLISH`   | `'en'`               | Utilisé pour déterminer la locale lorsqu'aucune n'est spécifiée dans l'URL, le cookie ou l'en-tête.                                                                                                                                                                                                                        |

### Configuration de l'Authentification (Auth Configuration)

Définit les identifiants qui relient le projet à la plateforme Intlayer (Studio, Live Content, Intlayer Database, feature flags, analytics) et l'URL de l'application.

| Champ            | Description                                                                                                                                                                         | Type                              | Par défaut  | Exemple                                                                                         | Note                                                                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Permet aux paquets intlayer de s'authentifier auprès du backend via oAuth2. Pour obtenir un jeton d'accès, rendez-vous sur [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Garder secret ; stocker dans les variables d'environnement.                                                                                                          |
| `clientSecret`   | Permet aux paquets intlayer de s'authentifier auprès du backend via oAuth2. Pour obtenir un jeton d'accès, rendez-vous sur [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | Garder secret ; stocker dans les variables d'environnement.                                                                                                          |
| `applicationURL` | L'URL de l'application.                                                                                                                                                             | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Utilisé pour restreindre l'origine de l'éditeur pour des raisons de sécurité.<br/>• Si défini sur `'*'`, l'éditeur est accessible depuis n'importe quelle origine. |

### Configuration de l'Éditeur (Editor Configuration)

Définit les paramètres liés à l'éditeur intégré, y compris le port du serveur et l'état d'activité.

| Champ     | Description                                               | Type      | Par défaut                | Exemple                                                                                         | Note                                                                                                                                                                                                                                                    |
| --------- | --------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Indique si l'application interagit avec l'éditeur visuel. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Si `false`, l'éditeur ne peut pas interagir avec l'application.<br/>• La désactivation pour des environnements spécifiques renforce la sécurité.                                                                                                      |
| `port`    | Le port utilisé par le serveur de l'éditeur visuel.       | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                         |
| `url`     | L'URL du serveur de l'éditeur.                            | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Utilisé pour restreindre les origines pouvant interagir avec l'application.<br/>• Si défini sur `'*'`, accessible depuis n'importe quelle origine.<br/>• Doit être défini si le port est changé ou si l'éditeur est hébergé sur un domaine différent. |

### Configuration de Studio (Studio Configuration)

Définit où tourne Intlayer Studio et comment ses dictionnaires sont fusionnés avec les dictionnaires locaux.

| Champ                        | Description                                                                           | Type      | Par défaut                      | Exemple                         | Note                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Charge les dictionnaires de Studio au moment du build.                                | `boolean` | `true`                          | `false`                         | Nécessite `auth.clientId` et `auth.clientSecret`.                                                                                 |
| `url`                        | L'URL d’Intlayer Studio.                                                              | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                   |
| `backendURL`                 | L'URL du serveur backend.                                                             | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                   |
| `dictionaryPriorityStrategy` | Stratégie de priorité des dictionnaires lorsque le local et le distant sont présents. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: donne la priorité au distant sur le local.<br/>• `'local_first'`: donne la priorité au local sur le distant. |

### Configuration de Live Content (Live Content Configuration)

Live Content met à jour le contenu d'une application en cours d'exécution, en production aussi, sans la reconstruire ni la redéployer. Les modifications faites dans Intlayer Studio ou l'éditeur visuel atteignent les pages ouvertes. Voir [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

| Champ     | Description                                                                                        | Type      | Par défaut                       | Exemple                   | Note                                                                                                                                                                |
| --------- | -------------------------------------------------------------------------------------------------- | --------- | -------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Met à jour les pages ouvertes quand le contenu change dans Studio, l'éditeur visuel ou le backend. | `boolean` | `false`                          | `true`                    | • Un build sans Live Content retire son code du bundle.<br/>• Les pages lisent le contenu depuis `intlayer live` : hébergez-le près de l'application.               |
| `port`    | Le port sur lequel `intlayer live` écoute lorsqu'il est lancé sans ports (sans proxy).             | `number`  | port de `url`, sinon `4000`      | `4000`                    |                                                                                                                                                                     |
| `url`     | Origine de `intlayer live`, sans chemin. Les routes live sont toujours sous `/_intlayer`.          | `string`  | `undefined` (origine de la page) | `'http://localhost:4000'` | • Laissez-le non défini avec le mode proxy (`intlayer live 3000:4143`).<br/>• Définissez-le quand `intlayer live` tourne sur son propre port, et pour React Native. |

### Configuration des Analytics (Analytics Configuration)

Définit les paramètres liés aux analytics Intlayer : la collecte du contenu réellement affiché aux utilisateurs (pages vues, expositions de contenu) et l'alimentation des tests A/B sur le contenu.

Les analytics sont désactivables (opt-out) : elles sont activées par défaut et commencent à collecter dès que le paquet [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md) est installé **et** qu'une clé de projet (`auth.clientId`) est configurée pour l'attribution. Définissez `analytics.enabled` sur `false`, ou n'installez pas le paquet, et l'intégralité de l'intégration analytics est éliminée du bundle de votre application (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)

| Champ           | Description                                                                            | Type      | Par défaut | Exemple | Note                                                                                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------- | --------- | ---------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Active la collecte des analytics (pages vues, expositions de contenu, événements A/B). | `boolean` | `true`     | `false` | Nécessite que `@intlayer/analytics` soit installé et que `auth.clientId` soit défini pour l'attribution ; sinon les analytics restent désactivées même si `enabled` vaut `true`. |
| `flushInterval` | Millisecondes entre les envois groupés automatiques vers le backend.                   | `number`  | `20000`    | `10000` |                                                                                                                                                                                  |
| `sampleRate`    | Fraction des sessions à enregistrer, de `0` (aucune) à `1` (toutes).                   | `number`  | `1`        | `0.5`   | L'échantillonnage est déterministe par session, donc une session enregistrée rapporte tous ses événements (pas d'entonnoirs partiels).                                           |

### Configuration du Routage (Routing Configuration)

Paramètres contrôlant le comportement du routage, y compris la structure des URL, le stockage des locales et la gestion du middleware.

| Champ         | Description                                                                                                                                                                                                                      | Type                                                                                                                                                                                                         | Par défaut             | Exemple                                                                                                                                                                                       | Note                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | Mode de routage d'URL pour la gestion des locales.                                                                                                                                                                               | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) ou `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: locale gérée par d'autres moyens. `'search-params'`: `/dashboard?locale=fr` | N'impacte pas la gestion des cookies ou du stockage des locales.                                                                                                                                                                                                                                                                                                                                                                |
| `enableProxy` | Active le proxy de routage des locales d'Intlayer (middleware).                                                                                                                                                                  | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                        | • Non défini (auto) : les serveurs de dev et de preview ignorent la locale stockée dans les cookies/en-têtes comme source de redirection ; les préfixes, la persistance et la détection `Accept-Language` s'appliquent toujours. En production, se comporte comme `true`.<br/>• `true` : comportement complet partout.<br/>• `false` : aucun routage de locale. Sur Next.js, le middleware `intlayerProxy` devient transparent. |
| `storage`     | Configuration pour stocker la locale sur le client.                                                                                                                                                                              | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                            | Voir le tableau des Options de Stockage ci-dessous.                                                                                                                                                                                                                                                                                                                                                                             |
| `basePath`    | Le chemin de base pour les URL de l'application.                                                                                                                                                                                 | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                   | Si l'application est sur `https://example.com/my-app`, basePath est `'/my-app'` et les URL deviennent `https://example.com/my-app/en`.                                                                                                                                                                                                                                                                                          |
| `rewrite`     | Règles de réécriture d'URL personnalisées qui surchargent le mode de routage par défaut pour des chemins spécifiques. Supporte les paramètres dynamiques `[param]`.                                                              | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Voir l'exemple ci-dessous                                                                                                                                                                     | • Les règles de réécriture ont la priorité sur le `mode`.<br/>• Fonctionne avec Next.js et Vite.<br/>• `getLocalizedUrl()` applique automatiquement les règles correspondantes.<br/>• Voir [Réécritures d'URL Personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md).                                                                                                            |
| `domains`     | Mappe les locales aux noms d'hôte de domaine pour le routage basé sur le domaine. Lorsqu'il est défini, les URL pour une locale utilisent ce domaine comme base (URL absolue) et aucun préfixe de locale n'est ajouté au chemin. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                   | • Le protocole est défini par défaut sur `https://` lorsqu'il n'est pas inclus dans le nom d'hôte.<br/>• Le domaine lui-même identifie la locale, donc aucun préfixe `/zh/` n'est ajouté.<br/>• `getLocalizedUrl('/', 'zh')` renvoie `https://intlayer.zh/`.                                                                                                                                                                    |

**Exemple de `rewrite`** :

```typescript
routing: {
  mode: "prefix-no-default", // Stratégie de repli
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Options de Stockage (Storage Options)

| Valeur             | Description                                                                          | Note                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `'cookie'`         | Stocke la locale dans les cookies - accessible par les côtés client et serveur.      | Pour la conformité au RGPD, assurez-vous d'obtenir le consentement approprié de l'utilisateur. Personnalisable via `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`). |
| `'localStorage'`   | Stocke la locale dans le navigateur sans date d'expiration - côté client uniquement. | N'expire pas à moins d'être explicitement effacé. Le proxy Intlayer ne peut pas y accéder. Personnalisable via `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                              |
| `'sessionStorage'` | Stocke la locale pendant la durée de la session de la page - côté client uniquement. | Effacé à la fermeture de l'onglet/fenêtre. Le proxy Intlayer ne peut pas y accéder. Personnalisable via `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).                                   |
| `'header'`         | Stocke ou transmet la locale via les en-têtes HTTP - côté serveur uniquement.        | Utile pour les appels d'API. Le côté client ne peut pas y accéder. Personnalisable via `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                                            |

#### Attributs de Cookie (Cookie Attributes)

Lors du stockage par cookie, vous pouvez configurer des attributs supplémentaires :

| Champ      | Type                                               | Description                                                                                                                                          |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | `string`                                           | Nom du cookie. Par défaut : `'INTLAYER_LOCALE'`                                                                                                      |
| `domain`   | `string`                                           | Domaine du cookie. Par défaut : `undefined`                                                                                                          |
| `path`     | `string`                                           | Chemin du cookie. Par défaut : `undefined`                                                                                                           |
| `secure`   | `boolean`                                          | Nécessite HTTPS. Par défaut : `undefined`                                                                                                            |
| `httpOnly` | `boolean`                                          | Drapeau HTTP-only. Par défaut : `undefined`                                                                                                          |
| `sameSite` | `'strict' &#124; 'lax' &#124; 'none'`              | Politique SameSite.                                                                                                                                  |
| `expires`  | `Date` &#124; <br/> `number` &#124; <br/> `string` | Un `number` représente les jours depuis la création ; une `Date` (ou chaîne de date ISO) est une date d'expiration absolue. Par défaut : `undefined` |
| `maxAge`   | `number`                                           | Durée de vie en secondes à partir de la création. Prend le pas sur `expires`. Par défaut : `undefined`                                               |

#### Attributs de Stockage de Locale (Locale Storage Attributes)

Lors de l'utilisation de localStorage ou sessionStorage :

| Champ  | Type                                     | Description                                                 |
| ------ | ---------------------------------------- | ----------------------------------------------------------- |
| `type` | `'localStorage' &#124; 'sessionStorage'` | Type de stockage.                                           |
| `name` | `string`                                 | Nom de la clé de stockage. Par défaut : `'INTLAYER_LOCALE'` |

#### Exemples de Configuration

Voici quelques exemples courants de configuration pour la nouvelle structure de routage v7 :

**Configuration Basique (Par Défaut)** :

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Configuration Conforme au RGPD** :

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Mode Paramètres de Recherche (Search Parameters Mode)** :

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Mode Sans Préfixe avec Stockage Personnalisé**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Réécriture d'URL Personnalisée avec Chemins Dynamiques**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Repli pour les chemins non réécrits
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Configuration du Contenu (Content Configuration)

`content` liste les règles de contenu : où se trouvent vos fichiers `.content` et vos fichiers de messages, où le compilateur écrit le contenu extrait, et où vont les traductions IA. Sans ce champ, tous les fichiers `.content.*` du projet sont lus.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Consultez les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pour tous les champs, les variables de chemin, les formats et des recettes.

### Configuration Système (System Configuration)

Chemins que lit et écrit Intlayer. Définissez `codeDir` quand une partie de votre code se trouve hors du projet, et `excludedPath` pour exclure des dossiers ; les autres champs sont internes et rarement modifiés.

| Champ                     | Description                                                            | Type                     | Par défaut                                                                                                                                                                                                                   | Exemple                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dictionariesDir`         | Répertoire des dictionnaires compilés.                                 | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `moduleAugmentationDir`   | Répertoire d'augmentation de modules TypeScript.                       | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `unmergedDictionariesDir` | Répertoire des dictionnaires non fusionnés.                            | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `typesDir`                | Répertoire des types générés.                                          | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `mainDir`                 | Répertoire du fichier principal d'Intlayer.                            | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `configDir`               | Répertoire des fichiers de configuration compilés.                     | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `cacheDir`                | Répertoire des fichiers de cache.                                      | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `remoteDictionariesDir`   | Le répertoire où sont stockés les dictionnaires chargés depuis Studio. | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `dynamicDictionariesDir`  | Le répertoire des dictionnaires par locale de `importMode: 'dynamic'`. | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `fetchDictionariesDir`    | Le répertoire des dictionnaires de `importMode: 'fetch'`.              | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tempDir`                 | Le répertoire des fichiers temporaires.                                | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `flagsDir`                | Le répertoire des valeurs actuelles des feature flags (`flags.json`).  | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Conservé par un build propre : `flags.json` est modifiable.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `codeDir`                 | Répertoires du code à optimiser et dont extraire le contenu.           | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Ajoutez les dossiers de code hors du projet, comme un design system.<br/>• Les composants extraits, et où, sont définis par le `code` des règles de contenu.                                                                                                                                                                                                                                                                                                                                 |
| `excludedPath`            | Patterns glob exclus de la recherche de contenu et du scan du code.    | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • Les fichiers correspondants ne sont pas lus comme du contenu, et le compilateur, `intlayer extract` et l'extension VS Code n'en extraient pas de contenu.<br/>• Comme dans un `.gitignore`, un nom (`generated`) ou `**/generated/**` s'applique à toute profondeur, un chemin (`src/legacy/**`) depuis la racine du projet.<br/>• Un dossier désigné par une règle de contenu ou par `codeDir` est lu même à l'intérieur d'un dossier exclu.<br/>• Le définir remplace la liste par défaut. |
| `outputFormat`            | Formats des points d'entrée de dictionnaires générés.                  | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Ne gardez que le format lu par votre bundler pour écrire moins de fichiers.                                                                                                                                                                                                                                                                                                                                                                                                                    |

### Configuration du Dictionnaire (Dictionary Configuration)

Paramètres qui contrôlent les opérations sur les dictionnaires et la génération de contenu. Les destinations des traductions IA sont définies par le champ `fill` des [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md).

Cette configuration de dictionnaire sert deux objectifs principaux :

1. **Valeurs par défaut** : Définir les valeurs par défaut lors de la création de fichiers de déclaration de contenu
2. **Comportement de secours** : Fournir des valeurs de secours lorsque des champs spécifiques ne sont pas définis, ce qui vous permet de définir le comportement de l'opération dictionnaire globalement

Pour plus d'informations sur les fichiers de déclaration de contenu et la manière dont les valeurs de configuration sont appliquées, consultez la [Documentation des fichiers de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md).

- [Documentation des fichiers de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)

| Champ                       | Description                                                                                                                                                      | Type                                                                                                     | Par défaut   | Exemple                  | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Aide à comprendre l'objectif du dictionnaire dans l'éditeur et Studio. Également utilisé comme contexte pour la génération de traductions par IA.                | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `locale`                    | Transforme le dictionnaire en un format par locale. Chaque champ déclaré devient un nœud de traduction. Si absent, le dictionnaire est traité comme multilingue. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Utilisez ceci lorsque le dictionnaire est spécifique à une seule locale plutôt que de contenir des traductions pour plusieurs locales.                                                                                                                                                                                                                                                                                                                                                                        |
| `contentAutoTransformation` | Transforme automatiquement les chaînes de contenu en nœuds typés (markdown, HTML ou insertion).                                                                  | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Insertion : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                                                                                                                                                  |
| `location`                  | Indique où les fichiers de dictionnaire sont stockés et leur mode de synchronisation avec Studio.                                                                | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'` : géré localement uniquement.<br/>• `'remote'` : géré à distance uniquement (Studio).<br/>• `'hybrid'` : géré à la fois localement et à distance.<br/>• `'plugin'` ou chaîne personnalisée : géré par un plugin ou une source personnalisée.                                                                                                                                                                                                                                                      |
| `importMode`                | Contrôle la manière dont les dictionnaires sont importés.                                                                                                        | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: importé statiquement (remplace `useIntlayer` par `useDictionary`).<br/>• `'dynamic'`: importé dynamiquement via Suspense (remplace par `useDictionaryDynamic`).<br/>• `'fetch'`: récupéré à l'exécution depuis Live Content ; retombe sur `'dynamic'` en cas d'échec.<br/>• Repose sur les plugins `@intlayer/babel` et `@intlayer/swc`.<br/>• Les clés doivent être déclarées statiquement.<br/>• Ignoré si `optimize` est désactivé.<br/>• N'affecte pas `getIntlayer`, `getDictionary`, etc. |
| `format`                    | Le format de message par défaut pour tous les dictionnaires du projet.                                                                                           | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Format intlayer natif.<br/>• `'icu'`: Format de message ICU.<br/>• `'i18next'`: Format i18next.<br/>• `'vue-i18n'`: Format Vue I18n.<br/>• `'po'`: Format GNU Gettext PO.                                                                                                                                                                                                                                                                                                                     |
| `priority`                  | Priorité du dictionnaire. Les valeurs les plus élevées l'emportent sur les plus basses lors de la résolution des conflits entre dictionnaires.                   | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `title`                     | Aide à identifier le dictionnaire dans l'éditeur et Studio.                                                                                                      | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tags`                      | Catégorise les dictionnaires et fournit du contexte ou des instructions pour l'éditeur et l'IA.                                                                  | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### Configuration du Logger (Logger Configuration)

Paramètres pour personnaliser la sortie des logs d'Intlayer.

| Champ    | Description                | Type                                                           | Par défaut      | Exemple                 | Note                                                                                                    |
| -------- | -------------------------- | -------------------------------------------------------------- | --------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `mode`   | Indique le mode du logger. | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`             | • `'verbose'`: log plus d'infos pour le débogage.<br/>• `'disabled'`: désactive complètement le logger. |
| `prefix` | Le préfixe du logger.      | `string`                                                       | `'[intlayer] '` | `'[my custom prefix] '` |                                                                                                         |

### Configuration AI

Paramètres qui contrôlent les fonctionnalités IA d'Intlayer, y compris le fournisseur, le modèle et la clé API.

Cette configuration est optionnelle si vous êtes inscrit sur [Intlayer Studio](https://studio.intlayer.org/projects) en utilisant une clé d'accès. Intlayer gérera automatiquement la solution IA la plus efficace et la plus rentable pour vos besoins. L'utilisation des options par défaut garantit une meilleure maintenabilité à long terme car Intlayer se met continuellement à jour pour utiliser les modèles les plus pertinents.

Si vous préférez utiliser votre propre clé API ou un modèle spécifique, vous pouvez définir votre configuration IA personnalisée.
Cette configuration IA sera utilisée globalement dans votre environnement Intlayer. Les commandes CLI utiliseront ces paramètres par défaut pour les commandes (ex: `fill`), ainsi que le SDK, l'Éditeur Visuel et Studio. Vous pouvez surcharger ces valeurs par défaut pour des cas d'utilisation spécifiques via les paramètres de commande.

Intlayer supporte plusieurs fournisseurs d'IA pour une flexibilité accrue. Les fournisseurs actuellement supportés sont :

- **OpenAI** (par défaut)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Champ                | Description                                                                                                                                   | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Par défaut  | Exemple                                                       | Note                                                                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Le fournisseur à utiliser pour les fonctionnalités IA d'Intlayer.                                                                             | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | Les différents fournisseurs nécessitent des clés API différentes et ont des tarifs variés.                                                                                                                        |
| `model`              | Le modèle à utiliser pour les fonctionnalités IA.                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aucun       | `'gpt-5.6-terra'`                                             | Le modèle spécifique varie selon le fournisseur.                                                                                                                                                                  |
| `temperature`        | Contrôle le caractère aléatoire des réponses de l'IA.                                                                                         | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aucun       | `0.1`                                                         | Température plus élevée = plus créatif et moins prévisible.                                                                                                                                                       |
| `apiKey`             | Votre clé API pour le fournisseur sélectionné.                                                                                                | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aucun       | `process.env.OPENAI_API_KEY`                                  | Garder secret ; stocker dans les variables d'environnement.                                                                                                                                                       |
| `applicationContext` | Contexte supplémentaire sur votre application pour aider l'IA à générer des traductions plus précises (domaine, audience, ton, terminologie). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aucun       | `'Mon contexte d'application'`                                | Peut être utilisé pour ajouter des règles (ex: `"Vous ne devez pas transformer les urls"`).                                                                                                                       |
| `baseURL`            | L'URL de base pour l'API IA.                                                                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aucun       | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Peut pointer vers un point de terminaison d'API IA local ou personnalisé.                                                                                                                                         |
| `dataSerialization`  | Format de sérialisation des données pour les fonctionnalités IA.                                                                              | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: standard, fiable ; utilise plus de tokens.<br/>• `'toon'`: moins de tokens, moins cohérent.<br/>• Des paramètres supplémentaires sont passés au modèle comme contexte (effort de raisonnement, etc.). |

### Configuration de Build

Paramètres qui contrôlent comment Intlayer optimise et construit l'internationalisation de votre application.

Les options de build s'appliquent aux plugins `@intlayer/babel` et `@intlayer/swc`.

> En mode développement, Intlayer utilise des imports statiques pour les dictionnaires afin de simplifier l'expérience de développement.

> Lorsqu'il est optimisé, Intlayer remplacera les appels de dictionnaire pour optimiser le chunking, de sorte que le bundle final n'importe que les dictionnaires réellement utilisés.

| Champ                 | Description                                                                                                                       | Type                             | Par défaut                                                                                                                                                                        | Exemple                                                                                                                                                                                                                                                | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Contrôle le mode du build.                                                                                                        | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: build activé automatiquement lors du build de l'application.<br/>• `'manual'`: ne s'exécute que lorsque la commande de build est exécutée.<br/>• Peut être utilisé pour désactiver les builds de dictionnaires (ex: pour éviter l'exécution dans des environnements Node.js).                                                                                                                                                                                                                                                                                                                             |
| `optimize`            | Contrôle si le build doit être optimisé.                                                                                          | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Si non défini, l'optimisation est déclenchée lors du build du framework (Vite/Next.js).<br/>• `true` force l'optimisation y compris en mode dev.<br/>• `false` la désactive.<br/>• Une fois activé, remplace les appels de dictionnaire pour optimiser le chunking.<br/>• Repose sur les plugins `@intlayer/babel` et `@intlayer/swc`.                                                                                                                                                                                                                                                                              |
| `minify`              | Minifier les dictionnaires pour réduire la taille du bundle.                                                                      | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indique si le bundle doit être minifié.<br/>• Par défaut : `true` en production.<br/>• Cette option sera ignorée si `optimize` est désactivé.<br/>• Cette option sera ignorée si `editor.enabled` est vrai.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `purge`               | Purger les clés inutilisées dans les dictionnaires.                                                                               | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indique si le bundle doit être purgé.<br/>• Par défaut : `true` en production.<br/>• Cette option sera ignorée si `optimize` est désactivé.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `cache`               | Conserve le cache de build sur disque (`.intlayer/cache`) entre les exécutions.                                                   | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `checkTypes`          | Indique si le build doit vérifier les types TypeScript et loguer les erreurs.                                                     | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Peut ralentir le build.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `chunkGrouping`       | Indique s'il faut regrouper les chunks de dictionnaire par locale selon la frontière de code-splitting qui les utilise.           | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Sans regroupement, une page composée de nombreux composants émet une requête par dictionnaire.<br/>• Les dictionnaires atteints depuis plusieurs frontières sont placés dans un chunk partagé, aucune page n'embarque donc le contenu d'une autre.<br/>• S'applique uniquement aux dictionnaires utilisant `importMode: 'dynamic'`.<br/>• S'applique uniquement au build client, et uniquement lors du bundling (pas en dev).                                                                                                                                                                                       |
| `dictionariesPreload` | Indique si un dictionnaire doit être chargé avec le chunk qui l'utilise, au lieu d'être récupéré une fois ce chunk rendu.         | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Le point d'entrée généré attend la locale de navigation au niveau racine, une route chargée paresseusement n'est donc pas considérée comme chargée tant que son contenu n'est pas là.<br/>• Les lecteurs s'affichent de façon synchrone au lieu de suspendre, la navigation ne fait donc plus clignoter d'état de chargement.<br/>• Seule la locale résolue est attendue, la page ne télécharge donc que la langue qu'elle affiche.<br/>• S'applique uniquement aux dictionnaires utilisant `importMode: 'dynamic'`, sur le build client.<br/>• Nécessite un bundler supportant le top-level await (Vite, esbuild). |
| `traversePattern`     | Motifs définissant quels fichiers parcourir lors de l'optimisation.                                                               | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Limitez l'optimisation aux fichiers pertinents pour améliorer les performances de build.<br/>• Ignoré si `optimize` est désactivé.<br/>• Utilise des motifs glob.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `watch`               | Indique si Intlayer doit surveiller les modifications des fichiers de déclaration de contenu pour reconstruire les dictionnaires. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `formatCommand`       | Commande pour formater les fichiers de contenu lorsque Intlayer les écrit localement.                                             | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` est remplacé par le chemin du fichier.<br/>• Si non défini, Intlayer auto-détecte (essaie prettier, biome, eslint).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### Configuration du Compilateur

Paramètres qui contrôlent le compilateur Intlayer, qui extrait les dictionnaires directement de vos composants.
L'emplacement du contenu extrait est défini par les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) (`code` et `content`), et la clé du dictionnaire par leur champ `key`.

| Champ                   | Description                                                                                                                                                        | Type                                  | Par défaut  | Exemple                   | Note                                                                                                                                                                                                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Indique si le compilateur doit être activé pour extraire les dictionnaires.                                                                                        | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` ignore le compilateur pendant le développement pour accélérer les builds ; ne s'exécute que lors des commandes de build.                                                                                                                                                                           |
| `saveComponents`        | Indique si les composants doivent être enregistrés après avoir été transformés.                                                                                    | `boolean`                             | `false`     |                           | • Si `true`, le compilateur réécrira le fichier du composant sur le disque. La transformation sera permanente et le compilateur pourra ensuite être supprimé.<br/>• Si `false`, le compilateur injectera l'appel de fonction `useIntlayer()` dans le code du build uniquement et gardera la base de code intacte. |
| `extractAttributes`     | Attributs extraits sur chaque élément, en plus de `title`, `description`, `placeholder`, `alt`, `aria-label` et `label`.                                           | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • S'applique aux composants React, Vue et Svelte.                                                                                                                                                                                                                                                                 |
| `extractComponentProps` | Extrait aussi les props textuelles des composants (`<SettingsRow hint="Shown in the sidebar" />`).                                                                 | `boolean`                             | `false`     | `true`                    | • Uniquement sur les éléments dont le nom commence par une majuscule, pour les valeurs de deux mots ou plus.<br/>• Les props d'identifiant et de style ne sont jamais extraites : `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                         |
| `cache`                 | Réutilise l'extraction d'un composant lorsque ni sa source, ni la configuration du compilateur, ni sa déclaration de contenu n'ont changé depuis le dernier build. | `boolean`                             | `true`      | `false`                   | • Les résultats sont stockés dans `.intlayer/cache/compiler`.<br/>• Modifier un composant ou son fichier de contenu ne réextrait que ce composant.                                                                                                                                                                |

### Schémas Personnalisés (Custom Schemas)

| Champ     | Description                                                                                                                                                                          | Type                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `schemas` | Schémas Zod nommés. Rattachez-en un à un dictionnaire avec son champ `schema` pour valider le contenu de chaque locale, ou listez-le dans `database.tables` pour en faire une table. | `Record<string, ZodSchema>` |

Le même schéma valide les dictionnaires et définit les champs d'une table d'Intlayer Database : contenu et enregistrements partagent ainsi une seule source de vérité. Voir [Valider les dictionnaires avec des schémas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/schema.md) et [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md).

### Configuration de la base de données

`database` transforme des schémas en tables d'[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_database.md) : des enregistrements multilingues gérés dans Studio, lus et écrits avec `@intlayer/db`. Chaque clé de `database.tables` est le nom d'un schéma de `schemas`. Lancez `npx intlayer config push` pour créer ou mettre à jour les tables.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Champ           | Description                                                                                                      | Type                                  | Par défaut          | Note                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------- |
| `tables`        | Tables à créer, indexées par le nom de leur schéma dans `schemas`.                                               | `Record<string, DatabaseTableConfig>` | `undefined`         | Voir les options de table ci-dessous.                                                        |
| `auth`          | Émetteur des jetons des utilisateurs finaux (`{ jwt: { jwksURL, issuer, audience } }`), pour les règles `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Plusieurs émetteurs dans un tableau pendant un changement de fournisseur d'authentification. |
| `migrationsDir` | Répertoire des fichiers de migration, relatif à la racine du projet.                                             | `string`                              | `'./db/migrations'` |                                                                                              |
| `functions`     | Module exportant les fonctions `query` et `mutation`, relatif à la racine du projet.                             | `string`                              | `undefined`         | Appelées avec `functions.<name>()` de `@intlayer/db`, côté serveur comme dans le navigateur. |

Options de table (`database.tables.<name>`) :

| Champ        | Description                                                                                                             | Type                                                           | Par défaut  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Index de la table.                                                                                                      | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Traduit les champs multilingues avec l'IA après chaque écriture.                                                        | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Permet au navigateur de lire la table avec le jeton public. La forme objet restreint les enregistrements et les champs. | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Permet aux utilisateurs finaux de lire et d'écrire leurs propres enregistrements (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Relations nommées que `include` peut charger.                                                                           | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Variantes d'enregistrement (tests A/B, campagnes, surcharges par tenant).                                               | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tags qui regroupent la table dans Studio.                                                                               | `string[]`                                                     | `undefined` |

### Configuration des feature flags

`flags` déclare les [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md) du projet, par clé. Lisez-les avec `useFlag` (`react-intlayer/flags`, …) ou `getFlag` (`intlayer/flags`), et basculez-les depuis Studio sans rebuild quand Live Content est activé. Les valeurs actuelles se trouvent dans `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Champ         | Description                                        | Type                          | Par défaut                          |
| ------------- | -------------------------------------------------- | ----------------------------- | ----------------------------------- |
| `type`        | Type de la valeur.                                 | `'boolean'` &#124; `'string'` |                                     |
| `values`      | Valeurs autorisées d'un flag de type string.       | `string[]`                    | Requis pour `type: 'string'`        |
| `default`     | Valeur servie quand rien d'autre n'en définit une. | `boolean` &#124; `string`     | `false`, ou la première de `values` |
| `description` | Rôle du flag, affiché dans Studio.                 | `string`                      | `undefined`                         |

### Configuration des expériences

`experiments` décide, pour chaque visiteur, quelle valeur d'un flag est servie et quel contenu la suit : ciblage, déploiements progressifs et [tests A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/ab_testing.md). Les règles sont essayées dans l'ordre ; la première qui s'applique l'emporte.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Champ          | Description                                                                                                                                                                 | Type       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Clé du flag (`flags.<key>`) que l'expérience définit.                                                                                                                       | `string`   |
| `dictionaries` | Dictionnaires dont la variante suit le flag. Un flag string sert la variante nommée comme sa valeur, un flag booléen la variante nommée comme le flag quand il vaut `true`. | `string[]` |
| `database`     | Tables de base de données dont la variante d'enregistrement suit le flag.                                                                                                   | `string[]` |
| `rules`        | Règles par visiteur : `target` (une audience), `rollout` (une part stable des visiteurs) ou `experiment` (des variantes comparées dans les analytics).                      | `Rule[]`   |
| `description`  | Rôle de l'expérience.                                                                                                                                                       | `string`   |

Une audience (`when`) peut cibler `locales`, `countries`, `urlPatterns` (`/blog/*`) et `devices`. Une règle `experiment` prend des `arms` (`{ value, weight? }`, le premier est le témoin) et une `allocation` de 0 à 100.

### Plugins

| Champ     | Description                                                                                                          | Type               |
| --------- | -------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | Plugins qui apportent des dictionnaires depuis une autre source, ou les écrivent ailleurs, autour du build Intlayer. | `IntlayerPlugin[]` |

Un plugin connecte Intlayer à un système externe, comme une plateforme de traduction. Pour lire ou écrire les fichiers de messages d'une bibliothèque (JSON, PO, catalogues Lingui…), utilisez plutôt les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) : `content: { format: "next-intl" }` suffit à un projet. Les plugins [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) et [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fonctionnent toujours et gardent leur comportement v9.

## Questions fréquentes

<FAQ>

<Question title="Où doit se trouver le fichier intlayer.config.ts ?">

À la racine de votre projet, à côté de `package.json`. Intlayer accepte aussi `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` et le JSON, afin que le fichier corresponde au système de modules utilisé par votre projet.

</Question>
<Question title="Plusieurs apps d'un monorepo peuvent-elles partager une même configuration ?">

Oui. Placez les réglages communs (locales, fournisseur d'IA…) dans un fichier, puis faites pointer le champ `preset` de chaque app vers celui-ci : `preset: "../../packages/i18n/intlayer.config.ts"`. Chaque app ne déclare que ce qui diffère, et ses valeurs priment.

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle ?">

Bien moins qu'une configuration basée sur des espaces de noms, car une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Le balisage rendu côté serveur résout son contenu sur le serveur, et le compilateur au moment du build remplace les appels `useIntlayer` par les entrées de dictionnaire exactes qu'un composant utilise, si bien que les clés inutilisées et les langues inutilisées sont éliminées. Les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) répartissent le reste par locale. Mesuré face aux alternatives habituelles, Intlayer réduit la taille du bundle et des pages jusqu'à 50 %. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `i18next`, `next-intl` ou `react-i18next` sans réécrire mes composants ?">

Oui, et il existe deux voies. Vous pouvez migrer le contenu progressivement avec le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md) ou le [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md). Ou vous pouvez conserver entièrement votre API actuelle : les [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent exactement la même API que `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` et `Lingui`, mais servie par des dictionnaires Intlayer : seuls les imports changent, pas le code des composants.

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) les lit là où ils sont : `content: { format: "next-intl" }` pour `/messages/{locale}.json`, et de même pour les catalogues `i18next`, `react-intl`, `vue-i18n` ou `lingui` (JSON et PO). Les fichiers restent la source de vérité : le contenu extrait par le compilateur et les traductions IA de `fill` y sont réécrits. Les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent aussi de découper les fichiers `.content` par langue.

- [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. Lancez `npx intlayer extract` et Intlayer lit vos fichiers source, en extrait les chaînes destinées aux utilisateurs et écrit un fichier `.content` à côté de chacun, de sorte que vous relisez un diff plutôt que de copier des chaînes dans un catalogue une par une. Voir la [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md).

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Pour un pipeline entièrement automatisé, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose au moment du build sur du code source JSX, TSX, Vue et Svelte, en générant les dictionnaires à chaque changement, de sorte qu'il n'y a aucune clé à maintenir à la main. Il fonctionne par analyse statique : les chaînes qui n'existent qu'à l'exécution restent hors de portée, et il a besoin de quelques annotations pour distinguer le texte destiné aux utilisateurs de la logique applicative.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : passez d'une clé `useIntlayer` au fichier de contenu qui la déclare, extrayez du contenu depuis un composant, et lancez build, fill, test, push et pull depuis la palette de commandes ou un onglet Intlayer dédié.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même connaissance dans tout éditeur qui parle LSP, avec aller à la définition, rechercher toutes les références, aperçus au survol d'une valeur traduite, autocomplétion des clés et des champs, et un avertissement lorsqu'une clé n'est déclarée nulle part. Il résout aussi les appels `i18next`, `react-i18next`, `next-intl` et `use-intl`, ce qui aide pendant la migration.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : expose la documentation et la CLI d'Intlayer à Cursor, VS Code, Claude Desktop, Claude Code et ChatGPT, afin qu'un assistant réponde à partir de la documentation actuelle au lieu de deviner, et puisse exécuter lui-même des commandes telles que `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : des compétences ciblées telles que `intlayer-config`, `intlayer-cli` et `intlayer-content`, plus une par framework, qui apprennent à un agent votre configuration de routage et les types de nœuds de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : `no-raw-text` signale les chaînes codées en dur, avec d'autres règles pour les clés de dictionnaire statiques et le contenu inutilisé.

</Question>
<Question title="Comment ajouter une nouvelle langue à mon application ?">

Ajoutez la locale à `internationalization.locales`, puis lancez `npx intlayer fill` pour traduire le contenu existant vers celle-ci. Les types générés se mettent à jour en même temps, si bien que tout fichier de contenu auquel il manque la nouvelle locale devient une erreur de type plutôt qu'un repli silencieux.

</Question>
<Question title="Comment retirer le préfixe de locale de mes URL ?">

Définissez `routing.mode`. La valeur par défaut `"prefix-no-default"` donne `/about` pour la locale par défaut et `/fr/about` pour les autres. `"prefix-all"` préfixe toutes les locales. `"no-prefix"` maintient la locale entièrement hors du chemin et la résout à partir d'un cookie, d'un en-tête ou d'un domaine. `"search-params"` la place dans la chaîne de requête sous la forme `/about?locale=fr`.

</Question>
<Question title="Puis-je servir chaque langue depuis son propre domaine ?">

Oui. `routing.domains` associe une locale à un nom d'hôte, par exemple `{ fr: 'example.fr', en: 'example.com' }`. Le domaine identifie la locale, donc aucun préfixe n'est ajouté au chemin, et `getLocalizedUrl` renvoie une URL absolue sur le bon domaine.

</Question>
<Question title="Comment la langue de l'utilisateur est-elle détectée ?">

Via `routing.storage`, qui liste les sources à lire dans l'ordre, généralement l'URL, puis un cookie, puis l'en-tête `Accept-Language`. Un choix explicite de l'utilisateur est persisté afin qu'il l'emporte à la visite suivante.

</Question>
<Question title="Que fait routing.enableProxy ?">

Il contrôle le proxy de routage de locale, le middleware qui résout les préfixes et effectue les redirections. Laissé non défini, le proxy s'exécute mais les serveurs de développement et de prévisualisation ignorent la locale stockée comme source de redirection, ce qui évite d'être renvoyé vers une langue que vous ne testez pas ; la production se comporte comme si sa valeur était `true`. Réglez-le sur `false` pour gérer vous-même le routage de locale.

</Question>
<Question title="Quelle est la différence entre importMode static, dynamic et fetch ?">

`"static"`, la valeur par défaut, importe les dictionnaires de manière statique afin qu'ils soient inclus dans le bundle et lus de manière synchrone. `"dynamic"` les importe via Suspense, si bien qu'une locale n'est téléchargée que lorsqu'un composant l'affiche, ce qui est ce que vous voulez pour de grands ensembles de contenu. `"fetch"` les récupère à l'exécution depuis Live Content et se replie sur `"dynamic"` en cas d'échec. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md).

- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)

</Question>
<Question title="Où définir le fournisseur d'IA et la clé d'API pour la traduction automatique ?">

Soit dans le fichier de configuration, soit en ligne de commande avec `--provider`, `--model` et `--api-key`. La clé reste la vôtre : les appels de traduction partent de votre machine ou de votre runner CI vers le fournisseur que vous avez choisi, si bien que rien ne transite par un tiers. Voir la [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md).

- [commande fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)

</Question>
<Question title="Dois-je redémarrer le serveur de développement après avoir changé la configuration ?">

En général non. Le watcher d'Intlayer surveille `intlayer.config.ts` lui-même : à l'enregistrement, il recharge la configuration et prépare de nouveau les dictionnaires, si bien qu'ajouter une locale ou changer un mode de routage est pris en compte comme un changement de contenu. Cependant, la configuration peut être mise en cache par les systèmes. Redémarrer votre application peut être une bonne solution.

</Question>

</FAQ>
