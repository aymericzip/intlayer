---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Mitglieder und Rollen: Ihr Team zu Intlayer Studio einladen"
description: "Laden Sie Mitglieder in Ihre Intlayer-Studio-Organisation ein, fügen Sie sie einem Projekt hinzu, wählen Sie ihre Rolle und beschränken Sie ihren Zugriff auf bestimmte Umgebungen oder Sprachen."
keywords:
  - Mitglieder
  - Rollen
  - Berechtigungen
  - Team
  - Einladung
  - Prüfer
  - Zugriff für Übersetzer
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Mitglieder und Rollen in Intlayer Studio

Laden Sie eine Person in die **Organisation** ein und fügen Sie sie dann jedem **Projekt** hinzu, an dem sie arbeitet.

| Ebene        | Wo                                                                        |
| ------------ | ------------------------------------------------------------------------- |
| Organisation | [/organization#members](https://studio.intlayer.org/organization#members) |
| Projekt      | [/projects#members](https://studio.intlayer.org/projects#members)         |

## Inhaltsverzeichnis

<TOC/>

## Jemanden einladen

<Steps>
<Step number={1} title="In die Organisation einladen">

Öffnen Sie [Organisation > Mitglieder](https://studio.intlayer.org/organization#members), geben Sie unter **Mitglied einladen** die E-Mail ein, wählen Sie eine Rolle und klicken Sie auf **Einladen**. Die Person erhält eine E-Mail. Hat sie noch kein Konto, wird eines für diese Adresse erstellt.

Nur Organisations-Admins können einladen. Die Anzahl der Mitglieder hängt von Ihrem [Tarif](https://studio.intlayer.org/pricing) ab.

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Zum Projekt hinzufügen">

Wählen Sie das Projekt aus, öffnen Sie [Projekt > Mitglieder](https://studio.intlayer.org/projects#members), wählen Sie die Person unter **Mitglied hinzufügen** aus, wählen Sie eine Rolle und klicken Sie auf **Hinzufügen**.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Organisationsrollen

| Rolle             | Kann                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------- |
| **Administrator** | Mitglieder, Rollen, Abrechnung, SSO und jedes Projekt verwalten                       |
| **Mitglied**      | Zur Organisation gehören und an den Projekten arbeiten, zu denen es hinzugefügt wurde |

## Projektrollen

| Rolle             | Kann                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Administrator** | Einstellungen, Mitglieder, Zugriffsschlüssel und alle Inhalte des Projekts verwalten, einschließlich Wörterbücher               |
| **Mitglied**      | Wörterbücher, Tags und Datensätze erstellen und bearbeiten, Analytics lesen, Feature-Flags schalten und Experimente durchführen |
| **Prüfer**        | Inhalte und Analytics lesen und die Übersetzungen von Wörterbüchern und Datensätzen bearbeiten, nicht deren Ausgangssprache     |

Organisations-Admins haben in jedem Projekt die Rechte eines Projekt-Admins, außer bei Datensätzen, für die eine Rolle im Projekt nötig ist.

> Nur Admins können Wörterbücher und Tags löschen.

## Eine Rolle ändern

Öffnen Sie die Mitgliederliste der Organisation oder des Projekts und wählen Sie in der Spalte **Rolle** eine andere Rolle. Die Änderung wird sofort gespeichert.

Sie können auch im Header der Organisations- oder Projektseite auf den Avatar eines Mitglieds klicken. Sein Profil öffnet sich, und Admins können dort die Rolle ändern oder das Mitglied entfernen.

Eine Organisation und ein Projekt behalten immer mindestens einen Admin. Um als letzter Admin zurückzutreten, befördern Sie zuerst jemand anderen.

<StudioView page="projects#members" highlight="role" />

## Ein Mitglied auf bestimmte Umgebungen oder Sprachen beschränken

Zum Beispiel jemand, der nur an der französischen Version Ihrer Inhalte arbeitet, oder ein externer Auftragnehmer, der die Produktion nicht anfassen darf.

1. Öffnen Sie [Projekt > Mitglieder](https://studio.intlayer.org/projects#members).
2. Klicken Sie in der Zeile des Mitglieds auf **Zugriff konfigurieren**. Projekt-Admins haben immer vollen Zugriff, daher wird die Schaltfläche für sie nicht angezeigt.
3. Wählen Sie **Auf bestimmte Umgebungen beschränken** oder **Auf bestimmte Sprachen beschränken** und markieren Sie die, die es verwenden darf.
4. Klicken Sie auf **Speichern**.

Ein auf bestimmte Sprachen beschränktes Mitglied bearbeitet in den Wörterbüchern nur die Übersetzungen dieser Sprachen. Es kann kein Wörterbuch erstellen, kein Feld hinzufügen oder entfernen und keinen Wert ändern, der von allen Sprachen geteilt wird. Seine [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md#rechte-auswahlen) können keine Wörterbücher schreiben.

Ein Mitglied, das die Produktion nicht verwenden darf, öffnet Studio in der ersten Umgebung, auf die es Zugriff hat.

## Ein Mitglied entfernen

- **Aus einem Projekt**: Klicken Sie in [Projekt > Mitglieder](https://studio.intlayer.org/projects#members) auf **Mitglied entfernen**. Die Person bleibt in der Organisation.
- **Aus der Organisation**: Klicken Sie in [Organisation > Mitglieder](https://studio.intlayer.org/organization#members) auf **Mitglied entfernen** und halten Sie dann die Schaltfläche zur Bestätigung gedrückt.
- **Über ein Profil**: Klicken Sie im Header der Seite auf den Avatar des Mitglieds und halten Sie dann **Mitglied entfernen** gedrückt. Damit wird es aus dem Projekt oder der Organisation entfernt, die Sie gerade ansehen.

Zugriffsschlüssel gehören zum Projekt, nicht zur Person. Kannte das Mitglied ein Client Secret, [erneuern Sie den Schlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md#einen-schlussel-erneuern).

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Zugriffsschlüssel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/access_keys.md)
- [SSO einrichten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/organization.md#sso-einrichten)
