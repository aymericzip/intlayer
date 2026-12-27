---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "الترحيل من ngx-translate إلى Intlayer"
description: "رحّل تطبيق Angular من ngx-translate إلى Intlayer خطوة بخطوة. تستمر أنبوب translate وتوجيه translate وTranslateService في العمل مع compat adapter ‏@intlayer/ngx-translate."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "قراءة ملفات الرسائل عبر قاعدة محتوى بدلًا من إضافة `syncJSON` / `syncPO`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "استبدال أداة البناء esbuild المخصصة بأدوات البناء angular-intlayer"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# الترحيل من ngx-translate إلى Intlayer

## لماذا الترحيل من ngx-translate إلى Intlayer؟

<AccordionGroup>
<Accordion header="بدون محمّل HTTP">

يجلب ngx-translate ملفات الـ locale وقت التشغيل عبر `TranslateHttpLoader`، مما يؤخر العرض الأول. يصرّف Intlayer القواميس وقت البناء، فتكون الترجمات متاحة فورًا.

</Accordion>
<Accordion header="سهولة الصيانة">

مع `useIntlayer`، تكون المفاتيح **مُنمَّطة** وفق قواميسك: يفشل المفتاح غير الصالح أثناء البناء. أما pipe وservice في وضع compat فيقبلان مفاتيح نصية عادية. يمكن وضع المحتوى بجوار المكوّنات التي تستخدمه.

</Accordion>
<Accordion header="وكيل الذكاء الاصطناعي">

المحتوى الموضوع بجوار المكوّنات **يقلل السياق المطلوب** للنماذج اللغوية الكبيرة. يوفر Intlayer أداة **CLI** لاختبار الترجمات الناقصة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، و**[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)** و**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**.

</Accordion>
<Accordion header="الأتمتة">

