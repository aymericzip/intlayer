# Security policy

## Supported versions

Security fixes are released for the latest major version of Intlayer. Upgrade to the latest version before reporting, as the issue may already be fixed.

| Version | Supported |
| ------- | --------- |
| 9.x     | Yes       |
| < 9.0   | No        |

## Reporting a vulnerability

Please do not report vulnerabilities through public issues, discussions or pull requests.

Report them privately, using either:

- **GitHub private reporting:** [open a draft security advisory](https://github.com/aymericzip/intlayer/security/advisories/new)
- **Email:** [contact@intlayer.org](mailto:contact@intlayer.org)

Include as much of the following as you can:

- the affected package and version (for example `next-intlayer@9.9.6`), or the affected service
- the type of issue and its impact
- steps to reproduce, or a proof of concept
- a suggested fix, if you have one

## What happens next

We confirm receipt, investigate, and keep you informed of progress. Once a fix is released, we publish a GitHub Security Advisory and credit you, unless you prefer to stay anonymous.

Please give us time to release a fix before disclosing the issue publicly.

## Scope

- The packages published from this repository: `intlayer`, `@intlayer/*`, the framework integrations (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) and the plugins
- The CLI, the MCP server, the VS Code and Zed extensions, and the Chrome extension
- The hosted Intlayer Studio and its API
