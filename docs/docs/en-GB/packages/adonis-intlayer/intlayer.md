---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: intlayer AdonisJS Middleware Documentation | adonis-intlayer
description: "The intlayer middleware for AdonisJS detects the user's locale and exposes translation functions through the request context."
keywords:
  - intlayer
  - adonisjs
  - middleware
  - Intlayer
  - Internationalisation
  - Documentation
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "Initial documentation"
author: aymericzip
---

# intlayer AdonisJS Middleware Documentation

The `intlayer` middleware for AdonisJS detects the user's locale and provides translation functions through the request context. It also enables the use of global translation functions within the request flow.

## Usage

```ts fileName="start/kernel.ts"
router.use([() => import("adonis-intlayer/middleware")]);
```

```ts fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t } from "adonis-intlayer";

router.get("/", async () => {
  return t({
    en: "Hello",
    fr: "Bonjour",
  });
});
```

## Description

The middleware performs the following tasks:

1. **Locale Detection**: It analyses the request (headers, cookies, etc.) to determine the user's preferred locale.
2. **Context Setup**: It populates the request context with locale information.

> Note: The middleware reads cookies through `ctx.request.cookie()` and `ctx.request.plainCookie()`, so no extra package is needed.
