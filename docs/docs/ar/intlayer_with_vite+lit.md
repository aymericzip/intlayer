---
createdAt: 2026-03-23
updatedAt: 2026-12-23
priority: 9
title: "تدويل Vite + Lit - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في تطبيق Vite وLit: مكوّنات ويب مترجمة عبر متحكّم تفاعلي، ومبدّل لغة، ومحتوى مُنمَّط."
keywords:
  - تدويل
  - توثيق
  - Intlayer
  - Vite
  - Lit
  - مكونات الويب
  - جافا سكريبت
slugs:
  - doc
  - environment
  - vite-and-lit
applicationTemplate: https://github.com/aymericzip/intlayer-vite-lit-template
applicationShowcase: https://vite-lit.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "قراءة المحتوى باستخدام `useIntlayer(key).observe(this)`. استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "استخدام `localize` للروابط والتنقل حسب اللغة"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 8.4.10
    date: 2026-03-23
    changes: "التاريخ الأولي"
author: aymericzip
---

# ترجمة موقع الويب الخاص بك المبني بـ Vite و Lit باستخدام Intlayer

<Tabs defaultTab="code">
  <Tab label="كود" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-vite-lit-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="تجربة" value="demo">

<iframe
  src="https://vite-lit.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="تجربة - intlayer-vite-lit-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

ما يقدمه Intlayer بشكل مختلف عن `lit-localize` أو `i18next`:

<AccordionGroup>
<Accordion header="تغطية كاملة مضاءة">

**محتوى محدد النطاق لكل Web Component**، و**دعم TypeScript**، وكل ما تحتاجه لتوسيع التدويل (i18n) في تطبيق Lit.

</Accordion>
<Accordion header="حجم الحزمة">

تحمّل الصفحة المحتوى الذي تستخدمه مكوّناتها فقط، لا ملف JSON كاملاً.

</Accordion>
<Accordion header="قابلية الصيانة">

تحتفظ كل ميزة بمحتواها في مجلدها. انسخ المجلد أو احذفه، وتتبعه الترجمات. والمحتوى له أنواع، فيظهر المفتاح الخاطئ كخطأ في النوع.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

يجد وكيلك المكوّن ونصه جنبًا إلى جنب، فيحتاج إلى سياق أقل. ويفحص CLI الترجمات الناقصة، وتمنح هذه الأدوات الوكيل الوثائق والأوامر:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

يترجم `intlayer fill` المحتوى الناقص، حتى في CI/CD، بنموذج LLM الذي تختاره: لا تدفع إلا لمزوّد الذكاء الاصطناعي لديك. ويستخرج المصرّف (compiler) نص مكوّناتك، ويترجم Intlayer Studio في الخلفية:

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد تُبطئ ملفات JSON الكبيرة المرتبطة بالمكوّنات التحميل وإعادة العرض. يجهّز Intlayer المحتوى وقت البناء.

</Accordion>
<Accordion header="تمكين الفرق غير التقنية (Non-Developers)">

يعدّل المترجمون وكتّاب المحتوى النص في المحرر المرئي، الذي يمكنك استضافته بنفسك، أو في Intlayer Studio. ويمكن تخزين المحتوى في مستودعك أو عن بُعد أو في كليهما.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
</AccordionGroup>

