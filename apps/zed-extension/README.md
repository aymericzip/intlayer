# Intlayer for Zed

Zed extension for [Intlayer](https://intlayer.org). It runs two servers, both installed from npm and started with Zed's own Node.js:

- [`@intlayer/lsp`](https://www.npmjs.com/package/@intlayer/lsp): go-to-definition, find references, hover, completion, diagnostics and value hints for dictionary keys and fields.
- [`@intlayer/mcp`](https://www.npmjs.com/package/@intlayer/mcp): Intlayer docs and CLI tools for the Agent Panel.

## Install

Install **Intlayer** from the Zed Extensions page. For local development, run `zed: install dev extension` and select this folder (requires Rust via rustup with the `wasm32-wasip2` target).

## Use

The language server attaches to TypeScript, TSX, JavaScript, JSX, Vue.js, Svelte and Astro files, next to Zed's other language servers. Build your dictionaries so it has something to resolve:

```bash
npx intlayer build
```

- `F12` on `useIntlayer("key")` or on a field opens its declaration. In a content file, it lists the components using the key or field.
- Inlay hints show each field's value in the default locale. Zed turns inlay hints off by default: set `"inlay_hints": { "enabled": true }`.
- The **intlayer** MCP server appears in the Agent Panel settings, where it can be turned on.

## Settings

To run another build of the language server, such as a local checkout, give an absolute command. `arguments` defaults to `["--stdio"]`:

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

See the [Intlayer LSP documentation](https://intlayer.org/doc/lsp) for more.
