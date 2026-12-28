---
createdAt: 2026-05-10
updatedAt: 2026-12-27
priority: 6
title: "Sync PO eklentisi: Intlayer ile Gettext dosyaları"
description: Intlayer sözlüklerini Gettext PO dosyalarıyla senkronize edin. Mesajlarınızı yönetmek, çevirmek ve test etmek için Intlayer'ı kullanırken mevcut i18n yapınızı koruyun.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - çeviriler
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Eklenti, içerik kuralları lehine kullanımdan kaldırıldı"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Sync PO eklentisi ilk dokümantasyonu"
author: aymericzip
---

# Sync PO (i18n köprüleri) - Gettext PO dosyalarını Intlayer ile senkronize edin

> **v10'da kullanımdan kaldırıldı, gelecekteki bir sürümde silinecek.** Eklentiler Intlayer'ı harici bir sisteme bağlamanın yolu olmaya devam ediyor, ancak mesaj dosyaları artık buna ihtiyaç duymuyor. Bunun yerine PO dosyalarınızı bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile tanımlayın: ek paket yok, aynı dosyalar. `npx intlayer config migrate` eklentilerinizi dönüştürür.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // Lingui projesi için format: "lingui"
> ```
>
> `loadPO`, `readOnly: true` içeren bir kurala dönüşür ve `location` seçeneği `name` olur.
>
> Eklenti v10'da aşağıda açıklandığı gibi, bir uyarıyla çalışmaya devam eder. Uygulamanız PO dosyalarını kendisi okuyor ve yalnızca `.content` dosyalarında tanımlanan anahtarlara ihtiyaç duyuyorsa şimdilik tutun: içerik kuralı bunları kopyalamaz.

Intlayer'ı mevcut i18n yığınınız için bir eklenti olarak kullanın. Bu eklenti, Gettext PO mesajlarınızı Intlayer sözlükleriyle senkronize tutar, böylece şunları yapabilirsiniz:

- Mevcut PO tabanlı çeviri iş akışınızı koruyun.
- Uygulamanızı yeniden yapılandırmadan Intlayer (CLI, CI, AI sağlayıcıları, Intlayer Studio) ile mesajlarınızı yönetip çevirebilirsiniz.

## Bu eklenti ne zaman kullanılmalı?

Yalnızca uygulamanız PO dosyalarını kendisi okuyorsa ve `.content` dosyalarında tanımlanan anahtarların bunlara kopyalanması gerekiyorsa. Aksi halde bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) aynı dosyaları eklenti olmadan okur ve yazar.

## Kurulum

```bash
pnpm add -D @intlayer/sync-po-plugin
# veya
npm i -D @intlayer/sync-po-plugin
```

## Eklentiler

Bu paket iki eklenti sunar:

- `loadPO`: PO dosyalarını Intlayer sözlüklerine yükler.
  - Bu eklenti, bir kaynaktan PO dosyalarını yüklemek için kullanılır ve Intlayer sözlüklerine yüklenecektir. Tüm kod tabanını tarayabilir ve belirli PO dosyalarını arayabilir.
    Bu eklenti şu durumlarda kullanılabilir:
    - PO dosyalarınızın yükleneceği belirli bir konumu zorunlu kılan bir i18n kütüphanesi kullanıyorsanız ancak içerik bildiriminizi kod tabanınızda istediğiniz yere yerleştirmek istiyorsanız.
    - Mesajlarınızı uzak bir kaynaktan (örneğin: Intlayer Studio, bir API vb.) getirmek ve mesajlarınızı PO dosyalarında saklamak istiyorsanız.

  > Arka planda, bu eklenti tüm kod tabanını tarayacak ve belirli PO dosyalarını arayacak ve bunları Intlayer sözlüklerine yükleyecektir.
  > Bu eklentinin çıktıyı ve çevirileri PO dosyalarına geri yazmayacağını unutmayın.

- `syncPO`: PO dosyalarını Intlayer sözlükleriyle senkronize eder.
  - Bu eklenti, PO dosyalarını Intlayer sözlükleriyle senkronize etmek için kullanılır. Verilen konumu tarayabilir ve belirli PO dosyaları için kalıpla eşleşen PO'ları yükleyebilir. Bu eklenti, başka bir i18n kütüphanesi kullanırken Intlayer'ın avantajlarından yararlanmak istiyorsanız yararlıdır.

## Her iki eklentinin kullanımı

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mevcut PO dosyalarınızı Intlayer sözlükleriyle senkronize tutun
  plugins: [
    /**
     * src içindeki {key}.i18n.po kalıbıyla eşleşen tüm PO dosyalarını yükleyecektir
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Bu PO dosyalarının `./locales/en/${key}.po` adresindeki dosyalara göre öncelikli olmasını sağlar
    }),
    /**
     * Çıktıyı ve çevirileri yükleyecek ve locales dizinindeki PO dosyalarına geri yazacaktır
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## `syncPO` eklentisi

### Hızlı başlangıç

Eklentiyi `intlayer.config.ts` dosyanıza ekleyin ve mevcut PO yapınızı işaret edin.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mevcut PO dosyalarınızı Intlayer sözlükleriyle senkronize tutun
  plugins: [
    syncPO({
      // Dil başına, ad alanı başına düzen
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Alternatif: dil başına tek dosya:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Nasıl çalışır?

- Okuma: Eklenti, `source` oluşturucunuzdan PO dosyalarını bulur ve bunları Intlayer sözlükleri olarak yükler.
- Yazma: Derlemelerden ve doldurmalardan sonra, yerelleştirilmiş PO'ları aynı yollara geri yazar (uygun Gettext başlıklarıyla).
- Otomatik Doldurma: `intlayer fill` komutunu çalıştırmak varsayılan olarak yalnızca PO dosyalarınızdaki eksik çevirileri günceller.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // gerekli
  location?: string, // 'local' | 'hybrid' | 'remote' (varsayılan: yapılandırmadaki `dictionary.location`) ya da kaynak için serbest bir ad
  priority?: number, // çakışma çözümü için isteğe bağlı öncelik, varsayılan: 0
});
```

