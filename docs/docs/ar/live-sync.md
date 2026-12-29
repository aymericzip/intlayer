---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | حدّث محتوى تطبيقك في الإنتاج دون إعادة بناء
description: حدّث محتوى تطبيق قيد التشغيل، في الإنتاج أيضًا، من Intlayer Studio أو المحرر المرئي، دون إعادة البناء أو إعادة النشر.
keywords:
  - التزامن الحي
  - Live Content
  - Studio
  - المحرر المرئي
  - التدويل
  - التوثيق
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "تعرض TanStack Start وReact Router وNuxt وSvelteKit وSolidStart المحتوى الجديد على الخادم، مع مسار `/_intlayer/health` وخيار `--snapshot`، ويتوقف `intlayer live` مع تطبيقك. إعادة تسمية التكوين `liveSync` إلى `liveContent`. وضع الوكيل (`intlayer live 3000:4143`)، ومسارات live تحت `/_intlayer`، و`liveSyncURL` اختياري (origin فقط)، وتتحدث الصفحات دون إعادة تحميل في كل أوضاع الاستيراد، ولا يُكتب شيء في `.intlayer`"
  - version: 9.0.0
    date: 2026-07-08
    changes: "تم نقله من توثيق Intlayer CMS إلى صفحة مستقلة خاصة به"
  - version: 6.0.1
    date: 2025-09-22
    changes: "إضافة توثيق المزامنة الحية"
  - version: 6.0.0
    date: 2025-09-04
    changes: "استبدال حقل `hotReload` بـ `liveSync`"
author: aymericzip
---

# Intlayer Live Content

يحدّث Live Content محتوى تطبيق قيد التشغيل، في الإنتاج أيضًا، دون rebuild أو إعادة نشر: تصل إليه التغييرات التي تُجرى في [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) أو المحرر المرئي. تتحدث الصفحات المفتوحة دون إعادة تحميل، ويعرض خادمك المحتوى الجديد.

يحتفظ تطبيقك بمحتوى الـ build الخاص به. يعمل `intlayer live` بجانبه، ويحتفظ بتغييرات Studio في الذاكرة، ويقدّم فقط القواميس التي تغيرت منذ الـ build. لا يكتب أبدًا في `.intlayer`، لذا يعمل في حاويات للقراءة فقط.

## جدول المحتويات

<TOC/>

## تفعيل Live Content

<Steps>
<Step number={1} title="فعّله في إعداداتك">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // مفتاح وصول مشروعك، لاستقبال تغييرات Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

أعد build تطبيقك بعد هذا التغيير: يحمل كل قاموس مراجعة (revision) يقارن بها Live Content. يعمل Live Content مع كل `importMode`.

توجد مسارات live دائمًا تحت `/_intlayer`. بدون `liveContent.url`، تبحث الصفحات عنها في origin تطبيقك: يقدّمها وضع proxy أدناه هناك، لذا يعمل على أي نطاق دون تغيير CORS أو CSP.

</Step>
<Step number={2} title="شغّل تطبيقك خلف intlayer live">

يستمع `intlayer live 3000:4143` على المنفذ `3000`، ويشغّل تطبيقك على المنفذ `4143`، ويمرّر إليه كل طلب، ويقدّم مسارات live تحت `/_intlayer`. يستلم تطبيقك منفذه في متغير البيئة `PORT`.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

لا يقرأ Vite المتغير `PORT`: أعطه المنفذ الثاني باستخدام `--port`. مع `--strictPort`، يتوقف Vite بدلًا من الانتقال إلى منفذ آخر عندما يكون هذا المنفذ مشغولًا.

  </Tab>
  <Tab label="خادم Node" value="node">

لخادم بُني باستخدام TanStack Start أو React Router أو Nuxt أو SvelteKit أو SolidStart أو Astro ويقرأ `PORT`:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

