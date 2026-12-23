---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: useIntlayer Hook Dokümantasyonu | solid-intlayer
description: "Solid'de useIntlayer ile bir sözlüğün yerelleştirilmiş içeriğini anahtarla okuyun; locale değiştikçe güncellenen reaktif değerler döner."
keywords:
  - useIntlayer
  - sözlük
  - Intlayer
  - intlayer
  - Uluslararasılaştırma
  - Dokümantasyon
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Her okuma hook'unun ikinci argümanı, locale'i veya seçiciyi döndüren bir fonksiyon olabilir"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# useIntlayer Hook Dokümantasyonu

`useIntlayer` hook'u, anahtarı kullanarak bir sözlükten yerelleştirilmiş içeriği almanıza olanak tanır. Solid'de bu hook, locale değiştiğinde otomatik olarak güncellenen reaktif bir **accessor** fonksiyonu döner.

## Kullanım

```tsx
import { useIntlayer } from "solid-intlayer";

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

1. **Locale Detection**: `IntlayerProvider` bağlamındaki mevcut locale'i kullanır.
2. **Dictionary Injection**: Sağlanan anahtara karşılık gelen sözlüğün içeriğini, Intlayer derleyicisi tarafından oluşturulan optimize edilmiş bildirimleri kullanarak otomatik olarak enjekte eder.
3. **Reactivity**: Global locale durumu değiştiğinde otomatik olarak yeniden değerlendiren bir Solid accessor (`Accessor<T>`) döner.
4. **Çeviri İşleme**: tespit edilen locale'e göre içeriği çözer, sözlükte bulunan `t()`, `enu()`, vb. tanımları işler.

## Parametreler

- **key**: İçerik bildirim dosyalarınızda tanımlandığı şekilde, sözlüğün benzersiz anahtarı.
- **localeOrSelector** (isteğe bağlı): Bir locale, bir seçici (`{ variant }`, `{ item }`, isteğe bağlı olarak `locale` ile) ya da bunlardan birini döndüren bir fonksiyon.

## Reaktif seçici

Bir Solid bileşeninin gövdesi yalnızca bir kez çalışır. Bir sinyali takip etmek için bir fonksiyon verin: hook onu reaktif kapsamında çağırır, böylece sinyal değiştiğinde içerik güncellenir.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Döndürür

Yerelleştirilmiş içeriği döndüren bir accessor fonksiyonu (`() => Content`).
