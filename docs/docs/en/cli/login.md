---
createdAt: 2025-12-16
updatedAt: 2026-12-30
priority: 5
title: "intlayer login: Authenticate with Studio"
description: Learn how to use the Intlayer CLI login command to authenticate with Intlayer Studio and obtain access credentials.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI Login Command

## Description

The `login` command authenticates the CLI with Intlayer Studio. It opens your default browser, where you either generate a session token valid for two weeks or pick an access key (Client ID and Client Secret).

## Usage

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

or

```bash
intlayer login [options]
```

## Options

### `--studio-url <url>`

Specify the URL of Intlayer Studio to connect to for authentication.

- **Type**: `string`
- **Default**: The value configured in `studio.url` or `https://studio.intlayer.org`
- **Example**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Configuration Options

You can also use common configuration options:

- `--env-file <path>`: Path to the environment file
- `-e, --env <env>`: Execution environment
- `--base-dir <dir>`: Base directory of the project
- `--verbose`: Enable detailed output (default: true)
- `--prefix <prefix>`: Prefix for logs

## How It Works

1. **Local Server Start**: The command starts a local HTTP server on a random port to receive credentials from Studio
2. **Browser Opening**: The command automatically opens your default browser to the Studio login URL
3. **Authentication**: Sign in with your Intlayer account, pick your organization and project, then choose an access key or a session token. The token can be limited to the project or to the organization
4. **Credentials Reception**: The local server receives your choice from Studio. A session token is saved in `.intlayer/tmp/cli-session.json` until it expires
5. **Instructions**: With an access key, the terminal and the browser page show what to add to your project

## Output

With a session token, the command prints its expiry date. With an access key, it displays:

1. **The received credentials** (Client ID and Client Secret)
2. **Instructions for the `.env` file**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Instructions for the Intlayer configuration file**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Keeping the access key safe

An **access key** is a `clientId` / `clientSecret` pair that every credentialed command (`push`, `pull`, `fill`, `configuration push`, `live`, …) uses to authenticate. You create or pick one during `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` is a server-side credential.** It grants full project-scoped API access, reading and writing your dictionaries, your project and your organization. Keep it in `.env` (git-ignored) or your CI secret store, and never inline it in the configuration file.

Intlayer enforces this rather than only documenting it:

- `clientSecret` is **stripped from the configuration your bundler inlines**, so it cannot reach a browser bundle whatever framework integration you use. It is only ever read server-side, at runtime, from the environment.
- `clientId` is different: it is the **public** project key, safe to ship, and used by [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/analytics.md#configuration) to obtain a short-lived, ingest-only token.

Commenting `clientId` out is enough to disable every credentialed behaviour (remote dictionary fetching, Studio access, analytics) even when the environment variables are still defined.

For CI pipelines, prefer the `--ci` flag, which injects the credentials for the duration of a single run instead of persisting them.

## Manual Configuration

If the browser doesn't open automatically, you can manually visit the URL displayed in the terminal.

## Examples

### Login with Custom Studio URL

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Login with Specific Environment File

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Login in Verbose Mode

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Troubleshooting

### Browser Doesn't Open

If the browser doesn't open automatically, copy the URL displayed in the terminal and open it manually in your browser.

### Connection Issues

If you encounter connection issues, verify:

1. That the Studio URL is correct
2. That your internet connection is working properly
3. That there are no firewalls blocking the connection

### Credentials Not Received

If credentials are not received:

1. Make sure you completed the authentication process in the browser
2. Verify that the local port is not blocked
3. Try the command again

## Next Steps

After completing the login:

1. Add the credentials to your `.env` file
2. Configure your `intlayer.config.*` file with the credentials
3. Use CLI commands to manage your dictionaries:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md)

## See Also

- [CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)
- [Intlayer Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)
