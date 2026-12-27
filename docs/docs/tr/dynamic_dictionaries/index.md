---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dinamik sözlükler: koleksiyonlar ve varyantlar"
description: Intlayer'in dinamik sözlük özelliklerine, koleksiyonlar ve varyantlar, genel bakış; esnek, çalışma zamanında yönlendirilen i18n içeriği oluşturmak için.
keywords:
  - Dinamik sözlükler
  - Koleksiyonlar
  - Varyantlar
  - Intlayer
  - Uluslararasılaştırma
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Build optimizasyonu ve yükleme davranışı eklendi"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Dinamik kayıtlar varyantlara birleştirildi, `variant` artık bir dize veya nesne kabul ediyor"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Dinamik sözlükler özelliğinin yayımlanması"
author: aymericzip
---

# Dinamik sözlükler

Üst düzeydeki iki meta veri alanı, bir anahtarın birden fazla statik sözlük tutmasını sağlar. Bunlar, sarmalayıcı fonksiyon olmadan içerik dosyasında bildirilir.

| Özellik                                                                                                            | Meta veri alanı                           | `useIntlayer` içindeki seçici                     |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------- |
| [Koleksiyonlar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/collections.md) | `item: N`                                 | `{ item: N }`                                     |
| [Varyantlar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md)       | `variant: "name"` _veya_ `variant: { … }` | `{ variant: "name" }` _veya_ `{ variant: { … } }` |

İkisi de locale argümanıyla birleşir ve `importMode` ile lazy loading destekler.

## Hangisini ne zaman kullanmalı

- **Koleksiyonlar**: ayrı dosyalarda yönetilen sıralı öğe listesi (SSS girdileri, blog gönderileri, ürünler).
- **Varyantlar**: adlandırılmış veya yapılandırılmış içerik alternatifleri:
  - A/B testleri, sezonluk afişler veya özellik bayrakları için bir **dize** varyantı;
  - Studio kayıtları, kullanıcıya özel metin veya bir alan kümesiyle adreslenen herhangi bir içerik için bir **nesne** varyantı (eski "dinamik kayıtlar").

> Kayıt anahtarlı içerik için eski `meta` alanı artık `variant` içindedir: `variant`'a bir **nesne** geçin.

## Seçici belirsizlik giderme

Bir anahtar ikisini de bildirebilir (ör. her öğesinin bir varyantı olan koleksiyon). Çözümleme sırası:

```
variant → item
```

Böylece variant × item anahtarında `{ variant: "promo" }`, tüm promo öğelerini bir dizi olarak döndürür ve `{ item: 2 }` eklemek bunu tek bir girdiye daraltır.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Birkaç content dosyası aynı dictionary key'ini paylaşabilir mi?">

Evet. Aynı `key`'e sahip düz dosyalar tek dictionary'de birleştirilir ve çakışmada hangi değerin kazanacağını `priority` belirler. `item` veya `variant` eklemek ise dosyaları ayrı tutar: `item` tümünü veya tek tek okuduğunuz bir liste oluşturur, `variant` ise içinden biri seçilen alternatifler verir.

</Question>

<Question title="React veya Next.js'te veritabanı ID'sine göre çevrilmiş içerik nasıl yüklenir?">

İki alan da işe yarar. Kayıtlar ürün veya yazı gibi bir liste oluşturuyorsa `item: "<record id>"` kullanın ve birini `useIntlayer("products", { item: id })` ile okuyun. Bir kaydı `{ id, userId }` gibi birkaç alan tanımlıyorsa nesne `variant` kullanın. Bilinmeyen ID `null` döndürür. [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/collections.md) sayfasına bakın.

</Question>

</FAQ>
