---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "تدويل Storybook - الدليل الكامل لترجمة تطبيقك"
description: "إعداد Intlayer في Storybook: مزخرفات قصص متعددة اللغات وتبديل اللغة، بالمحتوى المُنمَّط نفسه الموجود في تطبيقك."
keywords:
  - تدويل
  - توثيق
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "استخدام قواعد المحتوى بدلًا من `contentDir` و`compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "تحديث استخدام واجهة برمجة تطبيقات useIntlayer في Solid للوصول المباشر إلى الخصائص"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer مع Storybook

## جدول المحتويات

<TOC/>

## لماذا تختار Intlayer مقارنة بالبدائل الأخرى؟

مقارنةً بـ `storybook-react-i18next` أو `i18next`، يأتي Intlayer بهذه التحسينات المدمجة:

<AccordionGroup>
<Accordion header="تغطية كاملة لـ Storybook">

**decorators متعددة اللغات للقصص**، و**تبديل اللغة**، وكل ما يلزم لتوسيع التدويل (i18n) عبر نظام تصميم كامل.

</Accordion>
<Accordion header="حجم الحزمة">

تحمّل الصفحات المحتوى الضروري فقط بدلاً من ملفات JSON ضخمة، مما يساعد على **تقليل حجم الـ bundle والصفحات**.

</Accordion>
<Accordion header="قابلية الصيانة">

المحتوى محدد النطاق لكل ميزة، مما **يسهّل صيانة** التطبيقات الكبيرة: انسخ مجلد ميزة أو احذفه دون مراجعة كامل الـ codebase الخاصة بالمحتوى. كما أن المحتوى **مكتوب الأنواع بالكامل**.

</Accordion>
<Accordion header="وكلاء الذكاء الاصطناعي (AI Agents)">