يعمل التطبيق على جهاز، وليس خلف proxy: شغّل `intlayer live` وحده ووجّه `liveContent.url` إلى عنوان IP لحاسوبك.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // 10.0.2.2 على محاكي Android
},
```

  </Tab>
</Tabs>

بدون منافذ، يعمل `intlayer live` وحده ولا يقدّم تطبيقك. اضبط `liveContent.url` على origin الخاص به، بدون مسار: يستمع `intlayer live` على منفذ هذا الـ URL (`4000` إذا لم يكن له منفذ).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

يتوقف `intlayer live` عند البدء إذا لم يشر `liveContent.url` المحلي إلى المنفذ الذي يستمع عليه، مثل `http://localhost:4000` مع `intlayer live 3000:4143`. خلف reverse proxy، حيث يكون لـ URL العام منفذ آخر، اضبط `liveContent.port` على المنفذ الذي يستمع عليه `intlayer live`.

</Step>
<Step number={3} title="حرّر قاموسًا في Studio">

افتح تطبيقك واحفظ تغييرًا في Studio: تتحدث المكوّنات التي تعرض هذا القاموس خلال ثوانٍ.

</Step>
</Steps>

## طريقتان لتشغيل intlayer live

|                          | خلف `intlayer live` (وكيل)                    | على منفذه الخاص                                                |
| ------------------------ | --------------------------------------------- | -------------------------------------------------------------- |
| الأمر                     | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                            |
| `liveContent.url`        | غير محدد                                      | الـ origin العام لـ `intlayer live`                            |
| المنافذ العامة           | واحد                                          | اثنان: تطبيقك و`intlayer live`                                 |
| `connect-src` في CSP     | دون تغيير                                     | يجب أن يسمح بـ `liveContent.url`                               |
| إذا توقف `intlayer live` | يتوقف موقعك أيضًا                              | يحتفظ موقعك بآخر محتوى استلمه                                  |
| اختره عندما              | تشغّل خادم تطبيقك بنفسك                        | يكون تطبيقك ثابتًا على CDN أو على جهاز أو خلف وكيلك الخاص مسبقًا |

### خلف intlayer live

