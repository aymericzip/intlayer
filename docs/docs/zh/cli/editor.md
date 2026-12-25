---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer editor：可视化编辑器命令"
description: "通过 CLI 启动和配置 Intlayer 可视化编辑器，直接在运行中的应用上就地编辑内容。"
keywords:
  - 编辑器
  - 可视化编辑器
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - editor
author: aymericzip
---

# 编辑器命令

`editor` 命令是对 `intlayer-editor` 命令的封装。

> 它会运行已安装的 `intlayer-editor` 包；如果未安装，CLI 会用 `bun x` 或 `npx` 运行与自身版本一致的包。（参见 [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)）

- [Intlayer 可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

```json fileName="package.json"
"scripts": {
  "intlayer:editor:start": "npx intlayer editor start --with 'next dev --turbopack'"
}
```
