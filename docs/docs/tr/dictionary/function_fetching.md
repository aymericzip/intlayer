---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Function fetching: fonksiyonlardan içerik yükleyin"
description: "Intlayer içeriğini senkron veya asenkron fonksiyonlardan tanımlayın; örneğin derleme sırasında bir API'den çeviri çekin."
keywords:
  - Fonksiyon Getirme
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Fonksiyon Getirme

Bir içerik alanı senkron veya asenkron bir fonksiyon olabilir. Intlayer onu build sırasında çalıştırıp sonucu saklar; sonuç bir JSON nesnesi ya da string veya sayı gibi basit bir değer olmalıdır.

> Uyarı: fonksiyon getirme şu anda JSON içerik bildiriminde ve uzak içerik bildirim dosyalarında mevcut değildir.

## Fonksiyon Bildirimleri

Senkron bir fonksiyon:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "Bu, bir fonksiyon tarafından oluşturulan içeriktir",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Bu, bir fonksiyon tarafından oluşturulan içeriktir"
  }
}
```

`text` fonksiyonu bir string döndürür. React'te `react-intlayer` gibi bir yorumlayıcı paketle gösterin.

## Asenkron Fonksiyon Getirme

Asenkron bir fonksiyon harici bir kaynaktan veri çekebilir veya sahte veri döndürebilir.

Bu örnek bir sunucu isteğini taklit eder:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Sunucudan getirmeyi simüle etmek için 200ms bekleyin
  return await setTimeout(200).then(() => "Bu, sunucudan getirilen içeriktir");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON dosyasından içerik getirmenin bir yolu yok, bunun yerine .ts veya .js dosyası kullanın
```

`fakeFetch`, sunucu yanıt süresini taklit etmek için bekler. Intlayer onu çalıştırıp sonucu `text` içeriği olarak kullanır.

## Uzak İçeriği Getirme

Bir içerik alanına promise de atayabilirsiniz. Intlayer sözlükleri oluştururken onu bekler ve çözülen değeri gömer:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
JSON dosyasından içerik getirmenin bir yolu yok, bunun yerine .ts veya .js dosyası kullanın
```

> İstek derleme zamanında çalışır, bu nedenle getirilen veri sözlüğe gömülmüş bir anlık görüntüdür. Yenilemek için sözlüklerinizi yeniden oluşturun.

## React Bileşenlerinde Fonksiyon Tabanlı İçeriği Kullanma

Bir React bileşeninde `react-intlayer` içindeki `useIntlayer`'ı içerik ID'siyle çağırın:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Çıktı: Bu, bir fonksiyon tarafından oluşturulan içeriktir */}
      <p>{asyncFunctionContent.text}</p>
      {/* Çıktı: Bu, sunucudan getirilen içeriktir */}
    </div>
  );
};

export default MyComponent;
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Bir API'den fetch edilen çeviriler nasıl yenilenir?">

Dictionary'leri yeniden build edin, örneğin `npx intlayer build` ile, veya yeniden deploy edin. Fonksiyon build sırasında çalışır ve sonucu bir snapshot'tır, yani API'nizdeki bir değişiklik çalışan uygulamaya ulaşmaz. Editörlerin deploy olmadan değişiklik yayınlaması gerekiyorsa Intlayer Studio ile [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) kullanın.

</Question>

<Question title="Bir content fonksiyonu geçerli locale'i alabilir mi?">

Hayır. Intlayer onu dictionary için bir kez, argümansız çağırır. Her dili içeren bir `t()` node'u döndürün; okuyan bileşen doğru olanı seçer.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="Content fonksiyonu içinde API anahtarı kullanabilir miyim?">

Evet, onu `process.env`'den okuyun. Fonksiyon dictionary'leri build eden makinede Node.js'te çalışır ve yalnızca dönüş değeri saklanır, yani döndürmediğiniz sürece anahtar client bundle'ına ulaşmaz. Değişkenin CI veya hosting build ortamınızda da tanımlı olduğundan emin olun.

</Question>

<Question title="Build sırasında API isteği başarısız olursa ne olur?">

Fonksiyon hata fırlatırsa veya promise reject olursa Intlayer hatayı loglar ve static alanları dahil o dictionary'yi dışarıda bırakır. İçeriğin her zaman var olması gerekiyorsa hataları fonksiyon içinde yakalayıp fallback metin döndürün. `fetch` 404 veya 500'de reject etmediği için HTTP durumunu da kontrol edin.

</Question>

</FAQ>
