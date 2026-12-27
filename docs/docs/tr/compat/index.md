---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "i18n kütüphaneleri için Intlayer uyumluluk adaptörleri"
description: "Mevcut i18n çözümünüzü sıfır zorlukla Intlayer'a geçirin uyumluluk adaptörleri kullanarak."
keywords:
  - uyumluluk
  - göç
  - uluslararasılaştırma
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Intlayer Uyumluluk Adaptörleri

Intlayer en popüler i18n kütüphaneleri için **uyumluluk adaptörleri** sunar; böylece büyük bir uygulamayı yeniden yazmadan taşıyabilirsiniz.

Bu adapter paketleri, mevcut i18n kütüphanelerinizle **tamamen aynı genel API'yi** ortaya koymakla birlikte, çalışma zamanında tüm çeviri işini Intlayer'a devredederler.

## Nasıl çalışır

Bir uyumluluk adaptörü kullandığınızda, uygulamanızın importlarını yeniden yazmanız veya çeviri hook'larınızı ve bileşenlerinizi nasıl kullandığınızı değiştirmenize gerek yoktur. Bunun yerine, Intlayer'ın bundler plugin'leri mevcut importlarınızı otomatik olarak Intlayer uyumluluk paketlerine takma ad olarak atarlar.

Örneğin, bir geliştirici `import { useTranslation } from 'react-i18next'` yerine `import { useTranslation } from '@intlayer/react-i18next'` kullanır (bundler plugin'i tarafından otomatik olarak yapılır) ve uygulama Intlayer sözlüklerinden sunulan çevirilerle çalışmaya devam eder. `@intlayer/*` paketinden import ettiğinizde anahtarlar Intlayer sözlüklerinize göre de tiplenir: TypeScript bundler alias'ını izlemez.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Kullanılabilir Uyumluluk Adaptörleri

Mevcut kütüphanenizi seçin ve sorunsuzca nasıl geçiş yapacağınızı öğrenin:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)

Adım adım rehberler [geçiş genel bakışında](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration.md) listelenmiştir.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer compat adapter'ları yalnızca Vite ile mi çalışır?">

Hayır. `next-intl` ve `next-i18next` bir Next.js plugin'i ile gelir, `@nuxtjs/i18n` bir Nuxt modülü ile değiştirilir ve `ngx-translate` için Vite plugin'inin yanında Angular CLI'a yönelik bir esbuild plugin'i bulunur. Diğer durumlarda import'ları `@intlayer/*` paketine yeniden adlandırıp [migration rehberlerinde](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration.md) anlatıldığı gibi bundler'ınızın Intlayer plugin'ini ekleyebilirsiniz. Astro için `astro-intlayer/compat` her adaptöre bir entegrasyon dışa aktarır.

</Question>

<Question title="Compat adapter ile Intlayer'a tam migration arasındaki fark nedir?">

Compat adapter, `t()` veya `<FormattedMessage>` gibi mevcut çağrılarınızı korur ve bunları Intlayer dictionary'lerinden sunar. Tam migration ise bu çağrıları `useIntlayer` ile değiştirir ve içeriği bileşenlerinizin yanındaki `.content.ts` dosyalarına taşır. Adapter ile başlayıp bileşenleri tek tek dönüştürebilirsiniz.

</Question>

<Question title="Compat adapter kullanmak için JSON çeviri dosyalarımı dönüştürmem gerekir mi?">

Hayır. Bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md), Intlayer'ı mevcut mesaj dosyalarınıza yönlendirir ve `format` değerlerini bildirir: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` veya `po`. Intlayer bunları build zamanında dictionary'lere derler, böylece çevirmenleriniz aynı dosyalarda çalışmayı sürdürebilir.

</Question>

</FAQ>