### Birden fazla PO kaynağı ve öncelik

Farklı PO kaynaklarını senkronize etmek için birden fazla `syncPO` eklentisi ekleyebilirsiniz. Bu, projenizde birden fazla çeviri kaynağınız veya farklı PO yapılarınız olduğunda kullanışlıdır.

#### Öncelik sistemi

Birden fazla eklenti aynı sözlük anahtarını hedeflediğinde, `priority` parametresi hangi eklentinin öncelikli olduğunu belirler:

- Yüksek öncelik sayıları düşük olanlara göre önceliklidir
- `.content` dosyalarının varsayılan önceliği `0`'dır
- Eklentilerin varsayılan önceliği `0`'dır
- Aynı önceliğe sahip eklentiler yapılandırmada göründükleri sıraya göre işlenir

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Birincil PO kaynağı (en yüksek öncelik)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Yedek PO kaynağı (düşük öncelik)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Eski PO kaynağı (en düşük öncelik)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Load PO eklentisi

### Hızlı başlangıç

Mevcut PO dosyalarını Intlayer sözlükleri olarak almak için eklentiyi `intlayer.config.ts` dosyanıza ekleyin. Bu eklenti salt okunurdur (diske yazma yapılmaz):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Kaynak ağacınızın herhangi bir yerinde bulunan PO mesajlarını alın
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Eklenti örneği başına tek bir dil yükle (yapılandırma defaultLocale değerine varsayılan olarak ayarlanır)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternatif: dil başına düzen, hala salt okunur (yalnızca seçilen dil yüklenir):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Bu kalıptan yalnızca Locales.FRENCH dosyaları yüklenecektir
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Nasıl çalışır?

- Keşfetme: `source` oluşturucunuzdan bir glob oluşturur ve eşleşen PO dosyalarını toplar.
- Alım: Her PO dosyasını sağlanan `locale` ile bir Intlayer sözlüğü olarak yükler.
- Salt Okunur: Çıktı dosyalarını yazmaz veya biçimlendirmez; gidiş-dönüş senkronizasyonuna ihtiyacınız varsa `syncPO` kullanın.
- Otomatik Doldurma: yok. Dosyalar salt okunurdur, bu yüzden `intlayer fill` bunlar için hata bildirir. Doldurmak için `syncPO` kullanın.

### API

