---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Access Keys: Create and Manage Intlayer Studio Credentials"
description: "Create an Intlayer Studio access key, get your client ID and client secret, choose its permissions, then refresh or delete it."
keywords:
  - Access key
  - Client ID
  - Client secret
  - API key
  - Permissions
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio Access Keys

An access key is a **client ID** and a **client secret** that connect your application, the CLI or your CI to a Studio project.

**Where:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), with the project selected.

## Table of Contents

<TOC/>

## Create an access key

> Fastest: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/login.md) opens Studio and gives you the credentials.

By hand:

<Steps>
<Step number={1} title="Open the access keys">

Select your project, then open [Projects > Access keys](https://studio.intlayer.org/projects#access-keys) and click **Create access key**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Name it and set its limits">

- **Name**: one key per use (`local`, `ci`, `production`) makes a leak easier to handle.
- **Expires at**: from 1 day to 3 years, a custom date, or no expiration.
- **Rights**: see [Choose the rights](#choose-the-rights).
- **Environment scope** and **Locale scope**: limit the key to some environments or locales. Each appears only if the project has several of them. A key limited to some locales [cannot write dictionaries](#choose-the-rights).
- **Allowed IP addresses** (optional): see [Restrict the IP addresses](#restrict-the-ip-addresses).

</Step>
<Step number={3} title="Copy the credentials">

Copy the client ID and the client secret into your `.env` file:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Reference them in your configuration">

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

</Step>
</Steps>

> [!WARNING]
> The client secret can give write access to your content. Keep it on the server, never commit it and never expose it to the browser.

## Choose the rights

You can only give a key the rights you have yourself.

A key limited to some locales can read dictionaries and the glossary but not write them, because `intlayer push` sends every locale at once. This also applies to the keys of a member who is limited to some locales.

| Category    | Right             | Checked by default     | Needed to                                                                                                                                   |
| ----------- | ----------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Content     | **Dictionaries**  | Yes                    | Push and pull dictionaries                                                                                                                  |
| Content     | **Glossary**      | No                     | Read or write the [glossary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/content.md#set-the-glossary) with the API |
| Database    | **Tables**        | No                     | Read or push the tables of [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_database.md)          |
| Database    | **Records**       | No                     | Read or write records                                                                                                                       |
| Development | **Feature flags** | **Read** and **Write** | Read and push [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md)                               |
| Insights    | **Analytics**     | No                     | Read analytics, with the [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md) for example              |
| Settings    | **Project**       | Yes                    | Push your configuration                                                                                                                     |

The **Database**, **Development** and **Insights** categories follow the sidebar: if the section is hidden there, click **See more options** to display its rights. The rights already checked in a hidden category are listed under the button.

## Restrict the IP addresses

This limit is optional: by default, a key works from every address. To set it, in **Allowed IP addresses**, enter one IPv4 or IPv6 address, or one CIDR range, per line:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Requests from any other address are refused with the error `ACCESS_KEY_IP_NOT_ALLOWED`, even with a valid secret.

- Use it for clients with a fixed outgoing address, such as a production server. Most CI runners and home connections change address.
- If your server also has an IPv6 address, add it too.
- The addresses are set when the key is created. To change them, create a new key.
- The hosted MCP server calls Studio from its own address, so a restricted key does not work with it.

## Who can use a key

A key acts as the member who created it. Only that member can see its client secret, refresh it or delete it. Other project members, admins included, see its name, rights and a masked secret.

## Refresh a key

Click **Refresh** on the key to generate a new client secret. The old secret and the sessions opened with it stop working right away, so update every place that uses it. The client ID does not change.

<StudioView page="projects#access-keys" highlight="refresh" />

## Delete a key

Click **Delete** on the key, then hold the button to confirm. This cannot be undone: applications using it lose access to Studio.

## Frequently Asked Questions

<FAQ>

<Question title="Why is the client secret hidden behind asterisks?">

Another member created the key, or you do not have write access to the project. Only the creator of a key sees its full secret. Create your own key instead.

</Question>
<Question title="Why is Create access key disabled?">

You need write access to the project. Ask a project admin to change your role in [Projects > Members](https://studio.intlayer.org/projects#members).

</Question>
<Question title="Why does intlayer push fail with a permission error?">

The key may be limited to some locales, or belong to a member who is. Create a key without a locale limit, from an account that has access to every locale.

</Question>
<Question title="Why do I get ACCESS_KEY_IP_NOT_ALLOWED?">

The key is limited to some IP addresses and your request comes from another one. Check the outgoing address of your server, then create a key that allows it.

</Question>
<Question title="My secret leaked. What should I do?">

Refresh the key, or delete it if nothing uses it anymore, then update your environment variables.

</Question>

</FAQ>

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/navigation.md)
- [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/login.md)
- [Auth configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#auth-configuration)
