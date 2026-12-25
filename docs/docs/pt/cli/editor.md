---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor: comandos do editor visual"
description: "Inicie e configure o editor visual do Intlayer pela CLI para editar seu conteúdo em contexto, diretamente na sua aplicação."
keywords:
  - Editor
  - Editor Visual
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# Comandos do editor

O comando `editor` encapsula os comandos do `intlayer-editor`.

> Executa o pacote `intlayer-editor` instalado. Se não houver nenhum, o CLI executa a versão correspondente com `bun x` ou `npx`. (Veja [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md))

- [Editor Visual Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
