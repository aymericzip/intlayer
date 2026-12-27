---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 4
title: Next.js'de i18n ile Statik ve Dinamik Render
description: "next-intl yardımcılarının Next.js i18n rotalarını neden dinamik yaptığı ve yerelleştirilmiş sayfaların statik render edilmeye devam etmesi için ne yapılacağı."
keywords:
  - statik
  - dinamik
  - render
  - i18n
  - next.js
  - next-intl
  - intlayer
  - framework
  - middleware
  - yapılandırma
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Next.js'de i18n ile Statik ve Dinamik Render

## **next-intl** ile yaşanan sorun

- **Ne olur?**
  `useTranslations`, `getTranslations` veya herhangi bir next-intl yardımcı fonksiyonunu _Server Component_ içinde kullandığınızda, Next.js tüm rotayı **dinamik** olarak işaretler. ([Next Intl][1])

- **Neden?**
  next-intl, mevcut locale'i yalnızca istek başlığı (`x-next-intl-locale`) üzerinden `headers()` ile okur. `headers()` **dinamik bir API** olduğu için, ona dokunan her bileşen statik optimizasyonunu kaybeder. ([Next Intl][1], [Next.js][2])

- **Resmi çözüm (boilerplate)**
  1. Desteklenen her locale için `generateStaticParams` export edin.
  2. Her layout/page'de `useTranslations`'dan önce `setRequestLocale(locale)` çağırın. ([Next Intl][1])
     Bu, header bağımlılığını kaldırır, ancak artık bakımı gereken ek kodunuz olur.

## **intlayer** ile bu sorun nasıl aşılır?

**Tasarım tercihleri**

1. **Sadece route-param** – Locale, Next.js'in her sayfaya zaten ilettiği `[locale]` URL segmentinden gelir.
2. **Derleme zamanı paketleri** – Çeviriler normal ES modülleri olarak import edilir, tree-shake edilir ve derleme zamanında gömülür.
3. **Dinamik API yok** – `useIntlayer()` React context'ten okur, `headers()` veya `cookies()` kullanmaz.
4. **Az ek yapılandırma** – Sayfalarınız `app/[locale]/` altındayken, Next.js'in her locale için bir HTML dosyası üretmesi için `export { generateStaticParams } from "next-intlayer";` ekleyin.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
