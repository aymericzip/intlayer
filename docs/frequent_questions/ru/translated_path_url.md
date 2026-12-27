---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Можно ли перевести путь URL?
description: "Да: Intlayer умеет переводить пути URL, например /about в /ru/o-nas, с помощью перезаписи URL, настроенной для каждой локали."
keywords:
  - массив
  - контент
  - объявление
  - intlayer
  - промежуточное ПО
  - прокси
  - переписывание
  - префикс
  - локаль
  - url
slugs:
  - frequent-questions
  - translated-path-url
author: aymericzip
---

# Можно ли переводить URL?

Да! Intlayer поддерживает пользовательские правила перезаписи URL (rewrites), позволяющие задать путь для каждой локали. Например:

```bash
en -> /product
fr -> /fr/produit
es -> /es/producto
```

Для этого настройте раздел `routing` в файле `intlayer.config.ts`.

Подробнее о реализации см. в [документации по пользовательской перезаписи URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_url_rewrites.md).

Такие URL можно генерировать программно с помощью функций `getMultilingualUrl` и `getLocalizedUrl`: они учитывают ваши правила перезаписи.

```ts
import { getLocalizedUrl, Locales } from "intlayer";

const url = getLocalizedUrl("/product", Locales.FRENCH);

console.log(url); // /fr/produit (если настроено)
```