انظر إلى [نموذج التطبيق](https://github.com/aymericzip/intlayer-vite-lit-template) على GitHub.

## دليل خطوة بخطوة لإعداد Intlayer في تطبيق Vite و Lit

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
npm install intlayer lit-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer lit-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer lit-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer lit-intlayer
bun add vite-intlayer --dev
```

- **intlayer**
  الحزمة الأساسية التي توفر أدوات التدويل لإدارة التكوين، الترجمة، [إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)، التحويل البرمجي، و[أوامر CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

  الحزمة الأساسية التي توفر أدوات التدويل لإدارة التكوين والترجمة و[إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md) والتحويل وتصريف [أوامر CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md).

- **lit-intlayer**
  تدمج Intlayer مع Lit: يسجل `useIntlayer(key).observe(this)` و`useLocale(this)` متحكمًا من نوع `ReactiveController`، فيعاد رندر عناصر LitElement عند تغير اللغة.

- **vite-intlayer**
  تتضمن ملحق Vite لدمج Intlayer مع [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production)، بالإضافة إلى برمجية وسيطة لاكتشاف اللغة المفضلة للمستخدم، وإدارة ملفات تعريف الارتباط، ومعالجة إعادة توجيه عناوين URL.

</Step>
<Step number={3} title="تكوين مشروعك">

### البنية

توفر `lit-intlayer` متحكمات تفاعلية لإدارة الترجمات داخل Web Components. توجد إعلانات المحتوى في `src/` بجانب العناصر.

```bash
.
├── src
│   ├── app.content.ts
│   ├── index.css
│   ├── locale-switcher.ts
│   ├── main.ts
│   └── my-element.ts                 # Main Lit element
├── index.html
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### التكوين

قم بإنشاء ملف تكوين لتهيئة لغات تطبيقك:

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

> من خلال ملف التكوين هذا، يمكنك إعداد عناوين URL الموطنة، وإعادة توجيه البرمجيات الوسيطة، وأسماء ملفات تعريف الارتباط، وموقع وامتداد إعلانات المحتوى الخاصة بك، وتعطيل سجلات Intlayer في وحدة التحكم، والمزيد. للحصول على قائمة كاملة بالمعلمات المتاحة، ارجع إلى [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [توثيق التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={4} title="دمج Intlayer في تكوين Vite الخاص بك">

أضف ملحق intlayer إلى التكوين الخاص بك.

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> يستخدم ملحق Vite `intlayer()` لدمج Intlayer مع Vite. يضمن بناء ملفات إعلان المحتوى ومراقبتها في وضع التطوير. يحدد متغيرات بيئة Intlayer داخل تطبيق Vite. بالإضافة إلى ذلك، فإنه يوفر أسماء مستعارة لتحسين الأداء.

</Step>
<Step number={5} title="تشغيل Intlayer في نقطة الإدخال الخاصة بك">

استدعِ `installIntlayer()` **قبل** تسجيل عناصرك المخصصة، لتكون اللغة جاهزة عند اتصال العنصر الأول. تُنفذ عمليات الاستيراد الثابتة أولًا، ولهذا نستخدم `await import()`.

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "lit-intlayer";

// يجب استدعاؤه قبل توصيل أي عنصر LitElement بـ DOM.
installIntlayer();

// استيراد وتسجيل العناصر المخصصة الخاصة بك.
await import("./my-element.js");
```

لضبط خيارات أو مكونات مخصصة لمحتوى `md()` (Markdown)، ثبّت أيضًا عارض markdown:

```typescript fileName="src/main.ts" codeFormat="typescript"
import { installIntlayer } from "lit-intlayer";
import { installIntlayerMarkdown } from "lit-intlayer/markdown";

installIntlayer();
installIntlayerMarkdown();

await import("./my-element.js");
```

</Step>
<Step number={6} title="إعلان المحتوى الخاص بك">

قم بإنشاء وإدارة إعلانات المحتوى الخاصة بك لتخزين الترجمات:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "Vite + Lit",

    viteLogo: t({
      en: "Vite logo",
      fr: "Logo Vite",
      es: "Logo Vite",
    }),
    litLogo: t({
      en: "Lit logo",
      fr: "Logo Lit",
      es: "Logo Lit",
    }),

    count: insert(
      t({
        en: "count is {{count}}",
        fr: "le compte est {{count}}",
        es: "el recuento es {{count}}",
      })
    ),

    readTheDocs: t({
      en: "Click on the Vite and Lit logos to learn more",
      fr: "Cliquez sur les logos Vite et Lit pour en savoir plus",
      es: "Haga clic en los logotipos de Vite y Lit para obtener más información",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "Vite + Lit",
    "viteLogo": {
      "$t": {
        "en": "Vite logo",
        "fr": "Logo Vite",
        "es": "Logo Vite"
      }
    },
    "litLogo": {
      "$t": {
        "en": "Lit logo",
        "fr": "Logo Lit",
        "es": "Logo Lit"
      }
    },
    "count": {
      "$insert": {
        "$t": {
          "en": "count is {{count}}",
          "fr": "le compte est {{count}}",
          "es": "el recuento es {{count}}"
        }
      }
    },
    "readTheDocs": {
      "$t": {
        "en": "Click on the Vite and Lit logos to learn more",
        "fr": "Cliquez sur les logos Vite et Lit pour en savoir plus",
        "es": "Haga clic en los logotipos de Vite y Lit para obtener más información"
      }
    }
  }
}
```

> يمكن تعريف إعلانات المحتوى في أي مكان في تطبيقك: تُقرأ كل ملفات `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` في المشروع. لتقييد أماكن البحث عنها، استخدم [قواعد المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/content_rules.md).
>
> لمزيد من التفاصيل، راجع [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md).

- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

</Step>
<Step number={7} title="استخدام Intlayer في LitElement الخاص بك">

استدعِ `useIntlayer` داخل `LitElement` واربط به `.observe(this)`: يسجل ذلك `ReactiveController` يعيد رندر العنصر عند كل تغيير للغة.

```typescript fileName="src/my-element.ts" codeFormat="typescript"
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { useIntlayer } from "lit-intlayer";

@customElement("my-element")
export class MyElement extends LitElement {
  @property({ type: Number })
  count = 0;

  // يقوم useIntlayer بتسجيل نفسه كـ ReactiveController.
  // يتم إعادة صيرورة العنصر تلقائيًا عند تغيير اللغة.
  private content = useIntlayer("app").observe(this);

  override render() {
    const { content } = this;

    return html`
      <h1>${content.title}</h1>

      <img src="/vite.svg" alt=${content.viteLogo.value} />
      <img src="/lit.svg" alt=${content.litLogo.value} />

      <button @click=${() => this.count++}>
        ${content.count({ count: this.count })}
      </button>

      <p>${content.readTheDocs}</p>
    `;
  }
}
```

> في سمة HTML أصلية (مثل `alt` أو `aria-label` أو `title`)، تعطيك أي من هذه الصيغ النص المترجم:
>
> ```typescript
> html`<img alt=${content.viteLogo.value} />`;
> html`<img alt=${content.viteLogo.toString()} />`;
> html`<img alt=${String(content.viteLogo)} />`;
> ```

</Step>
<Step number={8} title="تغيير لغة المحتوى الخاص بك" isOptional={true}>

لتغيير لغة المحتوى الخاص بك، استخدم أسلوب `setLocale` الذي يوفره متحكم `useLocale`.

```typescript fileName="src/locale-switcher.ts" codeFormat="typescript"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { getLocaleName } from "intlayer";
import { useLocale } from "lit-intlayer";

@customElement("locale-switcher")
export class LocaleSwitcher extends LitElement {
  private locale = useLocale(this);

  private _onChange(e: Event) {
    const select = e.target as HTMLSelectElement;
    this.locale.setLocale(select.value as any);
  }

  override render() {
    return html`
      <select @change=${this._onChange}>
        ${this.locale.availableLocales.map(
          (loc) => html`
            <option value=${loc} ?selected=${loc === this.locale.locale}>
              ${getLocaleName(loc)}
            </option>
          `
        )}
      </select>
    `;
  }
}
```

</Step>
<Step number={9} title="عرض محتوى Markdown و HTML" isOptional={true}>

يدعم Intlayer إعلانات محتوى `md()` و `html()`. في Lit، يتم حقن المخرجات المجمعة كـ HTML خام عبر توجيه `unsafeHTML`.

```typescript fileName="src/app.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { md, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    // ...
    editNote: md(
      t({
        en: "Edit `src/my-element.ts` and save to test **HMR**",
        fr: "Modifiez `src/my-element.ts` et enregistrez pour tester **HMR**",
        es: "Edite `src/my-element.ts` y guarde para probar **HMR**",
      })
    ),
  },
} satisfies Dictionary;

export default appContent;
```

قم بعرض HTML المجمع في عنصرك:

```typescript fileName="src/my-element.ts" codeFormat="typescript"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { useIntlayer } from "lit-intlayer";
import { compileMarkdown } from "lit-intlayer/markdown";

@customElement("my-element")
export class MyElement extends LitElement {
  private content = useIntlayer("app").observe(this);

  override render() {
    return html`
      <div class="edit-note">
        ${unsafeHTML(compileMarkdown(String(this.content.editNote)))}
      </div>
    `;
  }
}
```

> [!TIP]
> يعيد `String(content.editNote)` نص Markdown الخام. مرره إلى `compileMarkdown` للحصول على نص HTML لتوجيه `unsafeHTML` في Lit. كما أن `${content.editNote}` وحده يعرض HTML.

</Step>
<Step number={10} title="إضافة توجيه محلي (Routing) إلى تطبيقك" isOptional={true}>

للحصول على مسار لكل لغة (مفيد لـ SEO)، ادمج موجهًا من جانب العميل مع أدوات `localeMap` / `localeFlatMap` من Intlayer وإضافة Vite `intlayerProxy` التي تكتشف اللغة من جانب الخادم.

أولاً، أضف `intlayerProxy` إلى تكوين Vite الخاص بك:

> لاحظ أنه لاستخدام `intlayerProxy` في الإنتاج، تحتاج إلى نقل `vite-intlayer` من `devDependencies` إلى `dependencies`.

> منذ Intlayer v9 أصبح `intlayerProxy()` مضمنًا في إضافة `intlayer()` ومفعّلًا افتراضيًا. عند ترك `routing.enableProxy` دون تعيين (الوضع التلقائي)، لا تعيد خوادم التطوير والمعاينة التوجيه بناءً على اللغة المخزنة. تسجيل الـ proxy بشكل منفصل اختياري: ما زال متاحًا للتوافق مع الإصدارات السابقة وللتحكم في ترتيب الإضافات. اضبط `routing.enableProxy: false` لإيقافه. انظر [ملاحظات إصدار v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v9.md).

- [ملاحظات إصدار v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/releases/v9.md)

```typescript {3,7} fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer(), intlayerProxy()],
});
```

</Step>
<Step number={11} title="تغيير عنوان URL عند تغيير اللغة" isOptional={true}>

لتحديث عنوان URL للمتصفح عند تغيير اللغة، استخدم `useRewriteURL` بجانب مبدل اللغة. تطبّق هذه الدالة قواعد `routing.rewrite` لديك، لذا لا تفعل شيئًا بدونها.

```typescript fileName="src/locale-switcher.ts" codeFormat="typescript"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { getLocaleName } from "intlayer";
import { useLocale, useRewriteURL } from "lit-intlayer";

@customElement("locale-switcher")
export class LocaleSwitcher extends LitElement {
  private locale = useLocale(this);

  // يعيد كتابة عنوان URL الحالي تلقائيًا عند تغيير اللغة.
  private _rewriteURL = useRewriteURL(this);

  private _onChange(e: Event) {
    const select = e.target as HTMLSelectElement;
    this.locale.setLocale(select.value as any);
  }

  override render() {
    return html`
      <select @change=${this._onChange}>
        ${this.locale.availableLocales.map(
          (loc) => html`
            <option value=${loc} ?selected=${loc === this.locale.locale}>
              ${getLocaleName(loc)}
            </option>
          `
        )}
      </select>
    `;
  }
}
```

</Step>
<Step number={12} title="تبديل سمات اللغة والاتجاه في HTML" isOptional={true}>

قم بتحديث سمات `lang` و `dir` لعلامة `<html>` لتتوافق مع اللغة الحالية من أجل إمكانية الوصول و SEO.

```typescript fileName="src/my-element.ts" codeFormat="typescript"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "lit-intlayer";

@customElement("my-element")
export class MyElement extends LitElement {
  private locale = useLocale(this);

  // يُنفذ عند أول رندر وبعد كل تغيير للغة
  override updated() {
    document.documentElement.lang = this.locale.locale;
    document.documentElement.dir = getHTMLTextDir(this.locale.locale);
  }

  override render() {
    return html`<!-- محتواك -->`;
  }
}
```

</Step>
<Step number={13} title="استخراج محتوى مكوناتك" isOptional={true}>

تحويل آلاف الملفات الموجودة يدويًا يستغرق وقتًا.

يحوّل [المترجم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) / [المستخرج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) في Intlayer مكوّناتك ويستخرج محتواها.

- [مجمع (compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)
- [مستخرج (extractor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

لإعداده، يمكنك إضافة قسم `compiler` في ملف `intlayer.config.ts` الخاص بك:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... بقية التكوين الخاص بك
  compiler: {
    /**
     * يشير إلى ما إذا كان يجب تمكين المجمع.
     */
    enabled: true,

    /**
     * يشير إلى ما إذا كان يجب حفظ المكونات بعد تحويلها.
     * بهذه الطريقة، يمكن تشغيل المجمع مرة واحدة فقط لتحويل التطبيق، ثم يمكن إزالته.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='أمر Extract'>

قم بتشغيل المستخرج لتحويل مكوناتك واستخراج المحتوى

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='مترجم Babel'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

قم بتحديث `vite.config.ts` الخاص بك لتضمين ملحق `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

قم ببناء تطبيقك لتحويل مكوناتك واستخراج المحتوى

```bash packageManager="npm"
npm run build # أو npm run dev
```

```bash packageManager="pnpm"
pnpm run build # أو pnpm run dev
```

```bash packageManager="yarn"
yarn build # أو yarn dev
```

```bash packageManager="bun"
bun run build # أو bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={14} title="الروابط الدولية" isOptional={true}>

داخل العنصر، يقود `<a href="/about">` القرّاء الفرنسيين إلى الصفحة الإنجليزية. في `render()`، وطّن روابطك باستخدام `localizeHref` ولغة المتحكم `useLocale`:

```typescript fileName="src/app-nav.ts"
import { localizeHref } from "intlayer";
import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { useLocale } from "lit-intlayer";

@customElement("app-nav")
export class AppNav extends LitElement {
  private locale = useLocale(this);

  override render() {
    return html`
      <a href=${localizeHref("/about", this.locale.locale)}>About</a>
    `;
  }
}
```

تبقى الروابط الخارجية والمسارات النسبية (`#faq`، `../`) والملفات (`/logo.png`) كما هي.

<Tabs group="localized-link">
  <Tab label="مكوّن" value="component">

ومن الكود، وطّن الوجهة بالطريقة نفسها. مع الدالة أدناه، ينتقل `navigate("/about")` إلى `/fr/about`:

```typescript fileName="src/navigate.ts"
import { localizeHref } from "intlayer";
import { getIntlayerClient } from "lit-intlayer";

export const navigate = (path: string) =>
  window.location.assign(localizeHref(path, getIntlayerClient().locale));
```

  </Tab>
  <Tab label="localize()" value="localize">

غلّف دالة التنقل الخاصة بك بـ `localize`: ينتقل `navigate("/about")` إلى `/fr/about`.

```typescript fileName="src/navigate.ts"
import { localize } from "lit-intlayer/navigation";

export const navigate = localize((path: string) =>
  window.location.assign(path)
);
```

- مرّر `locale` للانتقال إلى لغة أخرى: ينتقل `localize(navigate, { locale: "es" })("/about")` إلى `/es/about`.

  </Tab>

</Tabs>

</Step>

</Steps>

### (اختياري) خريطة الموقع و robots.txt (توليد وقت البناء)

يوفّر Intlayer الدالتين `generateSitemap` و`getMultilingualUrls` لتنسيق مخرجات جاهزة للزحّافات (`sitemap.xml` متعدد اللغات و`robots.txt`) وكتابتها تلقائياً إلى `public/`. عادةً تشغّل سكربت Node صغير **قبل** Vite (مثلاً خطافات npm `predev` / `prebuild`).

#### خريطة الموقع

يولّد مولّد خرائط المواقع إعدادات اللغات ويضيف البيانات الوصفية المناسبة.

> تدعم الخريطة مساحة الاسم `xhtml:link` (hreflang). بدلاً من قائمة عناوين مسطحة، يربط Intlayer بين جميع النسخ اللغوية لكل صفحة في الاتجاهين (مثل `/about` و`/fr/about` أو `/about?locale=fr` وفقًا لوضع التوجيه).

#### Robots.txt

استخدم `getMultilingualUrls` لتشمل قواعد `Disallow` كل المتغيرات المحلية للمسارات الحساسة.

#### 1. أضف `generate-seo.mjs` في جذر المشروع

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = (process.env.SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: SITE_URL,
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);

console.log("SEO files generated successfully.");
```

يجب تثبيت حزمة `intlayer`. عيّن `SITE_URL` في بيئة الإنتاج (مثلاً في CI).

> يُفضّل `generate-seo.mjs` لـ ESM في Node. إن استخدمت `generate-seo.js` ففعّل `"type": "module"` في `package.json` أو ESM بطريقة أخرى.

#### 2. شغّل السكربت قبل Vite

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

عدّل الأوامر إن كنت تستخدم pnpm أو yarn. يمكن استدعاء السكربت من CI أيضاً.

### تكوين TypeScript

أدرج الأنواع المولّدة للحصول على الإكمال التلقائي وأخطاء الأنواع في محتواك. يقوم `intlayer init` بذلك نيابة عنك:

```json5 fileName="tsconfig.json"
{
  "compilerOptions": {
    // ...
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
  },
  "include": ["src", ".intlayer/**/*.ts"],
}
```

> يتطلب Lit تفعيل `experimentalDecorators` و `useDefineForClassFields: false` لدعم المزخرفات (decorators).

![خطأ في الترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### تكوين Git

يُولَّد مجلد `.intlayer` من ملفات المحتوى لديك، فأبقه خارج Git. يقوم `intlayer init` بذلك نيابة عنك:

```bash
# تجاهل الملفات التي تم إنشاؤها بواسطة Intlayer
.intlayer
```

### إضافة VS Code

لتحسين تجربة التطوير الخاصة بك مع Intlayer، يمكنك تثبيت **إضافة Intlayer VS Code الرسمية**.

- [التثبيت من VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

توفر هذه الإضافة:

- **الإكمال التلقائي** لمفاتيح الترجمة.
- **اكتشاف الأخطاء في الوقت الفعلي** للترجمات المفقودة.
- **معاينات مضمنة** للمحتوى المترجم.
- **إجراءات سريعة** لإنشاء وتحديث الترجمات بسهولة.

![الضغط على F12 فوق useIntlayer في Home.tsx يفتح ملف المحتوى home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

لمزيد من التفاصيل حول كيفية استخدام الإضافة، ارجع إلى [توثيق إضافة Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md).

- [توثيق إضافة Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)

### اذهب أبعد من ذلك

للذهاب أبعد من ذلك، يمكنك تنفيذ [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md) أو إضفاء طابع خارجي على محتواك باستخدام [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md).

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [المحرر المرئي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

## الأسئلة الشائعة

<FAQ>

<Question title="ما هي الحلول المختلفة المتاحة لتدويل تطبيقات Vite و Lit؟">

لا يفرض Vite أي رأي بشأن تدويل التطبيقات (i18n)، لذا يعود الخيار لمنظومة Lit:

- **`@lit/localize`**: الخيار الرسمي، يعتمد على استخراج XLIFF وحزمة مُصرّفة لكل لغة، لذا يتطلب تبديل اللغة أثناء التشغيل وضع runtime.
- **قاموس مكتوب يدويًا** يُستورد في كل عنصر: بلا تبعيات ولا أنواع ولا أدوات.
- **`Intlayer`**: الحل الأكثر تقدمًا. يُعلن المحتوى في أي مكان من قاعدة الكود ([بجانب كل مكون أو بشكل مركزي](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ar/per-component_vs_centralized_i18n.md)) ويصرّفه مكون Vite الإضافي وقت البناء، بأنواع كاملة، مع ترجمة بالذكاء الاصطناعي ومحرر مرئي وIntlayer Studio.

الميزة الخاصة بـ Vite أن الترجمات تُحلّ ويُزال غير المستخدم منها (tree shaking) وقت البناء بدلاً من جلبها كملفات JSON وقت التشغيل، فلا تحمل الصفحة إلا المدخلات التي تعرضها. انظر [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md) و[قياس الأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [لماذا Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/interest_of_intlayer.md)
- [اختبار أداء مكتبات i18n: الحزمة والأداء](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="كم يضيف i18n إلى حجم حزمة Lit لدي؟">

أقل بكثير من الحلول القائمة على فضاءات الأسماء، لأن الصفحة لا تُحمل أبدًا كتالوجًا لا تعرضه. يستبدل مترجم وقت البناء استدعاءات `useIntlayer` بإدخالات القاموس الدقيقة التي يستخدمها المكون، وتفصل [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md) الباقي حسب اللغة. انظر [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md) و [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md).

- [القواميس الديناميكية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dynamic_dictionaries/index.md)
- [تحسين الحزم](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/bundle_optimization.md)
- [المقارنة المعيارية](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/benchmark/index.md)

</Question>
<Question title="هل يمكنني الترحيل من @lit/localize دون إعادة كتابة المكونات؟">

إلى حد كبير نعم. اتبع [نظرة عامة على محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md) لنقل المحتوى. يمكنك أيضًا الترحيل تدريجيًا: تُبقي [إضافة sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات JSON الحالية مصدرًا للحقيقة وتولد منها قواميس Intlayer، فتظل الطبقتان متزامنتين بينما تنقل العناصر واحدًا تلو الآخر.

- [نظرة عامة على محولات التوافق](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compat/index.md)
- [إضافة Sync JSON: احتفظ بملفات JSON للترجمة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)

</Question>
<Question title="هل يمكنني الاحتفاظ بملفات الترجمة JSON الموجودة لدي؟">

نعم. تحافظ [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md) على ملفات `/messages/{locale}/{namespace}.json` الخاصة بك كمصدر الحقيقة وتُنشئ قواميس Intlayer منها، في كلا الاتجاهين. وتقوم [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md) بنفس الشيء لكتالوجات gettext، وتسمح لك [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md) بتقسيم المحتوى حسب اللغة بدلاً من تجميع كل اللغات في ملف واحد.

- [مكونة مزامنة JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-json.md)
- [مكونة مزامنة PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/plugins/sync-po.md)
- [الملفات المقسمة حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/per_locale_file.md)

</Question>
<Question title="هل يجب أن أنقل المحتوى الخاص بي مفتاحًا تلو الآخر؟">

لا. قم بتشغيل `npx intlayer extract` وسيقرأ Intlayer ملفاتك، ويسحب السلاسل النصية الموجهة للمستخدم، ويكتب ملف `.content` بجانب كل منها، حتى تراجع diff بدلاً من نسخ السلاسل إلى كتالوج يدويًا. وتوضح الخطوة 13 من هذا الدليل ذلك.

للحصول على مسار مؤتمت بالكامل، يقوم [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md) بالشيء نفسه وقت البناء: يمسح شيفرة JSX وTSX وVue وSvelte عند كل تغيير، ويولّد القواميس ويبقيها متزامنة عبر hot module replacement، فلا تبقى أي مفاتيح تديرها يدويًا.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/compiler.md)

من المفيد معرفة قيدين قبل تشغيل المترجم. إنه يعمل عن طريق التحليل الثابت، وبالتالي فإن السلاسل النصية التي تظهر فقط أثناء التشغيل، مثل رموز أخطاء API أو حقول CMS، تظل بعيدة عن متناوله. ويجب عليه تمييز النص الموجه للمستخدم عن منطق التطبيق مثل `className="active"` أو رموز الحالة، الأمر الذي يتطلب بعض التدوينات في قواعد الأكواد الكبيرة. أمر [extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md) يتجنب كلاهما من خلال إبقائك في مسار التحكم.

- [أمر الاستخراج](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/extract.md)

</Question>
<Question title="ما هي أدوات المحررات والوكلاء الذكيين المتاحة؟">

خمس أدوات، كلها اختيارية:

- **[امتداد VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/vs_code_extension.md)**: الانتقال من مفتاح `useIntlayer` إلى ملف المحتوى الذي يعلنه، واستخراج المحتوى من مكوّن، وتشغيل build وfill وtest وpush وpull من لوحة الأوامر أو من علامة تبويب Intlayer المخصصة.
- **[خادم LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)**: الإمكانات نفسها في أي محرر يدعم LSP، مع الانتقال إلى التعريف، والبحث عن كل المراجع، ومعاينة القيمة المترجمة عند التمرير، والإكمال التلقائي للمفاتيح والحقول، وتحذير عند عدم إعلان مفتاح في أي مكان. كما يتعرّف على استدعاءات `i18next` و`react-i18next` و`next-intl` و`use-intl`، ما يساعد أثناء الترحيل.
- **[خادم MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)**: يتيح وثائق Intlayer وCLI لـ Cursor وVS Code وClaude Desktop وClaude Code وChatGPT، فيجيب المساعد من الوثائق الحالية بدلاً من التخمين، ويمكنه تشغيل أوامر مثل `intlayer fill` بنفسه.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)**: مهارات مخصصة مثل `intlayer-config` و`intlayer-cli` و`intlayer-content`، إضافة إلى واحدة لكل إطار عمل، تعلّم الوكيل إعداد التوجيه وأنواع عقد المحتوى.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/eslint.md)**: قاعدة `no-raw-text` ترصد النصوص المكتوبة مباشرة، مع قواعد أخرى لمفاتيح القواميس الثابتة والمحتوى غير المستخدم.

</Question>
<Question title="كيف أستخدم المحتوى المترجم داخل مكون Lit؟">

اقرأ المحتوى داخل طريقة `render` في `LitElement` عبر ربط Intlayer، كما توضح الخطوة 7. يؤدي تغيير اللغة إلى تحديث العناصر التي تقرؤه، لذا لا يتطلب تبديل اللغة إعادة تحميل الصفحة ولا إرسال حزمة ثانية.

</Question>
<Question title="هل يعمل Intlayer مع خادم تطوير Vite و HMR؟">

نعم. تراقب إضافة Vite `intlayer()` ملفات `.content.ts` وتعيد بناء القواميس المتأثرة عند الحفظ، فتظهر التعديلات دون إعادة تشغيل خادم التطوير، ويُعاد توليد الأنواع في الوقت نفسه ليبقى الإكمال التلقائي متزامنًا.

</Question>
<Question title="كيف أقوم بإعداد التوجيه المترجم؟">

تغطي الخطوتان 10 و11 المسارات المترجمة وإعادة كتابة عنوان URL عند تغير اللغة. يحدد `routing.mode` نظام العناوين: `"prefix-no-default"` (الافتراضي، `/about` و`/fr/about`)، أو `"prefix-all"`، أو `"no-prefix"` (تُحدَّد اللغة من cookie أو header أو domain)، أو `"search-params"` (`/about?locale=fr`). انظر [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md).

- [مرجع الإعدادات](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Question>
<Question title="كيف أدعم اللغات التي تكتب من اليمين إلى اليسار مثل العربية أو العبرية؟">

تُرجع الدالة `getHTMLTextDir` القيمة `ltr` أو `rtl` أو `auto` لأي لغة معينة، مما يتيح لك ربط `lang` و `dir` على العنصر الجذري من اللغة النشطة وترك خصائص CSS المنطقية تتعامل مع الباقي.

</Question>
<Question title="كيف أدير البيانات الوصفية لـ SEO في تطبيق Vite المعروض من جانب العميل؟">

اضبط `lang` و`dir` على عنصر `html` حسب اللغة النشطة، وأصدر بدائل `hreflang` لكل لغة معلنة عبر `getMultilingualUrls`، بما فيها `x-default`. للصفحات التي يجب أن تُزحف بموثوقية، فضّل إعدادًا بتقديم مسبق أو من جهة الخادم.

</Question>
<Question title="كيف أترجم التطبيق تلقائياً باستخدام الذكاء الاصطناعي؟">

قم بتشغيل `npx intlayer fill`. يملأ هذا الأمر الترجمات المفقودة باستخدام نموذج اللغة الذي تختاره مع مزودك ومفتاح API الخاص بك، ويحد `--git-diff` العملية على الملفات المعدلة. انظر [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md) و [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md).

- [أمر fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/fill.md)
- [تكامل CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/CI_CD.md)

</Question>
<Question title="هل يدعم Intlayer صيغ الجمع والجنس والنصوص المنسقة؟">

نعم: [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)، [المحتوى القائم على النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)، الشروط، [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)، [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)، والمنسقات للأرقام والتواريخ والعملات.

- [صيغ الجمع (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/plurial.md)
- [المحتوى القائم على النوع الاجتماعي](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/gender.md)
- [الإدراجات (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md)
- [المنسّقات: الأرقام والتواريخ والعملات حسب اللغة](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/formatters.md)

</Question>
<Question title="كيف يمكن للمترجمين تحرير المحتوى دون لمس الكود؟">

من خلال [المحرر المرئي (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)، الذي يسمح لأي شخص بتحرير النصوص مباشرة على التطبيق قيد التشغيل، أو عبر [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)، الذي يفصل المحتوى ليتم تحديثه دون الحاجة لإعادة نشر الكود.

- [المحرر المرئي (visual editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Question>
<Question title="هل Intlayer مجاني ومفتوح المصدر؟">

نعم، بموجب ترخيص Apache 2.0، بما في ذلك الاستخدام التجاري. الـ Studio السحابي المستضاف هو خدمة مدفوعة اختيارية يمكن أيضًا [استضافتها ذاتيًا (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md).

- [استضافتها ذاتيًا (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/self_hosting.md)

</Question>

</FAQ>
