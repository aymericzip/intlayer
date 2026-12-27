---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Contenuti da file: incorporare file esterni"
description: "Incorpora file esterni come markdown o testo nei dizionari di Intlayer con la funzione file(), sincronizzati con il file sorgente."
keywords:
  - File
  - Internazionalizzazione
  - Documentazione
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
    changes: "Gli esempi JSON usano la chiave `$file`, che sostituisce `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inizio cronologia"
author: aymericzip
---

# Contenuto File / Incorporamento di File in Intlayer

La funzione `file()` incorpora un file esterno in un dizionario. Intlayer conosce il file sorgente, quindi funziona con l'editor visivo e Studio di Intlayer.

## Come Funziona l'Incorporamento dei File

A differenza di `import`, `require` o `fs`, `file` collega il file al dizionario. Intlayer lo traccia e aggiorna il contenuto quando modifichi il file, con una migliore integrazione con l'editor visivo e Studio.

## Configurare il Contenuto del File

Chiama `file()` in un file di contenuto:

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

> Nei file `.content.json` e `.content.yaml`, la chiave `$file` contiene il percorso del file, come fa `file()` in TypeScript. Vedi [Nodi di contenuto in JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md#nodi-di-contenuto-in-json-e-yaml).

## Utilizzo del Contenuto del File in React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Leggilo con `useIntlayer` di `react-intlayer`:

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

In un Client Component, leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer` e accedi allo store con `$`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Leggilo con `useIntlayer`:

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

Con `vanilla-intlayer`, leggilo con `useIntlayer`:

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

## Esempio di Markdown Multilingue

Combina `file` con `t()` e `md()` per dichiarare un file Markdown modificabile per ogni lingua:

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

Il contenuto segue la lingua dell'utente. L'editor visivo e Studio riconoscono che proviene da questi file Markdown e li mantengono modificabili.

## Diversi tipi di percorsi

`file` accetta tre tipi di percorso:

- `file("./path/to/file.txt")` - Percorso relativo al file corrente
- `file("path/to/file.txt")` - Percorso relativo alla directory radice del progetto
- `file("/users/username/path/to/file.txt")` - Percorso assoluto

## Come Intlayer Gestisce il Contenuto dei File

`file` legge il file con il modulo `fs` di Node.js e lo inserisce nel dizionario. Con l'editor visivo o Studio, Intlayer traccia il legame tra i due e può così:

- Riconoscere che il contenuto ha origine da un file specifico.
- Aggiornare automaticamente il contenuto del dizionario quando il file collegato viene modificato.
- Garantire la sincronizzazione tra il file e il dizionario, preservando l'integrità del contenuto.

## Domande frequenti

<FAQ>

<Question title="La funzione `file()` di Intlayer funziona nel browser?">

Sì, perché il browser non legge mai il file. `file()` viene eseguita in Node.js quando Intlayer costruisce i tuoi dizionari: legge il file come testo UTF-8 e memorizza quel testo nel dizionario. Il tuo componente React, Vue o Svelte riceve una stringa, senza modulo `fs` né loader del bundler sul client.

</Question>

<Question title="Cosa succede se il file passato a `file()` non esiste?">

La content declaration non si carica, con un errore `File not found` nell'output della build, e il suo dizionario non viene costruito da quel file. Controlla come è scritto il path: `./` e `../` si risolvono a partire dal file di contenuto, un path senza di essi si risolve dalla root del progetto, e un path assoluto funziona solo su macchine con la stessa struttura di cartelle.

</Question>

<Question title="I file grandi caricati con `file()` aumentano la dimensione del bundle?">

Sì, il testo del file diventa parte del dizionario, quindi un articolo lungo pesa quanto se l'avessi scritto inline, una volta per lingua. Per documenti lunghi, imposta `importMode: 'dynamic'` sul dizionario per caricarlo su richiesta e solo per la locale corrente. Vedi [ottimizzazione del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/bundle_optimization.md).

</Question>

</FAQ>

## Risorse Aggiuntive

- [Documentazione CLI di Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/cli/index.md)
- [Documentazione React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_create_react_app.md)
- [Documentazione Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_with_nextjs_15.md)
- [Documentazione Contenuto Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md)
- [Documentazione sul Contenuto di Traduzione](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/translation.md)
