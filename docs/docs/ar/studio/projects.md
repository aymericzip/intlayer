---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "إدارة مشاريع Intlayer Studio: البيئات وGit والإعدادات"
description: "أنشئ مشروع Intlayer Studio، وغيّر لغاته وعنوان URL للتطبيق، وأضف البيئات، واربط مستودع Git، وأعدّ الذكاء الاصطناعي واحذف المشروع."
keywords:
  - المشروع
  - البيئات
  - مستودع Git
  - الإعدادات
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# إدارة المشاريع في Intlayer Studio

يضم المشروع محتوى تطبيق واحد ومفاتيح وصوله وإعداداته.

تخصيص مشروع لكل تطبيق يبقي التحليلات وfeature flags ومفاتيح الوصول منفصلة. يمكن للمشاريع [مشاركة القواميس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md#projectids-string).

**المكان:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). يعرض إعدادات المشروع المحدد، مع أقسامها في الشريط الجانبي، أو قائمة المشاريع إذا لم يكن أي مشروع محددًا. انقر على **العودة إلى جميع المشاريع** في الشريط الجانبي للرجوع إلى القائمة.

## جدول المحتويات

<TOC/>

## العثور على مشروع

ابحث في القائمة بالاسم، ثم انقر على مشروع لفتحه. للتبديل من صفحة أخرى، افتح قائمة المشروع في الشريط العلوي.

الشعار بجانب الاسم هو framework المشروع. وبالنسبة إلى TanStack Start، هو مكتبة الواجهة: React أو Solid. يكتشفه Studio، ويلتقط لقطة شاشة للمشروع، عند تعيين عنوان URL للتطبيق أو تغييره. أما [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/configuration.md) فيقرؤه من `package.json` بدلًا من ذلك. وحتى ذلك الحين، يعرض Studio الحرف الأول من الاسم.

## إنشاء مشروع

انقر على **إنشاء مشروع** في القائمة، أو افتح قائمة المشروع في الشريط العلوي وانقر على **إنشاء مشروع جديد**. ثم إما:

- **استيراد مستودع Git**: يعثر Studio على ملف `intlayer.config` وينشئ المشروع منه.
- **البدء بمشروع فارغ**: أدخل اسمًا.

