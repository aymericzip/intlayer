---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "@intlayer/nuxtjs-i18n: @nuxtjs/i18n için uyumluluk adaptörü"
description: "@nuxtjs/i18n kodunuzu koruyun ve Intlayer ile sunun: @intlayer/nuxtjs-i18n paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: @nuxtjs/i18n için uyumluluk adaptörü

`@intlayer/nuxtjs-i18n`, uygulamanızı Intlayer'a taşımak için `@nuxtjs/i18n`'in yerini alan bir Nuxt modülüdür.

## Ne yapmalı

Projeyi başlatmak için şunu çalıştırın:

```bash
npx intlayer init --interactive
```

Bu, `intlayer.config.ts` dosyasını oluşturur. Ardından `nuxt.config.ts` içindeki `modules` dizisinde `@nuxtjs/i18n` yerine `@intlayer/nuxtjs-i18n` yazın.

## Arka Planda Neler Olur

`@nuxtjs/i18n`, `vue-i18n`'i sarmalamakta, Nuxt'a özgü routing composable'ları (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`) sağlamaktadır.

- **Çeviriler:** Bunları `@intlayer/vue-i18n` composer'ı yönetir (`vue-i18n` biçimleri, pipe çoğulları, reaktivite). Modül `useI18n()`'i otomatik import eder ve `#i18n` için alias tanımlar, ancak `vue-i18n` için tanımlamaz: bu import'ları `@intlayer/vue-i18n` olarak değiştirin.
- **Routing:** Intlayer'ın yerelleştirilmiş URL yardımcılarını kullanarak routing composable'larını yansıtır.
- **Konfigürasyon:** Locale'ler, varsayılan locale ve yönlendirme `intlayer.config.ts`'den gelir; `nuxt.config.ts`'de kalan bir `i18n` anahtarı yok sayılır.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
