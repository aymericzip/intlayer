---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "تكامل Intlayer مع CI/CD للترجمات"
description: تعلّم كيفية دمج Intlayer في خط أنابيب CI/CD الخاص بك لإدارة المحتوى والنشر بشكل آلي.
keywords:
  - CI/CD
  - التكامل المستمر
  - النشر المستمر
  - الأتمتة
  - التدويل
  - التوثيق
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "بدء السجل"
author: aymericzip
---

# التوليد التلقائي للترجمات في خط أنابيب CI/CD

يتيح Intlayer التوليد التلقائي للترجمات لملفات إعلان المحتوى الخاصة بك. هناك عدة طرق لتحقيق ذلك اعتمادًا على سير عملك.

## جدول المحتويات

<TOC/>

## في خط أنابيب CI لديك

يكتب `intlayer init ci` مهمتين (jobs) تعملان مع كل pull request أو merge request:

- **fill** تترجم المحتوى الناقص في الـ pull request بالذكاء الاصطناعي، ثم تعمل له commit على الفرع.
- **test** تفشل عند وجود ترجمات ناقصة في اللغات المطلوبة.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

على GitHub، يمكن لـ [GitHub App من Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/github_app.md) أيضًا اقتراح هذه الملفات في pull request.

يُحدَّد المزود من الـ remote المسمى `origin`. ويمكنك تعيينه بـ `--provider <github|gitlab|bitbucket|codeberg>`.

| المزود                               | الملفات                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| GitHub Actions                       | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI، بما في ذلك المستضاف ذاتياً | `.gitlab/intlayer.gitlab-ci.yml`, مُضمَّن من `.gitlab-ci.yml`                     |
| Bitbucket Pipelines                  | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)           | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

لا يُعدَّل أبداً ملف `.gitlab-ci.yml` أو `bitbucket-pipelines.yml` الموجود: يطبع الأمر الأسطر التي يجب إضافتها.

### امنح خط الأنابيب الوصول إلى الذكاء الاصطناعي

أضف أحد الخيارين إلى أسرار (secrets) أو متغيرات المستودع:

- `AI_API_KEY`: مفتاحك الخاص لمزود الذكاء الاصطناعي. ويحدد `AI_PROVIDER` و`AI_MODEL` النموذج.
- `INTLAYER_CLIENT_ID` و`INTLAYER_CLIENT_SECRET`: [مفتاح الوصول إلى Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/studio/access_keys.md). في GitHub وCodeberg، أزل أيضاً التعليق عن هذه الأسطر في الـ workflow.

أين تضيفها:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. اترك "Protect variable" غير محدد.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### اسمح لـ GitLab بدفع الترجمات

تحتاج مهمة GitLab إلى صلاحية push. إما أن تسمح بطلبات Git push في Settings → CI/CD → Job token permissions، أو تضيف متغير `INTLAYER_GIT_TOKEN` يحوي project access token بنطاق `write_repository`.

### شيفرة المكونات كسياق

تعمل المهمة على checkout من شيفرتك، لذا يرسل `intlayer fill` إلى الذكاء الاصطناعي الشيفرة المصدرية للمكونات التي استخرجها [المترجم (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)، كما يفعل محلياً. يكفي تعديل مكون لاختيار قاموسه. أضف `--no-component-context` إلى الأمر لإيقاف ذلك.

> في monorepo، ينفذ `--ci` كل أمر في جميع مشاريع Intlayer داخل المستودع.

> لا يحدد `--git-diff` إلا المحتوى المتغير منذ الفرع الهدف، المعيَّن بـ `--git-diff-base` (الافتراضي `origin/main`).

- [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

## استخدام نظام إدارة المحتوى (Studio)

مع Intlayer، يمكنك اعتماد سير عمل حيث يتم إعلان لغة واحدة فقط محليًا، بينما تتم إدارة جميع الترجمات عن بُعد من خلال نظام إدارة المحتوى (Studio). يتيح هذا فصل المحتوى والترجمات تمامًا عن قاعدة الشيفرة، مما يوفر مزيدًا من المرونة لمحرري المحتوى ويمكّن من إعادة تحميل المحتوى الحي (دون الحاجة إلى إعادة بناء التطبيق لتطبيق التغييرات).

<StudioView page="translate" />

### مثال على التكوين

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // ستُدار اللغات الاختيارية عن بُعد
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // بيانات اعتماد Studio إن كنت تستخدمه
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // يساعد على توليد ترجمات متسقة
  },
};

export default config;
```

لمعرفة المزيد عن نظام إدارة المحتوى، راجع [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## استخدام Husky

يمكنك دمج توليد الترجمات في سير عمل Git المحلي الخاص بك باستخدام [Husky](https://typicode.github.io/husky/).

### مثال على التكوين

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // ستُدار اللغات الاختيارية عن بُعد
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // يساعد على توليد ترجمات متسقة
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # للتأكد من أن القواميس محدثة
npx intlayer fill --unpushed --mode complete    # يملأ المحتوى الناقص فقط، ولا يحدّث الموجود
```

> لمزيد من المعلومات حول أوامر Intlayer CLI وكيفية استخدامها، راجع [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)

> إذا كان لديك عدة تطبيقات في مستودعك تستخدم نسخ منفصلة من intlayer، يمكنك استخدام الوسيط `--base-dir` كما يلي:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا يظل فحص اختبار Intlayer أحمر بعد أن قامت مهمة fill برفع الترجمات في commit؟">

على GitHub Actions، يبدأ workflow الخاص بـ fill وworkflow الخاص بـ test معًا على pull request، لذا تفحص مهمة test الـ commit الذي كان موجودًا قبل الترجمات. تحتوي رسالة commit الخاصة بالبوت على `[skip ci]`، ما يعني أنه لن يبدأ أي تشغيل جديد. أعد تشغيل مهمة test بعد أن تنتهي مهمة fill من الـ push، أو ادفع commit آخر إلى الفرع.

</Question>

<Question title="لماذا لا يعمل workflow الخاص بـ Intlayer fill على pull requests القادمة من forks؟">

يتجاوز workflow المُولَّد لـ GitHub الـ forks عن قصد: فالـ pull request القادم من fork لا يصل إلى أسرار المستودع ولا يمكنه استقبال push من المهمة. أما workflow الاختبار فلا يحتاج إلى مفتاح ذكاء اصطناعي. لترجمة محتوى المساهم، شغّل `intlayer fill` بنفسك على فرع من المستودع الرئيسي.

</Question>

<Question title="هل تترجم مهمة CI المشروع بأكمله مع كل pull request؟">

لا. الأمر المُولَّد هو `intlayer fill --git-diff --mode complete`، ويقارن مع الفرع الهدف. يختار المحتوى الذي غيّره الـ pull request ويملأ الترجمات الناقصة دون إعادة كتابة الموجودة. راجع [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) لمعرفة عوامل التصفية الأخرى.

</Question>

</FAQ>
