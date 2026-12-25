---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review : relire les docs traduites"
description: Apprenez comment revoir les fichiers de documentation pour la qualité, la cohérence et l'exhaustivité à travers différentes locales.
keywords:
  - Revue
  - Document
  - Documentation
  - IA
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Ajout du drapeau `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Ajout de l'option --log"
author: aymericzip
---

# Revue de Document

La commande `doc review` analyse les fichiers de documentation pour la qualité, la cohérence et l'exhaustivité à travers différentes locales.

## Points clés :

- Divise les grands fichiers markdown en chunks adaptés à la fenêtre de contexte du modèle d'IA.
- Saute les chunks déjà traduits et non modifiés.
- Traite les fichiers et les locales en parallèle avec une file d'attente.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` et `--locales` sont obligatoires. Les exemples ci-dessous les omettent pour montrer une option à la fois.

Utilisez-la pour vérifier que les fichiers déjà traduits sont corrects. Dans la plupart des cas :

- Utilisez `doc translate` quand le fichier traduit n'existe pas encore.
- Utilisez `doc review` quand il existe déjà.

> Revoir un fichier entier consomme plus de tokens d'entrée que le traduire, mais `doc review` saute les parties non modifiées.

## Arguments :

**Options de liste de fichiers :**

- **`--doc-pattern [docPattern...]`** : Motifs glob des fichiers à revoir.

  > Exemple : `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`** : Motifs glob des fichiers à exclure.

  > Exemple : `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`** : Ignorer le fichier s'il a été modifié avant l'heure donnée.
  - Heure absolue, comme "2025-12-05" (string ou Date)
  - Temps relatif en ms, comme `1 * 60 * 60 * 1000` (1 heure)
  - Lit la date de mise à jour du fichier avec `fs.stat` : Git ou d'autres outils qui modifient les fichiers peuvent donc l'affecter.

  > Exemple : `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`** : Ignorer le fichier s'il a été modifié dans le délai donné.
  - Heure absolue, comme "2025-12-05" (string ou Date)
  - Temps relatif en ms, comme `1 * 60 * 60 * 1000` (1 heure)
  - Lit la date de mise à jour du fichier avec `fs.stat` : Git ou d'autres outils qui modifient les fichiers peuvent donc l'affecter.

  > Exemple : `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`** : Ignorer le fichier s'il existe déjà.

  > Exemple : `npx intlayer doc review --skip-if-exists`

**Options de mode de revue :**

- **`--mode [mode]`** : Façon dont la revue s'exécute. Par défaut `apply`.

  - `apply` : traduit les blocs divergents avec l'IA et écrit les fichiers.
  - `report` : aucun appel IA. Journalise les blocs qui nécessitent une attention (numéros de ligne et contenu, locales de base et cibles), pour qu'un autre agent écrive les traductions.
  - `synthesis` : aucun appel IA ni sortie par bloc. Journalise uniquement le récapitulatif final.

  > Exemple : `npx intlayer doc review --mode report`

  > Exemple : `npx intlayer doc review --mode synthesis`

Chaque mode se termine par une synthèse : les documents alignés avec leur document de base, et ceux qui ont encore des blocs à modifier.

**Options de sortie des entrées :**

- **`--locales [locales...]`** : Locales cibles à revoir.

  > Exemple : `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`** : Locale source (document de base) à comparer.

  > Exemple : `npx intlayer doc review --base-locale en`

**Options de traitement des fichiers :**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`** : Nombre de revues (un fichier dans une locale) exécutées simultanément. Par défaut : 3, max : 10.

  > Exemple : `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Options AI :**

- **`--model [model]`** : Modèle d'IA (par exemple `gpt-3.5-turbo`).
- **`--provider [provider]`** : Fournisseur d'IA.
- **`--temperature [temperature]`** : Température du modèle d'IA.
- **`--api-key [apiKey]`** : Votre propre clé API pour le service d'IA.
- **`--application-context [applicationContext]`** : Contexte supplémentaire pour l'IA.
- **`--data-serialization [dataSerialization]`** : Format de données des fonctionnalités d'IA : `json` (standard, fiable), `toon` (moins de tokens, moins cohérent).
- **`--custom-prompt [prompt]`** : Personnalise le prompt de revue de base. Dans la plupart des cas, préférez `--custom-instructions`.

  > Exemple : `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Mon application est une boutique de chats"`

**Options des variables d'environnement :**

- **`--env`** : Spécifiez l'environnement (par exemple, `development`, `production`).
- **`--env-file [envFile]`** : Fournissez un fichier d'environnement personnalisé pour charger les variables.
- **`--base-dir`** : Spécifiez le répertoire de base du projet.
- **`--no-cache`** : Désactive le cache.

  > Exemple : `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`** : Exécute la commande dans chaque projet Intlayer du monorepo (ou uniquement le projet courant si lancée depuis son répertoire). Des identifiants par projet peuvent être injectés via `INTLAYER_PROJECT_CREDENTIALS`, un objet JSON associant chaque chemin de projet à `{ "clientId", "clientSecret" }`.

  > Exemple : `npx intlayer doc review --ci`

**Options de journalisation :**

- **`--verbose`** : Active la journalisation détaillée pour le débogage. (par défaut à true en utilisant la CLI)

  > Exemple : `npx intlayer doc review --verbose`

**Options d'instructions personnalisées :**

- **`--custom-instructions [customInstructions]`** : Instructions ajoutées au prompt, comme des règles de formatage ou de traduction des URLs.

  > Exemple : `npx intlayer doc review --custom-instructions "Évitez de traduire les URLs et conservez le format markdown"`

  > Exemple : `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Options Git :**

- **`--git-diff`** : Ne s'exécute que sur les fichiers modifiés entre la base (par défaut `origin/main`) et la branche courante (par défaut `HEAD`).
- **`--git-diff-base`** : Spécifie la référence de base pour le git diff (par défaut `origin/main`).
- **`--git-diff-current`** : Spécifie la référence courante pour le git diff (par défaut : `HEAD`).
- **`--uncommitted`** : Inclut les modifications non commises.
- **`--unpushed`** : Inclut les modifications non poussées.
- **`--untracked`** : Inclut les fichiers non suivis.

  > Exemple : `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Exemple : `npx intlayer doc review --uncommitted --unpushed --untracked`

> Le chemin du fichier de sortie est construit en remplaçant ces motifs :
>
> - `/{{baseLocale}}/` par `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` par `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` par `_{{locale}}.`
> - `{{baseLocale}}_` par `{{locale}}_`
> - `.{{baseLocale}}.` par `.{{locale}}.`
>
> Si aucun motif ne correspond, `.{{locale}}` est ajouté avant l'extension du fichier : `./my/file.md` devient `./my/file.fr.md` pour le français.
