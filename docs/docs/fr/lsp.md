---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Serveur de langage Intlayer (LSP) pour votre IDE"
description: Découvrez comment le serveur de langage Intlayer apporte Go-to-Definition, la recherche de références, les aperçus au survol, l'autocomplétion des clés et les diagnostics à votre EDI et à votre agent IA.
keywords:
  - LSP
  - Serveur de langage
  - Go to Definition
  - Autocomplétion
  - Diagnostics
  - EDI
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Correction de la configuration Zed, ajout de l'aperçu des valeurs et du support de Vue, Svelte et Astro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Ajout de la recherche de références, du survol, de l'autocomplétion et des diagnostics"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Serveur LSP Intlayer

Le **serveur de langage Intlayer** relie un appel comme `useIntlayer("home")` au fichier `.content.ts` qui le déclare, dans les deux sens. Il implémente le [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), ce qui permet à votre EDI et à votre agent IA de l'utiliser.

## Fonctionnalités

| Fonctionnalité                       | Raccourci                | Description                                                                                                                  |
| ------------------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Aller à la définition**            | `F12` / `Cmd+Clic`       | Passer d'une clé de dictionnaire ou d'une utilisation de champ à sa déclaration dans le fichier de contenu                   |
| **Rechercher toutes les références** | `Maj+F12`                | Depuis un fichier de contenu, lister tous les sites d'appel qui utilisent cette clé ou ce champ                              |
| **Survol**                           | survoler avec le curseur | Prévisualiser les champs d'un dictionnaire, ou la valeur traduite d'un champ, sans quitter le fichier                        |
| **Autocomplétion**                   | `"` `'` `` ` `` `.`      | Suggérer les clés de dictionnaire déclarées dans un getter, et les champs de contenu après `.` ou lors d'une déstructuration |
| **Diagnostics**                      | automatique              | Avertir lorsqu'une clé n'est déclarée dans aucun fichier de contenu                                                          |
| **Aperçu des valeurs**               | automatique              | Afficher la valeur de chaque champ dans la locale par défaut en fin de ligne                                                 |
| **Contenu inutilisé**                | automatique              | Griser les dictionnaires et les champs qu'aucun composant ne lit                                                             |

- **Dictionnaires fusionnés**: une clé répartie sur plusieurs fichiers de contenu renvoie un résultat par fichier.
- **Compatible monorepo**: le serveur résout le fichier `intlayer.config.*` le _plus proche_ de chaque fichier, afin que plusieurs projets dans un même espace de travail disposent chacun de leurs propres dictionnaires.
- **Dans les deux sens**: dans un fichier de contenu, Go-to-Definition liste les composants qui utilisent la clé ou le champ.
- **Vue, Svelte et Astro**: les single-file components sont analysés via leurs blocs script.

### Appels pris en charge

La clé est lue soit depuis un argument positionnel de type chaîne, soit depuis un objet d'options (`{ namespace }`, `{ id }`).

| Bibliothèque                | Appels                                                   |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Packages pris en charge : tous les packages `*-intlayer` (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) et les packages d'adaptation compat qui conservent votre syntaxe i18n existante.

> Le serveur lit les dictionnaires depuis la sortie de build : exécutez `npx intlayer build` ou laissez votre serveur de développement tourner.

## Installation

Le serveur est distribué sous forme du binaire `intlayer-lsp` dans `@intlayer/lsp` :

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Installez-le globalement (`npm install -g @intlayer/lsp`) si votre éditeur a besoin de `intlayer-lsp` dans le `PATH`, comme le plugin Claude Code et les configurations ci-dessous qui appellent directement le binaire.

## Configuration

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Installez l'[extension VS Code Intlayer](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). Le serveur de langage y est intégré depuis la v8.12.0 et démarre automatiquement, **aucune configuration requise**.

Autres fonctionnalités de l'extension :

- [documentation de l'extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) et [Windsurf](https://windsurf.com/) sont des forks de VS Code : installez l'[extension VS Code Intlayer](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) une fois et le serveur s'active automatiquement, **aucune configuration requise**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

Le **plugin Claude Code**, hébergé dans le dépôt Intlayer, résout vos clés de dictionnaire comme des symboles au lieu de se rabattre sur `grep`.

Placez le binaire dans votre `PATH`, puis enregistrez la marketplace et installez le plugin :

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` active également le plugin. **Redémarrez Claude Code** : les serveurs de langage sont chargés au démarrage, le plugin n'a donc aucun effet avant cela.

Claude Code démarre ensuite le serveur sur les fichiers `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` et `.svelte`, et utilise `goToDefinition`, `findReferences` et `hover` lors de la navigation dans votre code.

Si Go-to-Definition ne fait toujours rien, votre version de Claude Code conditionne peut-être l'outil LSP à un drapeau :

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed ne démarre que les serveurs de langage enregistrés par Zed lui-même ou par une extension, donc `@intlayer/lsp` nécessite l'extension **Intlayer**. Une simple entrée `lsp.intlayer-lsp.binary` dans les paramètres (comme `npx --yes @intlayer/lsp`) ne démarre rien à elle seule.

Installez **Intlayer** depuis la page Extensions de Zed. En attendant sa publication, installez [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) avec `zed: install dev extension`. Une installation en mode dev compile l'extension : elle nécessite Rust installé via [rustup](https://rustup.rs) avec la target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

