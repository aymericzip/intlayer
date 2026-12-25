---
createdAt: 2026-06-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer scan: تدقيق i18n وتحسين محركات البحث لموقع"
description: تعرف على كيفية استخدام أمر scan في Intlayer CLI لقياس حجم الصفحة وتدقيق صحة i18n/SEO لأي موقع ويب.
keywords:
  - مسح
  - SEO
  - i18n
  - تدقيق
  - CLI
  - Intlayer
  - حجم الصفحة
  - حزمة
slugs:
  - doc
  - concept
  - cli
  - scan
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "إضافة فحوصات قابلية الفهرسة وترجمة العنوان / الوصف"
  - version: 9.5.11
    date: 2026-09-26
    changes: "اكتشاف استراتيجية التوجيه ومجموعة تقنيات i18n (المكتبات، TMS)؛ إضافة فحوصات التبادلية لـ hreflang و og:locale ومبدل اللغة؛ وتتبع خرائط المواقع في robots.txt وفهارس خرائط المواقع وخرائط المواقع المضغوطة بـ gzip"
  - version: 9.5.2
    date: 2026-09-12
    changes: "إضافة العلامة `--ci`"
  - version: 9.0.0
    date: 2026-06-11
    changes: "إضافة أمر scan"
author: aymericzip
---

# مسح موقع الويب

يجلب الأمر `scan` عنوان URL عامًا، ويقيس الحجم الإجمالي للصفحة، ويقيّم صحة i18n و SEO للصفحة من 0 إلى 100. وهو يفحص سمات HTML، والروابط الأساسية، وعلامات hreflang وروابط العودة المقابلة لها، و robots.txt، وخرائط المواقع، والروابط الداخلية المترجمة، ووزن اللغات في حزم JavaScript.

