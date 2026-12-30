---
createdAt: 2025-06-07
updatedAt: 2026-12-30
priority: 6
title: "Intlayer MCP Server for AI Assistants"
description: "Connect the Intlayer MCP server to Cursor, VS Code or Claude Desktop so your AI assistant can read the docs and help set up Intlayer."
keywords:
  - MCP Server
  - Server Management
  - Optimization
  - Intlayer
  - Documentation
  - Setup
  - Features
slugs:
  - doc
  - mcp-server
history:
  - version: 10.0.0
    date: 2026-12-30
    changes: "List the Studio tools only once connected to Intlayer Studio. Add platform admin tools, two-week sessions with a chosen access, and work on several projects at once"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Add session login, access key and configuration push tools"
  - version: 9.7.3
    date: 2026-11-10
    changes: "Add analytics tools and access key authentication on the remote server"
  - version: 9.3.3
    date: 2026-08-21
    changes: "Group the platform setup sections into tabs"
  - version: 5.5.12
    date: 2025-07-11
    changes: "Add set up of ChatGPT. Add set up of Claude Desktop. Add Streamable HTTP transport and distant server"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Intlayer MCP Server

The **Intlayer MCP (Model Context Protocol) Server** provides AI-powered IDE assistance for Intlayer.

## Setup via Intlayer CLI (recommended)

This CLI command configures the MCP server in your project.

```bash packageManager="npm"
npx intlayer init mcp
```

```bash packageManager="yarn"
yarn intlayer init mcp
```

```bash packageManager="pnpm"
pnpm intlayer init mcp
```

```bash packageManager="bun"
bun x intlayer init mcp
```

This command will:

1. Ask you which platform you are using (Cursor, VS Code, Claude Code, etc.).
2. Ask you which transport you want (Local server (stdio) or Remote server (Streamable HTTP)).
3. Update your configuration file (e.g. `.cursor/mcp.json`, `.vscode/mcp.json`, or `.mcp.json` for Claude Code).

## Where can I use it?

- On modern developer environments like **Cursor**, **VS Code**, and any IDE supporting the MCP protocol.
- On your favorite AI assistant like **Claude Desktop**, **Gemini**, **ChatGPT**, etc.

## Why Use the Intlayer MCP Server?

By enabling the Intlayer MCP Server in your IDE, you unlock:

- **Context-Aware Documentation**
  The server exposes the Intlayer documentation, to speed up your setup, migrations, etc.
  Code suggestions, command options and explanations stay up to date.

