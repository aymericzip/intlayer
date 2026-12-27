---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: vue-i18n için uyumluluk adaptörü"
description: "vue-i18n kodunuzu koruyun ve Intlayer ile sunun: @intlayer/vue-i18n paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `vueI18n()` olarak yeniden adlandırıldı"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: vue-i18n için uyumluluk adaptörü

Uygulamanız `vue-i18n` kullanıyorsa uyumluluk adaptörü onun API'sini yansıtır; bileşenlerinizi veya çeviri hook'larınızı yeniden yazmadan Intlayer'a geçebilirsiniz.

## Ne yapmalı

Başlamak için projede başlatma komutunu çalıştırın:

```bash
npx intlayer init --interactive
```

Bu, `intlayer.config.ts` dosyasını oluşturur. Ardından `vue-i18n` import'larını yönlendirmek için Vite yapılandırmanıza Intlayer eklentisini ekleyin ve `createI18n()` ile `app.use(i18n)` çağrılarını koruyun: `$t`, `<i18n-t>` ve `v-t`'yi bunlar kaydeder.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Astro ile `astro-intlayer/compat` içindeki entegrasyonu kullanın. `intlayer()` ve Vite eklentisinin yerini alır, `vue-i18n` importlarınız olduğu gibi kalır:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## Arka Planda Neler Olur

`vueI18n()`, bundler'a bir modül takma adı enjekte eder. Codebase'deki `vue-i18n`'in herhangi bir import'u `@intlayer/vue-i18n`'ye saydam olarak yeniden yönlendirilecektir.

**Arka planda, adaptör karmaşık `vue-i18n` sözdizimini doğal olarak işler:**

- **Interpolasyon & Çoğullar:** `{name}` ve list `{0}` interpolasyonlarını çözer. Pipe çoğulları (`"car | cars"`) konumsal semantiklere dayalı olarak Intlayer enumeration/plural düğümlerine dönüştürülür.
- **Biçimler:** `d()` ve `n()` gibi işlevler Intl'yi sarmalamakta, konfigürasyonunuzda tanımlanan `datetimeFormats` ve `numberFormats`'ı onurlandırmaktadır.
- **Global & Yerel Durum:** `global.locale`, Intlayer client'ı tarafından desteklenen bir `WritableComputedRef`'e eşleştirilmiştir, böylece reaktivite tamamen beklenildiği gibi davranır (örneğin `locale.value = 'fr'`).
- **Direktifler:** `v-t` direktifi kaydedilir ve normal şekilde çalışır.

Uygulamanız eskisi gibi render edilir; içerik Intlayer sözlüklerinizden gelir, bundle optimizasyonu iyileşir ve Studio entegrasyonu sağlanır. `useI18n`'i `@intlayer/vue-i18n`'den import edip bir `namespace` verdiğinizde anahtarlar tip kontrolünden geçer.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="vue-i18n JSON locale dosyalarımı Intlayer ile koruyabilir miyim?">

Evet. `{name}` placeholder'larını ve pipe plural'larını parse eden `format: "vue-i18n"` ile bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bildirin. Intlayer dosyaları build zamanında okur ve geliştirme sırasında izler.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="`createI18n()`'in `messages` seçeneğine ne olur?">

Adapter onu hâlâ arama fallback'i olarak okur, böylece kısmen migrate edilmiş bir uygulama render etmeye devam eder. Bu JSON import'ları bundle'ınızda kalır, bu yüzden dictionary'leriniz aynı key'leri kapsadığında onları kaldırın. `setLocaleMessage()` ve `mergeLocaleMessage()` gibi runtime setter'ları yalnızca bir uyarı yazar, çünkü dictionary'ler build zamanında derlenir.

</Question>

<Question title="Legacy API (`$t`, `this.$i18n`) `@intlayer/vue-i18n` ile çalışır mı?">

Evet. `app.use(i18n)`; `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` ve `$i18n`'i, ayrıca `<i18n-t>`, `<i18n-n>` ve `<i18n-d>` bileşenlerini ve `v-t` directive'ini uygulamaya kaydeder. `this.$i18n.locale` ayarlamak locale'i Intlayer client'ı üzerinden değiştirir, yani iki API tek bir aktif dili paylaşır.

</Question>

</FAQ>
