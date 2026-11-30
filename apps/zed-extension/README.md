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

Zed sends go-to-definition and find references to the first server in `language_servers`, so list `intlayer-lsp` first:

```json
{
  "languages": {
    "TSX": { "language_servers": ["intlayer-lsp", "..."] }
  }
}
```

To run another build of the server, such as a local checkout, set `lsp.intlayer-lsp.binary` with an absolute path. `arguments` defaults to `["--stdio"]`:

```json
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

See the [Intlayer LSP documentation](https://intlayer.org/doc/lsp) for configuration details.