L'extension installe `@intlayer/lsp` depuis npm, le maintient à jour et le lance avec le binaire Node.js de Zed, à côté des autres serveurs de langage de Zed : aucun paramètre n'est nécessaire. Pour voir les valeurs des champs dans le code, activez les inlay hints :

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` et `show_parameter_hints` s'appliquent à tous les serveurs de langage. Les passer à `false` masque les hints de types et de paramètres de TypeScript et conserve les valeurs Intlayer.

L'extension enregistre aussi le [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) Intlayer, pour que l'agent de Zed puisse lire la documentation Intlayer et lancer la CLI. Activez-le dans les paramètres de l'Agent Panel.

Pour lancer une autre build du serveur, comme un checkout local, définissez `lsp.intlayer-lsp.binary`. L'extension lance alors cette commande à la place du package npm ; `arguments` vaut `["--stdio"]` par défaut :

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

Avec [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig), enregistrez une configuration de serveur personnalisée :

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Lancer le serveur avec npx pour éviter une installation globale
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Après avoir redémarré Neovim, `gd` sur une clé de dictionnaire lance Aller à la définition et `gr` lance Rechercher les références.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Autres éditeurs" value="other">

Tout éditeur compatible LSP peut exécuter `@intlayer/lsp`. Pointez-le vers :

- **Exécutable**: `npx @intlayer/lsp`, ou le binaire `intlayer-lsp`
- **Transport**: stdio (standard)
- **Capacités**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (caractères déclencheurs `"` `'` `` ` `` `.`), diagnostics poussés, `textDocumentSync: Incremental`
- **Motifs de racine**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Consultez la documentation LSP de votre éditeur pour le format de configuration exact.

  </Tab>
</Tabs>

## Remarque sur les agents IA en terminal

**Claude Code** agit comme un véritable client LSP, voir l'onglet ci-dessus.

**OpenAI Codex** et la plupart des autres outils en terminal ne sont pas des clients LSP : ils lisent et écrivent les fichiers directement. Lancer le serveur seul ne les aide pas ; l'intérêt vient de son activation dans un éditeur compagnon dont l'agent peut interroger l'index (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Fonctionnement

Le serveur charge le fichier `intlayer.config.*` le plus proche de chaque fichier pour trouver les dictionnaires compilés. La configuration, les dictionnaires et la liste des fichiers sources sont mis en cache avec de courtes durées de vie, et invalidés dès qu'un fichier surveillé change (contenu, configuration ou dictionnaire compilé).

Lors d'une requête, le serveur analyse le document (via [oxc](https://oxc.rs/)) et examine la position du curseur :

1. **Sur une chaîne de clé** (`useIntlayer("home")`) → renvoie tous les fichiers de contenu déclarant cette clé, positionnés sur leur ligne `key:`.
2. **Sur l'utilisation d'un champ** (`content.title`, une propriété déstructurée, `t('path.to.field')`, `<Trans>`, …) → remonte la variable jusqu'à son dictionnaire et renvoie le champ correspondant dans les fichiers de contenu.
3. **Depuis un fichier de contenu** → effectue la recherche inverse, en parcourant les sources du projet à la recherche des sites d'appel de cette clé ou de ce champ.

## Dépannage

| Symptôme                                        | Cause probable                             | Solution                                                                          |
| ----------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------- |
| Rien ne se passe du tout                        | Le serveur ne tourne pas                   | Vérifiez que `@intlayer/lsp` est installé et que votre éditeur le lance           |
| Fonctionne dans l'éditeur, pas dans Claude Code | Plugin installé en cours de session        | Redémarrez Claude Code, les serveurs de langage se chargent au démarrage          |
| Aucune définition trouvée pour une clé          | Dictionnaires non construits               | Exécutez `npx intlayer build`, ou démarrez votre serveur de développement         |
| Toutes les clés signalées comme non déclarées   | Configuration non résolue                  | Vérifiez qu'un `intlayer.config.ts` (ou `.js`) existe à la racine de votre projet |
| Mauvais projet utilisé dans un monorepo         | Configuration par package manquante        | Ajoutez un `intlayer.config.*` à chaque package qui déclare son propre contenu    |
| Le serveur plante au démarrage                  | Version de Node.js trop ancienne           | Nécessite Node.js ^20.19 ou ≥ 22.12                                               |
| Aucun aperçu des valeurs dans Zed               | Les inlay hints sont désactivés par défaut | Passez `inlay_hints.enabled` à `true`                                             |

Dans VS Code, le serveur écrit ses journaux dans **Affichage → Sortie → « Intlayer LSP »**, utile pour confirmer quelle configuration a été résolue et combien de dictionnaires ont été trouvés.

## Questions fréquentes

<FAQ>

<Question title="Le language server Intlayer remplace-t-il celui de TypeScript ?">

Non. Les deux fonctionnent côte à côte sur les mêmes fichiers. TypeScript continue de gérer les types, les erreurs et les imports, tandis qu'`intlayer-lsp` ajoute ce qui dépend de vos dictionnaires : aller d'une clé à son fichier `.content`, trouver les composants qui lisent un champ, prévisualiser les traductions et signaler les clés non déclarées.

</Question>

<Question title="Puis-je utiliser le LSP Intlayer avec des appels `react-i18next` ou `next-intl` ?">

Oui, il reconnaît les appels comme `useTranslation`, `useTranslations` et `getTranslations`. Il les résout par rapport aux dictionnaires Intlayer, votre projet a donc besoin d'une configuration Intlayer et d'un contenu buildé, en général via un [adaptateur de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md). Il n'indexe pas à lui seul une installation i18next ou next-intl autonome.

</Question>

<Question title="Quelle est la différence entre le LSP Intlayer et le serveur MCP ?">

Le LSP sert la navigation dans le code : définitions, références, hover, complétion et diagnostics au curseur. Le [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) donne à un assistant IA des outils à appeler, comme lire la documentation Intlayer ou lancer build et fill. Vous pouvez installer les deux, puisqu'ils répondent à des besoins différents.

</Question>

</FAQ>
