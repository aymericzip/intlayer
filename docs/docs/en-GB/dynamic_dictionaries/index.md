---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dynamic Dictionaries: Collections and Variants"
description: Overview of Intlayer's dynamic dictionary features, collections and variants, for building flexible, runtime-driven i18n content.
keywords:
  - Dynamic Dictionaries
  - Collections
  - Variants
  - Intlayer
  - Internationalization
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Add build optimisation and loading behaviour"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Merged dynamic records into variants, `variant` now accepts a string or an object"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Release of the dynamic dictionaries feature"
author: aymericzip
---

# Dynamic Dictionaries

Two top-level metadata fields let a key hold more than one static dictionary. Declare them in the content file, without a wrapper function.

| Feature                                                                                                             | Metadata field                          | Selector in `useIntlayer`                       |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md) | `item: N`                               | `{ item: N }`                                   |
| [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md)       | `variant: "name"` _or_ `variant: { … }` | `{ variant: "name" }` _or_ `{ variant: { … } }` |

Both combine with the locale argument and support lazy loading through `importMode`.

## When to use which

- **Collections**: ordered list of items managed in separate files (FAQ entries, blog posts, products).
- **Variants**: named or structured content alternatives:
  - a **string** variant for A/B tests, seasonal banners, or feature flags;
  - an **object** variant for Studio records, user-specific copy, or any content addressed by a set of fields (the former "dynamic records").

> The former `meta` field for record-keyed content is now part of `variant`: pass an **object** to `variant`.

## Selector disambiguation

A key can declare both (e.g. a collection whose items each have a variant). Resolution order:

```
variant → item
```

So `{ variant: "promo" }` on a variant × item key returns every promo item as an array, and adding `{ item: 2 }` narrows it to a single entry.

## Frequently Asked Questions

<FAQ>

<Question title="Can several content files share the same dictionary key?">

Yes. Plain files with the same `key` are merged into one dictionary, and `priority` decides which value wins in a conflict. Adding `item` or `variant` keeps the files apart instead: `item` builds a list you read whole or one entry at a time, and `variant` gives alternatives of which one is selected.

</Question>

<Question title="How do I load translated content by database ID in React or Next.js?">

Both fields work. Use `item: "<record id>"` when the records form a list, such as products or posts, and read one with `useIntlayer("products", { item: id })`. Use an object `variant` when several fields identify an entry, such as `{ id, userId }`. An unknown ID returns `null`. See [collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
