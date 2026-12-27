---
createdAt: 2025-09-07
updatedAt: 2026-12-25
priority: 5
title: useIntlayer Hook Dokümantasyonu | react-intlayer
description: "React'te useIntlayer ile bir sözlüğün yerelleştirilmiş içeriğini anahtarla okuyun; tipler içerik bildirim dosyalarınızdan gelir."
keywords:
  - useIntlayer
  - sözlük
  - anahtar
  - Intlayer
  - Uluslararasılaştırma
  - Dokümantasyon
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# useIntlayer Hook Dokümantasyonu

`useIntlayer` hook’u, key’ini kullanarak bir sözlükten yerelleştirilmiş içerik almanızı sağlar. `useDictionary` üzerine kuruludur, ancak üretilen bildirimlerden sözlüğün optimize edilmiş sürümünü otomatik olarak enjekte eder.

## Kullanım

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Açıklama

Hook şu görevleri yerine getirir:

1. **Locale algılama**: `IntlayerProvider` bağlamındaki geçerli locale değerini kullanır.
2. **Sözlük enjeksiyonu**: Intlayer compiler’ın ürettiği optimize bildirimleri kullanarak, verilen key’e karşılık gelen sözlüğün içeriğini otomatik olarak enjekte eder.
3. **Çeviri işleme**: İçeriği algılanan locale’e göre çözümler ve sözlükteki `t()`, `enu()` vb. tanımları işler.
