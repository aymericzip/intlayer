---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## Arka Planda Neler Olur

`vueI18nVitePlugin`, bundler'a bir modül takma adı enjekte eder. Codebase'deki `vue-i18n`'in herhangi bir import'u `@intlayer/vue-i18n`'ye saydam olarak yeniden yönlendirilecektir.

**Arka planda, adaptör karmaşık `vue-i18n` sözdizimini doğal olarak işler:**

- **Interpolasyon & Çoğullar:** `{name}` ve list `{0}` interpolasyonlarını çözer. Pipe çoğulları (`"car | cars"`) konumsal semantiklere dayalı olarak Intlayer enumeration/plural düğümlerine dönüştürülür.
- **Biçimler:** `d()` ve `n()` gibi işlevler Intl'yi sarmalamakta, konfigürasyonunuzda tanımlanan `datetimeFormats` ve `numberFormats`'ı onurlandırmaktadır.
- **Global & Yerel Durum:** `global.locale`, Intlayer client'ı tarafından desteklenen bir `WritableComputedRef`'e eşleştirilmiştir, böylece reaktivite tamamen beklenildiği gibi davranır (örneğin `locale.value = 'fr'`).
- **Direktifler:** `v-t` direktifi kaydedilir ve normal şekilde çalışır.

Uygulamanız eskisi gibi render edilir; içerik Intlayer sözlüklerinizden gelir, bundle optimizasyonu iyileşir ve Studio entegrasyonu sağlanır. `useI18n`'i `@intlayer/vue-i18n`'den import edip bir `namespace` verdiğinizde anahtarlar tip kontrolünden geçer.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
