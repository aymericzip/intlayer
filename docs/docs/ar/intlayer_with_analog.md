---
createdAt: 2025-04-18
updatedAt: 2026-12-23
priority: 9
title: "تدويل Analog - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في Analog: محتوى مُنمَّط لكل مكوّن، واكتشاف اللغة وتبديلها، ومسارات مترجمة لـ Angular مع Vite."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Analog
  - Angular
  - JavaScript
slugs:
  - doc
  - environment
  - analog
applicationTemplate: https://github.com/aymericzip/intlayer-analog-template
applicationShowcase: https://analog.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 8.0.4
    date: 2026-01-26
    changes: "التاريخ الأولي"
author: aymericzip
---

# ترجمة تطبيق Analog (Angular) الخاص بك باستخدام Intlayer

<Tabs defaultTab="code">
  <Tab label="كود" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-analog-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="تجربة" value="demo">

<iframe
  src="https://analog.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="تجربة - intlayer-analog-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

ما يفعله Intlayer بشكل مختلف عن `ngx-translate` و`angular-l10n`:

<AccordionGroup>
<Accordion header="تغطية تناظرية كاملة">

تم تحسين Intlayer للعمل بشكل مثالي مع Analog من خلال تقديم **توجيه متعدد اللغات**، **دعم SSR**، وجميع الميزات اللازمة لتوسيع نطاق التدويل (i18n).

</Accordion>
<Accordion header="حجم الحزمة">

يُعلن المحتوى لكل مكون على حدة بدلًا من ملف JSON كبير واحد لكل لغة، ويحذف `build.purge` من إصدارات الإنتاج الحقول التي لا يقرأها الكود أبدًا.

</Accordion>
<Accordion header="قابلية الصيانة">

تحديد نطاق المحتوى لكل مكوّن على حدة **يُسهّل صيانة التطبيقات الكبيرة**. يمكنك نسخ مجلد ميزة بالكامل أو حذفه دون القلق بشأن مراجعة قاعدة بيانات المحتوى بأكملها. بالإضافة إلى ذلك، فإن Intlayer **مكتوب بنظام أنواع قوي (Fully Typed)** لضمان الدقة الكاملة لمحتواك.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