وضع المحتوى بجانب المكونات **يقلل السياق** الذي يحتاجه نموذج لغوي كبير (LLM). كما أن **CLI** لفحص الترجمات المفقودة، مع **LSP** و**MCP** و**agent skills**، تجعل تجربة التطوير (DX) أكثر سلاسة لوكلاء الذكاء الاصطناعي.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/mcp_server.md)
- [مهارات الوكلاء (Agent Skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/agent_skills.md)

</Accordion>
<Accordion header="الأتمتة وتكامل CI/CD">

ترجم داخل مسار CI/CD باستخدام نموذج LLM الذي تختاره، وبتكلفة مزود الذكاء الاصطناعي لديك. يقوم **المترجم (compiler)** بأتمتة استخراج المحتوى، ويساعد Intlayer Studio على **الترجمة في الخلفية**.

- [منصة ويب](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

</Accordion>
<Accordion header="الأداء الفائق">

قد تضر ملفات JSON الضخمة المرتبطة بالمكونات بالأداء وسرعة الاستجابة. يحسّن Intlayer تحميل المحتوى وقت البناء.

</Accordion>
<Accordion header="تمكين الفرق غير التقنية (Non-Developers)">

يتيح **محرر مرئي مستضاف ذاتيًا** و**Intlayer Studio** للمترجمين وكتّاب المحتوى وزملاء الفريق إدارة المحتوى متعدد اللغات معك في **الوقت الفعلي**. يمكن تخزين المحتوى محليًا و/أو عن بُعد.

- [المحرّر المرئي في Intlayer: عدّل المحتوى في سياقه](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/intlayer_studio.md)

![المحرر المرئي: نص محدد داخل التطبيق، مع قيمه بالإنجليزية والفرنسية والإسبانية في لوحة جانبية](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## لماذا تستخدم Intlayer مع Storybook؟

يُستخدم Storybook لتطوير مكونات واجهة المستخدم وتوثيقها بشكل معزول. مع Intlayer يمكنك:

- **معاينة كل لغة** داخل اللوحة من مبدل في شريط الأدوات.
- **اكتشاف الترجمات المفقودة** قبل الإنتاج.
- **توثيق المكونات متعددة اللغات** بمحتوى آمن الأنواع (type-safe) بدلاً من السلاسل الثابتة.

## الإعداد خطوة بخطوة

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="تثبيت التبعيات">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| الحزمة           | الدور                                                  |
| ---------------- | ------------------------------------------------------ |
| `intlayer`       | الأساس - التكوين، تجميع المحتوى، واجهة سطر الأوامر (CLI) |
| `react-intlayer` | روابط React - `IntlayerProvider` و `useIntlayer` hook  |
| `vite-intlayer`  | إضافة Vite - تراقب وتجمع ملفات إعلان المحتوى            |

</Step>
<Step number={2} title="إنشاء تكوين Intlayer">

أنشئ `intlayer.config.ts` في جذر مشروعك (أو حزمة نظام التصميم):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // أضف المزيد من اللغات حسب الحاجة
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // اختياري: البحث عن ملفات *.content.ts داخل ./src فقط
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> جميع الخيارات موجودة في مرجع التكوين.

- [مرجع التكوين](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)

</Step>
<Step number={3} title="إضافة إضافة Vite إلى Storybook">

وسّع تكوين Vite في Storybook بإضافة `intlayer()` عبر الـ hook ‏`viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …إضافات أخرى
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

تراقب `intlayer()` ملفات `*.content.ts` وتعيد بناء القواميس عند تغيرها.

</Step>
<Step number={4} title="إضافة `IntlayerProvider` ومبدل اللغة في شريط الأدوات">

في ملف `preview`، غلّف كل قصة بـ `IntlayerProvider` وأضف مبدل لغة إلى شريط الأدوات:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // تغليف كل قصة داخل IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // عرض مبدل اللغة في شريط أدوات Storybook
  globalTypes: {
    locale: {
      description: "اللغة النشطة",
      defaultValue: "en",
      toolbar: {
        title: "اللغة",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> يجب أن تتطابق قيم `locale` مع اللغات المعلنة في ملف `intlayer.config.ts` الخاص بك.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="تثبيت التبعيات">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="إنشاء تكوين Intlayer">

أنشئ ملف `intlayer.config.ts` في جذر مشروعك:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="تكوين Webpack لـ Storybook">

مع أداة بناء Webpack (مثل `@storybook/react-webpack5`)، أضف plugin الخاص بـ Intlayer عبر `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="إضافة `IntlayerProvider` ومبدل اللغة في شريط الأدوات">

أضف نفس الـ decorator ومتغير اللغة العام في `.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "اللغة النشطة",
      defaultValue: "en",
      toolbar: {
        title: "اللغة",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## إعلان المحتوى

أنشئ ملف `*.content.ts` بجانب كل مكون. يتعرف عليه Intlayer عند التجميع.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> بقية التنسيقات والميزات موجودة في توثيق إعلان المحتوى.

- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)

## استخدام `useIntlayer` في مكون

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      نسخ
    </button>
  );
};
```

تعيد `useIntlayer` قاموس لغة أقرب `IntlayerProvider`. تغيير اللغة في شريط الأدوات يعيد رندرة القصة بتلك الترجمة.

## كتابة القصص للمكونات المدوّلة

بعد إعداد الـ decorator، لا تحتاج القصص إلى أي تغيير. يحدد شريط الأدوات لغة اللوحة بأكملها:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** القصة الافتراضية - قم بتبديل اللغة في شريط الأدوات لمعاينة الترجمات. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** عرض الزر داخل كود برمجى، وهي حالة استخدام شائعة في الواقع. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> ترث القصص المتغير العام `locale` من شريط الأدوات، لذا يمكنك التحقق من كل لغة دون لمس كود القصص.

## اختبار الترجمات في القصص

استخدم وظائف `play` في Storybook للتحقق من النص المترجم المعروض للغة معينة:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // التأكد من أن الزر لديه اسم متاح غير فارغ
    await expect(button).toHaveAccessibleName();
    // التأكد من أن الزر غير معطل
    await expect(button).not.toBeDisabled();
    // التأكد من إمكانية الوصول عبر لوحة المفاتيح
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أعاين اللغات التي تُكتب من اليمين إلى اليسار مثل العربية في Storybook؟">

أضف اللغة إلى `intlayer.config.ts` وإلى `items` في شريط الأدوات، ثم اضبط اتجاه النص في الـ decorator عبر `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="لماذا لا تظهر ترجماتي في Storybook؟">

تأكد من إضافة plugin الخاص بـ Intlayer في `viteFinal` أو `webpackFinal`. ثم تأكد من أن ملفات `*.content.*` تطابق نمط `content` في `intlayer.config.ts` (`/src/**` في هذا الدليل)، وأن كل قيمة في شريط الأدوات لغة مصرَّح بها. تحتاج القصص أيضًا إلى decorator الخاص بـ `IntlayerProvider`.

</Question>

<Question title="هل يمكنني مشاركة المحتوى المترجم بين تطبيقي وStorybook الخاص بنظام التصميم؟">

نعم. يحتفظ كل مكوّن بمحتواه في ملف `.content.ts` بجواره، ويقرؤه Storybook بالـ hook نفسه `useIntlayer` المستخدم في التطبيق. لا تحتاج القصص إلى نسخة من الترجمات: يمرر شريط الأدوات اللغة إلى `IntlayerProvider`، ويعيد المكوّن تصيير النص المطابق. في monorepo، ضع `intlayer.config.ts` في حزمة نظام التصميم.

</Question>

</FAQ>

## موارد إضافية

- [مرجع تكوين Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/configuration.md)
- [توثيق إعلان المحتوى](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/content_file.md)
- [توثيق Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/cli/index.md)
- [توثيق Storybook](https://storybook.js.org/docs)