يتحول اسم بأسلوب repository إلى اسم مقروء: ينشئ `intlayer-vite-react-template` المشروع **Intlayer Vite React Template**. لإعادة تسمية المشروع، افتح [/projects#general](https://studio.intlayer.org/projects#general).

يعتمد عدد المشاريع على [خطتك](https://studio.intlayer.org/pricing). بعد ذلك، [أنشئ مفتاح وصول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md) لربط تطبيقك.

## تغيير الإعدادات

**المكان:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

يضم هذا القسم اللغات وعناوين URL للتطبيق وإعدادات الذكاء الاصطناعي للمشروع. لتحديثها:

- ادفعها من الكود باستخدام [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/configuration.md).
- بصفتك مسؤول المشروع، استخدم أزرار القسم: **تعديل التكوين** أو **تحميل ملف التكوين** أو **استيراد من المستودع**. تظهر بمجرد أن يكون للمشروع إعدادات.

<StudioView page="projects#configuration" highlight="locales" />

يحتاج [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/content.md#تعديل-المحتوى-على-موقعك) إلى عنوان URL للتطبيق.

## استخدام البيئات

**المكان:** [/projects#general](https://studio.intlayer.org/projects#general)، ضمن **البيئات**

لكل بيئة محتواها الخاص. البيئة `production` موجودة دائمًا ولا يمكن حذفها. مسؤولو المشروع وحدهم يمكنهم إنشاء بيئة أو ترحيلها أو حذفها.

- **الإنشاء**: انقر على **إضافة بيئة**، وأدخل اسمًا مثل `staging`، ثم انقر على **إنشاء**.
- **التبديل**: حدّدها في القائمة، أو استخدم قائمة البيئة في الشريط العلوي.
- **تعيين عنوان URL**: انقر على أيقونة القلم وأدخل مكان تشغيل التطبيق، مثل `https://my-app-staging.vercel.app`. تعمل عندئذٍ التحليلات والمحرر المرئي وطلبات المتصفح التي تستخدم المفتاح العام على ذلك النطاق. بدون عنوان URL، تستخدم البيئة عنوان المشروع.
- **نسخ المحتوى**: انقر على **ترحيل**، واختر المصدر والهدف، ثم ما تريد نسخه. يُبقي **ملء المفقودة فقط** على المحتوى الموجود في الهدف، ويستبدله **الكتابة فوق الكل**.
- **الحذف**: انقر على أيقونة سلة المهملات، ثم اضغط مطولًا على الزر للتأكيد. يُفقد محتوى البيئة وإعداداتها.

في CLI، يحمّل `--env staging` الملف `.env.staging`:

```bash
npx intlayer dictionary push --env staging
```

يحفظ `npx intlayer config push --env staging` الإعدادات على البيئة، بما فيها `auth.applicationURL`. لا تتغير إعدادات المشروع.

<StudioView page="projects#general" highlight="environments" />

## إعداد الذكاء الاصطناعي وauto-fill

**المكان:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **استخدام OpenRouter**: شغّل ميزات الذكاء الاصطناعي بمفتاح OpenRouter والنموذج الخاصين بك. وتتوقف عن استهلاك أرصدة الذكاء الاصطناعي في خطتك.
- **الملء التلقائي عند الدفع**: يترجم المحتوى المفقود تلقائيًا عند تغيّر قاموس.

<StudioView page="projects#ai" highlight="auto-fill" />

راجع [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/autoFill.md) للترجمة من الكود.

## ربط مستودع Git

**المكان:** [/projects#repository](https://studio.intlayer.org/projects#repository)

يدعم Studio كلًا من GitHub وGitLab (بما في ذلك self-hosted) وBitbucket وCodeberg وGitee. انقر على مزوّد: إذا لم يكن حسابك مربوطًا بعد، تُفتح صفحة التفويض فورًا. ثم حدّد repository. إذا كان يحتوي على ملف إعدادات Intlayer واحد، يستخدمه Studio دون أن يسأل.

بعد الربط، يقترح مربع حوار إنشاء [مفتاح وصول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md) إذا لم يكن للمشروع أي مفتاح.

يمكنك أيضًا:

- **تغيير الفرع**: عدّل **الفرع** في repository المربوط، ثم انقر على **حفظ**. يجب أن يحتوي الفرع على ملف الإعدادات.
- **إيداع تعديلات Studio في المستودع**: عند تعديل قاموس موقعه `hybrid` في Studio، يُحدَّث ملف `.content` الخاص به ويُنفَّذ له commit.
- **استخدام كود المكوّنات كسياق للترجمة**: عندما يترجم Studio قاموسًا استخرجه [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)، يتلقى الذكاء الاصطناعي كود المكوّن من repository، فيعرف أين يُعرض كل نص. تُزال أصناف CSS وتُحجب الأسرار المكتشفة. مفعّل افتراضيًا.
- **تكوين CI**: تحقق مما إذا كان repository يحتوي على workflow لـ CI، وأضف واحدًا ينفّذ build لتطبيقك عند تغيّر المحتوى.
- **إضافة Webhook**: استدعِ Vercel أو Netlify أو pipeline خاصًا بك عند تغيّر المحتوى.

<StudioView page="projects#repository" highlight="provider" />

راجع [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

## متابعة استخدام مشروع

**المكان:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **استخدام الذكاء الاصطناعي**: الأرصدة والـ tokens والطلبات خلال آخر 7 أو 30 أو 90 يومًا، يومًا بيوم. تُحتسب الاستدعاءات على مفتاح AI الخاص بك ضمن الـ tokens، لا ضمن الأرصدة.
- تقسّم **الميزات** و**النماذج** و**مفاتيح الوصول** هذا الاستخدام. لا يرى الأعضاء إلا مفاتيح الوصول التي أنشأوها.
- يعرض **الأعضاء** استخدام كل عضو، للمسؤولين فقط.
- **التخزين**: حجم جداول قاعدة البيانات وملفات الأصول في المشروع، وما تبقّى من خطة المنظمة. لا يوجد حد للتخزين في نسخة self-hosted، لذلك يكون مخفيًا.

يمكن لمسؤولي المنظمة التبديل من **المشروع** إلى **المنظمة** لرؤية كل المشاريع معًا.

<StudioView page="projects#usage" />

## حذف مشروع

> [!WARNING]
> لا يمكن التراجع عن ذلك. يُحذف كل ما في المشروع، في كل البيئات: القواميس والوسوم والأصول وملفاتها وجداول قاعدة البيانات وfeature flags والتجارب والتحليلات ومفاتيح الوصول والإعدادات.

مسؤولو المشروع وحدهم يرون هذا القسم.

1. افتح [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) وانقر على **حذف المشروع**.
2. تحقق من قائمة ما يُحذف مع المشروع.
3. اكتب اسم المشروع، أو انسخه بالزر والصقه.
4. اضغط مطولًا على **حذف** للتأكيد.

يُحتفظ بالقاموس المشترك مع مشاريع أخرى، ويُزال من هذا المشروع فقط. تُحتفظ أيضًا بحسابات أعضاء المشروع.

<StudioView page="projects#danger-zone" highlight="delete" />

## روابط مفيدة

- [أين تجد كل شيء في Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/navigation.md)
- [مفاتيح الوصول](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md)
- [الأعضاء والأدوار](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/members.md)
- [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
