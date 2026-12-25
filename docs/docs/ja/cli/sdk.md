---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "Intlayer CLI SDK：コードからコマンドを実行"
description: "CLI SDK を使い、build、push、pull、fill などの Intlayer CLI コマンドを独自の Node.js スクリプトから呼び出します。"
keywords:
  - SDK
  - CLI
  - Intlayer
  - プログラム的
slugs:
  - doc
  - concept
  - cli
  - sdk
author: aymericzip
---

# CLI SDK

CLI SDK を使うと、自分のコードから Intlayer CLI コマンドを実行できます。

```bash packageManager="npm"
npm install @intlayer/cli --save-dev
```

```bash packageManager="yarn"
yarn add @intlayer/cli --save-dev
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli --save-dev
```

```bash packageManager="bun"
bun add @intlayer/cli --dev
```

使用例:

```ts
import {
  push,
  pull,
  fill,
  build,
  listContentDeclaration,
  testMissingTranslations,
  translateDoc,
  reviewDoc,
  extract,
} from "@intlayer/cli";

push();
// ...
pull();
// ...
fill();
// ...
build();
// ...
listContentDeclaration();
// ...
testMissingTranslations();
// ...
translateDoc();
// ...
reviewDoc();
// ...
extract();
// ...
```
