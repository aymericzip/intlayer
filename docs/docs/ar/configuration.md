---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "إعدادات Intlayer (intlayer.config.ts)"
description: تعرف على كيفية إعداد Intlayer لتطبيقك. افهم الإعدادات والخيارات المختلفة المتاحة لتخصيص Intlayer وفقًا لاحتياجاتك.
keywords:
  - الإعدادات
  - الإعداد
  - التخصيص
  - Intlayer
  - الخيارات
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "نقل `codeDir` و`excludedPath` و`outputFormat` إلى `system`، وإعادة تسمية `liveSync` إلى `liveContent`. يستثني `excludedPath` افتراضيًا `out` ومخرجات البناء الأخرى، ويقرأ الأسماء مثل `.gitignore`، ويسري أيضًا على الاستخراج. توثيق `flags` و`experiments` و`database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "استبدال `content.contentDir` و`content.fileExtensions` و`compiler.output` و`compiler.noMetadata` و`compiler.dictionaryKeyPrefix` و`dictionary.fill` وإضافات المزامنة بقواعد المحتوى. ينتقل `codeDir` و`excludedPath` إلى `system`، وينتقل `watch` و`formatCommand` إلى `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "تم تقسيم `editor` إلى `auth` و`editor` و`studio` و`liveContent`: تنتقل بيانات الاعتماد و`applicationURL` إلى `auth`، و`cmsURL` و`backendURL` إلى `studio`، وحقول `liveSync*` إلى `liveContent`، ويصبح `editorURL` هو `editor.url`. شغّل `npx intlayer config migrate` لتحديث ملف الإعدادات"
  - version: 10.0.0
    date: 2026-12-17
    changes: "أصبح `liveSyncURL` اختياريًا ويقبل origin فقط: توجد مسارات live تحت `/_intlayer`، على origin الصفحة عند عدم تعيينه. القيمة الافتراضية لـ `liveSyncPort` هي منفذ `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "استبعاد ملفات test و spec افتراضياً في `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "إضافة الحقل `preset` لوراثة ملفات الإعدادات"
  - version: 9.9.7
    date: 2026-12-02
    changes: "استخراج `description` افتراضيًا؛ إضافة الخيارات `compiler.extractAttributes`، `compiler.extractComponentProps` و`compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "تفعيل التحليلات افتراضيًا عند تثبيت `@intlayer/analytics`"
  - version: 9.1.3
    date: 2026-08-06
    changes: "جعل `routing.enableProxy` ثلاثي الحالات: غير محدد (auto)، `true`، `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "إضافة إعدادات `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "إضافة خيار `format` إلى تكوين القاموس"
  - version: 8.9.4
    date: 2026-05-12
    changes: "إضافة دعم لمزود LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "إضافة خياري `prune` و `minify` إلى إعدادات البناء"
  - version: 8.7.0
    date: 2026-04-03
    changes: "إضافة خيار `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "إضافة تمثيل الكائن لكل لغة لـ 'compiler.output' و 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "نقل 'baseDir' من إعدادات 'content' إلى إعدادات 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "تحديث خيارات المترجم، إضافة دعم لـ 'output' و 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "تحديث خيارات المترجم"
  - version: 8.1.5
    date: 2026-02-23
    changes: "إضافة خيار المترجم 'build-only' وبادئة القاموس"
  - version: 8.0.6
    date: 2026-02-12
    changes: "إضافة دعم لمزودي Open Router و Alibaba و Amazon و Google Vertex Bedrock و Fireworks و Groq و Hugging Face و Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "إضافة `dataSerialization` إلى إعدادات الذكاء الاصطناعي"
  - version: 8.0.0
    date: 2026-01-24
    changes: "تم تغيير اسم وضع الاستيراد `live` إلى `fetch` لوصف الآلية الأساسية بشكل أفضل."
  - version: 8.0.0
    date: 2026-01-22
    changes: "تم نقل إعدادات البناء `importMode` إلى إعدادات `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "إضافة خيار `rewrite` إلى إعدادات التوجيه"
  - version: 8.0.0
    date: 2026-01-18
    changes: "فصل إعدادات النظام عن إعدادات المحتوى. نقل المسارات الداخلية إلى خاصية `system`. إضافة `codeDir` لفصل ملفات المحتوى عن تحويل الكود."
  - version: 8.0.0
    date: 2026-01-18
    changes: "إضافة خيارات القاموس `location` و `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "إضافة دعم لصيغ ملفات JSON5 و JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "إضافة خيار `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "إضافة إعدادات `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "استبدال `middleware` بإعدادات `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "إضافة خيار `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "تحديث خيار `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "إضافة خيار `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "إزالة حقول `dictionaryOutput` و `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "إضافة وضع الاستيراد `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "استبدال حقل `hotReload` بـ `liveSync` وإضافة حقول `liveSyncPort` و `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "استبدال `activateDynamicImport` بخيار `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "تغيير `contentDir` الافتراضي من `['src']` إلى `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "إضافة أوامر `docs`"
author: aymericzip
---

# الإعدادات

## نظرة عامة

تسمح لك ملفات إعدادات Intlayer بتخصيص جوانب مختلفة من الإضافة، مثل تدويل التطبيق (i18n)، والبرمجيات الوسيطة (middleware)، وإدارة المحتوى. يوفر هذا المستند وصفاً مفصلاً لكل خاصية في الإعدادات.

## جدول المحتويات

<TOC/>

## دعم ملفات الإعدادات

يقبل Intlayer صيغ ملفات الإعدادات التالية: JSON، JS، MJS، و TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## مثال لملف الإعدادات

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * مثال لملف إعدادات Intlayer مع جميع الخيارات المتاحة.
 */
const config: IntlayerConfig = {
  /**
   * يبني الإعدادات على ملف إعدادات Intlayer آخر.
   * تُحَلّ المسارات انطلاقًا من الملف الذي يصرّح بها
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * إعدادات التدويل (Internationalization).
   */
  internationalization: {
    /**
     * قائمة اللغات المدعومة في التطبيق.
     * الافتراضي: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * قائمة اللغات المطلوبة التي يجب تعريفها في كل قاموس.
     * إذا كانت فارغة، فستكون جميع اللغات مطلوبة في وضع `strict`.
     * الافتراضي: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * مستوى الصرامة للمحتوى المترجم.
     * - "strict": يلقي خطأ إذا كانت اللغة المعلنة مفقودة أو غير معلنة.
     * - "inclusive": يلقي تحذيراً إذا كانت اللغة المعلنة مفقودة.
     * - "loose": يقبل أي لغة موجودة.
     * الافتراضي: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * اللغة الافتراضية المستخدمة كاحتياطي في حالة عدم العثور على اللغة المطلوبة.
     * الافتراضي: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * الإعدادات التي تتحكم في عمليات القاموس والسلوك عند فقدان المحتوى.
   */
  dictionary: {
    /**
     * يتحكم في طريقة استيراد القواميس.
     * - "static": استيراد ثابت أثناء البناء.
     * - "dynamic": استيراد ديناميكي باستخدام Suspense.
     * - "fetch": يُجلب أثناء التشغيل من Live Content.
     * الافتراضي: "static"
     */
    importMode: "static",

    /**
     * صيغة الرسائل الافتراضية للقواميس.
     * - "intlayer": صيغة Intlayer الأصلية.
     * - "icu": صيغة رسائل ICU (next-intl وreact-intl…).
     * - "i18next": صيغة الاستيفاء في i18next.
     * - "vue-i18n": صيغة vue-i18n.
     * - "po": صيغة GNU gettext.
     * الافتراضي: "intlayer"
     */
    format: "intlayer",

    /**
     * الموقع الفعلي لملفات القاموس.
     * - "local": مخزنة في نظام الملفات المحلي.
     * - "remote": مخزنة في Intlayer Studio.
     * - "hybrid": مخزنة محلياً وفي Intlayer Studio.
     * - "plugin" (أو أي سلسلة مخصصة): يتم توفيرها بواسطة إضافة أو مصدر مخصص.
     * الافتراضي: "local"
     */
    location: "local",

    /**
     * ما إذا كان سيتم تحويل المحتوى تلقائياً (مثلMarkdown إلى HTML).
     * الافتراضي: false
     */
    contentAutoTransformation: false,
  },

  /**
   * إعدادات التوجيه والبرمجيات الوسيطة.
   */
  routing: {
    /**
     * إستراتيجية التوجيه حسب اللغة.
     * - "prefix-no-default": بادئة لجميع اللغات باستثناء الافتراضية (مثلاً: /dashboard، /fr/dashboard).
     * - "prefix-all": بادئة لجميع اللغات (مثلاً: /en/dashboard، /fr/dashboard).
     * - "no-prefix": لا توجد لغة في رابط URL.
     * - "search-params": استخدام ?locale=...
     * الافتراضي: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * يفعّل وكيل توجيه اللغات في Intlayer (البرمجية الوسيطة).
     * يتولى اكتشاف اللغة وإعادة التوجيه وإعادة الكتابة في dev وpreview وSSR.
     * - غير محدد (auto): تُبقي خوادم dev وpreview التوجيه معتمدًا على الرابط،
     *   متجاهلةً اللغة المخزّنة في ملفات تعريف الارتباط والترويسات. تظل البادئات
     *   تُحلّ، وتظل اللغة تُحفظ، ويظل اكتشاف Accept-Language ساريًا.
     *   في الإنتاج يتصرف مثل `true`.
     * - true: السلوك الكامل في جميع البيئات.
     * - false: بدون توجيه للغات.
     * الافتراضي: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * أين يتم تخزين اللغة التي يختارها المستخدم.
     * الخيارات: 'cookie' أو 'localStorage' أو 'sessionStorage' أو 'header' أو مصفوفة منها.
     * الافتراضي: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * المسار الأساسي لروابط التطبيق.
     * الافتراضي: ""
     */
    basePath: "",

    /**
     * قواعد إعادة كتابة رابط URL مخصصة للمسارات في لغات معينة.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * يربط اللغات بأسماء نطاقات الاستضافة للتوجيه القائم على النطاق.
     * ستكون روابط URL لهذه اللغات مطلقة (مثلاً: https://intlayer.cn/).
     * النطاق يشير إلى اللغة، لذا لا يتم إضافة بادئة لغة إلى المسار.
     * الافتراضي: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * مكان المحتوى: ملفات `.content`، ملفات رسائل مكتبة،
   * أهداف الاستخراج وأهداف الترجمة بالذكاء الاصطناعي.
   * الافتراضي: كل ملفات `.content.*` في المشروع.
   */
  content: [
    {
      // المحتوى المستخرج من المكوّنات يوضع بجانبها
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // ملفات رسائل مكتبة موجودة
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * بيانات الاعتماد التي تربط المشروع بمنصة Intlayer.
   */
  auth: {
    /**
     * مفتاح وصول المشروع، من Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * رابط تطبيقك للتحقق من المصدر (origin).
     * الافتراضي: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * إعدادات المحرر المرئي.
   */
  editor: {
    /**
     * ما إذا كان المحرر المرئي مفعلاً.
     * الافتراضي: false
     */
    enabled: true,

    /**
     * المنفذ لخادم المحرر المحلي.
     * الافتراضي: 8000
     */
    port: 8000,

    /**
     * الرابط العام للمحرر.
     * الافتراضي: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * إعدادات Intlayer Studio.
   */
  studio: {
    /**
     * يحمّل قواميس Intlayer Studio أثناء البناء.
     * الافتراضي: true
     */
    enabled: true,

    /**
     * رابط Intlayer Studio.
     * الافتراضي: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * رابط خادم واجهة برمجة التطبيقات (API) الخلفي.
     * الافتراضي: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * أي جانب يفوز عندما يوجد القاموس محليًا وفي Studio.
     * الافتراضي: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * إعداد Live Content.
   *
   * حدّث محتوى تطبيقك في الإنتاج
   * دون إعادة بنائه أو إعادة نشره.
   */
  liveContent: {
    /**
     * ما إذا كانت تحديثات المحتوى أثناء التشغيل مفعّلة.
     * الافتراضي: false
     */
    enabled: true,
  },

  /**
   * إعدادات التحليلات (analytics).
   */
  analytics: {
    /**
     * ما إذا كان جمع بيانات التحليلات مفعّلاً (مشاهدات الصفحات، حالات ظهور المحتوى، أحداث A/B).
     * يتطلب تثبيت `@intlayer/analytics` وضبط `auth.clientId` من أجل الإسناد (attribution).
     * الافتراضي: true
     */
    enabled: true,

    /**
     * المللي ثانية بين عمليات الإرسال المجمّعة التلقائية إلى الخادم الخلفي.
     * الافتراضي: 20000
     */
    flushInterval: 20000,

    /**
     * نسبة الجلسات المراد تسجيلها، من 0 (لا شيء) إلى 1 (الكل).
     * الافتراضي: 1
     */
    sampleRate: 1,
  },

  /**
   * إعدادات الترجمة والتوليد باستخدام الذكاء الاصطناعي.
   */
  ai: {
    /**
     * مزود الذكاء الاصطناعي المستخدم.
     * الخيارات: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * الافتراضي: 'openai'
     */
    provider: "openai",

    /**
     * النموذج المستخدم من المزود المختار.
     */
    model: "gpt-5.6-terra",

    /**
     * مفتاح واجهة برمجة التطبيقات (API key) للمزود.
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * السياق العام لتوجيه الذكاء الاصطناعي عند توليد الترجمات.
     */
    applicationContext: "هذا تطبيق لحجز السفر.",

    /**
     * الرابط الأساسي لواجهة برمجة تطبيقات الذكاء الاصطناعي.
     */
    baseURL: "http://localhost:3000",

    /**
     * تسلسل البيانات
     *
     * الخيارات:
     * - "json": افتراضي، موثوق؛ يستهلك المزيد من الوحدات (tokens).
     * - "toon": حات سريعة، استهلاك أقل للوحدات، أقل استقراراً من JSON.
     *
     * الافتراضي: "json"
     */
    dataSerialization: "json",
  },

  /**
   * إعدادات البناء والتحسين.
   */
  build: {
    /**
     * وضع تنفيذ البناء.
     * - "auto": بناء تلقائي أثناء بناء التطبيق.
     * - "manual": يتطلب أمر بناء صريح.
     * الافتراضي: "auto"
     */
    mode: "auto",

    /**
     * ما إذا كان سيتم مراقبة التغييرات وإعادة توليد القواميس أثناء التطوير.
     * الافتراضي: true في وضع التطوير
     */
    watch: true,

    /**
     * أمر لتنسيق ملفات المحتوى التي يكتبها Intlayer.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * ما إذا كان سيتم تحسين الحزمة الناتجة عن طريق إزالة القواميس غير المستخدمة.
     * الافتراضي: true في الإنتاج
     */
    optimize: true,

    /**
     * ما إذا كان سيتم ضغط القواميس لتقليل حجم الحزمة.
     * الافتراضي: true
     */
    minify: true,

    /**
     * ما إذا كان سيتم حذف المفاتيح غير المستخدمة في القواميس.
     * الافتراضي: true
     */
    prune: true,

    /**
     * تجميع أجزاء القاموس لكل لغة حسب حدود تقسيم الشيفرة التي تستخدمها، بحيث تجلب
     * الصفحة المحمّلة بتكاسل محتواها في طلب واحد.
     * الافتراضي: true
     *
     * ملاحظة:
     * - ينطبق فقط على القواميس التي تستخدم `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * تحميل القاموس مع الجزء الذي يستخدمه، بدلاً من جلبه بعد عرض ذلك الجزء. تُعرض
     * القراءات بشكل متزامن بدلاً من التعليق، لذا لم تعد حالة التحميل تومض أثناء
     * التنقل.
     * الافتراضي: true
     *
     * ملاحظة:
     * - يتم انتظار اللغة المحددة فقط، لذا تنزّل الصفحة اللغة التي تعرضها فحسب.
     */
    dictionariesPreload: true,

    /**
     * ما إذا كان ينبغي للبناء التحقق من أنواع TypeScript.
     * الافتراضي: false
     */
    checkTypes: false,
  },

  /**
   * إعدادات السجل (Logger).
   */
  log: {
    /**
     * مستوى السجل.
     * - "default": تسجيل قياسي.
     * - "verbose": تسجيل تصحيح مفصل.
     * - "disabled": لا يوجد تسجيل.
     * الافتراضي: "default"
     */
    mode: "default",

    /**
     * بادئة لجميع الرسائل في السجل.
     * الافتراضي: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * إعدادات النظام (حالات الاستخدام المتقدمة)
   */
  system: {
    /**
     * مجلدات الكود الذي يُحسَّن ويُستخرج منه المحتوى.
     * أضف مجلدات الكود الموجودة خارج المشروع، مثل نظام التصميم.
     * الافتراضي: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * الأنماط المستبعدة من البحث عن المحتوى ومن الاستخراج.
     * تعيينه يستبدل القائمة الافتراضية.
     * الافتراضي: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * صيغ نقاط الدخول المولَّدة للقواميس.
     * الافتراضي: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * المجلد لتخزين القواميس المترجمة.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * المجلد لتوسيع الوحدات (module augmentation).
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * المجلد لتخزين القواميس غير المدمجة.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * المجلد لتخزين أنواع القواميس.
     */
    typesDir: ".intlayer/types",

    /**
     * المجلد حيث يتم الاحتفاظ بملفات التطبيق الرئيسية.
     */
    mainDir: ".intlayer/main",

    /**
     * المجلد حيث يتم الاحتفاظ بملفات الإعدادات المحولة برمجياً.
     */
    configDir: ".intlayer/config",

    /**
     * المجلد لملفات التخزين المؤقت (cache).
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * إعدادات المترجم (حالات الاستخدام المتقدمة)
   */
  compiler: {
    /**
     * ما إذا كان سيتم تفعيل المترجم.
     *
     * - false: تعطيل المترجم.
     * - true: تفعيل المترجم.
     * - "build-only": تخطي المترجم أثناء التطوير لبدء أسرع.
     *
     * الافتراضي: false
     */
    enabled: true,

    /**
     * ما إذا كان سيتم حفظ المكونات بعد تحويلها.
     * بهذه الطريقة، يمكن تشغيل المترجم مرة واحدة لتحويل التطبيق ثم إزالته.
     */
    saveComponents: false,
  },

  /**
   * مخططات Zod، بالاسم.
   * - تتحقق من محتوى القاموس (حقل `schema` الخاص به).
   * - تعرّف جداول Intlayer Database (انظر `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: المخططات التي تصبح جداول، وخياراتها.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * أعلام الميزات (feature flags)، بالمفتاح. اقرأها بـ `useFlag` أو `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * تجارب على الأعلام: من يحصل على أي قيمة،
   * والقواميس والجداول التي تتبع العلم.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## مرجع دليل الإعدادات

يوضح ما يلي معالم الإعدادات المختلفة المتاحة في Intlayer.

### إعدادات التدويل (Internationalization)

تحدد الإعدادات المتعلقة بتدويل التطبيق، بما في ذلك اللغات المتاحة واللغة الافتراضية.

| الحقل             | الوصف                                                                     | النوع      | الافتراضي            | مثال                 | ملاحظة                                                                                                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------- | ---------- | ------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | قائمة اللغات المدعومة في التطبيق.                                         | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                 |
| `requiredLocales` | قائمة اللغات المطلوبة في التطبيق.                                         | `string[]` | `[]`                | `[]`                 | • إذا كانت فارغة، فستكون جميع اللغات مطلوبة في وضع `strict`. <br/> • تأكد من تعريف اللغات المطلوبة أيضاً في حقل `locales`.                                                                                                                                       |
| `strictMode`      | يضمن تنفيذاً قوياً للمحتوى المترجم باستخدام TypeScript.                     | `string`   | `'inclusive'`       |                      | • إذا كان `"strict"`: تطلب الدالة `t` تعريف كل لغة معلنة - يلقي خطأ إذا كانت إحداها مفقودة أو غير معلنة. <br/> • إذا كان `"inclusive"`: يحذر من اللغات المفقودة ولكنه يسمح باستخدام اللغات الموجودة غير المعلنة. <br/> • إذا كان `"loose"`: يقبل أي لغة موجودة. |
| `defaultLocale`   | اللغة الافتراضية المستخدمة كاحتياطي في حالة عدم العثور على اللغة المطلوبة. | `string`   | `Locales.ENGLISH`   | `'en'`               | تُستخدم لتحديد اللغة عندما لا يتم تحديدها في رابط URL أو الكوكيز أو الهيدر.                                                                                                                                                                                       |

### إعدادات المصادقة (Auth)

يحدد بيانات الاعتماد التي تربط المشروع بمنصة Intlayer (Studio وLive Content وIntlayer Database وfeature flags والتحليلات) وعنوان URL للتطبيق.

| الحقل            | الوصف                                                                                                                                                                | النوع                             | الافتراضي    | مثال                                                                                            | ملاحظة                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | يسمح لحزم intlayer بالتحقق من الهوية على الخادم الخلفي عبر oAuth2. انتقل إلى [Intlayer Studio](https://studio.intlayer.org/projects) للحصول على رمز الوصول الخاص بك. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | يجب الحفاظ على سريته؛ استخدم متغيرات البيئة.                                                                          |
| `clientSecret`   | يسمح لحزم intlayer بالتحقق من الهوية على الخادم الخلفي عبر oAuth2. انتقل إلى [Intlayer Studio](https://studio.intlayer.org/projects) للحصول على رمز الوصول الخاص بك. | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | يجب الحفاظ على سريته؛ استخدم متغيرات البيئة.                                                                          |
| `applicationURL` | رابط التطبيق.                                                                                                                                                        | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • يُستخدم لتقييد مصدر (origin) المحرر لأسباب أمنية. <br/> • إذا تم تعيينه على `'*'`، يمكن الوصول إلى المحرر من أي مصدر. |

### إعدادات المحرر (Editor)

تحدد إعدادات المحرر المرئي المدمج، بما في ذلك منفذ الخادم وحالة التفعيل.

| الحقل     | الوصف                                              | النوع     | الافتراضي                  | مثال                                                                                            | ملاحظة                                                                                                                                                                                          |
| --------- | -------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | ما إذا كان ينبغي للتطبيق التواصل مع المحرر المرئي. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • إذا كان `false` ، فلا يمكن للمحرر التواصل مع التطبيق. <br/> • يؤدي تعطيله لبيئات معينة إلى زيادة الأمان.                                                                                       |
| `port`    | المنفذ المستخدم بواسطة خادم المحرر المرئي.         | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                |
| `url`     | رابط خادم المحرر.                                  | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • يُستخدم لتقييد المصادر التي يمكنها التواصل مع التطبيق. <br/> • إذا تم تعيينه على `'*'`، يمكن الوصول إليه من أي مصدر. <br/> • يجب تعيينه إذا تم تغيير المنفذ أو استضافة المحرر على نطاق مختلف. |

### إعدادات Intlayer Studio

تحدد مكان تشغيل Intlayer Studio وكيفية دمج قواميسه مع القواميس المحلية.

| الحقل                        | الوصف                                                         | النوع     | الافتراضي                        | مثال                            | ملاحظة                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | يحمّل قواميس Studio أثناء الـ build.                           | `boolean` | `true`                          | `false`                         | يتطلب `auth.clientId` و`auth.clientSecret`.                                                                                         |
| `url`                        | رابط Intlayer Studio.                                         | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                     |
| `backendURL`                 | رابط الخادم الخلفي.                                           | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                     |
| `dictionaryPriorityStrategy` | إستراتيجية أولوية القواميس عند وجود قواميس محلية وعن بعد معاً. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: يعطي الأولوية للقواميس البعيدة على المحلية. <br/> • `'local_first'`: يعطي الأولوية للقواميس المحلية على البعيدة. |

### إعدادات Live Content (Live Content)

يحدّث Live Content محتوى تطبيق قيد التشغيل، في الإنتاج أيضًا، دون إعادة بنائه أو إعادة نشره. تصل التعديلات التي تُجرى في Intlayer Studio أو المحرر المرئي إلى الصفحات المفتوحة. راجع [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/live-sync.md).

| الحقل     | الوصف                                                                                    | النوع     | الافتراضي                    | مثال                      | ملاحظة                                                                                                                               |
| --------- | ---------------------------------------------------------------------------------------- | --------- | --------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | يحدّث الصفحات المفتوحة عندما يتغير المحتوى في Studio أو المحرر المرئي أو الواجهة الخلفية. | `boolean` | `false`                     | `true`                    | • البناء بدون Live Content يزيل كوده من الحزمة.<br/>• تقرأ الصفحات المحتوى من `intlayer live`: استضِفه قرب التطبيق.                  |
| `port`    | المنفذ الذي يستمع عليه `intlayer live` عند تشغيله بدون منافذ (بدون proxy).               | `number`  | منفذ `url`، وإلا `4000`      | `4000`                    |                                                                                                                                     |
| `url`     | origin الخاص بـ `intlayer live`، بدون مسار. توجد مسارات live دائمًا تحت `/_intlayer`.     | `string`  | `undefined` (origin الصفحة) | `'http://localhost:4000'` | • اتركه غير معيّن مع وضع proxy (`intlayer live 3000:4143`).<br/>• عيّنه عندما يعمل `intlayer live` على منفذه الخاص، ومع React Native. |

### إعدادات التحليلات (Analytics)

يحدد الإعدادات المتعلقة بتحليلات Intlayer: جمع بيانات حول المحتوى الذي يُعرض فعليًا للمستخدمين (مشاهدات الصفحات، حالات ظهور المحتوى) وتمكين اختبارات A/B على المحتوى.

التحليلات مفعّلة افتراضيًا (opt-out): يبدأ الجمع بمجرد تثبيت حزمة [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md) **و** تكوين مفتاح مشروع (`auth.clientId`) من أجل الإسناد. اضبط `analytics.enabled` على `false`، أو لا تثبّت الحزمة، وتتم إزالة تكامل التحليلات بالكامل من حزمة تطبيقك (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/analytics.md)

| الحقل           | الوصف                                                                     | النوع     | الافتراضي | المثال  | ملاحظة                                                                                                                             |
| --------------- | ------------------------------------------------------------------------- | --------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | يُفعّل جمع بيانات التحليلات (مشاهدات الصفحات، حالات ظهور المحتوى، أحداث A/B). | `boolean` | `true`   | `false` | يتطلب تثبيت `@intlayer/analytics` وضبط `auth.clientId` من أجل الإسناد؛ وإلا تبقى التحليلات معطّلة حتى لو كانت `enabled` تساوي `true`. |
| `flushInterval` | المللي ثانية بين عمليات الإرسال المجمّعة التلقائية إلى الخادم الخلفي.       | `number`  | `20000`  | `10000` |                                                                                                                                   |
| `sampleRate`    | نسبة الجلسات المراد تسجيلها، من `0` (لا شيء) إلى `1` (الكل).               | `number`  | `1`      | `0.5`   | أخذ العينات حتمي لكل جلسة، لذا فإن الجلسة المسجَّلة تُبلّغ عن جميع أحداثها (دون قوائم تحويل جزئية).                                   |

### إعدادات التوجيه (Routing)

الإعدادات التي تتحكم في سلوك التوجيه، بما في ذلك بنية رابط URL، وتخزين اللغة، وإدارة البرمجيات الوسيطة.

| الحقل         | الوصف                                                                                                                                                                | النوع                                                                                                                                                                                                        | الافتراضي               | مثال                                                                                                                                                                                                  | ملاحظة                                                                                                                                                                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | وضع توجيه رابط URL لإدارة اللغات.                                                                                                                                     | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (الإنجليزية) أو `/fr/dashboard` (الفرنسية). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: تتم إدارة اللغة بوسائل أخرى. `'search-params'`: `/dashboard?locale=fr` | لا يؤثر على إدارة الكوكيز أو تخزين اللغات.                                                                                                                                                                                                                                                                                              |
| `enableProxy` | يفعّل وكيل توجيه اللغات في Intlayer (البرمجية الوسيطة).                                                                                                               | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                                | • غير محدد (auto): تتجاهل خوادم dev وpreview اللغة المخزّنة في ملفات تعريف الارتباط/الترويسات كمصدر لإعادة التوجيه؛ وتظل البادئات والحفظ واكتشاف `Accept-Language` سارية. في الإنتاج يتصرف مثل `true`.<br/>• `true`: السلوك الكامل في كل مكان.<br/>• `false`: بدون توجيه للغات. في Next.js تصبح البرمجية الوسيطة `intlayerProxy` مجرد ممر. |
| `storage`     | إعدادات تخزين اللغة على العميل.                                                                                                                                      | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                    | انظر جدول معالم التخزين أدناه.                                                                                                                                                                                                                                                                                                         |
| `basePath`    | المسار الأساسي لروابط التطبيق.                                                                                                                                        | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                           | إذا كان التطبيق يعمل على العنوان `https://example.com/my-app` ، فإن الـ basePath هو `'/my-app'` وتصبح الروابط `https://example.com/my-app/en`.                                                                                                                                                                                         |
| `rewrite`     | قواعد إعادة كتابة رابط URL مخصصة تتجاوز وضع التوجيه الافتراضي لمسارات معينة. تدعم المعاملات الديناميكية `[param]`.                                                     | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | انظر المثال أدناه                                                                                                                                                                                     | • لقواعد إعادة الكتابة أولوية على `mode`. <br/> • يعمل مع Next.js و Vite. <br/> • تقوم `getLocalizedUrl()` بتطبيق القواعد المناسبة تلقائياً. <br/> • انظر [إعادة كتابة روابط URL المخصصة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/custom_url_rewrites.md).                                                        |
| `domains`     | يربط اللغات بأسماء نطاقات الاستضافة للتوجيه القائم على النطاق. عند تعيينه، تستخدم روابط URL للغة ذلك النطاق كقاعدة (رابط URL مطلق) ولا يتم إضافة بادئة لغة إلى المسار. | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                           | • البروتوكول الافتراضي هو `https://` عندما لا يتم تضمينه في اسم الاستضافة.<br/>• النطاق نفسه يحدد اللغة، لذا لا يتم إضافة بادئة `/zh/`.<br/>• `getLocalizedUrl('/', 'zh')` يرجع `https://intlayer.zh/`.                                                                                                                                    |

**مثال لـ `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // إستراتيجية احتياطية
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### معالم التخزين (Storage)

| القيمة             | ملاحظة                                                                                                                                                                                                                    | الوصف                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `'cookie'`         | • للامتثال للقانون العام لحماية البيانات (GDPR)، تأكد من الحصول على موافقة المستخدم بشكل صحيح. <br/> • قابل للتخصيص عبر `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`). | يخزن اللغة في الكوكيز - يمكن الوصول إليها على كل من العميل والخادم. |
| `'localStorage'`   | • لا تنتهي صلاحيته إلا إذا تم مسحه صراحة. <br/> • لا يمكن لـ Intlayer Proxy الوصول إليه. <br/> • قابل للتخصيص عبر `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                                   | يخزن اللغة في المتصفح دون حد زمني - من جانب العميل فقط.             |
| `'sessionStorage'` | • يتم مسحه عند إغلاق التبويب/النافذة. <br/> • لا يمكن لـ Intlayer Proxy الوصول إليه. <br/> • قابل للتخصيص عبر `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).                                   | يخزن اللغة طوال مدة جلسة الصفحة - من جانب العميل فقط.               |
| `'header'`         | • مفيد لطلبات واجهة برمجة التطبيقات (API). <br/> • لا يمكن لجانب العميل الوصول إليه. <br/> • قابل للتخصيص عبر `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                          | يخزن أو يمرر اللغة عبر ترويسات HTTP - من جانب الخادم فقط.           |

#### سمات الكوكيز (Cookies Attributes)

عند استخدام التخزين في الكوكيز، يمكن تعيين سمات إضافية:

| الحقل      | الوصف                                                                                               | النوع                                                 |
| ---------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | اسم الكوكيز. الافتراضي: `'INTLAYER_LOCALE'`                                                          | `string`                                              |
| `domain`   | نطاق الكوكيز. الافتراضي: `undefined`                                                                 | `string`                                              |
| `path`     | مسار الكوكيز. الافتراضي: `undefined`                                                                 | `string`                                              |
| `secure`   | يتطلب HTTPS. الافتراضي: `undefined`                                                                  | `boolean`                                             |
| `httpOnly` | علامة HTTP-only. الافتراضي: `undefined`                                                               | `boolean`                                             |
| `sameSite` | سياسة SameSite.                                                                                     | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | رقم يمثل الأيام منذ الإنشاء؛ تاريخ (أو سلسلة ISO للتاريخ) هو تاريخ انتهاء مطلق. الافتراضي: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | العمر بالثواني منذ الإنشاء. له الأسبقية على `expires`. الافتراضي: `undefined`                          | `number`                                              |

#### سمات التخزين (Storage Attributes)

عند استخدام localStorage أو sessionStorage:

| الحقل  | الوصف                                                 | النوع                                            |
| ------ | ----------------------------------------------------- | ------------------------------------------------ |
| `type` | نوع التخزين.                                          | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | اسم المفتاح في التخزين. الافتراضي: `'INTLAYER_LOCALE'` | `string`                                         |

#### أمثلة للإعدادات

فيما يلي بعض الأمثلة الشائعة للإعدادات لهيكل التوجيه v7 الجديد:

**الإعدادات الأساسية (الافتراضية)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**الإعدادات مع الامتثال لـ GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**وضع معاملات البحث (Search Params)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**وضع بدون بادئة مع تخزين مخصص**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**إعادة كتابة روابط URL مخصصة مع مسارات ديناميكية**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // احتياطي للمسارات غير المعاد كتابتها
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### إعدادات المحتوى (Content)

يسرد `content` قواعد المحتوى: أين توجد ملفات `.content` وملفات الرسائل، وأين يكتب المترجم المحتوى المستخرج، وأين تذهب الترجمات بالذكاء الاصطناعي. بدونه، تُقرأ كل ملفات `.content.*` في المشروع.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

راجع [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) لكل الحقول ومتغيرات المسارات والصيغ والوصفات.

### إعدادات النظام

المسارات التي يقرأها Intlayer ويكتب فيها. اضبط `codeDir` عندما يوجد جزء من كودك خارج المشروع، و`excludedPath` لاستبعاد المجلدات؛ أما بقية الحقول فهي داخلية ونادرًا ما تتغير.

| الحقل                     | الوصف                                                                         | النوع                    | القيمة الافتراضية                                                                                                                                                                                                             | مثال                                       | ملاحظة                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | المجلد الأساسي للمشروع.                                                        | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | يُستخدم لحل جميع المجلدات المتعلقة بـ Intlayer.                                                                                                                                                                                                                                                                                                                                     |
| `dictionariesDir`         | مسار المجلد لتخزين قواميس التوطين.                                            | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `moduleAugmentationDir`   | المجلد المخصص لتعزيز الوحدات، مما يسمح بتحسين اقتراحات IDE والتحقق من الأنواع. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | تأكد من تضمينها في `tsconfig.json`.                                                                                                                                                                                                                                                                                                                                                |
| `unmergedDictionariesDir` | المجلد لتخزين القواامس غير المدمجة.                                           | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `typesDir`                | المجلد لتخزين أنواع القاموس.                                                  | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `mainDir`                 | المجلد حيث يتم تخزين ملفات التطبيق الرئيسية.                                  | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `configDir`               | المجلد حيث يتم تخزين ملفات الإعدادات.                                          | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `cacheDir`                | المجلد حيث يتم تخزين ملفات الذاكرة المؤقتة.                                   | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `remoteDictionariesDir`   | المجلد الذي تُخزَّن فيه القواميس المحمّلة من Studio.                              | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `dynamicDictionariesDir`  | مجلد القواميس لكل لغة الخاص بـ `importMode: 'dynamic'`.                       | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `fetchDictionariesDir`    | مجلد قواميس `importMode: 'fetch'`.                                            | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `tempDir`                 | مجلد الملفات المؤقتة.                                                         | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                    |
| `flagsDir`                | مجلد القيم الحالية لأعلام الميزات (`flags.json`).                               | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | يُحتفَظ به عند البناء النظيف: `flags.json` قابل للتعديل.                                                                                                                                                                                                                                                                                                                             |
| `codeDir`                 | مجلدات الكود الذي يُحسَّن ويُستخرج منه المحتوى.                                   | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • أضف مجلدات الكود الموجودة خارج المشروع، مثل نظام التصميم.<br/>• المكوّنات التي تُستخرج وأماكنها يحددها `code` في قواعد المحتوى.                                                                                                                                                                                                                                                    |
| `excludedPath`            | أنماط glob المستبعدة من البحث عن المحتوى وفحص الكود.                          | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • لا تُقرأ الملفات المطابقة كمحتوى، ولا يستخرج منها المترجم ولا `intlayer extract` ولا إضافة VS Code أي محتوى.<br/>• كما في `.gitignore`، ينطبق الاسم (`generated`) أو `**/generated/**` على أي عمق، بينما يبدأ المسار (`src/legacy/**`) من جذر المشروع.<br/>• يُقرأ المجلد الذي تحدده قاعدة محتوى أو `codeDir` حتى لو كان داخل مجلد مستبعد.<br/>• تعيين القيمة يستبدل القائمة الافتراضية. |
| `outputFormat`            | صيغ نقاط الدخول المولَّدة للقواميس.                                             | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | احتفظ فقط بالصيغة التي يقرؤها أداة التجميع لديك لكتابة ملفات أقل.                                                                                                                                                                                                                                                                                                                  |

### إعدادات القاموس (Dictionary)

إعدادات تتحكم في عمليات القاموس وتوليد المحتوى. يُحدَّد مكان الترجمات بالذكاء الاصطناعي عبر الحقل `fill` في [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

يخدم تكوين القاموس هذا غرضين رئيسيين:

1. **القيم الافتراضية**: حدد القيم الافتراضية عند إنشاء ملفات إعلان المحتوى
2. **سلوك الاحتياطي**: وفر قيماً احتياطية عند عدم تحديد حقول معينة، مما يسمح لك بتحديد سلوك عملية القاموس عالمياً

لمزيد من المعلومات حول ملفات إعلان المحتوى وكيفية تطبيق قيم التكوين، راجع [وثائق ملف المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [وثائق ملف المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

| الحقل                       | الوصف                                                                                                       | النوع                                                                                                    | الافتراضي     | مثال                     | ملاحظة                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description`               | يساعد المحرر و Studio على فهم الغرض من القاموس. يُستخدم أيضاً كسياق لتوليد الترجمات باستخدام الذكاء الاصطناعي. | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                |
| `locale`                    | يحول القاموس إلى صيغة خاصة بلغة محددة. تصبح كل حقل معلن عقدة ترجمة. إذا غاب، يُعتبر القاموس متعدد اللغات.    | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | استخدم هذا إذا كان القاموس مخصصاً للغة واحدة معينة، بدلاً من ترجمات متعددة.                                                                                                                                                                                                                                                                                                       |
| `contentAutoTransformation` | يحول سلاسل المحتوى تلقائياً إلى عقد ذات أنواع (markdown أو HTML أو إدراج).                                    | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`. <br/> • HTML : `<div>Title</div>` → `html('<div>Title</div>')`. <br/> • إدراج : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                   |
| `location`                  | يشير إلى مكان تخزين ملفات القاموس وكيفية مزامنتها مع Studio.                                                | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: إدارة محلية فقط. <br/> • `'remote'`: إدارة عن بعد فقط (Studio). <br/> • `'hybrid'`: إدارة محلية وعن بعد معاً. <br/> • `'plugin'` أو سلسلة مخصصة: إدارة بواسطة إضافة أو مصدر مخصص.                                                                                                                                                                                  |
| `importMode`                | يتحكم في طريقة استيراد القواميس.                                                                            | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: استيراد ثابت. <br/> • `'dynamic'`: استيراد ديناميكي عبر Suspense. <br/> • `'fetch'`: يُجلب أثناء التشغيل من Live Content؛ ويعود إلى `'dynamic'` عند الفشل.<br/> • يتطلب إضافات `@intlayer/babel` و `@intlayer/swc`. <br/> • يجب الإعلان عن المفاتيح بشكل ثابت. <br/> • يتم تجاهله إذا تم إيقاف `optimize`. <br/> • لا يؤثر على `getIntlayer` أو `getDictionary` إلخ. |
| `format`                    | تنسيق الرسالة الافتراضي لجميع القواميس في المشروع.                                                           | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: تنسيق intlayer الأصلي.<br/>• `'icu'`: تنسيق رسالة ICU.<br/>• `'i18next'`: تنسيق i18next.<br/>• `'vue-i18n'`: تنسيق Vue I18n.<br/>• `'po'`: تنسيق GNU Gettext PO.                                                                                                                                                                                                |
| `priority`                  | أولوية القاموس. تفوز القيم الأعلى على القيم الأدنى عند حل التعارضات بين القواميس.                             | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                |
| `title`                     | يساعد في التعرف على القاموس في المحرر و Studio.                                                             | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                |
| `tags`                      | يصنف القواميس ويوفر سياقاً أو تعليمات للمحرر والذكاء الاصطناعي.                                               | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                |

### إعدادات السجل (Log)

المعالم لتخصيص مخرجات سجل Intlayer.

| الحقل    | الوصف                         | النوع                                                          | الافتراضي        | مثال             | ملاحظة                                                                                          |
| -------- | ----------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | ---------------------------------------------------------------------------------------------- |
| `mode`   | يشير إلى وضع السجل.           | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: يسجل المزيد من المعلومات لتصحيح الأخطاء. <br/> • `'disabled'`: يوقف السجل تماماً. |
| `prefix` | بادئة لجميع الرسائل في السجل. | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                                |

### إعدادات الذكاء الاصطناعي (AI)

الإعدادات التي تتحكم في ميزات الذكاء الاصطناعي في Intlayer، بما في ذلك المزود، والنموذج، ومفتاح واجهة برمجة التطبيقات.

هذه الإعدادات اختيارية إذا كنت مسجلاً في [Intlayer Studio](https://studio.intlayer.org/projects) بمفتاح وصول. سيقوم Intlayer تلقائياً بإدارة حل الذكاء الاصطناعي الأكثر كفاءة وملاءمة للتكاليف لاحتياجاتك. استخدام الخيارات الافتراضية يضمن أفضل دعم طويل الأمد حيث يتم تحديث Intlayer باستمرار لاستخدام أحدث النماذج.

إذا كنت تفضل استخدام مفتاح واجهة برمجة تطبيقات خاص بك أو نموذج محدد، يمكنك تعريف إعدادات الذكاء الاصطناعي الخاصة بك.
سيتم استخدام إعدادات الذكاء الاصطناعي هذه عالمياً في بيئة Intlayer الخاصة بك. ستستخدم أوامر CLI هذه الإعدادات افتراضياً لأوامر مثل `fill` ، وكذلك SDK ، والمحرر المرئي ، و Studio. يمكنك تجاوز هذه القيم الافتراضية لحالات استخدام معينة عبر معاملات الأوامر.

يدعم Intlayer العديد من مزودي الذكاء الاصطناعي لتحقيق أقصى قدر من المرونة. حالياً، المزودون المدعومون هم:

- **OpenAI** (الافتراضي)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| الحقل                | الوصف                                                                                                                 | النوع                                                                                                                                                                                                                                                                                                                                                                                                                                                | الافتراضي    | مثال                                                          | ملاحظة                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `provider`           | المزود المستخدم لميزات الذكاء الاصطناعي في Intlayer.                                                                   | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | يحتاج المزودون المختلفون إلى مفاتيح واجهة برمجة تطبيقات مختلفة ولهم أسعار مختلفة.                                                                                        |
| `model`              | النموذج المستخدم لميزات الذكاء الاصطناعي.                                                                              | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | لا يوجد      | `'gpt-5.6-terra'`                                             | يعتمد النموذج المحدد على المزود.                                                                                                                                         |
| `temperature`        | يتحكم في عشوائية ردود الذكاء الاصطناعي.                                                                                | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | لا يوجد      | `0.1`                                                         | درجة حرارة أعلى = أكثر إبداعاً وأقل قابلية للتنبؤ.                                                                                                                        |
| `apiKey`             | مفتاح واجهة برمجة التطبيقات الخاص بك للمزود المختار.                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | لا يوجد      | `process.env.OPENAI_API_KEY`                                  | يجب الحفاظ على سريته؛ استخدم متغيرات البيئة.                                                                                                                             |
| `applicationContext` | سياق إضافي حول تطبيقك لمساعدة الذكاء الاصطناعي في توليد ترجمات أكثر دقة (المجال، الجمهور المستهدف، النبرة، المصطلحات). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | لا يوجد      | `'سياق تطبيقي الخاص'`                                         | يمكن استخدامه لإضافة قواعد (مثلاً: `"لا يجب عليك تحويل روابط URL"`).                                                                                                         |
| `baseURL`            | الرابط الأساسي لواجهة برمجة تطبيقات الذكاء الاصطناعي.                                                                   | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | لا يوجد      | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | يمكن أن يشير إلى نقطة نهاية محلية أو مخصصة لواجهة برمجة تطبيقات الذكاء الاصطناعي.                                                                                         |
| `dataSerialization`  | صيغة تسلسل البيانات لميزات الذكاء الاصطناعي.                                                                           | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: افتراضي، موثوق؛ يستهلك المزيد من الوحدات. <br/> • `'toon'`: وحدات أقل، أقل استقراراً. <br/> • يتم تمرير المعاملات الإضافية إلى النموذج كسياق (جهد التفكير إلخ). |

### إعدادات البناء (Build)

المعالم التي تتحكم في كيفية قيام Intlayer بتحسين وترجمة تدويل تطبيقك.

يتم تطبيق خيارات البناء على إضافات `@intlayer/babel` و `@intlayer/swc`.

> في وضع التطوير، يستخدم Intlayer استيراداً ثابتاً للقواميس لتبسيط عملية التطوير.

> أثناء التحسين، سيقوم Intlayer باستبدال استدعاءات القواميس لتحسين تقسيم الكود (chunking) بحيث تستورد الحزمة الناتجة القواميس المستخدمة فعلياً فقط.

| الحقل                 | الوصف                                                                                                  | النوع                            | الافتراضي                                                                                                                                                                          | مثال                                                                                                                                                                                                                                                   | ملاحظة                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | يتحكم في وضع البناء.                                                                                   | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: يتم تشغيل البناء تلقائياً أثناء بناء التطبيق. <br/> • `'manual'`: يتم تنفيذه فقط عند استدعاء أمر بناء صريح. <br/> • يمكن استخدامه لإيقاف بناء القواميس (مثلاً لتجنب الجري في بيئات Node.js).                                                                                                                                                                                                                                  |
| `optimize`            | يتحكم في ما إذا كان ينبغي إجراء تحسينات البناء.                                                        | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • إذا لم يتم تعريفه، فسيتم تشغيل التحسين عند بناء إطار العمل (Vite/Next.js). <br/> • `true` يفرض التحسين حتى في وضع التطوير. <br/> • `false` يعطله. <br/> • عند تشغيله، يستبدل استدعاءات القواميس لتحسين الـ chunking. <br/> • يتطلب إضافات `@intlayer/babel` و `@intlayer/swc`.                                                                                                                                                      |
| `minify`              | يحدد ما إذا كان ينبغي ضغط القواميس لتقليل حجم الحزمة.                                                  | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • يحدد ما إذا كانت الحزمة يجب أن تكون مضغوطة.<br/>• الافتراضي: `true` في الإنتاج.<br/>• سيتم تجاهل هذا الخيار إذا تم تعطيل `optimize`.<br/>• سيتم تجاهل هذا الخيار إذا كان `editor.enabled` صحيحاً.                                                                                                                                                                                                                                      |
| `purge`               | يحدد ما إذا كان ينبغي حذف المفاتيح غير المستخدمة في القواميس.                                          | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • يحدد ما إذا كانت الحزمة يجب أن يتم تنظيفها.<br/>• الافتراضي: `true` في الإنتاج.<br/>• سيتم تجاهل هذا الخيار إذا تم تعطيل `optimize`.                                                                                                                                                                                                                                                                                                  |
| `cache`               | يحتفظ بذاكرة البناء المؤقتة على القرص (`.intlayer/cache`) بين عمليات التشغيل.                          | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `checkTypes`          | يشير إلى ما إذا كان ينبغي للبناء التحقق من أنواع TypeScript وتسجيل الأخطاء.                             | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | قد يبطئ عملية البناء.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `chunkGrouping`       | يحدد ما إذا كان يجب تجميع أجزاء القاموس لكل لغة حسب حدود تقسيم الشيفرة التي تستخدمها.                  | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • بدون التجميع، ترسل الصفحة المكوّنة من مكوّنات عديدة طلباً لكل قاموس.<br/>• القواميس التي يُوصل إليها من عدة حدود تنتقل إلى جزء مشترك، لذا لا تحمل أي صفحة محتوى صفحة أخرى.<br/>• ينطبق فقط على القواميس التي تستخدم `importMode: 'dynamic'`.<br/>• ينطبق فقط على بناء العميل، وفقط عند التحزيم (ليس في وضع التطوير).                                                                                                                     |
| `dictionariesPreload` | يحدد ما إذا كان يجب تحميل القاموس مع الجزء الذي يستخدمه، بدلاً من جلبه بعد عرض ذلك الجزء.                | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • تنتظر نقطة الدخول المولَّدة لغة التصفح في المستوى الأعلى، لذا لا يُعتبر المسار المحمّل بتكاسل محمّلاً حتى يتوفر محتواه.<br/>• تُعرض القراءات بشكل متزامن بدلاً من التعليق، لذا لم تعد حالة التحميل تومض أثناء التنقل.<br/>• يتم انتظار اللغة المحددة فقط، لذا تنزّل الصفحة اللغة التي تعرضها فحسب.<br/>• ينطبق فقط على القواميس التي تستخدم `importMode: 'dynamic'` في بناء العميل.<br/>• يتطلب أداة تحزيم تدعم top-level await (Vite، esbuild). |
| `traversePattern`     | الأنماط التي تحدد الملفات التي يتم فحصها أثناء التحسين.                                                 | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • قيد التحسين على الملفات ذات الصلة لزيادة أداء البناء. <br/> • سيتم تجاهله إذا توقف `optimize`. <br/> • يستخدم أنماط glob.                                                                                                                                                                                                                                                                                                           |
| `watch`               | يشير إلى ما إذا كان ينبغي لـ Intlayer مراقبة التغييرات في ملفات الإعلان عن المحتوى لإعادة توليد القواميس. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `formatCommand`       | أمر لتنسيق ملفات المحتوى عند كتابتها محلياً بواسطة Intlayer.                                            | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • سيتم استبدال `{{file}}` بمسار الملف. <br/> • إذا لم يتم تعريفه، فسيقوم Intlayer بالتحديد تلقائياً (يختبر prettier و biome و eslint).                                                                                                                                                                                                                                                                                                 |

### إعدادات المترجم (Compiler)

الإعدادات التي تتحكم في مترجم Intlayer، الذي يستخرج القواميس مباشرة من مكوناتك.
تُحدِّد [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) (`code` و`content`) مكان كتابة المحتوى المستخرج، ويحدد حقلها `key` مفتاح القاموس.

| الحقل                   | الوصف                                                                                                                 | النوع                                 | الافتراضي    | مثال                      | ملاحظة                                                                                                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | يشير إلى ما إذا كان ينبغي تفعيل المترجم لاستخراج القواميس.                                                             | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` يتخطى المترجم أثناء التطوير لبناء أسرع؛ يتم تنفيذه فقط عند أوامر البناء.                                                                                     |
| `saveComponents`        | ما إذا كان ينبغي حفظ المكونات بعد تحويلها.                                                                            | `boolean`                             | `false`     |                           | • إذا كان `true` ، فسيتم استبدال الملفات الأصلية بنسخها المحولة. <br/> • يمكن إزالة المترجم بعد تشغيله مرة واحدة.                                                            |
| `extractAttributes`     | السمات المستخرجة من كل عنصر، بالإضافة إلى `title` و`description` و`placeholder` و`alt` و`aria-label` و`label`.         | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • ينطبق على مكونات React وVue وSvelte.                                                                                                                                      |
| `extractComponentProps` | يستخرج أيضًا خصائص (props) المكونات النصية الشبيهة بالنثر (`<SettingsRow hint="Shown in the sidebar" />`).             | `boolean`                             | `false`     | `true`                    | • فقط على العناصر التي تبدأ بحرف كبير، للقيم المكوّنة من كلمتين أو أكثر.<br/>• لا تُستخرج أبدًا خصائص المعرّفات والأنماط: `className`، `variant`، `href`، `*Id`، `data-*`، `on*`… |
| `cache`                 | يعيد استخدام نتيجة استخراج المكوّن عندما لا يتغيّر مصدره ولا إعدادات المُصرّف ولا تصريح المحتوى الخاص به منذ آخر عملية بناء. | `boolean`                             | `true`      | `false`                   | • تُخزَّن النتائج في `.intlayer/cache/compiler`.<br/>• تعديل مكوّن أو ملف المحتوى الخاص به يعيد استخراج ذلك المكوّن فقط.                                                         |

### مخططات مخصصة (Custom Schemas)

| الحقل     | الوصف                                                                                                                  | النوع                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `schemas` | مخططات Zod مسمّاة. اربط أحدها بقاموس عبر حقل `schema` للتحقق من محتوى كل لغة، أو أدرجه في `database.tables` ليصبح جدولًا. | `Record<string, ZodSchema>` |

يتحقق المخطط نفسه من القواميس ويعرّف حقول جدول في Intlayer Database، فيتشارك المحتوى والسجلات مصدر حقيقة واحدًا. راجع [التحقق من القواميس بالمخططات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/schema.md) و[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md).

### إعداد قاعدة البيانات (Database Configuration)

يحوّل `database` المخططات إلى جداول في [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md): سجلات متعددة اللغات تُدار في Studio وتُقرأ وتُكتب عبر `@intlayer/db`. كل مفتاح في `database.tables` هو اسم مخطط من `schemas`. شغّل `npx intlayer config push` لإنشاء الجداول أو تحديثها.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| الحقل           | الوصف                                                                                      | النوع                                 | الافتراضي            | ملاحظة                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `tables`        | الجداول المراد إنشاؤها، مفتاحها اسم مخططها في `schemas`.                                   | `Record<string, DatabaseTableConfig>` | `undefined`         | راجع خيارات الجدول أدناه.                                                              |
| `auth`          | مُصدِر رموز المستخدمين النهائيين (`{ jwt: { jwksURL, issuer, audience } }`)، لقواعد `owner`. | `DatabaseAuthConfig`                  | `undefined`         | عدة مُصدِرين في مصفوفة أثناء تغيير مزود المصادقة.                                        |
| `migrationsDir` | مجلد ملفات الترحيل، نسبةً إلى جذر المشروع.                                                  | `string`                              | `'./db/migrations'` |                                                                                        |
| `functions`     | الوحدة التي تصدّر الدالتين `query` و`mutation`، نسبةً إلى جذر المشروع.                       | `string`                              | `undefined`         | تُستدعى عبر `functions.<name>()` من `@intlayer/db`، على الخادم وفي المتصفح على حد سواء. |

خيارات الجدول (`database.tables.<name>`):

| الحقل        | الوصف                                                                                  | النوع                                                          | الافتراضي    |
| ------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | فهارس الجدول.                                                                          | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | يترجم الحقول متعددة اللغات بالذكاء الاصطناعي بعد كل كتابة.                              | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | يتيح للمتصفح قراءة الجدول بالرمز العام. الصيغة الكائنية تقيّد السجلات والحقول.           | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | يتيح للمستخدمين النهائيين قراءة سجلاتهم وكتابتها (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | علاقات مسمّاة يمكن لـ `include` تحميلها.                                                 | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | متغيرات السجلات (اختبارات A/B، حملات، تجاوزات لكل مستأجر).                               | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | وسوم تجمع الجدول في Studio.                                                            | `string[]`                                                     | `undefined` |

### إعداد أعلام الميزات (Feature Flags Configuration)

يعلن `flags` عن [أعلام الميزات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md) للمشروع، بالمفتاح. اقرأها بـ `useFlag` (`react-intlayer/flags` وغيرها) أو `getFlag` (`intlayer/flags`)، وبدّلها من Studio دون إعادة بناء عندما يكون Live Content مفعّلًا. القيم الحالية موجودة في `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| الحقل         | الوصف                                     | النوع                         | الافتراضي                         |
| ------------- | ----------------------------------------- | ----------------------------- | -------------------------------- |
| `type`        | نوع القيمة.                               | `'boolean'` &#124; `'string'` |                                  |
| `values`      | القيم المسموح بها لعلم من نوع string.     | `string[]`                    | مطلوب عند `type: 'string'`       |
| `default`     | القيمة المقدَّمة عندما لا يحدد شيء آخر قيمة. | `boolean` &#124; `string`     | `false`، أو أول قيمة في `values` |
| `description` | الغرض من العلم، ويظهر في Studio.          | `string`                      | `undefined`                      |

### إعداد التجارب (Experiments Configuration)

يقرر `experiments`، لكل زائر، أي قيمة من العلم تُقدَّم وأي محتوى يتبعها: الاستهداف، والإطلاق التدريجي، و[اختبارات A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/ab_testing.md). تُجرَّب القواعد بالترتيب؛ وتفوز أول قاعدة تنطبق.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| الحقل          | الوصف                                                                                                                                                      | النوع      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | مفتاح العلم (`flags.<key>`) الذي تضبطه التجربة.                                                                                                            | `string`   |
| `dictionaries` | القواميس التي يتبع متغيرها العلم. العلم من نوع string يقدّم المتغير الذي يحمل اسم قيمته، والعلم المنطقي يقدّم المتغير الذي يحمل اسم العلم عندما يكون `true`. | `string[]` |
| `database`     | جداول قاعدة البيانات التي يتبع متغير سجلها العلم.                                                                                                          | `string[]` |
| `rules`        | قواعد لكل زائر: `target` (جمهور)، `rollout` (حصة ثابتة من الزوار)، أو `experiment` (أذرع تُقارَن في التحليلات).                                               | `Rule[]`   |
| `description`  | الغرض من التجربة.                                                                                                                                          | `string`   |

يمكن للجمهور (`when`) مطابقة `locales` و`countries` و`urlPatterns` (`/blog/*`) و`devices`. تقبل قاعدة `experiment` المعامل `arms` (`{ value, weight? }`، والأول هو الضابط) و`allocation` من 0 إلى 100.

### الإضافات (Plugins)

| الحقل     | الوصف                                                                       | النوع              |
| --------- | --------------------------------------------------------------------------- | ------------------ |
| `plugins` | إضافات تجلب القواميس من مصدر آخر، أو تكتبها في مكان آخر، حول بناء Intlayer. | `IntlayerPlugin[]` |

تربط الإضافة Intlayer بنظام خارجي، مثل منصة ترجمة. لقراءة ملفات رسائل مكتبة ما (JSON وPO وكتالوجات Lingui…) أو كتابتها، استخدم بدلًا من ذلك [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md): يكفي المشروع `content: { format: "next-intl" }`. ما تزال إضافتا [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) و[`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) تعملان وتحتفظان بسلوك v9.

## الأسئلة الشائعة

<FAQ>

<Question title="أين يجب وضع ملف intlayer.config.ts؟">

في جذر مشروعك، بجانب `package.json`. يفحص Intlayer دليل العمل والأدلة الأصلية بحثًا عن `intlayer.config.ts` أو `intlayer.config.js` أو `intlayer.config.mjs` أو `intlayer.config.cjs`. يمكنك أيضًا تحديد مسار مخصص عبر خيار `--config` في أوامر CLI.

</Question>
<Question title="هل يمكن لعدة تطبيقات في monorepo أن تتشارك إعدادات واحدة؟">

نعم. ضع الإعدادات المشتركة (اللغات، مزوّد الذكاء الاصطناعي…) في ملف واحد، ثم وجّه الحقل `preset` في كل تطبيق إليه: `preset: "../../packages/i18n/intlayer.config.ts"`. يصرّح كل تطبيق بما يختلف فقط، وتكون لقيمه الأولوية.

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة (bundle) تطبيقي؟">

أقل بكثير من الإعدادات القائمة على فضاءات الأسماء، لأن الصفحة لا تُحمّل أبدًا كتالوجًا لا تعرضه. يُحل المحتوى المعروض على الخادم مباشرة على الخادم، ويستبدل مترجم وقت البناء استدعاءات `useIntlayer` بإدخالات القاموس الدقيقة التي يستخدمها المكون، لذلك يتم التخلص من المفاتيح واللغات غير المستخدمة. تقسم [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) الباقي حسب اللغة. مقارنة بالبدائل التقليدية، يقلل Intlayer حجم الحزمة والصفحة بنسبة تصل إلى 50%. انظر [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من i18next أو next-intl أو react-i18next دون إعادة كتابة مكوناتي؟">

نعم، وبطريقتين. يمكنك ترحيل المحتوى تدريجيًا باستخدام [دليل ترحيل i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md) أو [دليل ترحيل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md). أو يمكنك الاحتفاظ بواجهة برمجة التطبيقات الحالية بالكامل: تكشف [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) نفس واجهات `i18next` و `react-i18next` و `next-intl` و `next-i18next` و `react-intl` و `use-intl` و `vue-i18n` و `Lingui`، ولكنها مدعومة بقواميس Intlayer، بحيث تتغير الاستيرادات فقط بينما يظل كود المكون كما هو.

- [دليل ترحيل i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_i18next_to_intlayer.md)
- [دليل ترحيل next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/migration_from_next-intl_to_intlayer.md)
- [محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. تقرؤها [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) في مكانها: `content: { format: "next-intl" }` لـ `/messages/{locale}.json`، وكذلك لكتالوجات `i18next` أو `react-intl` أو `vue-i18n` أو `lingui` (JSON وPO). تبقى الملفات مصدر الحقيقة: يُعاد كتابة المحتوى الذي يستخرجه المُصرِّف وترجمات الذكاء الاصطناعي من `fill` إليها. كما تتيح [الملفات لكل لغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) تقسيم ملفات `.content` حسب اللغة.

- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفات المصدر الخاصة بك، ويسحب السلاسل النصية الموجهة للمستخدم ويكتب ملف `.content` بجانب كل منها، بحيث تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لأتمتة كاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه في وقت البناء على كود JSX و TSX و Vue و Svelte، منشئًا القواميس عند كل تغيير دون الحاجة إلى إدارة المفاتيح يدويًا.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى المصرح به، استخراج المحتوى من المكون، وتشغيل build و fill و test و push و pull من لوحة الأوامر أو علامة تبويب Intlayer.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: نفس التجربة في أي محرر يدعم LSP، مع الانتقال إلى التعريف وعروض القيمة المترجمة عند التمرير والإكمال التلقائي للمفاتيح. يدعم أيضًا استدعاءات `i18next` و `react-i18next` و `next-intl` و `use-intl`.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يكشف وثائق Intlayer و CLI إلى Cursor و VS Code و Claude Desktop و Claude Code و ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و `intlayer-cli` و `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة بدون تدويل.

</Question>
<Question title="كيف أضيف لغة جديدة إلى تطبيقي؟">

أضف رمز اللغة إلى مصفوفة `internationalization.locales`، ثم قم بتشغيل `npx intlayer fill` لترجمة المحتوى الحالي تلقائيًا. سيشمل المترجم اللغة الجديدة في البناء التالي.

</Question>
<Question title="كيف أزيل بادئة اللغة من عنوان URL؟">

اضبط `routing.mode`. تزيل القيمة `"no-prefix"` البادئة لجميع اللغات، وتحدد اللغة عبر ملفات تعريف الارتباط أو الترويسات أو النطاق. تخفي القيمة `"prefix-no-default"` (الافتراضية) البادئة للغة الأساسية فقط.

</Question>
<Question title="هل يمكنني خدمة كل لغة من نطاق مخصص؟">

نعم. يربط خيار `routing.domains` كل لغة باسم مضيف، على سبيل المثال `{ ar: 'example.sa', en: 'example.com' }`. يأخذ الاكتشاف المستند إلى النطاق الأولوية على بادئات المسار، وينشئ `getMultilingualUrls` عناوين URL كاملة لـ `hreflang`.

</Question>
<Question title="كيف يتم اكتشاف لغة المستخدم؟">

عبر `routing.storage`، الذي يسرد المصادر بترتيب الأولوية: عادةً عنوان URL أولاً، ثم ملف تعريف الارتباط، ثم ترويسة `Accept-Language`، والعودة إلى اللغة الافتراضية إذا لم يتم العثور عليها.

</Question>
<Question title="ماذا تفعل routing.enableProxy؟">

تتحكم في وكيل توجيه اللغة، وهو الميدلوير الذي يتعامل مع البادئات وإعادة التوجيه. افتراضيًا، يعمل الوكيل في وضعي التطوير والإنتاج. اضبطه على `false` إذا كنت تدير المسارات يدويًا.

</Question>
<Question title="ما الفرق بين importMode static و dynamic و fetch؟">

القيمة الافتراضية `"static"` تستورد القواميس بشكل ثابت فتُضمَّن في الحزمة وتُقرأ بشكل متزامن. يستوردها `"dynamic"` عبر Suspense، فلا تُنزَّل اللغة إلا عندما يعرضها مكوّن، وهذا ما تريده لمجموعات المحتوى الكبيرة. يجلبها `"fetch"` أثناء التشغيل من Live Content ويعود إلى `"dynamic"` عند الفشل. راجع [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و[القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md).

- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)

</Question>
<Question title="أين أقوم بإعداد مزود الذكاء الاصطناعي ومفتاح API للترجمة التلقائية؟">

إما في ملف التكوين أو عبر سطر الأوامر باستخدام `--provider` و `--model` و `--api-key`. يبقى المفتاح ملكك: تنتقل استدعاءات الترجمة من جهازك أو من مشغّل CI الخاص بك إلى المزود الذي اخترته، لذلك لا يمر أي شيء عبر طرف ثالث. انظر [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md).

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)

</Question>
<Question title="هل أحتاج إلى إعادة تشغيل خادم التطوير بعد تغيير التكوين؟">

عادة لا. يراقب مراقب Intlayer ملف `intlayer.config.ts`: عند الحفظ، يعيد تحميل التكوين ويحدث القواميس في الخلفية.

</Question>

</FAQ>