يؤدي وضع المحتوى إلى جانب المكونات (Co-location) إلى **تقليل السياق المطلوب** بواسطة نماذج اللغات الكبيرة (LLMs). كما يوفر Intlayer مجموعة أدوات متكاملة مثل **واجهة سطر الأوامر (CLI)** لفحص الترجمات المفقودة، و**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**، و**[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**، و**[مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**، لتوفير أفضل تجربة تطوير لوكلاء الذكاء الاصطناعي.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="أتمتة">

يترجم `intlayer fill` المحتوى الناقص، حتى في CI/CD، بنموذج LLM الذي تختاره: لا تدفع إلا لمزوّد الذكاء الاصطناعي لديك. ويستخرج المصرّف (compiler) نص مكوّناتك، ويترجم Intlayer Studio في الخلفية:

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد يؤدي تحميل ملفات JSON ضخمة في المكونات إلى مشكلات في الأداء وسرعة الاستجابة. يعمل Intlayer على تحسين تحميل المحتوى بدقة عند وقت البناء (Build Time).

</Accordion>
<Accordion header="تمكين الفرق غير التقنية (Non-Developers)">

أكثر من مجرد حل i18n، يوفر Intlayer **[محررًا مرئيًا مستضافًا ذاتيًا](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)** و**[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)** لإدارة المحتوى متعدد اللغات في **الوقت الفعلي**، مما يجعل التعاون مع المترجمين وكتاب المحتوى وأعضاء الفريق الآخرين سلسًا للغاية. يمكن تخزين المحتوى محليًا و/أو عن بعد.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## دليل خطوة بخطوة لإعداد Intlayer في تطبيق Analog

انظر [قالب التطبيق](https://github.com/aymericzip/intlayer-analog-template) على GitHub.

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

يكتشف الأمر إطار العمل ومدير الحزم لديك، ثم:

- يثبّت حزم Intlayer المناسبة للـ stack الخاص بك
- ينشئ ملف الإعدادات `intlayer.config.ts`
- يضيف أنواع Intlayer إلى `tsconfig.json` و`.intlayer` إلى `.gitignore`
- يضيف الإضافة `intlayer()` إلى `vite.config.ts`
- يسجّل إضافات Intlayer الخاصة بالـ lint وPrettier إذا كان مشروعك يستخدم ESLint أو oxlint أو Prettier

مع `--interactive`، يسألك أيضًا عن طريقة ظهور اللغة في روابطك وطريقة تعريف المحتوى، ثم يتيح لك إضافة أدوات اختيارية: الترجمة بالذكاء الاصطناعي، وworkflows لـ GitHub Actions، وskills للوكلاء، وخادم MCP، وإضافة VS Code، ونظام Studio.

> لا يستطيع وكلاء الذكاء الاصطناعي ومهام CI الإجابة عن الأسئلة التفاعلية: شغّل `npx intlayer init` بدون `--interactive`.

يتخطى الأمر ما تم إعداده مسبقًا، لذا يمكنك تشغيله مجددًا بأمان. راجع [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md) لمعرفة جميع الخيارات والأوامر الفرعية.

- [مرجع الأمر `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/init.md)

إذا شغّلت `init`، فالخطوات من 2 إلى 4 منجزة: راجع الملفات المُنشأة وأضف لغاتك إلى `intlayer.config.ts`، ثم تابع مع الخطوة 5.

</Step>
<Step number={2} title="تثبيت حزم Intlayer">

ثبّت الحزم باستخدام مدير الحزم لديك:

```bash packageManager="npm"
npm install intlayer angular-intlayer vite-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer vite-intlayer
```

```bash packageManager="bun"
bun add intlayer angular-intlayer vite-intlayer
```

- **intlayer**

  الحزمة الأساسية التي توفر أدوات التدويل لإدارة التكوين، الترجمة، [إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)، التحويل، و [أوامر CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- **angular-intlayer**
  الحزمة التي تدمج Intlayer مع تطبيق Angular. توفر موفري السياق وخطافات لتدويل Angular.

- **vite-intlayer**
  الحزمة التي تدمج Intlayer مع Vite. توفر مكونًا إضافيًا للتعامل مع ملفات إعلان المحتوى وتعد المسارات البديلة (aliases) لتحقيق الأداء الأمثل.

</Step>
<Step number={3} title="تكوين مشروعك">

### البنية

في هذه البنية، يوفر `angular-intlayer` الدالة `provideIntlayer()`، المسجلة في `src/app/app.config.ts` حتى يتمكن كل مكون وصفحة قائمة على الملفات من قراءة محتواها من خلال إشارة `useIntlayer`. يعتمد Analog على Vite، لذلك تتم إضافة مكون `intlayer()` الإضافي من `vite-intlayer` بجانب `analog()` في `vite.config.ts` لمراقبة تصريحات المحتوى وإعادة بنائها وتشغيل وكيل اللغة. توضع تصريحات المحتوى بجانب المكونات والصفحات في `src/app/`.

```bash
.
├── src
│   ├── app
│   │   ├── pages
│   │   │   └── index.page.ts         # File-based route using useIntlayer
│   │   ├── app.config.ts             # Application config with provideIntlayer()
│   │   ├── app.content.ts            # App content declaration
│   │   └── locale-switcher.component.ts
│   └── main.ts
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts                    # analog() and intlayer() Vite plugins
```

### التكوين

أنشئ ملف تكوين لتكوين لغات تطبيقك:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // لغاتك الأخرى
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> من خلال ملف التكوين هذا، يمكنك إعداد عناوين URL الموطنة، وإعادة توجيه البرامج الوسيطة، وأسماء ملفات تعريف الارتباط، وموقع وامتداد إعلانات المحتوى الخاصة بك، وتعطيل سجلات Intlayer في وحدة التحكم، والمزيد. للحصول على قائمة كاملة بالمعلمات المتاحة، راجع [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={4} title="دمج Intlayer في تكوين Vite الخاص بك">

لدمج Intlayer مع Analog، تحتاج إلى استخدام مكون `vite-intlayer` الإضافي.

قم بتعديل ملف `vite.config.ts` الخاص بك:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import analog from "@analogjs/platform";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [
    analog(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
}));
```

> يقوم مكون `intlayer()` الإضافي بتكوين Vite مع Intlayer. يتعامل مع ملفات إعلان المحتوى ويقوم بإعداد المسارات البديلة (aliases) لتحقيق الأداء الأمثل.

</Step>
<Step number={5} title="الإعلان عن المحتوى الخاص بك">

قم بإنشاء وإدارة إعلانات المحتوى الخاصة بك لتخزين الترجمات:

```tsx fileName="src/app/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
      ar: "مرحبا",
    }),
    congratulations: t({
      en: "Congratulations! Your app is running. 🎉",
      fr: "Félicitations! Votre application est en cours d'exécution. 🎉",
      es: "¡Felicidades! Tu aplicación está en ejecución. 🎉",
      ar: "تهانينا! تطبيقك يعمل. 🎉",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> يمكن تعريف إعلانات المحتوى في أي مكان في تطبيقك: تُقرأ كل ملفات `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` في المشروع. لتقييد أماكن البحث عنها، استخدم [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).

> لمزيد من التفاصيل، راجع [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

</Step>
<Step number={6} title="استخدام Intlayer في كودك">

لاستخدام ميزات التدويل الخاصة بـ Intlayer في تطبيق Analog الخاص بك، تحتاج إلى توفير Intlayer في تكوين تطبيقك.

```typescript fileName="src/app/app.config.ts"
import { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(), // أضف موفر Intlayer هنا
  ],
};
```

بعد ذلك، يمكنك استخدام وظيفة `useIntlayer` داخل أي مكون.

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  standalone: true,
  template: `
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

يتم إرجاع محتوى Intlayer كـ `Signal` ، لذا يمكنك الوصول إلى القيم عن طريق استدعاء الإشارة: `content().title`.

</Step>
<Step number={7} title="تغيير لغة المحتوى الخاص بك" isOptional={true}>

لتغيير اللغة، استدعِ `setLocale` من `useLocale`: يتحدث المحتوى مع اللغة.

قم بإنشاء مكون للتبديل بين اللغات:

```typescript fileName="src/app/locale-switcher.component.ts"
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { useLocale } from "angular-intlayer";

@Component({
  selector: "app-locale-switcher",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="locale-switcher">
      <select
        [value]="locale()"
        (change)="setLocale($any($event.target).value)"
      >
        @for (loc of availableLocales; track loc) {
          <option [value]="loc">{{ loc }}</option>
        }
      </select>
    </div>
  `,
})
export class LocaleSwitcherComponent {
  localeCtx = useLocale();

  locale = this.localeCtx.locale;
  availableLocales = this.localeCtx.availableLocales;
  setLocale = this.localeCtx.setLocale;
}
```

ثم استخدم هذا المكون في صفحاتك:

```typescript fileName="src/app/pages/index.page.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { LocaleSwitcherComponent } from "../locale-switcher.component";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [LocaleSwitcherComponent],
  template: `
    <app-locale-switcher></app-locale-switcher>
    <div class="content">
      <h1>{{ content().title }}</h1>
      <p>{{ content().congratulations }}</p>
    </div>
  `,
})
export default class HomeComponent {
  content = useIntlayer("app");
}
```

</Step>

</Steps>

### تكوين TypeScript

يستخدم Intlayer تعزيز الوحدات (module augmentation) للاستفادة من مزايا TypeScript وجعل كودك أقوى.

<Columns>
  <Column>

![Autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![Translation error](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

تأكد من أن تكوين TypeScript الخاص بك يتضمن الأنواع التي يتم إنشاؤها تلقائيًا.

```json5 fileName="tsconfig.json"
{
  // ... تكوينات TypeScript الحالية الخاصة بك
  "include": [
    // ... تكوينات TypeScript الحالية الخاصة بك
    ".intlayer/**/*.ts", // تضمين الأنواع التي يتم إنشاؤها تلقائيًا
  ],
}
```

### تكوين Git

يوصى بتجاهل الملفات التي يتم إنشاؤها بواسطة Intlayer.

للقيام بذلك، يمكنك إضافة التعليمات التالية إلى ملف `.gitignore` الخاص بك:

```bash
#  تجاهل الملفات التي تم إنشاؤها بواسطة Intlayer
.intlayer
```

### إضافة VS Code

ثبّت **إضافة Intlayer VS Code Extension** الرسمية:

- [تثبيت من VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

توفر هذه الإضافة:

- **إكمال تلقائي** لمفاتيح الترجمة.
- **كشف الأخطاء في الوقت الفعلي** للترجمات المفقودة.
- **معاينات مضمنة** للمحتوى المترجم.
- **إجراءات سريعة** لإنشاء وتحديث الترجمات بسهولة.

![الضغط على F12 فوق useIntlayer في Home.tsx يفتح ملف المحتوى home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

لمزيد من التفاصيل حول كيفية استخدام الإضافة، راجع [توثيق إضافة Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md).

- [توثيق إضافة Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

### اذهب أبعد من ذلك

للمضي قدمًا، يمكنك تنفيذ [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) أو استخراج محتواك باستخدام [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات Analog؟">

يعتبر Analog إطار عمل متكامل (meta-framework) لـ Angular مبنيًا على Vite، لذا فهو يرث خيارات Angular ويضيف إليها خيارات Vite:

- **`@angular/localize`**: استخراج XLIFF مع build مترجم مستقل لكل لغة، وهو لا يتلاءم جيدًا مع router المعتمد على الملفات ولا مع العرض من الخادم.
- **`ngx-translate`** و**`Transloco`**: كتالوجات JSON في وقت التشغيل عبر خدمة، دون تكامل مع التوجيه أو العرض من جهة الخادم في Analog.
- **`Intlayer`**: الحل الأكثر تقدمًا. محتوى يُعلن في أي مكان من قاعدة الكود ([بجوار كل مكون أو بشكل مركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)) ويترجمه ملحق Vite في وقت البناء، بأنواع كاملة، مع تبديل اللغة في وقت التشغيل، وترجمة بالذكاء الاصطناعي، ومحرر مرئي و Intlayer Studio.

انظر [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) و[دليل Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_21.md) لواجهات API الخاصة بـ Angular.

- [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md)
- [تدويل Angular 22 - الدليل الكامل لترجمة تطبيقك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_with_angular_21.md)

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة Analog لدي؟">

أقل بكثير من الإعداد القائم على namespaces: لا تنزّل الصفحة أبدًا كتالوجًا لا تعرضه، والترميز المعروض من الخادم يحلّ محتواه على الخادم. في وقت البناء، يعيد ملحق Vite كتابة استدعاءات `useIntlayer` لاستيراد القواميس التي يستخدمها المكون فقط، ويحذف `build.purge: true` الحقول التي لا يقرأها الكود أبدًا. مع `importMode: 'dynamic'` تُحمَّل كل لغة على حدة، بما في ذلك [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md). راجع [تحسين الحزمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و[المقياس المرجعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من `ngx-translate` أو `Transloco` أو `@angular/localize` دون إعادة كتابة القوالب؟">

إلى حد كبير. اتبع [دليل الترحيل من ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md) أو [دليل الترحيل من Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/transloco.md) لنقل المحتوى. يمكنك أيضاً الترحيل بشكل تدريجي: تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على كتالوجات JSON الحالية لديك كمصدر للحقيقة وتُنشئ قواميس Intlayer منها، بحيث تبقى الطبقتان متزامنتين أثناء نقل القوالب واحداً تلو الآخر.

- [دليل الترحيل من ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/ngx-translate.md)
- [دليل الترحيل من Transloco](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/transloco.md)
- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات `/messages/{locale}/{namespace}.json` الخاصة بك كمصدر الحقيقة وتُنشئ قواميس Intlayer منها، في كلا الاتجاهين. وتقوم [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) بنفس الشيء لكتالوجات gettext، وتسمح لك [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) بتقسيم المحتوى حسب اللغة بدلاً من تجميع كل اللغات في ملف واحد.

- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفات المصدر الخاصة بك، ويسحب السلاسل النصية الموجهة للمستخدم ويكتب ملف `.content` بجانب كل منها، بحيث تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. راجع [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md).

- [أمر extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لأتمتة كاملة، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه في وقت البناء على ملفات JSX و TSX و Vue و Svelte، فيُنشئ القواميس عند كل تغيير دون مفاتيح تحتاج إلى صيانة يدوية. وهو يعتمد على التحليل الثابت، لذا تبقى السلاسل التي لا توجد إلا في وقت التشغيل خارج متناوله، ويحتاج إلى بعض التعليقات التوضيحية ليميّز النص الموجه للمستخدم عن منطق التطبيق.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى الذي يعلنه، واستخراج المحتوى من مكوّن، وتشغيل build وfill وtest وpush وpull من لوحة الأوامر أو من علامة تبويب Intlayer المخصصة.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: الإمكانات نفسها في أي محرر يدعم LSP، مع الانتقال إلى التعريف، والبحث عن كل المراجع، ومعاينة القيمة المترجمة عند التمرير، والإكمال التلقائي للمفاتيح والحقول، وتحذير عند عدم إعلان مفتاح في أي مكان. كما يتعرّف على استدعاءات `i18next` و`react-i18next` و`next-intl` و`use-intl`، ما يساعد أثناء الترحيل.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يتيح وثائق Intlayer وCLI لـ Cursor وVS Code وClaude Desktop وClaude Code وChatGPT، فيجيب المساعد من الوثائق الحالية بدلاً من التخمين، ويمكنه تشغيل أوامر مثل `intlayer fill` بنفسه.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و`intlayer-cli` و`intlayer-content`، إضافة إلى واحدة لكل إطار عمل، تعلّم الوكيل إعداد التوجيه وأنواع عقد المحتوى.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة، مع قواعد أخرى لمفاتيح القواميس الثابتة والمحتوى غير المستخدم.

</Question>
<Question title="هل أحتاج إلى بناء منفصل لكل لغة؟">

لا. هذا هو نموذج `@angular/localize`، حيث تُبنى وتُنشر حزمة لكل لغة. مع Intlayer يخدم build واحد جميع اللغات المعلنة. تُحدَّد اللغة في وقت التشغيل من ملف cookie المحفوظ أو من اللغة التي تمررها إلى `setLocale`. وعلى خادم التطوير في Vite، يقرأ proxy الخاص بـ Intlayer أيضًا عنوان URL وترويسة `Accept-Language`.

</Question>
<Question title="هل يدعم Intlayer إشارات Angular (signals) والمكونات المستقلة (standalone)؟">

نعم. يُعرض المحتوى عبر الإشارات (signals)، لذلك يُعاد عرض القالب عند تغيير اللغة دون إعادة تحميل الصفحة، ويُسجل المزود (provider) مثل أي مزود standalone آخر.

</Question>
<Question title="كيف أغير اللغة في وقت التشغيل؟">

تغطي الخطوة 7 ذلك. يوفر `useLocale` اللغة النشطة واللغات المعلنة ودالة لتعيين اللغة تحفظ الاختيار، بينما يعيد `getLocalizedUrl` كتابة المسار الحالي بحيث يبقى المستخدم على نفس المسار بعد التبديل.

</Question>
<Question title="هل يعمل مع العرض من جانب الخادم في Analog ومع Vite؟">

نعم. يقوم ملحق Vite `intlayer()` بترجمة المحتوى ومراقبته أثناء التطوير. لكي تأتي أول استجابة HTML باللغة الصحيحة، مرّر لغة المسار إلى `setLocale` أثناء العرض من الخادم: لكل عملية عرض حالة لغة خاصة بها. وتحلّ المسارات المعروضة مسبقًا محتواها في وقت البناء.

</Question>
<Question title="كيف أترجم التطبيق تلقائياً باستخدام الذكاء الاصطناعي؟">

قم بتشغيل `npx intlayer fill`. يملأ هذا الأمر الترجمات المفقودة باستخدام نموذج اللغة (LLM) الذي تختاره، مع مزودك ومفتاح API الخاص بك، ويقصر `--git-diff` التنفيذ على المحتوى الذي تغير في الفرع. انظر [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) و[تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Question>
<Question title="هل يدعم Intlayer صيغ الجمع والجنس والنصوص المنسقة؟">

نعم: [صيغ الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)، و[المحتوى القائم على الجنس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)، والشروط، و[الإدراجات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، و[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، و[المنسقات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md) للأرقام والتواريخ والعملات.

- [صيغ الجمع](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [المحتوى القائم على الجنس](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراجات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [المنسقات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md)

</Question>
<Question title="كيف أكتشف الترجمات المفقودة قبل النشر؟">

قم بتشغيل `npx intlayer test` في CI. يُفشل هذا الأمر البناء عندما يكون هناك محتوى مفقود في إحدى اللغات المعلنة. وتُبلغ [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md) عن نفس الأخطاء أثناء الكتابة. انظر [اختبار المحتوى الخاص بك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/testing.md).

- [إضافة VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)
- [اختبار المحتوى الخاص بك](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/testing.md)

</Question>
<Question title="كيف يمكن للمترجمين تحرير المحتوى دون لمس الكود؟">

من خلال [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، الذي يعمل على البنية التحتية الخاصة بك ويسمح لأي شخص بتحرير النصوص مباشرة على التطبيق قيد التشغيل، أو عبر [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، الذي يفصل المحتوى بحيث يمكن تغييره دون إعادة النشر.

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Question>
<Question title="هل Intlayer مجاني ومفتوح المصدر؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك الاستخدام التجاري. نظام Studio المستضاف هو خدمة مدفوعة اختيارية يمكن أيضاً [استضافتها ذاتياً](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [استضافتها ذاتياً](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
