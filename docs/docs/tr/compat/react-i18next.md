---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: react-i18next için uyumluluk adaptörü"
description: "react-i18next kodunuzu koruyun ve Intlayer ile sunun: @intlayer/react-i18next paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `reactI18next()` olarak yeniden adlandırıldı"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/react-i18next: react-i18next için uyumluluk adaptörü

Kapsamlı ve ayrıntılı adım adım eğitim için lütfen tam [react-i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md) bakın.

- [react-i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md)

Intlayer'ın uyumluluk adaptörünü kullanmak, kaynak kod importlarında hiçbir değişiklik yapmadan `react-i18next`'ten geçiş yapmanıza izin verir.

## Ne yapmalı

Projeyi başlatmak için şunu çalıştırın:

```bash
npx intlayer init --interactive
```

Başlatma sırasında Intlayer, `@intlayer/react-i18next` yükleyecek ve `intlayer.config.ts` oluşturacaktır. Bundler'da (Vite gibi) Intlayer plugin'ini uygulayın:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Astro ile `astro-intlayer/compat` içindeki entegrasyonu kullanın. `intlayer()` ve Vite eklentisinin yerini alır, `react-i18next` importlarınız olduğu gibi kalır:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Arka Planda Neler Olur

`reactI18next()`, core `vite-intlayer` plugin'ini sarmalamakta ve `react-i18next` ve `i18next` için çözüm takma adları enjekte etmektedir, onları `@intlayer/react-i18next` ve `@intlayer/i18next`'e yönlendirmektedir.

- **`useTranslation` & `withTranslation`:** Intlayer'ın yerel hook'ları üzerine yeniden yazılmıştır ve sözlük anahtarlarınız için TypeScript tamamlama sunar. Ad alanlarını (örneğin `t('namespace:key')`) ve `initReactI18next` ile kaydedilen i18next instance'ında ayarlanan `fallbackNS` değerini destekler. i18next'in `CustomTypeOptions['fallbackNS']` ayarında tanımlanan ad alanlarının anahtarları da tip kontrolünden geçer. React render edilen metni zaten escape ettiği için interpolasyon değerleri HTML olarak escape edilmez.
- **Çoğullar & Bağlam:** i18next'in sonek tabanlı çoğullaştırmasını (`key_one`, `key_other`) yerel `Intl.PluralRules` ve bağlam sonekleri (`key_male`) kullanarak işler.
- **`<Trans>` Bileşeni:** `components` prop'unu, object ve array biçimlerini ve doğrudan React düğümlerinize eşlenen `<1>...</1>` sayılı etiketlerini, iç içe etiketler dahil (`<1>a <1>b</1></1>`), destekleyecek şekilde yeniden uygulanmıştır. `defaults` yoksa children varsayılan mesaj olarak, `i18nKey` de yoksa anahtar olarak kullanılır. `values` içinde geçirilen değerler metin olarak render edilir: react-i18next'te olduğu gibi, bir değerdeki markup asla bir elemana dönüşmez.
- **`i18n` Instance:** Büyük JSON dosyalarını getirmeden anahtarları doğrudan Intlayer'dan çözer, böylece bundle boyutu önemli ölçüde küçülür. `initReactI18next` ile kaydedilen veya `I18nextProvider`'a geçirilen instance'ın dili bileşenleri yönetir: `init({ lng })` ve `i18n.changeLanguage()` locale'i değiştirir ve Intlayer provider'ının locale'i (yönlendirme, depolama) onunla senkron tutulur.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer ile `initReactI18next` ve `I18nextProvider`'ı koruyabilir miyim?">

Evet. `initReactI18next` ile kaydedilen veya `I18nextProvider`'a verilen instance'ın dili bileşenlerinizi yönetir ve `i18n.changeLanguage()` locale'i değiştirir. Intlayer provider'ı onunla senkron tutulur. `resources` seçeneğini ve JSON import'larını kaldırın: adapter bunları yok sayar ve derlenmiş dictionary'leri okur.

</Question>

<Question title="`useTranslation` ile çevrilen değerim neden HTML-escape edilmiyor?">

`useTranslation` ve `<Trans>`, interpolate edilen değerleri escape etmez, çünkü React render ettiği metni zaten escape eder; iki kez escape etmek ekranda `&amp;` gibi entity'ler gösterirdi. `<Trans>`'a `values` ile verilen değerler de metin olarak render edilir, yani kullanıcının verdiği bir değerin içindeki markup asla element'e dönüşmez.

</Question>

<Question title="`react-i18next` ve `i18next` için özel bir Vite alias'ı gerekir mi?">

Hayır. `@intlayer/react-i18next/plugin`'den `reactI18next()` her iki alias'ı da ekler ve Intlayer build'ini çalıştırır, böylece import'larınız olduğu gibi kalır. TypeScript bundler alias'ını takip etmez: key'lerin dictionary'lerinize karşı kontrol edilmesini istediğiniz yerlerde `@intlayer/react-i18next`'ten import edin.

</Question>

</FAQ>
