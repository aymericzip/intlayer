---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: beim Studio anmelden"
description: Erfahren Sie, wie Sie den Intlayer-CLI-Befehl login verwenden, um sich beim Intlayer Studio zu authentifizieren und Zugangsdaten zu erhalten.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI Login-Befehl

## Beschreibung

Der Befehl `login` authentifiziert die CLI beim Intlayer Studio. Er öffnet Ihren Standardbrowser, in dem Sie entweder ein 2 Stunden gültiges Sitzungstoken erzeugen oder einen Zugriffsschlüssel (Client ID und Client Secret) auswählen.

## Verwendung

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

oder

```bash
intlayer login [options]
```

## Optionen

### `--studio-url <url>`

Geben Sie die URL von Intlayer Studio an, zu dem die Verbindung zur Authentifizierung hergestellt werden soll.

- **Typ**: `string`
- **Standardwert**: Der in `studio.url` konfigurierte Wert oder `https://studio.intlayer.org`
- **Beispiel**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Konfigurationsoptionen

Sie können auch gängige Konfigurationsoptionen verwenden:

- `--env-file <path>`: Pfad zur Umgebungsdatei
- `-e, --env <env>`: Ausführungsumgebung
- `--base-dir <dir>`: Basisverzeichnis des Projekts
- `--verbose`: Detaillierte Ausgabe aktivieren (Standard: true)
- `--prefix <prefix>`: Präfix für Logs

## Wie es funktioniert

1. **Lokaler Serverstart**: Der Befehl startet einen lokalen HTTP-Server auf einem zufälligen Port, um Zugangsdaten von Studio zu empfangen
2. **Browser öffnen**: Der Befehl öffnet automatisch Ihren Standardbrowser zur Studio-Anmelde-URL
3. **Authentifizierung**: Melden Sie sich mit Ihrem Intlayer-Konto an, wählen Sie Organisation und Projekt und dann ein 2h-Sitzungstoken oder einen Zugriffsschlüssel
4. **Empfang der Anmeldedaten**: Der lokale Server empfängt Ihre Auswahl von Studio. Ein Sitzungstoken wird bis zum Ablauf in `.intlayer/tmp/cli-session.json` gespeichert
5. **Anleitungen**: Bei einem Zugriffsschlüssel zeigen das Terminal und die Browserseite, was Sie Ihrem Projekt hinzufügen müssen

## Ausgabe

Bei einem Sitzungstoken gibt der Befehl dessen Ablaufdatum aus. Bei einem Zugriffsschlüssel zeigt er:

1. **Die empfangenen Anmeldedaten** (Client ID und Client Secret)
2. **Anleitungen für die `.env`-Datei**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Anleitungen für die Intlayer-Konfigurationsdatei**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Zugriffsschlüssel sicher aufbewahren

Ein **Zugriffsschlüssel** ist ein `clientId` / `clientSecret` Paar, mit dem sich jeder authentifizierte Befehl (`push`, `pull`, `fill`, `configuration push`, `live`, …) anmeldet. Sie erstellen oder wählen ihn während `intlayer login`.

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

> **`clientSecret` ist eine serverseitige Anmeldedaten.** Sie gewährt vollständigen projektbezogenen API-Zugriff, Lesen und Schreiben Ihrer Wörterbücher, Ihres Projekts und Ihrer Organisation. Bewahren Sie es in `.env` (von git ignoriert) oder in Ihrem CI-Geheimnisspeicher auf und fügen Sie es niemals inline in die Konfigurationsdatei ein.

Intlayer erzwingt dies, anstatt es nur zu dokumentieren:

- `clientSecret` wird **aus der Konfiguration entfernt, die Ihr Bundler inline setzt**, sodass es unabhängig von der Framework-Integration kein Browser-Bundle erreichen kann. Es wird nur serverseitig zur Laufzeit aus der Umgebung gelesen.
- `clientId` ist anders: Es ist der **öffentliche** Projektschlüssel, sicher zu versenden und wird von [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/analytics.md#configuration) verwendet, um ein kurzlebiges, nur zum Erfassen bestimmtes Token zu erhalten.

Das Auskommentieren von `clientId` reicht aus, um jedes authentifizierte Verhalten zu deaktivieren (Remote-Wörterbuchabruf, Studio-Zugriff, Analytics) auch wenn die Umgebungsvariablen noch definiert sind.

Für CI-Pipelines bevorzugen Sie das `--ci` Flag, das die Anmeldedaten für die Dauer eines einzelnen Laufs injiziert, anstatt sie dauerhaft zu speichern.

## Manuelle Konfiguration

Wenn der Browser nicht automatisch geöffnet wird, können Sie die im Terminal angezeigte URL manuell aufrufen.

## Beispiele

### Login mit benutzerdefinierter Studio-URL

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Anmeldung mit spezifischer Umgebungsdatei

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Anmeldung im verbose-Modus

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Fehlerbehebung

### Browser öffnet sich nicht

Wenn der Browser sich nicht automatisch öffnet, kopieren Sie die im Terminal angezeigte URL und öffnen Sie sie manuell in Ihrem Browser.

### Verbindungsprobleme

Wenn Sie Verbindungsprobleme feststellen, überprüfen Sie:

1. Dass die Studio-URL korrekt ist
2. Dass Ihre Internetverbindung ordnungsgemäß funktioniert
3. Dass keine Firewalls die Verbindung blockieren

### Anmeldeinformationen nicht erhalten

Wenn Sie keine Anmeldeinformationen erhalten haben:

1. Stellen Sie sicher, dass Sie den Authentifizierungsprozess im Browser abgeschlossen haben
2. Überprüfen Sie, dass der lokale Port nicht blockiert ist
3. Versuchen Sie den Befehl erneut

## Nächste Schritte

Nach dem Abschluss der Anmeldung:

1. Fügen Sie die Anmeldeinformationen zu Ihrer `.env`-Datei hinzu
2. Konfigurieren Sie Ihre `intlayer.config.*`-Datei mit den Anmeldeinformationen
3. Verwenden Sie CLI-Befehle, um Ihre Wörterbücher zu verwalten:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/fill.md)

## Siehe auch

- [CLI-Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [Intlayer-Konfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)
