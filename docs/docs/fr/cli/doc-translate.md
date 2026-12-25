---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate : traduire des docs Markdown"
description: Apprenez à traduire automatiquement des fichiers de documentation en utilisant des services de traduction IA.
keywords:
  - Traduire
  - Document
  - Documentation
  - IA
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Traduire un document

La commande `doc translate` traduit automatiquement les fichiers de documentation d'une locale de base vers des locales cibles en utilisant des services de traduction IA.

## Points clés :

- Divise les grands fichiers markdown en morceaux qui tiennent dans la fenêtre de contexte du modèle d'IA.
- Réessaie un morceau quand le format de sortie est incorrect.
- Envoie le contexte de votre application et les morceaux voisins pour améliorer la précision.
- Écrase les traductions existantes. Passez `--skip-if-exists` pour les conserver.
- Traite les fichiers, les morceaux et les locales en parallèle avec une file d'attente.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` et `--locales` sont obligatoires. Les exemples ci-dessous les omettent pour montrer une option à la fois.

## Arguments :

**Options de liste de fichiers :**

- **`--doc-pattern [docPattern...]`** : Motifs glob pour sélectionner les fichiers de documentation à traduire.

  > Exemple : `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`** : Motifs glob à exclure de la traduction.

  > Exemple : `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`** : Ignorer le fichier s'il a été modifié avant l'heure donnée.
  - Date absolue, telle que "2025-12-05" (string ou Date)
  - Durée relative en ms, telle que `1 * 60 * 60 * 1000` (1 heure)
  - Lit la date de mise à jour du fichier traduit avec `fs.stat` : Git ou d'autres outils qui modifient les fichiers peuvent donc l'affecter.

  > Exemple : `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`** : Ignorer le fichier s'il a été modifié dans le délai donné.
  - Date absolue, telle que "2025-12-05" (string ou Date)
  - Durée relative en ms, telle que `1 * 60 * 60 * 1000` (1 heure)
  - Lit la date de mise à jour du fichier traduit avec `fs.stat` : Git ou d'autres outils qui modifient les fichiers peuvent donc l'affecter.

  > Exemple : `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`** : Ignorer le fichier s'il existe déjà.

  > Exemple : `npx intlayer doc translate --skip-if-exists`

**Options de sortie des entrées :**

- **`--locales [locales...]`** : Locales cibles vers lesquelles traduire la documentation.

  > Exemple : `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`** : Locale source depuis laquelle traduire.

  > Exemple : `npx intlayer doc translate --base-locale en`

**Options de traitement des fichiers :**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`** : Nombre de morceaux traduits simultanément, tous fichiers et locales confondus. Par défaut : 20.

  > Exemple : `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Options AI :**

- **`--model [model]`** : Modèle d'IA à utiliser pour la traduction (par exemple, `gpt-3.5-turbo`).
- **`--provider [provider]`** : Fournisseur d'IA à utiliser pour la traduction.
- **`--temperature [temperature]`** : Paramètre de température pour le modèle d'IA.
- **`--api-key [apiKey]`** : Fournir votre propre clé API pour le service d'IA.
- **`--application-context [applicationContext]`** : Fournir un contexte supplémentaire pour la traduction par IA.
- **`--data-serialization [dataSerialization]`** : Le format de sérialisation des données à utiliser pour les fonctionnalités d'IA d'Intlayer. Options : `json` (standard, fiable), `toon` (moins de tokens, moins cohérent).
- **`--custom-prompt [prompt]`** : Personnalise le prompt de traduction de base. Dans la plupart des cas, préférez `--custom-instructions`.

  > Exemple : `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Mon application est une boutique de chats"`

**Options des variables d'environnement :**

- **`--env`** : Spécifiez l'environnement (par exemple, `development`, `production`).
- **`--env-file [envFile]`** : Fournissez un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifiez le répertoire de base du projet.
- **`--no-cache`** : Désactive le cache.

  > Exemple : `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer doc translate --ci`

**Options de journalisation :**

- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true en utilisant la CLI)

  > Exemple : `npx intlayer doc translate --verbose`

**Options d'instructions personnalisées :**

- **`--custom-instructions [customInstructions]`** : Instructions ajoutées au prompt, telles que des règles de formatage ou de traduction des URLs.

  > Exemple : `npx intlayer doc translate --custom-instructions "Évitez de traduire les URLs et conservez le format markdown"`

  > Exemple : `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Options Git :**

- **`--git-diff`** : Ne traite que les fichiers modifiés entre la base (par défaut `origin/main`) et la branche courante (par défaut `HEAD`).
- **`--git-diff-base`** : Spécifie la référence de base pour le git diff (par défaut `origin/main`).
- **`--git-diff-current`** : Spécifie la référence courante pour le git diff (par défaut : `HEAD`).
- **`--uncommitted`** : Inclut les modifications non commises.
- **`--unpushed`** : Inclut les modifications non poussées.
- **`--untracked`** : Inclut les fichiers non suivis.

  > Exemple : `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Exemple : `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Le chemin du fichier de sortie est construit en remplaçant ces motifs :
>
> - `/{{baseLocale}}/` par `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` par `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` par `_{{locale}}.`
> - `{{baseLocale}}_` par `{{locale}}_`
> - `.{{baseLocale}}.` par `.{{locale}}.`
>
> Si aucun motif ne correspond, `.{{locale}}` est ajouté avant l'extension du fichier : `./my/file.md` devient `./my/file.fr.md` pour le français.
