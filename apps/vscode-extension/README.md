<p align="center">
  <a href="https://intlayer.org" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer Logo" />
  </a>
</p>

<h1 align="center">
  <strong>Intlayer for VS Code</strong>
</h1>

<h2 align="center">
  <strong>See, find and translate the content of your app without leaving the editor. Works with Intlayer, i18next, next-intl, vue-i18n and more.</strong>
</h2>

<br />

<p align="center">
  <a href="https://intlayer.org/doc/concept/content" rel="">Docs</a> •
  <a href="https://intlayer.org/doc/environment/nextjs" rel="">Next.js</a> •
  <a href="https://intlayer.org/doc/environment/vite-and-react" rel="">React + Vite</a> •
  <a href="https://intlayer.org/doc/concept/studio" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="npm version" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="GitHub Stars" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="monthly downloads" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="license"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="last commit"/>
  </a>
</p>

![The Intlayer tab next to a React component](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

- **Read your content in your code**: the text of each key shows at the end of the line, and hovering a key shows every locale.
- **Jump between code and content**: `Cmd+Click` / `Ctrl+Click` a key to open its declaration, and back.
- **Fix missing translations**: the Intlayer tab lists what is missing, and fills it with AI.
- **Extract hard-coded texts** from React, Vue, Svelte and Angular components.
- **Keep your i18n library**: the same features work on `t('key')` calls. See [Compatible i18n libraries](#compatible-i18n-libraries).

## Get started

1. Install [Intlayer from the Marketplace](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension).
2. Open your project. If it does not use Intlayer yet, run **Intlayer: Initialize Project** from the Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`).
3. Click the Intlayer icon in the Activity Bar.

## Compatible i18n libraries

You do not have to rewrite your code to use the extension. Intlayer has an adapter for each library below: your imports and translation calls stay the same, and Intlayer serves the content.

![Hover and go to definition on a react-i18next key](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

On these calls, you get inline texts, hover previews, go to definition, the **Active File** list and the detection of unused content.

| Library                                                                    | Adapter                   | Calls the extension understands                                                                       |
| -------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://intlayer.org/doc/compatibility/i18next)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://intlayer.org/doc/compatibility/react-i18next)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://intlayer.org/doc/compatibility/next-i18next)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://intlayer.org/doc/compatibility/next-intl)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://intlayer.org/doc/compatibility/next-intl)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://intlayer.org/doc/compatibility/react-intl) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://intlayer.org/doc/compatibility/vue-i18n)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, also in templates                                               |
| [@nuxtjs/i18n](https://intlayer.org/doc/compatibility/nuxtjs-i18n)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://intlayer.org/doc/compatibility/svelte-i18n)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://intlayer.org/doc/compatibility/ngx-translate)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://intlayer.org/doc/compatibility/lingui)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

When you open a project that uses one of these libraries without Intlayer, the extension offers to set up the adapter. Choose **Set up Intlayer** to run `intlayer init`.

## Features

### Navigate between code and content

![Hover a key, open its content file and come back](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

- Hover a key or a field to read its translations.
- `Cmd+Click` (macOS) or `Ctrl+Click` (Windows, Linux) the key of `useIntlayer('hero')` to open its content file.
- Do the same on the `key` of a content file to go back to the components using it.

### Browse your content in the Intlayer tab

![Search a text of the app from the Intlayer tab](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

The Intlayer tab has these sections:

| Section                  | What it shows                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **Projects**             | The Intlayer projects of a monorepo, shown while no project is open. Click one to open it                            |
| **Actions**              | Your Studio account and the Intlayer commands                                                                        |
| **Active File**          | The dictionaries of the open file and the text of each field. Click a field to open it                               |
| **Recently Edited**      | The dictionaries whose content files changed last, with the time of the change                                       |
| **Missing Translations** | The incomplete dictionaries and the locales they lack. Red when the locale is in `requiredLocales`, yellow otherwise |
| **All Dictionaries**     | Every dictionary of the project. Hover a row to preview it, right-click it to pull or push it                        |
| **Not Extracted**        | The components with hard-coded texts                                                                                 |
| **Unused Content**       | The dictionaries your code never uses                                                                                |

In a monorepo, the sections follow the project of the open file, and list only the content files covered by its [`content`](https://intlayer.org/doc/concept/configuration) rules.

Saw a text in your app and want to edit it? Click the magnifying glass of **All Dictionaries** and type the text: the extension opens the field that declares it.

### Extract hard-coded texts

![Extract the texts of a component](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

Click **Extract Content** in the Intlayer tab, or the extract icon at the top right of the editor. The texts move to a content file and the component reads them from there.

To move a single text, use the `Extract` hint at the end of its line. With the [Intlayer Compiler](https://intlayer.org/doc/compiler) enabled, `Ignore` tells it to skip the line.

### Find what is left to extract or remove

![List the components not extracted and the unused content](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

Unfold **Not Extracted** or **Unused Content** to scan the project. Extract a component directly from its row.

### Fill missing translations

![Fill the missing Spanish translations of a content file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

Click the wand of a content file, or of a row in the Intlayer tab. The missing locales are translated with AI and written to the content file.

Filling needs an AI access: log in to [Intlayer Studio](https://intlayer.org/doc/concept/studio) from **Actions**, or set your own provider with **Intlayer: Setup AI Provider**.

### Create a content file

![Create the content file of a component](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

Click the `+` icon at the top right of a component. From the Command Palette, you can also choose the format: TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown or YAML.

### Rename a dictionary key

![Rename a key in the content file and the component](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

Put the cursor on a key and press `F2`. The key changes in its content files and in every component using it.

### Test your translations

![Report of the missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

**Test Translations** builds the dictionaries and opens a report of the missing locales.

### Build your dictionaries

![Edit a text, build it and see it in the component](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

Saving a content file rebuilds it, which updates its types and the texts shown in your components. The build icon at the top right does the same on demand.

### Run any Intlayer command

![The actions of the Intlayer tab](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

**Actions** groups the commands, also available in the Command Palette under `Intlayer:`.

| Group       | Commands                                                                                           |
| ----------- | -------------------------------------------------------------------------------------------------- |
| **Content** | Fill, review, test, build, extract, create a content file                                          |
| **Studio**  | Pull and push dictionaries, push the configuration, connect a Git repository                       |
| **Tools**   | Visual editor, website scan, documentation translation, standalone bundle, environment, upgrade    |
| **Setup**   | Project, packages, AI provider, MCP server, agent skills, language server, lint rules, CI and more |

### Edit your content on the running app

The Intlayer icon with an eye, at the top right of the editor, opens the [visual editor](https://intlayer.org/doc/concept/editor) in a panel beside your code. Select a text in your app to open the field that declares it.

If the editor server is not running, the panel starts it (`intlayer editor start`) and stops it when it closes. Its logs are in the **Intlayer Editor** output channel.

## Environment variables

When `intlayer.config` reads `process.env`, the extension loads the first of these files found in your project:

`.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`

- `<env>` is `development` by default. Change it with **Intlayer: Select Environment**.
- Variables that are already set are not overridden.

## Settings

| Setting                         | Default | Description                                                |
| ------------------------------- | ------- | ---------------------------------------------------------- |
| `intlayer.extractHints.enabled` | `true`  | Shows the `Extract` and `Ignore` hints on hard-coded texts |
| `intlayer.upgradeHints.enabled` | `true`  | Shows the available Intlayer upgrades in `package.json`    |

## Contributing

Contributions are welcome, see [CONTRIBUTING.md](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md). Report a bug or request a feature on [GitHub](https://github.com/aymericzip/intlayer/issues).

## License

MIT
