---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Manage Your Intlayer Studio Account: Password, 2FA and Deletion"
description: "Change your Intlayer Studio name, avatar or password, turn on two-factor authentication, add a passkey, connect GitHub, or delete your account."
keywords:
  - Account
  - Profile
  - Password
  - Two-factor authentication
  - Passkey
  - Delete account
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Manage Your Intlayer Studio Account

All personal settings are on one page.

**Where:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), or click your email at the bottom of the sidebar, then **Go to profile**.

## Table of Contents

<TOC/>

## Change your name or avatar

- **Name**: click **Edit profile**.
- **Avatar**: click the current picture and choose a JPEG, PNG, WebP or GIF file.

<StudioView page="profile" highlight="rename" />

## Change or reset your password

- **You know your password**: click **Change password** on your profile, or open [/auth/password/change](https://studio.intlayer.org/auth/password/change). Check **Sign out of my other devices** to close your other sessions.
- **You have no password yet**, because you signed up with GitHub, Google or another provider: the same page emails you a link to set one.
- **You forgot it**: open [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) and enter your email. If the link has expired, the page offers a new one.

## Turn on two-factor authentication

1. Under **Two-factor authentication**, click **Enable two-factor authentication** and enter your password.
2. Scan the QR code with your authenticator app, or copy the key into it, and enter the 6-digit code.
3. Store the backup codes safely. If you lose your device, click **Use a backup code** when you sign in.

<StudioView page="profile" highlight="two-factor" />

## Add a passkey

Under **Passkeys**, add a passkey to sign in with your fingerprint, your face or a security key instead of a password.

## Connect GitHub, GitLab or another account

Under **Connected accounts**, click **Connect** next to the provider: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn or Microsoft.

To link a repository to a project, see [Connect a Git repository](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md#connect-a-git-repository).

## Use several accounts

Click your email at the bottom of the sidebar, then **Add another account**. The same menu switches between accounts and signs out of each one.

## Delete your account

> [!WARNING]
> This cannot be undone. You are also removed from every organization and project.

Your organizations and projects are not deleted with your account. If you are the only admin of an organization, first [promote another member](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md#change-a-role) or [delete the organization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/organization.md#delete-an-organization). Otherwise nobody can manage it.

1. Open [your profile](https://studio.intlayer.org/profile) and scroll to the danger zone at the bottom.
2. Click **Delete account**.
3. Type your email address, then hold the button to confirm.

<StudioView page="profile" highlight="delete" />

## Useful links

- [Where to find everything in Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/navigation.md)
- [Members and roles](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/members.md)
