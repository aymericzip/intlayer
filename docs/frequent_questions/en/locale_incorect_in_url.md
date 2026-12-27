---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Incorrect Locale Retrieved from URL
description: 'Fix a wrong locale read from the URL in Next.js, such as "about" instead of "en", by using the [locale] folder structure Intlayer expects.'
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Incorrect Locale Retrieved from URL

## Problem Description

When trying to access the locale parameter from the URL, you might encounter an issue where the locale value is incorrect:

```js
const { locale } = await params;
console.log(locale); // returns "about" instead of the expected locale
```

## Solution

### 1. Verify File Structure

Ensure your Next.js app router path follows this structure:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Check Middleware Configuration

The issue often occurs when the middleware is not present or not triggered. The middleware file should be located at:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

In the default `prefix-no-default` mode, this middleware rewrites routes without a prefix. For example, it rewrites `/about` to `/en/about` internally.

### 3. URL Patterns Based on Configuration

#### Default Configuration (`routing.mode: 'prefix-no-default'`)

- English: `/about`
- French: `/fr/about`
- Spanish: `/es/about`

#### With `routing.mode: 'prefix-all'`

- English: `/en/about`
- French: `/fr/about`
- Spanish: `/es/about`

#### With `routing.mode: 'no-prefix'`

- English: `/about`
- French: `/about`
- Spanish: `/about`

For more details about these configuration options, see the [Configuration Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md).
