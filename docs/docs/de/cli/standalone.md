---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: Intlayer für jede Seite bündeln"
description: "Erstellen Sie ein einzelnes JavaScript-Bundle aus Intlayer und den benötigten Paketen, für Seiten ohne Paketmanager oder Bundler."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Flag `--ci` hinzugefügt"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Initialisierung der Dokumentation für den Standalone-Befehl"
author: aymericzip
---

# Eigenständiges Bundle (Standalone)

Der Befehl `standalone` bündelt Intlayer und die gewählten Pakete in einer JavaScript-Datei, für Seiten ohne Paketmanager oder Bundler (reines HTML/JS).

Er nutzt [esbuild](https://esbuild.github.io/), um diese Pakete und ihre Abhängigkeiten zusammenzuführen.

## Verwendung

```bash packageManager="npm"
npx intlayer standalone --packages [pakete...] [optionen]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [pakete...] [optionen]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [pakete...] [optionen]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [pakete...] [optionen]
```

## Optionen

- `-o, --outfile [outfile]` - Optional. Der Name der Ausgabedatei. Standardmäßig `intlayer-bundle.js`.
- `--packages [pakete...]` - Optional. Einzuschließende Pakete (`intlayer`, `vanilla-intlayer`). Standard: alle Intlayer-Pakete.
- `--version [version]` - Optional. Die Version der zu bündelnden Pakete. Wenn nicht angegeben, wird standardmäßig die Version des Intlayer-CLI verwendet.
- `--minify` - Optional. Legt fest, ob die Ausgabe minifiziert werden soll. Standardmäßig `true`.
- `--platform [platform]` - Optional. Die Zielplattform für das Bundle (z. B. `browser`, `node`). Standardmäßig `browser`.
- `--format [format]` - Optional. Das Ausgabeformat für das Bundle (z. B. `esm`, `cjs`, `iife`). Standardmäßig `esm`.

## Gemeinsame Optionen

- `--env-file [envFile]` - Umgebungsdatei.
- `-e, --env [env]` - Umgebung.
- `--base-dir [baseDir]` - Basisverzeichnis.
- `--no-cache` - Cache deaktivieren.
- `--ci` - Führt den Befehl in jedem Intlayer-Projekt des Monorepos aus (oder nur im aktuellen, wenn er aus einem Projektverzeichnis gestartet wird). Projektspezifische Zugangsdaten können über `INTLAYER_PROJECT_CREDENTIALS` eingefügt werden, ein JSON-Objekt, das jedem Projektpfad `{ "clientId", "clientSecret" }` zuordnet.
- `--verbose` - Ausführliche Ausgabe.

## Beispiele:

### Ein Bundle für Vanilla JS erstellen:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

So entsteht `intlayer.js` mit `intlayer` und `vanilla-intlayer`, minifiziert, im ESM-Format, bereit für ein `<script>`-Tag.

### Eine spezifische Version bündeln:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Mit anderem Format bündeln:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## Funktionsweise:

1. **Erstellt eine temporäre Umgebung** - Richtet ein temporäres Verzeichnis zur Verwaltung von Abhängigkeiten ein.
2. **Installiert Pakete** - Verwendet `npm` oder `bun` (sofern verfügbar), um die angeforderten Pakete und deren Abhängigkeiten zu installieren.
3. **Generiert einen Einstiegspunkt** - Erstellt eine temporäre Einstiegsdatei, die alle angeforderten Pakete exportiert und sie beim Ausführen im Browser als globale Variablen bereitstellt.
4. **Bündelt mit esbuild** - Verwendet esbuild, um alles in einer einzigen Datei zu bündeln, wobei Minifizierung und Formatierung wie angefordert angewendet werden.
5. **Gibt die Datei aus** - Schreibt das resultierende Bundle in den angegebenen Pfad.

## Globale Variablen

Im Browser ist jedes Paket über `window` verfügbar, unter einem vom Paketnamen abgeleiteten Namen (`intlayer` wird zu `Intlayer`, `vanilla-intlayer` zu `VanillaIntlayer`).

```javascript
// Zugriff auf Intlayer aus dem Bundle
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
