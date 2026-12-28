---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: ترجمة القواميس بالذكاء الاصطناعي"
description: "أكمل الترجمات الناقصة، وراجع الموجودة، وترجم قواميس Intlayer بالذكاء الاصطناعي من سطر الأوامر، محليًا أو في CI."
keywords:
  - ملء
  - تدقيق
  - ترجمة
  - قواميس
  - CLI
  - Intlayer
  - الذكاء الاصطناعي
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# ملء / تدقيق / ترجمة القواميس

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

يبحث `intlayer fill` في ملفات إعلان المحتوى عن الترجمات المفقودة والتناقضات الهيكلية وعدم تطابق الأنواع، ثم يكتب التحديثات التي تحافظ على اتساق قواميسك وكمالها.

<iframe title="ملفات JSON الخاصة بـ i18n، يفحصها ويكملها الذكاء الاصطناعي" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## النقاط الرئيسية:

- تقسيم ملفات JSON الكبيرة إلى أجزاء للبقاء ضمن حدود نافذة السياق لنموذج الذكاء الاصطناعي.
- إعادة محاولة الترجمة إذا كان تنسيق الإخراج غير صحيح.
- دمج السياق الخاص بالتطبيق والملف لتحسين دقة الترجمة.
- بالنسبة للمحتوى الذي يستخرجه المُصرِّف (compiler)، يرسل المكوّن المصدري مع النصوص، بحيث يُترجم كل نص مع معرفة مكان عرضه (زر، عنوان، placeholder…).
- في وضع `complete`، لا يكتب فوق الترجمات الموجودة أبدًا.
- معالجة الملفات والأجزاء والإعدادات المحلية بالتوازي باستخدام نظام طابور لزيادة السرعة.

## الأسماء المستعارة:

- ليس للأمر `fill` اسم مستعار: `intlayer dictionary` (`dictionaries`، `dic`) يجمع فقط `build` و `watch` و `pull` و `push`.

## أمثلة على الإخراج:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## الوسائط:

**خيارات قائمة الملفات:**

- **`-f, --file [files...]`**: قائمة بملفات إعلان المحتوى المحددة التي سيتم تدقيقها. إذا لم يتم توفيرها، فسيتم تدقيق جميع الملفات المكتشفة التي تطابق النمط `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` بناءً على إعداد ملف التكوين الخاص بك.

  > مثال: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: تصفية القواميس بناءً على المفاتيح. إذا لم يتم توفيرها، فسيتم تدقيق جميع القواميس.

  > مثال: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: تصفية القواميس بناءً على المفاتيح (اسم مستعار لـ --keys).

  > مثال: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: استبعاد القواميس بناءً على المفاتيح. إذا لم يتم توفيرها، فسيتم تدقيق جميع القواميس.

  > مثال: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: استبعاد القواميس بناءً على المفاتيح (اسم مستعار لـ --excluded-keys).

  > مثال: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: تصفية القواميس حسب مسار الملف. تتم مطابقة المسارات حرفيًا، نسبةً إلى الدليل الأساسي: لا يتم توسيع أنماط glob.

  > مثال: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**خيارات إخراج الإدخال:**

- **`--source-locale [sourceLocale]`**: اللغة المصدر التي سيتم الترجمة منها. إذا لم يتم تحديدها، سيتم استخدام اللغة الافتراضية من إعدادات التكوين الخاصة بك.

- **`--output-locales [outputLocales...]`**: اللغات المستهدفة للترجمة إليها. إذا لم يتم تحديدها، سيتم استخدام جميع اللغات من إعدادات التكوين الخاصة بك باستثناء اللغة المصدر.

- **`--mode [mode]`**: وضع الترجمة: `complete`، `review`. الافتراضي هو `complete`. يقوم `complete` بملء كل المحتوى المفقود، و`review` يملأ المحتوى المفقود ويُراجع المفاتيح الموجودة.

**خيارات Git:**

- **`--git-diff`**: تشغيل فقط على القواميس التي تتضمن تغييرات من القاعدة (الافتراضي `origin/main`) إلى الفرع الحالي (الافتراضي: `HEAD`).
- **`--git-diff-base`**: تحديد المرجع الأساسي لفارق git (الافتراضي `origin/main`).
- **`--git-diff-current`**: تحديد المرجع الحالي لفارق git (الافتراضي: `HEAD`).
- **`--uncommitted`**: تضمين التغييرات غير الملتزمة.
- **`--unpushed`**: تضمين التغييرات غير المدفوعة.
- **`--untracked`**: تضمين الملفات غير المتتبعة.

  > مثال: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > مثال: `npx intlayer fill --uncommitted --unpushed --untracked`

**خيارات الذكاء الاصطناعي:**

