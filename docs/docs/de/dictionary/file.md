---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Dateiinhalte: externe Dateien einbetten"
description: "Betten Sie externe Dateien wie Markdown oder Text mit der file()-Funktion in Ihre Intlayer-Wörterbücher ein, synchron mit der Quelldatei."
keywords:
  - Datei
  - Internationalisierung
  - Dokumentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON-Beispiele verwenden den Schlüssel `$file`, der `nodeType` ersetzt"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initiale Historie"
author: aymericzip
---

# Dateiinhalte / Einbettung von Dateien in Intlayer

Die Funktion `file()` bettet eine externe Datei in ein Wörterbuch ein. Intlayer kennt die Quelldatei und funktioniert daher mit dem Intlayer Visual Editor und Studio.

## Wie das Einbetten von Dateien funktioniert

Anders als `import`, `require` oder `fs` verknüpft `file` die Datei mit dem Wörterbuch. Intlayer verfolgt sie und aktualisiert den Inhalt, wenn Sie die Datei bearbeiten, was sich besser in Visual Editor und Studio integriert.

## Einrichten von Dateiinhalten

Rufen Sie `file()` in einer Inhaltsdatei auf:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> In `.content.json`- und `.content.yaml`-Dateien enthält der Schlüssel `$file` den Pfad der Datei, so wie `file()` in TypeScript. Siehe [Inhaltsknoten in JSON und YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md#inhaltsknoten-in-json-und-yaml).

## Verwendung von Dateiinhalt in React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Lesen Sie ihn mit `useIntlayer` aus `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Lesen Sie ihn in einer Client Component mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lesen Sie ihn mit `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lesen Sie ihn mit `useIntlayer` und greifen Sie mit `$` auf den Store zu:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lesen Sie ihn mit `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lesen Sie ihn mit `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Mit `vanilla-intlayer` lesen Sie ihn mit `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Mehrsprachiges Markdown-Beispiel

Kombinieren Sie `file` mit `t()` und `md()`, um je Sprache eine bearbeitbare Markdown-Datei zu deklarieren:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "my-multilingual-key",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

Der Inhalt folgt der Sprache des Benutzers. Visual Editor und Studio erkennen, dass er aus diesen Markdown-Dateien stammt, und halten sie bearbeitbar.

## Verschiedene Arten von Pfaden

`file` akzeptiert drei Arten von Pfaden:

- `file("./path/to/file.txt")` - Relativer Pfad zur aktuellen Datei
- `file("path/to/file.txt")` - Relativer Pfad zum Projektroot-Verzeichnis
- `file("/users/username/path/to/file.txt")` - Absoluter Pfad

## Wie Intlayer mit Datei-Inhalten umgeht

`file` liest die Datei mit dem Node.js-Modul `fs` und fügt sie in das Wörterbuch ein. Mit Visual Editor oder Studio verfolgt Intlayer die Verbindung zwischen beiden und kann so:

- Zu erkennen, dass der Inhalt aus einer bestimmten Datei stammt.
- Den Wörterbuchinhalt automatisch zu aktualisieren, wenn die verknüpfte Datei bearbeitet wird.
- Sicherstellung der Synchronisation zwischen der Datei und dem Wörterbuch, um die Integrität des Inhalts zu bewahren.

## Häufig gestellte Fragen

<FAQ>

<Question title="Funktioniert die Funktion `file()` von Intlayer im Browser?">

Ja, weil der Browser die Datei nie liest. `file()` läuft in Node.js, wenn Intlayer Ihre Dictionaries baut: Es liest die Datei als UTF-8-Text und speichert diesen Text im Dictionary. Ihre React-, Vue- oder Svelte-Komponente erhält einen String, ohne `fs`-Modul oder Bundler-Loader auf dem Client.

</Question>

<Question title="Was passiert, wenn die an `file()` übergebene Datei nicht existiert?">

Die Content-Deklaration kann nicht geladen werden, im Build-Output erscheint ein `File not found`-Fehler, und ihr Dictionary wird aus dieser Datei nicht gebaut. Prüfen Sie die Schreibweise des Pfads: `./` und `../` werden relativ zur Content-Datei aufgelöst, ein Pfad ohne diese relativ zum Projekt-Root, und ein absoluter Pfad funktioniert nur auf Rechnern mit derselben Ordnerstruktur.

</Question>

<Question title="Vergrößern große, mit `file()` geladene Dateien meine Bundle-Größe?">

Ja, der Text der Datei wird Teil des Dictionarys, ein langer Artikel wiegt also so viel, als hätten Sie ihn inline geschrieben, einmal pro Sprache. Setzen Sie bei langen Dokumenten `importMode: 'dynamic'` am Dictionary, um es bei Bedarf und nur für die aktuelle Locale zu laden. Siehe [Bundle-Optimierung](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/bundle_optimization.md).

</Question>

</FAQ>

## Zusätzliche Ressourcen

- [Intlayer CLI Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/cli/index.md)
- [React Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_create_react_app.md)
- [Next Intlayer Dokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_with_nextjs_15.md)
- [Markdown Inhaltsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)
- [Übersetzungsinhaltsdokumentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/translation.md)