```ts
loadPO({
  // PO dosyalarınıza giden yolları oluşturun. Yapınızda dil segmenti yoksa `locale` isteğe bağlıdır
  source: ({ key, locale }) => string,

  // Bu eklenti örneği tarafından yüklenen sözlükler için hedef dil
  // configuration.internationalization.defaultLocale değerine varsayılan olarak ayarlanır
  locale?: Locale,

  // Kaynağı tanımlamak için isteğe bağlı etiket
  location?: string, // 'local' | 'hybrid' | 'remote' (varsayılan: yapılandırmadaki `dictionary.location`) ya da kaynak için serbest bir ad

  // Diğer kaynaklara karşı çakışma çözümü için kullanılan öncelik
  priority?: number, // varsayılan: 0
});
```

### Davranış ve kurallar

- `source` maskeniz bir dil yer tutucusu içeriyorsa, yalnızca seçilen `locale` için dosyalar alınır.
- Maskenizde `{key}` segmenti yoksa sözlük anahtarı "index" olur.
- Anahtarlar, `source` oluşturucunuzdaki `{key}` yer tutucusunun değiştirilmesiyle dosya yollarından türetilir.
- Eklenti yalnızca bulunan dosyaları kullanır ve eksik dilleri veya anahtarları uydurmaz.
- Eklenti bir `fill` yolu tanımlamaz: `intlayer fill` bu dosyalara yazmaz.

## Çakışma çözümü

Aynı çeviri anahtarı birden fazla PO kaynağında mevcut olduğunda:

1. En yüksek önceliğe sahip eklenti nihai değeri belirler
2. Düşük öncelikli kaynaklar eksik anahtarlar için geri dönüş olarak kullanılır
3. Bu, yeni yapılara kademeli olarak geçerken eski çevirileri korumanıza olanak tanır

## CLI

Senkronize edilmiş PO dosyaları diğer `.content` dosyaları gibi değerlendirilecektir. Bu, senkronize edilmiş PO dosyaları için tüm intlayer komutlarının kullanılabilir olacağı anlamına gelir. Şunlar dahildir:

- Eksik çeviri olup olmadığını test etmek için `intlayer content test`
- Senkronize edilmiş PO dosyalarını listelemek için `intlayer content list`
- Eksik çevirileri doldurmak için `intlayer fill`
- Senkronize edilmiş PO dosyalarını göndermek (push) için `intlayer push`
- Senkronize edilmiş PO dosyalarını çekmek (pull) için `intlayer pull`

Daha fazla ayrıntı için [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) sayfasına bakın.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

## Sınırlamalar (güncel)

- Üçüncü taraf kütüphaneleri hedeflerken ekleme veya çoğul/ICU desteği yoktur.
- Görsel düzenleyici henüz Intlayer dışı çalışma zamanları için mevcut değildir.
- Yalnızca PO senkronizasyonu; PO dışı katalog biçimleri desteklenmez.

## Bu neden önemli?

- Uygulamanız mevcut i18n kütüphanesini korur: yeniden yazılacak bileşen yoktur.
- PO dosyalarınızdaki eksik mesajlar Intlayer CLI ile, CI içinde veya kendi yapay zeka sağlayıcınızla çevrilir.
- Yeni içerikleri PO dosyalarınızın yanındaki `.content` dosyalarında tanımlayabilir ve Intlayer'a adım adım geçebilirsiniz.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer PO dosyalarındaki çoğul biçimleri ve msgctxt'i destekliyor mu?">

`msgctxt` içeren mesajlar desteklenir: context, dictionary key'inin parçasıdır, böylece aynı `msgid`'nin farklı çevirileri olabilir. Çoğul mesajlar (`msgid_plural`) henüz dictionary'lere eşlenmez. Intlayer PO dosyasını geri yazdığında kendi `msgstr[n]` biçimleriyle dosyada kalırlar, bu yüzden onları Gettext araçlarınızla çevirmeye devam edin.

</Question>

<Question title="Intlayer ile sync edilen bir PO dosyasındaki fuzzy kayıtlara ne olur?">

Intlayer, Gettext gibi fuzzy veya boş bir `msgstr`'yi çevrilmemiş sayar. Varsayılan locale'de kayıt `msgid`'si olarak okunur. Diğer locale'lerde dictionary'nin dışında bırakılır, böylece dosya `syncPO` ile sync edildiğinde `intlayer fill` onu çevirebilir. Yeni çeviri `msgstr`'nin yerini alır ve `fuzzy` flag'ini temizler.

</Question>

</FAQ>
