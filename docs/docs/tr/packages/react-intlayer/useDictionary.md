---
createdAt: 2025-09-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary Hook Dokümantasyonu | react-intlayer
description: "React'te useDictionary ile kendi tanımladığınız bir sözlük nesnesini yorumlayın; çeviriler, numaralandırmalar ve daha fazlası çözümlenir."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - yerelleştirme
  - i18n
  - sözlük
  - çeviri
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# useDictionary Hook Dokümantasyonu

`useDictionary` hook’u, sözlüğe benzeyen bir nesneyi (key ve content içeren) işlemenizi ve içindeki çevirileri, enumeration’ları vb. yönetmenizi sağlar. Üretilen sözlük bildirimleri için tasarlanan `useIntlayer`’ın aksine, `useDictionary` daha esnektir ve sözlük yapısına uyan her nesneyle kullanılabilir.

## Kullanım

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Açıklama

Hook şu görevleri yerine getirir:

1. **Locale algılama**: `IntlayerProvider` bağlamındaki geçerli locale değerini kullanır.
2. **Çeviri işleme**: İçeriği algılanan locale’e göre çözümler ve nesnedeki `t()`, `enu()` vb. tanımları işler.
3. **Esnek içerik**: Verilen nesneyle doğrudan çalışır; önceden derlenen sözlüklerin parçası olmayan nesneler için uygundur. Sonuç, sözlüğün `key` değeri ve locale’e göre memoize edilir; yalnızca `content` değişirse yeniden hesaplanmaz.