ترجم الرسائل الناقصة في خط CI/CD باستخدام النموذج اللغوي الذي تختاره، أو في الخلفية عبر [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

</Accordion>
<Accordion header="التوسع مع غير المطورين">

يوفر Intlayer **[محررًا مرئيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** قابلًا للاستضافة الذاتية و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** ليتمكن المترجمون وكتّاب المحتوى من تعديل المحتوى في الوقت الفعلي.

</Accordion>
</AccordionGroup>

> لفهم أصل هذه المكتبات، اقرأ [تاريخ i18n في JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/history_of_i18n.md).

## استراتيجيات الترحيل

1. **Compat adapter (موصى به للتطبيقات القائمة)**: ثبّت `@intlayer/ngx-translate`. يعرض نفس واجهة API الخاصة بـ `@ngx-translate/core` (`provideTranslateService` و`TranslateService` و`TranslatePipe` و`TranslateDirective`) ويقدم الرسائل من قواميس Intlayer. تبقى قوالبك دون تغيير.
2. **الترحيل الكامل**: استبدل استدعاءات ngx-translate تدريجيًا بـ `useIntlayer` من `angular-intlayer` وملفات `.content.ts` بجوار مكوّناتك.

## جدول المحتويات

<TOC/>

## الترحيل السريع

<Steps>
<Step number={1} title="إعداد سريع باستخدام `intlayer init`">

شغّل الأمر `init` في جذر مشروعك:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

يكتشف الأمر `@ngx-translate/core` ويربط Intlayer خلفها، دون تغيير مكوناتك:

- يثبّت Intlayer ومحوّل `@intlayer/ngx-translate`
- ينقل `@ngx-translate/core` إلى `devDependencies`، لأن المحول يأخذ مكانها في الـ bundle
- ينشئ `intlayer.config.ts` مع [قاعدة محتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md) تشير إلى ملفات رسائلك الحالية
- يوجّه الأهداف `build` و`serve` و`test` في `angular.json` إلى أدوات البناء الخاصة بـ Intlayer، مع إضافة ngx-translate
- لا يغيّر مساراتك ولا الـ providers ولا الـ layouts

مع `--interactive`، يمكنك أيضًا إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة، ثم تابع مع الخطوة 5.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت حزم Intlayer ومحول التوافق:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> أبقِ `@ngx-translate/core` مثبّتًا: فهو يوفر أنواع TypeScript. يمكن إزالة `@ngx-translate/http-loader`.

</Step>
<Step number={3} title="إعداد Intlayer">

وجّه قاعدة محتوى إلى ملفات الترجمة الحالية. مع ملف واحد لكل namespace (`src/i18n/en/home.json`)، يصبح كل ملف قاموسًا:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> يُحلّ `'home.title' | translate` إلى الحقل `title` من القاموس `home`. إذا كنت تستخدم ملفًا واحدًا لكل locale ‏(`src/assets/i18n/en.json`) مع مفاتيح متداخلة، فاستخدم بدلًا من ذلك ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` `` و`splitKeys: true`: يصبح كل مفتاح من المستوى الأعلى قاموسًا.

</Step>
<Step number={4} title="إعداد إضافة ngx-translate">

تشغّل الإضافة بناء Intlayer وتحلّ `@ngx-translate/core` إلى `@intlayer/ngx-translate`، دون أي تغيير في ملفات المصدر.

<Tabs>

<Tab label="أدوات بناء Intlayer" value="intlayer-builders">

في `angular.json`، وجّه الأهداف `build` و`serve` و`test` إلى أدوات البناء الخاصة بـ Intlayer، وحمّل إضافة ngx-translate عبر الخيار `plugins`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="أداة بناء esbuild مخصصة" value="custom-esbuild">

تستخدم بالفعل أداة بناء esbuild مخصصة (`@angular-builders/custom-esbuild`، Nx)؟ احتفظ بها وأضف الإضافة إلى إضافات esbuild الخاصة بها:

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

ثم أدرج هذا الملف في الهدف `build` داخل `angular.json`:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

تقرأ أداة البناء `angular-intlayer:unit-test` إضافات الهدف `build`، وينتهي `ng test --watch=false` بمجرد انتهاء الاختبارات.

</Tab>

<Tab label="Vite (Analog)" value="vite">

أضف إضافة Vite بجانب `analog()` في `vite.config.ts`:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

تقبل الخيارات نفسها التي تقبلها الإضافة `intlayer()` من `vite-intlayer`.

</Tab>

</Tabs>

</Step>
<Step number={5} title="إزالة محمّل HTTP">

أبقِ `provideTranslateService()`، لكن احذف الخيار `loader`: تأتي الرسائل من قواميس Intlayer.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> يمكن إزالة `TranslateHttpLoader` و`@ngx-translate/http-loader`.

</Step>
</Steps>

تستمر قوالبك وخدماتك في العمل دون تغيير:

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## الترحيل الكامل

<Steps>
<Step number={6} title="إعادة تسمية الـ imports صراحةً (اختياري)" isOptional={true}>

تتولى إضافة esbuild الأسماء المستعارة بالفعل. لجعل الاعتمادية صريحة:

| قبل                                                             | بعد                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="نقل المحتوى إلى ملفات .content.ts" isOptional={true}>

يمكن للمكوّنات الجديدة استخدام محتوى Intlayer الأصلي جنبًا إلى جنب مع استدعاءات ngx-translate الحالية. سجّل `provideIntlayer()` من `angular-intlayer` بجوار `provideTranslateService()` في `app.config.ts`، ثم:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
```

</Step>
<Step number={8} title="تفعيل الترجمة بالذكاء الاصطناعي" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

تُكتب الترجمات المكتملة في ملفات JSON الخاصة بك. راجع [توثيق CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md) لإعداد الذكاء الاصطناعي.

</Step>
</Steps>

## ما يمكنك حذفه بعد الترحيل

| الملف / النمط                                      | لماذا لم يعد مطلوبًا                      |
| -------------------------------------------------- | ---------------------------------------- |
| `TranslateHttpLoader` / المحمّلات المخصصة            | يصرّف Intlayer القواميس ويحمّلها.          |
| `@ngx-translate/http-loader`                       | لا مزيد من جلب ملفات الترجمة وقت التشغيل. |
| `provideHttpClient()` (إن كان يُستخدم للترجمات فقط) | السبب نفسه.                              |

## إعداد TypeScript

أدرج الأنواع المولّدة في `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## إعداد Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## الأسئلة الشائعة

<FAQ>

<Question title="لماذا ما زال تطبيق Angular يعرض الترجمات القديمة بعد الترحيل من ngx-translate؟">

ابحث عن `loader` متبقٍ في `provideTranslateService()`. الـ loader الذي تبقيه ما زال يعمل، وترجماته لها الأولوية على قواميس Intlayer. احذف خيار `loader` و`TranslateHttpLoader`، حتى تصبح الملفات التي تقرؤها قاعدة المحتوى هي المصدر الوحيد.

</Question>

<Question title="هل يجب أن أغيّر Angular builder للترحيل من ngx-translate؟">

مع builders القياسية `@angular/build`، نعم: انتقل إلى builders الخاصة بـ `angular-intlayer` ومرّر `@intlayer/ngx-translate/esbuild` في `plugins`. يمكن إبقاء esbuild builder المخصص، وتضيف إليه الـ plugin فقط. أما Analog وإعدادات Vite الأخرى فتستخدم `ngxTranslate()` بدلًا من ذلك.

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md)
- [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md)
- [Intlayer مع Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_21.md)
- [المحرر المرئي لـ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
