---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Zugriffsschlüssel: Intlayer-Studio-Zugangsdaten erstellen und verwalten"
description: "Erstellen Sie einen Zugriffsschlüssel für Intlayer Studio, erhalten Sie Client ID und Client Secret, wählen Sie die Rechte und erneuern oder löschen Sie ihn."
keywords:
  - Zugriffsschlüssel
  - Client ID
  - Client secret
  - API key
  - Berechtigungen
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer-Studio-Zugriffsschlüssel

Ein Zugriffsschlüssel besteht aus einer **Client ID** und einem **Client Secret**, die Ihre Anwendung, die CLI oder Ihre CI mit einem Studio-Projekt verbinden.

**Wo:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys), mit ausgewähltem Projekt.

## Inhaltsverzeichnis

<TOC/>

## Einen Zugriffsschlüssel erstellen

> Am schnellsten: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/login.md) öffnet Studio und gibt Ihnen die Zugangsdaten.

Von Hand:

<Steps>
<Step number={1} title="Zugriffsschlüssel öffnen">

Wählen Sie Ihr Projekt aus, öffnen Sie [Projekt > Zugriffsschlüssel](https://studio.intlayer.org/projects#access-keys) und klicken Sie auf **Zugriffsschlüssel erstellen**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Namen vergeben und Grenzen festlegen">

- **Name**: Ein Schlüssel pro Verwendung (`local`, `ci`, `production`) erleichtert den Umgang mit einem Leak.
- **Läuft ab am**: von 1 Tag bis 3 Jahre, ein eigenes Datum oder kein Ablauf.
- **Rechte**: siehe [Rechte auswählen](#rechte-auswahlen).
- **Umgebungsbereich** und **Sprachbereich**: beschränken den Schlüssel auf bestimmte Umgebungen oder Sprachen. Beide erscheinen nur, wenn das Projekt mehrere davon hat. Ein auf bestimmte Sprachen beschränkter Schlüssel [kann keine Wörterbücher schreiben](#rechte-auswahlen).
- **Zugelassene IP-Adressen** (optional): siehe [IP-Adressen einschränken](#ip-adressen-einschranken).

</Step>
<Step number={3} title="Zugangsdaten kopieren">

Kopieren Sie Client ID und Client Secret in Ihre `.env`-Datei:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="In der Konfiguration referenzieren">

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
> Das Client Secret kann Schreibzugriff auf Ihre Inhalte geben. Bewahren Sie es auf dem Server auf, committen Sie es nie und machen Sie es nie im Browser zugänglich.

## Rechte auswählen

Sie können einem Schlüssel nur die Rechte geben, die Sie selbst haben.

Ein auf bestimmte Sprachen beschränkter Schlüssel kann Wörterbücher lesen, aber nicht schreiben, weil `intlayer push` alle Sprachen auf einmal sendet. Das gilt auch für die Schlüssel eines Mitglieds, das auf bestimmte Sprachen beschränkt ist.

| Kategorie     | Recht             | Standardmäßig aktiviert     | Benötigt für                                                                                                                               |
| ------------- | ----------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Inhalt        | **Wörterbücher**  | Ja                          | Push und Pull von Wörterbüchern                                                                                                            |
| Datenbank     | **Tabellen**      | Nein                        | Lesen oder Pushen der Tabellen von [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_database.md) |
| Datenbank     | **Datensätze**    | Nein                        | Lesen oder Schreiben von Datensätzen                                                                                                       |
| Entwicklung   | **Feature-Flags** | **Lesen** und **Schreiben** | Lesen und Pushen von [Feature Flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/feature_flags.md)                       |
| Einblicke     | **Analyse**       | Nein                        | Lesen der Analytics, zum Beispiel mit dem [MCP-Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/mcp_server.md)        |
| Einstellungen | **Projekt**       | Ja                          | Pushen Ihrer Konfiguration                                                                                                                 |

Die Kategorien **Datenbank**, **Entwicklung** und **Einblicke** richten sich nach der Seitenleiste: Ist der Bereich dort ausgeblendet, klicken Sie auf **Weitere Optionen anzeigen**, um seine Rechte anzuzeigen. Bereits aktivierte Rechte einer ausgeblendeten Kategorie stehen unter der Schaltfläche.

## IP-Adressen einschränken

Diese Einschränkung ist optional: Standardmäßig funktioniert ein Schlüssel von jeder Adresse aus. Um sie festzulegen, geben Sie unter **Zugelassene IP-Adressen** pro Zeile eine IPv4- oder IPv6-Adresse oder einen CIDR-Bereich ein:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Anfragen von jeder anderen Adresse werden mit dem Fehler `ACCESS_KEY_IP_NOT_ALLOWED` abgelehnt, selbst mit gültigem Secret.

- Nutzen Sie sie für Clients mit fester ausgehender Adresse, etwa einen Produktionsserver. Die meisten CI-Runner und privaten Anschlüsse wechseln ihre Adresse.
- Hat Ihr Server auch eine IPv6-Adresse, fügen Sie sie ebenfalls hinzu.
- Die Adressen werden beim Erstellen des Schlüssels festgelegt. Um sie zu ändern, erstellen Sie einen neuen Schlüssel.
- Der gehostete MCP-Server ruft Studio von seiner eigenen Adresse aus auf, daher funktioniert ein eingeschränkter Schlüssel mit ihm nicht.

## Wer einen Schlüssel verwenden kann

Ein Schlüssel handelt als das Mitglied, das ihn erstellt hat. Nur dieses Mitglied kann das Client Secret sehen, den Schlüssel erneuern oder löschen. Andere Projektmitglieder, auch Admins, sehen Name, Rechte und ein maskiertes Secret.

## Einen Schlüssel erneuern

Klicken Sie beim Schlüssel auf **Aktualisieren**, um ein neues Client Secret zu erzeugen. Das alte Secret und die damit geöffneten Sitzungen funktionieren sofort nicht mehr. Aktualisieren Sie daher jede Stelle, die es verwendet. Die Client ID bleibt gleich.

<StudioView page="projects#access-keys" highlight="refresh" />

## Einen Schlüssel löschen

Klicken Sie beim Schlüssel auf **Löschen** und halten Sie die Schaltfläche zur Bestätigung gedrückt. Das lässt sich nicht rückgängig machen: Anwendungen, die ihn verwenden, verlieren den Zugriff auf Studio.

## Häufig gestellte Fragen

<FAQ>

<Question title="Warum ist das Client Secret hinter Sternchen verborgen?">

Ein anderes Mitglied hat den Schlüssel erstellt, oder Sie haben keinen Schreibzugriff auf das Projekt. Nur der Ersteller eines Schlüssels sieht das vollständige Secret. Erstellen Sie stattdessen einen eigenen Schlüssel.

</Question>
<Question title="Warum ist die Schaltfläche zum Erstellen deaktiviert?">

Sie benötigen Schreibzugriff auf das Projekt. Bitten Sie einen Projekt-Admin, Ihre Rolle unter [Projekt > Mitglieder](https://studio.intlayer.org/projects#members) zu ändern.

</Question>
<Question title="Warum schlägt intlayer push mit einem Berechtigungsfehler fehl?">

Der Schlüssel ist möglicherweise auf bestimmte Sprachen beschränkt oder gehört einem Mitglied, das es ist. Erstellen Sie einen Schlüssel ohne Sprachbeschränkung mit einem Konto, das Zugriff auf alle Sprachen hat.

</Question>
<Question title="Warum erhalte ich ACCESS_KEY_IP_NOT_ALLOWED?">

Der Schlüssel ist auf bestimmte IP-Adressen beschränkt, und Ihre Anfrage kommt von einer anderen. Prüfen Sie die ausgehende Adresse Ihres Servers und erstellen Sie einen Schlüssel, der sie zulässt.

</Question>
<Question title="Mein Secret ist geleakt. Was soll ich tun?">

Erneuern Sie den Schlüssel, oder löschen Sie ihn, wenn ihn nichts mehr verwendet, und aktualisieren Sie dann Ihre Umgebungsvariablen.

</Question>

</FAQ>

## Nützliche Links

- [Wo Sie alles in Studio finden](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/navigation.md)
- [Mitglieder und Rollen](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/login.md)
- [Auth-Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md#auth-konfiguration)