- **`--model [model]`**: نموذج الذكاء الاصطناعي المستخدم للترجمة (الافتراضي: `claude-haiku-5-5`). يُطبَّق فقط مع مفتاح API الخاص بك، أو مع `ollama` / `lmstudio`.
- **`--provider [provider]`**: مزود خدمة الذكاء الاصطناعي المستخدم للترجمة. الافتراضي هو `ai.provider` من إعداداتك، وإلا `anthropic`.
- **`--temperature [temperature]`**: إعداد درجة الحرارة لنموذج الذكاء الاصطناعي.
- **`--api-key [apiKey]`**: توفير مفتاح API خاص بك لخدمة الذكاء الاصطناعي.
- **`--custom-prompt [prompt]`**: توفير موجه مخصص لتعليمات الترجمة الخاصة بك.
- **`--application-context [applicationContext]`**: توفير سياق إضافي لترجمة الذكاء الاصطناعي.
- **`--data-serialization [dataSerialization]`**: تنسيق تسلسل البيانات لاستخدامه في ميزات الذكاء الاصطناعي لـ Intlayer. الخيارات: `json` (قياسي، موثوق)، `toon` (رموز أقل، أقل اتساقًا).

  > مثال: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "تطبيقي هو متجر للقطط"`

**خيارات متغيرات البيئة:**

- **`-e, --env`**: تحديد البيئة (مثلًا، `development`، `production`).
- **`--env-file [envFile]`**: توفير ملف بيئة مخصص لتحميل المتغيرات منه.

  > مثال: `npx intlayer fill --env-file .env.production.local`

  > مثال: `npx intlayer fill --env production`

**خيارات التكوين:**

- **`--base-dir`**: تحديد الدليل الأساسي للمشروع.

  > مثال: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: تعطيل التخزين المؤقت.

  > مثال: `npx intlayer fill --no-cache`

- **`--ci`**: ينفّذ الأمر في كل مشروع Intlayer في الـ monorepo (أو في المشروع الحالي فقط عند التشغيل من مجلد مشروع). يمكن حقن بيانات اعتماد لكل مشروع عبر `INTLAYER_PROJECT_CREDENTIALS`، وهو كائن JSON يربط مسار كل مشروع بـ `{ "clientId", "clientSecret" }`.

  > مثال: `npx intlayer fill --ci`

**خيارات التحضير:**

- **`--build`**: يفرض بناء القواميس قبل الملء، ويتخطاه `--build false`. بدون الخيار يُستخدم التخزين المؤقت للبناء.

- **`--skip-metadata`**: تخطي ملء البيانات الوصفية المفقودة (الوصف، العنوان، العلامات) للقواميس.

- **`--no-component-context`**: عدم إرسال المكوّن المصدري للقواميس المستخرجة بواسطة المُصرِّف إلى الذكاء الاصطناعي. افتراضيًا، يُرفق كود المكوّن (مقتطعًا إلى 30,000 حرف) بطلب الترجمة كسياق.

**خيارات السجل:**

- **`--verbose`**: تمكين تسجيل مفصل لأغراض التصحيح. (الإعداد الافتراضي هو true عند استخدام CLI)

## الترجمة باستخدام Claude Code أو Codex أو OpenCode

إذا كنت قد سجّلت الدخول إلى وكيل برمجة، يمكن لـ `intlayer fill` الترجمة من خلاله. لا حاجة إلى مفتاح API:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

لجعله الخيار الافتراضي، حدّد الـ provider في إعداداتك:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- ثبّت CLI الخاص بالوكيل وسجّل الدخول، ثم ثبّت `@intlayer/ai` في مشروعك.
- يشغّل Intlayer الـ CLI على جهازك ولا يقرأ بيانات اعتماده أبدًا. يُحتسب الاستخدام على حسابك الخاص وضمن حدوده.
- يستخدم `claude-code` نموذج `haiku` افتراضيًا، ويختار `codex` و`opencode` نموذجهما. غيّره عبر `--model`.
- إذا كان `ANTHROPIC_API_KEY` معرّفًا في بيئتك، يستخدم Claude Code هذا المفتاح بدلًا من اشتراكك.
- تعمل هذه الـ providers في الـ CLI فقط، وليس في Studio. ولا تأثير لـ `--temperature` عليها.

## مثال:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

يقوم هذا الأمر بترجمة المحتوى من الإنجليزية إلى الفرنسية والإسبانية لجميع ملفات إعلان المحتوى في دليل `src/home/` باستخدام نموذج Claude Haiku 5.5.

## الأسئلة الشائعة

<FAQ>

<Question title="هل أحتاج إلى حساب Intlayer للترجمة باستخدام intlayer fill؟">

لا. مع مفتاح مزود الذكاء الاصطناعي الخاص بك (`--api-key` أو `ai.apiKey` في الإعدادات) وتثبيت حزمة `@intlayer/ai`، تعمل الترجمة على جهازك وتدفع لمزودك. ولا يحتاج Ollama إلى مفتاح. بدون مفتاح محلي، يمر الأمر عبر backend الخاص بـ Intlayer، الذي يتطلب بيانات اعتماد Studio (`npx intlayer login`).

</Question>

<Question title="ما مزودو الذكاء الاصطناعي الذين يدعمهم intlayer fill؟">

Anthropic هو الافتراضي. يمكنك أيضًا ضبط `ai.provider` أو `--provider` على OpenAI أو Mistral أو DeepSeek أو Gemini أو OpenRouter أو Groq أو Amazon Bedrock أو Google Vertex أو Together AI أو نموذج محلي مع Ollama، وغيرها. يسرد [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md) كل القيم المقبولة. اختر النموذج عبر `ai.model` أو `--model`.

</Question>

<Question title="كيف أترجم المحتوى المتغيّر فقط في pull request؟">

شغّل `fill` مع `--git-diff`. يقصر ذلك التشغيل على القواميس التي تغيّرت بين المرجع الأساسي والمرجع الحالي، وهما `origin/main` و`HEAD` افتراضيًا:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

في CI، اجلب من سجل git ما يكفي ليكون الفرع الأساسي متاحًا.

</Question>

</FAQ>
