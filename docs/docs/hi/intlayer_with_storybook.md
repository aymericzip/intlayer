---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "Storybook में Intlayer सेट करें: बहुभाषी स्टोरी डेकोरेटर और लोकेल बदलना, आपके ऐप वाले ही टाइप्ड कंटेंट के साथ।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - प्रलेखन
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
    changes: "`contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Storybook के साथ Intlayer

## विषय सूची

<TOC/>

## विकल्पों पर इन्टलेयर क्यों?

`storybook-react-i18next` या `i18next` की तुलना में, Intlayer में ये अनुकूलन पहले से शामिल हैं:

<AccordionGroup>
<Accordion header="पूर्ण स्टोरीबुक कवरेज">

**बहुभाषी स्टोरी डेकोरेटर**, **लोकेल स्विचिंग**, और पूरे डिज़ाइन सिस्टम में अंतर्राष्ट्रीयकरण (i18n) को बढ़ाने के लिए ज़रूरी सुविधाएँ।

</Accordion>
<Accordion header="Bundle size">

पेज विशाल JSON फ़ाइलों के बजाय केवल ज़रूरी सामग्री लोड करते हैं, जिससे **बंडल और पेज आकार कम करने** में मदद मिलती है।

</Accordion>
<Accordion header="रखरखाव">

सामग्री हर फीचर के दायरे में रहती है, जिससे बड़े एप्लिकेशन का **रखरखाव आसान** होता है: पूरे सामग्री कोडबेस की समीक्षा किए बिना फीचर फ़ोल्डर की नकल करें या उसे हटाएँ। सामग्री **पूरी तरह टाइप की गई** भी है।

</Accordion>
<Accordion header="AI Agent">

घटकों के पास रखी सामग्री किसी बड़े भाषा मॉडल (LLM) को **ज़रूरी संदर्भ घटाती है**। लापता अनुवादों की जाँच करने वाला **CLI**, साथ में **LSP**, **MCP** और **agent skills**, AI एजेंटों के लिए डेवलपर अनुभव (DX) को आसान बनाते हैं।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="स्वचालन">

अपनी पसंद के LLM से, अपने AI प्रदाता की कीमत पर, CI/CD पाइपलाइन में अनुवाद करें। एक **कंपाइलर** सामग्री निष्कर्षण को स्वचालित करता है, और Intlayer Studio **पृष्ठभूमि में अनुवाद** करने में मदद करता है।

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

घटकों से जुड़ी विशाल JSON फ़ाइलें प्रदर्शन और प्रतिक्रियाशीलता को नुकसान पहुँचा सकती हैं। Intlayer बिल्ड समय पर सामग्री लोडिंग को अनुकूलित करता है।

</Accordion>
<Accordion header="गैर-डेवलपर्स के साथ स्केलिंग">

**स्व-होस्टेड विज़ुअल एडिटर** और **Intlayer Studio** से अनुवादक, कॉपीराइटर और टीम के सदस्य आपके साथ बहुभाषी सामग्री को **वास्तविक समय** में प्रबंधित कर सकते हैं। सामग्री स्थानीय और/या दूरस्थ रूप से संग्रहीत की जा सकती है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Storybook के साथ Intlayer का उपयोग क्यों करें?

Storybook का उपयोग UI घटकों को अलग से विकसित और प्रलेखित करने के लिए होता है। Intlayer के साथ आप:

- टूलबार स्विचर से कैनवास में **हर लोकेल का पूर्वावलोकन** कर सकते हैं।
- प्रोडक्शन से पहले **छूटे हुए अनुवाद पकड़** सकते हैं।
- हार्ड-कोडेड स्ट्रिंग्स के बजाय टाइप-सेफ सामग्री से **बहुभाषी घटक प्रलेखित** कर सकते हैं।

## चरण-दर-चरण सेटअप

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="निर्भरताएँ स्थापित करें">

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

| पैकेज              | भूमिका                                                   |
| ---------------- | ------------------------------------------------------- |
| `intlayer`       | कोर - कॉन्फ़िगरेशन, सामग्री संकलन, CLI                       |
| `react-intlayer` | React बाइंडिंग्स - `IntlayerProvider`, `useIntlayer` हुक    |
| `vite-intlayer`  | Vite प्लगइन - सामग्री घोषणा फ़ाइलों को देखता और संकलित करता है |

</Step>
<Step number={2} title="Intlayer कॉन्फ़िगरेशन बनाएँ">

अपने प्रोजेक्ट (या डिज़ाइन-सिस्टम पैकेज) के रूट में `intlayer.config.ts` बनाएँ:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // आवश्यकतानुसार और स्थानीय भाषाएँ जोड़ें
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // वैकल्पिक: *.content.ts फ़ाइलें केवल ./src में खोजें
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> सभी विकल्प कॉन्फ़िगरेशन संदर्भ में हैं।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Step>
<Step number={3} title="Storybook में Vite प्लगइन जोड़ें">

`viteFinal` हुक के ज़रिए Storybook के Vite कॉन्फ़िगरेशन में `intlayer()` प्लगइन जोड़ें:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …अन्य ऐडऑन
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

`intlayer()` आपकी `*.content.ts` फ़ाइलों पर नज़र रखता है और उनके बदलने पर शब्दकोश फिर से बनाता है।

