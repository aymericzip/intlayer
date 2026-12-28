---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill : traduire les dictionnaires avec l'IA"
description: "Complétez les traductions manquantes, auditez les existantes et traduisez vos dictionnaires Intlayer par IA depuis la CLI, en local ou en CI."
keywords:
  - Remplir
  - Auditer
  - Traduire
  - Dictionnaires
  - CLI
  - Intlayer
  - IA
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Remplir / auditer / traduire les dictionnaires

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` recherche dans vos fichiers de déclaration de contenu les traductions manquantes, les incohérences structurelles et les incompatibilités de types, puis écrit les mises à jour qui gardent vos dictionnaires cohérents et complets.

<iframe title="Vos fichiers JSON i18n, vérifiés et complétés par l'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Points clés :

- Divise les fichiers JSON volumineux en chunks pour rester dans les limites de la fenêtre contextuelle du modèle d'IA.
- Réessaye la traduction si le format de sortie est incorrect.
- Intègre le contexte spécifique à l'application et au fichier pour améliorer la précision de la traduction.
- Pour le contenu extrait par le compilateur, envoie le composant source avec les strings, pour que chacune soit traduite en sachant où elle est affichée (bouton, titre, placeholder…).
- En mode `complete`, n'écrase jamais les traductions existantes.
- Traite les fichiers, chunks et locales en parallèle en utilisant un système de file d'attente pour augmenter la vitesse.

## Alias :

- `fill` n'a pas d'alias : `intlayer dictionary` (`dictionaries`, `dic`) regroupe seulement `build`, `watch`, `pull` et `push`.

## Exemples de sortie :

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Arguments :

**Options de liste de fichiers :**

- **`-f, --file [files...]`** : Une liste de fichiers spécifiques de déclaration de contenu à auditer. Si non fourni, tous les fichiers `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` découverts en fonction de la configuration seront audités.

  > Exemple : `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`** : Filtrer les dictionnaires en fonction des clés. Si non fourni, tous les dictionnaires seront audités.

  > Exemple : `npx intlayer fill -k key1 key2`

- **`--key [keys...]`** : Filtrer les dictionnaires en fonction des clés (alias de --keys).

  > Exemple : `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`** : Exclure des dictionnaires en fonction des clés. Si non fourni, tous les dictionnaires seront audités.

  > Exemple : `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`** : Exclure des dictionnaires en fonction des clés (alias de --excluded-keys).

  > Exemple : `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`** : Filtrer les dictionnaires par chemin de fichier. La correspondance est exacte, relative au répertoire de base : les motifs glob ne sont pas développés.

  > Exemple : `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Options de sortie des entrées :**

- **`--source-locale [sourceLocale]`** : La locale source à partir de laquelle traduire. Si non spécifiée, la locale par défaut de votre configuration sera utilisée.

- **`--output-locales [outputLocales...]`** : Locales cibles vers lesquelles traduire. Si non spécifié, toutes les locales de votre configuration seront utilisées sauf la locale source.

- **`--mode [mode]`** : Mode de traduction : `complete`, `review`. Par défaut, c’est `complete`. `complete` remplira tout le contenu manquant, `review` remplira le contenu manquant et révisera les clés existantes.

**Options Git :**

- **`--git-diff`** : Ne s’exécute que sur les dictionnaires qui incluent des modifications depuis la base (par défaut `origin/main`) vers la branche courante (par défaut : `HEAD`).
- **`--git-diff-base`** : Spécifie la référence de base pour le git diff (par défaut `origin/main`).
- **`--git-diff-current`** : Spécifie la référence courante pour le git diff (par défaut `HEAD`).
- **`--uncommitted`** : Inclut les modifications non commises.
- **`--unpushed`** : Inclut les modifications non poussées.
- **`--untracked`** : Inclut les fichiers non suivis.

  > Exemple : `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Exemple : `npx intlayer fill --uncommitted --unpushed --untracked`

**Options IA :**

- **`--model [model]`** : Le modèle d’IA à utiliser pour la traduction (par défaut : `claude-haiku-5-5`). Appliqué uniquement avec votre propre clé API, ou avec `ollama` / `lmstudio`.
- **`--provider [provider]`** : Le fournisseur d’IA à utiliser pour la traduction. Par défaut, `ai.provider` de votre configuration, sinon `anthropic`.
- **`--temperature [temperature]`** : Réglage de la température pour le modèle d’IA.
- **`--api-key [apiKey]`** : Fournir votre propre clé API pour le service d’IA.
- **`--custom-prompt [prompt]`** : Fournir une invite personnalisée pour vos instructions de traduction.
- **`--application-context [applicationContext]`** : Fournir un contexte supplémentaire pour la traduction par IA.
- **`--data-serialization [dataSerialization]`** : Le format de sérialisation des données à utiliser pour les fonctionnalités d'IA d'Intlayer. Options : `json` (standard, fiable), `toon` (moins de tokens, moins cohérent).

  > Exemple : `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Mon application est une boutique de chats"`

  **Options des variables d’environnement :**

