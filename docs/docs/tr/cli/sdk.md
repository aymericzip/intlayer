---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "Intlayer CLI SDK: komutları koddan çalıştırın"
description: "CLI SDK ile build, push, pull ve fill gibi Intlayer CLI komutlarını kendi Node.js betiklerinizden çağırın."
keywords:
  - SDK
  - CLI
  - Intlayer
  - Programmatik
slugs:
  - doc
  - concept
  - cli
  - sdk
author: aymericzip
---

# CLI SDK

CLI SDK, Intlayer CLI komutlarını kendi kodunuzdan çalıştırır.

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

Kullanım örneği:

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
