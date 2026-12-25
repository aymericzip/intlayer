---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: comandi dell'editor visuale"
description: "Avvia e configura l'editor visuale di Intlayer dalla CLI per modificare i contenuti nel contesto, direttamente sulla tua applicazione."
keywords:
  - Editor
  - Editor Visuale
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# Comandi dell'editor

Il comando `editor` incapsula i comandi di `intlayer-editor`.

> Esegue il pacchetto `intlayer-editor` installato. Se non è presente, la CLI ne esegue la versione corrispondente con `bun x` o `npx`. (Vedi [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md))

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