يوضح التقرير أيضًا كيف يرمّز الموقع اللغة في عناوين URL (استراتيجية التوجيه)، وأي إطار عمل أو مكتبة i18n أو نظام إدارة ترجمة (TMS) أو وكيل ترجمة يستخدمه. تجري [أداة فحص i18n SEO عبر الإنترنت](https://intlayer.org/i18n-seo-scanner) وملحق Intlayer لمتصفح Chrome الفحوصات نفسها.

لا توجد تبعيات إضافية مطلوبة. عند تثبيت [puppeteer](https://pptr.dev/)، يلتقط المسح أيضًا أجزاء JavaScript التي يتم تحميلها بشكل كسول (lazy-loaded) لتحليل أدق للحزمة. وبدونه، تُفحص فقط البرامج النصية المحمّلة فورًا والمعلنة في HTML.

## الاستخدام

```bash packageManager="npm"
npx intlayer scan <url>
```

```bash packageManager="yarn"
yarn intlayer scan <url>
```

```bash packageManager="pnpm"
pnpm intlayer scan <url>
```

```bash packageManager="bun"
bun x intlayer scan <url>
```

### مثال

```bash packageManager="npm"
npx intlayer scan https://example.com/fr
```

نموذج المخرجات:

```
🔍 Scanned https://example.com/fr (basic mode)

Score: 92/100
Page size: 10.60 MB (HTML 42.31 KB)
Locales: fr, en, es, de
Routing: locale prefix except for the default locale (every hreflang alternate but "en" starts with a locale segment, default locale: en)

Stack:
  Framework Next.js 15.1.0
  i18n library next-intl
  TMS Crowdin
Checks:
  ✓ html lang attribute
  ✓ html dir attribute
  ✓ locale signals consistent (lang, URL, hreflang)
  ⚠ og:locale meta tag
      Missing <meta property="og:locale">: social previews default to en_US
  ✓ page open to indexing
  ✓ canonical link
  ✓ hreflang tags
  ✓ x-default hreflang
  ✓ title and description translated
  ✓ hreflang alternates link back
  ✗ unused bundle locale content
  ✓ localized internal links
  ⚠ all internal links keep the locale
      2 internal links leave the "fr" locale (0 to another locale, 2 without locale)
        <a href="/pricing">Tarifs</a>
  ✓ crawlable language switcher
  ✓ robots.txt present
  ✓ robots.txt keeps localized URLs crawlable
  ✓ sitemap present
  ✓ sitemap lists every locale
  ✓ sitemap has alternate links
  ✓ sitemap has x-default

Bundle locale weight:
  Translations shipped: 120.50 KB
  Unused (other locales): 45.20 KB (38%)
```

## الخيارات

### `<url>` (مطلوب)

عنوان URL المراد مسحه (مثل `https://example.com`). يكفي اسم النطاق أيضًا: يُفترض `https://`.

### `--no-deep`

تخطي المسح القائم على العرض.

بشكل افتراضي، يعرض [puppeteer](https://pptr.dev/) الصفحة في متصفح بدون واجهة (headless)، ويلتقط أجزاء JavaScript المحمّلة بشكل كسول، ويقيس حجم كل استجابة محمّلة. بدون puppeteer، يتراجع الأمر إلى الوضع الأساسي.

يفرض `--no-deep` الوضع الأساسي حتى عند تثبيت puppeteer.

> مثال: `npx intlayer scan https://example.com --no-deep`

### `--json`

طباعة النتيجة الكاملة ككائن JSON بدلاً من التقرير المنسق، للبرامج النصية وخطوط أنابيب CI.

> مثال: `npx intlayer scan https://example.com --json`

### خيارات التكوين القياسية

- **`--base-dir`**: الدليل الأساسي المستخدم لتحديد موقع ملف `intlayer.config.*`.
- **`-e, --env`**: البيئة المستهدفة (على سبيل المثال `development` ، `production`).
- **`--env-file`**: المسار إلى ملف `.env` مخصص.
- **`--no-cache`**: تعطيل ذاكرة التخزين المؤقت للتكوين.
- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.
- **`--verbose`**: تمكين التسجيل التفصيلي (افتراضي في وضع CLI).
- **`--prefix`**: بادئة تسجيل مخصصة.

## استراتيجية التوجيه

يكشف النمط المشترك بين بدائل hreflang للصفحة عن استراتيجية التوجيه. إذا قلّت البدائل عن اثنين، يُستخدم عنوان URL الممسوح وحده (مستوى ثقة منخفض).

| الاستراتيجية         | مثال                                    |
| ------------------- | --------------------------------------- |
| `prefix-all`        | `/en/about`, `/fr/about`                |
| `prefix-no-default` | `/about` (اللغة الافتراضية), `/fr/about` |
| `search-params`     | `/about?lang=fr`                        |
| `subdomain`         | `fr.example.com`                        |
| `domain`            | `example.fr`, `example.de`              |
| `no-prefix`         | عنوان URL واحد لكل لغة (cookie)         |

تقرأ فحوصات الروابط والروابط الأساسية وخريطة الموقع كل عنوان URL عبر هذه الاستراتيجية. على سبيل المثال، يكون الرابط بدون بادئة صحيحًا في اللغة الافتراضية لموقع يعتمد `prefix-no-default`، بينما يخرج الرابط بدون `?lang=` من اللغة في موقع يعتمد `search-params`.

## التقنيات المكتشفة

يتم تحديد أطر العمل، ومكتبات i18n (مثل Intlayer و i18next و react-i18next و next-i18next و next-intl و use-intl و react-intl و vue-i18n و @nuxtjs/i18n و Lingui و svelte-i18n و Paraglide و ngx-translate و Transloco و Polylang و WPML…)، وأنظمة إدارة الترجمة (مثل Crowdin و Phrase و Lokalise و locize و Transifex و Tolgee و Localazy و SimpleLocalize و Localizely و Smartling و Intlayer Studio) ووكلاء الترجمة (مثل Weglot و Localize و GTranslate…) من خلال كود HTML والموارد المحملة وحزم JavaScript. كما يقرأ الوضع العميق المتغيرات العامة لـ window وملفات تعريف الارتباط.

## ما يتم فحصه

| الفحص                              | الوصف                                                                                                 | وزن النتيجة |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------- |
| `html lang`                        | سمة `<html lang>` موجودة وتمثل علامة BCP 47 صالحة                                                      | 9           |
| `html dir`                         | تم تعيين `dir="rtl"` للغات التي تكتب من اليمين إلى اليسار (`ltr` هو الافتراضي)                         | 3           |
| `locale signals consistent`        | تتطابق إشارات `<html lang>` ولغة عنوان URL ومدخل hreflang المرجعي الذاتي                              | 5           |
| `og:locale`                        | تم تعيين `og:locale` ويتطابق مع `<html lang>`                                                         | 3           |
| `page open to indexing`            | لا يوجد توجيه `noindex` أو `none` في وسوم meta `robots` و `googlebot`                                  | 10          |
| `title and description translated` | يختلف العنوان والوصف عن نظيريهما في اللغات الأخرى (يُتخطى بدون بدائل)                                   | 6           |
| `canonical`                        | يوجد رابط أساسي ولا يشير إلى إصدار لغة أخرى                                                            | 10          |
| `hreflang`                         | علامات hreflang موجودة، برموز صالحة، وعناوين URL مطلقة، وبدون تكرار ومع إشارة ذاتية                    | 9           |
| `x-default hreflang`               | بديل hreflang `x-default` موجود                                                                       | 7           |
| `hreflang alternates link back`    | تستجيب البدائل برمز 200، ولا تتم إعادة توجيهها، وترتبط مرة أخرى وتعلن عن اللغة                         | 8           |
| `localized links`                  | تشير الروابط الداخلية إلى لغة الصفحة                                                                  | 8           |
| `all links keep the locale`        | لا يقوم أي رابط داخلي بتغيير اللغة أو إسقاطها                                                          | 6           |
| `language switcher`                | توجد روابط `<a href>` قابلة للزحف تشير إلى إصدارات اللغات الأخرى                                       | 6           |
| `robots.txt present`               | يعيد `/robots.txt` استجابة 200                                                                        | 10          |
| `robots.txt localized URLs`        | لا يتم حظر الموقع ولا عناوين URL المترجمة الخاصة به لـ Googlebot                                        | 8           |
| `sitemap present`                  | تم العثور على خريطة موقع (توجيهات `Sitemap:` في robots.txt، و `/sitemap.xml`، و `/sitemap_index.xml`) | 10          |
| `sitemap locale coverage`          | يتم سرد كل لغة، وتسرد المدخلات التي تحتوي على بدائل نفسها                                              | 9           |
| `sitemap alternates`               | تحتوي خريطة الموقع على روابط بديلة `hreflang`                                                         | 8           |
| `sitemap x-default`                | تحتوي خريطة الموقع على `x-default` hreflang                                                           | 7           |
| `unused bundle content`            | لا تتضمن حزمة JS الرئيسية ترجمات للغات أخرى                                                            | 8           |

يمنح التحذير نصف الوزن. النتيجة هي المجموع الموزون للفحوصات التي تم تشغيلها، كنسبة مئوية (0-100). تطبع التحذيرات والأخطاء أولى المشاكل؛ استخدم `--json` للحصول على التفاصيل الكاملة.

## استخدام وظيفة المسح برمجياً

يتم تصدير وظيفة `scan` أيضًا من `@intlayer/cli` بحيث يمكن استدعاؤها من البرامج النصية الخاصة بك:

```ts
import { scan } from "@intlayer/cli";

await scan("https://example.com", {
  deep: false,
  json: false,
});
```

للوصول إلى مستوى أدنى ، يعيد `scanWebsite` من `@intlayer/engine/scan` كائن `ScanResult` مهيكل:

```ts
import { scanWebsite } from "@intlayer/engine/scan";

const result = await scanWebsite("https://example.com", { deep: false });
console.log(result.score, result.totalPageSize, result.events);
```
