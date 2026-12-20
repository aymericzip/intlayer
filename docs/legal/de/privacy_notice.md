---
createdAt: 2025-04-18
updatedAt: 2026-12-20
priority: 1
title: Intlayer Datenschutzhinweis
description: Entdecken Sie, wie Intlayer Informationen verarbeitet, die über unsere Website und das CMS gesammelt werden. Folgen Sie der Dokumentation, um die verschiedenen Formate und Anwendungsfälle zu verstehen.
keywords:
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Datenschutz
  - Hinweis
  - Cookies
  - Tracking
  - Analyse
  - Google Analytics
  - Meta (Facebook) Pixel
  - Authentifizierung
  - Benutzerdaten
slugs:
  - privacy-notice
author: aymericzip
---

# Intlayer Datenschutzhinweis

## Einführung

Bei Intlayer nehmen wir den Datenschutz ernst. Dieser Hinweis erklärt, wie wir Informationen verarbeiten, die über unsere Website und das CMS gesammelt werden.

## Kontakt

Wenn Sie Fragen oder Bedenken zum Datenschutz haben, kontaktieren Sie uns bitte unter folgender Adresse: [contact@intlayer.org](mailto:contact@intlayer.org).

## Verwendung von Cookies und Tracking-Technologien

Wir verwenden **Google Analytics** und das **Meta (Facebook) Pixel**, um die Nutzung unserer Website zu analysieren und unsere Dienste zu verbessern. Diese Tools erzeugen Statistiken und andere Informationen über die Website, indem sie Cookies auf den Geräten der Nutzer speichern.

Für weitere Informationen:

- [Datenschutzerklärung von Google](https://policies.google.com/privacy)
- [Datenschutzerklärung von Meta](https://www.facebook.com/privacy/policy)

## Authentifizierung und Benutzerdaten

Der Zugriff auf das Intlayer Studio erfordert eine Benutzerauthentifizierung. Wir bieten sowohl eine E-Mail/Passwort-Authentifizierung als auch eine Anmeldung über Drittanbieter wie **Google** und **GitHub** an.

Während des Authentifizierungsprozesses erfassen wir:

- E-Mail-Adresse
- Anzeigename (oder gewählter Name)

Benutzer können auch über Zugriffstoken, die mit ihrem Konto verknüpft sind, auf das CMS zugreifen. Diese Token sind an dieselben Authentifizierungsdaten gebunden.

## Intlayer i18n Scanner (Chrome-Erweiterung)

Die Chrome-Erweiterung **Intlayer i18n Scanner** untersucht die Internationalisierungs-Konfiguration der im aktuellen Tab geöffneten Seite.

- **Lokale Analyse:** Wenn Sie das Popup der Erweiterung öffnen, liest sie die aktuelle Seite (Sprachattribute, hreflang-Links, Meta-Tags, globale Framework-Variablen) direkt in Ihrem Browser aus. Dieser Seiteninhalt wird nicht an unsere Server gesendet.
- **Audit-Scan:** Nur wenn Sie auf die Scan-Schaltfläche klicken, wird die URL der aktuellen Seite an die Intlayer-API (`back.intlayer.org`) gesendet, um das Audit durchzuführen. Wir speichern ausschließlich den **Domainnamen** der gescannten Seite, den ermittelten **Score** und das **Datum** des Scans, um aggregierte Statistiken zu erstellen. Dieser Eintrag ist weder mit Ihrer Identität noch mit einem Intlayer-Konto verknüpft.
- **Keine weitere Erhebung:** Die Erweiterung erhebt keine personenbezogenen Daten, Authentifizierungsdaten oder Nutzeraktivitäten, verfolgt nicht die von Ihnen besuchten Seiten, verwendet weder Cookies noch Analysetools und führt keinen Remote-Code aus.

## Datenspeicherung und Sicherheit

Die Authentifizierungsdaten der Benutzer werden in einer **MongoDB-Datenbank** gespeichert, die auf **cloud.mongodb.com** gehostet wird:

- **Region:** AWS / Oregon (us-west-2)
- **Typ:** Replica Set (3 Knoten)
- **Passwortsicherheit:** Alle Passwörter werden nach branchenüblichen Standards gehasht.

Wir speichern keine unnötigen personenbezogenen Daten über das hinaus, was für die Authentifizierung und den sicheren Zugriff auf das CMS erforderlich ist.

## Datenweitergabe an Dritte

Wir verkaufen oder teilen Ihre persönlichen Daten **nicht** mit Dritten, außer wenn dies für Analysezwecke (Google Analytics, Facebook Pixel) oder im Rahmen des Authentifizierungsprozesses (Google- oder GitHub-Anmeldung) erforderlich ist.

## Rechte der Nutzer

Als Nutzer haben Sie das Recht:

- Zugriff auf die persönlichen Daten zu erhalten, die wir über Sie speichern
- die Korrektur oder Löschung Ihrer Daten zu verlangen
- den Zugriff zu widerrufen oder Ihr Konto zu löschen

Für Anfragen bezüglich Ihrer Daten kontaktieren Sie uns bitte unter [contact@intlayer.org](mailto:contact@intlayer.org).

## Änderungen dieser Mitteilung

Wir können diese Datenschutzerklärung von Zeit zu Zeit aktualisieren. Nutzer werden empfohlen, diese Seite regelmäßig zu überprüfen, um über Änderungen informiert zu bleiben.
