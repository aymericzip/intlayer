---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Ekleme: çevrilmiş içerikte değişkenler"
description: "Intlayer'ın insert() düğümü ve {{placeholder}}'larla çevrilmiş metinlere dinamik değerler ekleyin; tipler içerik bildiriminden gelir."
keywords:
  - Ekleme
  - Dinamik İçerik
  - Yer Tutucular
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON örnekleri, `nodeType` yerine geçen `$insert` anahtarını kullanıyor"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Ekleme içeriğinin otomatik süslemesi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Ekleme İçeriği / Intlayer'da Ekleme

## Ekleme Nasıl Çalışır

`insert` fonksiyonu, `{{name}}` veya `{{age}}` gibi dize içindeki yer tutucuları işaretler; uygulamanız bunları çalışma zamanında doldurur.

React Intlayer veya Next Intlayer ile her yer tutucunun değerini içeren bir nesne geçin. Intlayer dizeyi değerler yerine konmuş olarak gösterir.

## Ekleme İçeriğini Ayarlama

Eklemeleri bir içerik modülünde bildirin.

<Tabs>
  <Tab label="Elle Sarma" value="manual-wrapping">
    Eklemeyi `insert` fonksiyonuyla bildirin.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Merhaba, adım {{name}} ve {{age}} yaşındayım!"),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Merhaba, adım {{name}} ve {{age}} yaşındayım!",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Otomatik Algılama" value="automatic-detection">
    Intlayer, `{{name}}` gibi ekleme işaretleri içeren dizeleri otomatik olarak dönüştürür.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Merhaba, adım {{name}} ve {{age}} yaşındayım!",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Merhaba, adım {{name}} ve {{age}} yaşındayım!",
      },
    }
    ```

  </Tab>
</Tabs>

> `.content.json` ve `.content.yaml` dosyalarında `$insert` anahtarı, TypeScript'teki `insert()` fonksiyonu gibi bir ekleme bildirir. Değeri bir string ya da string üreten bir düğümdür, örneğin `{ "$insert": { "$t": { … } } }`. [JSON ve YAML dosyalarında içerik düğümleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#json-ve-yaml-dosyalarında-icerik-dugumleri) bölümüne bakın.

## React Intlayer ile Ekleme İçeriğini Kullanma

Bir React bileşeninde anahtarı `react-intlayer` içindeki `useIntlayer` ile okuyun, ardından her yer tutucuyu değerine eşleyen bir nesneyle eklemeyi çağırın.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Çıktı: "Merhaba, adım John ve 30 yaşındayım!" */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Aynı eklemeyi farklı değerlerle yeniden kullanabilirsiniz */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da çevrilmiş bir string'e değişken nasıl eklenir?">

`t()`'yi `insert()` ile sarın. Her dil placeholder'ı dil bilgisinin gerektirdiği yere koyar:

```ts
greeting: insert(t({ en: "Hello {{name}}", ja: "{{name}}さん、こんにちは" }));
```

Bileşeninizde `greeting({ name: "Alice" })` çağırın. TypeScript bundan sonra node'un hangi placeholder adlarını beklediğini bilir.

</Question>

<Question title="Bir placeholder değeri eksikse ne olur?">

Intlayer placeholder'ı boş string ile değiştirir, yani ekranda süslü parantezler görünmez ama cümle tuhaf okunabilir. TypeScript ile üretilen tipler beklenen placeholder adlarını listeler ve birini atlayan çağrıyı bildirir. API'den gelen değerler runtime'da yine `undefined` olabilir, bu yüzden vermeden önce varsayılan değer atayın.

</Question>

</FAQ>

## Ek Kaynaklar

İlgili dokümantasyon:

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
