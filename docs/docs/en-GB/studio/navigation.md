---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio Navigation: Where to Find Every Page and Setting"
description: "Find the right Intlayer Studio URL for each task: create an access key, add members, manage dictionaries, switch environment, change plan or delete your account."
keywords:
  - Intlayer Studio
  - Navigation
  - Dashboard
  - Access keys
  - Members
  - Dictionaries
  - Account settings
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio Navigation

The direct URL for each task in [Intlayer Studio](https://studio.intlayer.org).

Self-hosted? Replace `https://studio.intlayer.org` with your URL. The paths are the same.

## Table of Contents

<TOC/>

## Before you start: organization, project, environment

Studio has three levels:

- An **organization** holds the members, the plan and the projects.
- A **project** holds the content, the access keys and the configuration of one application.
- An **environment** (`production`, `staging`…) holds its own version of the content of a project.

Studio URLs do not contain the project name. **Each page shows the organization, project and environment selected in the top bar**: if a link opens the wrong content, check them first.

<StudioView page="overview" highlight="projects" />

## Find a page by task

### Account

| I want to…                         | Go to                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| Sign in                            | [/auth/login](https://studio.intlayer.org/auth/login)                             |
| Create an account                  | [/auth/register](https://studio.intlayer.org/auth/register)                       |
| Reset a forgotten password         | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset)   |
| Change my name, avatar or password | [/profile](https://studio.intlayer.org/profile)                                   |
| Turn on 2FA or add a passkey       | [/profile](https://studio.intlayer.org/profile)                                   |
| Connect GitHub, GitLab or Google   | [/profile](https://studio.intlayer.org/profile), **Connected accounts**           |
| Delete my account                  | [/profile](https://studio.intlayer.org/profile), **Delete account** at the bottom |

See [Manage your account](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/account.md).

### Project

| I want to…                                    | Go to                                                                         |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| Create, open or rename a project              | [/projects](https://studio.intlayer.org/projects)                             |
| Create, refresh or delete an access key       | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Add a member to a project, limit their access | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Change the locales or the application URL     | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Create, migrate or delete an environment      | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Use my own AI key, turn on auto-fill          | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Connect a Git repository, CI or webhooks      | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| See AI usage per day, and storage             | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Delete a project                              | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

See [Manage projects](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md) and [Access keys](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/access_keys.md).

### Organization

| I want to…                               | Go to                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| Rename the organization                  | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Invite or remove a member, change a role | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Change plan, see invoices                | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| See AI credits and storage               | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Set up SSO                               | [/organization#security](https://studio.intlayer.org/organization#security)       |
| Send emails from my own provider         | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Delete the organization                  | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

See [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md) and [Manage your organization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/organization.md).

### Content

| I want to…                                  | Go to                                                   |
| ------------------------------------------- | ------------------------------------------------------- |
| See translation progress                    | [/](https://studio.intlayer.org), the **Overview** page |
| Create, edit or delete a dictionary         | [/dictionary](https://studio.intlayer.org/dictionary)   |
| Open one dictionary                         | `/dictionary/<dictionary-key>`                          |
| Translate several dictionaries side by side | [/translate](https://studio.intlayer.org/translate)     |
| Edit content directly on my site            | [/editor](https://studio.intlayer.org/editor)           |
| Manage collections                          | [/collection](https://studio.intlayer.org/collection)   |
| Manage variants                             | [/variants](https://studio.intlayer.org/variants)       |
| Give the AI instructions with tags          | [/tags](https://studio.intlayer.org/tags)               |
| Set the glossary followed by the AI         | [/glossary](https://studio.intlayer.org/glossary)       |
| Upload images                               | [/assets](https://studio.intlayer.org/assets)           |
| Browse tables and records                   | [/database](https://studio.intlayer.org/database)       |
| Import or export records                    | `/database/<table>`                                     |
| Import or export any other list in JSON     | **Import JSON** and **Export JSON** in its toolbar      |
| Read the schema of a table                  | `/database/<table>/schema`                              |
| Empty or delete a table                     | `/database/<table>/settings`                            |

See [Manage content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/content.md) and [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md).

### Release and measure

| I want to…                        | Go to                                                                       | Guide                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Switch a feature flag             | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/feature_flags.md)                          |
| See or start an A/B test          | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md)                               |
| Create an A/B test                | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md)                               |
| See visitors, pages and locales   | [/analytics](https://studio.intlayer.org/analytics)                         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md)                                  |
| See the goals sent with `track()` | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md)                                  |
| Build a conversion funnel         | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md#funnels)                          |
| Delete the analytics data         | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/analytics.md#delete-the-data)                  |
| Reset the results of an A/B test  | `/experiments/<experiment-key>/setup`                                       | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md#changing-a-running-experiment) |
| Scan my site for i18n SEO issues  | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                             |
| Edit my GitHub repository online  | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                             |

## Move around the interface

### Top bar

- **Organization, project and environment menus**: switch between them, or create an organization or a project. The environment menu opens only if the project has several environments.
- **Application menu**: shown when `auth.applicationURL` lists several URLs. It selects the one that the visual editor, the scanner and the visit link open. Analytics keeps its own domain filter.
- **Search** (`Ctrl + K` or `⌘ K`): opens any page, dictionary, database table or tag, and changes the theme.
- **Usage ring**: AI credits and storage left.
- **AI assistant**: answers questions about your project and can make changes, which you approve first.

Click the info icon next to the title of a page (**About this page**) to see what the page is for and open its guide.

The language and theme of Studio are at the bottom of the page.

<StudioView page="assistant" />

### Sidebar

The sidebar groups pages into **Content**, **Development**, **Insights** and **Settings**.

- Click **Go back to all projects** to leave the current project and see the list. From there, **Go back to all organizations** shows your organizations.
- Click your email at the bottom to open your profile, add another account, or log out.
- Hover a dictionary, tag, table or editor page and open **More actions** to pin or rename it. Drag items to reorder them.
- Open a dictionary, tag, table or database record and click the pin icon (**Pin to sidebar**) to keep it in the sidebar.
- Press `Alt + ←` to collapse the sidebar.

<StudioView page="dictionary" />

### Show a hidden section

Hidden by default:

| Section                                      | How to show it                                                                                                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database, Variants, Feature flags, A/B tests | Shown once declared in your pushed configuration. To show them earlier, click the settings icon (**Visible sections**).                                               |
| Collections, Tags                            | Shown once a dictionary uses them. To show them earlier, use **Visible sections**.                                                                                    |
| Glossary                                     | Always hidden at first. To show it, use **Visible sections**.                                                                                                         |
| Editor                                       | Shown once `editor.enabled` is `true` in your pushed configuration. To show it earlier, use **Visible sections**.                                                     |
| IDE                                          | Shown once a GitHub repository is connected in [/projects#repository](https://studio.intlayer.org/projects#repository). To show it earlier, use **Visible sections**. |
| Assets                                       | Shown once the project has an asset. To upload the first one, use **Visible sections**.                                                                               |
| Scanner                                      | Shown once the application URL of the project is public. A `localhost` URL cannot be scanned.                                                                         |
| Analytics                                    | Shown once `@intlayer/analytics` is enabled in your pushed configuration, or visits are collected. To show it earlier, use **Visible sections**.                      |

**Dictionaries** and **Translate** are shown by default. To hide one, uncheck it in **Visible sections**.

Run `npx intlayer config push` to update these defaults from your `intlayer.config.ts`. You can still check or uncheck any section in **Visible sections**: your browser remembers your choices, until a push changes the defaults.

Your role can also hide a section: Database, Feature flags and A/B tests need the matching read permission.

## Frequently Asked Questions

<FAQ>

<Question title="Why does /projects open the settings of one project instead of the list?">

A project is selected. Click **Go back to all projects** at the top of the sidebar to see the list.

</Question>
<Question title="Why do I land on the project or organization page when I open a link?">

The page needs a project, and none is selected. Select an organization, then a project, and open the link again.

</Question>
<Question title="Why is a button disabled or a section missing?">

Your role does not allow the action. Deleting a project, for example, is only shown to project admins. See [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md).

</Question>

</FAQ>
