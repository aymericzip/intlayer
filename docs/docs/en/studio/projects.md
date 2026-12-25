---
createdAt: 2026-12-23
updatedAt: 2026-12-24
priority: 6
title: "Manage Intlayer Studio Projects: Environments, Git and Settings"
description: "Create an Intlayer Studio project, change its locales and application URL, add environments, connect a Git repository, set up AI and delete the project."
keywords:
  - Project
  - Environments
  - Git repository
  - Configuration
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Manage Projects in Intlayer Studio

A project holds the content, access keys and configuration of one application.

Create one project per application, so that its analytics, feature flags and access keys stay separate. Projects can [share dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md#projectids-string).

**Where:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). The page shows the settings of the selected project, or the list of projects if none is selected. The sections of the settings appear in the sidebar when you open the page. Click **Go back to all projects** in the sidebar to return to the list.

## Table of Contents

<TOC/>

## Find a project

Search the list by name, then click a project to open it. To switch from another page, open the project menu in the top bar.

The logo next to a name is the framework of the project. For TanStack Start, it is the UI library: React or Solid. Studio detects it, and takes the screenshot of the project, when the application URL is set or changed. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/configuration.md) reads it from your `package.json` instead. Until then, Studio shows the first letter of the name.

## Create a project

Click **Create project** in the list, or open the project menu in the top bar and click **Create new project**. Then either:

- **Import a Git repository**: Studio finds your `intlayer.config` and creates the project from it.
- **Start with an empty project**: enter a name.

A repository-style name becomes a readable one: `intlayer-vite-react-template` creates **Intlayer Vite React Template**. To rename the project, open [/projects#general](https://studio.intlayer.org/projects#general).

The number of projects depends on your [plan](https://studio.intlayer.org/pricing). Next, [create an access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md) to connect your application.

## Change the configuration

**Where:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

This section shows the locales, the application URLs and the AI settings of the project. Update them in one of these ways:

- Push them from your code with [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/configuration.md).
- As a project admin, use the buttons of the section: **Edit configuration**, **Upload configuration file** or **Import from repository**. They appear once the project has a configuration.

<StudioView page="projects#configuration" highlight="locales" />

The [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/content.md#edit-content-on-your-site) needs the application URL.

## Use environments

**Where:** [/projects#general](https://studio.intlayer.org/projects#general), under **Environments**

Each environment has its own content. `production` always exists and cannot be deleted. Only project admins can create, migrate or delete an environment.

- **Create**: click **Add environment**, enter a name such as `staging`, then click **Create**.
- **Switch**: select it in the list, or use the environment menu in the top bar.
- **Set its URL**: click the pencil icon and enter where the app runs, for example `https://my-app-staging.vercel.app`. Analytics, the visual editor and the browser requests using the public key then work on that domain. Without a URL, the environment uses the one of the project.
- **Copy content**: click **Migrate**, choose the source and the target, then what to copy. **Fill missing only** keeps the existing content of the target, **Overwrite all** replaces it.
- **Delete**: click the trash icon, then hold the button to confirm. The content and settings of the environment are lost.

In the CLI, `--env staging` loads `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` saves the configuration on the environment, including `auth.applicationURL`. The settings of the project do not change.

<StudioView page="projects#general" highlight="environments" />

## Set up AI and auto-fill

**Where:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **Use OpenRouter**: run the AI features on your own OpenRouter key and model. They stop using the AI credits of your plan.
- **Auto-fill on push**: translate missing content automatically when a dictionary changes.

<StudioView page="projects#ai" highlight="auto-fill" />

See [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md) to translate from your codebase.

## Connect a Git repository

**Where:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio supports GitHub, GitLab (self-hosted included), Bitbucket, Codeberg and Gitee. Click a provider: if your account is not connected yet, its authorization page opens right away. Then select the repository. If it contains a single Intlayer configuration file, Studio uses it without asking.

Once the repository is connected, a dialog suggests creating an [access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md) if the project has none.

You can also:

- **Change the branch**: edit **Branch** in the connected repository, then click **Save**. The branch must contain the configuration file.
- **Commit Studio edits to the repository**: when a dictionary with the `hybrid` location is edited in Studio, its `.content` file is updated and committed.
- **Use component code as translation context**: when Studio translates a dictionary extracted by the [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md), the source of its component is read from the repository and sent to the AI, so it knows where each text is displayed. CSS classes are removed and detected secrets are redacted. On by default.
- **Configure CI**: check whether the repository has a CI workflow, and add one that builds your application when content changes.
- **Add Webhook**: call Vercel, Netlify or your own pipeline when content changes.

<StudioView page="projects#repository" highlight="provider" />

See [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/CI_CD.md).

## Follow the usage of a project

**Where:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **AI usage**: credits, tokens and requests of the last 7, 30 or 90 days, day by day. Calls on your own AI key count in the tokens, not in the credits.
- **Features**, **Models** and **Access keys** split this usage. Members only see the access keys they created.
- **Members** shows the usage of each member, to admins only.
- **Storage**: size of the database tables and assets of the project, and what is left on the plan of the organization. A self-hosted instance has no storage limit, so it is hidden.

Organization admins can switch from **Project** to **Organization** to see every project together.

<StudioView page="projects#usage" />

## Delete a project

> [!WARNING]
> This cannot be undone. Everything in the project is deleted, in every environment: dictionaries, tags, assets and their files, database tables, feature flags, experiments, analytics, access keys and settings.

Only project admins see this section.

1. Open [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) and click **Delete Project**.
2. Check the list of what is deleted with the project.
3. Type the project name, or copy it with the button and paste it.
4. Hold **Delete** to confirm.

A dictionary shared with other projects is kept. It is only removed from this one. The accounts of the project members are kept too.

<StudioView page="projects#danger-zone" highlight="delete" />

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/navigation.md)
- [Access keys](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md)
- [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/members.md)
- [Configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
