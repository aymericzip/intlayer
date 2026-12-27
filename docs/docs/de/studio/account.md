---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer-Studio-Konto verwalten: Passwort, 2FA und Löschen"
description: "Ändern Sie Name, Avatar oder Passwort in Intlayer Studio, aktivieren Sie die Zwei-Faktor-Authentifizierung, fügen Sie einen Passkey hinzu, verbinden Sie GitHub oder löschen Sie Ihr Konto."
keywords:
  - Konto
  - Profil
  - Passwort
  - Zwei-Faktor-Authentifizierung
  - Passkey
  - Konto löschen
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Ihr Intlayer-Studio-Konto verwalten

Alle persönlichen Einstellungen befinden sich auf einer Seite.

**Wo:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), oder klicken Sie unten in der Seitenleiste auf Ihre E-Mail und dann auf **Profil anzeigen**.

## Inhaltsverzeichnis

<TOC/>

## Namen oder Avatar ändern

- **Name**: Klicken Sie auf **Profil bearbeiten**.
- **Avatar**: Klicken Sie auf das aktuelle Bild und wählen Sie eine JPEG-, PNG-, WebP- oder GIF-Datei.

<StudioView page="profile" highlight="rename" />

## Passwort ändern oder zurücksetzen

- **Sie kennen Ihr Passwort**: Klicken Sie in Ihrem Profil auf **Passwort ändern** oder öffnen Sie [/auth/password/change](https://studio.intlayer.org/auth/password/change). Aktivieren Sie **Von meinen anderen Geräten abmelden**, um Ihre anderen Sitzungen zu beenden.
- **Sie haben noch kein Passwort**, weil Sie sich mit GitHub, Google oder einem anderen Anbieter registriert haben: Dieselbe Seite schickt Ihnen per E-Mail einen Link, um eines festzulegen.
- **Sie haben es vergessen**: Öffnen Sie [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) und geben Sie Ihre E-Mail ein. Ist der Link abgelaufen, bietet die Seite einen neuen an.

## Zwei-Faktor-Authentifizierung aktivieren

1. Klicken Sie unter **Zwei-Faktor-Authentifizierung** auf **Zwei-Faktor-Authentifizierung aktivieren** und geben Sie Ihr Passwort ein.
2. Scannen Sie den QR-Code mit Ihrer Authenticator-App oder kopieren Sie den Schlüssel hinein und geben Sie den 6-stelligen Code ein.
3. Bewahren Sie die Backup-Codes sicher auf. Wenn Sie Ihr Gerät verlieren, klicken Sie beim Anmelden auf **Backup-Code verwenden**.

<StudioView page="profile" highlight="two-factor" />

## Einen Passkey hinzufügen

Fügen Sie unter **Passkeys** einen Passkey hinzu, um sich mit Fingerabdruck, Gesicht oder Sicherheitsschlüssel statt mit einem Passwort anzumelden.

## GitHub, GitLab oder ein anderes Konto verbinden

Klicken Sie unter **Verbundene Konten** neben dem Anbieter auf **Verbinden**: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn oder Microsoft.

Um ein Repository mit einem Projekt zu verknüpfen, siehe [Ein Git-Repository verbinden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#ein-git-repository-verbinden).

## Mehrere Konten verwenden

Klicken Sie unten in der Seitenleiste auf Ihre E-Mail und dann auf **Weiteres Konto hinzufügen**. Im selben Menü wechseln Sie zwischen Konten und melden sich von jedem ab.

## Konto löschen

> [!WARNING]
> Das lässt sich nicht rückgängig machen. Sie werden auch aus allen Organisationen und Projekten entfernt.

Ihre Organisationen und Projekte werden nicht zusammen mit Ihrem Konto gelöscht. Wenn Sie der einzige Admin einer Organisation sind, [befördern Sie zuerst ein anderes Mitglied](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md#eine-rolle-andern) oder [löschen Sie die Organisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/organization.md#eine-organisation-loschen). Sonst kann sie niemand mehr verwalten.

1. Öffnen Sie [Ihr Profil](https://studio.intlayer.org/profile) und scrollen Sie nach unten zur Gefahrenzone.
2. Klicken Sie auf **Konto löschen**.
3. Geben Sie Ihre E-Mail-Adresse ein und halten Sie dann die Schaltfläche zur Bestätigung gedrückt.

<StudioView page="profile" highlight="delete" />

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md)