![وضع الوكيل: يتحدث المتصفح إلى intlayer live فقط، الذي يمرر الطلبات إلى خادم الويب ويستقبل التغييرات من Studio](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. يتصل `intlayer live` بـ Studio بمفتاح الوصول الخاص بك ويستقبل كل تغيير.
2. ويمرر كل طلب إلى خادم الويب، باستثناء ما تحت `/_intlayer`.
3. يحصل المتصفح على الصفحات والتغييرات من الـ origin نفسه.

### على منفذه الخاص

![منفذ مستقل: يحصل المتصفح على الصفحات من خادم الويب وعلى التغييرات من intlayer live الذي يستمع على منفذ آخر](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. يتصل `intlayer live` بـ Studio بمفتاح الوصول الخاص بك ويستقبل كل تغيير.
2. يقرأ خادم الويب المحتوى المتغير من `intlayer live` لعرض الصفحات.
3. يحصل المتصفح على الصفحات من موقعك، وعلى التغييرات من `liveContent.url`.

## كيف يتحدث المحتوى

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **المتصفحات** تُبقي تدفق أحداث واحدًا مفتوحًا طالما يعرض مكوّن ما محتوى. عندما يتغير قاموس تعرضه، تحمّل هذا القاموس في اللغة المعروضة فقط، ثم تعيد عرض المكوّنات التي تقرأه.
- **خادمك** يحتفظ بالقواميس المتغيرة في الذاكرة: عرض صفحة لا يرسل أي طلب. عندما يبدأه `intlayer live` (`--with`)، يبدأ بالمحتوى الحالي ويستقبل التغييرات فور حدوثها. وعند تشغيله وحده، يتحقق من الحالة مرة واحدة في الثانية على الأكثر أثناء العرض، ويقدّم المحتوى السابق في هذه الأثناء.
- **React Native** يتحقق من الحالة كل 10 ثوانٍ طالما أن التطبيق في المقدمة.

يعرض كل إطار عمل التغيير بالطريقة التالية:

| إطار العمل                                                | العرض على الخادم                                                             | المتصفح                                                         |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Next.js                                                   | يعرض المحتوى الجديد ويرسله مع HTML. تحدّث الصفحات المفتوحة Server Components. | يقوم بـ hydrate بالمحتوى الذي أرسله الخادم، ثم يتابع التغييرات. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | يعرض المحتوى الجديد ويرسله مع HTML.                                          | يقوم بـ hydrate بالمحتوى الذي أرسله الخادم، ثم يتابع التغييرات. |
| خوادم أخرى (Angular وPreact وLit وSolid 2 وVue SSR)       | تعرض المكوّنات محتوى الـ build.                                               | تقوم بـ hydrate بمحتوى الـ build، ثم تعرض المحتوى الجديد.       |
| تطبيقات Vite ذات الصفحة الواحدة                           | لا شيء.                                                                       | يعرض المحتوى الجديد.                                            |
| صفحات Astro وloaders ومسارات API (`getIntlayer`)          | يقرأ المحتوى الجديد.                                                         | تتبع islands إطار العمل الخاص بها أعلاه.                         |
| React Native                                              | لا شيء.                                                                       | يعرض المحتوى الجديد.                                            |

يحتاج SvelteKit إلى hook لإرسال المحتوى مع HTML. دونه تعرض المكونات على الخادم محتوى البناء:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale` هو الـ hook الموجود لديك، إن وُجد
export const handle = sequence(handleLiveContent, handleLocale);
```

بعد أي تغيير، تحدّث صفحات Next.js المفتوحة مكونات الخادم في لحظة عشوائية خلال 3 ثوانٍ، حتى لا تصل كلها إلى خادمك دفعة واحدة.

تستخدم [Feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md) الاتصال نفسه. بدون Live Content، يضمّن `intlayer build` قيم الـ flags والتجارب من الـ Studio عند إعداد مفتاح وصول.

## مع Intlayer Database

يخدم `intlayer live` أيضًا [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md):

- تبقى قراءات المتصفحات لجداول `publicRead` في الذاكرة حتى يتغير أحد هذه الجداول، ولمدة 60 ثانية على الأكثر. إذا لم يستجب `intlayer live`، يسأل المتصفح الـ backend الخاص بـ Intlayer.
- مع `database.exposeFunctions: true`، يستطيع المتصفح استدعاء [دوال `query` و`mutation`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md#تشغيل-كودك-على-الخادم) في ملفات `.db` لديك. تعمل هذه الدوال داخل `intlayer live`، مع متغيرات البيئة الخاصة به وملفات `.env` لديك.

## نشر Live Content

<Steps>
<Step number={1} title="اكشف منفذًا واحدًا">

في وضع proxy، يتشارك تطبيقك ومسارات live المنفذ العام (`3000` أعلاه). مع Docker، انشر هذا المنفذ فقط. خلف نطاق، وجّه الموقع كله إليه: لا حاجة إلى نطاق فرعي ولا إلى مسار إضافي.

</Step>
<Step number={2} title="أبقِ تدفق الأحداث دون تخزين مؤقت">

يردّ `intlayer live` على `/_intlayer/events` بالترويسة `X-Accel-Buffering: no`، وهي ما يلتزم به nginx. بالنسبة إلى reverse proxy أو load balancer آخر، عطّل التخزين المؤقت للاستجابات لهذا المسار، واسمح بالاتصالات التي تبقى مفتوحة.

</Step>
<Step number={3} title="اسمح له بالوصول إلى الـ backend الخاص بـ Intlayer">

يُبقي `intlayer live` اتصال HTTPS مفتوحًا مع `studio.backendURL` (القيمة الافتراضية `https://back.intlayer.org`) لاستقبال تغييرات Studio. اسمح بهذا الاتصال الصادر.

</Step>
<Step number={4} title="إعادة التشغيل دون Studio" isOptional={true}>

عند البدء، يحمّل `intlayer live` التغييرات التي أُجريت في Studio منذ البناء ثم يشغّل تطبيقك. ينتظر 3 ثوانٍ على الأكثر: إذا لم يستجب Studio في الوقت المناسب، يبدأ تطبيقك بمحتوى البناء ويتحدث عندما يستجيب Studio.

للبدء بدلًا من ذلك بآخر محتوى مستلم، أعطه ملفًا على وحدة تخزين تبقى بعد إعادة التشغيل:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

يُتجاهل أي ملف أقدم من البناء.

</Step>
</Steps>

## التحقق من أنه يعمل

### باستخدام إضافة المتصفح

تختبر [إضافة Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/chrome_extension.md) كل وصلة في المخططات أعلاه على موقعك المنشور. أرسل تكوينك أولًا باستخدام `npx intlayer config push` ليعرف Studio أن المشروع يستخدم Live Content.

1. افتح موقعك ثم الإضافة، وانقر على **Test Intlayer features**.
2. سجّل الدخول إلى Studio، ثم انقر على **Test live server** في سطر **Live content**.

يرسل Studio اختبارًا إلى `intlayer live`، وتتحقق الإضافة من قدرة صفحتك على قراءته:

| الوصلة                         | عند الفشل                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| من Studio إلى `intlayer live`  | تحقق من أن `intlayer live` يعمل، وأن مفتاح وصوله يخص هذا المشروع وهذه البيئة، وأنه يصل إلى `studio.backendURL`.                   |
| `intlayer live` وخادم الويب    | الوكيل: يجب أن يستمع تطبيقك على المنفذ الثاني. المنفذ الخاص: تحذير فقط، لأن الموقع الثابت لا يملك خادمًا يقرأ التغييرات.             |
| من `intlayer live` إلى المتصفح | تحقق من `liveContent.url` و`connect-src` في CSP و`auth.applicationURL`، ومن أن أي reverse proxy لا يخزّن `/_intlayer/events` مؤقتًا. |

### باستخدام طلب

يُرجع `/_intlayer/health` حالة `intlayer live`. في وضع الوكيل استدعه على موقعك، وعلى المنفذ الخاص استدعه على `liveContent.url`:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy`، أو `standalone` على منفذه الخاص.
- `isStudioConnected`: هل الاتصال بـ Studio مفتوح.
- `lastCheckId`: آخر اختبار أرسله Studio.
- `isApplicationReachable`: هل يستجيب تطبيقك على منفذه. `null` على المنفذ الخاص.
- `isReadByServer`: هل قرأ خادم مسارات live منذ بدء `intlayer live`.

## ملاحظات وقيود

- الصفحة المعروضة وقت البناء (ثابتة) تُقدَّم بمحتوى بنائها. تُظهر مكوناتها التغييرات في المتصفح، باستثناء Next.js Server Components: اجعل الصفحة ديناميكية لتحديثها.
- يتوقف `intlayer live` عندما يتوقف التطبيق الذي بدأه `--with`، بنفس رمز الخروج: تعيد الحاوية أو مدير العمليات تشغيل الاثنين.
- عندما يكون `liveContent.url` على origin مختلف عن موقعك، لا يمكن قراءة مسارات live إلا من صفحات نطاقات `auth.applicationURL` والصفحات المحلية. تتلقى الـ origins الأخرى `403`.
- يجب السماح بـ `liveContent.url` الموجود على origin مختلف عن موقعك في `connect-src` ضمن سياسة الأمان (CSP).
- إذا تعذّر الوصول إلى `intlayer live`، تحتفظ الصفحات المفتوحة بآخر محتوى استقبلته وتعيد الاتصال من تلقاء نفسها.
- مسارات `/_intlayer` عامة وللقراءة فقط. والاستثناء هو دوال ملفات `.db` لديك عند تفعيل `database.exposeFunctions`. لا يتغيّر المحتوى والـ flags إلا في الـ Studio، بحساب أو مفتاح وصول يملك صلاحية الكتابة. ولا يصل `clientSecret` إلى المتصفح أبدًا.
- يمكن للزوار قراءة كل flag وقاموس يُقدَّم. لا تضع فيها أسرارًا أبدًا، وتحقّق من الصلاحيات على خادمك، لا باستخدام flag.

## FAQ

<FAQ>

<Question title="هل يكتب intlayer live في المجلد .intlayer؟">

لا. يقرأ `.intlayer` عند البدء ويحتفظ بتغييرات Studio في الذاكرة. يمكن لحاويتك تركيبه للقراءة فقط.

</Question>
<Question title="هل يبطّئ Live Content صفحاتي؟">

لا. لا تنتظر المكوّنات Live Content أبدًا: إلى أن يُحمَّل القاموس المتغير، تعرض المحتوى السابق. لا تُحمَّل إلا القواميس التي تغيرت منذ الـ build. يزيل أي build بدون `liveContent` كود Live Content من الحزمة.

</Question>
<Question title="هل أحتاج إلى importMode: 'fetch'؟">

لا. يتبع كل وضع استيراد تغييرات Studio.

</Question>

</FAQ>

## روابط مفيدة

- [إضافة المتصفح](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)
- [المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [مرجع التهيئة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [دليل الاستضافة الذاتية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)