</Step>
<Step number={4} title="`IntlayerProvider` डेकोरेटर और एक स्थानीय टूलबार जोड़ें">

`preview` फ़ाइल में हर कहानी को `IntlayerProvider` से लपेटें और टूलबार में लोकेल स्विचर जोड़ें:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // प्रत्येक कहानी को IntlayerProvider के अंदर लपेटें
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

  // Storybook टूलबार में एक स्थानीय स्विचर उजागर करें
  globalTypes: {
    locale: {
      description: "सक्रिय स्थानीय भाषा",
      defaultValue: "en",
      toolbar: {
        title: "स्थानीय भाषा",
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

> `locale` मान आपके `intlayer.config.ts` में घोषित स्थानीय भाषाओं के साथ मेल खाने चाहिए।

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="निर्भरताएँ स्थापित करें">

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
<Step number={2} title="Intlayer कॉन्फ़िगरेशन बनाएँ">

अपने प्रोजेक्ट के रूट में `intlayer.config.ts` बनाएँ:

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
<Step number={3} title="Storybook के Webpack को कॉन्फ़िगर करें">

Webpack बिल्डर (जैसे `@storybook/react-webpack5`) के साथ, `webpackFinal` के ज़रिए Intlayer प्लगइन जोड़ें:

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
<Step number={4} title="`IntlayerProvider` डेकोरेटर और एक स्थानीय टूलबार जोड़ें">

वही डेकोरेटर और लोकेल ग्लोबल `.storybook/preview.tsx` में जोड़ें:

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
      description: "सक्रिय स्थानीय भाषा",
      defaultValue: "en",
      toolbar: {
        title: "स्थानीय भाषा",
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

## सामग्री घोषित करना

हर घटक के बगल में एक `*.content.ts` फ़ाइल बनाएँ। Intlayer उसे संकलन के समय पहचान लेता है।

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

> बाकी प्रारूप और सुविधाएँ सामग्री घोषणा प्रलेखन में हैं।

- [सामग्री घोषणा प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

## घटक में `useIntlayer` का उपयोग करना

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
      कॉपी करें
    </button>
  );
};
```

`useIntlayer` निकटतम `IntlayerProvider` के लोकेल का शब्दकोश लौटाता है। टूलबार में लोकेल बदलने पर कहानी उस अनुवाद के साथ फिर से रेंडर होती है।

## अंतर्राष्ट्रीयकृत घटकों के लिए कहानियाँ (Stories) लिखना

डेकोरेटर लग जाने के बाद कहानियों में कोई बदलाव नहीं चाहिए। टूलबार पूरे कैनवास का लोकेल तय करता है:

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

/** डिफ़ॉल्ट कहानी - अनुवादों का पूर्वावलोकन करने के लिए टूलबार में स्थानीय भाषा बदलें। */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** एक कोड ब्लॉक के अंदर बटन को रेंडर करता है, जो वास्तविक दुनिया में एक सामान्य उपयोग का मामला है। */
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

> कहानियाँ टूलबार का `locale` ग्लोबल इनहेरिट करती हैं, इसलिए आप कहानी कोड छुए बिना हर लोकेल जाँच सकते हैं।

## कहानियों में अनुवाद का परीक्षण करना

किसी दिए गए लोकेल के लिए रेंडर हुए अनूदित टेक्स्ट को जाँचने के लिए Storybook के `play` फ़ंक्शंस का उपयोग करें:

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

    // सत्यापित करें कि बटन का एक गैर-रिक्त सुलभ नाम है
    await expect(button).toHaveAccessibleName();
    // सत्यापित करें कि बटन अक्षम नहीं है
    await expect(button).not.toBeDisabled();
    // कीबोर्ड पहुंच सत्यापित करें
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Storybook में Arabic जैसी right to left भाषाएँ कैसे preview करें?">

locale को `intlayer.config.ts` और toolbar के `items` में जोड़ें, फिर अपने decorator में `getHTMLTextDir` से text direction set करें:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Storybook में मेरे translations क्यों नहीं दिख रहे?">

check करें कि Intlayer plugin `viteFinal` या `webpackFinal` में जोड़ा गया है। फिर पक्का करें कि आपकी `*.content.*` files `intlayer.config.ts` के `content` pattern (इस guide में `/src/**`) से match करती हैं, और हर toolbar value एक declared locale है। Stories को `IntlayerProvider` decorator भी चाहिए।

</Question>

<Question title="क्या अपने app और design system Storybook के बीच translated content share कर सकते हैं?">

हाँ। हर component अपना content अपने पास की `.content.ts` file में रखता है, और Storybook उसे app वाले उसी `useIntlayer` hook से पढ़ता है। Stories को translations की कोई copy नहीं चाहिए: toolbar locale को `IntlayerProvider` को pass करता है, और component मेल खाते text के साथ दोबारा render होता है। monorepo में `intlayer.config.ts` को design system package में रखें।

</Question>

</FAQ>

## अतिरिक्त संसाधन

- [Intlayer कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [सामग्री घोषणा प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)
- [Intlayer CLI प्रलेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Storybook प्रलेखन](https://storybook.js.org/docs)
