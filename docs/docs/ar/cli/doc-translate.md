---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: ترجمة توثيق Markdown"
description: تعلّم كيفية ترجمة ملفات التوثيق تلقائيًا باستخدام خدمات الترجمة بالذكاء الاصطناعي.
keywords:
  - ترجمة
  - مستند
  - توثيق
  - ذكاء اصطناعي
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# ترجمة المستند

يقوم الأمر `doc translate` بترجمة ملفات التوثيق تلقائيًا من لغة أساسية إلى لغات مستهدفة باستخدام خدمات الترجمة بالذكاء الاصطناعي.

## النقاط الرئيسية:

- يقسم ملفات markdown الكبيرة إلى أجزاء تتسع لها نافذة سياق نموذج الذكاء الاصطناعي.
- يعيد محاولة الجزء عندما يكون تنسيق الإخراج غير صحيح.
- يرسل سياق تطبيقك والأجزاء المجاورة لتحسين الدقة.
- يكتب فوق الترجمات الموجودة. مرّر `--skip-if-exists` للإبقاء عليها.
- يعالج الملفات والأجزاء واللغات بالتوازي باستخدام قائمة انتظار.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

الخيارات `--doc-pattern` و`--base-locale` و`--locales` إلزامية. تحذفها الأمثلة أدناه لعرض خيار واحد في كل مرة.

## الوسائط:

**خيارات قائمة الملفات:**

- **`--doc-pattern [docPattern...]`**: أنماط glob لمطابقة ملفات التوثيق التي سيتم ترجمتها.

  > مثال: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: أنماط glob لاستبعادها من الترجمة.

  > مثال: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: تخطى الملف إذا تم تعديله قبل الوقت المحدد.
  - وقت مطلق، مثل "2025-12-05" (نص أو تاريخ)
  - وقت نسبي بالميلي ثانية، مثل `1 * 60 * 60 * 1000` (ساعة واحدة)
  - يقرأ وقت تحديث الملف المترجم باستخدام `fs.stat`، لذلك قد يتأثر بـ Git أو بأدوات أخرى تعدل الملفات.

  > مثال: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: تخطى الملف إذا تم تعديله خلال الوقت المحدد.
  - وقت مطلق، مثل "2025-12-05" (نص أو تاريخ)
  - وقت نسبي بالميلي ثانية، مثل `1 * 60 * 60 * 1000` (ساعة واحدة)
  - يقرأ وقت تحديث الملف المترجم باستخدام `fs.stat`، لذلك قد يتأثر بـ Git أو بأدوات أخرى تعدل الملفات.

  > مثال: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: تخطى الملف إذا كان موجودًا بالفعل.

  > مثال: `npx intlayer doc translate --skip-if-exists`

**خيارات إخراج الإدخال:**

- **`--locales [locales...]`**: اللغات المستهدفة لترجمة الوثائق إليها.

  > مثال: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: لغة المصدر للترجمة منها.

  > مثال: `npx intlayer doc translate --base-locale en`

**خيارات معالجة الملفات:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: عدد الأجزاء المترجمة في الوقت نفسه، عبر جميع الملفات واللغات. الافتراضي: 20.

  > مثال: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**خيارات الذكاء الاصطناعي:**

- **`--model [model]`**: نموذج الذكاء الاصطناعي المستخدم للترجمة (مثل `gpt-3.5-turbo`).
- **`--provider [provider]`**: مزود الذكاء الاصطناعي المستخدم للترجمة.
- **`--temperature [temperature]`**: إعداد درجة الحرارة لنموذج الذكاء الاصطناعي.
- **`--api-key [apiKey]`**: توفير مفتاح API الخاص بك لخدمة الذكاء الاصطناعي.
- **`--application-context [applicationContext]`**: توفير سياق إضافي لترجمة الذكاء الاصطناعي.
- **`--data-serialization [dataSerialization]`**: تنسيق تسلسل البيانات لاستخدامه في ميزات الذكاء الاصطناعي لـ Intlayer. الخيارات: `json` (قياسي، موثوق)، `toon` (رموز أقل، أقل اتساقًا).
- **`--custom-prompt [prompt]`**: تخصيص موجه الترجمة الأساسي. في معظم الحالات، يُفضل `--custom-instructions`.

  > مثال: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "تطبيقي هو متجر للقطط"`

**خيارات متغيرات البيئة:**

- **`--env`**: تحديد البيئة (مثل `development`، `production`).
- **`--env-file [envFile]`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.
- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.
- **`--no-cache`**: تعطيل التخزين المؤقت.

  > مثال: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

  > مثال: `npx intlayer doc translate --ci`

**خيارات السجل:**

- **`--verbose`**: تمكين تسجيل مفصل لأغراض التصحيح. (افتراضيًا مفعل عند استخدام CLI)

  > مثال: `npx intlayer doc translate --verbose`

**خيارات التعليمات المخصصة:**

- **`--custom-instructions [customInstructions]`**: تعليمات تضاف إلى الموجه، مثل قواعد التنسيق أو ترجمة الروابط.

  > مثال: `npx intlayer doc translate --custom-instructions "تجنب ترجمة الروابط، واحتفظ بتنسيق الماركداون"`

  > مثال: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**خيارات Git:**

- **`--git-diff`**: تشغيل فقط على الملفات التي تغيرت بين القاعدة (الافتراضي `origin/main`) والفرع الحالي (الافتراضي `HEAD`).
- **`--git-diff-base`**: تحديد المرجع الأساسي لـ git diff (الافتراضي `origin/main`).
- **`--git-diff-current`**: تحديد المرجع الحالي لـ git diff (الافتراضي: `HEAD`).
- **`--uncommitted`**: تضمين التغييرات غير الملتزمة.
- **`--unpushed`**: تضمين التغييرات غير المدفوعة.
- **`--untracked`**: تضمين الملفات غير المتتبعة.

  > مثال: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > مثال: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> يُبنى مسار ملف الإخراج باستبدال هذه الأنماط:
>
> - `/{{baseLocale}}/` بـ `/{{locale}}/` (يونكس)
> - `\{{baseLocale}}\` بـ `\{{locale}}\` (ويندوز)
> - `_{{baseLocale}}.` بـ `_{{locale}}.`
> - `{{baseLocale}}_` بـ `{{locale}}_`
> - `.{{baseLocale}}.` بـ `.{{locale}}.`
>
> إذا لم يتطابق أي نمط، تُضاف `.{{locale}}` قبل امتداد الملف: يصبح `./my/file.md` هو `./my/file.fr.md` للغة الفرنسية.