- **Smart CLI Integration**
  Your assistant can run Intlayer CLI commands from your IDE, like `intlayer dictionaries build` to update your dictionaries, or `intlayer dictionaries fill` to fill missing translations.

  > View the full list of commands and options in the [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- **Studio and Analytics Access**
  Once signed in, your assistant can set up your Intlayer Studio project, manage its dictionaries and analyze its audience: traffic per locale and page, content exposure, conversions and A/B tests.

## Local server (stdio) vs Remote server (Streamable HTTP)

The MCP server can be used in two ways:

- Local server (stdio)
- Remote server (Streamable HTTP)

### Local server (stdio) (recommended)

An npm package installed on your machine, in your IDE (VS Code, Cursor) or local assistant app (ChatGPT, Claude Desktop), etc.

It is the recommended option: it includes every feature, CLI tools included.

### Remote server (Streamable HTTP)

Intlayer hosts it at https://mcp.intlayer.org, using the Streamable HTTP transport. It is public, free and needs no authentication.

It has no CLI tools, AI autocompletion, etc. Without credentials, only the documentation tools work. Send an access key to also use Studio and analytics tools, see [Analytics tools](#analytics-tools).

> Because of hosting costs, we cannot guarantee availability, and we limit simultaneous connections. For the most reliable experience, use the local server (stdio).

## Setup via Intlayer VS Code extension

1. Open the Command Palette (Ctrl+Shift+P or Cmd+Shift+P).
2. Type `Intlayer: Setup MCP`
3. Pick the platform you use (e.g. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Pick the MCP to install (stdio, Streamable HTTP)
5. Press Enter.

## Manual setup

<Tabs defaultTab="cursor">
  <Tab label="Cursor" value="cursor">

### Setup in Cursor

Follow the [official documentation](https://docs.cursor.com/context/mcp) to configure the MCP server in Cursor.

In your project root, add the following `.cursor/mcp.json` configuration file:

#### Local server (stdio) (recommended)

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Remote server (Streamable HTTP)

Point your MCP client to the hosted service:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

With `@latest`, `npx` resolves the latest published version on each start, instead of reusing its cached copy.

  </Tab>
  <Tab label="VS Code" value="vscode">

### Setup in VS Code

Follow the [official documentation](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) to configure the MCP server in VS Code.

Configure the server in your workspace or user settings.

#### Local server (stdio) (recommended)

Create a `.vscode/mcp.json` file in your project root:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Remote server (Streamable HTTP)

Point your MCP client to the hosted service:

```json fileName=".vscode/mcp.json"
{
  "servers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="ChatGPT" value="chatgpt">

### Set Up in ChatGPT

#### Remote server (Streamable HTTP)

Follow the [official documentation](https://platform.openai.com/docs/mcp#test-and-connect-your-mcp-server) to configure the MCP server in ChatGPT.

1. Go to the [prompt dashboard](https://platform.openai.com/prompts)
2. Click on `+ Create`
3. Click on `Tools (Create or +)`
4. Select `MCP Server`
5. Click on `Add new`
6. Fill the following fields:
   - URL: `https://mcp.intlayer.org`
   - Label: `Intlayer MCP Server`
   - Name: `intlayer-mcp-server`
   - Authentication: `None`

7. Click on `Save`

  </Tab>
  <Tab label="Claude Desktop" value="claude-desktop">

### Set Up in Claude Desktop

Follow the [official documentation](https://modelcontextprotocol.io/quickstart/user#2-add-the-filesystem-mcp-server) to configure the MCP server in Claude Desktop.

Path of the config file:

- macOS: `~/Library/Application\ Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

#### Local server (stdio) (recommended)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"]
    }
  }
}
```

#### Remote server (Streamable HTTP)

```json fileName="claude_desktop_config.json"
{
  "mcpServers": {
    "intlayer-sse": {
      "command": "npx",
      "args": ["-y", "mcp-remote@latest", "https://mcp.intlayer.org"]
    }
  }
}
```

  </Tab>
  <Tab label="Claude Code (CLI)" value="claude-code">

### Set Up in Claude Code (CLI)

Follow the [official documentation](https://modelcontextprotocol.io/quickstart/user) to configure the MCP server in Claude Code.

#### Local server (stdio) (recommended)

To connect the Intlayer MCP server to Claude Code using stdio:

```bash
claude mcp add intlayer -- npx -y @intlayer/mcp@latest
```

#### Remote server (Streamable HTTP)

To connect the Intlayer MCP server to Claude Code using Streamable HTTP:

```bash
claude mcp add intlayer https://mcp.intlayer.org -t http
```

  </Tab>
</Tabs>

## Using the MCP Server via CLI

Run the server from the command line to test, debug or integrate it with other tools.

```bash
# Install globally
npm install -g @intlayer/mcp

# Or use directly with npx (recommended)
npx @intlayer/mcp
```

## Set up Intlayer Studio from your assistant

On the local server, your assistant can sign in as you and connect your application to Intlayer Studio. Ask for example:

> Sign me in to Intlayer Studio, create a project for this application, connect it, then push its configuration and content.

| Tool                                             | Use it for                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `intlayer-login`                                 | Sign in through the browser. The session lasts two weeks and is shared with the CLI |
| `intlayer-session-get`                           | Show the signed-in user and the selected organization, project and environment      |
| `intlayer-organization-select`                   | Work in another organization                                                        |
| `intlayer-cms-project-create`, `-select`         | Create or select the project                                                        |
| `intlayer-cms-environment-create`, `-select`     | Create or select an environment                                                     |
| `intlayer-access-key-create`, `-list`, `-delete` | Manage the access keys of the project                                               |
| `intlayer-config-push`                           | Publish the local configuration: locales, editor, feature flags                     |
| `intlayer-push`                                  | Publish the local content                                                           |
| `intlayer-logout`                                | Revoke the session and remove it from your machine                                  |

`intlayer-access-key-create` writes `INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET` to the environment file of your application, adds that file to `.gitignore` and enables the credentials in `intlayer.config`. The secret is not shown in the conversation. By default the key can read and write content, configuration and feature flags, but not delete them.

The organization, project and environment selected this way only apply to the session: your dashboard does not change. The CLI shares the session, so `intlayer push` uses the environment selected last. Pass `--env production` to go back to production.

### Choose what the session reaches

When you sign in, Studio asks what the session can access:

- **This project**: only the selected project.
- **Organization**: every project you can open in the selected organization.
- **Whole account**: every organization and project you can open. The platform admin tools need it.

Within that access, the session has the same rights as your account, except deleting projects and organizations. A session limited to an organization or a project cannot manage your account either.

### Work on several projects

Sign in with access to the organization or the whole account. Your assistant can then pass a `projectId`, and an `environmentId` if needed, to each Studio tool. The selected project does not change, so several assistants can work on different projects with the same session. Ask for example:

> Compare the missing translations of my website and my mobile app projects.

`intlayer-push`, `intlayer-pull` and `intlayer-config-push` use the session or the access key of the local application instead.

An access key opens a single project. To use several keys, list them as `clientId:clientSecret`, separated by commas, in the `INTLAYER_ACCESS_KEYS` environment variable of the local server:

```json fileName=".mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_ACCESS_KEYS": "<client-id-1>:<client-secret-1>,<client-id-2>:<client-secret-2>"
      }
    }
  }
}
```

The server picks the key matching the `projectId`, and `intlayer-session-get` lists the project of each key. A session comes before the access keys: sign out to use them. On the remote server, send the same list in the `x-intlayer-access-keys` header.

> Do not commit a file holding access keys.

### Which tools are listed

To keep the context of your assistant small, the server only lists the tools it can use:

- **Not connected to Studio**: documentation, local CLI tools, and `intlayer-login` on the local server.
- **Connected** with a session or an access key: content, projects, access keys, analytics, database, feature flags, `intlayer-push` and `intlayer-pull` as well.

The list updates after you sign in or out. If your client does not show the new tools, reconnect the MCP server.

On the remote server, `intlayer-login` is not available. Send the session token as an `Authorization: Bearer <session-token>` header, or use an access key. `intlayer-access-key-create` then returns the secret in the conversation.

## Platform admin tools

These tools are for the admins of the platform, for example on a self-hosted instance. They are only listed on the local server, once an admin has signed in with `intlayer-login`. The access key of an admin also works when it has the `user:admin` permission.

| Tool                                  | Use it for                                                                       |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `intlayer-admin-users-list`           | List the accounts, latest sign-ups first                                         |
| `intlayer-admin-user-deletion-impact` | See the sessions, workspaces and projects removed with an account                |
| `intlayer-admin-user-sessions-revoke` | Sign an account out of every browser and CLI                                     |
| `intlayer-admin-user-delete`          | Delete an account, its sessions and the workspaces nobody else uses, permanently |

Closing sessions and deleting an account need the email of the account and a reason. The server records them with the admin who asked. Your own account, other admins and accounts with an active subscription cannot be deleted this way.

## Analytics tools

The server answers questions such as "which locales grew this month?", "which pages do French visitors land on?" or "why did conversions drop last week?" using the analytics collected by your Intlayer Studio project.

| Tool                                     | Use it for                                                                                    |
| ---------------------------------------- | --------------------------------------------------------------------------------------------- |
| `intlayer-analytics-get-schema`          | List the available dimensions and metrics, data retention, locales and A/B experiments        |
| `intlayer-analytics-run-report`          | Page views, visitors, landing pages, content exposure and conversions by date, locale, page…  |
| `intlayer-analytics-run-realtime-report` | Activity of the last 60 minutes                                                               |
| `intlayer-analytics-list-annotations`    | Dated events explaining a change: content edits, repository commits, new locales, experiments |
| `intlayer-analytics-page-flow`           | Navigation paths from a page                                                                  |

Reports only contain aggregated, anonymous data. All dates are in UTC.

### Funnels

A funnel follows the visits through ordered steps, each reached by a page or a `track()` goal.

| Tool                      | Use it for                                                              |
| ------------------------- | ----------------------------------------------------------------------- |
| `intlayer-funnel-list`    | List the saved funnels and their steps                                  |
| `intlayer-funnel-targets` | List the pages and `track()` goals a step can use                       |
| `intlayer-funnel-report`  | Conversion, median time and exits of each step, by language and country |
| `intlayer-funnel-create`  | Save a funnel, shown in the **Analytics** page of the dashboard         |
| `intlayer-funnel-update`  | Rename a funnel or replace its steps                                    |
| `intlayer-funnel-delete`  | Delete a saved funnel                                                   |

Creating, updating and deleting a funnel needs the **ANALYTICS : WRITE** right.

### Authentication

On the local server, sign in with `intlayer-login`. For lasting access, create an access key in the dashboard of your project (**Project settings > Access keys**) and enable the **ANALYTICS : READ** right. Keep only the rights your assistant needs.

<Tabs>
  <Tab label="Local server (stdio)" value="local-server">

Set the credentials as environment variables of the server:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "command": "npx",
      "args": ["-y", "@intlayer/mcp@latest"],
      "env": {
        "INTLAYER_CLIENT_ID": "<your-client-id>",
        "INTLAYER_CLIENT_SECRET": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
  <Tab label="Remote server (Streamable HTTP)" value="remote-server">

Send the credentials as headers:

```json fileName=".cursor/mcp.json"
{
  "mcpServers": {
    "intlayer": {
      "url": "https://mcp.intlayer.org",
      "headers": {
        "x-intlayer-client-id": "<your-client-id>",
        "x-intlayer-client-secret": "<your-client-secret>"
      }
    }
  }
}
```

  </Tab>
</Tabs>

> Avoid pasting your client secret in the chat: it would be stored in the conversation history.

## Frequently Asked Questions

<FAQ>

<Question title="Do I need an Intlayer account to use the MCP server?">

No for the basics. Without signing in, you can search the documentation, and the local server also runs CLI tools such as build and content test. Studio and analytics tools need `intlayer-login` or an access key. Translating with `intlayer-fill` needs AI access, either your own provider API key or an Intlayer account.

</Question>

<Question title="Can my AI assistant translate my app through the Intlayer MCP server?">

Yes, on the local server. The `intlayer-fill` tool translates missing content, and you can restrict it by dictionary key, file, output locale or git changes. It writes to your content files, so review the diff afterwards. Ask the assistant to run `intlayer-content-test` to see what is still missing. See the [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md).

</Question>

<Question title="What is the difference between the Intlayer MCP server and Agent Skills?">

The MCP server is a running process that exposes tools your assistant can call: documentation lookup, CLI commands and Studio actions. [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/agent_skills.md) are instruction files copied into your project that explain how to write Intlayer code for your framework. They work well together.

</Question>

</FAQ>
