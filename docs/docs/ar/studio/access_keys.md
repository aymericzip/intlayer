---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "مفاتيح الوصول: إنشاء بيانات اعتماد Intlayer Studio وإدارتها"
description: "أنشئ مفتاح وصول لـ Intlayer Studio، واحصل على client ID وclient secret، واختر صلاحياته، ثم حدّثه أو احذفه."
keywords:
  - مفتاح الوصول
  - Client ID
  - Client secret
  - API key
  - الصلاحيات
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# مفاتيح الوصول في Intlayer Studio

مفتاح الوصول هو **client ID** و**client secret** يربطان تطبيقك أو CLI أو CI بمشروع في Studio.

**المكان:** [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys)، مع تحديد المشروع.

## جدول المحتويات

<TOC/>

## إنشاء مفتاح وصول

> الأسرع: يفتح [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/login.md) تطبيق Studio ويعطيك بيانات الاعتماد.

يدويًا:

<Steps>
<Step number={1} title="افتح مفاتيح الوصول">

حدّد مشروعك، وافتح [مشروع > مفاتيح الوصول](https://studio.intlayer.org/projects#access-keys)، ثم انقر على **إنشاء مفتاح الوصول**.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="سمِّه وحدّد قيوده">

- **الاسم**: تخصيص مفتاح لكل استخدام (`local` و`ci` و`production`) يسهّل التعامل مع التسريب.
- **تنتهي في**: من يوم واحد إلى 3 سنوات، أو تاريخ مخصص، أو بلا انتهاء.
- **حقوق**: راجع [اختيار الحقوق](#اختيار-الحقوق).
- **نطاق البيئة** و**نطاق اللغة**: يقيّدان المفتاح ببعض البيئات أو اللغات. لا يظهر كل منهما إلا إذا كان في المشروع أكثر من واحدة. المفتاح المقيّد ببعض اللغات [لا يمكنه كتابة القواميس](#اختيار-الحقوق).
- **عناوين IP المسموح بها** (اختياري): راجع [تقييد عناوين IP](#تقييد-عناوين-ip).

</Step>
<Step number={3} title="انسخ بيانات الاعتماد">

انسخ client ID وclient secret إلى ملف `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="استخدمها في إعداداتك">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> يمكن أن يمنح client secret حق الكتابة على محتواك. احتفظ به على الخادم، ولا تضعه أبدًا في commit، ولا تكشفه للمتصفح.

## اختيار الحقوق

لا يمكنك منح المفتاح إلا الحقوق التي تملكها أنت.

يمكن للمفتاح المقيّد ببعض اللغات قراءة القواميس دون كتابتها، لأن `intlayer push` يرسل كل اللغات دفعة واحدة. ينطبق هذا أيضًا على مفاتيح العضو المقيّد ببعض اللغات.

| الفئة          | الحق             | محدد افتراضيًا         | مطلوب من أجل                                                                                                                          |
| -------------- | ---------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| المحتوى        | **قواميس**       | نعم                   | تنفيذ push وpull للقواميس                                                                                                             |
| قاعدة البيانات | **الجداول**      | لا                     | قراءة جداول [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_database.md) أو تنفيذ push لها |
| قاعدة البيانات | **السجلات**       | لا                     | قراءة السجلات أو كتابتها                                                                                                               |
| التطوير        | **أعلام الميزات** | **قراءة** و **كتابة** | قراءة [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/feature_flags.md) وتنفيذ push لها                 |
| رؤى            | **تحليلات**       | لا                     | قراءة التحليلات، عبر [خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md) مثلًا                       |
| الإعدادات       | **مشروع**        | نعم                   | تنفيذ push لإعداداتك                                                                                                                   |

تتبع فئات **قاعدة البيانات** و**التطوير** و**رؤى** الشريط الجانبي: إذا كان القسم مخفيًا هناك، فانقر على **عرض المزيد من الخيارات** لعرض حقوقه. تُدرج الحقوق المحددة مسبقًا في فئة مخفية أسفل الزر.

## تقييد عناوين IP

هذا القيد اختياري: افتراضيًا، يعمل المفتاح من أي عنوان. لتعيينه، أدخل في **عناوين IP المسموح بها** عنوان IPv4 أو IPv6 واحدًا، أو نطاق CIDR واحدًا، في كل سطر:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

تُرفض الطلبات من أي عنوان آخر بالخطأ `ACCESS_KEY_IP_NOT_ALLOWED`، حتى مع secret صالح.

- استخدمه للعملاء ذوي عنوان صادر ثابت، مثل خادم الإنتاج. تتغير عناوين معظم مشغّلات CI والاتصالات المنزلية.
- إذا كان لخادمك عنوان IPv6 أيضًا، فأضفه كذلك.
- تُحدَّد العناوين عند إنشاء المفتاح. لتغييرها، أنشئ مفتاحًا جديدًا.
- يستدعي خادم MCP المستضاف Studio من عنوانه الخاص، لذلك لا يعمل معه المفتاح المقيّد.

## من يمكنه استخدام المفتاح

يعمل المفتاح باسم العضو الذي أنشأه. وحده هذا العضو يمكنه رؤية client secret أو تحديث المفتاح أو حذفه. أما أعضاء المشروع الآخرون، بمن فيهم المسؤولون، فيرون اسمه وحقوقه وsecret محجوبًا.

## تحديث مفتاح

انقر على **تحديث** في المفتاح لتوليد client secret جديد. يتوقف secret القديم والجلسات المفتوحة به عن العمل فورًا، لذا حدّث كل مكان يستخدمه. لا يتغير client ID.

<StudioView page="projects#access-keys" highlight="refresh" />

## حذف مفتاح

انقر على **حذف** في المفتاح، ثم اضغط مطولًا على الزر للتأكيد. لا يمكن التراجع عن ذلك: تفقد التطبيقات التي تستخدمه الوصول إلى Studio.

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا يظهر client secret على شكل نجوم؟">

أنشأ عضو آخر المفتاح، أو ليس لديك حق الكتابة على المشروع. وحده منشئ المفتاح يرى secret كاملًا. أنشئ مفتاحك الخاص بدلًا من ذلك.

</Question>
<Question title="لماذا زر الإنشاء معطّل؟">

تحتاج إلى حق الكتابة على المشروع. اطلب من مسؤول المشروع تغيير دورك في [مشروع > الأعضاء](https://studio.intlayer.org/projects#members).

</Question>
<Question title="لماذا يفشل intlayer push بخطأ في الصلاحيات؟">

قد يكون المفتاح مقيّدًا ببعض اللغات، أو تابعًا لعضو مقيّد بها. أنشئ مفتاحًا بلا قيد لغوي من حساب يمكنه الوصول إلى كل اللغات.

</Question>
<Question title="لماذا أحصل على ACCESS_KEY_IP_NOT_ALLOWED؟">

المفتاح مقيّد ببعض عناوين IP وطلبك قادم من عنوان آخر. تحقق من العنوان الصادر لخادمك، ثم أنشئ مفتاحًا يسمح به.

</Question>
<Question title="تسرّب secret الخاص بي. ماذا أفعل؟">

حدّث المفتاح، أو احذفه إذا لم يعد شيء يستخدمه، ثم حدّث متغيرات البيئة لديك.

</Question>

</FAQ>

## روابط مفيدة

- [أين تجد كل شيء في Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md)
- [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/login.md)
- [إعدادات المصادقة](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md#إعدادات-المصادقة-(auth)>)
