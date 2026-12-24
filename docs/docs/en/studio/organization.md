---
createdAt: 2026-12-23
updatedAt: 2026-12-23
priority: 6
title: "Manage Your Intlayer Studio Organization: Plan, Billing and SSO"
description: "Change your Intlayer Studio plan, find your invoices, follow AI credits and storage, set up SSO or a custom mailer, and delete an organization."
keywords:
  - Organization
  - Billing
  - Plan
  - Invoices
  - AI credits
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Manage Your Intlayer Studio Organization

An organization groups your members, your projects and your plan. Only organization admins can change its settings.

**Where:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Its sections appear in the sidebar when you open the page.

## Table of Contents

<TOC/>

## Create or switch organization

Open the organization menu in the top bar. Select another organization, or click **Create new organization**. A name such as `my-company` becomes **My Company**.

To rename the current one, open [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Change plan and find invoices

**Where:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Upgrade**: opens the [pricing page](https://studio.intlayer.org/pricing).
- **See billing**: shows your invoices and your payment method. It appears once you have subscribed.
- **Cancel plan**: ends the subscription.

A self-hosted instance has no plan, so this section only shows AI credits.

<StudioView page="organization#plan" highlight="upgrade" />

## Follow AI credits and storage

- [/organization#plan](https://studio.intlayer.org/organization#plan) shows the credits used this month and the storage of the organization.
- [/projects#usage](https://studio.intlayer.org/projects#usage) shows the AI usage per day. Organization admins can switch it from **Project** to **Organization**. See [Follow the usage of a project](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#follow-the-usage-of-a-project).
- **Personal usage** shows the AI provider, model and key of the current project, once it has its own key. A project admin can click the pencil next to **Model** to change it.
- The ring in the top bar shows what is left.

When all credits are used, AI features stop until the monthly reset. To keep going, upgrade your plan or [use your own AI key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#set-up-ai-and-auto-fill).

## Set up SSO

**Where:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Turn on **Enable SSO** and choose the provider type: OIDC or SAML.
2. Enter the email domains of your company. Users with these domains will have to sign in with SSO.
3. Enter the details of your identity provider: issuer URL, client ID and client secret for OIDC, or entity ID, SSO URL and certificate for SAML.
4. Click **Save SSO Configuration**.

## Send emails from your own provider

**Where:** [/organization#email](https://studio.intlayer.org/organization#email)

Turn on **Use a custom mailer** to send invitations and notifications through SMTP or Resend instead of the default Intlayer mailer.

## Delete an organization

> [!WARNING]
> This cannot be undone. The accounts of its members are kept.

1. [Delete every project](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#delete-a-project) of the organization first. An organization that still has projects cannot be deleted.
2. Open [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), click **Delete Organization**, then hold the button to confirm.

<StudioView page="organization#danger-zone" highlight="delete" />

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/navigation.md)
- [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/members.md)
- [Self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md)
