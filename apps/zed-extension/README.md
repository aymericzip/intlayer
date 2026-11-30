# Intlayer for Zed

Zed extension that runs the [`@intlayer/lsp`](https://www.npmjs.com/package/@intlayer/lsp) language server.

## Install

Install **Intlayer** from the Zed Extensions page. For local development, run `zed: install dev extension` and select this folder.

## Use

The server attaches to TypeScript, TSX, JavaScript, JSX, Vue.js, Astro and Svelte files. Build your dictionaries first so the server has something to resolve:

```bash
npx intlayer build
```

You then get go-to-definition, find references, hover and completion for dictionary keys and fields.

See the [Intlayer LSP documentation](https://intlayer.org/doc/lsp) for configuration details.
