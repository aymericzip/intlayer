---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "تطبيق GitHub App من Intlayer: أتمتة الترجمة في طلبات السحب"
description: "ثبّت GitHub App من Intlayer لترجمة المحتوى الناقص في pull requests، والتحقق من اللغات المطلوبة، وعمل commit لتعديلات Intlayer Studio في مستودعك."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - الترجمة التلقائية
  - CI/CD
  - Intlayer
  - التوطين
  - أدوات التطوير
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "السجل الأولي"
author: aymericzip
---

# GitHub App: أتمتة الترجمة في pull requests الخاصة بك

يربط [GitHub App من Intlayer](https://github.com/apps/intlayer-i18n) مستودعك بـ Intlayer. بعد تثبيته، فإنه:

- يفتح pull request يحتوي على ملفات workflow التي تترجم محتواك وتتحقق منه،
- يتيح لـ [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md) عمل commit في المستودعات التي اخترتها، دون الاعتماد على حساب GitHub لأحد أعضاء الفريق.

يتم build الكود الخاص بك في GitHub Actions لديك، وليس على خوادم Intlayer.

## إعداد التطبيق

<Steps>

<Step number={1} title="جهّز مستودعك">

يجب أن يحتوي الفرع الافتراضي على ملف `intlayer.config`. إذا لم يكن لديك بعد، فشغّل:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

يمكنك أيضًا تثبيت التطبيق أولًا: سيفتح pull request عندما يصل الملف إلى الفرع الافتراضي.

</Step>

<Step number={2} title="ثبّت التطبيق">

يُثبَّت التطبيق من صفحته على GitHub. هذه الصفحة ليست مستودع الكود المصدري لـ Intlayer، ولا يُضاف أي شيء إلى جهازك أو إلى اعتمادياتك.

1. افتح [صفحة تطبيق Intlayer](https://github.com/apps/intlayer-i18n) وانقر على **Install**.
2. اختر حسابك أو مؤسستك.
3. حدّد **Only select repositories**، ثم المستودعات التي تستخدم Intlayer.
4. انقر على **Install**.

يمنح GitHub التطبيق الوصول إلى هذه المستودعات فقط. بعد ذلك يفتح التطبيق pull request في كل مستودع يحتوي على ملف `intlayer.config`.

في المؤسسات، قد يلزم أن يوافق أحد المالكين على التثبيت.

</Step>

<Step number={3} title="أضف مفتاح ذكاء اصطناعي">

يحتاج workflow الترجمة إلى الوصول إلى ذكاء اصطناعي. في مستودعك، افتح **Settings → Secrets and variables → Actions** وأضف واحدًا مما يلي:

- `AI_API_KEY`: مفتاح مزود الذكاء الاصطناعي لديك. المزود الافتراضي هو OpenAI. لاستخدام مزود آخر، غيّر `AI_PROVIDER` و`AI_MODEL` في `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [مفتاح الوصول إلى Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md) الخاص بك. أزل أيضًا التعليق عن الأسطر المقابلة في `intlayer-fill.yml`.

من دون مفتاح، يتم تخطي خطوة الترجمة ويبقى workflow أخضر.

</Step>

<Step number={4} title="ادمج pull request">

يفتح التطبيق pull request باسم **ci: add Intlayer workflows**. راجعه ثم ادمجه. وهو يضيف:

| الملف                                 | عند كل pull request                                                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/intlayer-fill.yml` | يترجم المحتوى الناقص ويعمل له commit في الفرع                                                                            |
| `.github/workflows/intlayer-test.yml` | يفشل عندما تنقص الترجمات في [لغة مطلوبة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md) |

تتوافق الأوامر مع مدير الحزم لديك ومع monorepo إن وُجد. لا يتم تغيير الملفات الموجودة مسبقًا.

</Step>

<Step number={5} title="اربط المستودع بـ Studio" isOptional={true}>

نفّذ هذه الخطوة ليتمكن Studio من عمل commit لتعديلاته في مستودعك، أو تشغيل pipeline عند تغيّر المحتوى.

1. افتح [/projects#repository](https://studio.intlayer.org/projects#repository) وانقر على **GitHub**.
2. اختر المستودع. يجب أن يملك حسابك على GitHub صلاحية الكتابة فيه.
3. فعّل الخيارات التي تريدها، مثل **إيداع تعديلات Studio في المستودع**.

<StudioView page="projects#repository" highlight="provider" />

إذا كان المستودع مربوطًا قبل تثبيت التطبيق، فافصله ثم اربطه من جديد. بعدها يستخدم Studio التطبيق بدلًا من حسابك على GitHub.

</Step>

</Steps>

## تحقق من أنه يعمل

افتح pull request يضيف نصًا بلغتك الافتراضية فقط. يعمل **Intlayer Fill** commit للترجمات الناقصة في الفرع.

## الأذونات

| الإذن              | الوصول       | الاستخدام                                                                     |
| ----------------- | ------------ | ---------------------------------------------------------------------------- |
| **Contents**      | قراءة وكتابة | العثور على إعداداتك وعمل commit للمحتوى                                      |
| **Pull requests** | قراءة وكتابة | فتح pull request الخاص بالإعداد، واقتراح تعديلات Studio عندما يكون الفرع محميًا |
| **Workflows**     | قراءة وكتابة | إضافة ملفات workflow                                                         |
| **Metadata**      | قراءة فقط    | يشترطه GitHub لكل تطبيق                                                      |

لتغيير المستودعات المحددة أو إلغاء تثبيت التطبيق، افتح **Settings → Applications → Installed GitHub Apps** على GitHub. بالنسبة إلى مؤسسة، افتح **Settings → GitHub Apps** داخل المؤسسة.

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا لم يفتح التطبيق pull request؟">

لا يفعل التطبيق شيئًا عندما:

- لا يحتوي الفرع الافتراضي على ملف `intlayer.config`،
- يكون ملفا workflow موجودين مسبقًا،
- يكون قد فتح pull request هذا من قبل، حتى لو أغلقته.

في الحالة الأخيرة، أضف ملفات workflow بنفسك باستخدام `npx intlayer init ci`.

</Question>

<Question title="هل أحتاج إلى التطبيق لاستخدام Intlayer في GitHub Actions؟">

لا. يكتب `npx intlayer init ci` ملفات workflow نفسها. راجع [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

</Question>

<Question title="هل يعمل مع GitLab أو Bitbucket أو Codeberg؟">

التطبيق مخصص لـ GitHub فقط. للمزودين الآخرين، استخدم `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="لماذا ينتظر pull request الخاص بي عمليات التحقق (checks) بعد الترجمة؟">

لا يعيد commit الخاص بـ **Intlayer Fill** تشغيل ملفات workflow لديك. إذا كان فرعك يتطلب checks، فادفع commit آخر إلى pull request لتشغيلها.

</Question>

</FAQ>

## وثائق ذات صلة

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)
- [مشاريع Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/projects.md)
- [إكمال الترجمات باستخدام CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
