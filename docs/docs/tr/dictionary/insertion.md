---
createdAt: 2025-09-07
updatedAt: 2026-12-22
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

Intlayer'da ekleme içeriği, `insertion` fonksiyonu aracılığıyla gerçekleştirilir ve bir dizedeki yer tutucu alanlarını (örneğin `{{name}}` veya `{{age}}`) çalışma zamanında dinamik olarak değiştirilebilir olarak tanımlar. Bu yaklaşım, uygulamanızdan geçirilen verilere göre içeriğin belirli bölümlerinin belirlendiği esnek, şablon benzeri dizeler oluşturmanıza olanak sağlar.

React Intlayer veya Next Intlayer ile entegre edildiğinde, her yer tutucu için değerleri içeren veri nesnesini sağlamanız yeterlidir ve Intlayer yer tutucuların değiştirildiği içerikle otomatik olarak işler.

## Ekleme İçeriğini Ayarlama

Intlayer projenizde ekleme içeriğini ayarlamak için, ekleme tanımlarınızı içeren bir içerik modülü oluşturun.

<Tabs>
  <Tab label="Elle Sarma" value="manual-wrapping">
    Ekleme içeriğini açıkça bildirmek için `insert` fonksiyonunu kullanın.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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
    Dize yaygın ekleme göstergeleri (örneğin `{{name}}`) içeriyorsa, Intlayer bunu otomatik olarak dönüştürecektir.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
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

Bir React bileşeninde ekleme içeriğini kullanmak için, `react-intlayer` paketinden `useIntlayer` hook'unu içe aktarın ve kullanın. Bu hook, belirtilen anahtar için içeriği alır ve içeriğinizdeki her yer tutucuyu görüntülemek istediğiniz değere eşleyen bir nesne geçmenizi sağlar.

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

## Ek Kaynaklar

Yapılandırma ve kullanım hakkında daha detaylı bilgi için aşağıdaki kaynaklara başvurun:

- [Intlayer CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [React Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [Next Intlayer Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)

Bu kaynaklar, çeşitli ortamlar ve çerçevelerde Intlayer'ın kurulumu ve kullanımı hakkında daha fazla bilgi sunar.