- **`-e, --env`** : Spécifier l’environnement (par exemple, `development`, `production`).
- **`--env-file [envFile]`** : Fournir un fichier d’environnement personnalisé pour charger les variables.

  > Exemple : `npx intlayer fill --env-file .env.production.local`

  > Exemple : `npx intlayer fill --env production`

**Options de configuration :**

- **`--base-dir`** : Spécifier le répertoire de base pour le projet.

  > Exemple : `npx intlayer fill --base-dir ./src`

- **`--no-cache`** : Désactiver le cache.

  > Exemple : `npx intlayer fill --no-cache`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer fill --ci`

**Options de préparation :**

- **`--build`** : Force la construction des dictionnaires avant le remplissage, `--build false` la saute. Sans l'option, le cache de construction est utilisé.

- **`--skip-metadata`** : Ignorer le remplissage des métadonnées manquantes (description, titre, tags) pour les dictionnaires.

- **`--no-component-context`** : Ne pas envoyer à l'IA le composant source des dictionnaires extraits par le compilateur. Par défaut, le code du composant (tronqué à 30 000 caractères) est joint à la requête de traduction comme contexte.

**Options de journalisation :**

- **`--verbose`** : Activer la journalisation détaillée pour le débogage. (par défaut à true en utilisant la CLI)

## Traduire avec Claude Code, Codex ou OpenCode

Si vous êtes déjà connecté à un agent de code, `intlayer fill` peut traduire avec lui. Aucune clé API n'est nécessaire :

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Pour l'utiliser par défaut, définissez le provider dans votre configuration :

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Installez la CLI de l'agent et connectez-vous, puis installez `@intlayer/ai` dans votre projet.
- Intlayer lance la CLI sur votre machine et ne lit jamais ses identifiants. L'usage est décompté de votre propre compte, dans ses limites.
- `claude-code` utilise le modèle `haiku` par défaut, `codex` et `opencode` choisissent le leur. Changez-le avec `--model`.
- Si `ANTHROPIC_API_KEY` est définie dans votre environnement, Claude Code utilise cette clé au lieu de votre abonnement.
- Ces providers fonctionnent uniquement dans la CLI, pas dans Studio. `--temperature` n'a aucun effet sur eux.

## Exemple :

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Cette commande traduira le contenu de l’anglais vers le français et l’espagnol pour tous les fichiers de déclaration de contenu dans le répertoire `src/home/` en utilisant le modèle Claude Haiku 5.5.

## Questions fréquentes

<FAQ>

<Question title="Faut-il un compte Intlayer pour traduire avec intlayer fill ?">

Non. Avec la clé de votre propre fournisseur d'IA (`--api-key` ou `ai.apiKey` dans la configuration) et le package `@intlayer/ai` installé, la traduction s'exécute sur votre machine et vous payez votre fournisseur. Ollama ne demande aucune clé. Sans clé locale, la commande passe par le backend Intlayer, ce qui nécessite des identifiants Studio (`npx intlayer login`).

</Question>

<Question title="Quels fournisseurs d'IA intlayer fill prend-il en charge ?">

Anthropic est le fournisseur par défaut. Vous pouvez aussi définir `ai.provider` ou `--provider` sur OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI ou un modèle local avec Ollama, entre autres. La [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md) liste toutes les valeurs acceptées. Choisissez le modèle avec `ai.model` ou `--model`.

</Question>

<Question title="Comment traduire uniquement le contenu modifié dans une pull request ?">

Lancez `fill` avec `--git-diff`. L'exécution est limitée aux dictionnaires ayant des changements entre une référence de base et la référence courante, `origin/main` et `HEAD` par défaut :

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

En CI, récupérez assez d'historique git pour que la branche de base soit disponible.

</Question>

</FAQ>
