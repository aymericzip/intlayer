---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer-Studio-Organisation verwalten: Tarif, Abrechnung und SSO"
description: "Ändern Sie Ihren Intlayer-Studio-Tarif, finden Sie Ihre Rechnungen, verfolgen Sie KI-Credits und Speicher, richten Sie SSO oder einen eigenen Mailer ein und löschen Sie eine Organisation."
keywords:
  - Organisation
  - Abrechnung
  - Tarif
  - Rechnungen
  - KI-Credits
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

# Ihre Intlayer-Studio-Organisation verwalten

Eine Organisation fasst Ihre Mitglieder, Projekte und Ihren Tarif zusammen. Nur Organisations-Admins können ihre Einstellungen ändern.

**Wo:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Ihre Bereiche erscheinen in der Seitenleiste, wenn Sie die Seite öffnen.

## Inhaltsverzeichnis

<TOC/>

## Organisation erstellen oder wechseln

Öffnen Sie das Organisationsmenü in der oberen Leiste. Wählen Sie eine andere Organisation aus oder klicken Sie auf **Neue Organisation erstellen**. Ein Name wie `my-company` wird zu **My Company**.

Um die aktuelle umzubenennen, öffnen Sie [/organization#general](https://studio.intlayer.org/organization#general).

<StudioView page="organization#general" highlight="rename" />

## Tarif ändern und Rechnungen finden

**Wo:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Upgrade**: öffnet die [Preisseite](https://studio.intlayer.org/pricing).
- **Rechnungsstellung anzeigen**: zeigt Ihre Rechnungen und Ihre Zahlungsmethode. Erscheint, sobald Sie ein Abonnement haben.
- **Plan stornieren**: beendet das Abonnement.

Eine selbst gehostete Instanz hat keinen Tarif, daher zeigt dieser Bereich nur KI-Credits an.

<StudioView page="organization#plan" highlight="upgrade" />

## KI-Credits und Speicher verfolgen

- [/organization#plan](https://studio.intlayer.org/organization#plan): in diesem Monat verbrauchte Credits und Speicher der Organisation.
- [/projects#usage](https://studio.intlayer.org/projects#usage): KI-Nutzung pro Tag. Organisations-Admins können von **Projekt** zu **Organisation** umschalten. Siehe [Die Nutzung eines Projekts verfolgen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#die-nutzung-eines-projekts-verfolgen).
- **Eigene Nutzung** zeigt den KI-Anbieter, das Modell und den Schlüssel des aktuellen Projekts, sobald es einen eigenen Schlüssel hat. Ein Projekt-Admin kann auf den Stift neben **Modell** klicken, um es zu ändern.
- Der Ring in der oberen Leiste zeigt, was noch übrig ist.

Sind alle Credits verbraucht, stehen die KI-Funktionen bis zum monatlichen Zurücksetzen still. Um weiterzumachen, führen Sie ein Upgrade Ihres Tarifs durch oder [verwenden Sie Ihren eigenen KI-Schlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#ki-und-auto-fill-einrichten).

## SSO einrichten

**Wo:** [/organization#security](https://studio.intlayer.org/organization#security)

1. Aktivieren Sie **SSO aktivieren** und wählen Sie den Anbietertyp: OIDC oder SAML.
2. Geben Sie die E-Mail-Domains Ihres Unternehmens ein. Benutzer mit diesen Domains müssen sich per SSO anmelden.
3. Geben Sie die Daten Ihres Identity Providers ein: Issuer-URL, Client ID und Client Secret für OIDC oder Entity ID, SSO-URL und Zertifikat für SAML.
4. Klicken Sie auf **SSO-Konfiguration speichern**.

## E-Mails über Ihren eigenen Anbieter senden

**Wo:** [/organization#email](https://studio.intlayer.org/organization#email)

Aktivieren Sie **Eigenen Mailer verwenden**, um Einladungen und Benachrichtigungen über SMTP oder Resend statt über den standardmäßigen Intlayer-Mailer zu senden.

## Eine Organisation löschen

> [!WARNING]
> Das lässt sich nicht rückgängig machen. Die Konten ihrer Mitglieder bleiben erhalten.

1. [Löschen Sie zuerst jedes Projekt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/projects.md#ein-projekt-loschen) der Organisation. Eine Organisation, die noch Projekte hat, kann nicht gelöscht werden.
2. Öffnen Sie [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone), klicken Sie auf **Organisation löschen** und halten Sie dann die Schaltfläche zur Bestätigung gedrückt.

<StudioView page="organization#danger-zone" highlight="delete" />

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md)
- [Self-Hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md)
