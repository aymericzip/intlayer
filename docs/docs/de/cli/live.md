---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: Studio-Inhalte zur Laufzeit synchronisieren"
description: "Nutzen Sie Intlayer Live Content, um Inhaltsänderungen aus Studio ohne Rebuild oder Redeploy in Ihre laufende Anwendung zu übernehmen."
keywords:
  - Live Content
  - Studio
  - Laufzeit
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live-Content-Befehle

Live Content wendet Inhaltsänderungen aus Studio zur Laufzeit auf Ihre App an, ohne Neuaufbau oder erneutes Bereitstellen. Updates werden an einen Live-Content-Server gestreamt, der die von der App gelesenen Wörterbücher aktualisiert. Siehe [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` läuft vor Ihrer App (`npx intlayer live 3000:4143 --with 'next start'`) oder auf einem eigenen Port (`npx intlayer live --with 'next start'`). Siehe die [Schemata beider Setups](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md) und [wie Sie prüfen, ob es funktioniert](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

## Argumente:

- **`[ports]`**: Öffentlicher Port und Port Ihrer App, z. B. `3000:4143`. `intlayer live` stellt Ihre App und die Live-Routen auf dem ersten Port bereit. Siehe [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/live-sync.md).

- **`--with`**: Befehl, der Ihre App startet. `intlayer live` endet, wenn sie endet, mit demselben Exit-Code.

  > Beispiel: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Datei, die den Studio-Inhalt zwischen zwei Läufen speichert. Sie wird beim Start ausgeliefert, solange Studio nicht erreichbar ist, und ignoriert, wenn sie älter als der Build ist.

  > Beispiel: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Konfigurationsoptionen:**

- **`--base-dir`**: Geben Sie das Basisverzeichnis für das Projekt an. Um die Intlayer-Konfiguration abzurufen, sucht der Befehl im Basisverzeichnis nach der Datei `intlayer.config.{ts,js,json,cjs,mjs}`.

- **`--no-cache`**: Deaktivieren Sie den Cache.

  > Beispiel: `npx intlayer live --no-cache`

- **`--ci`**: Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.

  > Beispiel: `npx intlayer live --ci`

**Protokolloptionen:**

- **`--verbose`**: Aktivieren Sie ausführliche Protokollierung zur Fehlerbehebung. (Standardmäßig über CLI auf true gesetzt)
