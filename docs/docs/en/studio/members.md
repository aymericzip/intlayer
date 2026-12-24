---
createdAt: 2026-12-23
updatedAt: 2026-12-24
priority: 6
title: "Members and Roles: Invite Your Team to Intlayer Studio"
description: "Invite members to your Intlayer Studio organization, add them to a project, choose their role and limit their access to some environments or locales."
keywords:
  - Members
  - Roles
  - Permissions
  - Team
  - Invite
  - Reviewer
  - Translator access
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Members and Roles in Intlayer Studio

Members are managed at two levels. You first invite a person to the **organization**, then add them to each **project** they work on.

| Level        | Where                                                                     |
| ------------ | ------------------------------------------------------------------------- |
| Organization | [/organization#members](https://studio.intlayer.org/organization#members) |
| Project      | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Table of Contents

<TOC/>

## Invite someone

<Steps>
<Step number={1} title="Invite them to the organization">

Open [Organization > Members](https://studio.intlayer.org/organization#members), enter their email under **Invite a member**, choose a role and click **Invite**. They receive an email. If they have no account yet, one is created for that address.

Only organization admins can invite. The number of members depends on your [plan](https://studio.intlayer.org/pricing).

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Add them to the project">

Select the project, open [Projects > Members](https://studio.intlayer.org/projects#members), pick the person under **Add a member**, choose a role and click **Add**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Organization roles

| Role       | Can                                                                   |
| ---------- | --------------------------------------------------------------------- |
| **Admin**  | Manage members, roles, billing, SSO and every project                 |
| **Member** | Belong to the organization and work on the projects they are added to |

## Project roles

| Role         | Can                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| **Admin**    | Manage the settings, members, access keys and all the content of the project, dictionaries included           |
| **Member**   | Read dictionaries and analytics, manage tags, switch feature flags, run experiments and edit database records |
| **Reviewer** | Read the content and the analytics, and edit the translations of database records, not their source locale    |

> Only project admins can create, edit or delete dictionaries.

## Change a role

Open the members list of the organization or the project and pick another role in the **Role** column. The change is saved right away.

You can also click the avatar of a member in the header of the organization or project page. Their profile opens, and admins can change the role or remove the member from there.

An organization and a project always keep at least one admin. To step down as the last admin, promote someone else first.

<StudioView page="projects#members" highlight="role" />

## Limit a member to some environments or locales

This suits a person who only works on the French version of your records, or a contractor who must not touch production.

1. Open [Projects > Members](https://studio.intlayer.org/projects#members).
2. Click **Configure access** on the row of the member. Project admins always have full access, so the button is not shown for them.
3. Select **Restrict to specific environments** or **Restrict to specific locales**, and check the ones they can use.
4. Click **Save**.

## Remove a member

- **From a project**: click **Remove member** in [Projects > Members](https://studio.intlayer.org/projects#members). They stay in the organization.
- **From the organization**: click **Remove member** in [Organization > Members](https://studio.intlayer.org/organization#members), then hold the button to confirm.
- **From a profile**: click the avatar of the member in the header of the page, then hold **Remove member**. This removes them from the project or the organization you are viewing.

Access keys belong to the project, not to the person. If the member knew a client secret, [refresh the key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md#refresh-a-key).

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/navigation.md)
- [Access keys](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md)
- [Set up SSO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/organization.md#set-up-sso)
